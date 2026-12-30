import test from 'node:test'
import assert from 'node:assert/strict'
import { COUNTRIES } from './countries'
import { filterComparatorEntries, SLANG_COMPARATOR } from './slangComparator'

test('SLANG_COMPARATOR has unique IDs and valid terms for all countries', () => {
  const ids = new Set<string>()
  for (const entry of SLANG_COMPARATOR) {
    assert.equal(ids.has(entry.id), false, `Duplicate comparator ID: ${entry.id}`)
    ids.add(entry.id)
    assert.ok(entry.conceptPt.trim().length > 3)
    assert.ok(entry.notePt.trim().length > 10)
    for (const country of COUNTRIES) {
      const data = entry.terms[country.id]
      assert.ok(data?.term.trim().length > 1, `Missing term for ${entry.id}/${country.id}`)
      assert.ok(data?.exampleEs.trim().length > 8, `Missing example for ${entry.id}/${country.id}`)
    }
  }
})

test('SLANG_COMPARATOR includes at least 9 Flerte and seduction concepts across all countries', () => {
  const flirtEntries = SLANG_COMPARATOR.filter((e) => e.category === 'Flerte')
  assert.ok(
    flirtEntries.length >= 9,
    `Expected at least 9 Flerte entries, got ${flirtEntries.length}`,
  )

  const expectedIds = [
    'cmp-flertar',
    'cmp-atraente',
    'cmp-quimica',
    'cmp-convite',
    'cmp-elogio',
    'cmp-ficar',
    'cmp-namorar',
    'cmp-crush',
    'cmp-fora',
  ]
  for (const id of expectedIds) {
    assert.ok(
      flirtEntries.some((entry) => entry.id === id),
      `Expected Flerte concept with id "${id}"`,
    )
  }
})

test('Flerte comparator entries include authentic flirting and seduction slang for every country', () => {
  const allByCountry = (id: 'ar' | 'mx' | 'es' | 'co' | 'cl' | 'pe' | 'cu' | 've') =>
    SLANG_COMPARATOR.filter((e) => e.category === 'Flerte')
      .map((e) => `${e.terms[id].term} ${e.terms[id].exampleEs}`.toLowerCase())
      .join(' | ')

  // Argentina
  assert.ok(allByCountry('ar').includes('chamuy'))
  assert.ok(allByCountry('ar').includes('chapar'))
  assert.ok(allByCountry('ar').includes('rebot'))
  // Mexico
  assert.ok(allByCountry('mx').includes('ligar'))
  assert.ok(allByCountry('mx').includes('quedante'))
  assert.ok(allByCountry('mx').includes('bate'))
  // Spain
  assert.ok(allByCountry('es').includes('tejos'))
  assert.ok(allByCountry('es').includes('liarse'))
  assert.ok(allByCountry('es').includes('calabazas'))
  // Colombia
  assert.ok(allByCountry('co').includes('cuento'))
  assert.ok(allByCountry('co').includes('traga'))
  assert.ok(allByCountry('co').includes('bolas'))
  // Chile
  assert.ok(allByCountry('cl').includes('jotear'))
  assert.ok(allByCountry('cl').includes('calugazo'))
  assert.ok(allByCountry('cl').includes('pololear'))
  // Peru
  assert.ok(allByCountry('pe').includes('florear'))
  assert.ok(allByCountry('pe').includes('enamorados'))
  assert.ok(allByCountry('pe').includes('chot'))
  // Cuba
  assert.ok(allByCountry('cu').includes('florear'))
  assert.ok(allByCountry('cu').includes('chaparse'))
  assert.ok(allByCountry('cu').includes('plantado'))
  // Venezuela
  assert.ok(allByCountry('ve').includes('echar los perros'))
  assert.ok(allByCountry('ve').includes('darse un pico'))
  assert.ok(allByCountry('ve').includes('dejar en visto'))
})

test('filterComparatorEntries filters accurately by category and cross-country search query', () => {
  const onlyFlirt = filterComparatorEntries(SLANG_COMPARATOR, 'Flerte', '')
  assert.ok(onlyFlirt.length >= 9)
  assert.ok(onlyFlirt.every((e) => e.category === 'Flerte'))

  const searchCalabazas = filterComparatorEntries(SLANG_COMPARATOR, 'Todas', 'calabazas')
  assert.equal(searchCalabazas.length, 1)
  assert.equal(searchCalabazas[0].id, 'cmp-fora')

  const searchFlirtOnly = filterComparatorEntries(SLANG_COMPARATOR, 'Flerte', 'traga')
  assert.equal(searchFlirtOnly.length, 1)
  assert.equal(searchFlirtOnly[0].id, 'cmp-crush')

  const noMatch = filterComparatorEntries(SLANG_COMPARATOR, 'Comida', 'calabazas')
  assert.equal(noMatch.length, 0)
})
