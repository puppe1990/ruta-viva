import { useMemo, useState } from 'react'
import { Bookmark, BookmarkCheck, Search, Volume2 } from 'lucide-react'
import {
  filterComparatorEntries,
  SLANG_COMPARATOR,
  type ComparatorCategory,
} from '../data/slangComparator'
import type { CountryId, CountryProfile, SavedPhrase } from '../types'
import { speakSpanish } from '../utils/speech'
import { getCountryTheme } from '../utils/themes'
import { CountryFlag } from './CountryFlag'

interface SlangComparatorSectionProps {
  countries: CountryProfile[]
  selectedCountryId: CountryId
  savedPhrases: SavedPhrase[]
  onToggleSavePhrase: (phrase: Omit<SavedPhrase, 'mastered' | 'savedAt'>) => void
  onStartMixedQuiz: (topic?: ComparatorCategory) => void
}

const CATEGORIES: ComparatorCategory[] = [
  'Todas',
  'Flerte',
  'Gíria',
  'Cotidiano',
  'Transporte',
  'Comida',
  'Saudação',
]

export function SlangComparatorSection({
  countries,
  selectedCountryId,
  savedPhrases,
  onToggleSavePhrase,
  onStartMixedQuiz,
}: SlangComparatorSectionProps) {
  const [category, setCategory] = useState<ComparatorCategory>('Todas')
  const [search, setSearch] = useState('')
  const [showAll, setShowAll] = useState(false)

  const filtered = useMemo(
    () => filterComparatorEntries(SLANG_COMPARATOR, category, search),
    [category, search],
  )

  const visibleEntries =
    showAll || search.trim() || category !== 'Todas' ? filtered : filtered.slice(0, 4)
  const isSaved = (id: string) => savedPhrases.some((p) => p.id === id)

  return (
    <section
      id="comparador-girias"
      aria-labelledby="comparator-heading"
      className="space-y-6 rounded-[28px] border-2 border-[#E2E8F0] bg-gradient-to-br from-[#F0F9FF]/80 via-white to-[#FFFBEB]/85 p-6 sm:p-8 shadow-[0_12px_32px_-18px_rgba(30,41,59,0.2)]"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-xl">
          <h2
            id="comparator-heading"
            className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1E293B]"
          >
            Comparador de gírias entre os {countries.length} países
          </h2>
          <p className="mt-1 text-sm font-medium text-[#475569]">
            Veja como a mesma ideia muda da Argentina ao México, ouça cada sotaque e salve as suas
            favoritas.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onStartMixedQuiz(category)}
          className={`inline-flex w-fit items-center gap-2 rounded-2xl px-5 py-2.5 text-xs font-bold text-white whitespace-nowrap transition-all active:translate-y-[1px] ${
            category === 'Flerte'
              ? 'bg-[#E11D48] shadow-[0_3px_0_0_#BE123C] hover:bg-[#F43F5E]'
              : 'bg-[#1E293B] shadow-[0_3px_0_0_#0F172A] hover:bg-[#334155]'
          }`}
        >
          <span>{category === 'Todas' ? 'Testar no quiz misto' : `Quiz só de ${category}`}</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div
          role="group"
          aria-label="Filtrar comparador por categoria"
          className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#F1E4D8] bg-white p-1.5 shadow-xs w-fit"
        >
          {CATEGORIES.map((cat) => {
            const active = category === cat
            const activeStyle =
              cat === 'Flerte' ? 'bg-[#E11D48] text-white' : 'bg-[#1E293B] text-white'
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                aria-pressed={active}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                  active
                    ? activeStyle
                    : cat === 'Flerte'
                      ? 'text-[#BE123C] hover:bg-[#FFF1F2]'
                      : 'text-[#475569] hover:bg-[#FFF3E6] hover:text-[#1E293B]'
                }`}
              >
                {cat}
              </button>
            )
          })}
        </div>

        <div className="relative w-full md:w-64">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
          <label htmlFor="comparator-search" className="sr-only">
            Buscar no comparador de gírias
          </label>
          <input
            id="comparator-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Ex: ônibus, festa, palta..."
            className="w-full rounded-2xl border-2 border-[#E2E8F0] bg-white pl-10 pr-3.5 py-2 text-xs font-semibold text-[#1E293B] placeholder:text-[#94A3B8] focus-visible:border-[#0284C7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BAE6FD]"
          />
        </div>
      </div>

      {/* Entries */}
      {visibleEntries.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-[#CBD5E1] bg-white/80 p-8 text-center">
          <p className="font-display text-lg font-bold text-[#1E293B]">
            Nenhuma expressão encontrada
          </p>
          <p className="mt-1 text-xs font-medium text-[#475569]">
            Tente buscar outro termo ou escolher a categoria &ldquo;Todas&rdquo;.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleEntries.map((entry) => (
            <article
              key={entry.id}
              className="rounded-[24px] border-2 border-[#F1E4D8] bg-white p-5 space-y-4 shadow-xs"
            >
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-xl font-bold text-[#1E293B]">
                    {entry.conceptPt}
                  </h3>
                  <span className="text-xs font-bold text-[#64748B]">· {entry.category}</span>
                </div>
                <p className="text-xs font-medium text-[#64748B] max-w-md">{entry.notePt}</p>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {countries.map((country) => {
                  const data = entry.terms[country.id]
                  const cTheme = getCountryTheme(country.id)
                  const isActive = country.id === selectedCountryId
                  const phraseId = `cmp-${entry.id}-${country.id}`
                  const saved = isSaved(phraseId)

                  return (
                    <div
                      key={country.id}
                      className={`flex flex-col justify-between gap-2 rounded-2xl border-2 p-3.5 transition-colors ${
                        isActive
                          ? `${cTheme.ringActive} ${cTheme.softBg}/65`
                          : 'border-[#F1E4D8] bg-[#FFFDF9]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#64748B]">
                            <CountryFlag countryId={country.id} size="sm" />
                            <span>{country.name}</span>
                          </div>
                          <p
                            className={`mt-1 font-display text-base font-bold ${cTheme.textAccent}`}
                          >
                            {data.term}
                          </p>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => speakSpanish(data.term, country.speechLocale)}
                            aria-label={`Ouvir ${data.term} (${country.name})`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#475569] shadow-xs hover:text-[#0284C7]"
                          >
                            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onToggleSavePhrase({
                                id: phraseId,
                                countryId: country.id,
                                term: data.term,
                                meaningPt: entry.conceptPt,
                                exampleEs: data.exampleEs,
                                source: 'Comparador',
                              })
                            }
                            aria-pressed={saved}
                            aria-label={
                              saved
                                ? `Remover ${data.term} (${country.name}) do caderno`
                                : `Salvar ${data.term} (${country.name}) no caderno`
                            }
                            className={`inline-flex h-7 w-7 items-center justify-center rounded-lg shadow-xs ${
                              saved
                                ? `${cTheme.buttonBg} text-white`
                                : 'bg-white text-[#475569] hover:text-[#E11D48]'
                            }`}
                          >
                            {saved ? (
                              <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      </div>
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-medium leading-snug text-[#475569]">
                          “{data.exampleEs}”
                        </p>
                        <button
                          type="button"
                          onClick={() => speakSpanish(data.exampleEs, country.speechLocale)}
                          aria-label={`Ouvir exemplo em ${country.name}: ${data.exampleEs}`}
                          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[#64748B] transition-colors hover:bg-white hover:text-[#0284C7]"
                        >
                          <Volume2 className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </article>
          ))}
        </div>
      )}

      {!search.trim() && category === 'Todas' && filtered.length > 4 && (
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="rounded-2xl border-2 border-[#E2E8F0] bg-white px-5 py-2.5 text-xs font-bold text-[#1E293B] shadow-xs hover:bg-[#FFF9F2]"
          >
            {showAll ? 'Mostrar menos conceitos' : `Ver todos os ${filtered.length} conceitos`}
          </button>
        </div>
      )}
    </section>
  )
}
