import { useCallback, useEffect, useState } from 'react'

const KEY = 'fast-network-progress-v1'

export interface ProgressState {
  /** 已掌握的课时路径（用 path 而非 id，保证同一页面在不同层级共享进度） */
  completed: string[]
  lastVisited?: string
  quizStats: Record<string, { right: number; wrong: number }>
}

const EMPTY: ProgressState = { completed: [], quizStats: {} }

function read(): ProgressState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return EMPTY
    const parsed = JSON.parse(raw)
    return {
      completed: Array.isArray(parsed.completed) ? parsed.completed : [],
      lastVisited: parsed.lastVisited,
      quizStats: parsed.quizStats || {}
    }
  } catch {
    return EMPTY
  }
}

function write(state: ProgressState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* 忽略隐私模式写入失败 */
  }
}

export function useProgress() {
  const [state, setState] = useState<ProgressState>(() => read())

  useEffect(() => {
    write(state)
  }, [state])

  const markDone = useCallback((id: string) => {
    setState((prev) =>
      prev.completed.includes(id) ? prev : { ...prev, completed: [...prev.completed, id] }
    )
  }, [])

  const markVisited = useCallback((id: string) => {
    setState((prev) => (prev.lastVisited === id ? prev : { ...prev, lastVisited: id }))
  }, [])

  const toggleDone = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      completed: prev.completed.includes(id)
        ? prev.completed.filter((c) => c !== id)
        : [...prev.completed, id]
    }))
  }, [])

  const recordQuiz = useCallback((id: string, right: boolean) => {
    setState((prev) => {
      const prevStat = prev.quizStats[id] || { right: 0, wrong: 0 }
      return {
        ...prev,
        quizStats: {
          ...prev.quizStats,
          [id]: right
            ? { ...prevStat, right: prevStat.right + 1 }
            : { ...prevStat, wrong: prevStat.wrong + 1 }
        }
      }
    })
  }, [])

  const reset = useCallback(() => {
    setState(EMPTY)
  }, [])

  const isDone = useCallback(
    (id: string) => state.completed.includes(id),
    [state.completed]
  )

  return { state, markDone, markVisited, toggleDone, recordQuiz, reset, isDone }
}
