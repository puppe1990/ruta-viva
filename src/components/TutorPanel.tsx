import { useEffect, useRef, useState } from 'react'
import { Loader2, MessageSquareHeart, Send, Trash2, Volume2, X } from 'lucide-react'
import { getCountryPrep } from '../data/countries'
import type { CountryProfile, StudyLevel, TutorMessage } from '../types'
import { parseJsonResponse, userFacingError } from '../utils/httpJson'
import { speakSpanish } from '../utils/speech'
import { getCountryTheme } from '../utils/themes'
import { CountryFlag } from './CountryFlag'
import { RichText } from './RichText'

interface TutorPanelProps {
  selectedCountry: CountryProfile
  level: StudyLevel
  messages: TutorMessage[]
  pendingQuestion?: string | null
  contextLabel?: string
  variant: 'page' | 'drawer'
  onClearPending?: () => void
  onUpdateMessages: (messages: TutorMessage[]) => void
  onClose?: () => void
}

const SUGGESTION_TINTS = [
  'border-[#BAE6FD] bg-[#F0F9FF] text-[#0369A1] hover:bg-[#E0F2FE]',
  'border-[#FECDD3] bg-[#FFF1F2] text-[#BE123C] hover:bg-[#FFE4E6]',
  'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309] hover:bg-[#FEF3C7]',
  'border-[#A7F3D0] bg-[#ECFDF5] text-[#047857] hover:bg-[#D1FAE5]',
]

export function TutorPanel({
  selectedCountry,
  level,
  messages,
  pendingQuestion,
  contextLabel,
  variant,
  onClearPending,
  onUpdateMessages,
  onClose,
}: TutorPanelProps) {
  const [draft, setDraft] = useState('')
  const [streaming, setStreaming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const endRef = useRef<HTMLDivElement | null>(null)

  const prep = getCountryPrep(selectedCountry.id)
  const theme = getCountryTheme(selectedCountry.id)
  const quickQuestions = [
    `Qual é a principal diferença do espanhol ${prep.de} para o neutro?`,
    `Me explique a pronúncia típica ${prep.de} com exemplos.`,
    `Quais falsos cognatos ${prep.de} mais confundem brasileiros?`,
    `Corrija esta frase como um nativo ${prep.de}: "Yo estoy buscando un café bueno cerca de acá".`,
  ]

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages.length, streaming])

  const askQuestion = async (rawQuestion: string) => {
    const question = rawQuestion.trim()
    if (!question || streaming) return

    const userMsg: TutorMessage = {
      id: `tu-${Date.now()}`,
      role: 'user',
      text: question,
      countryId: selectedCountry.id,
      contextLabel,
    }

    const assistantId = `ta-${Date.now()}`
    const placeholder: TutorMessage = {
      id: assistantId,
      role: 'assistant',
      text: '',
      countryId: selectedCountry.id,
    }

    const priorHistory = messages.map((m) => ({ role: m.role, text: m.text }))
    const optimistic = [...messages, userMsg, placeholder]
    onUpdateMessages(optimistic)
    setDraft('')
    setError(null)
    setStreaming(true)

    try {
      const response = await fetch('/api/chat/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          countryName: selectedCountry.name,
          dialect: selectedCountry.dialect,
          level,
          contextLabel,
          history: priorHistory,
          message: question,
        }),
      })

      const contentType = response.headers.get('content-type') || ''
      if (!response.ok && !contentType.includes('text/event-stream')) {
        const { error: responseError } = await parseJsonResponse<Record<string, unknown>>(response)
        throw new Error(responseError || 'Não foi possível consultar o tutor agora.')
      }

      if (!response.body) {
        throw new Error('Resposta em streaming indisponível no navegador.')
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let accumulated = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })

        const chunks = buffer.split('\n\n')
        buffer = chunks.pop() ?? ''

        for (const chunk of chunks) {
          const line = chunk.split('\n').find((l) => l.startsWith('data:'))
          if (!line) continue
          const payloadStr = line.replace(/^data:\s*/, '')
          try {
            const payload = JSON.parse(payloadStr) as {
              delta?: string
              error?: string
              done?: boolean
            }
            if (payload.error) {
              throw new Error(payload.error)
            }
            if (payload.delta) {
              accumulated += payload.delta
              onUpdateMessages(
                optimistic.map((m) => (m.id === assistantId ? { ...m, text: accumulated } : m)),
              )
            }
          } catch (parseErr) {
            if (parseErr instanceof SyntaxError) continue
            throw parseErr
          }
        }
      }

      if (!accumulated.trim()) {
        throw new Error('O tutor não retornou texto. Tente reformular sua dúvida.')
      }
    } catch (err) {
      setError(userFacingError(err, 'Erro ao conectar com o tutor em tempo real.'))
      onUpdateMessages([...messages, userMsg])
    } finally {
      setStreaming(false)
    }
  }

  useEffect(() => {
    if (pendingQuestion && !streaming) {
      const q = pendingQuestion
      onClearPending?.()
      void askQuestion(q)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingQuestion])

  const inputId = variant === 'drawer' ? 'tutor-drawer-input' : 'tutor-page-input'

  const panelContent = (
    <div
      className={`flex flex-col bg-white ${
        variant === 'drawer'
          ? 'h-full'
          : 'rounded-[26px] border-2 border-[#F1E4D8] min-h-[580px] max-h-[760px] overflow-hidden shadow-[0_12px_32px_-16px_rgba(30,41,59,0.2)]'
      }`}
    >
      <div
        className={`flex items-center justify-between gap-3 border-b-2 border-[#F3E8DD] px-5 py-4 bg-gradient-to-r ${theme.heroGradient}`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-white shadow-xs ${theme.avatarBg}`}
          >
            <MessageSquareHeart className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-lg font-bold text-[#1E293B] truncate">
              Tutor em tempo real
            </h2>
            <p className="text-xs font-bold text-[#475569] truncate">
              {variant === 'drawer'
                ? `${selectedCountry.name} · ${level}`
                : `${selectedCountry.name} · ${selectedCountry.dialect} · ${level}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                onUpdateMessages([])
                setError(null)
              }}
              aria-label="Limpar conversa do tutor"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-white bg-white/90 text-[#475569] hover:text-[#BE123C]"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          {variant === 'drawer' && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar painel do tutor"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-white bg-white/90 text-[#475569] hover:bg-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5 bg-[#FFFDF9]/50">
        {messages.length === 0 ? (
          <div className="space-y-5 py-3">
            <div className="space-y-2">
              <p className="font-display text-2xl font-bold text-[#1E293B]">
                Pergunte qualquer dúvida sobre espanhol
              </p>
              <p className="text-sm font-medium leading-relaxed text-[#475569]">
                Explico gramática, gírias regionais, pronúncia e falsos cognatos comparando o
                espanhol {prep.de} com outros países — ou cole uma frase para eu corrigir na hora.
              </p>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-bold text-[#64748B]">Sugestões rápidas</p>
              <div className="grid gap-2.5">
                {quickQuestions.map((q, idx) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => askQuestion(q)}
                    className={`rounded-2xl border-2 px-4 py-3 text-left text-sm font-bold transition-all active:scale-[0.99] ${
                      SUGGESTION_TINTS[idx % SUGGESTION_TINTS.length]
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.role === 'user'
            return (
              <div key={msg.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[90%] rounded-2xl px-4 py-3 shadow-xs ${
                    isUser
                      ? `${theme.buttonBg} text-white text-[15px] font-semibold leading-relaxed rounded-br-md`
                      : `bg-white border-2 ${theme.softBorder} rounded-bl-md`
                  }`}
                >
                  {isUser ? (
                    <p>{msg.text}</p>
                  ) : msg.text ? (
                    <div className="space-y-2">
                      <RichText text={msg.text} />
                      <div className="pt-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            const quoted = msg.text.match(/"([^"]{3,120})"/)
                            speakSpanish(
                              quoted?.[1] ?? msg.text.slice(0, 120),
                              selectedCountry.speechLocale,
                            )
                          }}
                          aria-label="Ouvir exemplo em espanhol"
                          className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold ${theme.softBg} ${theme.textAccent}`}
                        >
                          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Ouvir exemplo</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-sm font-bold text-[#64748B]">
                      <Loader2
                        className={`h-4 w-4 animate-spin ${theme.textAccent}`}
                        aria-hidden="true"
                      />
                      <span>Preparando explicação...</span>
                    </div>
                  )}
                </div>
              </div>
            )
          })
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

      <form
        onSubmit={(e) => {
          e.preventDefault()
          askQuestion(draft)
        }}
        className="border-t-2 border-[#F3E8DD] bg-[#FFF9F2] p-4 flex items-center gap-2"
      >
        <label htmlFor={inputId} className="sr-only">
          Digite sua dúvida sobre espanhol
        </label>
        <input
          id={inputId}
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          disabled={streaming}
          placeholder="Pergunte sobre gramática, gírias ou peça correção..."
          className="flex-1 rounded-2xl border-2 border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-semibold text-[#1E293B] placeholder:text-[#94A3B8] focus-visible:border-[#0284C7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BAE6FD]"
        />
        <button
          type="submit"
          disabled={streaming || !draft.trim()}
          aria-label="Enviar dúvida"
          className={`inline-flex h-11 items-center gap-2 rounded-2xl px-4 text-sm font-bold text-white whitespace-nowrap transition-all hover:brightness-105 active:translate-y-[1px] disabled:opacity-50 ${theme.buttonBg} ${theme.buttonShadow}`}
        >
          {streaming ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="h-4 w-4" aria-hidden="true" />
          )}
          <span className="hidden sm:inline">Perguntar</span>
        </button>
      </form>
    </div>
  )

  if (variant === 'drawer') {
    return panelContent
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-16 pt-2">
      <div
        className={`rounded-[26px] border-2 bg-gradient-to-r p-6 ${theme.softBorder} ${theme.heroGradient}`}
      >
        <div className="flex items-center gap-2 text-xs font-bold text-[#475569]">
          <CountryFlag countryId={selectedCountry.id} size="sm" />
          <span>Explicações em tempo real</span>
          <span aria-hidden="true">·</span>
          <span className={theme.textAccent}>Adaptado {prep.para}</span>
        </div>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1E293B]">
          Chat de dúvidas com o Tutor
        </h1>
      </div>
      {panelContent}
    </div>
  )
}
