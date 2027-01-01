import { describe, expect, it } from 'vitest'
import { assertValidHabit } from './habit'
import type { HabitInput } from './types'

const reading: HabitInput = { name: '독서', kind: 'do', measure: 'number', target: 10, unit: '분', schedule: { type: 'daily' } }

describe('assertValidHabit', () => {
  it.each<[string, Partial<HabitInput>]>([
    ['100자 이름', { name: '가'.repeat(100) }],
    ['목표 없는 체크형', { measure: 'check', target: null }],
    ['주 1회', { schedule: { type: 'per_week', timesPerWeek: 1 } }],
    ['주 7회', { schedule: { type: 'per_week', timesPerWeek: 7 } }],
  ])('%s: 허용', (_, change) => {
    expect(() => assertValidHabit({ ...reading, ...change })).not.toThrow()
  })

  it.each<[string, Partial<HabitInput>]>([
    ['빈 이름', { name: '' }],
    ['101자 이름', { name: '가'.repeat(101) }],
    ['목표 없는 숫자형', { target: null }],
    ['요일 없는 요일 일정', { schedule: { type: 'weekdays', days: [] } }],
    ['주 0회', { schedule: { type: 'per_week', timesPerWeek: 0 } }],
    ['주 8회', { schedule: { type: 'per_week', timesPerWeek: 8 } }],
  ])('%s: 거절', (_, change) => {
    expect(() => assertValidHabit({ ...reading, ...change })).toThrow()
  })
})
