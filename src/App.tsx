import { useEffect, useMemo, useState } from 'react'
import { COUNTRIES, getCountryById } from './data/countries'
import { getExercisesByCountry } from './data/exercises'
import type {
  AppView,
  CountryId,
  ExerciseItem,
  LearningState,
  NativeChatMessage,
  SavedPhrase,
  StudyLevel,
  TutorMessage,
} from './types'
import {
  createInitialLearningState,
  getTodayKey,
  getYesterdayKey,
  hydrateLearningState,
  recordExerciseCompletion,
  toggleSavedPhrase,
} from './utils/learning'
import { computePassportEntries, summarizePassport } from './utils/passport'
import type { QuizBestScore, QuizChallengeMode, QuizSummary, QuizTopic } from './utils/quiz'
import { TopBar } from './components/TopBar'
import { CountriesView } from './components/CountriesView'
import { ExercisesView } from './components/ExercisesView'
import { NativeChatView } from './components/NativeChatView'
import { TutorPanel } from './components/TutorPanel'
import { NotebookView } from './components/NotebookView'
import { AccountPanel } from './components/AccountPanel'
import { FlirtComposerView } from './components/FlirtComposerView'
import { NotFoundView } from './components/NotFoundView'
import { useAppRoute } from './hooks/useAppRoute'
import { useCloudAccount } from './hooks/useCloudAccount'

const STORAGE_STATE_KEY = 'ruta-viva-state-v1'
const STORAGE_NATIVE_KEY = 'ruta-viva-native-v1'
const STORAGE_TUTOR_KEY = 'ruta-viva-tutor-v1'
const STORAGE_AI_EX_KEY = 'ruta-viva-ai-exercises-v1'
const STORAGE_QUIZ_BEST_KEY = 'ruta-viva-quiz-best-v1'

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export default function App() {
  const { view: activeView, navigate } = useAppRoute()
  const [exerciseMode, setExerciseMode] = useState<'daily' | 'quiz'>('daily')
  const [quizScope, setQuizScope] = useState<'country' | 'mixed'>('country')
  const [quizTopic, setQuizTopic] = useState<QuizTopic>('Todas')
  const [quizChallengeMode, setQuizChallengeMode] = useState<QuizChallengeMode>('classic')
  const [tutorDrawerOpen, setTutorDrawerOpen] = useState(false)
  const [pendingTutorQuestion, setPendingTutorQuestion] = useState<string | null>(null)
  const [accountOpen, setAccountOpen] = useState(false)

  const [state, setState] = useState<LearningState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_STATE_KEY)
      if (!raw) return createInitialLearningState()
      return hydrateLearningState(JSON.parse(raw))
    } catch {
      return createInitialLearningState()
    }
  })

  const [nativeConversations, setNativeConversations] = useState<
    Record<string, NativeChatMessage[]>
  >(() => loadJson<Record<string, NativeChatMessage[]>>(STORAGE_NATIVE_KEY, {}))

  const [tutorMessages, setTutorMessages] = useState<TutorMessage[]>(() =>
    loadJson<TutorMessage[]>(STORAGE_TUTOR_KEY, []),
  )

  const [aiExercisesByCountry, setAiExercisesByCountry] = useState<Record<string, ExerciseItem[]>>(
    () => loadJson<Record<string, ExerciseItem[]>>(STORAGE_AI_EX_KEY, {}),
  )

  const [bestQuizScores, setBestQuizScores] = useState<Record<string, QuizBestScore>>(() =>
    loadJson<Record<string, QuizBestScore>>(STORAGE_QUIZ_BEST_KEY, {}),
  )

  const { session, syncStatus, handleAuthenticated, handleLogout } = useCloudAccount(
    {
      learning: state,
      nativeConversations,
      tutorMessages,
      aiExercisesByCountry,
      bestQuizScores,
    },
    {
      setLearning: setState,
      setNativeConversations,
      setTutorMessages,
      setAiExercisesByCountry,
      setBestQuizScores,
    },
  )

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_STATE_KEY, JSON.stringify(state))
    } catch {
      // Ignore storage quota errors
    }
  }, [state])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_NATIVE_KEY, JSON.stringify(nativeConversations))
    } catch {
      // Ignore storage quota errors
    }
  }, [nativeConversations])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TUTOR_KEY, JSON.stringify(tutorMessages))
    } catch {
      // Ignore storage quota errors
    }
  }, [tutorMessages])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_AI_EX_KEY, JSON.stringify(aiExercisesByCountry))
    } catch {
      // Ignore storage quota errors
    }
  }, [aiExercisesByCountry])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_QUIZ_BEST_KEY, JSON.stringify(bestQuizScores))
    } catch {
      // Ignore storage quota errors
    }
  }, [bestQuizScores])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (tutorDrawerOpen) {
        setTutorDrawerOpen(false)
      }
      if (accountOpen) {
        setAccountOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [tutorDrawerOpen, accountOpen])

  const selectedCountry = useMemo(
    () => getCountryById(state.selectedCountryId),
    [state.selectedCountryId],
  )

  const activeExercises = useMemo(() => {
    const base = getExercisesByCountry(selectedCountry.id)
    const extras = aiExercisesByCountry[selectedCountry.id] ?? []
    return [...base, ...extras]
  }, [selectedCountry.id, aiExercisesByCountry])

  const exercisesByCountry = useMemo(
    () =>
      Object.fromEntries(
        COUNTRIES.map((c) => [
          c.id,
          [...getExercisesByCountry(c.id), ...(aiExercisesByCountry[c.id] ?? [])],
        ]),
      ),
    [aiExercisesByCountry],
  )

  const passportEntries = useMemo(
    () =>
      computePassportEntries({
        countries: COUNTRIES,
        exercisesByCountry,
        completedIds: state.daily.completedIds,
        bestQuizScores,
        savedPhrases: state.savedPhrases,
        nativeConversations,
      }),
    [
      exercisesByCountry,
      state.daily.completedIds,
      bestQuizScores,
      state.savedPhrases,
      nativeConversations,
    ],
  )

  const passportSummary = useMemo(() => summarizePassport(passportEntries), [passportEntries])

  const handleSelectCountry = (id: CountryId) => {
    setState((prev) => ({ ...prev, selectedCountryId: id }))
  }

  const handleChangeLevel = (level: StudyLevel) => {
    setState((prev) => ({ ...prev, level }))
  }

  const handleCompleteExercise = (exerciseId: string, xp: number) => {
    setState((prev) => recordExerciseCompletion(prev, exerciseId, xp))
  }

  const handleRecordQuizResult = (
    summary: QuizSummary,
    durationSeconds: number,
    isRecord: boolean,
    scope: 'country' | 'mixed',
  ) => {
    const scoreKey = scope === 'mixed' ? 'mixed' : selectedCountry.id
    if (isRecord) {
      setBestQuizScores((prev) => ({
        ...prev,
        [scoreKey]: {
          points: summary.points,
          correctCount: summary.correctCount,
          total: summary.total,
          accuracy: summary.accuracy,
          durationSeconds,
        },
      }))
    }
    if (summary.xpEarned > 0) {
      const todayKey = getTodayKey()
      const yesterdayKey = getYesterdayKey()
      setState((prev) => {
        const nextStreak =
          prev.lastActiveDate === todayKey
            ? Math.max(1, prev.streakDays)
            : prev.lastActiveDate === yesterdayKey
              ? prev.streakDays + 1
              : 1
        return {
          ...prev,
          streakDays: nextStreak,
          lastActiveDate: todayKey,
          totalXp: prev.totalXp + summary.xpEarned,
        }
      })
    }
  }

  const handleStartQuickQuiz = () => {
    setQuizScope('country')
    setQuizTopic('Todas')
    setExerciseMode('quiz')
    navigate('exercicios')
  }

  const handleStartMixedQuiz = (topic?: QuizTopic) => {
    setQuizScope('mixed')
    setQuizTopic(topic ?? 'Todas')
    setExerciseMode('quiz')
    navigate('exercicios')
  }

  const handleAddGeneratedExercises = (items: ExerciseItem[]) => {
    setAiExercisesByCountry((prev) => ({
      ...prev,
      [selectedCountry.id]: [...(prev[selectedCountry.id] ?? []), ...items],
    }))
  }

  const handleToggleSavePhrase = (phrase: Omit<SavedPhrase, 'mastered' | 'savedAt'>) => {
    setState((prev) => ({
      ...prev,
      savedPhrases: toggleSavedPhrase(prev.savedPhrases, phrase),
    }))
  }

  const handleToggleMastered = (id: string) => {
    setState((prev) => ({
      ...prev,
      savedPhrases: prev.savedPhrases.map((p) =>
        p.id === id ? { ...p, mastered: !p.mastered } : p,
      ),
    }))
  }

  const handleRemovePhrase = (id: string) => {
    setState((prev) => ({
      ...prev,
      savedPhrases: prev.savedPhrases.filter((p) => p.id !== id),
    }))
  }

  const handleAskTutorAbout = (question: string) => {
    setPendingTutorQuestion(question)
    setTutorDrawerOpen(true)
  }

  const handleUpdateConversation = (personaId: string, messages: NativeChatMessage[]) => {
    setNativeConversations((prev) => ({
      ...prev,
      [personaId]: messages,
    }))
  }

  const viewLabels: Record<AppView, string> = {
    paises: 'Explorando países e expressões',
    exercicios: `Praticando exercícios de ${selectedCountry.name}`,
    conversacao: `Conversando com nativo de ${selectedCountry.name}`,
    flerte: 'Sugerindo flerte em espanhol',
    tutor: 'Estudando no chat do tutor',
    caderno: 'Revisando caderno de expressões',
  }
  const activeContextLabel = activeView ? viewLabels[activeView] : 'Página não encontrada'

  return (
    <div className="flex min-h-screen flex-col text-[#1E293B]">
      <TopBar
        activeView={activeView}
        selectedCountryId={selectedCountry.id}
        isSignedIn={Boolean(session)}
        onSelectView={navigate}
        onOpenTutorDrawer={() => setTutorDrawerOpen(true)}
        onOpenAccount={() => setAccountOpen(true)}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 lg:px-8 pt-6">
        {activeView === 'paises' && (
          <CountriesView
            countries={COUNTRIES}
            selectedCountry={selectedCountry}
            level={state.level}
            streakDays={state.streakDays}
            totalXp={state.totalXp}
            completedIds={state.daily.completedIds}
            savedPhrases={state.savedPhrases}
            passportEntries={passportEntries}
            passportSummary={passportSummary}
            onSelectCountry={handleSelectCountry}
            onChangeLevel={handleChangeLevel}
            onNavigate={navigate}
            onStartQuickQuiz={handleStartQuickQuiz}
            onStartMixedQuiz={handleStartMixedQuiz}
            onToggleSavePhrase={handleToggleSavePhrase}
            onAskTutorAbout={handleAskTutorAbout}
          />
        )}

        {activeView === 'exercicios' && (
          <ExercisesView
            countries={COUNTRIES}
            selectedCountry={selectedCountry}
            level={state.level}
            exercises={activeExercises}
            completedIds={state.daily.completedIds}
            savedPhrases={state.savedPhrases}
            mode={exerciseMode}
            quizScope={quizScope}
            quizTopic={quizTopic}
            quizChallengeMode={quizChallengeMode}
            bestQuizScore={bestQuizScores[selectedCountry.id]}
            bestMixedQuizScore={bestQuizScores.mixed}
            onChangeMode={setExerciseMode}
            onChangeQuizScope={setQuizScope}
            onChangeQuizTopic={setQuizTopic}
            onChangeQuizChallengeMode={setQuizChallengeMode}
            onSelectCountry={handleSelectCountry}
            onCompleteExercise={handleCompleteExercise}
            onRecordQuizResult={handleRecordQuizResult}
            onAddGeneratedExercises={handleAddGeneratedExercises}
            onToggleSavePhrase={handleToggleSavePhrase}
            onAskTutorAbout={handleAskTutorAbout}
          />
        )}

        {activeView === 'conversacao' && (
          <NativeChatView
            countries={COUNTRIES}
            selectedCountry={selectedCountry}
            level={state.level}
            savedPhrases={state.savedPhrases}
            conversations={nativeConversations}
            onSelectCountry={handleSelectCountry}
            onUpdateConversation={handleUpdateConversation}
            onToggleSavePhrase={handleToggleSavePhrase}
            onAskTutorAbout={handleAskTutorAbout}
          />
        )}

        {activeView === 'flerte' && (
          <FlirtComposerView
            countries={COUNTRIES}
            selectedCountry={selectedCountry}
            savedPhrases={state.savedPhrases}
            onSelectCountry={handleSelectCountry}
            onToggleSavePhrase={handleToggleSavePhrase}
            onAskTutorAbout={handleAskTutorAbout}
          />
        )}

        {activeView === 'tutor' && (
          <TutorPanel
            selectedCountry={selectedCountry}
            level={state.level}
            messages={tutorMessages}
            contextLabel={activeContextLabel}
            variant="page"
            onUpdateMessages={setTutorMessages}
          />
        )}

        {activeView === 'caderno' && (
          <NotebookView
            countries={COUNTRIES}
            savedPhrases={state.savedPhrases}
            onToggleMastered={handleToggleMastered}
            onRemovePhrase={handleRemovePhrase}
            onAskTutorAbout={handleAskTutorAbout}
          />
        )}

        {activeView === null && <NotFoundView onNavigate={navigate} />}
      </main>

      <footer className="border-t border-[#F3E8DD] bg-[#FFFDF9]/90">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs font-semibold text-[#64748B] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            <span className="font-display text-sm font-bold text-[#1E293B]">Ruta Viva</span>
            <span aria-hidden="true" className="mx-2">
              ·
            </span>
            {session
              ? `Seu progresso fica salvo no espaço ${session.tenant.name} e sincroniza entre navegadores.`
              : 'Seu progresso e conversas ficam salvos localmente neste navegador. Crie uma conta para sincronizar.'}
          </p>
          <p>{COUNTRIES.length} destinos hispânicos · Exercícios diários · Tutor em tempo real</p>
        </div>
      </footer>

      {/* Global Real-Time Tutor Slide-Over Drawer */}
      {tutorDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Tutor de espanhol em tempo real"
        >
          <button
            type="button"
            aria-label="Fechar tutor"
            onClick={() => setTutorDrawerOpen(false)}
            className="fixed inset-0 bg-[#1E293B]/35 backdrop-blur-[2px]"
          />
          <div className="relative z-10 h-full w-full max-w-md border-l-2 border-[#F1E4D8] bg-white shadow-2xl">
            <TutorPanel
              selectedCountry={selectedCountry}
              level={state.level}
              messages={tutorMessages}
              pendingQuestion={pendingTutorQuestion}
              contextLabel={activeContextLabel}
              variant="drawer"
              onClearPending={() => setPendingTutorQuestion(null)}
              onUpdateMessages={setTutorMessages}
              onClose={() => setTutorDrawerOpen(false)}
            />
          </div>
        </div>
      )}

      {accountOpen && (
        <AccountPanel
          session={session}
          syncStatus={syncStatus}
          onAuthenticated={handleAuthenticated}
          onLogout={handleLogout}
          onClose={() => setAccountOpen(false)}
        />
      )}
    </div>
  )
}
