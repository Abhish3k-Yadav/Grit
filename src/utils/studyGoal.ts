export const DAILY_GOAL_HOURS = Array.from({ length: 12 }, (_, index) => index + 1)

export function normalizeDailyGoalMinutes(minutes: number): number {
  if (!Number.isFinite(minutes)) return 180
  const hours = Math.min(12, Math.max(1, Math.round(minutes / 60)))
  return hours * 60
}

export function isDailyGoalMinutes(minutes: number): boolean {
  return Number.isInteger(minutes) && minutes >= 60 && minutes <= 720 && minutes % 60 === 0
}
