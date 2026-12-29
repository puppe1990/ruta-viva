import type { CountryId, CountryProfile } from "../types";

export interface QuizQuestion {
  id: string;
  countryId?: CountryId;
  countryName?: string;
  term: string;
  direction: "term-to-meaning" | "meaning-to-term";
  prompt: string;
  context: string;
  options: string[];
  correctAnswer: string;
  exampleEs: string;
  meaningPt: string;
  category: string;
}

export interface QuizAnswerRecord {
  question: QuizQuestion;
  chosen: string;
  correct: boolean;
}

export interface QuizBestScore {
  points: number;
  correctCount: number;
  total: number;
  accuracy: number;
  durationSeconds: number;
}

export interface QuizSummary {
  correctCount: number;
  total: number;
  accuracy: number;
  bestCombo: number;
  timeUsedSeconds: number;
  points: number;
  xpEarned: number;
  label: string;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function prepEm(country: CountryProfile): string {
  if (country.id === "mx" || country.id === "cl" || country.id === "pe") {
    return `no ${country.name}`;
  }
  return `na ${country.name}`;
}

export function buildSlangQuizQuestions(
  country: CountryProfile,
  allCountries: CountryProfile[],
  maxQuestions: number = 6,
  seed: number = Date.now()
): QuizQuestion[] {
  const rng = mulberry32(seed);
  const em = prepEm(country);

  const pool = [
    ...country.expressions.map((exp) => ({
      id: exp.id,
      term: exp.term,
      meaningPt: exp.meaningPt,
      exampleEs: exp.exampleEs,
      category: exp.category,
    })),
    ...country.falseFriends.map((ff) => ({
      id: ff.id,
      term: ff.spanish,
      meaningPt: ff.realMeaningPt,
      exampleEs: ff.exampleEs,
      category: "Falso cognato",
    })),
  ];

  const otherPool = allCountries
    .filter((c) => c.id !== country.id)
    .flatMap((c) =>
      c.expressions.map((exp) => ({
        term: exp.term,
        meaningPt: exp.meaningPt,
      }))
    );

  const selected = shuffleWithRng(pool, rng).slice(0, Math.min(maxQuestions, pool.length));

  return selected.map((item, idx) => {
    const direction: QuizQuestion["direction"] =
      idx % 2 === 0 ? "term-to-meaning" : "meaning-to-term";

    if (direction === "term-to-meaning") {
      const sameCountryMeanings = pool
        .filter((p) => p.id !== item.id && p.meaningPt !== item.meaningPt)
        .map((p) => p.meaningPt);
      const otherMeanings = otherPool
        .filter((p) => p.meaningPt !== item.meaningPt)
        .map((p) => p.meaningPt);
      const distractors = Array.from(
        new Set([...shuffleWithRng(sameCountryMeanings, rng), ...shuffleWithRng(otherMeanings, rng)])
      ).slice(0, 3);

      return {
        id: `quiz-${country.id}-${item.id}-${idx}`,
        countryId: country.id,
        countryName: country.name,
        term: item.term,
        direction,
        prompt: `O que significa "${item.term}" ${em}?`,
        context: item.category,
        options: shuffleWithRng([item.meaningPt, ...distractors], rng),
        correctAnswer: item.meaningPt,
        exampleEs: item.exampleEs,
        meaningPt: item.meaningPt,
        category: item.category,
      };
    }

    const sameCountryTerms = pool
      .filter((p) => p.id !== item.id && p.term !== item.term)
      .map((p) => p.term);
    const otherTerms = otherPool
      .filter((p) => p.term !== item.term)
      .map((p) => p.term);
    const distractors = Array.from(
      new Set([...shuffleWithRng(sameCountryTerms, rng), ...shuffleWithRng(otherTerms, rng)])
    ).slice(0, 3);

    return {
      id: `quiz-${country.id}-${item.id}-${idx}`,
      countryId: country.id,
      countryName: country.name,
      term: item.term,
      direction,
      prompt: `Qual expressão ${em} significa "${item.meaningPt}"?`,
      context: item.category,
      options: shuffleWithRng([item.term, ...distractors], rng),
      correctAnswer: item.term,
      exampleEs: item.exampleEs,
      meaningPt: item.meaningPt,
      category: item.category,
    };
  });
}

export function buildMixedSlangQuizQuestions(
  allCountries: CountryProfile[],
  maxQuestions: number = 6,
  seed: number = Date.now()
): QuizQuestion[] {
  const rng = mulberry32(seed);
  const fullPool = allCountries.flatMap((country) => [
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
      category: "Falso cognato",
    })),
  ]);

  // Pick 1 expression from each shuffled country first so all 6 regions appear
  const picked: typeof fullPool = [];
  const usedIds = new Set<string>();
  const shuffledCountries = shuffleWithRng(allCountries, rng);

  for (const country of shuffledCountries) {
    if (picked.length >= maxQuestions) break;
    const candidates = shuffleWithRng(
      fullPool.filter((p) => p.country.id === country.id && !usedIds.has(p.id)),
      rng
    );
    if (candidates[0]) {
      picked.push(candidates[0]);
      usedIds.add(candidates[0].id);
    }
  }

  if (picked.length < maxQuestions) {
    const remaining = shuffleWithRng(
      fullPool.filter((p) => !usedIds.has(p.id)),
      rng
    );
    picked.push(...remaining.slice(0, maxQuestions - picked.length));
  }

  return shuffleWithRng(picked, rng).map((item, idx) => {
    const em = prepEm(item.country);
    const direction: QuizQuestion["direction"] =
      idx % 2 === 0 ? "term-to-meaning" : "meaning-to-term";

    if (direction === "term-to-meaning") {
      const distractors = Array.from(
        new Set(
          shuffleWithRng(
            fullPool
              .filter((p) => p.id !== item.id && p.meaningPt !== item.meaningPt)
              .map((p) => p.meaningPt),
            rng
          )
        )
      ).slice(0, 3);

      return {
        id: `quiz-mixed-${item.country.id}-${item.id}-${idx}`,
        countryId: item.country.id,
        countryName: item.country.name,
        term: item.term,
        direction,
        prompt: `O que significa "${item.term}" ${em}?`,
        context: item.category,
        options: shuffleWithRng([item.meaningPt, ...distractors], rng),
        correctAnswer: item.meaningPt,
        exampleEs: item.exampleEs,
        meaningPt: item.meaningPt,
        category: item.category,
      };
    }

    const distractors = Array.from(
      new Set(
        shuffleWithRng(
          fullPool
            .filter((p) => p.id !== item.id && p.term !== item.term)
            .map((p) => p.term),
          rng
        )
      )
    ).slice(0, 3);

    return {
      id: `quiz-mixed-${item.country.id}-${item.id}-${idx}`,
      countryId: item.country.id,
      countryName: item.country.name,
      term: item.term,
      direction,
      prompt: `Qual expressão ${em} significa "${item.meaningPt}"?`,
      context: item.category,
      options: shuffleWithRng([item.term, ...distractors], rng),
      correctAnswer: item.term,
      exampleEs: item.exampleEs,
      meaningPt: item.meaningPt,
      category: item.category,
    };
  });
}

export function scoreQuizRound(
  answers: QuizAnswerRecord[],
  totalQuestions: number,
  timeLeftSeconds: number,
  totalSeconds: number
): QuizSummary {
  const safeTotal = Math.max(1, totalQuestions);
  const correctCount = answers.filter((a) => a.correct).length;
  const accuracy = Math.round((correctCount / safeTotal) * 100);

  let currentCombo = 0;
  let bestCombo = 0;
  for (const ans of answers) {
    if (ans.correct) {
      currentCombo += 1;
      if (currentCombo > bestCombo) bestCombo = currentCombo;
    } else {
      currentCombo = 0;
    }
  }

  const safeTimeLeft = Math.max(0, Math.min(totalSeconds, timeLeftSeconds));
  const timeUsedSeconds = Math.max(0, totalSeconds - safeTimeLeft);
  const speedBonus = correctCount > 0 ? Math.round(safeTimeLeft * 2) : 0;
  const comboBonus = bestCombo >= 2 ? (bestCombo - 1) * 15 : 0;
  const points = correctCount * 100 + speedBonus + comboBonus;
  const xpEarned = correctCount * 10 + (accuracy === 100 ? 20 : accuracy >= 70 ? 10 : 0);

  let label = "Bora praticar mais!";
  if (accuracy === 100) {
    label = "Mandou nível nativo!";
  } else if (accuracy >= 80) {
    label = "Excelente domínio local!";
  } else if (accuracy >= 50) {
    label = "Muito bom caminho!";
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
  };
}

export function isNewBestScore(
  current: QuizBestScore | undefined,
  summary: QuizSummary
): boolean {
  if (summary.correctCount === 0) return false;
  if (!current) return true;
  if (summary.points > current.points) return true;
  return summary.points === current.points && summary.accuracy > current.accuracy;
}
