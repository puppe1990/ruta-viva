import { createHash, randomBytes } from 'node:crypto'
import type { Client } from '@libsql/client'
import { ApiError } from './errors.ts'
import { hashPassword, verifyPassword } from './password.ts'

export interface Tenant {
  id: number
  slug: string
  name: string
}

export interface AccountUser {
  id: number
  tenantId: number
  email: string
  displayName: string
}

export interface AuthSession {
  token: string
  expiresAt: string
  tenant: Tenant
  user: AccountUser
}

export interface SignupInput {
  tenantSlug: string
  tenantName?: string
  email: string
  password: string
  displayName?: string
}

export interface LoginInput {
  tenantSlug: string
  email: string
  password: string
}

export interface AccountStore {
  signup: (input: SignupInput) => Promise<AuthSession>
  login: (input: LoginInput) => Promise<AuthSession>
  getSession: (token: string) => Promise<AuthSession | null>
  logout: (token: string) => Promise<void>
}

const SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{1,39}$/
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000

interface AccountStoreOptions {
  client: Client
  now?: () => Date
}

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

function collapseSpaces(value: string): string {
  return value.trim().replace(/\s+/g, ' ')
}

function normalizeSlug(raw: unknown): string {
  return typeof raw === 'string' ? raw.trim().toLowerCase() : ''
}

function requireSlug(raw: unknown): string {
  const slug = normalizeSlug(raw)
  if (!SLUG_PATTERN.test(slug)) {
    throw new ApiError(
      400,
      'Informe um espaço com slug válido (2 a 40 letras minúsculas, números ou hífen).',
    )
  }
  return slug
}

function normalizeEmail(raw: unknown): string {
  return typeof raw === 'string' ? raw.trim().toLowerCase() : ''
}

function requireEmail(raw: unknown): string {
  const email = normalizeEmail(raw)
  if (email.length > 200 || !EMAIL_PATTERN.test(email)) {
    throw new ApiError(400, 'Informe um e-mail válido.')
  }
  return email
}

function requireNewPassword(raw: unknown): string {
  if (typeof raw !== 'string' || raw.length < 8 || raw.length > 200) {
    throw new ApiError(400, 'A senha precisa ter entre 8 e 200 caracteres.')
  }
  return raw
}

function resolveTenantName(raw: unknown, slug: string): string {
  const name = typeof raw === 'string' ? collapseSpaces(raw).slice(0, 80) : ''
  return name || slug
}

function resolveDisplayName(raw: unknown, email: string): string {
  const name = typeof raw === 'string' ? collapseSpaces(raw).slice(0, 80) : ''
  return name || email.split('@')[0].slice(0, 80)
}

function isUniqueViolation(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error)
  return /UNIQUE/i.test(message)
}

function rowToTenant(row: Record<string, unknown>): Tenant {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    name: String(row.name),
  }
}

function rowToUser(row: Record<string, unknown>): AccountUser {
  return {
    id: Number(row.user_id ?? row.id),
    tenantId: Number(row.tenant_id),
    email: String(row.email),
    displayName: String(row.display_name),
  }
}

export function createAccountStore({
  client,
  now = () => new Date(),
}: AccountStoreOptions): AccountStore {
  async function findTenant(slug: string): Promise<Tenant | null> {
    const result = await client.execute({
      sql: 'SELECT id, slug, name FROM tenants WHERE slug = ?',
      args: [slug],
    })
    return result.rows[0] ? rowToTenant(result.rows[0] as Record<string, unknown>) : null
  }

  async function createSession(tenant: Tenant, user: AccountUser): Promise<AuthSession> {
    const token = `rv_${randomBytes(24).toString('hex')}`
    const createdAt = now()
    const expiresAt = new Date(createdAt.getTime() + SESSION_TTL_MS).toISOString()
    await client.execute({
      sql: `INSERT INTO sessions (token_hash, user_id, tenant_id, expires_at, created_at)
            VALUES (?, ?, ?, ?, ?)`,
      args: [hashToken(token), user.id, tenant.id, expiresAt, createdAt.toISOString()],
    })
    return { token, expiresAt, tenant, user }
  }

  async function ensureTenant(slug: string, tenantName: string): Promise<Tenant> {
    const existing = await findTenant(slug)
    if (existing) {
      return existing
    }
    try {
      await client.execute({
        sql: 'INSERT INTO tenants (slug, name, created_at) VALUES (?, ?, ?)',
        args: [slug, tenantName, now().toISOString()],
      })
    } catch (error) {
      if (!isUniqueViolation(error)) {
        throw error
      }
    }
    const tenant = await findTenant(slug)
    if (!tenant) {
      throw new ApiError(500, 'Não foi possível criar o espaço.')
    }
    return tenant
  }

  async function signup(input: SignupInput): Promise<AuthSession> {
    const slug = requireSlug(input.tenantSlug)
    const email = requireEmail(input.email)
    const password = requireNewPassword(input.password)
    const tenantName = resolveTenantName(input.tenantName, slug)
    const displayName = resolveDisplayName(input.displayName, email)
    const tenant = await ensureTenant(slug, tenantName)

    const existing = await client.execute({
      sql: 'SELECT id FROM users WHERE tenant_id = ? AND email = ?',
      args: [tenant.id, email],
    })
    if (existing.rows.length > 0) {
      throw new ApiError(409, 'Este e-mail já está cadastrado neste espaço.')
    }

    const passwordHash = await hashPassword(password)
    const timestamp = now().toISOString()
    let userId: number
    try {
      const inserted = await client.execute({
        sql: `INSERT INTO users (tenant_id, email, display_name, password_hash, created_at, updated_at)
              VALUES (?, ?, ?, ?, ?, ?)`,
        args: [tenant.id, email, displayName, passwordHash, timestamp, timestamp],
      })
      userId = Number(inserted.lastInsertRowid)
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ApiError(409, 'Este e-mail já está cadastrado neste espaço.')
      }
      throw error
    }

    const user: AccountUser = { id: userId, tenantId: tenant.id, email, displayName }
    return createSession(tenant, user)
  }

  async function login(input: LoginInput): Promise<AuthSession> {
    const slug = normalizeSlug(input.tenantSlug)
    const email = normalizeEmail(input.email)
    const password = typeof input.password === 'string' ? input.password : ''
    if (!slug || !email || !password) {
      throw new ApiError(400, 'Informe espaço, e-mail e senha.')
    }

    const result = await client.execute({
      sql: `SELECT u.id AS user_id, u.tenant_id, u.email, u.display_name, u.password_hash,
                   t.id AS tenant_id_ref, t.slug, t.name AS tenant_name
            FROM users u
            JOIN tenants t ON t.id = u.tenant_id
            WHERE t.slug = ? AND u.email = ?`,
      args: [slug, email],
    })
    const row = result.rows[0] as Record<string, unknown> | undefined
    const credentialsError = new ApiError(401, 'E-mail ou senha inválidos.')
    if (!row || !(await verifyPassword(password, String(row.password_hash)))) {
      throw credentialsError
    }

    const tenant: Tenant = {
      id: Number(row.tenant_id_ref),
      slug: String(row.slug),
      name: String(row.tenant_name),
    }
    const user: AccountUser = {
      id: Number(row.user_id),
      tenantId: Number(row.tenant_id),
      email: String(row.email),
      displayName: String(row.display_name),
    }
    return createSession(tenant, user)
  }

  async function getSession(token: string): Promise<AuthSession | null> {
    if (!token) {
      return null
    }
    const tokenHash = hashToken(token)
    const result = await client.execute({
      sql: `SELECT s.token_hash, s.expires_at,
                   u.id AS user_id, u.tenant_id, u.email, u.display_name,
                   t.id AS tenant_id_ref, t.slug, t.name AS tenant_name
            FROM sessions s
            JOIN users u ON u.id = s.user_id
            JOIN tenants t ON t.id = s.tenant_id
            WHERE s.token_hash = ?`,
      args: [tokenHash],
    })
    const row = result.rows[0] as Record<string, unknown> | undefined
    if (!row) {
      return null
    }

    const expiresAt = String(row.expires_at)
    if (Date.parse(expiresAt) <= now().getTime()) {
      await client.execute({ sql: 'DELETE FROM sessions WHERE token_hash = ?', args: [tokenHash] })
      return null
    }

    return {
      token,
      expiresAt,
      tenant: {
        id: Number(row.tenant_id_ref),
        slug: String(row.slug),
        name: String(row.tenant_name),
      },
      user: rowToUser(row),
    }
  }

  async function logout(token: string): Promise<void> {
    if (!token) {
      return
    }
    await client.execute({
      sql: 'DELETE FROM sessions WHERE token_hash = ?',
      args: [hashToken(token)],
    })
  }

  return { signup, login, getSession, logout }
}
