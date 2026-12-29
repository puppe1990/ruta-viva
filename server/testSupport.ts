import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import type { Client } from '@libsql/client'
import { createDatabase, migrateDatabase } from './db.ts'
import type { LearnerSnapshot } from '../src/types.ts'

export interface TempDatabase {
  client: Client
  dbPath: string
  close: () => void
}

export async function createTempDatabase(prefix = 'ruta-viva-'): Promise<TempDatabase> {
  const dir = mkdtempSync(path.join(tmpdir(), prefix))
  const dbPath = path.join(dir, 'test.db')
  const client = createDatabase(dbPath)
  await migrateDatabase(client)

  return {
    client,
    dbPath,
    close() {
      client.close()
      rmSync(dir, { recursive: true, force: true })
    },
  }
}

export function sampleSnapshot(): LearnerSnapshot {
  return {
    learning: {
      selectedCountryId: 'ar',
      level: 'Iniciante',
      streakDays: 2,
      lastActiveDate: '2026-12-29',
      totalXp: 40,
      daily: {
        dateKey: '2026-12-29',
        completedIds: ['ar-q1', 'ar-q2'],
        xpEarned: 30,
      },
      savedPhrases: [
        {
          id: 'ar-exp-1',
          countryId: 'ar',
          term: 'Bondi',
          meaningPt: 'Ônibus urbano',
          exampleEs: 'Tomate el bondi 152.',
          source: 'Países',
          mastered: true,
          savedAt: '2026-12-29T10:00:00.000Z',
        },
        {
          id: 'mx-exp-2',
          countryId: 'mx',
          term: 'Chido',
          meaningPt: 'Legal',
          exampleEs: 'Qué chido tu barrio.',
          source: 'Comparador de gírias',
          mastered: false,
          savedAt: '2026-12-28T10:00:00.000Z',
        },
      ],
    },
    nativeConversations: {
      'ar-scn-cafe': [
        {
          id: 'm1',
          role: 'assistant',
          text: '¡Hola! ¿Qué te sirvo?',
          translationPt: 'Olá! O que te sirvo?',
          slangNotes: [{ term: 'che', meaningPt: 'ei' }],
          suggestedReplies: ['Hola', 'Un café por favor'],
          feedbackPt: 'Muy bien',
        },
        { id: 'm2', role: 'user', text: 'Hola, un café por favor' },
      ],
    },
    tutorMessages: [
      { id: 't1', role: 'user', text: 'O que é bondi?', countryId: 'ar', contextLabel: 'Países' },
      { id: 't2', role: 'assistant', text: 'Bondi é ônibus em Buenos Aires.', countryId: 'ar' },
    ],
    aiExercisesByCountry: {
      ar: [
        {
          id: 'ai-ar-1',
          countryId: 'ar',
          kind: 'choice',
          difficulty: 'Iniciante',
          focusTerm: 'bondi',
          prompt: 'O que é bondi?',
          context: 'Transporte em Buenos Aires',
          options: ['Ônibus', 'Metrô', 'Táxi', 'Bicicleta'],
          correctAnswer: 'Ônibus',
          explanationPt: 'Bondi é ônibus em Buenos Aires.',
          xp: 15,
        },
      ],
    },
    quizBestScores: {
      ar: { points: 120, correctCount: 4, total: 5, accuracy: 0.8, durationSeconds: 55 },
      mixed: { points: 90, correctCount: 3, total: 5, accuracy: 0.6, durationSeconds: 70 },
    },
  }
}
