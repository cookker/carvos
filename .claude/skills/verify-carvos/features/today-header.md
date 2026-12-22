# Today header

The top of the page shows the app name and the app's current day. The app's day starts at 02:00 local time, so from 00:00 to 01:59 the page still shows the previous date.

## Sub-features

- `header-title` shows the level-1 heading `carvos`.
- `header-date` shows `오늘 · YYYY-MM-DD` for the app's current day.
- `header-day-boundary` keeps the previous date until 01:59, then switches at 02:00.

## How to get to it (user POV)

- Open `/`. The header is the first thing on the page.

## Driving it with control.mjs

Preconditions:

- The baseline from `README.md` is in place: the app is launched and `doctor` prints `HEALTHY`.

- **Before the boundary.** Load the page at 01:30 KST. Run `node $C shot --name today-header --time 2026-12-22T01:30:00+09:00`. The ARIA snapshot contains `heading "carvos" [level=1]` and `paragraph: 오늘 · 2026-12-21`.
- **At the boundary.** Load the page at 02:00 KST. Run `node $C shot --name today-header --time 2026-12-22T02:00:00+09:00`. The ARIA snapshot contains `paragraph: 오늘 · 2026-12-22`.
- **Proof.** Report both artifact directories. Each `console.txt` has no `[pageerror]` line.

## Gotchas

- The date is computed once when the page mounts. A page left open across 02:00 does not update until it reloads, so freeze the clock before `goto`, never after.
- Without `--time`, the result depends on the machine clock and is not a proof of the boundary.
- `--tz` changes which date is shown, because the day is computed from browser-local time. Keep the default `Asia/Seoul` unless you are testing another timezone.
