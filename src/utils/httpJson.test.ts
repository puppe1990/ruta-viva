import test from 'node:test'
import assert from 'node:assert/strict'
import { parseJsonResponse, statusMessagePt, userFacingError } from './httpJson'

test('parseJsonResponse lê JSON válido de resposta ok', async () => {
  const response = new Response(JSON.stringify({ suggestions: [{ tone: 'Direto' }] }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  })
  const parsed = await parseJsonResponse<{ suggestions: Array<{ tone: string }> }>(response)
  assert.equal(parsed.error, null)
  assert.equal(parsed.data?.suggestions[0].tone, 'Direto')
})

test('parseJsonResponse transforma 502 sem corpo em mensagem em português', async () => {
  const response = new Response('', { status: 502 })
  const parsed = await parseJsonResponse<{ suggestions: unknown[] }>(response)
  assert.equal(parsed.data, null)
  assert.match(String(parsed.error), /indisponível/i)
  assert.doesNotMatch(String(parsed.error), /JSON input/i)
})

test('parseJsonResponse preserva erro devolvido pela API', async () => {
  const response = new Response(JSON.stringify({ error: 'Limite atingido' }), { status: 429 })
  const parsed = await parseJsonResponse<{ suggestions: unknown[] }>(response)
  assert.equal(parsed.error, 'Limite atingido')
})

test('parseJsonResponse não quebra com corpo não-JSON', async () => {
  const response = new Response('<html>bad gateway</html>', { status: 502 })
  const parsed = await parseJsonResponse<Record<string, unknown>>(response)
  assert.equal(parsed.data, null)
  assert.match(String(parsed.error), /servidor de IA/i)
})

test('statusMessagePt explica 429 e 502 sem jargão', () => {
  assert.match(statusMessagePt(429), /limite de uso da IA/i)
  assert.match(statusMessagePt(502), /servidor de IA/i)
  assert.match(statusMessagePt(500), /erro 500/i)
})

test('userFacingError traduz falha de rede', () => {
  assert.match(
    userFacingError(new TypeError('Failed to fetch'), 'fallback'),
    /conectar ao servidor/i,
  )
  assert.equal(userFacingError(new Error('Erro claro'), 'fallback'), 'Erro claro')
  assert.equal(userFacingError('qualquer', 'fallback'), 'fallback')
})
