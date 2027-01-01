import { createLocalStore } from './localStore'

/** 앱 전체가 쓰는 저장소. 저장 위치를 바꿀 때는 이 줄만 바꾼다 */
export const store = createLocalStore()
