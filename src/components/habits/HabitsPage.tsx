import { useMemo, useState } from 'react'
import { BookOpen, Check, Footprints, Plus, Sun } from 'lucide-react'
import { useApp } from '../../store/AppContext'
import { dayKey } from '../../utils/time'
import { Button, Card, Eyebrow, PageHeading } from '../ui/Primitives'

const iconMap = { Sun, BookOpen, Footprints }
const colors = ['#d9a441', '#809b78', '#c78669', '#8880b4', '#6d99a2']

export function HabitsPage() {
  const { state, dispatch } = useApp()
  const [adding, setAdding] = useState(false)
  const [habitName, setHabitName] = useState('')
  const today = dayKey()
  const doneCount = state.habits.filter((habit) => habit.completions.includes(today)).length
  const days = useMemo(() => Array.from({ length: 14 }, (_, index) => {
    const date = new Date()
    date.setDate(date.getDate() - (13 - index))
    return { key: dayKey(date), label: date.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 1), date: date.getDate() }
  }), [])

  const addHabit = () => {
    const name = habitName.trim()
    if (!name) return
    dispatch({ type: 'ADD_HABIT', habit: { id: crypto.randomUUID(), name, icon: 'Check', color: colors[state.habits.length % colors.length], completions: [], frictionNote: '' } })
    setHabitName('')
    setAdding(false)
  }

  return (
    <>
      <PageHeading eyebrow="SMALL PROMISES, KEPT" title="Build your rhythm." description="Consistency isn't about being perfect. It's about coming back, one day at a time." action={<Button onClick={() => setAdding(true)}><Plus size={16} /> New habit</Button>} />
      <Card className="habit-overview">
        <div className="habit-overview-copy"><Eyebrow>TODAY'S CHECK-IN</Eyebrow><h2>{doneCount === state.habits.length && state.habits.length ? 'You showed up for yourself.' : 'Make a little progress.'}</h2><p>{doneCount} of {state.habits.length} small promises kept today</p></div>
        <div className="habit-overview-progress"><div className="big-count">{String(doneCount).padStart(2, '0')}<span> / {String(state.habits.length).padStart(2, '0')}</span></div><div className="habit-large-bar"><i style={{ width: `${state.habits.length ? doneCount / state.habits.length * 100 : 0}%` }} /></div><small>DAILY CHECK-IN</small></div>
        <div className="habit-overview-decoration">✳</div>
      </Card>
      {adding && <div className="add-habit-panel">
        <form onSubmit={(event) => { event.preventDefault(); addHabit() }}>
          <label htmlFor="habit-name">A small promise to yourself</label>
          <input id="habit-name" autoFocus maxLength={50} placeholder="e.g. Leave my phone outside the bedroom" value={habitName} onChange={(event) => setHabitName(event.target.value)} />
          <div className="add-habit-actions"><Button type="submit" disabled={!habitName.trim()}>Add habit</Button><Button type="button" variant="ghost" onClick={() => setAdding(false)}>Cancel</Button></div>
        </form>
      </div>}
      <div className="habits-heading"><div><Eyebrow>YOUR DAILY PRACTICE</Eyebrow><h2>One day at a time</h2></div><span className="habit-week-label">LAST 14 DAYS</span></div>
      <div className="habit-stack">
        {state.habits.map((habit) => {
          const Icon = iconMap[habit.icon as keyof typeof iconMap] ?? Check
          const checked = habit.completions.includes(today)
          const streak = getHabitStreak(habit.completions)
          return (
            <Card className="habit-row-card" key={habit.id}>
              <div className="habit-row-main">
                <button className={`habit-toggle ${checked ? 'checked' : ''}`} onClick={() => dispatch({ type: 'TOGGLE_HABIT', habitId: habit.id, dayKey: today })} aria-label={`${checked ? 'Unmark' : 'Mark'} ${habit.name} complete`} style={{ '--habit-color': habit.color } as React.CSSProperties}>{checked && <Check size={17} />}</button>
                <div className="habit-icon-box" style={{ color: habit.color, background: `${habit.color}18` }}><Icon size={18} /></div>
                <div className="habit-row-title"><strong>{habit.name}</strong><span>{checked ? 'Done for today — well kept.' : 'A small step is still a step.'}</span></div>
                <div className="habit-streak"><span>✦</span><strong>{streak}</strong><small>DAY STREAK</small></div>
              </div>
              <div className="habit-calendar">
                <div className="habit-day-label">LAST TWO WEEKS</div>
                <div className="habit-dots">
                  {days.map((day) => {
                    const complete = habit.completions.includes(day.key)
                    return <div key={day.key} className="habit-day" title={`${day.key}${complete ? ' · complete' : ''}`}><span className={`habit-day-dot ${complete ? 'complete' : ''} ${day.key === today ? 'today' : ''}`} style={{ '--habit-color': habit.color } as React.CSSProperties}>{complete ? <Check size={10} /> : null}</span><small>{day.date}</small></div>
                  })}
                </div>
              </div>
              <label className="friction-label"><span>MAKE IT EASIER</span><input aria-label={`Friction note for ${habit.name}`} placeholder="What might get in the way? Add a reminder…" value={habit.frictionNote} onChange={(event) => dispatch({ type: 'UPDATE_FRICTION', habitId: habit.id, note: event.target.value })} /></label>
            </Card>
          )
        })}
        {!state.habits.length && <Card className="empty-habits"><span>✳</span><h3>Start with one small promise.</h3><p>Choose a habit that makes your days feel a little more like your own.</p><Button onClick={() => setAdding(true)}><Plus size={15} /> Add your first habit</Button></Card>}
      </div>
      <div className="habit-kind-note"><span>☼</span><p><strong>A gentle reminder</strong> — Missing a day doesn't erase the days you did show up. Begin again whenever you're ready.</p></div>
    </>
  )
}

function getHabitStreak(completions: string[]) {
  const completedDays = new Set(completions)
  const cursor = new Date()
  if (!completedDays.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1)
  let count = 0
  while (completedDays.has(dayKey(cursor))) { count += 1; cursor.setDate(cursor.getDate() - 1) }
  return count
}
