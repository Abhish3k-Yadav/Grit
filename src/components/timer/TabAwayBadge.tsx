import { AlertTriangle } from 'lucide-react'
import { formatDuration } from '../../utils/time'

export function TabAwayBadge({ seconds, visible }: { seconds: number; visible: boolean }) {
  if (!visible && seconds === 0) return null
  return (
    <div className="away-notice" role="status">
      <AlertTriangle size={15} />
      <span>{visible ? 'You stepped away' : 'Welcome back — you were away'}</span>
      <strong>{formatDuration(seconds, true)}</strong>
      <small>Timer keeps running</small>
    </div>
  )
}
