import test from "node:test";
import assert from "node:assert/strict";
import { COUNTRIES } from "../data/countries";
import {
  buildMixedSlangQuizQuestions,
  buildSlangQuizQuestions,
  buildThemedQuizQuestions,
  isNewBestScore,
  scoreQuizRound,
} from "./quiz";

test("buildSlangQuizQuestions generates 4 unique options per question deterministically", () => {
  const ar = COUNTRIES[0];
  const qs = buildSlangQuizQuestions(ar, COUNTRIES, 6, 42);
  assert.equal(qs.length, 6);
  for (const q of qs) {
    assert.equal(q.options.length, 4);
    assert.equal(new Set(q.options).size, 4);
    assert.equal(q.options.includes(q.correctAnswer), true);
  }

  const sameSeed = buildSlangQuizQuestions(ar, COUNTRIES, 6, 42);
  assert.deepEqual(
    qs.map((q) => q.id),
    sameSeed.map((q) => q.id)
  );
});

test("buildMixedSlangQuizQuestions includes all 6 countries with valid unique options", () => {
  const qs = buildMixedSlangQuizQuestions(COUNTRIES, 6, 123);
  assert.equal(qs.length, 6);
  const countryIds = new Set(qs.map((q) => q.countryId));
  assert.equal(countryIds.size, 6);
  for (const q of qs) {
    assert.equal(q.options.length, 4);
    assert.equal(new Set(q.options).size, 4);
    assert.equal(q.options.includes(q.correctAnswer), true);
    assert.ok(q.countryName);
  }
});

test("buildThemedQuizQuestions creates topic-filtered rounds for Flerte and Comida", () => {
  const flirtMixed = buildThemedQuizQuestions(COUNTRIES, "Flerte", null, 6, 11);
  assert.equal(flirtMixed.length, 6);
  for (const q of flirtMixed) {
    assert.equal(q.category, "Flerte");
    assert.equal(q.options.length, 4);
    assert.equal(new Set(q.options).size, 4);
    assert.equal(q.options.includes(q.correctAnswer), true);
  }

  const foodAr = buildThemedQuizQuestions(COUNTRIES, "Comida", COUNTRIES[0], 4, 21);
  assert.ok(foodAr.length >= 2);
  for (const q of foodAr) {
    assert.equal(q.category, "Comida");
    assert.equal(q.countryId, "ar");
    assert.equal(q.options.length, 4);
    assert.equal(q.options.includes(q.correctAnswer), true);
  }
});

test("listening mode generates audio-to-meaning prompts without leaking the Spanish term", () => {
  const qs = buildThemedQuizQuestions(COUNTRIES, "Flerte", null, 6, 99, "listening");
  assert.equal(qs.length, 6);
  for (const q of qs) {
    assert.equal(q.direction, "audio-to-meaning");
    assert.equal(q.prompt.toLowerCase().includes(q.term.toLowerCase()), false);
    assert.ok(q.audioText && q.audioText.length > 0);
    assert.equal(q.options.length, 4);
    assert.equal(q.options.includes(q.correctAnswer), true);
  }

  const countryListen = buildSlangQuizQuestions(COUNTRIES[1], COUNTRIES, 5, 5, "listening");
  for (const q of countryListen) {
    assert.equal(q.direction, "audio-to-meaning");
    assert.equal(q.prompt.toLowerCase().includes(q.term.toLowerCase()), false);
    assert.ok(q.audioText);
  }
});

test("scoreQuizRound rewards accuracy, combos, and speed bonus", () => {
  const mx = COUNTRIES[1];
  const qs = buildSlangQuizQuestions(mx, COUNTRIES, 4, 7);
  const allCorrect = qs.map((question) => ({
    question,
    chosen: question.correctAnswer,
    correct: true,
  }));

  const perfect = scoreQuizRound(allCorrect, 4, 20, 45);
  assert.equal(perfect.correctCount, 4);
  assert.equal(perfect.accuracy, 100);
  assert.equal(perfect.bestCombo, 4);
  assert.equal(perfect.timeUsedSeconds, 25);
  assert.equal(perfect.points, 400 + 40 + 45);
  assert.equal(perfect.xpEarned, 60);
  assert.equal(perfect.label, "Mandou nível nativo!");

  const none = scoreQuizRound([], 4, 0, 45);
  assert.equal(none.points, 0);
  assert.equal(none.xpEarned, 0);
  assert.equal(isNewBestScore(undefined, none), false);
  assert.equal(isNewBestScore(undefined, perfect), true);
  assert.equal(
    isNewBestScore(
      { points: 485, correctCount: 4, total: 4, accuracy: 100, durationSeconds: 45 },
      perfect
    ),
    false
  );
});
