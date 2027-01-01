/** 'YYYY-MM-DD' — 새벽 2시 기준으로 계산한 "앱의 하루" */
export type DayKey = string

export type HabitKind = 'do' | 'avoid'
export type HabitMeasure = 'check' | 'number'

export type HabitSchedule =
  | { type: 'daily' }
  /** 1(월) ~ 7(일) */
  | { type: 'weekdays'; days: number[] }
  | { type: 'per_week'; timesPerWeek: number }

export type Habit = {
  id: string
  name: string
  kind: HabitKind
  measure: HabitMeasure
  /** number형: 할 일이면 목표(이상), 안 할 일이면 한도(이하) */
  target: number | null
  unit: string | null
  schedule: HabitSchedule
  sortOrder: number
  createdAt: string
  archivedAt: string | null
}

/** 사용자가 정하는 값. 나머지는 저장할 때 채운다 */
export type HabitInput = Pick<Habit, 'name' | 'kind' | 'measure' | 'target' | 'unit' | 'schedule'>

export type HabitLog = {
  habitId: string
  date: DayKey
  success: boolean
  value: number | null
  updatedAt: string
}
