import test from 'node:test'
import assert from 'node:assert/strict'
import type { AddressInfo } from 'node:net'
import { createApp } from './app.ts'
import { createTempDatabase, sampleSnapshot } from './testSupport.ts'

interface ApiContext {
  baseUrl: string
}

async function withApi(run: (ctx: ApiContext) => Promise<void>) {
  const db = await createTempDatabase()
  const app = createApp({
    client: db.client,
    now: () => new Date('2026-12-29T15:00:00.000Z'),
  })
  const server = app.listen(0, '127.0.0.1')
  await new Promise<void>((resolve) => server.once('listening', () => resolve()))
  const { port } = server.address() as AddressInfo

  try {
    await run({ baseUrl: `http://127.0.0.1:${port}` })
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()))
    db.close()
  }
}

async function api(
  ctx: ApiContext,
  path: string,
  options: { method?: string; token?: string; body?: unknown; rawBody?: string } = {},
) {
  const headers: Record<string, string> = {}
  if (options.body !== undefined || options.rawBody !== undefined) {
    headers['content-type'] = 'application/json'
  }
  if (options.token) {
    headers.authorization = `Bearer ${options.token}`
  }
  const response = await fetch(`${ctx.baseUrl}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body:
      options.rawBody ?? (options.body !== undefined ? JSON.stringify(options.body) : undefined),
  })
  const text = await response.text()
  let body: unknown = null
  if (text) {
    try {
      body = JSON.parse(text)
    } catch {
      body = text
    }
  }
  // Helper de teste lê JSON dinâmico da API; cada asserção valida o campo usado.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return { status: response.status, body: body as Record<string, any> }
}

test('GET /api/health responde ok', async () => {
  await withApi(async (ctx) => {
    const res = await api(ctx, '/api/health')
    assert.equal(res.status, 200)
    assert.deepEqual(res.body, { ok: true })
  })
})

test('fluxo de conta: signup, me, logout, login e validações', async () => {
  await withApi(async (ctx) => {
    const signup = await api(ctx, '/api/v1/auth/signup', {
      method: 'POST',
      body: {
        tenantSlug: 'escola-solar',
        tenantName: 'Escola Solar',
        email: 'Ana@Example.com',
        password: 'senhaSegura1',
        displayName: 'Ana',
      },
    })
    assert.equal(signup.status, 201)
    assert.match(signup.body.token, /^rv_[0-9a-f]{48}$/)
    assert.equal(signup.body.tenant.slug, 'escola-solar')
    assert.equal(signup.body.user.email, 'ana@example.com')
    assert.equal(JSON.stringify(signup.body).includes('senhaSegura1'), false)
    assert.equal(JSON.stringify(signup.body).includes('password'), false)

    const me = await api(ctx, '/api/v1/auth/me', { token: signup.body.token })
    assert.equal(me.status, 200)
    assert.equal(me.body.user.email, 'ana@example.com')
    assert.equal(me.body.tenant.slug, 'escola-solar')
    assert.equal(me.body.token, undefined)

    const unauthenticated = await api(ctx, '/api/v1/auth/me')
    assert.equal(unauthenticated.status, 401)
    const badToken = await api(ctx, '/api/v1/auth/me', { token: 'rv_invalido' })
    assert.equal(badToken.status, 401)

    const duplicate = await api(ctx, '/api/v1/auth/signup', {
      method: 'POST',
      body: { tenantSlug: 'escola-solar', email: 'ana@example.com', password: 'outra12345' },
    })
    assert.equal(duplicate.status, 409)
    assert.match(duplicate.body.error, /já está cadastrado/i)

    const invalidSignup = await api(ctx, '/api/v1/auth/signup', {
      method: 'POST',
      body: { tenantSlug: 'escola-solar', email: 'sem-arroba', password: '12345678' },
    })
    assert.equal(invalidSignup.status, 400)

    const wrongLogin = await api(ctx, '/api/v1/auth/login', {
      method: 'POST',
      body: { tenantSlug: 'escola-solar', email: 'ana@example.com', password: 'errada123' },
    })
    assert.equal(wrongLogin.status, 401)
    assert.match(wrongLogin.body.error, /E-mail ou senha inválidos/i)

    const login = await api(ctx, '/api/v1/auth/login', {
      method: 'POST',
      body: { tenantSlug: 'escola-solar', email: 'ANA@example.com', password: 'senhaSegura1' },
    })
    assert.equal(login.status, 200)
    assert.equal(login.body.user.id, signup.body.user.id)

    const logout = await api(ctx, '/api/v1/auth/logout', {
      method: 'POST',
      token: login.body.token,
    })
    assert.equal(logout.status, 204)
    const afterLogout = await api(ctx, '/api/v1/auth/me', { token: login.body.token })
    assert.equal(afterLogout.status, 401)
    const originalStillValid = await api(ctx, '/api/v1/auth/me', { token: signup.body.token })
    assert.equal(originalStillValid.status, 200)
  })
})

test('estado exige sessão e persiste roundtrip por usuário', async () => {
  await withApi(async (ctx) => {
    const signup = await api(ctx, '/api/v1/auth/signup', {
      method: 'POST',
      body: {
        tenantSlug: 'escola-solar',
        tenantName: 'Escola Solar',
        email: 'ana@example.com',
        password: 'senhaSegura1',
      },
    })
    const token = signup.body.token

    assert.equal((await api(ctx, '/api/v1/me/state')).status, 401)
    assert.equal(
      (await api(ctx, '/api/v1/me/state', { method: 'PUT', body: sampleSnapshot() })).status,
      401,
    )

    const empty = await api(ctx, '/api/v1/me/state', { token })
    assert.equal(empty.status, 200)
    assert.deepEqual(empty.body, { state: null, updatedAt: null })

    const save = await api(ctx, '/api/v1/me/state', {
      method: 'PUT',
      token,
      body: sampleSnapshot(),
    })
    assert.equal(save.status, 200)
    assert.equal(save.body.updatedAt, '2026-12-29T15:00:00.000Z')

    const loaded = await api(ctx, '/api/v1/me/state', { token })
    assert.equal(loaded.status, 200)
    assert.equal(loaded.body.updatedAt, '2026-12-29T15:00:00.000Z')
    assert.deepEqual(loaded.body.state, sampleSnapshot())

    const invalid = await api(ctx, '/api/v1/me/state', {
      method: 'PUT',
      token,
      body: { learning: null },
    })
    assert.equal(invalid.status, 400)
    assert.ok(typeof invalid.body.error === 'string')
  })
})

test('isola estado entre tenants e entre usuários do mesmo tenant via API', async () => {
  await withApi(async (ctx) => {
    const a = await api(ctx, '/api/v1/auth/signup', {
      method: 'POST',
      body: { tenantSlug: 'escola-a', email: 'bia@example.com', password: 'senha12345' },
    })
    const b = await api(ctx, '/api/v1/auth/signup', {
      method: 'POST',
      body: { tenantSlug: 'escola-b', email: 'bia@example.com', password: 'outra12345' },
    })
    const a2 = await api(ctx, '/api/v1/auth/signup', {
      method: 'POST',
      body: { tenantSlug: 'escola-a', email: 'caio@example.com', password: 'senha12345' },
    })

    await api(ctx, '/api/v1/me/state', {
      method: 'PUT',
      token: a.body.token,
      body: sampleSnapshot(),
    })

    const stateB = await api(ctx, '/api/v1/me/state', { token: b.body.token })
    assert.deepEqual(stateB.body, { state: null, updatedAt: null })
    const stateA2 = await api(ctx, '/api/v1/me/state', { token: a2.body.token })
    assert.deepEqual(stateA2.body, { state: null, updatedAt: null })

    await api(ctx, '/api/v1/me/state', {
      method: 'PUT',
      token: b.body.token,
      body: { ...sampleSnapshot(), tutorMessages: [] },
    })

    const stateA = await api(ctx, '/api/v1/me/state', { token: a.body.token })
    assert.equal(stateA.body.state.tutorMessages.length, 2)
    const stateBNow = await api(ctx, '/api/v1/me/state', { token: b.body.token })
    assert.equal(stateBNow.body.state.tutorMessages.length, 0)
  })
})

test('JSON malformado responde 400 com mensagem em português', async () => {
  await withApi(async (ctx) => {
    const res = await api(ctx, '/api/v1/auth/signup', { method: 'POST', rawBody: '{"quebrado":' })
    assert.equal(res.status, 400)
    assert.match(String(res.body.error), /JSON inválido/i)
  })
})

test('POST /api/flirt/suggest exige frase em português e chave configurada', async () => {
  await withApi(async (ctx) => {
    const empty = await api(ctx, '/api/flirt/suggest', {
      method: 'POST',
      body: { phrase: '   ', countryName: 'Argentina' },
    })
    assert.equal(empty.status, 400)
    assert.match(String(empty.body.error), /português/i)

    const previousKey = process.env.GEMINI_API_KEY
    const previousNimKey = process.env.NVIDIA_API_KEY
    const previousNimAltKey = process.env.NVIDIA_NIM_API_KEY
    delete process.env.GEMINI_API_KEY
    delete process.env.NVIDIA_API_KEY
    delete process.env.NVIDIA_NIM_API_KEY
    try {
      const noKey = await api(ctx, '/api/flirt/suggest', {
        method: 'POST',
        body: { phrase: 'Você é linda, quer sair?', countryName: 'Argentina' },
      })
      assert.equal(noKey.status, 503)
      assert.match(String(noKey.body.error), /GEMINI_API_KEY/)
    } finally {
      if (previousKey !== undefined) process.env.GEMINI_API_KEY = previousKey
      if (previousNimKey !== undefined) process.env.NVIDIA_API_KEY = previousNimKey
      if (previousNimAltKey !== undefined) process.env.NVIDIA_NIM_API_KEY = previousNimAltKey
    }
  })
})
