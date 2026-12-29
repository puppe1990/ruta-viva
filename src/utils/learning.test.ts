import test from "node:test";
import assert from "node:assert/strict";
import {
  computeLevel,
  countCompletedForCountry,
  createInitialLearningState,
  gradeExerciseAnswer,
  hydrateLearningState,
  normalizeSpanish,
  recordExerciseCompletion,
  toggleSavedPhrase,
} from "./learning";
import type { ExerciseItem } from "../types";

const sampleChoice: ExerciseItem = {
  id: "ar-q1",
  countryId: "ar",
  kind: "choice",
  difficulty: "Iniciante",
  focusTerm: "Bondi",
  prompt: "O que é bondi?",
  context: "Transporte",
  options: ["Ônibus", "Metrô", "Táxi", "Bicicleta"],
  correctAnswer: "Ônibus",
  explanationPt: "Bondi é ônibus em Buenos Aires.",
  xp: 15,
};

const sampleType: ExerciseItem = {
  id: "ar-q5",
  countryId: "ar",
  kind: "type",
  difficulty: "Iniciante",
  focusTerm: "Bárbaro",
  prompt: "Traduza Ótimo!",
  context: "Confirmação",
  correctAnswer: "bárbaro",
  acceptedAnswers: ["bárbaro", "genial"],
  explanationPt: "Muito comum na Argentina.",
  xp: 20,
};

test("normalizeSpanish removes punctuation and trims extra spaces", () => {
  assert.equal(normalizeSpanish("  ¿Qué   onda!  "), "qué onda");
});

test("gradeExerciseAnswer handles choice, exact type, and missing accents", () => {
  assert.equal(gradeExerciseAnswer(sampleChoice, "Ônibus").correct, true);
  assert.equal(gradeExerciseAnswer(sampleChoice, "Metrô").correct, false);
  assert.equal(gradeExerciseAnswer(sampleChoice, "").correct, false);

  const exact = gradeExerciseAnswer(sampleType, "¡Bárbaro!");
  assert.equal(exact.correct, true);
  assert.equal(exact.missingAccent, false);

  const noAccent = gradeExerciseAnswer(sampleType, "barbaro");
  assert.equal(noAccent.correct, true);
  assert.equal(noAccent.missingAccent, true);
  assert.match(noAccent.feedback, /acento/i);
});

test("recordExerciseCompletion increments streak across consecutive days and avoids double XP", () => {
  const initial = createInitialLearningState("2026-12-28");
  const day1 = recordExerciseCompletion(initial, "ar-q1", 15, "2026-12-28", "2026-12-27");
  assert.equal(day1.streakDays, 1);
  assert.equal(day1.totalXp, 15);
  assert.equal(day1.daily.xpEarned, 15);

  const duplicate = recordExerciseCompletion(day1, "ar-q1", 15, "2026-12-28", "2026-12-27");
  assert.equal(duplicate.totalXp, 15);

  const day2 = recordExerciseCompletion(day1, "ar-q2", 15, "2026-12-29", "2026-12-28");
  assert.equal(day2.streakDays, 2);
  assert.equal(day2.totalXp, 30);
  assert.equal(day2.daily.completedIds.length, 1);

  const gapDay = recordExerciseCompletion(day2, "ar-q3", 20, "2027-01-05", "2027-01-04");
  assert.equal(gapDay.streakDays, 1);
  assert.equal(gapDay.totalXp, 50);
});

test("computeLevel and hydrateLearningState work deterministically", () => {
  const lvl = computeLevel(130);
  assert.equal(lvl.levelNumber, 2);
  assert.equal(lvl.currentXp, 10);

  const hydrated = hydrateLearningState(
    { selectedCountryId: "mx", streakDays: 4, totalXp: 80, daily: { dateKey: "old", completedIds: ["a"], xpEarned: 10 } },
    "2026-12-29"
  );
  assert.equal(hydrated.selectedCountryId, "mx");
  assert.equal(hydrated.daily.dateKey, "2026-12-29");
  assert.equal(hydrated.daily.completedIds.length, 0);
});

test("toggleSavedPhrase adds and removes items cleanly", () => {
  const added = toggleSavedPhrase([], {
    id: "mx-exp-1",
    countryId: "mx",
    term: "¿Qué onda?",
    meaningPt: "E aí?",
    exampleEs: "¡Qué onda, amigo!",
    source: "México",
  });
  assert.equal(added.length, 1);
  const removed = toggleSavedPhrase(added, {
    id: "mx-exp-1",
    countryId: "mx",
    term: "¿Qué onda?",
    meaningPt: "E aí?",
    exampleEs: "¡Qué onda, amigo!",
    source: "México",
  });
  assert.equal(removed.length, 0);
  assert.equal(countCompletedForCountry(["ar-q1"], [sampleChoice, sampleType]), 1);
});
