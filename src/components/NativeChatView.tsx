import { useEffect, useRef, useState } from 'react'
import { Bookmark, BookmarkCheck, Languages, Loader2, RotateCcw, Send, Volume2 } from 'lucide-react'
import { getCountryPrep } from '../data/countries'
import {
  buildCustomScenarioPersona,
  buildFlirtPersona,
  EXTRA_SCENARIOS,
  type FlirtGender,
  type FlirtVibe,
} from '../data/scenarios'
import type {
  CountryId,
  CountryProfile,
  NativeChatMessage,
  NativePersona,
  SavedPhrase,
  StudyLevel,
} from '../types'
import { parseJsonResponse, userFacingError } from '../utils/httpJson'
import { speakSpanish } from '../utils/speech'
import { getCountryTheme } from '../utils/themes'
import { CountryFlag } from './CountryFlag'
import { CountryImage } from './CountryImage'

const FLIRT_GENDER_OPTIONS: Array<{ value: FlirtGender; label: string }> = [
  { value: 'feminino', label: 'Ela' },
  { value: 'masculino', label: 'Ele' },
]

const FLIRT_VIBE_OPTIONS: Array<{ value: FlirtVibe; label: string }> = [
  { value: 'romantico', label: 'Romântico' },
  { value: 'bem-humorado', label: 'Bem-humorado' },
  { value: 'direto', label: 'Direto' },
]

interface NativeChatViewProps {
  countries: CountryProfile[]
  selectedCountry: CountryProfile
  level: StudyLevel
  savedPhrases: SavedPhrase[]
  conversations: Record<string, NativeChatMessage[]>
  onSelectCountry: (id: CountryId) => void
  onUpdateConversation: (personaId: string, messages: NativeChatMessage[]) => void
  onToggleSavePhrase: (phrase: Omit<SavedPhrase, 'mastered' | 'savedAt'>) => void
  onAskTutorAbout: (question: string) => void
}

function buildOpeningMessage(persona: NativePersona): NativeChatMessage {
  return {
    id: `${persona.id}-open`,
    role: 'assistant',
    text: persona.openingEs,
    translationPt: persona.openingPt,
    slangNotes: persona.openingSlang,
    suggestedReplies: persona.starterReplies,
  }
}

export function NativeChatView({
  countries,
  selectedCountry,
  level,
  savedPhrases,
  conversations,
  onSelectCountry,
  onUpdateConversation,
  onToggleSavePhrase,
  onAskTutorAbout,
}: NativeChatViewProps) {
  const [personaId, setPersonaId] = useState(selectedCountry.personas[0].id)
  const [flirtGender, setFlirtGender] = useState<FlirtGender>('feminino')
  const [flirtVibe, setFlirtVibe] = useState<FlirtVibe>('romantico')
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showTranslations, setShowTranslations] = useState(true)
  const endRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    setPersonaId((prev) => {
      const flirtId = `${selectedCountry.id}-scn-flerte-${flirtGender}-${flirtVibe}`
      if (prev === flirtId) {
        return prev
      }
      if (prev.includes('-scn-flerte')) {
        return flirtId
      }
      return selectedCountry.personas[0].id
    })
    setError(null)
  }, [selectedCountry, flirtGender, flirtVibe])

  const prep = getCountryPrep(selectedCountry.id)
  const theme = getCountryTheme(selectedCountry.id)
  const isFlirtMode = personaId.includes('-scn-flerte')
  const flirtPersona = buildFlirtPersona(selectedCountry, flirtGender, flirtVibe)

  const extraPersonas = EXTRA_SCENARIOS.map((tpl) =>
    tpl.id === 'flerte' ? flirtPersona : buildCustomScenarioPersona(selectedCountry, tpl),
  )
  const allPersonas = [...selectedCountry.personas, ...extraPersonas]
  const persona = isFlirtMode
    ? flirtPersona
    : (allPersonas.find((p) => p.id === personaId) ?? selectedCountry.personas[0])

  const messages = conversations[persona.id]?.length
    ? conversations[persona.id]
    : [buildOpeningMessage(persona)]

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages.length, sending])

  const lastAssistantMsg = [...messages].reverse().find((m) => m.role === 'assistant')
  const quickReplies = lastAssistantMsg?.suggestedReplies ?? persona.starterReplies

  const isSaved = (id: string) => savedPhrases.some((p) => p.id === id)

  const selectFlirtConfig = (nextGender: FlirtGender, nextVibe: FlirtVibe) => {
    setFlirtGender(nextGender)
    setFlirtVibe(nextVibe)
    setPersonaId(`${selectedCountry.id}-scn-flerte-${nextGender}-${nextVibe}`)
    setError(null)
  }

  const sendMessage = async (textToSend: string) => {
    const clean = textToSend.trim()
    if (!clean || sending) return

    const userMsg: NativeChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
    }

    const nextHistory = [...messages, userMsg]
    onUpdateConversation(persona.id, nextHistory)
    setDraft('')
    setError(null)
    setSending(true)

    try {
      const response = await fetch('/api/chat/native', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          countryName: selectedCountry.name,
          dialect: selectedCountry.dialect,
          city: selectedCountry.featuredCity,
          personaName: persona.name,
          personaRole: persona.role,
          scenarioTitle: persona.scenarioTitle,
          scenarioGoal: persona.scenarioGoal,
          level,
          history: messages.map((m) => ({ role: m.role, text: m.text })),
          message: clean,
        }),
      })

      const { data, error: responseError } = await parseJsonResponse<{
        reply?: string
        translationPt?: string
        slangNotes?: Array<{ term: string; meaningPt: string }>
        suggestedReplies?: string[]
        feedbackPt?: string
      }>(response)

      if (responseError || !data || !data.reply) {
        throw new Error(responseError || 'Não foi possível obter resposta do nativo agora.')
      }

      const botMsg: NativeChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        translationPt: data.translationPt,
        slangNotes: data.slangNotes,
        suggestedReplies: data.suggestedReplies,
        feedbackPt: data.feedbackPt,
      }

      onUpdateConversation(persona.id, [...nextHistory, botMsg])
    } catch (err) {
      setError(userFacingError(err, 'Erro ao enviar mensagem para a conversação.'))
    } finally {
      setSending(false)
    }
  }

  const handleReset = () => {
    onUpdateConversation(persona.id, [buildOpeningMessage(persona)])
    setError(null)
  }

  return (
    <div className="space-y-6 pb-16 pt-2">
      <div
        className={`flex flex-col gap-4 rounded-[26px] border-2 bg-gradient-to-r p-6 sm:flex-row sm:items-center sm:justify-between ${theme.softBorder} ${theme.heroGradient}`}
      >
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#475569]">
            <CountryFlag countryId={selectedCountry.id} size="sm" />
            <span>Conversação realista</span>
            <span aria-hidden="true">·</span>
            <span className={theme.textAccent}>{selectedCountry.dialect}</span>
          </div>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1E293B]">
            Converse com nativos <span className={theme.textAccent}>{prep.de}</span>
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <label htmlFor="native-country-select" className="text-xs font-bold text-[#475569]">
            Destino:
          </label>
          <select
            id="native-country-select"
            value={selectedCountry.id}
            onChange={(e) => onSelectCountry(e.target.value as CountryId)}
            className="rounded-xl border-2 border-white bg-white px-3.5 py-2 text-sm font-bold text-[#1E293B] shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7]"
          >
            {countries.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Left: Scenario Picker */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="overflow-hidden rounded-[24px] border-2 border-[#F1E4D8] bg-white shadow-[0_8px_24px_-14px_rgba(30,41,59,0.2)]">
            <div className="aspect-[16/10] w-full overflow-hidden bg-[#F1F5F9]">
              <CountryImage
                src={selectedCountry.imageUrl}
                alt={selectedCountry.imageAlt}
                label={selectedCountry.featuredCity}
                className="h-full w-full"
              />
            </div>
            <div className="p-4">
              <p className="text-xs font-bold text-[#64748B]">{persona.neighborhood}</p>
              <p className="mt-1 font-display text-base font-bold text-[#1E293B]">
                Objetivo: {persona.scenarioTitle}
              </p>
              <p className="mt-1 text-xs font-medium leading-relaxed text-[#475569]">
                {persona.scenarioGoal}
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-bold text-[#64748B]">Escolha o personagem</p>
            <div className="space-y-2.5">
              {selectedCountry.personas.map((p) => {
                const active = p.id === persona.id
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setPersonaId(p.id)
                      setError(null)
                    }}
                    aria-pressed={active}
                    className={`flex w-full items-center gap-3.5 rounded-2xl border-2 p-4 text-left transition-all ${
                      active
                        ? `${theme.ringActive} ${theme.softBg}/60`
                        : 'border-[#F1E4D8] bg-white hover:border-[#CBD5E1]'
                    }`}
                  >
                    <span
                      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl font-display text-sm font-bold text-white shadow-xs ${theme.avatarBg}`}
                    >
                      {p.name.charAt(0)}
                    </span>
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-[#1E293B] truncate">
                        {p.name} · <span className="font-semibold text-[#475569]">{p.role}</span>
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-[#64748B] truncate">
                        {p.scenarioTitle}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-bold text-[#64748B]">Mais cenários do dia a dia</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
              {EXTRA_SCENARIOS.map((tpl) => {
                const isFlirtTpl = tpl.id === 'flerte'
                const scnPersona = isFlirtTpl
                  ? flirtPersona
                  : buildCustomScenarioPersona(selectedCountry, tpl)
                const active = isFlirtTpl ? isFlirtMode : scnPersona.id === persona.id
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      setPersonaId(scnPersona.id)
                      setError(null)
                    }}
                    aria-pressed={active}
                    className={`flex w-full flex-col rounded-2xl border-2 px-4 py-3 text-left transition-all ${
                      active
                        ? `${theme.ringActive} ${theme.softBg}/60`
                        : 'border-[#F1E4D8] bg-white hover:border-[#CBD5E1]'
                    }`}
                  >
                    <span className="font-bold text-sm text-[#1E293B]">
                      {tpl.label} ·{' '}
                      <span className="font-semibold text-[#64748B]">{scnPersona.name}</span>
                    </span>
                    <span className="mt-0.5 text-xs font-medium text-[#64748B]">
                      {tpl.shortDesc}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </aside>

        {/* Right: Chat Panel */}
        <section className="lg:col-span-8 flex flex-col overflow-hidden rounded-[26px] border-2 border-[#F1E4D8] bg-white min-h-[540px] max-h-[720px] shadow-[0_12px_32px_-16px_rgba(30,41,59,0.2)]">
          <div
            className={`flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#F3E8DD] px-5 py-3.5 ${theme.softBg}/40`}
          >
            <div className="flex items-center gap-3">
              <span
                className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl font-display text-base font-bold text-white shadow-xs ${theme.avatarBg}`}
              >
                {persona.name.charAt(0)}
              </span>
              <div>
                <h2 className="font-display text-lg font-bold text-[#1E293B]">{persona.name}</h2>
                <p className="text-xs font-semibold text-[#64748B]">
                  {persona.role} · {persona.neighborhood}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowTranslations((prev) => !prev)}
                aria-pressed={showTranslations}
                className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                  showTranslations
                    ? `${theme.softBorder} bg-white ${theme.textAccent}`
                    : 'border-[#E2E8F0] bg-white text-[#475569]'
                }`}
              >
                <Languages className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{showTranslations ? 'Ocultar tradução' : 'Mostrar tradução'}</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                aria-label="Reiniciar conversa"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#F1E4D8] bg-white text-[#475569] hover:bg-[#FFF3E6]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {isFlirtMode && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#FCE7F3] bg-[#FFF5F8] px-5 py-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-[#9F1239]">Par:</span>
                {FLIRT_GENDER_OPTIONS.map((opt) => {
                  const active = flirtGender === opt.value
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => selectFlirtConfig(opt.value, flirtVibe)}
                      className={`rounded-xl border-2 px-3 py-1 text-xs font-bold transition-colors ${
                        active
                          ? 'border-[#E11D48] bg-[#E11D48] text-white'
                          : 'border-[#FBCFE8] bg-white text-[#9F1239] hover:bg-[#FFE4EC]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  )
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-[#9F1239]">Vibe:</span>
                {FLIRT_VIBE_OPTIONS.map((opt) => {
                  const active = flirtVibe === opt.value
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => selectFlirtConfig(flirtGender, opt.value)}
                      className={`rounded-xl border-2 px-3 py-1 text-xs font-bold transition-colors ${
                        active
                          ? 'border-[#E11D48] bg-[#E11D48] text-white'
                          : 'border-[#FBCFE8] bg-white text-[#9F1239] hover:bg-[#FFE4EC]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5 bg-[#FFFDF9]/50">
            {messages.map((msg) => {
              const isUser = msg.role === 'user'
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3.5 shadow-xs ${
                      isUser
                        ? `${theme.buttonBg} text-white rounded-br-md`
                        : `bg-white border-2 ${theme.softBorder} text-[#1E293B] rounded-bl-md`
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <p className="text-[15px] font-semibold leading-relaxed">{msg.text}</p>
                      {!isUser && (
                        <button
                          type="button"
                          onClick={() => speakSpanish(msg.text, selectedCountry.speechLocale)}
                          aria-label={`Ouvir fala de ${persona.name}`}
                          className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${theme.softBg} ${theme.textAccent} hover:brightness-95`}
                        >
                          <Volume2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>

                    {!isUser && showTranslations && msg.translationPt && (
                      <p className="mt-2.5 border-t border-[#F3E8DD] pt-2 text-xs font-medium text-[#475569]">
                        {msg.translationPt}
                      </p>
                    )}

                    {!isUser && msg.slangNotes && msg.slangNotes.length > 0 && (
                      <div className="mt-2.5 rounded-xl bg-[#FFF9F2] p-3 space-y-1.5">
                        <p className="text-[11px] font-bold text-[#64748B]">
                          Expressões usadas nesta fala:
                        </p>
                        {msg.slangNotes.map((note) => {
                          const noteId = `slang-${selectedCountry.id}-${note.term.toLowerCase().replace(/\s+/g, '-')}`
                          const saved = isSaved(noteId)
                          return (
                            <div
                              key={note.term}
                              className="flex items-center justify-between gap-3 text-xs font-medium text-[#334155]"
                            >
                              <span>
                                <strong className={`font-bold ${theme.textAccent}`}>
                                  {note.term}
                                </strong>
                                : {note.meaningPt}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  onToggleSavePhrase({
                                    id: noteId,
                                    countryId: selectedCountry.id,
                                    term: note.term,
                                    meaningPt: note.meaningPt,
                                    exampleEs: msg.text,
                                    source: `Conversa com ${persona.name}`,
                                  })
                                }
                                aria-label={
                                  saved
                                    ? `Remover ${note.term} do caderno`
                                    : `Salvar ${note.term} no caderno`
                                }
                                className={`inline-flex shrink-0 items-center gap-1 ${theme.textAccent} hover:opacity-75`}
                              >
                                {saved ? (
                                  <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                                ) : (
                                  <Bookmark className="h-4 w-4" aria-hidden="true" />
                                )}
                              </button>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>

                  {!isUser && msg.feedbackPt && (
                    <div className="mt-2 flex flex-wrap items-center gap-2 px-1 text-xs font-semibold text-[#475569]">
                      <span>Dica sobre sua fala: {msg.feedbackPt}</span>
                      <button
                        type="button"
                        onClick={() =>
                          onAskTutorAbout(
                            `Na conversa com ${persona.name} (${selectedCountry.name}), recebi esta dica: "${msg.feedbackPt}". Pode explicar melhor?`,
                          )
                        }
                        className={`font-bold underline ${theme.textAccent}`}
                      >
                        Aprofundar
                      </button>
                    </div>
                  )}
                </div>
              )
            })}

            {sending && (
              <div className="flex items-center gap-2 text-sm font-bold text-[#64748B]">
                <Loader2
                  className={`h-4 w-4 animate-spin ${theme.textAccent}`}
                  aria-hidden="true"
                />
                <span>{persona.name} está respondendo...</span>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-2xl border-2 border-[#FDA4AF] bg-[#FFF1F2] px-4 py-3 text-sm font-semibold text-[#9F1239]"
              >
                {error}
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Suggested Replies + Composer */}
          <div className="border-t-2 border-[#F3E8DD] bg-[#FFF9F2] p-4 space-y-3">
            {quickReplies.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {quickReplies.slice(0, 3).map((reply) => (
                  <button
                    key={reply}
                    type="button"
                    disabled={sending}
                    onClick={() => sendMessage(reply)}
                    className={`rounded-xl border-2 bg-white px-3.5 py-1.5 text-xs font-bold text-[#334155] transition-colors disabled:opacity-50 ${theme.softBorder} hover:bg-[#FFF3E6]`}
                  >
                    {reply}
                  </button>
                ))}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault()
                sendMessage(draft)
              }}
              className="flex items-center gap-2"
            >
              <label htmlFor="native-chat-input" className="sr-only">
                Escreva sua resposta em espanhol
              </label>
              <input
                id="native-chat-input"
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                disabled={sending}
                placeholder={`Responda para ${persona.name} em espanhol...`}
                className="flex-1 rounded-2xl border-2 border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-semibold text-[#1E293B] placeholder:text-[#94A3B8] focus-visible:border-[#0284C7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BAE6FD]"
              />
              <button
                type="submit"
                disabled={sending || !draft.trim()}
                aria-label="Enviar mensagem"
                className={`inline-flex h-11 items-center gap-2 rounded-2xl px-5 text-sm font-bold text-white whitespace-nowrap transition-all hover:brightness-105 active:translate-y-[1px] disabled:opacity-50 ${theme.buttonBg} ${theme.buttonShadow}`}
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Enviar</span>
              </button>
            </form>
          </div>
        </section>
      </div>
    </div>
  )
}
