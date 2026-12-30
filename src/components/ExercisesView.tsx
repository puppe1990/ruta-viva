import { useEffect, useState } from 'react'
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Loader2,
  MessageSquareText,
  Plus,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react'
import { getCountryPrep } from '../data/countries'
import type { CountryId, CountryProfile, ExerciseItem, SavedPhrase, StudyLevel } from '../types'
import { gradeExerciseAnswer, type GradeResult } from '../utils/learning'
import type { QuizBestScore, QuizChallengeMode, QuizSummary, QuizTopic } from '../utils/quiz'
import { parseJsonResponse, userFacingError } from '../utils/httpJson'
import { speakSpanish } from '../utils/speech'
import { getCountryTheme } from '../utils/themes'
import { CountryFlag } from './CountryFlag'
import { QuickQuizPanel } from './QuickQuizPanel'

interface ExercisesViewProps {
  countries: CountryProfile[]
  selectedCountry: CountryProfile
  level: StudyLevel
  exercises: ExerciseItem[]
  completedIds: string[]
  savedPhrases: SavedPhrase[]
  mode: 'daily' | 'quiz'
  quizScope: 'country' | 'mixed'
  quizTopic: QuizTopic
  quizChallengeMode: QuizChallengeMode
  bestQuizScore?: QuizBestScore
  bestMixedQuizScore?: QuizBestScore
  onChangeMode: (mode: 'daily' | 'quiz') => void
  onChangeQuizScope: (scope: 'country' | 'mixed') => void
  onChangeQuizTopic: (topic: QuizTopic) => void
  onChangeQuizChallengeMode: (mode: QuizChallengeMode) => void
  onSelectCountry: (id: CountryId) => void
  onCompleteExercise: (exerciseId: string, xp: number) => void
  onRecordQuizResult: (
    summary: QuizSummary,
    durationSeconds: number,
    isRecord: boolean,
    scope: 'country' | 'mixed',
  ) => void
  onAddGeneratedExercises: (items: ExerciseItem[]) => void
  onToggleSavePhrase: (phrase: Omit<SavedPhrase, 'mastered' | 'savedAt'>) => void
  onAskTutorAbout: (question: string) => void
}

const ACCENTS = ['á', 'é', 'í', 'ó', 'ú', 'ñ', '¿', '¡']

const OPTION_LETTERS_BG = [
  'bg-[#E0F2FE] text-[#0369A1]',
  'bg-[#FFE4E6] text-[#BE123C]',
  'bg-[#FEF3C7] text-[#B45309]',
  'bg-[#D1FAE5] text-[#047857]',
]

export function ExercisesView({
  countries,
  selectedCountry,
  level,
  exercises,
  completedIds,
  savedPhrases,
  mode,
  quizScope,
  quizTopic,
  quizChallengeMode,
  bestQuizScore,
  bestMixedQuizScore,
  onChangeMode,
  onChangeQuizScope,
  onChangeQuizTopic,
  onChangeQuizChallengeMode,
  onSelectCountry,
  onCompleteExercise,
  onRecordQuizResult,
  onAddGeneratedExercises,
  onToggleSavePhrase,
  onAskTutorAbout,
}: ExercisesViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedOption, setSelectedOption] = useState('')
  const [typedAnswer, setTypedAnswer] = useState('')
  const [result, setResult] = useState<GradeResult | null>(null)
  const [sessionDone, setSessionDone] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [genError, setGenError] = useState<string | null>(null)
  const [validationMsg, setValidationMsg] = useState<string | null>(null)

  useEffect(() => {
    setCurrentIndex(0)
    setSelectedOption('')
    setTypedAnswer('')
    setResult(null)
    setSessionDone(false)
    setGenError(null)
    setValidationMsg(null)
  }, [selectedCountry.id])

  const prep = getCountryPrep(selectedCountry.id)
  const theme = getCountryTheme(selectedCountry.id)
  const safeIndex = Math.min(currentIndex, Math.max(0, exercises.length - 1))
  const current = exercises[safeIndex]
  const doneCount = exercises.filter((ex) => completedIds.includes(ex.id)).length
  const progressPct = exercises.length > 0 ? Math.round((doneCount / exercises.length) * 100) : 0

  const isTermSaved = (termId: string) => savedPhrases.some((p) => p.id === termId)

  const handleCheck = (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!current || result) return
    const answer = current.kind === 'type' ? typedAnswer : selectedOption
    if (!answer.trim()) {
      setValidationMsg(
        current.kind === 'type'
          ? 'Digite sua resposta em espanhol antes de conferir.'
          : 'Selecione uma alternativa antes de conferir.',
      )
      return
    }
    setValidationMsg(null)
    const graded = gradeExerciseAnswer(current, answer)
    setResult(graded)
    if (graded.correct) {
      onCompleteExercise(current.id, current.xp)
    }
  }

  const handleNext = () => {
    if (safeIndex + 1 < exercises.length) {
      setCurrentIndex(safeIndex + 1)
      setSelectedOption('')
      setTypedAnswer('')
      setResult(null)
      setValidationMsg(null)
    } else {
      setSessionDone(true)
    }
  }

  const handleRestart = () => {
    setCurrentIndex(0)
    setSelectedOption('')
    setTypedAnswer('')
    setResult(null)
    setSessionDone(false)
    setValidationMsg(null)
  }

  const handleGenerateMore = async () => {
    setGenerating(true)
    setGenError(null)
    try {
      const response = await fetch('/api/exercises/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          countryId: selectedCountry.id,
          countryName: selectedCountry.name,
          dialect: selectedCountry.dialect,
          city: selectedCountry.featuredCity,
          level,
          slangHints: selectedCountry.expressions.map((exp) => exp.term),
        }),
      })
      const { data, error: responseError } = await parseJsonResponse<{
        exercises?: ExerciseItem[]
      }>(response)
      if (responseError || !data || !data.exercises?.length) {
        throw new Error(responseError || 'Não foi possível gerar novos exercícios agora.')
      }
      onAddGeneratedExercises(data.exercises)
      setCurrentIndex(exercises.length)
      setSelectedOption('')
      setTypedAnswer('')
      setResult(null)
      setSessionDone(false)
    } catch (err) {
      setGenError(userFacingError(err, 'Erro ao gerar novos exercícios com IA.'))
    } finally {
      setGenerating(false)
    }
  }

  const insertAccent = (char: string) => {
    setTypedAnswer((prev) => prev + char)
    setValidationMsg(null)
  }

  const kindLabel = (kind: ExerciseItem['kind']) => {
    if (kind === 'false-friend') return 'Falso cognato'
    if (kind === 'type') return 'Escrita ativa'
    return 'Uso regional'
  }

  return (
    <div className="mx-auto max-w-4xl space-y-7 pb-16 pt-2">
      {/* Header + Country Switcher */}
      <div
        className={`flex flex-col gap-4 rounded-[26px] border-2 bg-gradient-to-r p-6 sm:flex-row sm:items-center sm:justify-between ${theme.softBorder} ${theme.heroGradient}`}
      >
        <div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-bold text-[#475569]">
            {mode === 'quiz' && quizScope === 'mixed' ? (
              <div className="flex items-center -space-x-1.5" aria-hidden="true">
                {countries.slice(0, 4).map((c) => (
                  <CountryFlag key={c.id} countryId={c.id} size="sm" />
                ))}
              </div>
            ) : (
              <CountryFlag countryId={selectedCountry.id} size="sm" />
            )}
            <span>
              {mode === 'quiz'
                ? quizScope === 'mixed'
                  ? 'Desafio misto'
                  : 'Quiz rápido'
                : 'Prática diária'}
            </span>
            <span aria-hidden="true">·</span>
            <span className={theme.textAccent}>
              {mode === 'quiz' && quizScope === 'mixed'
                ? `${countries.length} países hispânicos`
                : selectedCountry.dialect}
            </span>
            <span aria-hidden="true">·</span>
            <span>{level}</span>
          </div>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1E293B]">
            {mode === 'quiz' && quizScope === 'mixed' ? (
              <>
                Quiz misto <span className={theme.textAccent}>dos {countries.length} países</span>
              </>
            ) : (
              <>
                {mode === 'quiz' ? 'Quiz rápido' : 'Exercícios'}{' '}
                <span className={theme.textAccent}>{prep.de}</span>
              </>
            )}
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <label htmlFor="exercise-country-select" className="text-xs font-bold text-[#475569]">
            País:
          </label>
          <select
            id="exercise-country-select"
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

      {/* Mode Switcher */}
      <div
        role="tablist"
        aria-label="Modo de prática"
        className="inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-2xl border border-[#F1E4D8] bg-white p-1.5 shadow-xs"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'daily'}
          onClick={() => onChangeMode('daily')}
          className={`rounded-xl px-3.5 sm:px-4 py-2 text-sm font-bold whitespace-nowrap transition-colors ${
            mode === 'daily'
              ? `${theme.buttonBg} text-white`
              : 'text-[#475569] hover:bg-[#FFF3E6] hover:text-[#1E293B]'
          }`}
        >
          Prática diária
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'quiz'}
          onClick={() => onChangeMode('quiz')}
          className={`rounded-xl px-3.5 sm:px-4 py-2 text-sm font-bold whitespace-nowrap transition-colors ${
            mode === 'quiz'
              ? `${theme.buttonBg} text-white`
              : 'text-[#475569] hover:bg-[#FFF3E6] hover:text-[#1E293B]'
          }`}
        >
          Quiz rápido cronometrado
        </button>
      </div>

      {mode === 'quiz' ? (
        <QuickQuizPanel
          countries={countries}
          selectedCountry={selectedCountry}
          scope={quizScope}
          topic={quizTopic}
          challengeMode={quizChallengeMode}
          onChangeScope={onChangeQuizScope}
          onChangeTopic={onChangeQuizTopic}
          onChangeChallengeMode={onChangeQuizChallengeMode}
          bestScore={bestQuizScore}
          bestMixedScore={bestMixedQuizScore}
          savedPhrases={savedPhrases}
          onRecordResult={onRecordQuizResult}
          onToggleSavePhrase={onToggleSavePhrase}
          onBackToDaily={() => onChangeMode('daily')}
        />
      ) : (
        <>
          {/* Progress Bar */}
          <div className="rounded-2xl border-2 border-[#F1E4D8] bg-white p-4 space-y-2 shadow-xs">
            <div className="flex items-center justify-between text-sm">
              <span className="font-bold text-[#1E293B]">Progresso de hoje {prep.em}</span>
              <span className={`font-mono text-xs font-medium tabular-nums ${theme.textAccent}`}>
                {doneCount}/{exercises.length} concluídos ({progressPct}%)
              </span>
            </div>
            <div
              className="h-3.5 w-full overflow-hidden rounded-full bg-[#F1F5F9]"
              role="progressbar"
              aria-valuenow={progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Progresso diário de exercícios"
            >
              <div
                className={`h-full rounded-full transition-[width] duration-300 ${theme.barBg}`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Question Card or Session Summary */}
          {sessionDone ? (
            <section className="rounded-[28px] border-2 border-[#A7F3D0] bg-gradient-to-br from-[#ECFDF5] via-white to-[#FEF3C7]/60 p-8 text-center space-y-5 shadow-[0_10px_28px_-14px_rgba(4,120,87,0.22)]">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-[#A7F3D0] text-[#047857]">
                <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-3xl font-bold text-[#1E293B]">
                  Rodada concluída {prep.em}!
                </h2>
                <p className="mt-2 text-sm font-semibold text-[#475569] tabular-nums">
                  Você concluiu {doneCount} de {exercises.length} exercícios deste destino hoje.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#E2E8F0] bg-white px-5 py-2.5 text-sm font-bold text-[#1E293B] shadow-[0_3px_0_0_#E2E8F0] hover:bg-[#FFF9F2] active:translate-y-[1px]"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Refazer rodada</span>
                </button>
                <button
                  type="button"
                  onClick={handleGenerateMore}
                  disabled={generating}
                  className={`inline-flex items-center gap-2 rounded-2xl px-6 py-2.5 text-sm font-bold text-white disabled:opacity-60 ${theme.buttonBg} ${theme.buttonShadow}`}
                >
                  {generating ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{generating ? 'Gerando...' : 'Gerar +3 com IA'}</span>
                </button>
              </div>
              {genError && (
                <p role="alert" className="text-sm font-semibold text-[#BE123C]">
                  {genError}
                </p>
              )}
            </section>
          ) : current ? (
            <section className="rounded-[28px] border-2 border-[#F1E4D8] bg-white p-6 sm:p-8 space-y-6 shadow-[0_12px_32px_-16px_rgba(30,41,59,0.18)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F3E8DD] pb-4">
                <p className="text-xs font-bold text-[#64748B] tabular-nums">
                  <span>
                    Questão {safeIndex + 1} de {exercises.length}
                  </span>
                  <span aria-hidden="true" className="mx-2">
                    ·
                  </span>
                  <span className={theme.textAccent}>{kindLabel(current.kind)}</span>
                  <span aria-hidden="true" className="mx-2">
                    ·
                  </span>
                  <span>{current.context}</span>
                  <span aria-hidden="true" className="mx-2">
                    ·
                  </span>
                  <span className="text-[#D97706]">+{current.xp} XP</span>
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => speakSpanish(current.focusTerm, selectedCountry.speechLocale)}
                    aria-label={`Ouvir pronúncia de ${current.focusTerm}`}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${theme.softBg} ${theme.textAccent} hover:brightness-95`}
                  >
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Ouvir</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onToggleSavePhrase({
                        id: `ex-${current.id}`,
                        countryId: selectedCountry.id,
                        term: current.focusTerm,
                        meaningPt: current.explanationPt.slice(0, 110),
                        exampleEs: current.prompt,
                        source: 'Exercício',
                      })
                    }
                    aria-pressed={isTermSaved(`ex-${current.id}`)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#F1E4D8] bg-[#FFF9F2] px-3 py-1.5 text-xs font-bold text-[#334155] hover:bg-[#FFF3E6]"
                  >
                    <Bookmark className={`h-3.5 w-3.5 ${theme.textAccent}`} aria-hidden="true" />
                    <span>{isTermSaved(`ex-${current.id}`) ? 'Salvo' : 'Salvar'}</span>
                  </button>
                </div>
              </div>

              <h2 className="font-display text-2xl sm:text-[26px] font-bold leading-snug text-[#1E293B]">
                {current.prompt}
              </h2>

              <form onSubmit={handleCheck} className="space-y-5">
                {current.kind === 'type' ? (
                  <div className="space-y-3">
                    <label
                      htmlFor="typed-spanish-answer"
                      className="block text-sm font-bold text-[#334155]"
                    >
                      Sua resposta em espanhol
                    </label>
                    <input
                      id="typed-spanish-answer"
                      type="text"
                      value={typedAnswer}
                      disabled={Boolean(result)}
                      onChange={(e) => {
                        setTypedAnswer(e.target.value)
                        setValidationMsg(null)
                      }}
                      placeholder="Digite aqui..."
                      className="w-full rounded-2xl border-2 border-[#E2E8F0] bg-[#FFFDF9] px-4 py-3.5 text-base font-semibold text-[#1E293B] placeholder:text-[#94A3B8] focus-visible:border-[#0284C7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BAE6FD] disabled:bg-[#F8FAFC]"
                    />
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-bold text-[#64748B] mr-1">Acentos:</span>
                      {ACCENTS.map((char) => (
                        <button
                          key={char}
                          type="button"
                          disabled={Boolean(result)}
                          onClick={() => insertAccent(char)}
                          aria-label={`Inserir caractere ${char}`}
                          className="h-9 min-w-[38px] rounded-xl border-2 border-[#F1E4D8] bg-[#FFF9F2] px-2 font-mono text-sm font-medium text-[#1E293B] hover:border-[#0284C7] hover:bg-[#E0F2FE] disabled:opacity-50"
                        >
                          {char}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div
                    role="radiogroup"
                    aria-label="Alternativas de resposta"
                    className="grid gap-3 sm:grid-cols-2"
                  >
                    {current.options?.map((option, idx) => {
                      const chosen = selectedOption === option
                      const isCorrectOpt = option === current.correctAnswer
                      let style =
                        'border-[#F1E4D8] bg-[#FFFDF9] hover:border-[#CBD5E1] hover:bg-[#FFF9F2] text-[#1E293B]'
                      if (!result && chosen) {
                        style = `${theme.ringActive} ${theme.softBg}/60 text-[#1E293B]`
                      } else if (result && isCorrectOpt) {
                        style = 'border-[#10B981] bg-[#ECFDF5] text-[#065F46] ring-2 ring-[#A7F3D0]'
                      } else if (result && chosen && !isCorrectOpt) {
                        style = 'border-[#F43F5E] bg-[#FFF1F2] text-[#9F1239] ring-2 ring-[#FECDD3]'
                      }

                      return (
                        <button
                          key={option}
                          type="button"
                          role="radio"
                          aria-checked={chosen}
                          disabled={Boolean(result)}
                          onClick={() => {
                            setSelectedOption(option)
                            setValidationMsg(null)
                          }}
                          className={`flex min-h-[58px] items-center gap-3.5 rounded-2xl border-2 px-4 py-3 text-left text-sm font-bold transition-all active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] ${style}`}
                        >
                          <span
                            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-display text-xs font-bold tabular-nums ${
                              OPTION_LETTERS_BG[idx % OPTION_LETTERS_BG.length]
                            }`}
                          >
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span>{option}</span>
                        </button>
                      )
                    })}
                  </div>
                )}

                {validationMsg && (
                  <p role="alert" className="text-sm font-bold text-[#BE123C]">
                    {validationMsg}
                  </p>
                )}

                {result && (
                  <div
                    role="status"
                    className={`rounded-2xl border-2 p-4 space-y-2 ${
                      result.correct
                        ? 'border-[#6EE7B7] bg-[#ECFDF5] text-[#065F46]'
                        : 'border-[#FDA4AF] bg-[#FFF1F2] text-[#9F1239]'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-sm font-bold">
                      {result.correct ? (
                        <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                      ) : (
                        <XCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                      )}
                      <span>{result.feedback}</span>
                    </div>
                    <p className="text-sm font-medium leading-relaxed opacity-95">
                      {current.explanationPt}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        onAskTutorAbout(
                          `No exercício sobre "${current.focusTerm}" ${prep.em} ("${current.prompt}"), pode me explicar a diferença e dar mais 2 exemplos?`,
                        )
                      }
                      className="inline-flex items-center gap-1.5 pt-1 text-xs font-bold underline hover:opacity-80"
                    >
                      <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Tirar dúvida sobre esta questão com o tutor</span>
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F3E8DD] pt-5">
                  <button
                    type="button"
                    onClick={handleGenerateMore}
                    disabled={generating}
                    className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold transition-colors hover:bg-[#FFF3E6] disabled:opacity-60 ${theme.textAccent}`}
                  >
                    {generating ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>{generating ? 'Criando novos...' : 'Gerar +3 exercícios inéditos'}</span>
                  </button>

                  {!result ? (
                    <button
                      type="submit"
                      className={`inline-flex items-center gap-2 rounded-2xl px-6 py-2.5 text-sm font-bold text-white transition-all hover:brightness-105 active:translate-y-[2px] ${theme.buttonBg} ${theme.buttonShadow}`}
                    >
                      <span>Conferir resposta</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex items-center gap-2 rounded-2xl bg-[#1E293B] px-6 py-2.5 text-sm font-bold text-white shadow-[0_3px_0_0_#0F172A] transition-all hover:bg-[#334155] active:translate-y-[2px]"
                    >
                      <span>
                        {safeIndex + 1 < exercises.length ? 'Próxima questão' : 'Finalizar rodada'}
                      </span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {genError && (
                  <p role="alert" className="text-sm font-bold text-[#BE123C]">
                    {genError}
                  </p>
                )}
              </form>
            </section>
          ) : null}

          {/* Question jump list */}
          <div className="flex flex-wrap items-center gap-2" aria-label="Navegar entre questões">
            {exercises.map((ex, idx) => {
              const isCompleted = completedIds.includes(ex.id)
              const isCurrent = idx === safeIndex && !sessionDone
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => {
                    setCurrentIndex(idx)
                    setSelectedOption('')
                    setTypedAnswer('')
                    setResult(null)
                    setSessionDone(false)
                    setValidationMsg(null)
                  }}
                  aria-current={isCurrent ? 'step' : undefined}
                  aria-label={`Ir para questão ${idx + 1}${isCompleted ? ' (concluída)' : ''}`}
                  className={`h-10 w-10 rounded-xl border-2 font-display text-sm font-bold tabular-nums transition-all ${
                    isCurrent
                      ? `${theme.buttonBg} border-transparent text-white shadow-xs`
                      : isCompleted
                        ? 'border-[#6EE7B7] bg-[#ECFDF5] text-[#065F46]'
                        : 'border-[#F1E4D8] bg-white text-[#475569] hover:border-[#CBD5E1]'
                  }`}
                >
                  {idx + 1}
                </button>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
