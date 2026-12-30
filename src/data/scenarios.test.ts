import test from 'node:test'
import assert from 'node:assert/strict'
import { COUNTRIES } from './countries'
import {
  buildCustomScenarioPersona,
  buildFlirtPersona,
  EXTRA_SCENARIOS,
  type FlirtGender,
  type FlirtVibe,
} from './scenarios'

test('EXTRA_SCENARIOS includes the Flerte scenario for all countries', () => {
  const flerte = EXTRA_SCENARIOS.find((s) => s.id === 'flerte')
  assert.ok(flerte, "Expected a scenario with id 'flerte'")
  assert.equal(flerte.label, 'Flerte')

  for (const country of COUNTRIES) {
    const role = flerte.roleByCountry[country.id]
    const opening = flerte.openingByCountry[country.id]
    assert.ok(role?.name, `Missing persona name for ${country.id}`)
    assert.ok(role?.role, `Missing persona role for ${country.id}`)
    assert.ok(role?.neighborhood, `Missing neighborhood for ${country.id}`)
    assert.ok(opening?.es.trim().length > 20, `Opening ES too short for ${country.id}`)
    assert.ok(opening?.pt.trim().length > 20, `Opening PT too short for ${country.id}`)
    assert.ok(opening?.slang.length >= 2, `Expected at least 2 slang notes for ${country.id}`)
    assert.ok(opening?.replies.length >= 3, `Expected at least 3 starter replies for ${country.id}`)
  }
})

test('Flerte scenario keeps Bogotá neighborhood accurate and uses distinct local flirting slang', () => {
  const flerte = EXTRA_SCENARIOS.find((s) => s.id === 'flerte')!
  const built = COUNTRIES.map((country) => buildCustomScenarioPersona(country, flerte))

  assert.equal(new Set(built.map((p) => p.id)).size, COUNTRIES.length)

  const coPersona = built.find((p) => p.id === 'co-scn-flerte')!
  assert.equal(
    coPersona.neighborhood.includes('El Poblado'),
    false,
    "Bogotá persona should not reference Medellín's El Poblado neighborhood",
  )

  const expectedTerms: Record<string, string> = {
    'ar-scn-flerte': 'chamuyo',
    'mx-scn-flerte': 'ligar',
    'es-scn-flerte': 'tirar los tejos',
    'co-scn-flerte': 'echar el cuento',
    'cl-scn-flerte': 'jotear',
    'pe-scn-flerte': 'florear',
    'cu-scn-flerte': 'asere',
    've-scn-flerte': 'épale',
  }

  for (const [personaId, termPart] of Object.entries(expectedTerms)) {
    const persona = built.find((p) => p.id === personaId)!
    const allSlang = persona.openingSlang.map((s) => s.term.toLowerCase()).join(' | ')
    assert.equal(
      allSlang.includes(termPart),
      true,
      `Expected ${personaId} slang notes to include "${termPart}", got "${allSlang}"`,
    )
  }
})

test('buildFlirtPersona builds distinct gender and vibe personas for all countries', () => {
  const genders: FlirtGender[] = ['feminino', 'masculino']
  const vibes: FlirtVibe[] = ['romantico', 'bem-humorado', 'direto']
  const ids = new Set<string>()

  for (const country of COUNTRIES) {
    const fem = buildFlirtPersona(country, 'feminino', 'romantico')
    const masc = buildFlirtPersona(country, 'masculino', 'romantico')
    assert.notEqual(fem.name, masc.name, `Expected distinct names by gender for ${country.id}`)

    const openings = new Set<string>()
    for (const gender of genders) {
      for (const vibe of vibes) {
        const persona = buildFlirtPersona(country, gender, vibe)
        assert.equal(persona.id, `${country.id}-scn-flerte-${gender}-${vibe}`)
        assert.equal(ids.has(persona.id), false)
        ids.add(persona.id)
        assert.ok(persona.openingEs.trim().length > 20)
        assert.ok(persona.openingPt.trim().length > 20)
        assert.ok(persona.openingSlang.length >= 2)
        assert.ok(persona.starterReplies.length >= 3)
        if (gender === 'feminino') openings.add(persona.openingEs)
      }
    }
    assert.equal(openings.size, 3, `Expected 3 distinct vibe openings for ${country.id}`)
  }
  assert.equal(ids.size, COUNTRIES.length * 6)
})

test('All EXTRA_SCENARIOS build valid localized personas for every country', () => {
  for (const tpl of EXTRA_SCENARIOS) {
    for (const country of COUNTRIES) {
      const p = buildCustomScenarioPersona(country, tpl)
      assert.equal(p.id, `${country.id}-scn-${tpl.id}`)
      assert.ok(p.scenarioTitle.length > 3)
      assert.ok(p.scenarioGoal.length > 5)
      assert.ok(p.openingSlang.length >= 1)
      assert.ok(p.starterReplies.length >= 3)
    }
  }
})
