import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildLearnerSnapshot,
  hydrateLearnerSnapshot,
  parseStoredSession,
  SESSION_STORAGE_KEY,
} from './cloudState.ts'
import type { CloudSession, LearnerSnapshot } from '../types.ts'

function sampleSnapshot(): LearnerSnapshot {
  return {
    learning: {
      selectedCountryId: 'ar',
      level: 'Iniciante',
      streakDays: 2,
      lastActiveDate: '2026-12-29',
      totalXp: 40,
      daily: { dateKey: '2026-12-29', completedIds: ['ar-q1'], xpEarned: 15 },
      savedPhrases: [
        {
          id: 'ar-exp-1',
          countryId: 'ar',
          term: 'Bondi',
          meaningPt: 'Ônibus',
          exampleEs: 'Tomate el bondi.',
          source: 'Países',
          mastered: false,
          savedAt: '2026-12-29T10:00:00.000Z',
        },
      ],
    },
    nativeConversations: { 'ar-scn-cafe': [{ id: 'm1', role: 'user', text: 'Hola' }] },
    tutorMessages: [{ id: 't1', role: 'user', text: 'Oi', countryId: 'ar' }],
    aiExercisesByCountry: {
      ar: [
        {
          id: 'ai-ar-1',
          countryId: 'ar',
          kind: 'choice',
          difficulty: 'Iniciante',
          focusTerm: 'bondi',
          prompt: 'O que é?',
          context: 'Transporte',
          options: ['Ônibus', 'Metrô', 'Táxi', 'Bicicleta'],
          correctAnswer: 'Ônibus',
          explanationPt: 'Bondi é ônibus.',
          xp: 15,
        },
      ],
    },
    quizBestScores: {
      ar: { points: 120, correctCount: 4, total: 5, accuracy: 0.8, durationSeconds: 55 },
    },
  }
}

const sampleSession: CloudSession = {
  token: 'rv_0123456789abcdef0123456789abcdef0123456789abcdef',
  expiresAt: '2027-01-28T12:00:00.000Z',
  tenant: { id: 1, slug: 'escola-solar', name: 'Escola Solar' },
  user: { id: 2, tenantId: 1, email: 'ana@example.com', displayName: 'Ana' },
}

test('buildLearnerSnapshot monta o snapshot com os cinco blocos do app', () => {
  const snapshot = sampleSnapshot()
  const built = buildLearnerSnapshot({
    learning: snapshot.learning,
    nativeConversations: snapshot.nativeConversations,
    tutorMessages: snapshot.tutorMessages,
    aiExercisesByCountry: snapshot.aiExercisesByCountry,
    bestQuizScores: snapshot.quizBestScores,
  })
  assert.deepEqual(built, snapshot)
})

test('hydrateLearnerSnapshot faz roundtrip e devolve null para entrada inválida', () => {
  const snapshot = sampleSnapshot()
  assert.deepEqual(hydrateLearnerSnapshot(snapshot, '2026-12-29'), snapshot)

  assert.equal(hydrateLearnerSnapshot(null), null)
  assert.equal(hydrateLearnerSnapshot('texto'), null)

  const partial = hydrateLearnerSnapshot(
    {
      learning: { selectedCountryId: 'xx', level: 'Iniciante', streakDays: -2 },
      nativeConversations: { ok: [{ id: 'm1', role: 'user', text: 'Hola' }], ruim: 'x' },
      tutorMessages: [{ id: 't1', role: 'user', text: 'Oi', countryId: 'ar' }, 'lixo'],
      aiExercisesByCountry: 'x',
      quizBestScores: { ar: { points: 10 } },
    },
    '2026-12-29',
  )

  assert.equal(partial?.learning.selectedCountryId, 'ar')
  assert.equal(partial?.learning.streakDays, 0)
  assert.deepEqual(Object.keys(partial?.nativeConversations ?? {}), ['ok'])
  assert.equal(partial?.tutorMessages.length, 1)
  assert.deepEqual(partial?.aiExercisesByCountry, {})
  assert.deepEqual(partial?.quizBestScores, {})
})

test('parseStoredSession valida o JSON salvo e rejeita lixo', () => {
  assert.equal(SESSION_STORAGE_KEY, 'ruta-viva-session-v1')
  assert.deepEqual(parseStoredSession(JSON.stringify(sampleSession)), sampleSession)

  assert.equal(parseStoredSession(null), null)
  assert.equal(parseStoredSession('{quebrado'), null)
  assert.equal(parseStoredSession(JSON.stringify({ ...sampleSession, token: '' })), null)
  assert.equal(parseStoredSession(JSON.stringify({ ...sampleSession, tenant: null })), null)
  assert.equal(parseStoredSession(JSON.stringify({ ...sampleSession, user: { id: 2 } })), null)
})
