import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import type { HabitInput } from '../domain/types'
import { createLocalStore } from './localStore'
import type { Store } from './store'

const reading: HabitInput = { name: '독서', kind: 'do', measure: 'number', target: 10, unit: '분', schedule: { type: 'daily' } }
const youtube: HabitInput = { ...reading, name: '유튜브', kind: 'avoid', target: 60 }

let dbName: string
let store: Store
beforeEach(() => {
  dbName = crypto.randomUUID()
  store = createLocalStore(dbName)
})

describe('습관', () => {
  it('다시 열어도 추가한 순서대로 남아 있다', async () => {
    const a = await store.addHabit(reading)
    const b = await store.addHabit(youtube)
    expect(await createLocalStore(dbName).listHabits()).toEqual([a, b])
  })

  it('수정해도 id와 순서는 그대로다', async () => {
    const a = await store.addHabit(reading)
    await store.updateHabit(a.id, { ...reading, target: 20 })
    expect(await store.listHabits()).toEqual([{ ...a, target: 20 }])
  })

  it('보관해도 기록이 남고, 보관을 풀 수 있다', async () => {
    const a = await store.addHabit(reading)
    await store.saveLog({ habitId: a.id, date: '2026-12-22', success: true, value: 15 })
    expect((await store.setArchived(a.id, true)).archivedAt).not.toBeNull()
    expect(await store.listLogs('2026-12-22', '2026-12-22')).toHaveLength(1)
    expect((await store.setArchived(a.id, false)).archivedAt).toBeNull()
  })

  it('완전 삭제하면 그 습관의 기록만 함께 지운다', async () => {
    const a = await store.addHabit(reading)
    const b = await store.addHabit(youtube)
    for (const habitId of [a.id, b.id]) await store.saveLog({ habitId, date: '2026-12-22', success: true, value: 1 })
    await store.deleteHabit(a.id)
    expect((await store.listHabits()).map((h) => h.id)).toEqual([b.id])
    expect((await store.listLogs('2026-01-01', '2026-12-31')).map((l) => l.habitId)).toEqual([b.id])
  })

  it('규칙에 어긋난 습관은 추가도 수정도 저장하지 않는다', async () => {
    const a = await store.addHabit(reading)
    await expect(store.addHabit({ ...reading, name: '' })).rejects.toThrow()
    await expect(store.updateHabit(a.id, { ...reading, name: '' })).rejects.toThrow()
    expect(await store.listHabits()).toEqual([a])
  })
})

describe('기록', () => {
  it('같은 날 다시 저장하면 덮어쓰고, 지우면 미기록이 된다', async () => {
    const { id } = await store.addHabit(reading)
    await store.saveLog({ habitId: id, date: '2026-12-22', success: false, value: 5 })
    await store.saveLog({ habitId: id, date: '2026-12-22', success: true, value: 12 })
    expect(await store.listLogs('2026-12-22', '2026-12-22')).toMatchObject([{ success: true, value: 12 }])
    await store.clearLog(id, '2026-12-22')
    expect(await store.listLogs('2026-12-22', '2026-12-22')).toEqual([])
  })

  it('기간의 양 끝 날짜를 포함한다', async () => {
    const { id } = await store.addHabit(reading)
    for (const date of ['2026-12-20', '2026-12-21', '2026-12-22', '2026-12-23'])
      await store.saveLog({ habitId: id, date, success: true, value: 10 })
    expect((await store.listLogs('2026-12-21', '2026-12-22')).map((l) => l.date)).toEqual(['2026-12-21', '2026-12-22'])
  })

  it('없는 습관에는 기록할 수 없다', async () => {
    await expect(store.saveLog({ habitId: 'nope', date: '2026-12-22', success: true, value: null })).rejects.toThrow()
  })
})
