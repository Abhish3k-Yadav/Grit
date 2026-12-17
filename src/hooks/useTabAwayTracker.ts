import { useEffect, useRef, useState } from 'react'

export function useTabAwayTracker(active: boolean) {
  const [awaySeconds, setAwaySeconds] = useState(0)
  const [isAway, setIsAway] = useState(false)
  const awaySince = useRef<number | null>(null)

  useEffect(() => {
    if (!active) {
      awaySince.current = null
      setAwaySeconds(0)
      setIsAway(false)
      return
    }
    let dismissTimeout = 0
    const updateVisibility = () => {
      if (document.hidden) {
        if (awaySince.current === null) awaySince.current = Date.now()
        setIsAway(true)
      } else if (awaySince.current !== null) {
        setAwaySeconds(Math.floor((Date.now() - awaySince.current) / 1000))
        awaySince.current = null
        setIsAway(false)
        window.clearTimeout(dismissTimeout)
        dismissTimeout = window.setTimeout(() => setAwaySeconds(0), 6000)
      }
    }
    document.addEventListener('visibilitychange', updateVisibility)
    const interval = window.setInterval(() => {
      if (document.hidden && awaySince.current !== null) setAwaySeconds(Math.floor((Date.now() - awaySince.current) / 1000))
    }, 1000)
    return () => {
      document.removeEventListener('visibilitychange', updateVisibility)
      window.clearInterval(interval)
      window.clearTimeout(dismissTimeout)
    }
  }, [active])

  return { awaySeconds, isAway }
}
