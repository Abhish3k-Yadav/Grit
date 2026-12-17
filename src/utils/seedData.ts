import type { GritState } from '../types'
import { dayKey } from './time'

export const initialState: GritState = {
  sessions: [],
  habits: [
    { id: 'phone-free-morning', name: 'Phone-free morning', icon: 'Sun', color: '#d9a441', completions: [], frictionNote: '' },
    { id: 'read-10-pages', name: 'Read 10 pages', icon: 'BookOpen', color: '#809b78', completions: [], frictionNote: '' },
    { id: 'move-your-body', name: 'Move your body', icon: 'Footprints', color: '#c78669', completions: [], frictionNote: '' },
  ],
  subjects: [
    { id: 'deep-work', name: 'Deep work', color: '#75916d' },
    { id: 'reading', name: 'Reading', color: '#d4a84e' },
    { id: 'coding', name: 'Coding', color: '#8a83bb' },
  ],
  activeTimer: null,
  dailyGoalMinutes: 180,
  demoData: false,
  displayName: '',
}

export function makeDemoState(): GritState {
  const subjects = initialState.subjects
  const sessions: GritState['sessions'] = []
  for (let offset = 13; offset >= 0; offset -= 1) {
    const date = new Date()
    date.setDate(date.getDate() - offset)
    if (offset % 4 === 1) continue
    const count = offset % 3 === 0 ? 2 : 1
    for (let index = 0; index < count; index += 1) {
      const started = new Date(date)
      started.setHours(9 + index * 3, 10 + (offset % 5) * 7, 0, 0)
      const minutes = 28 + ((offset * 13 + index * 17) % 46)
      sessions.push({
        id: `demo-${dayKey(date)}-${index}`,
        subjectId: subjects[(offset + index) % subjects.length].id,
        startedAt: started.getTime(),
        endedAt: started.getTime() + minutes * 60_000,
        durationSeconds: minutes * 60,
      })
    }
  }
  const today = dayKey()
  return {
    ...initialState,
    demoData: true,
    sessions,
    habits: initialState.habits.map((habit, index) => ({
      ...habit,
      completions: sessions.filter((_, sessionIndex) => sessionIndex % (index + 2) === 0)
        .map((session) => dayKey(session.startedAt)),
    })).map((habit) => ({ ...habit, completions: [...new Set([...habit.completions, today])] })),
  }
}
