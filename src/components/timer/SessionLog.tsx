import { useEffect, useState, type FormEvent } from 'react'
import { CalendarClock, Pencil, Plus, Trash2, X } from 'lucide-react'
import { useApp } from '../../store/AppContext'
import type { StudySession } from '../../types'
import { formatClock, formatDuration } from '../../utils/time'
import { Button, Card, Eyebrow } from '../ui/Primitives'

interface SessionDraft {
  id?: string
  subjectId: string
  startedAt: string
  durationMinutes: string
  note: string
}

export function SessionLog() {
  const { state, dispatch } = useApp()
  const [draft, setDraft] = useState<SessionDraft | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!draft) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDraft(null)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [draft])

  const createDraft = (session?: StudySession) => {
    const startedAt = session?.startedAt ?? Date.now() - 25 * 60_000
    setError('')
    setDraft({
      id: session?.id,
      subjectId: session?.subjectId ?? state.subjects[0]?.id ?? '',
      startedAt: toLocalDateTime(startedAt),
      durationMinutes: String(session ? session.durationSeconds / 60 : 25),
      note: session?.note ?? '',
    })
  }

  const saveSession = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!draft?.subjectId) {
      setError('Add a study subject in Settings before logging time.')
      return
    }
    const startedAt = new Date(draft.startedAt).getTime()
    const durationMinutes = Number(draft.durationMinutes)
    if (!Number.isFinite(startedAt)) {
      setError('Choose a valid date and start time.')
      return
    }
    if (!Number.isFinite(durationMinutes) || durationMinutes < 1 || durationMinutes > 1440) {
      setError('Enter a duration between 1 minute and 24 hours.')
      return
    }
    const durationSeconds = Math.round(durationMinutes * 60)
    const session: StudySession = {
      id: draft.id ?? crypto.randomUUID(),
      subjectId: draft.subjectId,
      startedAt,
      endedAt: startedAt + durationSeconds * 1000,
      durationSeconds,
      note: draft.note.trim() || undefined,
    }
    dispatch({ type: draft.id ? 'UPDATE_SESSION' : 'ADD_SESSION', session })
    setDraft(null)
  }

  const deleteSession = (session: StudySession) => {
    const subjectName = state.subjects.find((subject) => subject.id === session.subjectId)?.name ?? 'study session'
    if (window.confirm(`Delete the ${formatDuration(session.durationSeconds)} ${subjectName} session? This cannot be undone.`)) {
      dispatch({ type: 'DELETE_SESSION', sessionId: session.id })
    }
  }

  const sessions = [...state.sessions].sort((a, b) => b.startedAt - a.startedAt)

  return (
    <>
      <Card className="session-log-card">
        <div className="session-log-head">
          <div><Eyebrow>STUDY TIME</Eyebrow><h3>Your session log</h3></div>
          <div className="session-log-actions"><span className="session-count">{state.sessions.length} total</span><Button variant="secondary" onClick={() => createDraft()}><Plus size={14} /> Add time</Button></div>
        </div>
        {sessions.length ? sessions.map((session) => (
          <div className="session-row" key={session.id}>
            <span className="session-color" style={{ background: state.subjects.find((subject) => subject.id === session.subjectId)?.color ?? '#87937b' }} />
            <div className="session-name">
              <strong>{state.subjects.find((subject) => subject.id === session.subjectId)?.name ?? 'Study session'}</strong>
              <small>{new Date(session.startedAt).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })} · {formatClock(session.startedAt)}{session.note ? ` · ${session.note}` : ''}</small>
            </div>
            <strong className="session-duration">{formatDuration(session.durationSeconds)}</strong>
            <button className="session-action" onClick={() => createDraft(session)} aria-label={`Edit study session from ${new Date(session.startedAt).toLocaleDateString()}`} title="Edit session"><Pencil size={14} /></button>
            <button className="session-action delete" onClick={() => deleteSession(session)} aria-label={`Delete study session from ${new Date(session.startedAt).toLocaleDateString()}`} title="Delete session"><Trash2 size={14} /></button>
          </div>
        )) : (
          <div className="empty-log"><span>✦</span><p>Your first session is waiting to happen.</p><small>Use the timer or add study time manually.</small><Button variant="secondary" onClick={() => createDraft()}><Plus size={14} /> Add study time</Button></div>
        )}
      </Card>
      {draft && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setDraft(null) }}>
        <section className="session-modal" role="dialog" aria-modal="true" aria-labelledby="session-modal-title">
          <div className="session-modal-header">
            <div className="session-modal-icon"><CalendarClock size={18} /></div>
            <div><Eyebrow>YOUR STUDY LOG</Eyebrow><h2 id="session-modal-title">{draft.id ? 'Edit study time' : 'Add study time'}</h2></div>
            <button className="session-modal-close" onClick={() => setDraft(null)} aria-label="Close dialog"><X size={17} /></button>
          </div>
          <form onSubmit={saveSession}>
            <label className="session-field">Subject
              <select value={draft.subjectId} onChange={(event) => setDraft({ ...draft, subjectId: event.target.value })} required>
                <option value="" disabled>Choose a subject</option>
                {state.subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.name}</option>)}
              </select>
            </label>
            <div className="session-field-grid">
              <label className="session-field">Date and start time
                <input type="datetime-local" value={draft.startedAt} onChange={(event) => setDraft({ ...draft, startedAt: event.target.value })} required />
              </label>
              <label className="session-field">Duration (minutes)
                <input type="number" min="1" max="1440" step="any" value={draft.durationMinutes} onChange={(event) => setDraft({ ...draft, durationMinutes: event.target.value })} required />
              </label>
            </div>
            <label className="session-field">Note <span className="optional-label">OPTIONAL</span>
              <input type="text" maxLength={120} placeholder="What did you work on?" value={draft.note} onChange={(event) => setDraft({ ...draft, note: event.target.value })} />
            </label>
            {error && <p className="session-form-error" role="alert">{error}</p>}
            <div className="session-modal-actions"><Button type="button" variant="ghost" onClick={() => setDraft(null)}>Cancel</Button><Button type="submit">{draft.id ? 'Save changes' : 'Add to log'}</Button></div>
          </form>
        </section>
      </div>}
    </>
  )
}

function toLocalDateTime(timestamp: number) {
  const date = new Date(timestamp)
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}
