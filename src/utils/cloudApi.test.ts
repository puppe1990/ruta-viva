import test from 'node:test'
import assert from 'node:assert/strict'
import type { AddressInfo } from 'node:net'
import { createApp } from '../../server/app.ts'
import { createTempDatabase, sampleSnapshot } from '../../server/testSupport.ts'
import { CloudApiError, createCloudApi } from './cloudApi.ts'

test('cliente cloudApi conversa com o servidor: signup, estado, login e logout', async () => {
  const db = await createTempDatabase()
  const app = createApp({ client: db.client })
  const server = app.listen(0, '127.0.0.1')
  await new Promise<void>((resolve) => server.once('listening', () => resolve()))
  const { port } = server.address() as AddressInfo
  const api = createCloudApi(`http://127.0.0.1:${port}`)

  try {
    const signup = await api.signUp({
      tenantSlug: 'escola-solar',
      tenantName: 'Escola Solar',
      email: 'ana@example.com',
      password: 'senhaSegura1',
      displayName: 'Ana',
    })
    assert.match(signup.token, /^rv_/)
    assert.equal(signup.tenant.slug, 'escola-solar')

    const account = await api.account(signup.token)
    assert.equal(account.user.email, 'ana@example.com')
    assert.equal(account.tenant.name, 'Escola Solar')

    const empty = await api.fetchState(signup.token)
    assert.deepEqual(empty, { state: null, updatedAt: null })

    const snapshot = sampleSnapshot()
    const saved = await api.saveState(signup.token, snapshot)
    assert.ok(saved.updatedAt)

    const loaded = await api.fetchState(signup.token)
    assert.deepEqual(loaded.state, snapshot)

    const login = await api.login({
      tenantSlug: 'escola-solar',
      email: 'ana@example.com',
      password: 'senhaSegura1',
    })
    const loadedAgain = await api.fetchState(login.token)
    assert.deepEqual(loadedAgain.state, snapshot)

    await api.logout(login.token)
    await assert.rejects(
      () => api.account(login.token),
      (error: unknown) => error instanceof CloudApiError && error.status === 401,
    )

    await assert.rejects(
      () =>
        api.login({
          tenantSlug: 'escola-solar',
          email: 'ana@example.com',
          password: 'errada123',
        }),
      (error: unknown) =>
        error instanceof CloudApiError &&
        error.status === 401 &&
        /E-mail ou senha inválidos/.test(error.message),
    )
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()))
    db.close()
  }
})
