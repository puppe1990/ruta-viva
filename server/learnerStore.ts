import type { Client, InStatement } from '@libsql/client'
import { ApiError } from './errors.ts'
import { normalizeSnapshot } from './snapshot.ts'
import type {
  CountryId,
  ExerciseItem,
  LearnerSnapshot,
  NativeChatMessage,
  QuizBestScore,
  SavedPhrase,
  StudyLevel,
} from '../src/types.ts'

export interface LearnerScope {
  tenantId: number
  userId: number
}

export interface StoredSnapshot {
  state: LearnerSnapshot
  updatedAt: string
}

export interface LearnerStore {
  load: (scope: LearnerScope) => Promise<StoredSnapshot | null>
  save: (scope: LearnerScope, snapshot: unknown) => Promise<{ updatedAt: string }>
}

interface LearnerStoreOptions {
  client: Client
  now?: () => Date
}

type Row = Record<string, unknown>

function parseJson<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== 'string') return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function scopeArgs(scope: LearnerScope): [number, number] {
  return [scope.tenantId, scope.userId]
}

export function createLearnerStore({
  client,
  now = () => new Date(),
}: LearnerStoreOptions): LearnerStore {
  async function assertMember(scope: LearnerScope): Promise<void> {
    const result = await client.execute({
      sql: 'SELECT id FROM users WHERE id = ? AND tenant_id = ?',
      args: [scope.userId, scope.tenantId],
    })
    if (result.rows.length === 0) {
      throw new ApiError(403, 'Usuário não pertence a este espaço.')
    }
  }

  async function load(scope: LearnerScope): Promise<StoredSnapshot | null> {
    await assertMember(scope)
    const args = scopeArgs(scope)

    const profileResult = await client.execute({
      sql: `SELECT selected_country_id, level, streak_days, last_active_date, total_xp,
                   daily_date_key, daily_xp_earned, updated_at
            FROM learner_profiles WHERE tenant_id = ? AND user_id = ?`,
      args,
    })
    const profile = profileResult.rows[0] as Row | undefined
    if (!profile) {
      return null
    }

    const [completions, phrasesResult, nativeResult, tutorResult, aiResult, quizResult] =
      await Promise.all([
        client.execute({
          sql: `SELECT exercise_id FROM daily_completions
                WHERE tenant_id = ? AND user_id = ? AND date_key = ? ORDER BY position ASC`,
          args: [...args, String(profile.daily_date_key)],
        }),
        client.execute({
          sql: `SELECT id, country_id, term, meaning_pt, example_es, source, mastered, saved_at
                FROM saved_phrases WHERE tenant_id = ? AND user_id = ? ORDER BY position ASC`,
          args,
        }),
        client.execute({
          sql: `SELECT persona_id, messages_json FROM native_conversations
                WHERE tenant_id = ? AND user_id = ? ORDER BY persona_id ASC`,
          args,
        }),
        client.execute({
          sql: `SELECT id, role, text, country_id, context_label FROM tutor_messages
                WHERE tenant_id = ? AND user_id = ? ORDER BY seq ASC`,
          args,
        }),
        client.execute({
          sql: `SELECT country_id, items_json FROM ai_exercises
                WHERE tenant_id = ? AND user_id = ? ORDER BY country_id ASC`,
          args,
        }),
        client.execute({
          sql: `SELECT scope_key, points, correct_count, total, accuracy, duration_seconds
                FROM quiz_best_scores WHERE tenant_id = ? AND user_id = ? ORDER BY scope_key ASC`,
          args,
        }),
      ])

    const savedPhrases: SavedPhrase[] = phrasesResult.rows.map((row) => ({
      id: String(row.id),
      countryId: String(row.country_id) as CountryId,
      term: String(row.term),
      meaningPt: String(row.meaning_pt),
      exampleEs: String(row.example_es),
      source: String(row.source),
      mastered: Number(row.mastered) === 1,
      savedAt: String(row.saved_at),
    }))

    const nativeConversations: Record<string, NativeChatMessage[]> = {}
    for (const row of nativeResult.rows) {
      nativeConversations[String(row.persona_id)] = parseJson<NativeChatMessage[]>(
        row.messages_json,
        [],
      )
    }

    const tutorMessages = tutorResult.rows.map((row) => {
      const message: LearnerSnapshot['tutorMessages'][number] = {
        id: String(row.id),
        role: String(row.role) === 'assistant' ? 'assistant' : 'user',
        text: String(row.text),
        countryId: String(row.country_id) as CountryId,
      }
      if (row.context_label !== null && row.context_label !== undefined) {
        message.contextLabel = String(row.context_label)
      }
      return message
    })

    const aiExercisesByCountry: Record<string, ExerciseItem[]> = {}
    for (const row of aiResult.rows) {
      aiExercisesByCountry[String(row.country_id)] = parseJson<ExerciseItem[]>(row.items_json, [])
    }

    const quizBestScores: Record<string, QuizBestScore> = {}
    for (const row of quizResult.rows) {
      quizBestScores[String(row.scope_key)] = {
        points: Number(row.points),
        correctCount: Number(row.correct_count),
        total: Number(row.total),
        accuracy: Number(row.accuracy),
        durationSeconds: Number(row.duration_seconds),
      }
    }

    return {
      updatedAt: String(profile.updated_at),
      state: {
        learning: {
          selectedCountryId: String(profile.selected_country_id) as CountryId,
          level: String(profile.level) as StudyLevel,
          streakDays: Number(profile.streak_days),
          lastActiveDate:
            profile.last_active_date === null || profile.last_active_date === undefined
              ? null
              : String(profile.last_active_date),
          totalXp: Number(profile.total_xp),
          daily: {
            dateKey: String(profile.daily_date_key),
            completedIds: completions.rows.map((row) => String(row.exercise_id)),
            xpEarned: Number(profile.daily_xp_earned),
          },
          savedPhrases,
        },
        nativeConversations,
        tutorMessages,
        aiExercisesByCountry,
        quizBestScores,
      },
    }
  }

  async function save(scope: LearnerScope, rawSnapshot: unknown): Promise<{ updatedAt: string }> {
    await assertMember(scope)
    const snapshot = normalizeSnapshot(rawSnapshot)
    const updatedAt = now().toISOString()
    const args = scopeArgs(scope)
    const deleteTables = [
      'learner_profiles',
      'daily_completions',
      'saved_phrases',
      'native_conversations',
      'tutor_messages',
      'ai_exercises',
      'quiz_best_scores',
    ]
    const statements: InStatement[] = deleteTables.map((table) => ({
      sql: `DELETE FROM ${table} WHERE tenant_id = ? AND user_id = ?`,
      args,
    }))

    const { learning } = snapshot
    statements.push({
      sql: `INSERT INTO learner_profiles (
              tenant_id, user_id, selected_country_id, level, streak_days, last_active_date,
              total_xp, daily_date_key, daily_xp_earned, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        ...args,
        learning.selectedCountryId,
        learning.level,
        learning.streakDays,
        learning.lastActiveDate,
        learning.totalXp,
        learning.daily.dateKey,
        learning.daily.xpEarned,
        updatedAt,
      ],
    })

    learning.daily.completedIds.forEach((exerciseId, position) => {
      statements.push({
        sql: `INSERT INTO daily_completions (tenant_id, user_id, date_key, exercise_id, position)
              VALUES (?, ?, ?, ?, ?)`,
        args: [...args, learning.daily.dateKey, exerciseId, position],
      })
    })

    learning.savedPhrases.forEach((phrase, position) => {
      statements.push({
        sql: `INSERT INTO saved_phrases (
                tenant_id, user_id, id, position, country_id, term, meaning_pt, example_es,
                source, mastered, saved_at
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          ...args,
          phrase.id,
          position,
          phrase.countryId,
          phrase.term,
          phrase.meaningPt,
          phrase.exampleEs,
          phrase.source,
          phrase.mastered ? 1 : 0,
          phrase.savedAt,
        ],
      })
    })

    for (const [personaId, messages] of Object.entries(snapshot.nativeConversations)) {
      statements.push({
        sql: `INSERT INTO native_conversations (tenant_id, user_id, persona_id, messages_json, updated_at)
              VALUES (?, ?, ?, ?, ?)`,
        args: [...args, personaId, JSON.stringify(messages), updatedAt],
      })
    }

    snapshot.tutorMessages.forEach((message, seq) => {
      statements.push({
        sql: `INSERT INTO tutor_messages (
                tenant_id, user_id, seq, id, role, text, country_id, context_label
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          ...args,
          seq,
          message.id,
          message.role,
          message.text,
          message.countryId,
          message.contextLabel ?? null,
        ],
      })
    })

    for (const [countryId, items] of Object.entries(snapshot.aiExercisesByCountry)) {
      statements.push({
        sql: `INSERT INTO ai_exercises (tenant_id, user_id, country_id, items_json, updated_at)
              VALUES (?, ?, ?, ?, ?)`,
        args: [...args, countryId, JSON.stringify(items), updatedAt],
      })
    }

    for (const [scopeKey, score] of Object.entries(snapshot.quizBestScores)) {
      statements.push({
        sql: `INSERT INTO quiz_best_scores (
                tenant_id, user_id, scope_key, points, correct_count, total, accuracy,
                duration_seconds, updated_at
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          ...args,
          scopeKey,
          score.points,
          score.correctCount,
          score.total,
          score.accuracy,
          score.durationSeconds,
          updatedAt,
        ],
      })
    }

    await client.batch(statements, 'write')
    return { updatedAt }
  }

  return { load, save }
}
