import { lazy, Suspense, useMemo, useState } from 'react'
import { AppShell, type Page } from './components/layout/AppShell'
import { Analytics } from "@vercel/analytics/next"
import { useApp } from './store/AppContext'
import { dayKey, formatDuration } from './utils/time'

const Dashboard = lazy(() => import('./components/dashboard/Dashboard').then((module) => ({ default: module.Dashboard })))
const FocusTimer = lazy(() => import('./components/timer/FocusTimer').then((module) => ({ default: module.FocusTimer })))
const HabitsPage = lazy(() => import('./components/habits/HabitsPage').then((module) => ({ default: module.HabitsPage })))
const InsightsPage = lazy(() => import('./components/analytics/InsightsPage').then((module) => ({ default: module.InsightsPage })))
const SettingsPage = lazy(() => import('./components/settings/SettingsPage').then((module) => ({ default: module.SettingsPage })))

export function App() {
  const [page, setPage] = useState<Page>('overview')
  const { state } = useApp()
  const todayTime = useMemo(() => state.sessions
    .filter((session) => dayKey(session.startedAt) === dayKey())
    .reduce((sum, session) => sum + session.durationSeconds, 0), [state.sessions])

  return (
    <AppShell page={page} setPage={setPage} todayHours={formatDuration(todayTime)} displayName={state.displayName ?? ''}>
      <Suspense fallback={<div className="page-loading" role="status">Getting your space ready…</div>}>
        {page === 'overview' && <Dashboard setPage={setPage} />}
        {page === 'focus' && <FocusTimer />}
        {page === 'habits' && <HabitsPage />}
        {page === 'insights' && <InsightsPage />}
        {page === 'settings' && <SettingsPage />}
      </Suspense>
    </AppShell>
  )
}
