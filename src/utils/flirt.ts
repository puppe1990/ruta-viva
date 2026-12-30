import type { CountryId, CountryProfile, FlirtSuggestion, SavedPhrase } from '../types'

export function buildFlirtPayload(country: CountryProfile, phrase: string) {
  return {
    countryId: country.id,
    countryName: country.name,
    dialect: country.dialect,
    city: country.featuredCity,
    phrase: phrase.trim(),
  }
}

function shortHash(text: string): string {
  let hash = 5381
  for (let i = 0; i < text.length; i++) {
    hash = ((hash << 5) + hash + text.charCodeAt(i)) >>> 0
  }
  return hash.toString(36)
}

function toneSlug(tone: string): string {
  return tone
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
}

export function flirtSuggestionId(
  countryId: CountryId,
  suggestion: Pick<FlirtSuggestion, 'tone' | 'spanish'>,
): string {
  const normalizedSpanish = suggestion.spanish.trim().toLowerCase()
  return `flirt-${countryId}-${toneSlug(suggestion.tone)}-${shortHash(normalizedSpanish)}`
}

export function flirtSuggestionToSavedPhrase(
  countryId: CountryId,
  suggestion: FlirtSuggestion,
): Omit<SavedPhrase, 'mastered' | 'savedAt'> {
  return {
    id: flirtSuggestionId(countryId, suggestion),
    countryId,
    term: suggestion.spanish,
    meaningPt: suggestion.meaningPt,
    exampleEs: suggestion.pronunciationPt
      ? `Pronúncia: ${suggestion.pronunciationPt}`
      : suggestion.tipPt,
    source: `Flerte · ${suggestion.tone}`,
  }
}
