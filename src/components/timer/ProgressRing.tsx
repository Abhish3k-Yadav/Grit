import { motion, useReducedMotion } from 'framer-motion'

export function ProgressRing({ progress, active }: { progress: number; active: boolean }) {
  const reducedMotion = useReducedMotion()
  return (
    <div className={`timer-ring ${active ? 'is-active' : ''}`}>
      <svg className="timer-ring-svg" viewBox="0 0 280 280" aria-hidden="true">
        <circle cx="140" cy="140" r="128" className="timer-track" />
        <motion.circle
          cx="140"
          cy="140"
          r="128"
          className="timer-stroke"
          strokeDasharray={804}
          strokeDashoffset={804 * (1 - progress)}
          transform="rotate(-90 140 140)"
          transition={{ duration: reducedMotion ? 0 : 0.35 }}
        />
      </svg>
    </div>
  )
}
