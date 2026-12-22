# carvos verification map

This directory is the maintained source for verifying carvos's user-facing behavior. Read this index before driving the app, then use the matching feature file as the recipe.

## Baseline preconditions

- Start the app with `node $C launch --no-supabase`, where `$C` is `.claude/skills/verify-carvos/scripts/control.mjs`.
- `node $C doctor` prints `HEALTHY`, and its `gitHead` matches the commit under test.
- Never drive an instance this run did not start.

## Driving conventions

- Use `node $C shot --name <feature-id>` and the options in each feature file.
- Give every time-dependent check an explicit `--time` with a `+09:00` offset.
- Assert on ARIA snapshot text, not pixels.

## Proof and skip reporting

- Report the feature ID, the command, and the artifact directory for every proof.
- Report an unreachable path with the attempted command and the unmet precondition.
- Do not report a skipped entry point as verified through a different path.

## Feature entry contract

Each feature file starts with an H1 title and one paragraph describing the user-visible behavior. It then uses exactly four H2 sections in this order: `Sub-features`, `How to get to it (user POV)`, `Driving it with control.mjs`, and `Gotchas`.

## Features

- [Today header](./today-header.md) covers the app title and today's date, which changes at 02:00 rather than midnight.
- [Supabase setup notice](./supabase-setup-notice.md) covers the banner shown when sync is not configured.

Not mapped yet: the today checklist, habit editing, history, and stats. They have no UI yet (`src/features/*` are empty). Add a file for each one when it ships.
