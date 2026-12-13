-- 매일수학: 아이 설정과 학습지 기록. 로그인한 부모 계정(owner)만 자기 데이터에 접근.
create table if not exists public.mm_settings (
  owner uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  kids jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);
create table if not exists public.mm_sheets (
  id text primary key,
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kid text not null,
  mode text not null check (mode in ('calc','word')),
  sheet_date date not null,
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists mm_sheets_owner_date_idx on public.mm_sheets (owner, sheet_date);

alter table public.mm_settings enable row level security;
alter table public.mm_sheets enable row level security;

create policy "mm_settings: 본인" on public.mm_settings for all to authenticated
  using (owner = (select auth.uid())) with check (owner = (select auth.uid()));
create policy "mm_sheets: 본인" on public.mm_sheets for all to authenticated
  using (owner = (select auth.uid())) with check (owner = (select auth.uid()));

revoke all on public.mm_settings, public.mm_sheets from anon;
grant select, insert, update, delete on public.mm_settings, public.mm_sheets to authenticated;
