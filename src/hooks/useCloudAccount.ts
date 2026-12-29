import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react'
import type {
  CloudSession,
  ExerciseItem,
  LearnerSnapshot,
  LearningState,
  NativeChatMessage,
  QuizBestScore,
  SyncStatus,
  TutorMessage,
} from '../types'
import { cloudApi, CloudApiError } from '../utils/cloudApi'
import {
  buildLearnerSnapshot,
  hydrateLearnerSnapshot,
  parseStoredSession,
  SESSION_STORAGE_KEY,
} from '../utils/cloudState'
import { createInitialLearningState } from '../utils/learning'

export interface CloudData {
  learning: LearningState
  nativeConversations: Record<string, NativeChatMessage[]>
  tutorMessages: TutorMessage[]
  aiExercisesByCountry: Record<string, ExerciseItem[]>
  bestQuizScores: Record<string, QuizBestScore>
}

export interface CloudSetters {
  setLearning: Dispatch<SetStateAction<LearningState>>
  setNativeConversations: Dispatch<SetStateAction<Record<string, NativeChatMessage[]>>>
  setTutorMessages: Dispatch<SetStateAction<TutorMessage[]>>
  setAiExercisesByCountry: Dispatch<SetStateAction<Record<string, ExerciseItem[]>>>
  setBestQuizScores: Dispatch<SetStateAction<Record<string, QuizBestScore>>>
}

function readInitialSession(): CloudSession | null {
  try {
    return parseStoredSession(localStorage.getItem(SESSION_STORAGE_KEY))
  } catch {
    return null
  }
}

function persistSession(session: CloudSession | null): void {
  try {
    if (session) {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session))
    } else {
      localStorage.removeItem(SESSION_STORAGE_KEY)
    }
  } catch {
    // Storage unavailable (private mode/quota); the in-memory session still works.
  }
}

// Ao sair (ou perder a sessão), apaga os dados locais do aluno para que outra
// conta no mesmo navegador não herde o progresso de quem estava logado.
function resetLearnerData(current: CloudSetters): void {
  current.setLearning(createInitialLearningState())
  current.setNativeConversations({})
  current.setTutorMessages([])
  current.setAiExercisesByCountry({})
  current.setBestQuizScores({})
}

export function useCloudAccount(data: CloudData, setters: CloudSetters) {
  const [session, setSession] = useState<CloudSession | null>(readInitialSession)
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle')
  const [cloudReady, setCloudReady] = useState(false)

  const snapshotRef = useRef<LearnerSnapshot>(buildLearnerSnapshot(data))
  snapshotRef.current = buildLearnerSnapshot(data)
  const settersRef = useRef(setters)
  settersRef.current = setters
  const token = session?.token ?? null

  useEffect(() => {
    if (!token) {
      setCloudReady(false)
      setSyncStatus('idle')
      return
    }

    let cancelled = false
    setCloudReady(false)
    setSyncStatus('saving')

    const hydrateFromCloud = async () => {
      try {
        const cloud = await cloudApi.fetchState(token)
        if (cancelled) return

        const hydrated = cloud.state === null ? null : hydrateLearnerSnapshot(cloud.state)
        if (hydrated) {
          const current = settersRef.current
          current.setLearning(hydrated.learning)
          current.setNativeConversations(hydrated.nativeConversations)
          current.setTutorMessages(hydrated.tutorMessages)
          current.setAiExercisesByCountry(hydrated.aiExercisesByCountry)
          current.setBestQuizScores(hydrated.quizBestScores)
        } else {
          await cloudApi.saveState(token, snapshotRef.current)
        }
        if (!cancelled) {
          setSyncStatus('saved')
          setCloudReady(true)
        }
      } catch (error) {
        if (cancelled) return
        if (error instanceof CloudApiError && error.status === 401) {
          persistSession(null)
          setSession(null)
          resetLearnerData(settersRef.current)
          return
        }
        setSyncStatus('error')
        setCloudReady(true)
      }
    }

    void hydrateFromCloud()
    return () => {
      cancelled = true
    }
  }, [token])

  useEffect(() => {
    if (!token || !cloudReady) return
    const timeout = window.setTimeout(() => {
      setSyncStatus('saving')
      cloudApi
        .saveState(token, snapshotRef.current)
        .then(() => setSyncStatus('saved'))
        .catch((error) => {
          if (error instanceof CloudApiError && error.status === 401) {
            persistSession(null)
            setSession(null)
            setCloudReady(false)
            resetLearnerData(settersRef.current)
            return
          }
          setSyncStatus('error')
        })
    }, 700)
    return () => window.clearTimeout(timeout)
  }, [
    token,
    cloudReady,
    data.learning,
    data.nativeConversations,
    data.tutorMessages,
    data.aiExercisesByCountry,
    data.bestQuizScores,
  ])

  const handleAuthenticated = (nextSession: CloudSession) => {
    persistSession(nextSession)
    setSession(nextSession)
  }

  const handleLogout = () => {
    const current = session
    persistSession(null)
    setSession(null)
    setCloudReady(false)
    setSyncStatus('idle')
    resetLearnerData(settersRef.current)
    if (current) {
      void cloudApi.logout(current.token).catch(() => undefined)
    }
  }

  return {
    session,
    syncStatus,
    handleAuthenticated,
    handleLogout,
  }
}
