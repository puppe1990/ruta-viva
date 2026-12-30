import test from 'node:test'
import assert from 'node:assert/strict'
import {
  createInteractionWithFallback,
  DEFAULT_GEMINI_MODELS,
  geminiStatus,
  getGeminiErrorInfo,
  resolveGeminiModels,
} from './gemini.ts'

test('resolveGeminiModels usa modelos com cota saudável por padrão', () => {
  const models = resolveGeminiModels(undefined)
  assert.deepEqual(models, [...DEFAULT_GEMINI_MODELS])
  assert.equal(models.includes('gemini-helium'), false)
  assert.equal(models.includes('gemini-2.5-flash'), true)
})

test('resolveGeminiModels aceita lista separada por vírgula em GEMINI_MODEL', () => {
  assert.deepEqual(resolveGeminiModels(' gemini-2.5-flash , gemini-3.1-flash-lite '), [
    'gemini-2.5-flash',
    'gemini-3.1-flash-lite',
  ])
  assert.deepEqual(resolveGeminiModels('   '), [...DEFAULT_GEMINI_MODELS])
})

test('createInteractionWithFallback troca de modelo em 429', async () => {
  const attempted: string[] = []
  const result = await createInteractionWithFallback(
    async (model) => {
      attempted.push(model)
      if (model === 'modelo-a') {
        throw Object.assign(new Error('rate limit'), { statusCode: 429 })
      }
      return `ok:${model}`
    },
    ['modelo-a', 'modelo-b'],
  )
  assert.equal(result, 'ok:modelo-b')
  assert.deepEqual(attempted, ['modelo-a', 'modelo-b'])
})

test('createInteractionWithFallback não repete erro não elegível', async () => {
  const attempted: string[] = []
  await assert.rejects(
    createInteractionWithFallback(
      async (model) => {
        attempted.push(model)
        throw Object.assign(new Error('bad request'), { statusCode: 400 })
      },
      ['modelo-a', 'modelo-b'],
    ),
    /bad request/,
  )
  assert.deepEqual(attempted, ['modelo-a'])
})

test('createInteractionWithFallback lança o último erro quando todos falham', async () => {
  const attempted: string[] = []
  await assert.rejects(
    createInteractionWithFallback(
      async (model) => {
        attempted.push(model)
        throw Object.assign(new Error(`cheio:${model}`), { statusCode: 429 })
      },
      ['modelo-a', 'modelo-b'],
    ),
    /cheio:modelo-b/,
  )
  assert.deepEqual(attempted, ['modelo-a', 'modelo-b'])
})

test('geminiStatus lê status do erro ou da mensagem', () => {
  assert.equal(geminiStatus({ statusCode: 429 }), 429)
  assert.equal(geminiStatus(new Error('HTTP 503 service unavailable')), 503)
  assert.equal(geminiStatus(new Error('sem status')), 0)
})

test('getGeminiErrorInfo traduz 429, timeout e 404 para mensagens acionáveis', () => {
  const rate = getGeminiErrorInfo(Object.assign(new Error('rate limit'), { statusCode: 429 }))
  assert.equal(rate.status, 429)
  assert.match(rate.message, /limite de uso da IA/i)

  const timeout = getGeminiErrorInfo(new DOMException('The operation timed out', 'TimeoutError'))
  assert.equal(timeout.status, 504)
  assert.match(timeout.message, /demorou demais/i)

  const missing = getGeminiErrorInfo(Object.assign(new Error('not found'), { statusCode: 404 }))
  assert.equal(missing.status, 503)
  assert.match(missing.message, /não está disponível/i)
})
