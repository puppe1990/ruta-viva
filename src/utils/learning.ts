import type { CountryId, ExerciseItem, LearningState, SavedPhrase } from "../types";

export function getTodayKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getYesterdayKey(date: Date = new Date()): string {
  const prev = new Date(date.getTime());
  prev.setDate(prev.getDate() - 1);
  return getTodayKey(prev);
}

export function normalizeSpanish(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[¿?¡!.,;:"]/g, "")
    .replace(/\s+/g, " ");
}

export function stripAccents(input: string): string {
  return input.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export interface GradeResult {
  correct: boolean;
  missingAccent: boolean;
  feedback: string;
}

export function gradeExerciseAnswer(exercise: ExerciseItem, rawAnswer: string): GradeResult {
  const cleaned = rawAnswer.trim();
  if (!cleaned) {
    return {
      correct: false,
      missingAccent: false,
      feedback: "Escolha ou digite uma resposta antes de conferir.",
    };
  }

  if (exercise.kind === "type") {
    const userNorm = normalizeSpanish(cleaned);
    const candidates = [exercise.correctAnswer, ...(exercise.acceptedAnswers ?? [])].map(
      normalizeSpanish
    );

    if (candidates.includes(userNorm)) {
      return {
        correct: true,
        missingAccent: false,
        feedback: "Excelente! Resposta certa.",
      };
    }

    const userPlain = stripAccents(userNorm);
    const matchedWithoutAccent = candidates.some((c) => stripAccents(c) === userPlain);
    if (matchedWithoutAccent) {
      return {
        correct: true,
        missingAccent: true,
        feedback: `Correto! Fique atento apenas ao acento: "${exercise.correctAnswer}".`,
      };
    }

    return {
      correct: false,
      missingAccent: false,
      feedback: `Quase lá! A resposta esperada é "${exercise.correctAnswer}".`,
    };
  }

  const isExact = cleaned === exercise.correctAnswer;
  return {
    correct: isExact,
    missingAccent: false,
    feedback: isExact
      ? "Muito bem! Resposta correta."
      : `A alternativa correta é "${exercise.correctAnswer}".`,
  };
}

export function recordExerciseCompletion(
  state: LearningState,
  exerciseId: string,
  xp: number,
  todayKey: string = getTodayKey(),
  yesterdayKey: string = getYesterdayKey()
): LearningState {
  const currentDaily =
    state.daily.dateKey === todayKey
      ? state.daily
      : { dateKey: todayKey, completedIds: [], xpEarned: 0 };

  if (currentDaily.completedIds.includes(exerciseId)) {
    return state.daily.dateKey === todayKey ? state : { ...state, daily: currentDaily };
  }

  let nextStreak = state.streakDays;
  if (state.lastActiveDate === todayKey) {
    nextStreak = Math.max(1, state.streakDays);
  } else if (state.lastActiveDate === yesterdayKey) {
    nextStreak = state.streakDays + 1;
  } else {
    nextStreak = 1;
  }

  return {
    ...state,
    streakDays: nextStreak,
    lastActiveDate: todayKey,
    totalXp: state.totalXp + xp,
    daily: {
      dateKey: todayKey,
      completedIds: [...currentDaily.completedIds, exerciseId],
      xpEarned: currentDaily.xpEarned + xp,
    },
  };
}

export function computeLevel(totalXp: number): {
  levelNumber: number;
  title: string;
  currentXp: number;
  nextThreshold: number;
  percent: number;
} {
  const step = 120;
  const levelNumber = Math.floor(Math.max(0, totalXp) / step) + 1;
  const currentXp = Math.max(0, totalXp) % step;
  const titles = [
    "Primeiro Passo",
    "Viajante Curioso",
    "Explorador Local",
    "Bom de Papo",
    "Sotaque Afiado",
    "Quase Nativo",
  ];
  const title = titles[Math.min(levelNumber - 1, titles.length - 1)];
  return {
    levelNumber,
    title,
    currentXp,
    nextThreshold: step,
    percent: Math.min(100, Math.round((currentXp / step) * 100)),
  };
}

export function createInitialLearningState(todayKey: string = getTodayKey()): LearningState {
  return {
    selectedCountryId: "ar",
    level: "Iniciante",
    streakDays: 0,
    lastActiveDate: null,
    totalXp: 0,
    daily: {
      dateKey: todayKey,
      completedIds: [],
      xpEarned: 0,
    },
    savedPhrases: [],
  };
}

export function hydrateLearningState(
  raw: unknown,
  todayKey: string = getTodayKey()
): LearningState {
  const fallback = createInitialLearningState(todayKey);
  if (!raw || typeof raw !== "object") return fallback;
  const obj = raw as Partial<LearningState>;
  const validCountries: CountryId[] = ["ar", "mx", "es", "co", "cl", "pe"];
  const selectedCountryId =
    obj.selectedCountryId && validCountries.includes(obj.selectedCountryId)
      ? obj.selectedCountryId
      : fallback.selectedCountryId;

  const validLevels = ["Iniciante", "Intermediário", "Avançado"] as const;
  const level =
    obj.level && (validLevels as readonly string[]).includes(obj.level)
      ? obj.level
      : fallback.level;

  const daily =
    obj.daily && typeof obj.daily === "object" && obj.daily.dateKey === todayKey
      ? {
          dateKey: todayKey,
          completedIds: Array.isArray(obj.daily.completedIds)
            ? obj.daily.completedIds.filter((id): id is string => typeof id === "string")
            : [],
          xpEarned: typeof obj.daily.xpEarned === "number" ? Math.max(0, obj.daily.xpEarned) : 0,
        }
      : fallback.daily;

  const savedPhrases: SavedPhrase[] = Array.isArray(obj.savedPhrases)
    ? obj.savedPhrases.filter(
        (p): p is SavedPhrase =>
          Boolean(p) &&
          typeof p.id === "string" &&
          typeof p.term === "string" &&
          typeof p.meaningPt === "string"
      )
    : [];

  return {
    selectedCountryId,
    level,
    streakDays: typeof obj.streakDays === "number" ? Math.max(0, obj.streakDays) : 0,
    lastActiveDate: typeof obj.lastActiveDate === "string" ? obj.lastActiveDate : null,
    totalXp: typeof obj.totalXp === "number" ? Math.max(0, obj.totalXp) : 0,
    daily,
    savedPhrases,
  };
}

export function toggleSavedPhrase(
  list: SavedPhrase[],
  phrase: Omit<SavedPhrase, "mastered" | "savedAt">
): SavedPhrase[] {
  const exists = list.some((item) => item.id === phrase.id);
  if (exists) {
    return list.filter((item) => item.id !== phrase.id);
  }
  return [
    {
      ...phrase,
      mastered: false,
      savedAt: new Date().toISOString(),
    },
    ...list,
  ];
}

export function countCompletedForCountry(
  completedIds: string[],
  exercises: ExerciseItem[]
): number {
  const set = new Set(completedIds);
  return exercises.filter((ex) => set.has(ex.id)).length;
}
