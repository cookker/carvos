import { describe, expect, it } from 'vitest'
import { dayKeyOf, isEditable, shiftDay, weekdayOf, weekStartOf } from './day'

describe('dayKeyOf — 새벽 2시 기준', () => {
  it('새벽 1시 59분은 전날', () => {
    expect(dayKeyOf(new Date(2026, 11, 15, 1, 59))).toBe('2026-12-14')
  })
  it('새벽 2시부터는 당일', () => {
    expect(dayKeyOf(new Date(2026, 11, 15, 2, 0))).toBe('2026-12-15')
  })
  it('밤 11시는 당일', () => {
    expect(dayKeyOf(new Date(2026, 11, 15, 23, 0))).toBe('2026-12-15')
  })
  it('1월 1일 새벽 1시는 전년도 12월 31일', () => {
    expect(dayKeyOf(new Date(2027, 0, 1, 1, 0))).toBe('2026-12-31')
  })
})

describe('주 — 월요일 시작', () => {
  it('2026-12-15(화)의 주는 12-14(월)부터', () => {
    expect(weekdayOf('2026-12-15')).toBe(2)
    expect(weekStartOf('2026-12-15')).toBe('2026-12-14')
  })
  it('일요일은 그 주의 마지막 날', () => {
    expect(weekdayOf('2026-12-20')).toBe(7)
    expect(weekStartOf('2026-12-20')).toBe('2026-12-14')
  })
})

describe('isEditable — 오늘과 어제만', () => {
  const today = '2026-12-15'
  it('오늘·어제는 수정 가능', () => {
    expect(isEditable(today, today)).toBe(true)
    expect(isEditable(shiftDay(today, -1), today)).toBe(true)
  })
  it('그저께와 미래는 수정 불가', () => {
    expect(isEditable(shiftDay(today, -2), today)).toBe(false)
    expect(isEditable(shiftDay(today, 1), today)).toBe(false)
  })
})
