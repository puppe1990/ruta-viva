import { useState } from 'react'
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  Check,
  Copy,
  Heart,
  HeartHandshake,
  Lightbulb,
  Loader2,
  MessageCircleQuestion,
  Smile,
  Sparkles,
  Volume2,
  Zap,
} from 'lucide-react'
import { getCountryPrep } from '../data/countries'
import type {
  CountryId,
  CountryProfile,
  FlirtSuggestion,
  FlirtSuggestResult,
  FlirtTone,
  SavedPhrase,
} from '../types'
import { buildFlirtPayload, flirtSuggestionId, flirtSuggestionToSavedPhrase } from '../utils/flirt'
import { parseJsonResponse, userFacingError } from '../utils/httpJson'
import { speakSpanish } from '../utils/speech'
import { getCountryTheme } from '../utils/themes'
import { CountryFlag } from './CountryFlag'

interface FlirtComposerViewProps {
  countries: CountryProfile[]
  selectedCountry: CountryProfile
  savedPhrases: SavedPhrase[]
  onSelectCountry: (id: CountryId) => void
  onToggleSavePhrase: (phrase: Omit<SavedPhrase, 'mastered' | 'savedAt'>) => void
  onAskTutorAbout: (question: string) => void
}

interface FlirtResultState extends FlirtSuggestResult {
  countryId: CountryId
  phrase: string
}

const MAX_PHRASE_LENGTH = 400

const EXAMPLE_PHRASES = [
  'Você é linda demais, quer tomar algo comigo?',
  'Desculpa, mas precisei vir falar com você.',
  'Que sorriso incrível, você é daqui?',
]

const EXAMPLE_TINTS = [
  'border-[#FECDD3] bg-[#FFF1F2] text-[#9F1239] hover:bg-[#FFE4E6]',
  'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E] hover:bg-[#FEF3C7]',
  'border-[#BAE6FD] bg-[#F0F9FF] text-[#075985] hover:bg-[#E0F2FE]',
]

const TONE_STYLES: Record<FlirtTone, { badge: string; icon: typeof Heart }> = {
  Romântico: {
    badge: 'border-[#FDA4AF] bg-[#FFE4E6] text-[#BE123C]',
    icon: Heart,
  },
  'Bem-humorado': {
    badge: 'border-[#FCD34D] bg-[#FEF3C7] text-[#B45309]',
    icon: Smile,
  },
  Direto: {
    badge: 'border-[#7DD3FC] bg-[#E0F2FE] text-[#0369A1]',
    icon: Zap,
  },
}

function toneStyle(tone: FlirtTone) {
  return TONE_STYLES[tone] ?? TONE_STYLES.Direto
}

export function FlirtComposerView({
  countries,
  selectedCountry,
  savedPhrases,
  onSelectCountry,
  onToggleSavePhrase,
  onAskTutorAbout,
}: FlirtComposerViewProps) {
  const [draft, setDraft] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<FlirtResultState | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const prep = getCountryPrep(selectedCountry.id)
  const theme = getCountryTheme(selectedCountry.id)
  const resultCountry = result
    ? (countries.find((c) => c.id === result.countryId) ?? selectedCountry)
    : selectedCountry
  const resultTheme = getCountryTheme(resultCountry.id)

  const isSaved = (id: string) => savedPhrases.some((p) => p.id === id)

  const suggest = async () => {
    const phrase = draft.trim()
    if (!phrase || loading) return

    setLoading(true)
    setError(null)
    setCopiedId(null)

    try {
      const response = await fetch('/api/flirt/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildFlirtPayload(selectedCountry, phrase)),
      })
      const { data, error: responseError } =
        await parseJsonResponse<Partial<FlirtSuggestResult>>(response)
      if (responseError || !data) {
        throw new Error(responseError || 'Não foi possível gerar sugestões de flerte agora.')
      }
      if (!Array.isArray(data.suggestions) || data.suggestions.length === 0) {
        throw new Error('Não foi possível gerar sugestões de flerte agora.')
      }
      setResult({
        countryId: selectedCountry.id,
        phrase,
        suggestions: data.suggestions,
        warningPt: typeof data.warningPt === 'string' ? data.warningPt : '',
      })
    } catch (err) {
      setError(userFacingError(err, 'Não foi possível gerar sugestões de flerte agora.'))
    } finally {
      setLoading(false)
    }
  }

  const copySuggestion = async (suggestion: FlirtSuggestion, id: string) => {
    try {
      await navigator.clipboard.writeText(suggestion.spanish)
      setCopiedId(id)
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev))
      }, 1800)
    } catch {
      // Clipboard indisponível: o usuário ainda pode selecionar a frase manualmente.
    }
  }

  const actionButton =
    'inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-bold transition-colors'
  const neutralAction = `${actionButton} border-[#E2E8F0] bg-white text-[#334155] hover:bg-[#FFF9F2]`

  return (
    <div className="space-y-6 pb-16 pt-2">
      <section
        className={`rounded-[26px] border-2 bg-gradient-to-r p-6 sm:p-8 ${theme.softBorder} ${theme.heroGradient}`}
      >
        <div className="flex items-center gap-2 text-xs font-bold text-[#475569]">
          <Heart className="h-4 w-4 text-[#E11D48]" aria-hidden="true" />
          <span>Flerte com o sotaque certo</span>
          <span aria-hidden="true">·</span>
          <span className={theme.textAccent}>{selectedCountry.dialect}</span>
        </div>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#1E293B] sm:text-4xl">
          Como dizer <span className={theme.textAccent}>{prep.em}</span>
        </h1>
        <p className="mt-2 max-w-2xl text-sm font-medium leading-relaxed text-[#475569]">
          Escolha o país do flerte, escreva a frase em português e receba três sugestões prontas no
          espanhol da região — com pronúncia, tradução e dica cultural.
        </p>

        <div className="mt-5">
          <p id="flirt-country-label" className="text-xs font-bold text-[#475569]">
            País do flerte
          </p>
          <div
            role="group"
            aria-labelledby="flirt-country-label"
            className="mt-2 flex flex-wrap gap-2"
          >
            {countries.map((country) => {
              const active = country.id === selectedCountry.id
              const countryTheme = getCountryTheme(country.id)
              return (
                <button
                  key={country.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectCountry(country.id)}
                  className={`inline-flex items-center gap-2 rounded-2xl border-2 px-3.5 py-2 text-xs font-bold transition-colors ${
                    active
                      ? `${countryTheme.buttonBg} border-transparent text-white shadow-xs`
                      : 'border-white bg-white/85 text-[#334155] hover:bg-white'
                  }`}
                >
                  <CountryFlag countryId={country.id} size="sm" />
                  <span>{country.name}</span>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <section className="rounded-[26px] border-2 border-[#F1E4D8] bg-white p-5 shadow-[0_10px_28px_-18px_rgba(30,41,59,0.24)] sm:p-6 lg:col-span-5">
          <label htmlFor="flirt-phrase" className="font-display text-lg font-bold text-[#1E293B]">
            Sua frase em português
          </label>
          <p className="mt-1 text-xs font-medium text-[#64748B]">
            Escreva do jeito que você falaria no Brasil. A IA adapta a ideia para o espanhol{' '}
            {prep.de}.
          </p>
          <textarea
            id="flirt-phrase"
            value={draft}
            onChange={(e) => setDraft(e.target.value.slice(0, MAX_PHRASE_LENGTH))}
            maxLength={MAX_PHRASE_LENGTH}
            rows={4}
            placeholder="Ex.: Você é linda demais, quer tomar algo comigo?"
            className="mt-3 w-full resize-y rounded-2xl border-2 border-[#F1E4D8] bg-[#FFFDF9] px-4 py-3 text-sm font-semibold leading-relaxed text-[#1E293B] placeholder:text-[#94A3B8] focus-visible:border-[#0284C7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BAE6FD]"
          />
          <div className="mt-1.5 flex items-center justify-between gap-2 text-xs font-medium text-[#94A3B8]">
            <span>Uma frase curta ou a intenção que você quer passar.</span>
            <span className="tabular-nums">
              {draft.length}/{MAX_PHRASE_LENGTH}
            </span>
          </div>

          <div className="mt-4 space-y-2">
            <p className="text-xs font-bold text-[#64748B]">Ideias para começar</p>
            <div className="flex flex-col gap-2">
              {EXAMPLE_PHRASES.map((example, idx) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => setDraft(example)}
                  className={`rounded-2xl border-2 px-3.5 py-2.5 text-left text-xs font-bold transition-colors ${
                    EXAMPLE_TINTS[idx % EXAMPLE_TINTS.length]
                  }`}
                >
                  {example}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-2xl border-2 border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-bold leading-relaxed text-[#B91C1C]"
            >
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={() => void suggest()}
            disabled={!draft.trim() || loading}
            aria-busy={loading}
            className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-bold text-white transition-all hover:brightness-105 active:translate-y-[1px] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:translate-y-0 ${theme.buttonBg} ${theme.buttonShadow}`}
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{loading ? 'Preparando sugestões...' : `Sugerir ${prep.em}`}</span>
          </button>
          <p className="mt-2 text-center text-xs font-medium text-[#64748B]">
            Usa o espanhol de {selectedCountry.name} ({selectedCountry.dialect}).
          </p>
        </section>

        <section className="space-y-3 lg:col-span-7" aria-live="polite">
          {loading && !result && (
            <div className="flex flex-col items-center justify-center gap-3 rounded-[26px] border-2 border-dashed border-[#FBCFE8] bg-[#FFF5F8] px-6 py-16 text-center">
              <Loader2 className="h-7 w-7 animate-spin text-[#E11D48]" aria-hidden="true" />
              <p className="font-display text-xl font-bold text-[#1E293B]">
                Escrevendo 3 versões {prep.de}...
              </p>
              <p className="max-w-md text-sm font-medium text-[#64748B]">
                Adaptando o tom, o tratamento e as gírias de {selectedCountry.featuredCity}.
              </p>
            </div>
          )}

          {!loading && !result && (
            <div className="flex flex-col items-center justify-center gap-3 rounded-[26px] border-2 border-dashed border-[#FBCFE8] bg-white/90 px-6 py-16 text-center">
              <span className="inline-flex h-14 w-14 items-center justify-center rounded-3xl bg-[#FFE4E6] text-[#E11D48]">
                <HeartHandshake className="h-7 w-7" aria-hidden="true" />
              </span>
              <p className="font-display text-2xl font-bold text-[#1E293B]">
                Suas sugestões aparecem aqui
              </p>
              <p className="max-w-md text-sm font-medium leading-relaxed text-[#475569]">
                Escolha o país, escreva em português e receba versões romântica, bem-humorada e
                direta no espanhol local — prontas para ouvir, copiar e salvar no caderno.
              </p>
            </div>
          )}

          {result && (
            <>
              <header className="flex flex-wrap items-end justify-between gap-2 px-1">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#64748B]">
                    Para dizer em {resultCountry.name}
                  </p>
                  <p className="mt-0.5 font-display text-xl font-bold text-[#1E293B]">
                    “{result.phrase}”
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${resultTheme.softBg} ${resultTheme.textAccent}`}
                >
                  <CountryFlag countryId={resultCountry.id} size="sm" />
                  <span>{resultCountry.dialect}</span>
                </span>
              </header>

              {result.warningPt && (
                <div
                  role="note"
                  className="flex items-start gap-2.5 rounded-2xl border-2 border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-xs font-bold leading-relaxed text-[#92400E]"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <p>{result.warningPt}</p>
                </div>
              )}

              {result.suggestions.map((suggestion) => {
                const id = flirtSuggestionId(result.countryId, suggestion)
                const saved = isSaved(id)
                const tone = toneStyle(suggestion.tone)
                const ToneIcon = tone.icon
                const copied = copiedId === id

                return (
                  <article
                    key={id}
                    className="rounded-[24px] border-2 border-[#F1E4D8] bg-white p-5 shadow-[0_8px_24px_-16px_rgba(30,41,59,0.24)]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${tone.badge}`}
                      >
                        <ToneIcon className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{suggestion.tone}</span>
                      </span>
                      <span className="text-xs font-bold text-[#94A3B8]">{resultCountry.name}</span>
                    </div>

                    <p className="mt-3 font-display text-2xl font-bold leading-snug text-[#1E293B]">
                      {suggestion.spanish}
                    </p>

                    {suggestion.pronunciationPt && (
                      <p className="mt-1.5 text-sm font-medium text-[#475569]">
                        <span className="font-bold text-[#64748B]">Pronúncia: </span>
                        {suggestion.pronunciationPt}
                      </p>
                    )}

                    {suggestion.meaningPt && (
                      <p className={`mt-1.5 text-sm font-bold ${resultTheme.textAccent}`}>
                        <span className="font-bold text-[#64748B]">Tradução: </span>
                        {suggestion.meaningPt}
                      </p>
                    )}

                    {suggestion.tipPt && (
                      <p className="mt-3 flex items-start gap-2 rounded-2xl bg-[#FFFDF9] px-3.5 py-2.5 text-xs font-medium leading-relaxed text-[#475569]">
                        <Lightbulb
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]"
                          aria-hidden="true"
                        />
                        <span>{suggestion.tipPt}</span>
                      </p>
                    )}

                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => speakSpanish(suggestion.spanish, resultCountry.speechLocale)}
                        aria-label={`Ouvir ${suggestion.spanish} em ${resultCountry.name}`}
                        className={`${actionButton} border-transparent text-white ${resultTheme.buttonBg} hover:brightness-105`}
                      >
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Ouvir</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void copySuggestion(suggestion, id)}
                        className={neutralAction}
                      >
                        {copied ? (
                          <Check className="h-3.5 w-3.5 text-[#047857]" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>{copied ? 'Copiado!' : 'Copiar'}</span>
                      </button>
                      <button
                        type="button"
                        aria-pressed={saved}
                        onClick={() =>
                          onToggleSavePhrase(
                            flirtSuggestionToSavedPhrase(result.countryId, suggestion),
                          )
                        }
                        className={
                          saved
                            ? `${actionButton} border-[#6EE7B7] bg-[#ECFDF5] text-[#065F46]`
                            : neutralAction
                        }
                      >
                        {saved ? (
                          <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>{saved ? 'No caderno' : 'Salvar'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onAskTutorAbout(
                            `Como eu pronuncio e uso a frase "${suggestion.spanish}" para flertar em ${resultCountry.name}?`,
                          )
                        }
                        className={neutralAction}
                      >
                        <MessageCircleQuestion className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Perguntar ao tutor</span>
                      </button>
                    </div>
                  </article>
                )
              })}
            </>
          )}
        </section>
      </div>
    </div>
  )
}
