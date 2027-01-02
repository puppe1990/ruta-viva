import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildFlirtSystemInstruction,
  FLIRT_TONES,
  normalizeFlirtSuggestions,
} from './flirtPrompt.ts'

test('buildFlirtSystemInstruction contextualiza país, cidade, dialeto e tons', () => {
  const prompt = buildFlirtSystemInstruction({
    countryName: 'México',
    dialect: 'Mexicano (CDMX)',
    city: 'Cidade do México',
  })
  assert.match(prompt, /México/)
  assert.match(prompt, /Cidade do México/)
  assert.match(prompt, /Mexicano \(CDMX\)/)
  for (const tone of FLIRT_TONES) {
    assert.match(prompt, new RegExp(tone))
  }
})

test('buildFlirtSystemInstruction pede tradução direta em meaningPt sem explicações', () => {
  const prompt = buildFlirtSystemInstruction({
    countryName: 'Argentina',
    dialect: 'Rioplatense',
    city: 'Buenos Aires',
  })
  assert.match(prompt, /"meaningPt" traz simplesmente a tradução/)
  assert.match(prompt, /sem explicações/)
})

test('normalizeFlirtSuggestions mantém até 3 sugestões válidas e remove duplicadas', () => {
  const result = normalizeFlirtSuggestions({
    warningPt: '  Evite elogios ao corpo de cara.  ',
    suggestions: [
      {
        tone: 'Romântico',
        spanish: ' ¿Te animás a tomarnos algo? ',
        pronunciationPt: 'te animás a tomarnos algo',
        meaningPt: 'Topa tomarmos algo?',
        tipPt: 'Convite leve com voseo.',
      },
      { tone: 'Inexistente', spanish: 'Hola', pronunciationPt: '', meaningPt: '', tipPt: '' },
      {
        tone: 'Romântico',
        spanish: 'Duplicada do mesmo tom',
        pronunciationPt: '',
        meaningPt: '',
        tipPt: '',
      },
      { tone: 'Direto', spanish: '   ', pronunciationPt: '', meaningPt: '', tipPt: '' },
      {
        tone: 'Bem-humorado',
        spanish: 'Tu sonrisa me desarmó.',
        pronunciationPt: 'tu sonrisa me desarmó',
        meaningPt: 'Seu sorriso me desarmou.',
        tipPt: 'Elogio de efeito no México.',
      },
    ],
  })

  assert.equal(result.warningPt, 'Evite elogios ao corpo de cara.')
  assert.equal(result.suggestions.length, 2)
  assert.deepEqual(
    result.suggestions.map((s) => s.tone),
    ['Romântico', 'Bem-humorado'],
  )
  assert.equal(result.suggestions[0].spanish, '¿Te animás a tomarnos algo?')
})

test('normalizeFlirtSuggestions lida com respostas vazias ou inválidas', () => {
  assert.deepEqual(normalizeFlirtSuggestions(null), { suggestions: [], warningPt: '' })
  assert.deepEqual(normalizeFlirtSuggestions({ suggestions: 'nada' }), {
    suggestions: [],
    warningPt: '',
  })
  assert.deepEqual(normalizeFlirtSuggestions([{ tone: 'Direto', spanish: 'Andá' }]), {
    suggestions: [],
    warningPt: '',
  })
})

test('normalizeFlirtSuggestions limita a 3 sugestões', () => {
  const result = normalizeFlirtSuggestions({
    suggestions: FLIRT_TONES.map((tone) => ({
      tone,
      spanish: `Frase ${tone}`,
      pronunciationPt: 'pronúncia',
      meaningPt: 'sentido',
      tipPt: 'dica',
    })),
  })
  assert.equal(result.suggestions.length, 3)
})
