import test from 'node:test'
import assert from 'node:assert/strict'
import { ApiError } from './errors.ts'
import { createAccountStore } from './accountStore.ts'
import { createLearnerStore } from './learnerStore.ts'
import { createTempDatabase, sampleSnapshot } from './testSupport.ts'

function isApiError(status: number) {
  return (error: unknown) => error instanceof ApiError && error.status === status
}

async function setup() {
  const db = await createTempDatabase()
  const accounts = createAccountStore({ client: db.client })
  const learners = createLearnerStore({
    client: db.client,
    now: () => new Date('2026-12-29T15:00:00.000Z'),
  })
  const first = await accounts.signup({
    tenantSlug: 'escola-solar',
    tenantName: 'Escola Solar',
    email: 'ana@example.com',
    password: 'senha12345',
    displayName: 'Ana',
  })
  const scope = { tenantId: first.tenant.id, userId: first.user.id }
  return { db, accounts, learners, first, scope }
}

test('load retorna null para usuário sem estado salvo e save/load faz roundtrip completo', async () => {
  const { db, learners, scope } = await setup()
  try {
    assert.equal(await learners.load(scope), null)

    const snapshot = sampleSnapshot()
    const saved = await learners.save(scope, snapshot)
    assert.equal(saved.updatedAt, '2026-12-29T15:00:00.000Z')

    const loaded = await learners.load(scope)
    assert.equal(loaded?.updatedAt, '2026-12-29T15:00:00.000Z')
    assert.deepEqual(loaded?.state, snapshot)
  } finally {
    db.close()
  }
})

test('save sobrescreve o estado anterior do mesmo usuário', async () => {
  const { db, learners, scope } = await setup()
  try {
    await learners.save(scope, sampleSnapshot())

    const next = sampleSnapshot()
    next.learning.selectedCountryId = 'mx'
    next.learning.level = 'Avançado'
    next.learning.daily.completedIds = ['mx-q1']
    next.learning.savedPhrases = [next.learning.savedPhrases[0]]
    next.tutorMessages = []
    next.quizBestScores = { mx: next.quizBestScores.mixed }

    await learners.save(scope, next)
    const loaded = await learners.load(scope)
    assert.deepEqual(loaded?.state, next)
  } finally {
    db.close()
  }
})

test('isola dados por tenant e por usuário, inclusive com escopo adulterado', async () => {
  const { db, accounts, learners, first, scope } = await setup()
  try {
    const otherTenant = await accounts.signup({
      tenantSlug: 'escola-azul',
      email: 'ana@example.com',
      password: 'senha12345',
    })
    const sameTenant = await accounts.signup({
      tenantSlug: 'escola-solar',
      email: 'caio@example.com',
      password: 'senha12345',
    })

    await learners.save(scope, sampleSnapshot())

    assert.equal(
      await learners.load({ tenantId: otherTenant.tenant.id, userId: otherTenant.user.id }),
      null,
    )
    assert.equal(
      await learners.load({ tenantId: first.tenant.id, userId: sameTenant.user.id }),
      null,
    )

    await learners.save(
      { tenantId: otherTenant.tenant.id, userId: otherTenant.user.id },
      { ...sampleSnapshot(), tutorMessages: [] },
    )
    await learners.save(
      { tenantId: sameTenant.tenant.id, userId: sameTenant.user.id },
      { ...sampleSnapshot(), quizBestScores: {} },
    )

    assert.equal((await learners.load(scope))?.state.tutorMessages.length, 2)
    assert.equal(
      (
        await learners.load({
          tenantId: otherTenant.tenant.id,
          userId: otherTenant.user.id,
        })
      )?.state.tutorMessages.length,
      0,
    )
    assert.deepEqual(
      (
        await learners.load({
          tenantId: sameTenant.tenant.id,
          userId: sameTenant.user.id,
        })
      )?.state.quizBestScores,
      {},
    )

    await assert.rejects(
      () => learners.load({ tenantId: otherTenant.tenant.id, userId: first.user.id }),
      isApiError(403),
    )
    await assert.rejects(
      () =>
        learners.save({ tenantId: otherTenant.tenant.id, userId: first.user.id }, sampleSnapshot()),
      isApiError(403),
    )
  } finally {
    db.close()
  }
})

test('snapshot inválido é rejeitado com 400 e não derruba o estado salvo', async () => {
  const { db, learners, scope } = await setup()
  try {
    await learners.save(scope, sampleSnapshot())

    await assert.rejects(() => learners.save(scope, { learning: null }), isApiError(400))
    await assert.rejects(() => learners.save(scope, 'texto'), isApiError(400))
    await assert.rejects(
      () => learners.save(scope, { ...sampleSnapshot(), tutorMessages: 'nao-e-lista' }),
      isApiError(400),
    )

    const loaded = await learners.load(scope)
    assert.deepEqual(loaded?.state, sampleSnapshot())
  } finally {
    db.close()
  }
})

test('normalização preenche padrões seguros e descarta entradas inválidas', async () => {
  const { db, learners, scope } = await setup()
  try {
    const raw = sampleSnapshot()
    raw.learning.selectedCountryId = 'xx' as never
    raw.learning.daily.completedIds = ['ar-q1', 42 as never, '', 'ar-q1']
    raw.nativeConversations = {
      ok: [{ id: 'm1', role: 'user', text: 'Hola' }, { id: 2, role: 'user', text: 'x' } as never],
      ruim: 'nao-e-lista' as never,
    }
    raw.quizBestScores = {
      ar: { points: 10, correctCount: 1, total: 1, accuracy: 1, durationSeconds: 5 },
      ruim: { points: 'x' } as never,
    }

    await learners.save(scope, raw)
    const loaded = await learners.load(scope)

    assert.equal(loaded?.state.learning.selectedCountryId, 'ar')
    assert.deepEqual(loaded?.state.learning.daily.completedIds, ['ar-q1'])
    assert.deepEqual(Object.keys(loaded?.state.nativeConversations ?? {}), ['ok'])
    assert.equal(loaded?.state.nativeConversations.ok.length, 1)
    assert.deepEqual(Object.keys(loaded?.state.quizBestScores), ['ar'])
  } finally {
    db.close()
  }
})
