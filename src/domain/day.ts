import { addDays, differenceInCalendarDays, format, getISODay, parseISO, startOfWeek, subHours } from 'date-fns'
import type { DayKey } from './types'

/** 이 시각 전까지는 전날로 친다 (00:00~01:59 → 전날) */
export const DAY_START_HOUR = 2

/** 지금 시각이 속한 앱의 하루 */
export function dayKeyOf(now: Date): DayKey {
  return format(subHours(now, DAY_START_HOUR), 'yyyy-MM-dd')
}

export function toDate(day: DayKey): Date {
  return parseISO(day)
}

export function shiftDay(day: DayKey, amount: number): DayKey {
  return format(addDays(toDate(day), amount), 'yyyy-MM-dd')
}

/** 1(월) ~ 7(일) */
export function weekdayOf(day: DayKey): number {
  return getISODay(toDate(day))
}

/** 그 날이 속한 주의 월요일 */
export function weekStartOf(day: DayKey): DayKey {
  return format(startOfWeek(toDate(day), { weekStartsOn: 1 }), 'yyyy-MM-dd')
}

/** 오늘과 어제만 수정할 수 있다 */
export function isEditable(day: DayKey, today: DayKey): boolean {
  const diff = differenceInCalendarDays(toDate(today), toDate(day))
  return diff === 0 || diff === 1
}
