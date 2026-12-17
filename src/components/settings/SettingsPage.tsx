import { useRef, useState } from 'react'
import { Download, FileUp, Goal, HardDrive, Pencil, Plus, ShieldCheck, Sparkles, Trash2, X, Check, UserRound } from 'lucide-react'
import { useApp } from '../../store/AppContext'
import type { GritState, Subject } from '../../types'
import { makeDemoState } from '../../utils/seedData'
import { DAILY_GOAL_HOURS, normalizeDailyGoalMinutes } from '../../utils/studyGoal'
import { Button, Card, Eyebrow, PageHeading } from '../ui/Primitives'

const subjectColors = ['#75916d', '#d4a84e', '#8a83bb', '#c78669', '#6d99a2']

export function SettingsPage() {
  const { state, dispatch } = useApp()
  const fileInput = useRef<HTMLInputElement>(null)
  const [subjectName, setSubjectName] = useState('')
  const [subjectColor, setSubjectColor] = useState(subjectColors[0])
  const [editingSubjectId, setEditingSubjectId] = useState<string | null>(null)
  const [editingSubjectName, setEditingSubjectName] = useState('')
  const [editingSubjectColor, setEditingSubjectColor] = useState(subjectColors[0])
  const [nameDraft, setNameDraft] = useState(state.displayName ?? '')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const exportData = () => {
    const activeTimer = state.activeTimer
      ? {
          ...state.activeTimer,
          accumulatedMs: state.activeTimer.accumulatedMs + (state.activeTimer.resumedAt === null ? 0 : Date.now() - state.activeTimer.resumedAt),
          resumedAt: null,
        }
      : null
    const backup = { version: 1, exportedAt: new Date().toISOString(), data: { ...state, activeTimer } }
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `grit-backup-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(url)
    setMessage('Your backup is ready. Keep it somewhere safe.')
    setError('')
  }

  const importData = async (file?: File) => {
    if (!file) return
    try {
      const parsed: unknown = JSON.parse(await file.text())
      const backup = isBackup(parsed)
      dispatch({ type: 'IMPORT_STATE', state: backup })
      setMessage('Your Grit data has been restored.')
      setError('')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'That file could not be imported.')
      setMessage('')
    } finally {
      if (fileInput.current) fileInput.current.value = ''
    }
  }

  const addSubject = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const name = subjectName.trim()
    if (!name) return
    const subject: Subject = { id: crypto.randomUUID(), name, color: subjectColor }
    dispatch({ type: 'ADD_SUBJECT', subject })
    setSubjectName('')
    setSubjectColor(subjectColors[(state.subjects.length + 1) % subjectColors.length])
  }

  const saveName = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const name = nameDraft.trim()
    dispatch({ type: 'SET_DISPLAY_NAME', name })
    setNameDraft(name)
    setMessage(name ? `Your space is now personalized for ${name}.` : 'Your personal name has been cleared.')
    setError('')
  }

  const beginSubjectEdit = (subject: Subject) => {
    setEditingSubjectId(subject.id)
    setEditingSubjectName(subject.name)
    setEditingSubjectColor(subject.color)
  }

  const saveSubjectEdit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const subject = state.subjects.find((item) => item.id === editingSubjectId)
    const name = editingSubjectName.trim()
    if (!subject || !name) return
    dispatch({ type: 'UPDATE_SUBJECT', subject: { ...subject, name, color: editingSubjectColor } })
    setEditingSubjectId(null)
  }

  const deleteSubject = (subject: Subject) => {
    if (state.activeTimer?.subjectId === subject.id) {
      window.alert('Finish or discard the active timer before deleting this subject.')
      return
    }
    const linkedSessions = state.sessions.filter((session) => session.subjectId === subject.id).length
    const detail = linkedSessions
      ? ` This will also permanently delete ${linkedSessions} logged study session${linkedSessions === 1 ? '' : 's'}.`
      : ''
    if (window.confirm(`Delete "${subject.name}"?${detail} This cannot be undone.`)) {
      dispatch({ type: 'DELETE_SUBJECT', subjectId: subject.id })
      if (editingSubjectId === subject.id) setEditingSubjectId(null)
    }
  }

  const reset = () => {
    if (window.confirm('Clear all your study sessions and habit history? This cannot be undone. Export a backup first if you want to keep it.')) {
      dispatch({ type: 'CLEAR_ALL' })
      setMessage('Your local data has been cleared.')
    }
  }

  return (
    <>
      <PageHeading eyebrow="YOUR SPACE, YOUR RULES" title="A few things to make yours." description="Your data belongs to you. Everything here stays on this device." />
      {message && <div className="settings-notice success"><ShieldCheck size={16} />{message}<button onClick={() => setMessage('')}>×</button></div>}
      {error && <div className="settings-notice error">{error}<button onClick={() => setError('')}>×</button></div>}
      <div className="settings-layout">
        <div className="settings-main">
          <Card className="settings-card">
            <div className="settings-section-head"><div className="settings-icon"><UserRound size={18} /></div><div><Eyebrow>MAKE IT YOURS</Eyebrow><h2>Your space</h2><p>Your name appears in the sidebar profile and stays on this device.</p></div></div>
            <form className="personal-name-form" onSubmit={saveName}>
              <label htmlFor="personal-name">Personal name</label>
              <div><input id="personal-name" type="text" maxLength={40} placeholder="What should Grit call you?" value={nameDraft} onChange={(event) => setNameDraft(event.target.value)} /><Button variant="secondary" type="submit" disabled={nameDraft.trim() === (state.displayName ?? '')}>Save name</Button></div>
            </form>
          </Card>
          <Card className="settings-card">
            <div className="settings-section-head"><div className="settings-icon"><Goal size={18} /></div><div><Eyebrow>YOUR PERSONAL PACE</Eyebrow><h2>Daily study goal</h2><p>A kind target gives your day a little shape.</p></div></div>
            <div className="goal-choices">
              {DAILY_GOAL_HOURS.map((hours) => {
                const minutes = hours * 60
                return <button key={hours} type="button" onClick={() => dispatch({ type: 'SET_GOAL', minutes })} className={state.dailyGoalMinutes === minutes ? 'chosen' : ''} aria-pressed={state.dailyGoalMinutes === minutes}>{hours}<small>hour{hours === 1 ? '' : 's'}</small></button>
              })}
            </div>
            <p className="goal-choices-caption">Choose a daily target from 1 to 12 hours.</p>
          </Card>
          <Card className="settings-card">
            <div className="settings-section-head"><div className="settings-icon"><Sparkles size={18} /></div><div><Eyebrow>ORGANIZE YOUR FOCUS</Eyebrow><h2>Study subjects</h2><p>Choose what you want to make time for.</p></div></div>
            <div className="settings-subject-list">
              {state.subjects.map((subject) => editingSubjectId === subject.id
                ? <form className="subject-edit-row" key={subject.id} onSubmit={saveSubjectEdit}>
                    <input aria-label="Edit subject name" maxLength={32} value={editingSubjectName} onChange={(event) => setEditingSubjectName(event.target.value)} required />
                    <label className="color-control" title="Choose subject color"><input aria-label="Edit subject color" type="color" value={editingSubjectColor} onChange={(event) => setEditingSubjectColor(event.target.value)} /></label>
                    <button className="subject-manage-action" type="submit" aria-label="Save subject changes" title="Save changes"><Check size={14} /></button>
                    <button className="subject-manage-action" type="button" onClick={() => setEditingSubjectId(null)} aria-label="Cancel subject edit" title="Cancel"><X size={14} /></button>
                  </form>
                : <div className="settings-subject-row" key={subject.id}>
                    <i style={{ background: subject.color }} />
                    <div className="settings-subject-copy"><strong>{subject.name}</strong><small>{state.sessions.filter((session) => session.subjectId === subject.id).length} sessions</small></div>
                    <button className="subject-manage-action" onClick={() => beginSubjectEdit(subject)} aria-label={`Edit ${subject.name}`} title="Edit subject"><Pencil size={13} /></button>
                    <button className="subject-manage-action delete" onClick={() => deleteSubject(subject)} aria-label={`Delete ${subject.name}`} title={state.activeTimer?.subjectId === subject.id ? 'Finish or discard the active timer first' : 'Delete subject'}><Trash2 size={13} /></button>
                  </div>)}
              {state.subjects.length === 0 && <p className="empty-inline">No subjects yet. Add one to start logging study time.</p>}
            </div>
            <form className="add-subject-form" onSubmit={addSubject}>
              <input aria-label="New subject" maxLength={32} placeholder="Add a subject…" value={subjectName} onChange={(event) => setSubjectName(event.target.value)} />
              <label className="color-control" title="Choose subject color"><input aria-label="New subject color" type="color" value={subjectColor} onChange={(event) => setSubjectColor(event.target.value)} /></label>
              <Button variant="secondary" type="submit" disabled={!subjectName.trim()}><Plus size={14} /> Add</Button>
            </form>
          </Card>
          <Card className="settings-card">
            <div className="settings-section-head"><div className="settings-icon"><HardDrive size={18} /></div><div><Eyebrow>TAKE IT WITH YOU</Eyebrow><h2>Backup &amp; restore</h2><p>Download a copy, or bring your data back anytime.</p></div></div>
            <div className="backup-actions"><Button variant="secondary" onClick={exportData}><Download size={15} /> Export JSON</Button><Button variant="secondary" onClick={() => fileInput.current?.click()}><FileUp size={15} /> Import backup</Button><input ref={fileInput} type="file" accept="application/json,.json" hidden onChange={(event) => void importData(event.target.files?.[0])} /></div>
            <p className="settings-small-note">Importing replaces current data. We recommend exporting a backup first.</p>
          </Card>
          <Card className="settings-card demo-settings">
            <div className="settings-section-head"><div className="settings-icon"><Sparkles size={18} /></div><div><Eyebrow>TAKE A LOOK AROUND</Eyebrow><h2>Explore with sample data</h2><p>See what your dashboard looks like with a few weeks of activity.</p></div></div>
            <div className="backup-actions"><Button variant="secondary" onClick={() => dispatch({ type: 'LOAD_DEMO', state: makeDemoState() })}><Sparkles size={15} /> {state.demoData ? 'Refresh sample data' : 'Load sample data'}</Button>{state.demoData && <Button variant="ghost" onClick={() => dispatch({ type: 'CLEAR_DEMO' })}>Clear sample data</Button>}</div>
          </Card>
          <Card className="settings-card danger-zone">
            <div className="settings-section-head"><div className="settings-icon"><Trash2 size={18} /></div><div><Eyebrow>START FRESH</Eyebrow><h2>Clear local data</h2><p>Remove all your sessions and habit history from this device.</p></div></div>
            <Button variant="danger" onClick={reset}><Trash2 size={14} /> Clear all data</Button>
          </Card>
        </div>
        <aside className="privacy-card">
          <div className="privacy-shield"><ShieldCheck size={23} /></div><span className="eyebrow">YOUR PRIVACY, ALWAYS</span>
          <h3>Your data stays yours.</h3>
          <p>Grit saves your sessions and habits in this browser on this device. No account, no server, no tracking.</p>
          <div className="privacy-divider" />
          <div className="privacy-fact"><span>01</span><p><strong>Stored locally</strong><br />Only in your browser storage.</p></div>
          <div className="privacy-fact"><span>02</span><p><strong>Export anytime</strong><br />Your data is always portable.</p></div>
          <div className="privacy-fact"><span>03</span><p><strong>Yours to clear</strong><br />One click wipes your data.</p></div>
          <div className="privacy-footer">✳ &nbsp;Built for the long game.</div>
        </aside>
      </div>
    </>
  )
}

function isBackup(value: unknown): GritState {
  if (!value || typeof value !== 'object') throw new Error('The selected file is not a valid Grit backup.')
  const root = value as { version?: unknown; data?: unknown }
  const data = root.version === 1 ? root.data : value
  if (!data || typeof data !== 'object') throw new Error('This backup is missing its data.')
  const candidate = data as Partial<GritState>
  if (!Array.isArray(candidate.sessions) || !Array.isArray(candidate.habits) || !Array.isArray(candidate.subjects) || typeof candidate.dailyGoalMinutes !== 'number') {
    throw new Error('This file does not contain valid Grit data.')
  }
  if (candidate.sessions.some((session) => !session || typeof session.id !== 'string' || typeof session.startedAt !== 'number' || typeof session.durationSeconds !== 'number')
    || candidate.habits.some((habit) => !habit || typeof habit.id !== 'string' || typeof habit.name !== 'string' || !Array.isArray(habit.completions))
    || candidate.subjects.some((subject) => !subject || typeof subject.id !== 'string' || typeof subject.name !== 'string')) {
    throw new Error('Some of the data in this backup is invalid.')
  }
  return {
    sessions: candidate.sessions,
    habits: candidate.habits,
    subjects: candidate.subjects,
    activeTimer: candidate.activeTimer ?? null,
    dailyGoalMinutes: normalizeDailyGoalMinutes(candidate.dailyGoalMinutes),
    demoData: false,
    displayName: typeof candidate.displayName === 'string' ? candidate.displayName.slice(0, 40) : '',
  }
}
