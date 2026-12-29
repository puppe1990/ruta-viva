import { SLANG_COMPARATOR, type ComparatorCategory } from '../data/slangComparator'
import type { CountryId, CountryProfile } from '../types'

export type QuizTopic = ComparatorCategory
export type QuizChallengeMode = 'classic' | 'listening'

export interface QuizQuestion {
  id: string
  countryId?: CountryId
  countryName?: string
  term: string
  direction: 'term-to-meaning' | 'meaning-to-term' | 'audio-to-meaning'
  prompt: string
  audioText?: string
  context: string
  options: string[]
  correctAnswer: string
  exampleEs: string
  meaningPt: string
  category: string
}

export interface QuizAnswerRecord {
  question: QuizQuestion
  chosen: string
  correct: boolean
}

export interface QuizBestScore {
  points: number
  correctCount: number
  total: number
  accuracy: number
  durationSeconds: number
}

export interface QuizSummary {
  correctCount: number
  total: number
  accuracy: number
  bestCombo: number
  timeUsedSeconds: number
  points: number
  xpEarned: number
  label: string
}

interface PoolCandidate {
  id: string
  country: CountryProfile
  term: string
  meaningPt: string
  exampleEs: string
  category: string
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const arr = [...items]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function prepEm(country: CountryProfile): string {
  if (country.id === 'mx' || country.id === 'cl' || country.id === 'pe') {
    return `no ${country.name}`
  }
  return `na ${country.name}`
}

function buildQuestionFromCandidate(params: {
  idPrefix: string
  item: PoolCandidate
  idx: number
  distractorMeanings: string[]
  distractorTerms: string[]
  challengeMode: QuizChallengeMode
  rng: () => number
}): QuizQuestion {
  const { idPrefix, item, idx, distractorMeanings, distractorTerms, challengeMode, rng } = params
  const em = prepEm(item.country)

  if (challengeMode === 'listening') {
    const distractors = Array.from(
      new Set(
        shuffleWithRng(
          distractorMeanings.filter((m) => m !== item.meaningPt),
          rng,
        ),
      ),
    ).slice(0, 3)

    return {
      id: `${idPrefix}-${item.country.id}-${item.id}-${idx}`,
      countryId: item.country.id,
      countryName: item.country.name,
      term: item.term,
      direction: 'audio-to-meaning',
      prompt: `Ouça a expressão ${em} e escolha o significado:`,
      audioText: item.term,
      context: item.category,
      options: shuffleWithRng([item.meaningPt, ...distractors], rng),
      correctAnswer: item.meaningPt,
      exampleEs: item.exampleEs,
      meaningPt: item.meaningPt,
      category: item.category,
    }
  }

  const direction: QuizQuestion['direction'] = idx % 2 === 0 ? 'term-to-meaning' : 'meaning-to-term'

  if (direction === 'term-to-meaning') {
    const distractors = Array.from(
      new Set(
        shuffleWithRng(
          distractorMeanings.filter((m) => m !== item.meaningPt),
          rng,
        ),
      ),
    ).slice(0, 3)

    return {
      id: `${idPrefix}-${item.country.id}-${item.id}-${idx}`,
      countryId: item.country.id,
      countryName: item.country.name,
      term: item.term,
      direction,
      prompt: `O que significa "${item.term}" ${em}?`,
      audioText: item.term,
      context: item.category,
      options: shuffleWithRng([item.meaningPt, ...distractors], rng),
      correctAnswer: item.meaningPt,
      exampleEs: item.exampleEs,
      meaningPt: item.meaningPt,
      category: item.category,
    }
  }

  const distractors = Array.from(
    new Set(
      shuffleWithRng(
        distractorTerms.filter((t) => t !== item.term),
        rng,
      ),
    ),
  ).slice(0, 3)

  return {
    id: `${idPrefix}-${item.country.id}-${item.id}-${idx}`,
    countryId: item.country.id,
    countryName: item.country.name,
    term: item.term,
    direction,
    prompt: `Qual expressão ${em} significa "${item.meaningPt}"?`,
    audioText: item.term,
    context: item.category,
    options: shuffleWithRng([item.term, ...distractors], rng),
    correctAnswer: item.term,
    exampleEs: item.exampleEs,
    meaningPt: item.meaningPt,
    category: item.category,
  }
}

function collectFullPool(allCountries: CountryProfile[]): PoolCandidate[] {
  const fromCountries = allCountries.flatMap((country) => [
    ...country.expressions.map((exp) => ({
      id: exp.id,
      country,
      term: exp.term,
      meaningPt: exp.meaningPt,
      exampleEs: exp.exampleEs,
      category: exp.category,
    })),
    ...country.falseFriends.map((ff) => ({
      id: ff.id,
      country,
      term: ff.spanish,
      meaningPt: ff.realMeaningPt,
      exampleEs: ff.exampleEs,
      category: 'Falso cognato',
    })),
  ])

  const fromComparator = SLANG_COMPARATOR.flatMap((entry) =>
    allCountries.map((country) => ({
      id: `${entry.id}-${country.id}`,
      country,
      term: entry.terms[country.id].term,
      meaningPt: entry.conceptPt,
      exampleEs: entry.terms[country.id].exampleEs,
      category: entry.category,
    })),
  )

  return [...fromCountries, ...fromComparator]
}

export function buildSlangQuizQuestions(
  country: CountryProfile,
  allCountries: CountryProfile[],
  maxQuestions: number = 6,
  seed: number = Date.now(),
  challengeMode: QuizChallengeMode = 'classic',
): QuizQuestion[] {
  const rng = mulberry32(seed)

  const pool: PoolCandidate[] = [
    ...country.expressions.map((exp) => ({
      id: exp.id,
      country,
      term: exp.term,
      meaningPt: exp.meaningPt,
      exampleEs: exp.exampleEs,
      category: exp.category,
    })),
    ...country.falseFriends.map((ff) => ({
      id: ff.id,
      country,
      term: ff.spanish,
      meaningPt: ff.realMeaningPt,
      exampleEs: ff.exampleEs,
      category: 'Falso cognato',
    })),
  ]

  const otherPool = allCountries
    .filter((c) => c.id !== country.id)
    .flatMap((c) =>
      c.expressions.map((exp) => ({
        term: exp.term,
        meaningPt: exp.meaningPt,
      })),
    )

  const selected = shuffleWithRng(pool, rng).slice(0, Math.min(maxQuestions, pool.length))

  return selected.map((item, idx) =>
    buildQuestionFromCandidate({
      idPrefix: 'quiz',
      item,
      idx,
      distractorMeanings: [
        ...pool.filter((p) => p.id !== item.id).map((p) => p.meaningPt),
        ...otherPool.map((p) => p.meaningPt),
      ],
      distractorTerms: [
        ...pool.filter((p) => p.id !== item.id).map((p) => p.term),
        ...otherPool.map((p) => p.term),
      ],
      challengeMode,
      rng,
    }),
  )
}

export function buildMixedSlangQuizQuestions(
  allCountries: CountryProfile[],
  maxQuestions: number = 6,
  seed: number = Date.now(),
  challengeMode: QuizChallengeMode = 'classic',
): QuizQuestion[] {
  const rng = mulberry32(seed)
  const fullPool = collectFullPool(allCountries)

  // Pick 1 expression from each shuffled country first so all 6 regions appear
  const picked: PoolCandidate[] = []
  const usedIds = new Set<string>()
  const shuffledCountries = shuffleWithRng(allCountries, rng)

  for (const country of shuffledCountries) {
    if (picked.length >= maxQuestions) break
    const candidates = shuffleWithRng(
      fullPool.filter((p) => p.country.id === country.id && !usedIds.has(p.id)),
      rng,
    )
    if (candidates[0]) {
      picked.push(candidates[0])
      usedIds.add(candidates[0].id)
    }
  }

  if (picked.length < maxQuestions) {
    const remaining = shuffleWithRng(
      fullPool.filter((p) => !usedIds.has(p.id)),
      rng,
    )
    picked.push(...remaining.slice(0, maxQuestions - picked.length))
  }

  return shuffleWithRng(picked, rng).map((item, idx) =>
    buildQuestionFromCandidate({
      idPrefix: 'quiz-mixed',
      item,
      idx,
      distractorMeanings: fullPool.filter((p) => p.id !== item.id).map((p) => p.meaningPt),
      distractorTerms: fullPool.filter((p) => p.id !== item.id).map((p) => p.term),
      challengeMode,
      rng,
    }),
  )
}

export function buildThemedQuizQuestions(
  allCountries: CountryProfile[],
  topic: QuizTopic,
  scopeCountry: CountryProfile | null,
  maxQuestions: number = 6,
  seed: number = Date.now(),
  challengeMode: QuizChallengeMode = 'classic',
): QuizQuestion[] {
  if (topic === 'Todas') {
    return scopeCountry
      ? buildSlangQuizQuestions(scopeCountry, allCountries, maxQuestions, seed, challengeMode)
      : buildMixedSlangQuizQuestions(allCountries, maxQuestions, seed, challengeMode)
  }

  const rng = mulberry32(seed)
  const fullPool = collectFullPool(allCountries)
  const topicPool = fullPool.filter(
    (p) => p.category === topic && (!scopeCountry || p.country.id === scopeCountry.id),
  )

  // Deduplicate exact term+meaning pairs
  const uniqueMap = new Map<string, PoolCandidate>()
  for (const item of shuffleWithRng(topicPool, rng)) {
    const key = `${item.country.id}:${item.term.toLowerCase()}`
    if (!uniqueMap.has(key)) uniqueMap.set(key, item)
  }
  const deduped = Array.from(uniqueMap.values())

  // For mixed themed quizzes, ensure broad country coverage
  const picked: PoolCandidate[] = []
  const usedIds = new Set<string>()

  if (!scopeCountry) {
    for (const country of shuffleWithRng(allCountries, rng)) {
      if (picked.length >= maxQuestions) break
      const cand = deduped.find((p) => p.country.id === country.id && !usedIds.has(p.id))
      if (cand) {
        picked.push(cand)
        usedIds.add(cand.id)
      }
    }
  }

  for (const cand of deduped) {
    if (picked.length >= maxQuestions) break
    if (!usedIds.has(cand.id)) {
      picked.push(cand)
      usedIds.add(cand.id)
    }
  }

  const meaningPool = fullPool.map((p) => p.meaningPt)
  const termPool = fullPool.map((p) => p.term)

  return shuffleWithRng(picked, rng).map((item, idx) =>
    buildQuestionFromCandidate({
      idPrefix: `quiz-topic-${topic.toLowerCase()}`,
      item,
      idx,
      distractorMeanings: meaningPool,
      distractorTerms: termPool,
      challengeMode,
      rng,
    }),
  )
}

export function scoreQuizRound(
  answers: QuizAnswerRecord[],
  totalQuestions: number,
  timeLeftSeconds: number,
  totalSeconds: number,
): QuizSummary {
  const safeTotal = Math.max(1, totalQuestions)
  const correctCount = answers.filter((a) => a.correct).length
  const accuracy = Math.round((correctCount / safeTotal) * 100)

  let currentCombo = 0
  let bestCombo = 0
  for (const ans of answers) {
    if (ans.correct) {
      currentCombo += 1
      if (currentCombo > bestCombo) bestCombo = currentCombo
    } else {
      currentCombo = 0
    }
  }

  const safeTimeLeft = Math.max(0, Math.min(totalSeconds, timeLeftSeconds))
  const timeUsedSeconds = Math.max(0, totalSeconds - safeTimeLeft)
  const speedBonus = correctCount > 0 ? Math.round(safeTimeLeft * 2) : 0
  const comboBonus = bestCombo >= 2 ? (bestCombo - 1) * 15 : 0
  const points = correctCount * 100 + speedBonus + comboBonus
  const xpEarned = correctCount * 10 + (accuracy === 100 ? 20 : accuracy >= 70 ? 10 : 0)

  let label = 'Bora praticar mais!'
  if (accuracy === 100) {
    label = 'Mandou nível nativo!'
  } else if (accuracy >= 80) {
    label = 'Excelente domínio local!'
  } else if (accuracy >= 50) {
    label = 'Muito bom caminho!'
  }

  return {
    correctCount,
    total: safeTotal,
    accuracy,
    bestCombo,
    timeUsedSeconds,
    points,
    xpEarned,
    label,
  }
}

export function isNewBestScore(current: QuizBestScore | undefined, summary: QuizSummary): boolean {
  if (summary.correctCount === 0) return false
  if (!current) return true
  if (summary.points > current.points) return true
  return summary.points === current.points && summary.accuracy > current.accuracy
}
