import { openDB, type DBSchema } from 'idb'
import { assertValidHabit } from '../domain/habit'
import type { Habit, HabitLog } from '../domain/types'
import type { Store } from './store'

interface CarvosDB extends DBSchema {
  habits: { key: string; value: Habit }
  logs: { key: [habitId: string, date: string]; value: HabitLog; indexes: { date: string } }
}

/** 이 브라우저의 IndexedDB에 저장한다. 서버도 로그인도 필요 없다 */
export function createLocalStore(dbName = 'carvos'): Store {
  const opened = openDB<CarvosDB>(dbName, 1, {
    upgrade(db) {
      db.createObjectStore('habits', { keyPath: 'id' })
      db.createObjectStore('logs', { keyPath: ['habitId', 'date'] }).createIndex('date', 'date')
    },
  })

  async function changeHabit(id: string, change: Partial<Habit>): Promise<Habit> {
    const tx = (await opened).transaction('habits', 'readwrite')
    const habit = await tx.store.get(id)
    if (!habit) throw new Error(`없는 습관이에요: ${id}`)
    const next = { ...habit, ...change }
    await tx.store.put(next)
    await tx.done
    return next
  }

  return {
    async listHabits() {
      const habits = await (await opened).getAll('habits')
      return habits.sort((a, b) => a.sortOrder - b.sortOrder)
    },

    async addHabit(input) {
      assertValidHabit(input)
      const tx = (await opened).transaction('habits', 'readwrite')
      const existing = await tx.store.getAll()
      const habit: Habit = {
        ...input,
        id: crypto.randomUUID(),
        sortOrder: Math.max(-1, ...existing.map((h) => h.sortOrder)) + 1,
        createdAt: new Date().toISOString(),
        archivedAt: null,
      }
      await tx.store.add(habit)
      await tx.done
      return habit
    },

    async updateHabit(id, input) {
      assertValidHabit(input)
      return changeHabit(id, input)
    },

    setArchived(id, archived) {
      return changeHabit(id, { archivedAt: archived ? new Date().toISOString() : null })
    },

    async deleteHabit(id) {
      const tx = (await opened).transaction(['habits', 'logs'], 'readwrite')
      await tx.objectStore('habits').delete(id)
      // 배열은 모든 문자열보다 뒤에 정렬되므로 [id, []]는 이 습관의 모든 날짜를 포함한다
      await tx.objectStore('logs').delete(IDBKeyRange.bound([id], [id, []]))
      await tx.done
    },

    async listLogs(from, to) {
      if (from > to) return []
      return (await opened).getAllFromIndex('logs', 'date', IDBKeyRange.bound(from, to))
    },

    async saveLog(input) {
      const tx = (await opened).transaction(['habits', 'logs'], 'readwrite')
      if (!(await tx.objectStore('habits').get(input.habitId))) throw new Error(`없는 습관이에요: ${input.habitId}`)
      const log: HabitLog = { ...input, updatedAt: new Date().toISOString() }
      await tx.objectStore('logs').put(log)
      await tx.done
      return log
    },

    async clearLog(habitId, date) {
      await (await opened).delete('logs', [habitId, date])
    },
  }
}
