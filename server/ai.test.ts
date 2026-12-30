import test from 'node:test'
import assert from 'node:assert/strict'
import { extractFirstJsonObject, getAiErrorInfo, hasAiProvider } from './ai.ts'

test('extractFirstJsonObject remove cercas e texto ao redor', () => {
  assert.equal(extractFirstJsonObject('{"ok":true}'), '{"ok":true}')
  assert.equal(extractFirstJsonObject('```json\n{"ok":true}\n```'), '{"ok":true}')
  assert.equal(extractFirstJsonObject('Claro! {"ok":true} fim.'), '{"ok":true}')
  assert.equal(extractFirstJsonObject('sem json'), 'sem json')
})

test('hasAiProvider e getAiErrorInfo reconhecem NIM ou Gemini', () => {
  const saved = {
    NVIDIA_API_KEY: process.env.NVIDIA_API_KEY,
    NVIDIA_NIM_API_KEY: process.env.NVIDIA_NIM_API_KEY,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  }
  delete process.env.NVIDIA_API_KEY
  delete process.env.NVIDIA_NIM_API_KEY
  delete process.env.GEMINI_API_KEY
  try {
    assert.equal(hasAiProvider(), false)
    const noKey = getAiErrorInfo(new Error('qualquer'))
    assert.equal(noKey.status, 503)
    assert.match(noKey.message, /NVIDIA_API_KEY/)
    assert.match(noKey.message, /GEMINI_API_KEY/)

    process.env.NVIDIA_API_KEY = 'nvapi-teste'
    assert.equal(hasAiProvider(), true)
    delete process.env.NVIDIA_API_KEY
    process.env.GEMINI_API_KEY = 'gemini-teste'
    assert.equal(hasAiProvider(), true)
  } finally {
    for (const [key, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[key]
      else process.env[key] = value
    }
  }
})
