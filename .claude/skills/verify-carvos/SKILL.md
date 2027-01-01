---
name: verify-carvos
description: Drive the carvos habit-tracker web app (Vite + React PWA) in headless Chrome the way a user does, and capture proof (ARIA snapshot, screenshot, console log). Use to prove a UI change works, to check what a screen shows at a fixed clock time (e.g. the 02:00 day boundary), or before claiming any user-facing carvos feature is done.
---

# Verify carvos

The user surface is the web app at `/`, a single page for now. Data lives in the browser's IndexedDB (database `carvos`, stores `habits` and `logs`). There is no backend. Every command below runs from the repo root.

`C=.claude/skills/verify-carvos/scripts/control.mjs` (shorthand for this file)

## Static gate

Run these before driving the app. A failing gate is reported as the result, and the app is not driven.

```
npm test && npm run lint && npm run build
```

## Launch

```
node $C launch
```

- This starts the Vite dev server at `http://127.0.0.1:5199` (`--strictPort`) in its own process group. It writes `.verify/run/vite.pid` and `.verify/run/vite.log`.
- It uses `scripts/vite.verify.config.mjs`, the app's config with its cache in `.verify/vite-cache`. Without the separate cache, Vite refuses to start while the user's `npm run dev` is running.
- Ready means the command printed `ready http://127.0.0.1:5199 ...`. That line is printed only after the page HTML is served and `src/main.tsx` compiles.
- Each `shot` uses a fresh browser context, so IndexedDB starts empty and the user's own data is never touched.
- Launch refuses when port 5199 is held by a process the harness did not start. Set `CARVOS_VERIFY_PORT=<port>` for a second instance. Never drive the user's own `npm run dev` on 5173.

## Doctor

```
node $C doctor
```

This is read-only. It prints JSON, then `HEALTHY` (exit 0) or `UNHEALTHY` (exit 1). Healthy means the pid is alive, the pid owns the port's process group, and the URL serves the app shell. `gitHead` shows which commit is running. Run it first whenever anything looks off.

## Drive

```
node $C shot --name <feature-id> [--path /] [--time 2026-12-22T01:30:00+09:00] [--tz Asia/Seoul]
```

- This opens headless Google Chrome through `playwright-core` (`channel: 'chrome'`, so no browser download is needed).
- Timezone defaults to `Asia/Seoul` and locale to `ko-KR`. Service workers are blocked.
- It waits for the level-1 heading `carvos`, then prints the page's ARIA snapshot to stdout.
- `--time` freezes the page clock with `page.clock.setFixedTime`. Use it for anything that depends on "today". Always give an explicit offset (`+09:00`).
- Prefer ARIA roles and names as handles: heading `carvos`, the paragraph text `오늘 · <YYYY-MM-DD>`.
- For an interaction (click, fill), extend `shot` or write a one-off Playwright script in the scratchpad. Use `getByRole(...)` with the same launch options, and save its artifacts under `.verify/artifacts/`.

## Evidence

Each `shot` writes `.verify/artifacts/<timestamp>-<name>/` with these files:
- `page.aria.txt`: the ARIA snapshot. This is the primary proof.
- `page.png`: a full-page screenshot.
- `console.txt`: console messages and page errors. Any `[pageerror]` fails the proof.
- `meta.json`: url, frozen time, timezone.

Proof standards:
- Drive the real page. Never use a test-only route.
- A behavior that depends on time needs two shots, one on each side of the boundary.
- A data change needs a second read-only view of the stored value: reload the page in the same browser context and check the value is still shown. No screen reads or writes habits yet, so until one does, storage is covered only by `src/data/localStore.test.ts`. Say so in the report.

## Cleanup

```
node $C stop
```

This kills the process group recorded in the pid file and deletes `.verify/run/`. `.verify/artifacts/` is kept. Never kill by process name. If `stop` says `nothing running` while doctor shows a port owner, that process is not ours, so leave it alone. `.verify/` is gitignored.

## Feature map

`features/README.md` indexes the user-facing features and how to prove each one. Update it with `/pstack:maintain-verification-skill` when screens change.
