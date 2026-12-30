import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildNimMessages,
  buildNimStreamBody,
  buildNimStructuredBody,
  DEFAULT_NIM_MODEL,
  extractNimSseDelta,
  hasNimKey,
  NimError,
  parseNimSseStream,
  resolveNimModel,
} from './nim.ts'
import { getGeminiErrorInfo } from './gemini.ts'

test('resolveNimModel usa Nemotron Ultra por padrão e aceita override', () => {
  assert.equal(resolveNimModel(''), DEFAULT_NIM_MODEL)
  assert.equal(resolveNimModel(undefined), DEFAULT_NIM_MODEL)
  assert.equal(resolveNimModel('qwen/qwen4-35b-a3b'), 'qwen/qwen4-35b-a3b')
})

test('buildNimMessages monta system + histórico + mensagem atual', () => {
  const messages = buildNimMessages('seu professor', [
    { role: 'user', text: 'Oi' },
    { role: 'assistant', text: 'Hola' },
    { role: 'user', text: 'Tudo bem?' },
  ])
  assert.deepEqual(messages, [
    { role: 'system', content: 'seu professor' },
    { role: 'user', content: 'Oi' },
    { role: 'assistant', content: 'Hola' },
    { role: 'user', content: 'Tudo bem?' },
  ])
})

test('buildNimStructuredBody desliga thinking e pede JSON schema estrito', () => {
  const body = buildNimStructuredBody({
    model: DEFAULT_NIM_MODEL,
    system: 'Responda em JSON',
    turns: [{ role: 'user', text: 'Oi' }],
    schemaName: 'flirt_suggestions',
    schema: { type: 'object', properties: {}, required: [] },
    maxTokens: 900,
  })
  assert.equal(body.stream, false)
  assert.equal(body.max_tokens, 900)
  assert.equal(body.chat_template_kwargs.enable_thinking, false)
  assert.equal(body.response_format.type, 'json_schema')
  assert.equal(body.response_format.json_schema.name, 'flirt_suggestions')
  assert.equal(body.response_format.json_schema.strict, true)
})

test('buildNimStreamBody liga streaming sem thinking', () => {
  const body = buildNimStreamBody({
    model: DEFAULT_NIM_MODEL,
    system: 'Tutor',
    turns: [{ role: 'user', text: 'O que é bondi?' }],
  })
  assert.equal(body.stream, true)
  assert.equal(body.chat_template_kwargs.enable_thinking, false)
  assert.equal(body.max_tokens, 900)
})

test('extractNimSseDelta lê content do delta e ignora ruído', () => {
  const payload = JSON.stringify({ choices: [{ delta: { content: 'Olá' } }] })
  assert.equal(extractNimSseDelta(`data: ${payload}`), 'Olá')
  assert.equal(extractNimSseDelta('data: [DONE]'), null)
  assert.equal(extractNimSseDelta(': keep-alive'), null)
  assert.equal(extractNimSseDelta('data: {quebrado'), null)
  assert.equal(extractNimSseDelta('data: {"choices":[{"delta":{}}]}'), null)
  assert.throws(
    () => extractNimSseDelta('data: {"error":{"message":"modelo caiu"}}'),
    (err: unknown) => err instanceof NimError && err.statusCode === 502,
  )
})

test('parseNimSseStream remonta linhas cortadas entre chunks', async () => {
  const encoder = new TextEncoder()
  const part1 = 'data: {"choices":[{"delta":{"content":"Oi"}}]}\n\ndata: {"choices":[{"delta":{"con'
  const part2 = 'tent":"!"}}]}\n\ndata: [DONE]\n\n'
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(encoder.encode(part1))
      controller.enqueue(encoder.encode(part2))
      controller.close()
    },
  })
  const chunks: string[] = []
  for await (const chunk of parseNimSseStream(body)) {
    chunks.push(chunk)
  }
  assert.deepEqual(chunks, ['Oi', '!'])
})

test('hasNimKey lê NVIDIA_API_KEY ou NVIDIA_NIM_API_KEY', () => {
  const previousKey = process.env.NVIDIA_API_KEY
  const previousAlt = process.env.NVIDIA_NIM_API_KEY
  delete process.env.NVIDIA_API_KEY
  delete process.env.NVIDIA_NIM_API_KEY
  try {
    assert.equal(hasNimKey(), false)
    process.env.NVIDIA_NIM_API_KEY = 'nvapi-teste'
    assert.equal(hasNimKey(), true)
    delete process.env.NVIDIA_NIM_API_KEY
    process.env.NVIDIA_API_KEY = 'nvapi-teste'
    assert.equal(hasNimKey(), true)
  } finally {
    if (previousKey === undefined) delete process.env.NVIDIA_API_KEY
    else process.env.NVIDIA_API_KEY = previousKey
    if (previousAlt === undefined) delete process.env.NVIDIA_NIM_API_KEY
    else process.env.NVIDIA_NIM_API_KEY = previousAlt
  }
})

test('getGeminiErrorInfo entende status HTTP do NimError', () => {
  const rate = getGeminiErrorInfo(new NimError(429, 'too many requests'))
  assert.equal(rate.status, 429)
  assert.match(rate.message, /limite de uso da IA/i)
  const auth = getGeminiErrorInfo(new NimError(401, 'invalid api key'))
  assert.equal(auth.status, 403)
  assert.match(auth.message, /chave de API/i)
})
