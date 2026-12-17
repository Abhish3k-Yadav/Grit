import { motion } from 'framer-motion'
import { BarChart3, CheckSquare, ChevronDown, CircleHelp, LayoutDashboard, Settings2, Timer, Zap } from 'lucide-react'
import type { ReactNode } from 'react'

export type Page = 'overview' | 'focus' | 'habits' | 'insights' | 'settings'

const navigation: { id: Page; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'focus', label: 'Focus timer', icon: Timer },
  { id: 'habits', label: 'Habits', icon: CheckSquare },
  { id: 'insights', label: 'Insights', icon: BarChart3 },
]

interface AppShellProps {
  page: Page
  setPage: (page: Page) => void
  children: ReactNode
  todayHours: string
  displayName: string
}

export function AppShell({ page, setPage, children, todayHours, displayName }: AppShellProps) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button className="brand-lockup" onClick={() => setPage('overview')} aria-label="Grit overview">
          <span className="brand-mark"><Zap size={17} fill="currentColor" /></span>
          <span className="brand-copy"><strong>Grit</strong><small>DAILY STUDY &amp; HABIT LOG</small></span>
        </button>
        <div className="workspace-label">WORKSPACE <ChevronDown size={13} /></div>
        <nav className="side-nav" aria-label="Main navigation">
          {navigation.map(({ id, label, icon: Icon }) => (
            <button key={id} className={`nav-item ${page === id ? 'selected' : ''}`} onClick={() => setPage(id)}>
              <Icon size={17} strokeWidth={1.8} /><span>{label}</span>
              {id === 'focus' && page === 'focus' && <span className="nav-live-dot" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-quote">
            <span className="quote-mark">“</span>
            <p>You don't have to see the whole staircase. Just take the first step.</p>
            <small>— MARTIN LUTHER KING JR.</small>
          </div>
          <button className={`nav-item ${page === 'settings' ? 'selected' : ''}`} onClick={() => setPage('settings')}>
            <Settings2 size={17} strokeWidth={1.8} /><span>Settings</span>
          </button>
          <button className="help-link" onClick={() => setPage('settings')}><CircleHelp size={15} /> Help &amp; feedback</button>
        </div>
        <button className="profile-strip" onClick={() => setPage('settings')} aria-label="Edit your personal name">
          <div className="avatar">{displayName.trim().charAt(0).toUpperCase() || 'G'}</div><div><strong>{displayName.trim() || 'Your space'}</strong><small>Edit your name</small></div>
          <span className="local-indicator" title="Your data stays on this device" />
        </button>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div className="mobile-brand"><span className="brand-mark"><Zap size={15} fill="currentColor" /></span><strong>Grit</strong></div>
          <div className="breadcrumb">Your space <span>/</span> <strong>{navigation.find((item) => item.id === page)?.label ?? 'Settings'}</strong></div>
          <div className="topbar-right">
            <span className="privacy-chip"><span /> LOCAL &amp; PRIVATE</span>
            <div className="today-pill"><span className="today-pill-label">TODAY</span><strong>{todayHours}</strong><small>focused</small></div>
          </div>
        </header>
        <motion.div
          key={page}
          className="page-content"
          initial={{ opacity: 0, y: 7 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
        >
          {children}
        </motion.div>
        <nav className="mobile-nav" aria-label="Mobile navigation">
          {navigation.map(({ id, label, icon: Icon }) => (
            <button key={id} className={page === id ? 'active' : ''} onClick={() => setPage(id)} aria-label={label}>
              <Icon size={19} /><span>{label === 'Overview' ? 'Home' : label === 'Focus timer' ? 'Focus' : label}</span>
            </button>
          ))}
          <button className={page === 'settings' ? 'active' : ''} onClick={() => setPage('settings')} aria-label="Settings">
            <Settings2 size={19} /><span>Settings</span>
          </button>
        </nav>
      </main>
    </div>
  )
}
