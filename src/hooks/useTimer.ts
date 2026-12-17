import { useEffect, useState } from 'react'
import { useApp } from '../store/AppContext'

export function useTimer() {
  const { state, dispatch } = useApp()
  const [now, setNow] = useState(Date.now())
  const timer = state.activeTimer

  useEffect(() => {
    if (!timer?.resumedAt) return
    const tick = () => setNow(Date.now())
    const interval = window.setInterval(tick, 250)
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [timer?.resumedAt])

  const elapsedMs = timer
    ? timer.accumulatedMs + (timer.resumedAt === null ? 0 : Math.max(0, now - timer.resumedAt))
    : 0
  const elapsedSeconds = Math.floor(elapsedMs / 1000)

  useEffect(() => {
    if (timer && elapsedSeconds >= timer.targetSeconds) {
      dispatch({ type: 'FINISH_TIMER', elapsedMs: timer.targetSeconds * 1000, now: Date.now() })
    }
  }, [dispatch, elapsedSeconds, timer])

  return { timer, elapsedMs, elapsedSeconds }
}
