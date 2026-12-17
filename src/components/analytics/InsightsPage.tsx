import { useMemo, useState } from 'react'
import { Activity, CalendarDays, Clock3, Target } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useApp } from '../../store/AppContext'
import { dayKey, formatDuration } from '../../utils/time'
import { Card, Eyebrow, PageHeading } from '../ui/Primitives'

type Range = '7 days' | '30 days' | '90 days'

export function InsightsPage() {
  const { state } = useApp()
  const [range, setRange] = useState<Range>('30 days')
  const numberOfDays = range === '7 days' ? 7 : range === '30 days' ? 30 : 90
  const chartData = useMemo(() => Array.from({ length: numberOfDays }, (_, index) => {
    const date = new Date()
    date.setDate(date.getDate() - (numberOfDays - 1 - index))
    const key = dayKey(date)
    const seconds = state.sessions.filter((session) => dayKey(session.startedAt) === key).reduce((sum, session) => sum + session.durationSeconds, 0)
    return { key, label: numberOfDays === 7 ? date.toLocaleDateString(undefined, { weekday: 'short' }) : date.getDate().toString(), minutes: Math.round(seconds / 60), date }
  }), [numberOfDays, state.sessions])
  const totalSeconds = chartData.reduce((sum, day) => sum + day.minutes * 60, 0)
  const activeDays = chartData.filter((day) => day.minutes > 0).length
  const average = activeDays ? Math.round(totalSeconds / activeDays / 60) : 0
  const firstDay = chartData[0]?.key ?? dayKey()
  const subjectData = state.subjects.map((subject) => ({
    ...subject,
    seconds: state.sessions.filter((session) => session.subjectId === subject.id && dayKey(session.startedAt) >= firstDay).reduce((sum, session) => sum + session.durationSeconds, 0),
  })).filter((subject) => subject.seconds > 0).sort((a, b) => b.seconds - a.seconds)
  const maxMinutes = Math.max(60, ...chartData.map((item) => item.minutes))

  return (
    <>
      <PageHeading eyebrow="A LITTLE PERSPECTIVE" title="Look how far you've come." description="Your effort, gathered in one place. Every focused minute counts." action={<div className="range-filter" role="group" aria-label="Select chart range">{(['7 days', '30 days', '90 days'] as Range[]).map((option) => <button key={option} className={range === option ? 'selected' : ''} onClick={() => setRange(option)}>{option}</button>)}</div>} />
      <div className="analytics-kpis">
        <Kpi icon={<Clock3 size={17} />} label="TIME INVESTED" value={formatDuration(totalSeconds)} detail={`in the last ${numberOfDays} days`} />
        <Kpi icon={<CalendarDays size={17} />} label="DAYS YOU SHOWED UP" value={`${activeDays}`} detail={`out of ${numberOfDays} days`} />
        <Kpi icon={<Activity size={17} />} label="SESSION AVERAGE" value={formatDuration(average * 60)} detail="per active day" />
        <Kpi icon={<Target size={17} />} label="DAILY GOAL" value={`${state.dailyGoalMinutes / 60}h`} detail="your personal target" />
      </div>
      <Card className="analytics-main-chart">
        <div className="analytics-card-header"><div><Eyebrow>YOUR CONSISTENCY</Eyebrow><h2>Study time, day by day</h2></div><span className="chart-legend"><i /> Focus time</span></div>
        <div className="bar-chart">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData} margin={{ top: 8, right: 4, bottom: 0, left: -20 }}>
              <CartesianGrid vertical={false} stroke="#eceee7" strokeDasharray="3 5" />
              <XAxis dataKey="label" axisLine={false} tickLine={false} interval={numberOfDays === 90 ? 13 : numberOfDays === 30 ? 4 : 0} tick={{ fill: '#92988d', fontSize: 10 }} tickMargin={12} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#92988d', fontSize: 10 }} tickFormatter={(value: number) => value === 0 ? '0' : `${Math.round(value / 60)}h`} domain={[0, maxMinutes + 30]} />
              <Tooltip content={<StudyTooltip />} cursor={{ fill: '#f5f6f1' }} />
              <Bar dataKey="minutes" radius={[4, 4, 0, 0]} maxBarSize={24}>
                {chartData.map((entry) => <Cell key={entry.key} fill={entry.minutes ? '#85997b' : '#e8ebe3'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
      <div className="analytics-bottom-grid">
        <Card className="heatmap-card">
          <div className="analytics-card-header"><div><Eyebrow>SHOWING UP</Eyebrow><h2>Your consistency map</h2></div><span className="heatmap-period">LAST 16 WEEKS</span></div>
          <ConsistencyHeatmap sessions={state.sessions} />
          <div className="heatmap-legend"><span>Less</span>{[0, 1, 2, 3, 4].map((level) => <i key={level} className={`heat-level-${level}`} />)}<span>More</span></div>
        </Card>
        <Card className="subject-card">
          <div className="analytics-card-header"><div><Eyebrow>WHERE YOUR TIME GOES</Eyebrow><h2>By subject</h2></div></div>
          {subjectData.length ? <>
            <div className="subject-chart">
              <ResponsiveContainer width="100%" height={170}>
                <PieChart><Pie data={subjectData} dataKey="seconds" nameKey="name" innerRadius={55} outerRadius={76} paddingAngle={4} stroke="none">{subjectData.map((subject) => <Cell key={subject.id} fill={subject.color} />)}</Pie><Tooltip content={<SubjectTooltip />} /></PieChart>
              </ResponsiveContainer>
              <div className="subject-total"><strong>{formatDuration(totalSeconds)}</strong><small>TOTAL TIME</small></div>
            </div>
            <div className="subject-legend">{subjectData.map((subject) => <div key={subject.id}><i style={{ background: subject.color }} /><span>{subject.name}</span><strong>{formatDuration(subject.seconds)}</strong></div>)}</div>
          </> : <div className="empty-chart"><span>✦</span><p>Your subject breakdown will appear after your first session.</p></div>}
        </Card>
      </div>
      <div className="analytics-reflection"><span>✧</span><p><strong>Notice your pattern, not just your numbers.</strong> Rest is part of the work, too. Use these insights to find a rhythm that feels sustainable.</p></div>
    </>
  )
}

function Kpi({ icon, label, value, detail }: { icon: React.ReactNode; label: string; value: string; detail: string }) {
  return <Card className="analytics-kpi"><div className="analytics-kpi-icon">{icon}</div><span>{label}</span><strong>{value}</strong><small>{detail}</small></Card>
}

function StudyTooltip({ active, payload }: { active?: boolean; payload?: { payload: { minutes: number; date: Date } }[] }) {
  if (!active || !payload?.length) return null
  const { minutes, date } = payload[0].payload
  return <div className="chart-tooltip"><strong>{date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</strong><span>{minutes ? formatDuration(minutes * 60) : 'A day to rest'}</span></div>
}

function SubjectTooltip({ active, payload }: { active?: boolean; payload?: { payload: { name: string; seconds: number } }[] }) {
  if (!active || !payload?.length) return null
  return <div className="chart-tooltip"><strong>{payload[0].payload.name}</strong><span>{formatDuration(payload[0].payload.seconds)}</span></div>
}

function ConsistencyHeatmap({ sessions }: { sessions: ReturnType<typeof useApp>['state']['sessions'] }) {
  const days = Array.from({ length: 112 }, (_, index) => {
    const date = new Date()
    date.setDate(date.getDate() - (111 - index))
    const key = dayKey(date)
    const seconds = sessions.filter((session) => dayKey(session.startedAt) === key).reduce((sum, session) => sum + session.durationSeconds, 0)
    return { key, seconds, date }
  })
  const max = Math.max(1, ...days.map((item) => item.seconds))
  const firstDay = days[0]?.date.getDay() ?? 0
  const padded = [...Array.from({ length: firstDay }, () => null), ...days]
  const monthLabels = days.filter((day, index) => index === 0 || day.date.getMonth() !== days[index - 1].date.getMonth())
  return <div className="heatmap-scroll"><div className="heatmap-months">{monthLabels.map((day) => <span key={day.key}>{day.date.toLocaleDateString(undefined, { month: 'short' })}</span>)}</div><div className="heatmap-grid">{padded.map((day, index) => day ? <i key={day.key} title={`${day.key}: ${day.seconds ? formatDuration(day.seconds) : 'No study logged'}`} className={`heat-level-${day.seconds === 0 ? 0 : day.seconds / max > .7 ? 4 : day.seconds / max > .45 ? 3 : day.seconds / max > .2 ? 2 : 1}`} /> : <i key={`pad-${index}`} className="heat-empty" />)}</div></div>
}
