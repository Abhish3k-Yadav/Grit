import { useEffect, useState } from 'react'
import { Check, Pause, Play, RotateCcw, Square, Timer as TimerIcon } from 'lucide-react'
import { useApp } from '../../store/AppContext'
import { useTimer } from '../../hooks/useTimer'
import { useTabAwayTracker } from '../../hooks/useTabAwayTracker'
import { formatClock, formatDuration } from '../../utils/time'
import { ProgressRing } from './ProgressRing'
import { SessionLog } from './SessionLog'
import { TabAwayBadge } from './TabAwayBadge'
import { Button, Card, Eyebrow, PageHeading } from '../ui/Primitives'

const presets = [25, 50, 90]

export function FocusTimer() {
  const { state, dispatch } = useApp()
  const { timer, elapsedMs, elapsedSeconds } = useTimer()
  const { awaySeconds, isAway } = useTabAwayTracker(Boolean(timer?.resumedAt))
  const [selectedSubject, setSelectedSubject] = useState(state.subjects[0]?.id ?? '')
  const [preset, setPreset] = useState(25)
  const [showLog, setShowLog] = useState(false)
  const active = Boolean(timer)
  const target = timer?.targetSeconds ?? preset * 60
  const remaining = Math.max(0, target - elapsedSeconds)
  const progress = Math.min(1, elapsedSeconds / target)

  useEffect(() => {
    if (!selectedSubject && state.subjects[0]) setSelectedSubject(state.subjects[0].id)
  }, [selectedSubject, state.subjects])

  const start = () => {
    if (!selectedSubject) return
    dispatch({ type: 'START_TIMER', subjectId: selectedSubject, targetSeconds: preset * 60, now: Date.now() })
  }
  const pause = () => dispatch({ type: 'PAUSE_TIMER', elapsedMs })
  const resume = () => dispatch({ type: 'RESUME_TIMER', now: Date.now() })
  const finish = () => {
    if (window.confirm(`Save ${formatDuration(elapsedMs / 1000)} of focus?`)) {
      dispatch({ type: 'FINISH_TIMER', elapsedMs, now: Date.now() })
      setShowLog(true)
    }
  }
  const cancel = () => {
    if (window.confirm('Discard this session? Your time will not be saved.')) dispatch({ type: 'CANCEL_TIMER' })
  }

  return (
    <>
      <PageHeading eyebrow="MAKE ROOM FOR FOCUS" title="One thing at a time." description="Set your intention. Your time is tracked locally, even if you switch tabs." />
      {showLog && <div className="success-toast"><Check size={16} /> Session saved to your study log.<button onClick={() => setShowLog(false)}>Dismiss</button></div>}
      <div className="timer-layout">
        <Card className={`timer-card ${active ? 'timer-is-active' : ''}`}>
          <div className="timer-card-head"><Eyebrow>{active ? timer?.resumedAt ? 'SESSION IN PROGRESS' : 'SESSION PAUSED' : 'FOCUS SESSION'}</Eyebrow><span className="timer-started">{active ? `Started ${formatClock(timer!.startedAt)}` : 'A quiet moment, just for you'}</span></div>
          <div className="timer-center">
            <div className="timer-ring-wrap">
              <ProgressRing progress={progress} active={active} />
              <div className="timer-digits"><strong>{formatDuration(active ? remaining : target, true)}</strong><span>{active ? remaining === 0 ? 'TIME TO WRAP UP' : 'TIME REMAINING' : `${preset} MINUTE SESSION`}</span></div>
            </div>
          </div>
          <TabAwayBadge seconds={awaySeconds} visible={isAway} />
          <div className="timer-controls">
            {!active ? <Button onClick={start}><Play size={16} fill="currentColor" /> Begin focus</Button> : timer?.resumedAt
              ? <Button onClick={pause} variant="secondary"><Pause size={16} fill="currentColor" /> Pause</Button>
              : <Button onClick={resume}><Play size={16} fill="currentColor" /> Resume session</Button>}
            {active && <Button onClick={finish} variant="ghost"><Square size={14} fill="currentColor" /> Finish</Button>}
            {active && <button className="icon-button" onClick={cancel} title="Discard session" aria-label="Discard session"><RotateCcw size={16} /></button>}
          </div>
          {!active && <div className="timer-presets">
            {presets.map((minutes) => <button key={minutes} onClick={() => setPreset(minutes)} className={preset === minutes ? 'selected' : ''}>{minutes}<small>min</small></button>)}
            <span className="preset-hint">A good place to start is 25 minutes.</span>
          </div>}
          {active && <div className="timer-session-meta"><span><TimerIcon size={13} /> {formatDuration(elapsedSeconds)} focused so far</span><span>{state.subjects.find((subject) => subject.id === timer?.subjectId)?.name}</span></div>}
        </Card>
        <div className="timer-side">
          <Card className="intention-card">
            <Eyebrow>SET AN INTENTION</Eyebrow>
            <h3>What are you working on?</h3>
            <p>Pick a subject to make your session count.</p>
            <div className="subject-picker">
              {state.subjects.map((subject) => <button key={subject.id} className={`subject-option ${selectedSubject === subject.id ? 'chosen' : ''}`} onClick={() => !active && setSelectedSubject(subject.id)} disabled={active}>
                <span style={{ backgroundColor: subject.color }} /><strong>{subject.name}</strong>{selectedSubject === subject.id && <Check size={15} />}
              </button>)}
              {state.subjects.length === 0 && <p className="empty-inline">Add a subject in Settings to begin.</p>}
            </div>
          </Card>
          <Card className="phone-prompt">
            <div className="phone-prompt-icon">⌁</div>
            <div><strong>Out of sight, in your corner.</strong><p>Place your phone in another room. You deserve a little space to think.</p></div>
          </Card>
          <div className="timer-privacy"><span /> Your session stays on this device. Nothing is sent anywhere.</div>
        </div>
      </div>
      <SessionLog />
    </>
  )
}
