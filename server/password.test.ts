import test from 'node:test'
import assert from 'node:assert/strict'
import { hashPassword, verifyPassword } from './password.ts'

test('hashPassword gera hash scrypt com sal aleatório e não guarda a senha', async () => {
  const first = await hashPassword('segredo123')
  const second = await hashPassword('segredo123')

  assert.match(first, /^scrypt\$[0-9a-f]+\$[0-9a-f]+$/)
  assert.notEqual(first, 'segredo123')
  assert.notEqual(first, second)
  assert.equal(first.includes('segredo123'), false)
})

test('verifyPassword aceita a senha correta e rejeita errada ou hash malformado', async () => {
  const hash = await hashPassword('segredo123')

  assert.equal(await verifyPassword('segredo123', hash), true)
  assert.equal(await verifyPassword('segredo124', hash), false)
  assert.equal(await verifyPassword('segredo123', 'formato-invalido'), false)
  assert.equal(await verifyPassword('', hash), false)
})
