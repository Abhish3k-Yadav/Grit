export interface StudySession {
  id: string
  subjectId: string
  startedAt: number
  endedAt: number
  durationSeconds: number
  note?: string
}

export interface Habit {
  id: string
  name: string
  icon: string
  color: string
  completions: string[]
  frictionNote: string
}

export interface Subject {
  id: string
  name: string
  color: string
}

export interface ActiveTimer {
  subjectId: string
  startedAt: number
  accumulatedMs: number
  resumedAt: number | null
  targetSeconds: number
}

export interface GritState {
  sessions: StudySession[]
  habits: Habit[]
  subjects: Subject[]
  activeTimer: ActiveTimer | null
  dailyGoalMinutes: number
  demoData: boolean
  displayName: string
}

export type AppAction =
  | { type: 'START_TIMER'; subjectId: string; targetSeconds: number; now: number }
  | { type: 'PAUSE_TIMER'; elapsedMs: number }
  | { type: 'RESUME_TIMER'; now: number }
  | { type: 'FINISH_TIMER'; elapsedMs: number; now: number }
  | { type: 'CANCEL_TIMER' }
  | { type: 'ADD_SESSION'; session: StudySession }
  | { type: 'UPDATE_SESSION'; session: StudySession }
  | { type: 'DELETE_SESSION'; sessionId: string }
  | { type: 'ADD_HABIT'; habit: Habit }
  | { type: 'TOGGLE_HABIT'; habitId: string; dayKey: string }
  | { type: 'UPDATE_FRICTION'; habitId: string; note: string }
  | { type: 'ADD_SUBJECT'; subject: Subject }
  | { type: 'UPDATE_SUBJECT'; subject: Subject }
  | { type: 'DELETE_SUBJECT'; subjectId: string }
  | { type: 'SET_GOAL'; minutes: number }
  | { type: 'SET_DISPLAY_NAME'; name: string }
  | { type: 'IMPORT_STATE'; state: GritState }
  | { type: 'LOAD_DEMO'; state: GritState }
  | { type: 'CLEAR_DEMO' }
  | { type: 'CLEAR_ALL' }

