# carvos

매일 할 일(✅)과 안 할 일(🚫)을 기록하고 지켰는지 확인하는 개인용 습관 트래커. 웹·모바일·데스크톱에 설치하는 PWA.

명세: [docs/spec.md](docs/spec.md)

## 시작하기

```bash
npm install
cp .env.example .env.local   # Supabase URL과 anon key 입력
npm run dev
```

Supabase 대시보드의 SQL Editor에서 `supabase/migrations/0001_init.sql`을 실행해 테이블을 만든다.

## 명령

| 명령 | 하는 일 |
|---|---|
| `npm run dev` | 개발 서버 |
| `npm test` | 테스트 (Vitest) |
| `npm run build` | 타입 검사 + 빌드 (PWA 포함) |
| `npm run lint` | 린트 (oxlint) |

## 폴더 구조

```
src/
├── domain/      # 순수 로직: 하루 경계, 일정, 성공 판정, streak (+ 테스트)
├── data/        # Supabase 읽기·쓰기 (habits, logs)
├── lib/         # Supabase 클라이언트 등
├── hooks/       # useHabits, useTodayLogs 같은 React 훅
├── components/  # 공용 UI
└── features/
    ├── today/   # 오늘 체크 화면
    ├── habits/  # 습관 추가·수정·보관
    ├── history/ # 달력 히트맵, 지난 기록
    └── stats/   # 달성률, streak, 누적값
supabase/migrations/  # DB 스키마
docs/                 # 명세
```
