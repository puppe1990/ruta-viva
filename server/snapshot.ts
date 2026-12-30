import { ApiError } from './errors.ts'
import type {
  CountryId,
  ExerciseItem,
  LearnerSnapshot,
  NativeChatMessage,
  QuizBestScore,
  SavedPhrase,
  StudyLevel,
  TutorMessage,
} from '../src/types.ts'

const COUNTRY_IDS: CountryId[] = ['ar', 'mx', 'es', 'co', 'cl', 'pe', 'cu', 've']
const LEVELS: StudyLevel[] = ['Iniciante', 'Intermediário', 'Avançado']

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function text(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

function optionalText(value: unknown, max: number): string | undefined {
  return typeof value === 'string' ? value.slice(0, max) : undefined
}

function integer(value: unknown, fallback = 0): number {
  const numeric = Number(value)
  return Number.isFinite(numeric) ? Math.max(0, Math.trunc(numeric)) : fallback
}

function finiteNumber(value: unknown): number | null {
  const numeric = Number(value)
  return typeof value === 'number' && Number.isFinite(numeric) ? numeric : null
}

function countryId(value: unknown): CountryId {
  return typeof value === 'string' && COUNTRY_IDS.includes(value as CountryId)
    ? (value as CountryId)
    : 'ar'
}

function studyLevel(value: unknown): StudyLevel {
  return typeof value === 'string' && LEVELS.includes(value as StudyLevel)
    ? (value as StudyLevel)
    : 'Iniciante'
}

function invalid(message: string): ApiError {
  return new ApiError(400, `Estado de aprendizado inválido: ${message}`)
}

function normalizeSavedPhrase(raw: Record<string, unknown>): SavedPhrase | null {
  const id = text(raw.id, 100)
  if (!id) {
    return null
  }
  return {
    id,
    countryId: countryId(raw.countryId),
    term: text(raw.term, 160),
    meaningPt: text(raw.meaningPt, 240),
    exampleEs: text(raw.exampleEs, 400),
    source: text(raw.source, 120),
    mastered: Boolean(raw.mastered),
    savedAt: text(raw.savedAt, 40),
  }
}

function normalizeDay(raw: unknown): LearnerSnapshot['learning']['daily'] {
  const day = isRecord(raw) ? raw : {}
  const seen = new Set<string>()
  const completedIds = Array.isArray(day.completedIds)
    ? day.completedIds
        .filter((id): id is string => typeof id === 'string')
        .map((id) => id.trim().slice(0, 100))
        .filter((id) => id.length > 0 && !seen.has(id) && Boolean(seen.add(id)))
        .slice(0, 2000)
    : []

  return {
    dateKey: text(day.dateKey, 20),
    completedIds,
    xpEarned: integer(day.xpEarned),
  }
}

function normalizeLearning(raw: unknown): LearnerSnapshot['learning'] {
  if (!isRecord(raw)) {
    throw invalid('learning ausente.')
  }
  const phrases: SavedPhrase[] = []
  const seenPhrases = new Set<string>()
  if (Array.isArray(raw.savedPhrases)) {
    for (const item of raw.savedPhrases.slice(0, 500)) {
      if (!isRecord(item)) continue
      const phrase = normalizeSavedPhrase(item)
      if (!phrase || seenPhrases.has(phrase.id)) continue
      seenPhrases.add(phrase.id)
      phrases.push(phrase)
    }
  }

  return {
    selectedCountryId: countryId(raw.selectedCountryId),
    level: studyLevel(raw.level),
    streakDays: integer(raw.streakDays),
    lastActiveDate: typeof raw.lastActiveDate === 'string' ? raw.lastActiveDate.slice(0, 20) : null,
    totalXp: integer(raw.totalXp),
    daily: normalizeDay(raw.daily),
    savedPhrases: phrases,
  }
}

function normalizeSlangNotes(raw: unknown): NativeChatMessage['slangNotes'] {
  if (!Array.isArray(raw)) return undefined
  const notes = raw
    .filter(isRecord)
    .map((note) => ({ term: text(note.term, 120), meaningPt: text(note.meaningPt, 240) }))
    .filter((note) => note.term.length > 0)
    .slice(0, 10)
  return notes.length > 0 ? notes : undefined
}

function normalizeNativeMessage(raw: Record<string, unknown>): NativeChatMessage | null {
  const id = text(raw.id, 80)
  const role = raw.role === 'assistant' ? 'assistant' : raw.role === 'user' ? 'user' : null
  const messageText = text(raw.text, 4000)
  if (!id || !role || !messageText) return null

  const message: NativeChatMessage = { id, role, text: messageText }
  const translationPt = optionalText(raw.translationPt, 4000)
  if (translationPt !== undefined) message.translationPt = translationPt
  const slangNotes = normalizeSlangNotes(raw.slangNotes)
  if (slangNotes) message.slangNotes = slangNotes
  if (Array.isArray(raw.suggestedReplies)) {
    const replies = raw.suggestedReplies
      .filter((reply): reply is string => typeof reply === 'string')
      .map((reply) => reply.slice(0, 300))
      .slice(0, 10)
    message.suggestedReplies = replies
  }
  const feedbackPt = optionalText(raw.feedbackPt, 2000)
  if (feedbackPt !== undefined) message.feedbackPt = feedbackPt
  return message
}

function normalizeNative(raw: Record<string, unknown>): Record<string, NativeChatMessage[]> {
  const conversations: Record<string, NativeChatMessage[]> = {}
  for (const [personaId, messages] of Object.entries(raw).slice(0, 100)) {
    if (!Array.isArray(messages)) continue
    const normalized = messages
      .filter(isRecord)
      .map(normalizeNativeMessage)
      .filter((message): message is NativeChatMessage => message !== null)
      .slice(0, 200)
    conversations[personaId.slice(0, 120)] = normalized
  }
  return conversations
}

function normalizeTutorMessages(raw: unknown[]): TutorMessage[] {
  const messages: TutorMessage[] = []
  for (const item of raw.slice(0, 300)) {
    if (!isRecord(item)) continue
    const id = text(item.id, 100)
    const role = item.role === 'assistant' ? 'assistant' : item.role === 'user' ? 'user' : null
    const messageText = text(item.text, 4000)
    if (!id || !role || !messageText) continue
    const message: TutorMessage = {
      id,
      role,
      text: messageText,
      countryId: countryId(item.countryId),
    }
    const contextLabel = optionalText(item.contextLabel, 240)
    if (contextLabel !== undefined) message.contextLabel = contextLabel
    messages.push(message)
  }
  return messages
}

function normalizeExercise(raw: Record<string, unknown>, fallbackId: string): ExerciseItem | null {
  const id = text(raw.id, 120) || fallbackId
  const prompt = text(raw.prompt, 1200)
  if (!prompt) return null

  const kind = raw.kind === 'false-friend' || raw.kind === 'type' ? raw.kind : 'choice'
  const exercise: ExerciseItem = {
    id,
    countryId: countryId(raw.countryId),
    kind,
    difficulty: studyLevel(raw.difficulty),
    focusTerm: text(raw.focusTerm, 160),
    prompt,
    context: text(raw.context, 600),
    correctAnswer: text(raw.correctAnswer, 240),
    explanationPt: text(raw.explanationPt, 1200),
    xp: integer(raw.xp, 10),
  }
  if (Array.isArray(raw.options)) {
    exercise.options = raw.options
      .filter((option): option is string => typeof option === 'string')
      .map((option) => option.slice(0, 240))
      .slice(0, 8)
  }
  if (Array.isArray(raw.acceptedAnswers)) {
    exercise.acceptedAnswers = raw.acceptedAnswers
      .filter((option): option is string => typeof option === 'string')
      .map((option) => option.slice(0, 240))
      .slice(0, 8)
  }
  return exercise
}

function normalizeAiExercises(raw: Record<string, unknown>): Record<string, ExerciseItem[]> {
  const result: Record<string, ExerciseItem[]> = {}
  for (const [key, items] of Object.entries(raw)) {
    if (!COUNTRY_IDS.includes(key as CountryId) || !Array.isArray(items)) continue
    const normalized = items
      .filter(isRecord)
      .slice(0, 200)
      .map((item, index) => normalizeExercise(item, `ai-${key}-${index}`))
      .filter((item): item is ExerciseItem => item !== null)
    result[key] = normalized
  }
  return result
}

function normalizeQuizScore(raw: Record<string, unknown>): QuizBestScore | null {
  const points = finiteNumber(raw.points)
  const correctCount = finiteNumber(raw.correctCount)
  const total = finiteNumber(raw.total)
  const accuracy = finiteNumber(raw.accuracy)
  const durationSeconds = finiteNumber(raw.durationSeconds)
  if (
    points === null ||
    correctCount === null ||
    total === null ||
    accuracy === null ||
    durationSeconds === null
  ) {
    return null
  }
  return { points, correctCount, total, accuracy, durationSeconds }
}

function normalizeQuizScores(raw: Record<string, unknown>): Record<string, QuizBestScore> {
  const result: Record<string, QuizBestScore> = {}
  for (const [scopeKey, score] of Object.entries(raw).slice(0, 40)) {
    if (!isRecord(score)) continue
    const normalized = normalizeQuizScore(score)
    if (normalized) result[scopeKey.slice(0, 40)] = normalized
  }
  return result
}

export function normalizeSnapshot(raw: unknown): LearnerSnapshot {
  if (!isRecord(raw)) {
    throw invalid('envie um objeto.')
  }
  if (raw.nativeConversations !== undefined && !isRecord(raw.nativeConversations)) {
    throw invalid('nativeConversations deve ser um objeto.')
  }
  if (raw.tutorMessages !== undefined && !Array.isArray(raw.tutorMessages)) {
    throw invalid('tutorMessages deve ser uma lista.')
  }
  if (raw.aiExercisesByCountry !== undefined && !isRecord(raw.aiExercisesByCountry)) {
    throw invalid('aiExercisesByCountry deve ser um objeto.')
  }
  if (raw.quizBestScores !== undefined && !isRecord(raw.quizBestScores)) {
    throw invalid('quizBestScores deve ser um objeto.')
  }

  return {
    learning: normalizeLearning(raw.learning),
    nativeConversations: isRecord(raw.nativeConversations)
      ? normalizeNative(raw.nativeConversations)
      : {},
    tutorMessages: Array.isArray(raw.tutorMessages)
      ? normalizeTutorMessages(raw.tutorMessages)
      : [],
    aiExercisesByCountry: isRecord(raw.aiExercisesByCountry)
      ? normalizeAiExercises(raw.aiExercisesByCountry)
      : {},
    quizBestScores: isRecord(raw.quizBestScores) ? normalizeQuizScores(raw.quizBestScores) : {},
  }
}
