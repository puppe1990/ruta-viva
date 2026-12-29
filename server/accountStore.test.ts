import test from 'node:test'
import assert from 'node:assert/strict'
import { ApiError } from './errors.ts'
import { createAccountStore } from './accountStore.ts'
import { verifyPassword } from './password.ts'
import { createTempDatabase } from './testSupport.ts'

function isApiError(status: number) {
  return (error: unknown) => error instanceof ApiError && error.status === status
}

test('signup cria tenant, usuário e sessão; login funciona e logout revoga', async () => {
  const db = await createTempDatabase()
  try {
    const now = new Date('2026-12-29T12:00:00.000Z')
    const store = createAccountStore({ client: db.client, now: () => now })

    const signup = await store.signup({
      tenantSlug: ' Escola-Solar ',
      tenantName: 'Escola Solar',
      email: ' Ana@Example.com ',
      password: 'senhaSegura1',
      displayName: '  Ana   Paula ',
    })

    assert.equal(signup.tenant.slug, 'escola-solar')
    assert.equal(signup.tenant.name, 'Escola Solar')
    assert.equal(signup.user.email, 'ana@example.com')
    assert.equal(signup.user.displayName, 'Ana Paula')
    assert.match(signup.token, /^rv_[0-9a-f]{48}$/)
    assert.equal(signup.expiresAt, '2027-01-28T12:00:00.000Z')

    const row = await db.client.execute({
      sql: 'SELECT password_hash FROM users WHERE id = ?',
      args: [signup.user.id],
    })
    const storedHash = String(row.rows[0].password_hash)
    assert.notEqual(storedHash, 'senhaSegura1')
    assert.equal(await verifyPassword('senhaSegura1', storedHash), true)

    const session = await store.getSession(signup.token)
    assert.equal(session?.user.id, signup.user.id)
    assert.equal(session?.tenant.slug, 'escola-solar')

    await store.logout(signup.token)
    assert.equal(await store.getSession(signup.token), null)

    const login = await store.login({
      tenantSlug: 'escola-solar',
      email: 'ANA@EXAMPLE.COM',
      password: 'senhaSegura1',
    })
    assert.equal(login.user.id, signup.user.id)
    assert.match(login.token, /^rv_[0-9a-f]{48}$/)
    assert.notEqual(login.token, signup.token)
  } finally {
    db.close()
  }
})

test('signup valida campos e rejeita e-mail duplicado no mesmo tenant', async () => {
  const db = await createTempDatabase()
  try {
    const store = createAccountStore({ client: db.client })

    await assert.rejects(
      () => store.signup({ tenantSlug: 'x', email: 'a@b.com', password: '12345678' }),
      isApiError(400),
    )
    await assert.rejects(
      () =>
        store.signup({
          tenantSlug: 'escola-solar',
          email: 'nao-e-email',
          password: '12345678',
        }),
      isApiError(400),
    )
    await assert.rejects(
      () =>
        store.signup({
          tenantSlug: 'escola-solar',
          email: 'a@b.com',
          password: 'curta',
        }),
      isApiError(400),
    )

    await store.signup({
      tenantSlug: 'escola-solar',
      email: 'bia@example.com',
      password: 'senha12345',
    })

    await assert.rejects(
      () =>
        store.signup({
          tenantSlug: 'escola-solar',
          email: 'BIA@example.com',
          password: 'outra12345',
        }),
      isApiError(409),
    )
  } finally {
    db.close()
  }
})

test('signup em tenant existente reaproveita o espaço e cria outro usuário', async () => {
  const db = await createTempDatabase()
  try {
    const store = createAccountStore({ client: db.client })
    const first = await store.signup({
      tenantSlug: 'escola-solar',
      tenantName: 'Escola Solar',
      email: 'ana@example.com',
      password: 'senha12345',
    })
    const second = await store.signup({
      tenantSlug: 'escola-solar',
      tenantName: 'Outro Nome',
      email: 'caio@example.com',
      password: 'senha12345',
    })

    assert.equal(second.tenant.id, first.tenant.id)
    assert.equal(second.tenant.name, 'Escola Solar')
    assert.notEqual(second.user.id, first.user.id)
  } finally {
    db.close()
  }
})

test('o mesmo e-mail pode existir em tenants diferentes e sessões não cruzam tenants', async () => {
  const db = await createTempDatabase()
  try {
    const store = createAccountStore({ client: db.client })
    const a = await store.signup({
      tenantSlug: 'escola-a',
      email: 'bia@example.com',
      password: 'senha12345',
    })
    const b = await store.signup({
      tenantSlug: 'escola-b',
      email: 'bia@example.com',
      password: 'outra12345',
    })

    assert.notEqual(a.tenant.id, b.tenant.id)
    assert.notEqual(a.user.id, b.user.id)

    const sessionA = await store.getSession(a.token)
    const sessionB = await store.getSession(b.token)
    assert.equal(sessionA?.tenant.slug, 'escola-a')
    assert.equal(sessionB?.tenant.slug, 'escola-b')

    await assert.rejects(
      () =>
        store.login({
          tenantSlug: 'escola-a',
          email: 'bia@example.com',
          password: 'outra12345',
        }),
      isApiError(401),
    )
    await assert.rejects(
      () =>
        store.login({
          tenantSlug: 'nao-existe',
          email: 'bia@example.com',
          password: 'senha12345',
        }),
      isApiError(401),
    )
    await assert.rejects(
      () =>
        store.login({
          tenantSlug: 'escola-b',
          email: 'bia@example.com',
          password: 'senha12345',
        }),
      isApiError(401),
    )
  } finally {
    db.close()
  }
})

test('sessão expirada deixa de autenticar', async () => {
  const db = await createTempDatabase()
  try {
    let now = new Date('2026-12-29T12:00:00.000Z')
    const store = createAccountStore({ client: db.client, now: () => now })
    const signup = await store.signup({
      tenantSlug: 'escola-solar',
      email: 'ana@example.com',
      password: 'senha12345',
    })

    now = new Date('2027-01-28T11:59:59.000Z')
    assert.ok(await store.getSession(signup.token))

    now = new Date('2027-01-28T12:00:00.000Z')
    assert.equal(await store.getSession(signup.token), null)
  } finally {
    db.close()
  }
})
