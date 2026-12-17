import { createContext, useContext, useEffect, useMemo, useReducer, type Dispatch, type ReactNode } from 'react'
import type { AppAction, GritState } from '../types'
import { initialState } from '../utils/seedData'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { isDailyGoalMinutes, normalizeDailyGoalMinutes } from '../utils/studyGoal'

const STORAGE_KEY = 'grit_state_v1'

function reducer(state: GritState, action: AppAction): GritState {
  switch (action.type) {
    case 'START_TIMER':
      return { ...state, activeTimer: { subjectId: action.subjectId, startedAt: action.now, accumulatedMs: 0, resumedAt: action.now, targetSeconds: action.targetSeconds } }
    case 'PAUSE_TIMER':
      return state.activeTimer
        ? { ...state, activeTimer: { ...state.activeTimer, accumulatedMs: action.elapsedMs, resumedAt: null } }
        : state
    case 'RESUME_TIMER':
      return state.activeTimer
        ? { ...state, activeTimer: { ...state.activeTimer, resumedAt: action.now } }
        : state
    case 'FINISH_TIMER': {
      if (!state.activeTimer) return state
      const timer = state.activeTimer
      const durationSeconds = Math.max(0, Math.floor(action.elapsedMs / 1000))
      return {
        ...state,
        activeTimer: null,
        sessions: [...state.sessions, {
          id: crypto.randomUUID(),
          subjectId: timer.subjectId,
          startedAt: timer.startedAt,
          endedAt: action.now,
          durationSeconds,
        }],
      }
    }
    case 'CANCEL_TIMER':
      return { ...state, activeTimer: null }
    case 'ADD_SESSION':
      return state.subjects.some((subject) => subject.id === action.session.subjectId)
        ? { ...state, sessions: [...state.sessions, action.session] }
        : state
    case 'UPDATE_SESSION':
      return state.subjects.some((subject) => subject.id === action.session.subjectId)
        ? { ...state, sessions: state.sessions.map((session) => session.id === action.session.id ? action.session : session) }
        : state
    case 'DELETE_SESSION':
      return { ...state, sessions: state.sessions.filter((session) => session.id !== action.sessionId) }
    case 'ADD_HABIT':
      return { ...state, habits: [...state.habits, action.habit] }
    case 'TOGGLE_HABIT': {
      const habit = state.habits.find((item) => item.id === action.habitId)
      if (!habit) return state
      const hasDay = habit.completions.includes(action.dayKey)
      return {
        ...state,
        habits: state.habits.map((item) => item.id === action.habitId
          ? { ...item, completions: hasDay ? item.completions.filter((date) => date !== action.dayKey) : [...item.completions, action.dayKey] }
          : item),
      }
    }
    case 'UPDATE_FRICTION':
      return { ...state, habits: state.habits.map((habit) => habit.id === action.habitId ? { ...habit, frictionNote: action.note } : habit) }
    case 'ADD_SUBJECT':
      return { ...state, subjects: [...state.subjects, action.subject] }
    case 'UPDATE_SUBJECT':
      return { ...state, subjects: state.subjects.map((subject) => subject.id === action.subject.id ? action.subject : subject) }
    case 'DELETE_SUBJECT':
      if (state.activeTimer?.subjectId === action.subjectId) return state
      return {
        ...state,
        subjects: state.subjects.filter((subject) => subject.id !== action.subjectId),
        sessions: state.sessions.filter((session) => session.subjectId !== action.subjectId),
      }
    case 'SET_GOAL':
      return isDailyGoalMinutes(action.minutes)
        ? { ...state, dailyGoalMinutes: action.minutes }
        : state
    case 'SET_DISPLAY_NAME':
      return { ...state, displayName: action.name }
    case 'IMPORT_STATE':
      return { ...action.state, demoData: false, dailyGoalMinutes: normalizeDailyGoalMinutes(action.state.dailyGoalMinutes) }
    case 'LOAD_DEMO':
      return { ...action.state, displayName: state.displayName ?? '', dailyGoalMinutes: normalizeDailyGoalMinutes(action.state.dailyGoalMinutes) }
    case 'CLEAR_DEMO':
      return { ...initialState, habits: state.habits.map((habit) => ({ ...habit, completions: [] })), subjects: state.subjects, dailyGoalMinutes: state.dailyGoalMinutes, displayName: state.displayName ?? '' }
    case 'CLEAR_ALL':
      return initialState
    default:
      return state
  }
}

interface AppContextValue {
  state: GritState
  dispatch: Dispatch<AppAction>
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [savedState, setSavedState] = useLocalStorage<GritState>(STORAGE_KEY, initialState)
  const [state, dispatch] = useReducer(reducer, {
    ...savedState,
    dailyGoalMinutes: normalizeDailyGoalMinutes(savedState.dailyGoalMinutes),
  })

  useEffect(() => setSavedState(state), [state, setSavedState])

  const value = useMemo(() => ({ state, dispatch }), [state])
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used within AppProvider')
  return context
}
