import { hydrateLearningState } from './learning'
import type {
  CloudSession,
  CountryId,
  ExerciseItem,
  LearnerSnapshot,
  LearningState,
  NativeChatMessage,
  QuizBestScore,
  TutorMessage,
} from '../types'

export const SESSION_STORAGE_KEY = 'ruta-viva-session-v1'

const COUNTRY_IDS: CountryId[] = ['ar', 'mx', 'es', 'co', 'cl', 'pe', 'cu', 've']

export interface BuildSnapshotInput {
  learning: LearningState
  nativeConversations: Record<string, NativeChatMessage[]>
  tutorMessages: TutorMessage[]
  aiExercisesByCountry: Record<string, ExerciseItem[]>
  bestQuizScores: Record<string, QuizBestScore>
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function asCountryId(value: unknown): CountryId {
  return typeof value === 'string' && COUNTRY_IDS.includes(value as CountryId)
    ? (value as CountryId)
    : 'ar'
}

export function buildLearnerSnapshot(input: BuildSnapshotInput): LearnerSnapshot {
  return {
    learning: input.learning,
    nativeConversations: input.nativeConversations,
    tutorMessages: input.tutorMessages,
    aiExercisesByCountry: input.aiExercisesByCountry,
    quizBestScores: input.bestQuizScores,
  }
}

function cleanNativeMessage(raw: unknown): NativeChatMessage | null {
  if (!isRecord(raw)) return null
  const id = typeof raw.id === 'string' ? raw.id : ''
  const role = raw.role === 'assistant' ? 'assistant' : raw.role === 'user' ? 'user' : null
  const text = typeof raw.text === 'string' ? raw.text : ''
  if (!id || !role || !text) return null

  const message: NativeChatMessage = { id, role, text }
  if (typeof raw.translationPt === 'string') message.translationPt = raw.translationPt
  if (Array.isArray(raw.slangNotes)) {
    const notes = raw.slangNotes
      .filter(isRecord)
      .filter((note) => typeof note.term === 'string' && typeof note.meaningPt === 'string')
      .map((note) => ({
        term: note.term as string,
        meaningPt: note.meaningPt as string,
      }))
    if (notes.length > 0) message.slangNotes = notes
  }
  if (Array.isArray(raw.suggestedReplies)) {
    const replies = raw.suggestedReplies.filter(
      (reply): reply is string => typeof reply === 'string',
    )
    if (replies.length > 0) message.suggestedReplies = replies
  }
  if (typeof raw.feedbackPt === 'string') message.feedbackPt = raw.feedbackPt
  return message
}

function cleanNativeConversations(raw: unknown): Record<string, NativeChatMessage[]> {
  if (!isRecord(raw)) return {}
  const result: Record<string, NativeChatMessage[]> = {}
  for (const [personaId, messages] of Object.entries(raw)) {
    if (!Array.isArray(messages)) continue
    const cleaned = messages
      .map(cleanNativeMessage)
      .filter((message): message is NativeChatMessage => message !== null)
    result[personaId] = cleaned
  }
  return result
}

function cleanTutorMessages(raw: unknown): TutorMessage[] {
  if (!Array.isArray(raw)) return []
  const result: TutorMessage[] = []
  for (const item of raw) {
    if (!isRecord(item)) continue
    const id = typeof item.id === 'string' ? item.id : ''
    const role = item.role === 'assistant' ? 'assistant' : item.role === 'user' ? 'user' : null
    const text = typeof item.text === 'string' ? item.text : ''
    if (!id || !role || !text) continue
    const message: TutorMessage = {
      id,
      role,
      text,
      countryId: asCountryId(item.countryId),
    }
    if (typeof item.contextLabel === 'string') message.contextLabel = item.contextLabel
    result.push(message)
  }
  return result
}

function cleanAiExercises(raw: unknown): Record<string, ExerciseItem[]> {
  if (!isRecord(raw)) return {}
  const result: Record<string, ExerciseItem[]> = {}
  for (const [countryId, items] of Object.entries(raw)) {
    if (!Array.isArray(items)) continue
    result[countryId] = items.filter(
      (item): item is ExerciseItem =>
        isRecord(item) &&
        typeof item.id === 'string' &&
        typeof item.prompt === 'string' &&
        typeof item.correctAnswer === 'string',
    )
  }
  return result
}

function cleanQuizScores(raw: unknown): Record<string, QuizBestScore> {
  if (!isRecord(raw)) return {}
  const result: Record<string, QuizBestScore> = {}
  for (const [scopeKey, score] of Object.entries(raw)) {
    if (!isRecord(score)) continue
    const fields = [
      score.points,
      score.correctCount,
      score.total,
      score.accuracy,
      score.durationSeconds,
    ]
    if (!fields.every((value) => typeof value === 'number' && Number.isFinite(value))) continue
    result[scopeKey] = {
      points: score.points as number,
      correctCount: score.correctCount as number,
      total: score.total as number,
      accuracy: score.accuracy as number,
      durationSeconds: score.durationSeconds as number,
    }
  }
  return result
}

export function hydrateLearnerSnapshot(raw: unknown, todayKey?: string): LearnerSnapshot | null {
  if (!isRecord(raw)) return null
  return {
    learning: hydrateLearningState(raw.learning, todayKey),
    nativeConversations: cleanNativeConversations(raw.nativeConversations),
    tutorMessages: cleanTutorMessages(raw.tutorMessages),
    aiExercisesByCountry: cleanAiExercises(raw.aiExercisesByCountry),
    quizBestScores: cleanQuizScores(raw.quizBestScores),
  }
}

export function parseStoredSession(raw: string | null): CloudSession | null {
  if (!raw) return null
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return null
  }
  if (!isRecord(parsed) || typeof parsed.token !== 'string' || !parsed.token) return null
  if (typeof parsed.expiresAt !== 'string') return null
  if (!isRecord(parsed.tenant) || !isRecord(parsed.user)) return null

  const { tenant, user } = parsed
  if (
    typeof tenant.id !== 'number' ||
    typeof tenant.slug !== 'string' ||
    typeof tenant.name !== 'string' ||
    typeof user.id !== 'number' ||
    typeof user.tenantId !== 'number' ||
    typeof user.email !== 'string' ||
    typeof user.displayName !== 'string'
  ) {
    return null
  }

  return {
    token: parsed.token,
    expiresAt: parsed.expiresAt,
    tenant: { id: tenant.id, slug: tenant.slug, name: tenant.name },
    user: {
      id: user.id,
      tenantId: user.tenantId,
      email: user.email,
      displayName: user.displayName,
    },
  }
}
