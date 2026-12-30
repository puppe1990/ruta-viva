import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { COUNTRIES, getCountryById, getCountryPrep } from './countries'

const IMAGES_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../assets/images')

test('COUNTRIES inclui os 8 destinos com perfis completos, únicos e imagens locais', () => {
  assert.deepEqual(
    COUNTRIES.map((c) => c.id),
    ['ar', 'mx', 'es', 'co', 'cl', 'pe', 'cu', 've'],
  )

  for (const country of COUNTRIES) {
    assert.ok(country.name.length > 2, `Nome curto em ${country.id}`)
    assert.ok(country.tagline.length > 10, `Tagline curta em ${country.id}`)
    assert.equal(country.expressions.length, 6, `Expressões em ${country.id}`)
    assert.ok(country.falseFriends.length >= 2, `Falsos cognatos em ${country.id}`)
    assert.ok(country.personas.length >= 2, `Personas em ${country.id}`)
    assert.equal(
      new Set(country.expressions.map((e) => e.id)).size,
      country.expressions.length,
      `IDs duplicados de expressão em ${country.id}`,
    )
    const imageFile = path.join(IMAGES_DIR, path.basename(country.imageUrl))
    assert.equal(fs.existsSync(imageFile), true, `Imagem ausente de ${country.id}: ${imageFile}`)
  }
})

test('getCountryById e getCountryPrep cobrem Cuba e Venezuela', () => {
  assert.equal(getCountryById('cu').name, 'Cuba')
  assert.equal(getCountryById('ve').name, 'Venezuela')
  assert.deepEqual(getCountryPrep('cu'), {
    de: 'de Cuba',
    em: 'em Cuba',
    para: 'para Cuba',
  })
  assert.deepEqual(getCountryPrep('ve'), {
    de: 'da Venezuela',
    em: 'na Venezuela',
    para: 'para a Venezuela',
  })
  assert.deepEqual(getCountryPrep('mx'), {
    de: 'do México',
    em: 'no México',
    para: 'para o México',
  })
})
