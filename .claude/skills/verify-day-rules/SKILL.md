---
name: verify-day-rules
description: Exhaustively and property-check carvos's day rules in src/domain/day.ts — the 02:00 day boundary, the today-or-yesterday edit window, and Monday-start weeks — against every case in a stated range. Use whenever a change touches src/domain/day.ts, DAY_START_HOUR, or anything that decides which date a log belongs to or whether it can still be edited.
---

# Verify carvos day rules

## What is promised, and the harm if it breaks

- **P1 day boundary.** An instant belongs to the app day of its local wall-clock date, except 00:00–01:59, which belongs to the previous date (docs/spec.md §2). If this breaks, a late-night check-in is saved to the wrong day, and streaks break silently.
- **P2 edit window.** `isEditable(day, today)` is true exactly when `day` is `today` or the day before (spec §4). If this breaks, users can rewrite locked history or are locked out of yesterday.
- **P3 weeks.** `weekStartOf(day)` is the Monday 0–6 days before `day`, `weekdayOf` is ISO (1 = Mon … 7 = Sun), and `shiftDay(day, n)` moves by n calendar days (spec §2). If this breaks, `per_week` habits are counted against the wrong week.

## How it is checked

TypeScript has no practical code verifier, so the real functions are run against oracles built only from built-in `Date` methods, never date-fns:

| Property | Exhaustive (every case in the bound) | Random (fast-check, 20,000 runs) |
|---|---|---|
| P1 | every minute of 2026 | instants 1971–2099 |
| P2 | every `today` 2000–2100 × offsets −3…+3 | any two days 1971–2099 |
| P3 | every day 1971–2099 (`weekdayOf`, `weekStartOf`) | `shiftDay` with n in −400…400 |

The pass is valid for the `Asia/Seoul` timezone only. The run takes about 3 s.

## Run

```
npm run verify:day
```

This runs `src/domain/day.props.test.ts` with `TZ=Asia/Seoul`. `npm test` also includes the file, but in the machine's timezone. Only `verify:day` is the reference result.

Every `fc.assert` must be `await`ed inside an `async` test. fast-check v5 reports failures asynchronously, so a missing `await` lets a failing property show as passed.

## Reading a failure

- An exhaustive test prints the first failing input in plain terms, for example `Sun Nov 01 2026 01:00:00 GMT-0500: dayKeyOf=2026-11-01, expected 2026-10-31`. A random test prints `Counterexample: [...]` with the shrunk input.
- **Real bug:** the oracle matches the spec text above, and the code disagrees. Report the input, both values, and the spec section. Do not edit the oracle to agree with the code.
- **Modeling error:** the oracle misreads the spec, or a test helper is wrong. Fix the oracle, and say which spec line it now follows.
- **Intended rule change** (for example the boundary moves to 03:00): update the spec, the oracle, and this file together, then rerun the mutant check below.

## Proving the check can fail

After any edit to the test file, apply each of these breaks to `src/domain/day.ts` one at a time. Run `npm run verify:day` each time, and expect the named property to fail. Restore with `git checkout src/domain/day.ts`.

| Break | Fails |
|---|---|
| `DAY_START_HOUR = 1` | P1 (both tests) |
| `isEditable`: `diff >= 0 && diff <= 2` | P2 exhaustive |
| `weekStartsOn: 0` | P3 exhaustive |
| `addDays(toDate(day), Math.abs(amount))` | P3 `shiftDay` |

All four were caught on the sync commit below.

## Known finding (not fixed, by decision)

In timezones with daylight saving time, P1 fails on transition days. `dayKeyOf` subtracts two real hours (`subHours`), but the spec counts by the local wall clock.
- `TZ=America/New_York`, 2026-11-01 01:00 EST (after fall-back): the result is `2026-11-01`, the spec says `2026-10-31`.
- `TZ=Europe/London`, 2026-03-29 02:00 BST (after spring-forward): the result is `2026-03-28`, the spec says `2026-03-29`.

Korea has no DST, so the app's users are unaffected. The finding comes back if the app supports other timezones. Reproduce it with `TZ=America/New_York npx vitest run src/domain/day.props.test.ts`.

## Not covered

- Instants outside 1971–2099 for the random runs, and minutes outside 2026 for the exhaustive P1 run.
- Any timezone other than Asia/Seoul, apart from the finding above.
- Callers of these functions. Whether the UI and data layer actually use `dayKeyOf` and `isEditable` is a job for `verify-carvos`.

## Coverage record

- Covered code: `src/domain/day.ts`, the functions `dayKeyOf`, `DAY_START_HOUR`, `isEditable`, `weekStartOf`, `weekdayOf`, `shiftDay`, and `toDate`.
- Check file: `src/domain/day.props.test.ts`.
- **Sync commit: `22119b9`.** The verification was confirmed to describe `day.ts` as of this commit.
- If `git diff 22119b9 -- src/domain/day.ts` is not empty, recheck that the oracles still match the code and the spec. Then move this commit forward, and only after that rerun the mutant check. Use `/pstack:maintain-formal-verification-skill` for this.
