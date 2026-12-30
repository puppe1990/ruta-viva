import test from 'node:test'
import assert from 'node:assert/strict'
import { getCountryById } from '../data/countries'
import { buildFlirtPayload, flirtSuggestionId, flirtSuggestionToSavedPhrase } from './flirt'
import type { FlirtSuggestion } from '../types'

const romanticSuggestion: FlirtSuggestion = {
  tone: 'Romântico',
  spanish: '¿Querés tomar algo conmigo?',
  pronunciationPt: 'kerês tomar algo comigo',
  meaningPt: 'Quer tomar algo comigo?',
  tipPt: 'Usa o voseo argentino, natural entre jovens em Buenos Aires.',
}

test('buildFlirtPayload envia país, dialeto, cidade e frase trimada', () => {
  const argentina = getCountryById('ar')
  const payload = buildFlirtPayload(argentina, '  Você é linda, quer sair?  ')
  assert.equal(payload.countryId, 'ar')
  assert.equal(payload.countryName, 'Argentina')
  assert.equal(payload.dialect, argentina.dialect)
  assert.equal(payload.city, argentina.featuredCity)
  assert.equal(payload.phrase, 'Você é linda, quer sair?')
})

test('flirtSuggestionId é estável e muda por país, tom e frase', () => {
  const base = flirtSuggestionId('ar', romanticSuggestion)
  assert.match(base, /^flirt-ar-romantico-[a-z0-9]+$/)
  assert.equal(
    base,
    flirtSuggestionId('ar', { ...romanticSuggestion, spanish: '  ¿QUERÉS TOMAR ALGO CONMIGO? ' }),
  )
  assert.notEqual(base, flirtSuggestionId('mx', romanticSuggestion))
  assert.notEqual(base, flirtSuggestionId('ar', { ...romanticSuggestion, tone: 'Direto' }))
  assert.notEqual(
    base,
    flirtSuggestionId('ar', { ...romanticSuggestion, spanish: '¿Tomamos algo juntos?' }),
  )
})

test('flirtSuggestionToSavedPhrase mapeia a sugestão para o caderno', () => {
  const saved = flirtSuggestionToSavedPhrase('ar', romanticSuggestion)
  assert.equal(saved.id, flirtSuggestionId('ar', romanticSuggestion))
  assert.equal(saved.countryId, 'ar')
  assert.equal(saved.term, '¿Querés tomar algo conmigo?')
  assert.equal(saved.meaningPt, 'Quer tomar algo comigo?')
  assert.equal(saved.exampleEs, 'Pronúncia: kerês tomar algo comigo')
  assert.equal(saved.source, 'Flerte · Romântico')

  const withoutPronunciation = flirtSuggestionToSavedPhrase('ar', {
    ...romanticSuggestion,
    pronunciationPt: '',
  })
  assert.equal(withoutPronunciation.exampleEs, romanticSuggestion.tipPt)
})
