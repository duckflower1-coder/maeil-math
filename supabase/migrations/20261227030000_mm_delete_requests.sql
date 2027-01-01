-- 계정·기록 삭제 요청 (Google Play 계정 삭제 요건). 실제 삭제는 관리자가 확인한 뒤 한다.
create table if not exists public.mm_delete_requests (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.mm_delete_requests enable row level security;
revoke all on public.mm_delete_requests from anon, public, authenticated;
grant select, delete on public.mm_delete_requests to authenticated;
grant insert (user_id) on public.mm_delete_requests to authenticated;
create policy mm_delreq_insert on public.mm_delete_requests for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy mm_delreq_select on public.mm_delete_requests for select to authenticated
  using (user_id = (select auth.uid()) or (select public.kc_is_parent()));
create policy mm_delreq_delete on public.mm_delete_requests for delete to authenticated
  using (user_id = (select auth.uid()));
