# carvos

매일 할 일(✅)과 안 할 일(🚫)을 기록하고 지켰는지 확인하는 개인용 습관 트래커. 웹·모바일·데스크톱에 설치하는 PWA.

명세: [docs/spec.md](docs/spec.md)

## 시작하기

```bash
npm install
npm run dev
```

가입이나 서버 설정은 필요 없다. 데이터는 지금 쓰는 브라우저의 IndexedDB에 저장된다. 브라우저 데이터를 지우면 기록도 지워지고, 다른 기기나 브라우저와는 동기화되지 않는다.

`supabase/`, `src/lib/supabase.ts`, `.env.example`은 나중에 동기화를 붙일 때를 위해 남겨 둔 것이고 지금은 쓰지 않는다.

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
├── data/        # 저장소 인터페이스(Store)와 IndexedDB 구현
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
