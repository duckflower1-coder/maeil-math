-- 매일수학을 신문읽기·체크리스트(kc_) 계정과 연결한다.
-- 같은 Supabase의 Google 로그인 + kc_profiles 승인 정보를 그대로 쓴다.
--   · 아이 계정(kc_profiles.role='kid', 승인됨) → 자기 kid 기록만
--   · 부모(관리자) 계정(kc_is_parent()) → 모든 아이 기록
-- 아이 명단은 kc_students(family=true, active)에서 가져오고, 매일수학 과정(7살/초3/초5)만 mm_kids에 둔다.

-- 로그인한 아이의 kid (가족 아이만)
create or replace function public.mm_my_kid()
returns text language sql stable security definer set search_path = public as $$
  select p.kid
    from kc_profiles p
    join kc_students s on s.id = p.kid
   where p.id = auth.uid() and p.role = 'kid' and p.status = 'approved'
     and s.active and s.family;
$$;
revoke all on function public.mm_my_kid() from public, anon;
grant execute on function public.mm_my_kid() to authenticated;

-- 아이별 매일수학 과정
create table if not exists public.mm_kids (
  kid text primary key references public.kc_students(id) on delete cascade,
  lv text not null check (lv in ('k7','g3','g5')),
  updated_at timestamptz not null default now()
);
alter table public.mm_kids enable row level security;
create policy "mm_kids: 조회" on public.mm_kids for select to authenticated
  using (kc_is_parent() or kid = mm_my_kid());
create policy "mm_kids: 부모 관리" on public.mm_kids for all to authenticated
  using (kc_is_parent()) with check (kc_is_parent());
revoke all on public.mm_kids from anon;
grant select, insert, update, delete on public.mm_kids to authenticated;

-- 예전 부모 한 명 단위 설정은 더 이상 쓰지 않는다 (비어 있음)
drop table if exists public.mm_settings;

-- 학습지: 아이는 자기 것만, 부모는 전부
drop policy if exists "mm_sheets: 본인" on public.mm_sheets;
alter table public.mm_sheets
  add constraint mm_sheets_kid_fkey foreign key (kid) references public.kc_students(id) on delete cascade;
drop index if exists public.mm_sheets_owner_date_idx;
create index if not exists mm_sheets_kid_date_idx on public.mm_sheets (kid, sheet_date);

create policy "mm_sheets: 조회" on public.mm_sheets for select to authenticated
  using (kc_is_parent() or kid = mm_my_kid());
create policy "mm_sheets: 쓰기" on public.mm_sheets for insert to authenticated
  with check (kc_is_parent() or kid = mm_my_kid());
create policy "mm_sheets: 고치기" on public.mm_sheets for update to authenticated
  using (kc_is_parent() or kid = mm_my_kid()) with check (kc_is_parent() or kid = mm_my_kid());
create policy "mm_sheets: 지우기" on public.mm_sheets for delete to authenticated
  using (kc_is_parent());
