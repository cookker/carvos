import type { HabitInput } from './types'

/** supabase/migrations/0001_init.sql의 habits check 제약과 같은 규칙 */
export function assertValidHabit({ name, measure, target, schedule }: HabitInput): void {
  if (name.length < 1 || name.length > 100) throw new Error('습관 이름은 1~100자여야 해요')
  if (measure === 'number' && !Number.isFinite(target)) throw new Error('숫자형 습관에는 목표값이 필요해요')
  if (schedule.type === 'weekdays' && schedule.days.length === 0) throw new Error('요일을 하나 이상 골라야 해요')
  if (schedule.type === 'per_week') {
    const n = schedule.timesPerWeek
    if (!Number.isInteger(n) || n < 1 || n > 7) throw new Error('주당 횟수는 1~7이어야 해요')
  }
}
