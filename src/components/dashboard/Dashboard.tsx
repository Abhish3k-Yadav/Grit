import { ArrowDownRight, ArrowUpRight, ArrowUpRight as Arrow, Check, ChevronRight, CirclePlay, Flame, TrendingUp } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from 'recharts'
import { useApp } from '../../store/AppContext'
import { dayKey, formatDuration } from '../../utils/time'
import type { Page } from '../layout/AppShell'
import { Analytics } from "@vercel/analytics/next"
import { Button, Card, Eyebrow, PageHeading } from '../ui/Primitives'

const shortDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function getWeekData(sessions: ReturnType<typeof useApp>['state']['sessions']) {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - index))
    const key = dayKey(date)
    const minutes = sessions.filter((session) => dayKey(session.startedAt) === key)
      .reduce((sum, session) => sum + session.durationSeconds, 0) / 60
    return { day: shortDays[date.getDay()], date: key, hours: Number((minutes / 60).toFixed(1)), minutes }
  })
}

export function Dashboard({ setPage }: { setPage: (page: Page) => void }) {
  const { state, dispatch } = useApp()
  const today = dayKey()
  const todaySeconds = state.sessions.filter((session) => dayKey(session.startedAt) === today).reduce((sum, session) => sum + session.durationSeconds, 0)
  const weekData = getWeekData(state.sessions)
  const weekMinutes = weekData.reduce((sum, item) => sum + item.minutes, 0)
  const yesterdayMinutes = weekData[5]?.minutes ?? 0
  const trend = yesterdayMinutes ? Math.round(((weekData[6].minutes - yesterdayMinutes) / yesterdayMinutes) * 100) : null
  const streak = getStudyStreak(state.sessions)
  const todayHabits = state.habits.filter((habit) => habit.completions.includes(today)).length
  const checkedPct = state.habits.length ? Math.round(todayHabits / state.habits.length * 100) : 0
  const hourProgress = Math.min(100, todaySeconds / (state.dailyGoalMinutes * 60) * 100)

  return (
    <>
      <PageHeading eyebrow={new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date()).toUpperCase()} title="Make today count." description="Small, focused steps add up. Here's your progress so far." action={<Button variant="secondary" onClick={() => setPage('insights')}><TrendingUp size={15} /> View insights</Button>} />
      {state.demoData && <div className="demo-banner"><span>Sample data is on</span><span>Explore Grit with a little head start.</span><button onClick={() => dispatch({ type: 'CLEAR_DEMO' })}>Clear sample data</button></div>}
      <div className="dashboard-grid">
        <Card className="focus-card">
          <div className="focus-card-main">
            <Eyebrow trailing={<span className="live-tag"><span /> TODAY'S FOCUS</span>}>YOUR DAILY PRACTICE</Eyebrow>
            <h2>{todaySeconds ? 'You showed up today.' : 'Ready when you are.'}</h2>
            <p>{todaySeconds ? 'Keep the rhythm going. Every minute is a vote for the person you want to become.' : 'A little focus goes a long way. Put your phone aside and start with one session.'}</p>
            <Button onClick={() => setPage('focus')}><CirclePlay size={17} /> Start a focus session <ChevronRight size={16} /></Button>
          </div>
          <div className="focus-progress">
            <div className="progress-ring" style={{ '--progress': `${hourProgress * 3.6}deg` } as React.CSSProperties}>
              <div className="progress-ring-inner"><span>{Math.floor(hourProgress)}<small>%</small></span><i>OF DAILY GOAL</i></div>
            </div>
            <div className="progress-caption"><strong>{formatDuration(todaySeconds)}</strong><span>of {formatDuration(state.dailyGoalMinutes * 60)}</span></div>
          </div>
          <div className="focus-card-decoration" aria-hidden="true" />
        </Card>
        <Card className="streak-card">
          <div className="streak-top"><div className="streak-icon"><Flame size={19} /></div><span className="streak-overline">CURRENT RUN</span></div>
          <strong className="streak-number">{streak}<small> day{streak === 1 ? '' : 's'}</small></strong>
          <p>of showing up. <span>That's something.</span></p>
          <div className="streak-dots" aria-label={`${streak}-day streak`}>
            {Array.from({ length: 7 }, (_, index) => <span key={index} className={index >= 7 - Math.min(streak, 7) ? 'filled' : ''}>{index >= 7 - Math.min(streak, 7) ? <Check size={10} /> : null}</span>)}
            <small>LAST 7 DAYS</small>
          </div>
        </Card>
        <Card className="week-card">
          <Eyebrow trailing={<button className="text-link" onClick={() => setPage('insights')}>This week <ChevronRight size={14} /></button>}>YOUR STUDY RHYTHM</Eyebrow>
          <div className="week-summary"><strong>{formatDuration(weekMinutes * 60)}</strong><span>in the last 7 days</span>{trend !== null && <em className={trend >= 0 ? 'trend-up' : 'trend-down'}>{trend >= 0 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}{Math.abs(trend)}%</em>}</div>
          <div className="week-chart">
            <ResponsiveContainer width="100%" height={135}>
              <AreaChart data={weekData} margin={{ top: 8, right: 4, bottom: 0, left: -25 }}>
                <defs><linearGradient id="weekFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#829675" stopOpacity={0.2} /><stop offset="100%" stopColor="#829675" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid vertical={false} stroke="#eceee7" strokeDasharray="3 5" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#92988d', fontSize: 10, fontFamily: 'DM Sans' }} tickMargin={10} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="hours" stroke="#829675" strokeWidth={2.2} fill="url(#weekFill)" activeDot={{ r: 4, fill: '#829675', stroke: '#fff', strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="habits-card">
          <Eyebrow trailing={<button className="text-link" onClick={() => setPage('habits')}>All habits <ChevronRight size={14} /></button>}>DAILY HABITS</Eyebrow>
          <div className="habit-summary-line"><strong>{todayHabits}<small> / {state.habits.length}</small></strong><span>completed today</span><div className="mini-progress"><i style={{ width: `${checkedPct}%` }} /></div></div>
          <div className="mini-habit-list">
            {state.habits.slice(0, 3).map((habit) => {
              const done = habit.completions.includes(today)
              return <button className={`mini-habit ${done ? 'done' : ''}`} key={habit.id} onClick={() => dispatch({ type: 'TOGGLE_HABIT', habitId: habit.id, dayKey: today })}>
                <span className="mini-check">{done && <Check size={12} />}</span><span>{habit.name}</span><small>{done ? 'DONE' : 'MARK'}</small>
              </button>
            })}
            {state.habits.length === 0 && <p className="empty-inline">Add one small habit to begin.</p>}
          </div>
        </Card>
      </div>
      <div className="dashboard-footer-note"><span className="note-spark">✳</span><span>Progress isn't always loud. Sometimes it's just <strong>showing up again.</strong></span><button onClick={() => setPage('habits')}>Build your rhythm <Arrow size={14} /></button></div>
    </>
  )
}

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: { value: number; payload: { minutes: number } }[]; label?: string }) {
  if (!active || !payload?.length) return null
  return <div className="chart-tooltip"><strong>{label}</strong><span>{payload[0].payload.minutes ? formatDuration(payload[0].payload.minutes * 60) : 'No study logged'}</span></div>
}

function getStudyStreak(sessions: ReturnType<typeof useApp>['state']['sessions']) {
  const days = new Set(sessions.map((session) => dayKey(session.startedAt)))
  let count = 0
  const cursor = new Date()
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1)
  while (days.has(dayKey(cursor))) {
    count += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return count
}

