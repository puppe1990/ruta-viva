export type CountryId = 'ar' | 'mx' | 'es' | 'co' | 'cl' | 'pe' | 'cu' | 've'

export type StudyLevel = 'Iniciante' | 'Intermediário' | 'Avançado'

export type AppView = 'paises' | 'exercicios' | 'conversacao' | 'flerte' | 'tutor' | 'caderno'

export interface RegionalExpression {
  id: string
  term: string
  phonetic: string
  meaningPt: string
  exampleEs: string
  examplePt: string
  category: 'Saudação' | 'Cotidiano' | 'Gíria' | 'Transporte' | 'Comida'
  otherCountries: string
}

export interface FalseFriend {
  id: string
  spanish: string
  soundsLikePt: string
  realMeaningPt: string
  exampleEs: string
  tipPt: string
}

export interface NativePersona {
  id: string
  name: string
  role: string
  neighborhood: string
  scenarioTitle: string
  scenarioGoal: string
  openingEs: string
  openingPt: string
  openingSlang: Array<{ term: string; meaningPt: string }>
  starterReplies: string[]
}

export interface CountryProfile {
  id: CountryId
  name: string
  capital: string
  featuredCity: string
  dialect: string
  speechLocale: string
  pronounStyle: string
  greeting: string
  greetingPt: string
  tagline: string
  description: string
  accentNote: string
  culturalTips: string[]
  imageUrl: string
  imageAlt: string
  expressions: RegionalExpression[]
  falseFriends: FalseFriend[]
  personas: NativePersona[]
}

export type ExerciseKind = 'choice' | 'false-friend' | 'type'

export interface ExerciseItem {
  id: string
  countryId: CountryId
  kind: ExerciseKind
  difficulty: StudyLevel
  focusTerm: string
  prompt: string
  context: string
  options?: string[]
  correctAnswer: string
  acceptedAnswers?: string[]
  explanationPt: string
  xp: number
}

export interface SavedPhrase {
  id: string
  countryId: CountryId
  term: string
  meaningPt: string
  exampleEs: string
  source: string
  mastered: boolean
  savedAt: string
}

export type FlirtTone = 'Romântico' | 'Bem-humorado' | 'Direto'

export interface FlirtSuggestion {
  tone: FlirtTone
  spanish: string
  pronunciationPt: string
  meaningPt: string
  tipPt: string
}

export interface FlirtSuggestResult {
  suggestions: FlirtSuggestion[]
  warningPt: string
}

export interface NativeChatMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  translationPt?: string
  slangNotes?: Array<{ term: string; meaningPt: string }>
  suggestedReplies?: string[]
  feedbackPt?: string
}

export interface TutorMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  countryId: CountryId
  contextLabel?: string
}

export interface DailyProgress {
  dateKey: string
  completedIds: string[]
  xpEarned: number
}

export interface LearningState {
  selectedCountryId: CountryId
  level: StudyLevel
  streakDays: number
  lastActiveDate: string | null
  totalXp: number
  daily: DailyProgress
  savedPhrases: SavedPhrase[]
}

export interface QuizBestScore {
  points: number
  correctCount: number
  total: number
  accuracy: number
  durationSeconds: number
}

export interface LearnerSnapshot {
  learning: LearningState
  nativeConversations: Record<string, NativeChatMessage[]>
  tutorMessages: TutorMessage[]
  aiExercisesByCountry: Record<string, ExerciseItem[]>
  quizBestScores: Record<string, QuizBestScore>
}

export interface CloudTenant {
  id: number
  slug: string
  name: string
}

export interface CloudUser {
  id: number
  tenantId: number
  email: string
  displayName: string
}

export interface CloudAccount {
  tenant: CloudTenant
  user: CloudUser
  expiresAt: string
}

export interface CloudSession extends CloudAccount {
  token: string
}

export type SyncStatus = 'idle' | 'saving' | 'saved' | 'error'
