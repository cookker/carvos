# Supabase setup notice

When the app has no Supabase URL or anon key, it shows an amber notice under the header telling the user to copy `.env.example` to `.env.local` and fill in the values. When both values are set, the notice does not appear.

## Sub-features

- `notice-shown` shows the notice when the config is missing.
- `notice-hidden` hides the notice when the config is present.

## How to get to it (user POV)

- Open `/` on a checkout with no `.env.local`, or one with empty values.

## Driving it with control.mjs

Preconditions:

- `notice-shown`: launched with `node $C launch --no-supabase`, and `doctor` prints `HEALTHY`.
- `notice-hidden`: `.env.local` holds real values, the app is launched with plain `node $C launch`, and `doctor` shows `"envLocal": "present"`.

- **Shown.** Load the page. Run `node $C shot --name notice-shown`. The ARIA snapshot contains `text: Supabase 설정이 아직 없어요.`, `code: .env.example`, and `code: .env.local`.
- **Hidden.** Load the page with config present. Run `node $C shot --name notice-hidden`. The ARIA snapshot has the heading and the date paragraph, but no `Supabase 설정이 아직 없어요.` text.

## Gotchas

- `notice-hidden` is unreachable until the user creates a Supabase project and `.env.local`. Report it as skipped with that reason, and never write fake values to make it pass.
- A plain `launch` reads `.env.local` if it exists. Use `--no-supabase` whenever the notice must show, whatever the checkout holds.
