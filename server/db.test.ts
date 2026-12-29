import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { createDatabase, migrateDatabase } from './db.ts'

test('migrateDatabase cria as tabelas multitenant e pode rodar duas vezes', async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'ruta-db-'))
  const client = createDatabase(path.join(dir, 'nested', 'app.db'))

  try {
    await migrateDatabase(client)
    await migrateDatabase(client)

    const result = await client.execute(
      "SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name",
    )
    const names = result.rows.map((row) => String(row.name))

    for (const table of [
      'tenants',
      'users',
      'sessions',
      'learner_profiles',
      'daily_completions',
      'saved_phrases',
      'native_conversations',
      'tutor_messages',
      'ai_exercises',
      'quiz_best_scores',
    ]) {
      assert.ok(names.includes(table), `tabela ${table} ausente`)
    }
  } finally {
    client.close()
    rmSync(dir, { recursive: true, force: true })
  }
})
