import express, { type NextFunction, type Request, type Response } from 'express'
import type { Client } from '@libsql/client'
import { createAccountStore, type AuthSession, type SignupInput } from './accountStore.ts'
import { createLearnerStore } from './learnerStore.ts'
import { ApiError } from './errors.ts'
import { registerAiRoutes } from './aiRoutes.ts'

export interface CreateAppOptions {
  client: Client
  now?: () => Date
}

type RouteHandler = (req: Request, res: Response) => Promise<void> | void

function route(handler: RouteHandler) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(handler(req, res)).catch(next)
  }
}

function bearerToken(req: Request): string | null {
  const header = req.headers.authorization
  if (typeof header !== 'string') return null
  const match = /^Bearer\s+(\S+)$/i.exec(header.trim())
  return match ? match[1] : null
}

function bodyRecord(req: Request): Record<string, unknown> {
  const body = req.body as unknown
  return body && typeof body === 'object' && !Array.isArray(body)
    ? (body as Record<string, unknown>)
    : {}
}

function textField(body: Record<string, unknown>, key: string): string {
  return typeof body[key] === 'string' ? (body[key] as string) : ''
}

function optionalTextField(body: Record<string, unknown>, key: string): string | undefined {
  return typeof body[key] === 'string' ? (body[key] as string) : undefined
}

function authFrom(res: Response): AuthSession {
  return res.locals.auth as AuthSession
}

function apiErrorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (res.headersSent) {
    return
  }
  if (err instanceof ApiError) {
    res.status(err.status).json({ error: err.message })
    return
  }
  const candidate = err as { type?: string; status?: number } | null
  if (candidate?.type === 'entity.too.large') {
    res.status(413).json({ error: 'Corpo da requisição muito grande.' })
    return
  }
  if (err instanceof SyntaxError && candidate?.status === 400) {
    res.status(400).json({ error: 'JSON inválido no corpo da requisição.' })
    return
  }
  console.error('[api] erro inesperado:', err)
  res.status(500).json({ error: 'Erro interno do servidor.' })
}

export function createApp({ client, now }: CreateAppOptions): express.Express {
  const accounts = createAccountStore({ client, now })
  const learners = createLearnerStore({ client, now })
  const app = express()

  app.use(express.json({ limit: '1mb' }))

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true })
  })

  const requireAuth = (req: Request, res: Response, next: NextFunction) => {
    const token = bearerToken(req)
    if (!token) {
      res.status(401).json({ error: 'Sessão ausente. Entre para continuar.' })
      return
    }
    accounts
      .getSession(token)
      .then((session) => {
        if (!session) {
          res.status(401).json({ error: 'Sessão inválida ou expirada.' })
          return
        }
        res.locals.auth = session
        next()
      })
      .catch(next)
  }

  app.post(
    '/api/v1/auth/signup',
    route(async (req, res) => {
      const body = bodyRecord(req)
      const input: SignupInput = {
        tenantSlug: textField(body, 'tenantSlug'),
        tenantName: optionalTextField(body, 'tenantName'),
        email: textField(body, 'email'),
        password: textField(body, 'password'),
        displayName: optionalTextField(body, 'displayName'),
      }
      const session = await accounts.signup(input)
      res.status(201).json(session)
    }),
  )

  app.post(
    '/api/v1/auth/login',
    route(async (req, res) => {
      const body = bodyRecord(req)
      const session = await accounts.login({
        tenantSlug: textField(body, 'tenantSlug'),
        email: textField(body, 'email'),
        password: textField(body, 'password'),
      })
      res.json(session)
    }),
  )

  app.post(
    '/api/v1/auth/logout',
    requireAuth,
    route(async (_req, res) => {
      await accounts.logout(authFrom(res).token)
      res.status(204).end()
    }),
  )

  app.get('/api/v1/auth/me', requireAuth, (_req, res) => {
    const auth = authFrom(res)
    res.json({ tenant: auth.tenant, user: auth.user, expiresAt: auth.expiresAt })
  })

  app.get(
    '/api/v1/me/state',
    requireAuth,
    route(async (_req, res) => {
      const auth = authFrom(res)
      const stored = await learners.load({ tenantId: auth.tenant.id, userId: auth.user.id })
      res.json({ state: stored?.state ?? null, updatedAt: stored?.updatedAt ?? null })
    }),
  )

  app.put(
    '/api/v1/me/state',
    requireAuth,
    route(async (req, res) => {
      const auth = authFrom(res)
      const saved = await learners.save(
        { tenantId: auth.tenant.id, userId: auth.user.id },
        req.body,
      )
      res.json(saved)
    }),
  )

  registerAiRoutes(app)

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Rota não encontrada.' })
  })

  app.use(apiErrorHandler)

  return app
}
