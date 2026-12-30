import type {
  CountryId,
  CountryProfile,
  ExerciseItem,
  NativeChatMessage,
  SavedPhrase,
} from '../types'
import type { QuizBestScore } from './quiz'

export interface PassportMilestone {
  id: 'exercise' | 'quiz' | 'phrase' | 'chat'
  label: string
  done: boolean
}

export interface CountryPassportEntry {
  countryId: CountryId
  countryName: string
  featuredCity: string
  stampTitle: string
  milestones: PassportMilestone[]
  completedCount: number
  totalMilestones: number
  isStamped: boolean
  isGold: boolean
}

export interface PassportSummary {
  stampedCountries: number
  goldCountries: number
  totalCountries: number
  totalMilestonesDone: number
  totalMilestonesPossible: number
}

const STAMP_CODES: Record<CountryId, string> = {
  ar: 'BS. AS.',
  mx: 'CDMX',
  es: 'MADRID',
  co: 'BOGOTÁ',
  cl: 'SANTIAGO',
  pe: 'LIMA',
  cu: 'LA HABANA',
  ve: 'CARACAS',
}

export function computePassportEntries(params: {
  countries: CountryProfile[]
  exercisesByCountry: Record<string, ExerciseItem[]>
  completedIds: string[]
  bestQuizScores: Record<string, QuizBestScore>
  savedPhrases: SavedPhrase[]
  nativeConversations: Record<string, NativeChatMessage[]>
}): CountryPassportEntry[] {
  const {
    countries,
    exercisesByCountry,
    completedIds,
    bestQuizScores,
    savedPhrases,
    nativeConversations,
  } = params

  return countries.map((country) => {
    const countryExIds = new Set((exercisesByCountry[country.id] ?? []).map((e) => e.id))
    const hasExercise = completedIds.some((id) => countryExIds.has(id))
    const hasQuiz = Boolean(bestQuizScores[country.id])
    const hasPhrase = savedPhrases.some((p) => p.countryId === country.id)
    const hasChat = Object.entries(nativeConversations).some(([personaKey, msgs]) => {
      const belongsToCountry = personaKey.startsWith(`${country.id}-`)
      return belongsToCountry && msgs.some((m) => m.role === 'user')
    })

    const milestones: PassportMilestone[] = [
      { id: 'exercise', label: 'Exercício', done: hasExercise },
      { id: 'quiz', label: 'Quiz', done: hasQuiz },
      { id: 'phrase', label: 'Caderno', done: hasPhrase },
      { id: 'chat', label: 'Conversa', done: hasChat },
    ]

    const completedCount = milestones.filter((m) => m.done).length
    return {
      countryId: country.id,
      countryName: country.name,
      featuredCity: country.featuredCity,
      stampTitle: STAMP_CODES[country.id] ?? country.capital.toUpperCase(),
      milestones,
      completedCount,
      totalMilestones: milestones.length,
      isStamped: completedCount >= 1,
      isGold: completedCount >= 3,
    }
  })
}

export function summarizePassport(entries: CountryPassportEntry[]): PassportSummary {
  return {
    stampedCountries: entries.filter((e) => e.isStamped).length,
    goldCountries: entries.filter((e) => e.isGold).length,
    totalCountries: entries.length,
    totalMilestonesDone: entries.reduce((sum, e) => sum + e.completedCount, 0),
    totalMilestonesPossible: entries.reduce((sum, e) => sum + e.totalMilestones, 0),
  }
}
