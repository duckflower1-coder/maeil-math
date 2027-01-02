-- 시나몬(수학) 관리자 화면의 아이 명단: 전체 회원관리에서 시나몬 권한(mm_access)을 받은 아이만.
-- kc_students 는 시나일보와 함께 쓰는 명단이라, 그대로 보여 주면 시나일보만 승인된 아이까지 섞인다.
create or replace function public.mm_members() returns setof text
language sql stable security definer set search_path to 'public' as $$
  select distinct a.kid from mm_access a join kc_students s on s.id = a.kid
   where kc_is_parent() and a.status = 'approved' and s.active and public.in_period(a.expires_on) $$;
revoke all on function public.mm_members() from public, anon;
grant execute on function public.mm_members() to authenticated;
