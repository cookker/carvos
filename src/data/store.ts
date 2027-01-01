import type { DayKey, Habit, HabitInput, HabitLog } from '../domain/types'

export type LogInput = Omit<HabitLog, 'updatedAt'>

/** 화면이 아는 유일한 저장소 모양. 저장 위치(IndexedDB, 나중의 Supabase)는 구현이 숨긴다 */
export interface Store {
  /** 보관한 습관도 포함해 sortOrder 순으로 준다 */
  listHabits(): Promise<Habit[]>
  addHabit(input: HabitInput): Promise<Habit>
  updateHabit(id: string, input: HabitInput): Promise<Habit>
  setArchived(id: string, archived: boolean): Promise<Habit>
  /** 완전 삭제: 그 습관의 기록도 함께 지운다 */
  deleteHabit(id: string): Promise<void>

  /** from, to 날짜를 모두 포함한다 */
  listLogs(from: DayKey, to: DayKey): Promise<HabitLog[]>
  /** (habitId, date)에 이미 기록이 있으면 덮어쓴다 */
  saveLog(input: LogInput): Promise<HabitLog>
  /** 미기록 상태로 되돌린다 */
  clearLog(habitId: string, date: DayKey): Promise<void>
}
