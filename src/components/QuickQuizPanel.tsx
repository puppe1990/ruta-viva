import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Clock,
  Flame,
  Headphones,
  Play,
  RotateCcw,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react'
import { getCountryPrep } from '../data/countries'
import type { CountryProfile, SavedPhrase } from '../types'
import {
  buildThemedQuizQuestions,
  isNewBestScore,
  scoreQuizRound,
  type QuizAnswerRecord,
  type QuizBestScore,
  type QuizChallengeMode,
  type QuizQuestion,
  type QuizSummary,
  type QuizTopic,
} from '../utils/quiz'
import { speakSpanish } from '../utils/speech'
import { getCountryTheme } from '../utils/themes'
import { CountryFlag } from './CountryFlag'

interface QuickQuizPanelProps {
  countries: CountryProfile[]
  selectedCountry: CountryProfile
  scope: 'country' | 'mixed'
  topic: QuizTopic
  challengeMode: QuizChallengeMode
  onChangeScope: (scope: 'country' | 'mixed') => void
  onChangeTopic: (topic: QuizTopic) => void
  onChangeChallengeMode: (mode: QuizChallengeMode) => void
  bestScore?: QuizBestScore
  bestMixedScore?: QuizBestScore
  savedPhrases: SavedPhrase[]
  onRecordResult: (
    summary: QuizSummary,
    durationSeconds: number,
    isRecord: boolean,
    scope: 'country' | 'mixed',
  ) => void
  onToggleSavePhrase: (phrase: Omit<SavedPhrase, 'mastered' | 'savedAt'>) => void
  onBackToDaily: () => void
}

const DURATIONS = [30, 45, 60] as const

const TOPICS: QuizTopic[] = [
  'Todas',
  'Flerte',
  'Gíria',
  'Cotidiano',
  'Transporte',
  'Comida',
  'Saudação',
]

const OPTION_LETTERS_BG = [
  'bg-[#E0F2FE] text-[#0369A1]',
  'bg-[#FFE4E6] text-[#BE123C]',
  'bg-[#FEF3C7] text-[#B45309]',
  'bg-[#D1FAE5] text-[#047857]',
]

type Phase = 'ready' | 'playing' | 'finished'

export function QuickQuizPanel({
  countries,
  selectedCountry,
  scope,
  topic,
  challengeMode,
  onChangeScope,
  onChangeTopic,
  onChangeChallengeMode,
  bestScore,
  bestMixedScore,
  savedPhrases,
  onRecordResult,
  onToggleSavePhrase,
  onBackToDaily,
}: QuickQuizPanelProps) {
  const [duration, setDuration] = useState<number>(45)
  const [phase, setPhase] = useState<Phase>('ready')
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<QuizAnswerRecord[]>([])
  const [combo, setCombo] = useState(0)
  const [timeLeft, setTimeLeft] = useState<number>(45)
  const [chosenOption, setChosenOption] = useState<string | null>(null)
  const [summary, setSummary] = useState<QuizSummary | null>(null)
  const [gotRecord, setGotRecord] = useState(false)

  const advanceTimerRef = useRef<number | null>(null)
  const finishedRef = useRef(false)
  const roundDurationRef = useRef<number>(45)
  const timeLeftRef = useRef<number>(45)

  const prep = getCountryPrep(selectedCountry.id)
  const theme = getCountryTheme(selectedCountry.id)
  const activeBestScore = scope === 'mixed' ? bestMixedScore : bestScore

  const clearAdvanceTimer = () => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current)
      advanceTimerRef.current = null
    }
  }

  useEffect(() => {
    clearAdvanceTimer()
    finishedRef.current = false
    setPhase('ready')
    setQuestions([])
    setAnswers([])
    setIndex(0)
    setCombo(0)
    setChosenOption(null)
    setSummary(null)
    setGotRecord(false)
    roundDurationRef.current = duration
    timeLeftRef.current = duration
    setTimeLeft(duration)
    return () => clearAdvanceTimer()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCountry.id, scope, topic, challengeMode])

  const finishRound = (
    finalAnswers: QuizAnswerRecord[],
    finalQuestionsLen: number,
    remainingSeconds: number,
  ) => {
    if (finishedRef.current) return
    finishedRef.current = true
    clearAdvanceTimer()
    const activeDuration = roundDurationRef.current
    const result = scoreQuizRound(finalAnswers, finalQuestionsLen, remainingSeconds, activeDuration)
    const record = isNewBestScore(activeBestScore, result)
    setSummary(result)
    setGotRecord(record)
    setPhase('finished')
    onRecordResult(result, activeDuration, record, scope)
  }

  useEffect(() => {
    if (phase !== 'playing') return
    const interval = window.setInterval(() => {
      setTimeLeft((prev) => {
        const next = prev <= 1 ? 0 : prev - 1
        timeLeftRef.current = next
        if (next === 0) {
          window.clearInterval(interval)
        }
        return next
      })
    }, 1000)
    return () => window.clearInterval(interval)
  }, [phase])

  useEffect(() => {
    if (phase === 'playing' && timeLeft === 0) {
      finishRound(answers, questions.length, 0)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, phase])

  const startQuiz = () => {
    clearAdvanceTimer()
    finishedRef.current = false
    roundDurationRef.current = duration
    timeLeftRef.current = duration
    const qs = buildThemedQuizQuestions(
      countries,
      topic,
      scope === 'mixed' ? null : selectedCountry,
      6,
      Date.now(),
      challengeMode,
    )
    setQuestions(qs)
    setIndex(0)
    setAnswers([])
    setCombo(0)
    setChosenOption(null)
    setSummary(null)
    setGotRecord(false)
    setTimeLeft(duration)
    setPhase('playing')
  }

  const currentQuestion = questions[index]
  const currentQuestionCountry =
    countries.find((c) => c.id === currentQuestion?.countryId) ?? selectedCountry

  // Auto-play audio when a listening question appears
  useEffect(() => {
    if (
      phase === 'playing' &&
      currentQuestion?.direction === 'audio-to-meaning' &&
      currentQuestion.audioText
    ) {
      speakSpanish(currentQuestion.audioText, currentQuestionCountry.speechLocale, 0.92)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, index, currentQuestion?.id])

  const handleSelectAnswer = (option: string) => {
    if (phase !== 'playing' || !currentQuestion || chosenOption !== null) return
    const isCorrect = option === currentQuestion.correctAnswer
    const record: QuizAnswerRecord = {
      question: currentQuestion,
      chosen: option,
      correct: isCorrect,
    }
    const nextAnswers = [...answers, record]
    setChosenOption(option)
    setAnswers(nextAnswers)
    setCombo((prev) => (isCorrect ? prev + 1 : 0))

    const nextIdx = index + 1

    advanceTimerRef.current = window.setTimeout(() => {
      if (nextIdx >= questions.length || finishedRef.current) {
        finishRound(nextAnswers, questions.length, timeLeftRef.current)
      } else {
        setIndex(nextIdx)
        setChosenOption(null)
      }
    }, 800)
  }

  useEffect(() => {
    if (phase !== 'playing' || !currentQuestion || chosenOption !== null) return
    const onKey = (e: KeyboardEvent) => {
      if (['1', '2', '3', '4'].includes(e.key)) {
        const opt = currentQuestion.options[Number(e.key) - 1]
        if (opt) handleSelectAnswer(opt)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, currentQuestion, chosenOption, index, answers, timeLeft])

  const activeDurationForBar = phase === 'playing' ? roundDurationRef.current : duration
  const timePct = Math.max(0, Math.min(100, Math.round((timeLeft / activeDurationForBar) * 100)))
  const urgent = timeLeft <= 10
  const critical = timeLeft <= 5

  const isSaved = (id: string) => savedPhrases.some((p) => p.id === id)

  if (phase === 'ready') {
    return (
      <section className="rounded-[28px] border-2 border-[#F1E4D8] bg-white p-6 sm:p-10 space-y-6 shadow-[0_12px_32px_-16px_rgba(30,41,59,0.18)]">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2 max-w-xl">
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold text-[#64748B]">
              {scope === 'mixed' ? (
                <div className="flex items-center -space-x-1.5" aria-hidden="true">
                  {countries.slice(0, 4).map((c) => (
                    <CountryFlag key={c.id} countryId={c.id} size="sm" />
                  ))}
                </div>
              ) : (
                <CountryFlag countryId={selectedCountry.id} size="md" />
              )}
              <span className={theme.textAccent}>
                {challengeMode === 'listening'
                  ? 'Quiz de audição'
                  : scope === 'mixed'
                    ? 'Desafio misto'
                    : 'Desafio cronometrado'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{topic === 'Todas' ? 'Todos os temas' : topic}</span>
            </div>
            <h2 className="font-display text-3xl font-bold text-[#1E293B]">
              {topic !== 'Todas'
                ? `Quiz de ${topic}${scope === 'mixed' ? ` · ${countries.length} países` : ` ${prep.de}`}`
                : scope === 'mixed'
                  ? `Quiz misto dos ${countries.length} países`
                  : `Quiz rápido de gírias ${prep.de}`}
            </h2>
            <p className="text-sm font-medium leading-relaxed text-[#475569]">
              {challengeMode === 'listening'
                ? 'Ouça a pronúncia em velocidade normal ou lenta e descubra o significado antes que o tempo acabe.'
                : scope === 'mixed'
                  ? 'Expressões dos destinos hispânicos misturadas na mesma rodada. Use o mouse ou as teclas 1 a 4.'
                  : `Teste sua memória com expressões locais e falsos cognatos de ${selectedCountry.featuredCity} antes que o tempo acabe.`}
            </p>
          </div>

          {activeBestScore && (
            <div className="shrink-0 rounded-2xl border-2 border-[#FDE68A] bg-[#FFFBEB] p-4 min-w-[170px] text-center">
              <div className="mx-auto mb-1 inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#FDE68A] text-[#B45309]">
                <Trophy className="h-4 w-4" aria-hidden="true" />
              </div>
              <p className="text-xs font-bold text-[#92400E]">
                {scope === 'mixed' ? 'Recorde misto' : 'Seu recorde'}
              </p>
              <p className="font-display text-2xl font-bold text-[#1E293B] tabular-nums">
                {activeBestScore.points} pts
              </p>
              <p className="text-xs font-semibold text-[#B45309] tabular-nums">
                {activeBestScore.accuracy}% de acerto
              </p>
            </div>
          )}
        </div>

        {/* Selectors: Scope, Format (Clássico / Audição), Duration */}
        <div className="space-y-4 border-y border-[#F3E8DD] py-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-bold text-[#334155]">Países:</span>
              <div
                role="group"
                aria-label="Selecionar escopo do quiz"
                className="inline-flex flex-wrap items-center gap-1 rounded-2xl bg-[#FFF9F2] p-1 border border-[#F1E4D8]"
              >
                <button
                  type="button"
                  onClick={() => onChangeScope('country')}
                  aria-pressed={scope === 'country'}
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold whitespace-nowrap transition-colors ${
                    scope === 'country'
                      ? `${theme.buttonBg} text-white`
                      : 'text-[#475569] hover:text-[#1E293B]'
                  }`}
                >
                  Só {selectedCountry.name}
                </button>
                <button
                  type="button"
                  onClick={() => onChangeScope('mixed')}
                  aria-pressed={scope === 'mixed'}
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold whitespace-nowrap transition-colors ${
                    scope === 'mixed'
                      ? 'bg-[#1E293B] text-white'
                      : 'text-[#475569] hover:text-[#1E293B]'
                  }`}
                >
                  {countries.length} países (misto)
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-bold text-[#334155]">Formato:</span>
              <div
                role="group"
                aria-label="Selecionar formato do desafio"
                className="inline-flex flex-wrap items-center gap-1 rounded-2xl bg-[#FFF9F2] p-1 border border-[#F1E4D8]"
              >
                <button
                  type="button"
                  onClick={() => onChangeChallengeMode('classic')}
                  aria-pressed={challengeMode === 'classic'}
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold whitespace-nowrap transition-colors ${
                    challengeMode === 'classic'
                      ? `${theme.buttonBg} text-white`
                      : 'text-[#475569] hover:text-[#1E293B]'
                  }`}
                >
                  Texto
                </button>
                <button
                  type="button"
                  onClick={() => onChangeChallengeMode('listening')}
                  aria-pressed={challengeMode === 'listening'}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold whitespace-nowrap transition-colors ${
                    challengeMode === 'listening'
                      ? 'bg-[#7E22CE] text-white'
                      : 'text-[#475569] hover:text-[#1E293B]'
                  }`}
                >
                  <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ouvir e adivinhar</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Clock className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
              <div
                role="group"
                aria-label="Selecionar duração do quiz"
                className="inline-flex items-center gap-1 rounded-2xl bg-[#FFF9F2] p-1 border border-[#F1E4D8]"
              >
                {DURATIONS.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setDuration(sec)}
                    aria-pressed={duration === sec}
                    className={`rounded-xl px-3 py-2 text-xs font-bold tabular-nums transition-colors ${
                      duration === sec
                        ? `${theme.buttonBg} text-white`
                        : 'text-[#475569] hover:text-[#1E293B]'
                    }`}
                  >
                    {sec}s
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[#334155] mr-1">Tema:</span>
            <div
              role="group"
              aria-label="Selecionar tema do quiz"
              className="flex flex-wrap items-center gap-1.5 rounded-2xl bg-[#FFF9F2] p-1 border border-[#F1E4D8]"
            >
              {TOPICS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => onChangeTopic(item)}
                  aria-pressed={topic === item}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                    topic === item
                      ? item === 'Flerte'
                        ? 'bg-[#E11D48] text-white'
                        : `${theme.buttonBg} text-white`
                      : 'text-[#475569] hover:text-[#1E293B]'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={startQuiz}
            className={`inline-flex items-center gap-2 rounded-2xl px-7 py-3.5 text-sm font-bold text-white transition-all hover:brightness-105 active:translate-y-[2px] ${theme.buttonBg} ${theme.buttonShadow}`}
          >
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            <span>Começar quiz</span>
          </button>

          <button
            type="button"
            onClick={onBackToDaily}
            className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#E2E8F0] bg-white px-5 py-3 text-sm font-bold text-[#334155] hover:bg-[#FFF9F2]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Voltar à prática</span>
          </button>
        </div>
      </section>
    )
  }

  if (phase === 'finished' && summary) {
    return (
      <section className="rounded-[28px] border-2 border-[#F1E4D8] bg-white p-6 sm:p-8 space-y-7 shadow-[0_12px_32px_-16px_rgba(30,41,59,0.2)]">
        <div
          className={`rounded-[24px] border-2 bg-gradient-to-br p-6 text-center space-y-3 ${theme.softBorder} ${theme.heroGradient}`}
        >
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-3xl bg-white text-[#D97706] shadow-xs">
            <Trophy className="h-7 w-7" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-bold text-[#475569]">
              {gotRecord ? 'Novo recorde pessoal!' : `Resultado ${prep.em}`}
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold text-[#1E293B]">{summary.label}</h2>
          </div>

          <div className="mx-auto grid max-w-2xl grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="rounded-2xl bg-white/90 p-3.5 shadow-xs">
              <p className="text-xs font-bold text-[#64748B]">Pontuação</p>
              <p
                className={`mt-0.5 font-display text-2xl font-bold tabular-nums ${theme.textAccent}`}
              >
                {summary.points}
              </p>
            </div>
            <div className="rounded-2xl bg-white/90 p-3.5 shadow-xs">
              <p className="text-xs font-bold text-[#64748B]">Acertos</p>
              <p className="mt-0.5 font-display text-2xl font-bold text-[#047857] tabular-nums">
                {summary.correctCount}/{summary.total}
              </p>
            </div>
            <div className="rounded-2xl bg-white/90 p-3.5 shadow-xs">
              <p className="text-xs font-bold text-[#64748B]">Tempo usado</p>
              <p className="mt-0.5 font-display text-2xl font-bold text-[#1E293B] tabular-nums">
                {summary.timeUsedSeconds}s
              </p>
            </div>
            <div className="rounded-2xl bg-white/90 p-3.5 shadow-xs">
              <p className="text-xs font-bold text-[#64748B]">XP ganho</p>
              <p className="mt-0.5 font-display text-2xl font-bold text-[#D97706] tabular-nums">
                +{summary.xpEarned}
              </p>
            </div>
          </div>
        </div>

        {/* Review list */}
        <div className="space-y-3">
          <h3 className="font-display text-xl font-bold text-[#1E293B]">Revisão das expressões</h3>
          <div className="grid gap-3">
            {answers.length === 0 ? (
              <p className="rounded-2xl bg-[#FFF9F2] p-4 text-sm font-medium text-[#475569]">
                O tempo acabou antes da primeira resposta — tente novamente com 45s ou 60s!
              </p>
            ) : (
              answers.map((ans) => {
                const ansCountry =
                  countries.find((c) => c.id === ans.question.countryId) ?? selectedCountry
                const phraseId = `quiz-save-${ansCountry.id}-${ans.question.term.toLowerCase().replace(/\s+/g, '-')}`
                const saved = isSaved(phraseId)
                return (
                  <div
                    key={ans.question.id}
                    className={`flex flex-col gap-3 rounded-2xl border-2 p-4 sm:flex-row sm:items-center sm:justify-between ${
                      ans.correct
                        ? 'border-[#A7F3D0] bg-[#ECFDF5]/70'
                        : 'border-[#FECDD3] bg-[#FFF1F2]/75'
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-[#1E293B]">
                        {ans.correct ? (
                          <CheckCircle2
                            className="h-4 w-4 text-[#047857] shrink-0"
                            aria-hidden="true"
                          />
                        ) : (
                          <XCircle className="h-4 w-4 text-[#BE123C] shrink-0" aria-hidden="true" />
                        )}
                        <CountryFlag countryId={ansCountry.id} size="sm" />
                        <span>{ans.question.term}</span>
                        <span aria-hidden="true" className="text-[#94A3B8]">
                          ·
                        </span>
                        <span className="font-semibold text-[#475569]">
                          {ans.question.meaningPt}
                        </span>
                      </div>
                      {!ans.correct && (
                        <p className="text-xs font-semibold text-[#9F1239]">
                          Sua escolha: {ans.chosen}
                        </p>
                      )}
                      <p className="text-xs font-medium text-[#475569]">
                        “{ans.question.exampleEs}”
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => speakSpanish(ans.question.term, ansCountry.speechLocale)}
                        aria-label={`Ouvir ${ans.question.term}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#475569] shadow-xs hover:text-[#0284C7]"
                      >
                        <Volume2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onToggleSavePhrase({
                            id: phraseId,
                            countryId: ansCountry.id,
                            term: ans.question.term,
                            meaningPt: ans.question.meaningPt,
                            exampleEs: ans.question.exampleEs,
                            source:
                              challengeMode === 'listening'
                                ? 'Quiz de audição'
                                : topic !== 'Todas'
                                  ? `Quiz ${topic}`
                                  : scope === 'mixed'
                                    ? 'Quiz misto'
                                    : 'Quiz rápido',
                          })
                        }
                        aria-pressed={saved}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold shadow-xs ${
                          saved
                            ? `${theme.buttonBg} text-white`
                            : 'bg-white text-[#334155] hover:bg-[#FFF9F2]'
                        }`}
                      >
                        {saved ? (
                          <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>{saved ? 'Salvo' : 'Salvar'}</span>
                      </button>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={startQuiz}
            className={`inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold text-white transition-all hover:brightness-105 active:translate-y-[2px] ${theme.buttonBg} ${theme.buttonShadow}`}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Jogar novamente</span>
          </button>
          <button
            type="button"
            onClick={() => setPhase('ready')}
            className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#E2E8F0] bg-white px-5 py-3 text-sm font-bold text-[#334155] hover:bg-[#FFF9F2]"
          >
            <span>Trocar tema ou formato</span>
          </button>
          <button
            type="button"
            onClick={onBackToDaily}
            className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#E2E8F0] bg-white px-5 py-3 text-sm font-bold text-[#334155] hover:bg-[#FFF9F2]"
          >
            <span>Ir para exercícios diários</span>
          </button>
        </div>
      </section>
    )
  }

  return (
    <section
      data-testid="quiz-active"
      className="rounded-[28px] border-2 border-[#F1E4D8] bg-white p-6 sm:p-8 space-y-6 shadow-[0_12px_32px_-16px_rgba(30,41,59,0.2)]"
    >
      {/* Timer & Live Stats */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-bold text-[#475569] tabular-nums">
            <span className={theme.textAccent}>
              Pergunta {index + 1}/{questions.length}
            </span>
            <span aria-hidden="true">·</span>
            <span>Acertos: {answers.filter((a) => a.correct).length}</span>
            {combo >= 2 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-[#D97706]">
                  <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sequência x{combo}</span>
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <span
              data-testid="quiz-timer"
              className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 sm:px-3 py-1.5 font-mono text-sm font-bold tabular-nums ${
                critical
                  ? 'bg-[#FFE4E6] text-[#BE123C]'
                  : urgent
                    ? 'bg-[#FEF3C7] text-[#B45309]'
                    : `${theme.softBg} ${theme.textAccent}`
              }`}
            >
              <Clock className="h-4 w-4" aria-hidden="true" />
              <span>{timeLeft}s</span>
            </span>

            <button
              type="button"
              onClick={() => {
                clearAdvanceTimer()
                setPhase('ready')
              }}
              className="text-xs font-bold text-[#64748B] hover:text-[#1E293B]"
            >
              Encerrar
            </button>
          </div>
        </div>

        <div
          className="h-3 w-full overflow-hidden rounded-full bg-[#F1F5F9]"
          role="progressbar"
          aria-valuenow={timePct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Tempo restante do quiz"
        >
          <div
            className={`h-full rounded-full transition-[width] duration-700 ${
              critical ? 'bg-[#E11D48]' : urgent ? 'bg-[#F59E0B]' : theme.barBg
            }`}
            style={{ width: `${timePct}%` }}
          />
        </div>
      </div>

      {/* Question */}
      {currentQuestion && (
        <div className="space-y-6 pt-1">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#64748B]">
                {(scope === 'mixed' || topic !== 'Todas') && (
                  <>
                    <CountryFlag countryId={currentQuestionCountry.id} size="sm" />
                    <span className={getCountryTheme(currentQuestionCountry.id).textAccent}>
                      {currentQuestionCountry.name}
                    </span>
                    <span aria-hidden="true">·</span>
                  </>
                )}
                <span>{currentQuestion.context}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {currentQuestion.direction === 'audio-to-meaning'
                    ? 'Compreensão auditiva'
                    : currentQuestion.direction === 'term-to-meaning'
                      ? 'Qual é o significado?'
                      : 'Qual é a expressão?'}
                </span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold leading-snug text-[#1E293B]">
                {currentQuestion.prompt}
              </h2>
            </div>

            {currentQuestion.direction === 'term-to-meaning' && (
              <button
                type="button"
                onClick={() =>
                  speakSpanish(currentQuestion.term, currentQuestionCountry.speechLocale)
                }
                aria-label={`Ouvir pronúncia de ${currentQuestion.term}`}
                className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${theme.softBg} ${theme.textAccent} hover:brightness-95`}
              >
                <Volume2 className="h-5 w-5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Dedicated Listening Player */}
          {currentQuestion.direction === 'audio-to-meaning' && (
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-[#E9D5FF] bg-[#FAF5FF] p-4">
              <button
                type="button"
                onClick={() =>
                  speakSpanish(
                    currentQuestion.audioText ?? currentQuestion.term,
                    currentQuestionCountry.speechLocale,
                    0.94,
                  )
                }
                className="inline-flex items-center gap-2 rounded-2xl bg-[#7E22CE] px-5 py-2.5 text-sm font-bold text-white shadow-[0_3px_0_0_#581C87] hover:brightness-105 active:translate-y-[1px]"
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                <span>Ouvir normal</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  speakSpanish(
                    currentQuestion.audioText ?? currentQuestion.term,
                    currentQuestionCountry.speechLocale,
                    0.72,
                  )
                }
                className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#D8B4FE] bg-white px-4 py-2.5 text-sm font-bold text-[#6B21A8] hover:bg-[#F3E8FF]"
              >
                <Headphones className="h-4 w-4" aria-hidden="true" />
                <span>Ouvir devagar (0.7x)</span>
              </button>
              {chosenOption !== null && (
                <span className="ml-auto font-display text-base font-bold text-[#1E293B]">
                  “{currentQuestion.term}”
                </span>
              )}
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            {currentQuestion.options.map((option, idx) => {
              const isChosen = chosenOption === option
              const isRight = option === currentQuestion.correctAnswer
              let style =
                'border-[#F1E4D8] bg-[#FFFDF9] hover:border-[#CBD5E1] hover:bg-[#FFF9F2] text-[#1E293B]'

              if (chosenOption !== null) {
                if (isRight) {
                  style = 'border-[#10B981] bg-[#ECFDF5] text-[#065F46] ring-2 ring-[#A7F3D0]'
                } else if (isChosen && !isRight) {
                  style = 'border-[#F43F5E] bg-[#FFF1F2] text-[#9F1239] ring-2 ring-[#FECDD3]'
                } else {
                  style = 'border-[#F1E4D8] bg-[#F8FAFC] text-[#94A3B8]'
                }
              }

              return (
                <button
                  key={option}
                  type="button"
                  disabled={chosenOption !== null}
                  onClick={() => handleSelectAnswer(option)}
                  className={`flex min-h-[60px] items-center gap-3.5 rounded-2xl border-2 px-4 py-3 text-left text-sm font-bold transition-all active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] ${style}`}
                >
                  <span
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-display text-xs font-bold tabular-nums ${
                      OPTION_LETTERS_BG[idx % OPTION_LETTERS_BG.length]
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span>{option}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}
    </section>
  )
}
