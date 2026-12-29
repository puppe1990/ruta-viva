import { mkdirSync } from 'node:fs'
import path from 'node:path'
import { createClient, type Client } from '@libsql/client'
import { SCHEMA_STATEMENTS } from './schema.ts'

function defaultDatabasePath(): string {
  const dataDir = process.env.CLEAT_DATA_DIR?.trim() || 'data'
  return path.join(dataDir, 'ruta-viva.db')
}

function isUrl(value: string): boolean {
  return /^(file|libsql|https?):/.test(value)
}

export function resolveDatabaseTarget(explicitPath?: string): { url: string; filePath?: string } {
  const raw = explicitPath?.trim() || process.env.DATABASE_PATH?.trim() || defaultDatabasePath()

  if (isUrl(raw)) {
    if (!raw.startsWith('file:')) {
      return { url: raw }
    }
    const filePath = raw.slice('file:'.length)
    return { url: raw, filePath: filePath && filePath !== ':memory:' ? filePath : undefined }
  }

  const absolute = path.resolve(raw)
  return { url: `file:${absolute}`, filePath: absolute }
}

export function createDatabase(explicitPath?: string): Client {
  const target = resolveDatabaseTarget(explicitPath)
  if (target.filePath) {
    mkdirSync(path.dirname(target.filePath), { recursive: true })
  }
  return createClient({ url: target.url })
}

export async function migrateDatabase(client: Client): Promise<void> {
  for (const statement of SCHEMA_STATEMENTS) {
    await client.execute(statement)
  }
}
