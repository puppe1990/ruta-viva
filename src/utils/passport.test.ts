import test from "node:test";
import assert from "node:assert/strict";
import { COUNTRIES } from "../data/countries";
import { getExercisesByCountry } from "../data/exercises";
import { computePassportEntries, summarizePassport } from "./passport";

test("computePassportEntries marks stamps and gold status from real progress", () => {
  const exercisesByCountry = Object.fromEntries(
    COUNTRIES.map((c) => [c.id, getExercisesByCountry(c.id)])
  );
  const arExId = exercisesByCountry.ar[0].id;

  const entries = computePassportEntries({
    countries: COUNTRIES,
    exercisesByCountry,
    completedIds: [arExId],
    bestQuizScores: {
      ar: { points: 500, correctCount: 5, total: 6, accuracy: 83, durationSeconds: 45 },
      mx: { points: 400, correctCount: 4, total: 6, accuracy: 67, durationSeconds: 45 },
    },
    savedPhrases: [
      {
        id: "ar-exp-1",
        countryId: "ar",
        term: "Bondi",
        meaningPt: "Ônibus urbano",
        exampleEs: "Tomate el bondi.",
        source: "Transporte",
        mastered: false,
        savedAt: "2026-12-29",
      },
    ],
    nativeConversations: {
      "ar-barista": [{ id: "u1", role: "user", text: "Hola!" }],
    },
  });

  const ar = entries.find((e) => e.countryId === "ar")!;
  const mx = entries.find((e) => e.countryId === "mx")!;
  const cl = entries.find((e) => e.countryId === "cl")!;

  assert.equal(ar.completedCount, 4);
  assert.equal(ar.isStamped, true);
  assert.equal(ar.isGold, true);

  assert.equal(mx.completedCount, 1);
  assert.equal(mx.isStamped, true);
  assert.equal(mx.isGold, false);

  assert.equal(cl.completedCount, 0);
  assert.equal(cl.isStamped, false);

  const summary = summarizePassport(entries);
  assert.equal(summary.stampedCountries, 2);
  assert.equal(summary.goldCountries, 1);
  assert.equal(summary.totalCountries, 6);
  assert.equal(summary.totalMilestonesDone, 5);
});
