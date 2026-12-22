// Property checks for src/domain/day.ts. See .claude/skills/verify-day-rules/SKILL.md.
// The oracles below use only built-in Date methods, never date-fns, so they do not repeat the code under test.
import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { dayKeyOf, isEditable, shiftDay, weekdayOf, weekStartOf } from './day'

const pad = (n: number) => String(n).padStart(2, '0')
const keyOfLocal = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

/** Spec 2: the day changes at 02:00 on the local wall clock. 00:00–01:59 belongs to the previous date. */
function expectedDayKey(t: Date): string {
  if (t.getHours() >= 2) return keyOfLocal(t)
  return keyOfLocal(new Date(t.getFullYear(), t.getMonth(), t.getDate() - 1))
}

/** Every calendar day from `from` to `to`, built with local Date arithmetic. */
function* daysBetween(from: [number, number, number], to: [number, number, number]) {
  const end = new Date(to[0], to[1] - 1, to[2]).getTime()
  for (let d = new Date(from[0], from[1] - 1, from[2]); d.getTime() <= end; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1))
    yield keyOfLocal(d)
}

const MIN = 60_000
const instant = fc.date({ min: new Date('1971-01-01T00:00:00Z'), max: new Date('2099-12-31T00:00:00Z'), noInvalidDate: true })
const dayKey = instant.map(keyOfLocal)

describe(`P1 day boundary at 02:00 (TZ=${Intl.DateTimeFormat().resolvedOptions().timeZone})`, () => {
  it('every minute of 2026 maps to the expected app day', () => {
    const start = new Date(2026, 0, 1).getTime()
    const end = new Date(2027, 0, 1).getTime()
    for (let ms = start; ms < end; ms += MIN) {
      const t = new Date(ms)
      if (dayKeyOf(t) !== expectedDayKey(t)) expect.fail(`${t.toString()}: dayKeyOf=${dayKeyOf(t)}, expected ${expectedDayKey(t)}`)
    }
  })

  it('random instants 1971–2099 map to the expected app day', async () => {
    await fc.assert(fc.property(instant, (t) => dayKeyOf(t) === expectedDayKey(t)), { numRuns: 20_000 })
  })
})

describe('P2 only today and yesterday are editable', () => {
  it('for every today in 2000–2100, exactly today and the day before are editable within ±3 days', () => {
    for (const today of daysBetween([2000, 1, 1], [2100, 12, 31])) {
      const t = new Date(`${today}T12:00:00`)
      for (let k = -3; k <= 3; k++) {
        const d = keyOfLocal(new Date(t.getFullYear(), t.getMonth(), t.getDate() + k))
        if (isEditable(d, today) !== (k === 0 || k === -1)) expect.fail(`today=${today}, day=${d} (offset ${k}): isEditable=${isEditable(d, today)}`)
      }
    }
  })

  it('random pairs of days: editable iff day is today or yesterday', async () => {
    await fc.assert(
      fc.property(dayKey, dayKey, (day, today) => {
        const t = new Date(`${today}T12:00:00`)
        const yesterday = keyOfLocal(new Date(t.getFullYear(), t.getMonth(), t.getDate() - 1))
        return isEditable(day, today) === (day === today || day === yesterday)
      }),
      { numRuns: 20_000 },
    )
  })
})

describe('P3 weeks start on Monday', () => {
  it('for every day 1971–2099, its week start is the Monday 0–6 days before it', () => {
    for (const day of daysBetween([1971, 1, 1], [2099, 12, 31])) {
      const t = new Date(`${day}T12:00:00`)
      const isoWeekday = ((t.getDay() + 6) % 7) + 1
      const monday = keyOfLocal(new Date(t.getFullYear(), t.getMonth(), t.getDate() - (isoWeekday - 1)))
      if (weekdayOf(day) !== isoWeekday) expect.fail(`${day}: weekdayOf=${weekdayOf(day)}, expected ${isoWeekday}`)
      if (weekStartOf(day) !== monday) expect.fail(`${day}: weekStartOf=${weekStartOf(day)}, expected ${monday}`)
    }
  })

  it('shiftDay moves by whole calendar days', async () => {
    await fc.assert(
      fc.property(dayKey, fc.integer({ min: -400, max: 400 }), (day, n) => {
        const t = new Date(`${day}T12:00:00`)
        return shiftDay(day, n) === keyOfLocal(new Date(t.getFullYear(), t.getMonth(), t.getDate() + n))
      }),
      { numRuns: 20_000 },
    )
  })
})
