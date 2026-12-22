-- carvos 초기 스키마: 습관과 하루 기록 (docs/spec.md 6장)

create table public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  kind text not null check (kind in ('do', 'avoid')),
  measure text not null check (measure in ('check', 'number')),
  target numeric,
  unit text,
  schedule text not null check (schedule in ('daily', 'weekdays', 'per_week')),
  days smallint[],
  times_per_week smallint check (times_per_week between 1 and 7),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  archived_at timestamptz,
  check (measure = 'check' or target is not null),
  check (schedule <> 'weekdays' or (days is not null and cardinality(days) > 0)),
  check (schedule <> 'per_week' or times_per_week is not null)
);

create table public.logs (
  habit_id uuid not null references public.habits (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  date date not null,
  success boolean not null,
  value numeric,
  updated_at timestamptz not null default now(),
  primary key (habit_id, date)
);

create index logs_user_date_idx on public.logs (user_id, date);

-- 본인 데이터만 읽고 쓸 수 있다
alter table public.habits enable row level security;
alter table public.logs enable row level security;

create policy "own habits" on public.habits
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "own logs" on public.logs
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
