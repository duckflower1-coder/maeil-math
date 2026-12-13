-- 1~6학년 과정 + 가족 외 학생(체크리스트에서 승인된 학생)도 매일수학 사용
alter table public.mm_kids drop constraint if exists mm_kids_lv_check;
update public.mm_kids set lv = 'g1' where lv = 'k7';
alter table public.mm_kids add constraint mm_kids_lv_check check (lv in ('g1','g2','g3','g4','g5','g6'));

-- 승인된 아이 계정이면 가족이 아니어도 자기 기록만 사용 (기간이 지난 학생은 제외: kc_my_kid 규칙과 같음)
create or replace function public.mm_my_kid()
returns text language sql stable security definer set search_path = public as $$
  select p.kid
    from kc_profiles p
    join kc_students s on s.id = p.kid
   where p.id = auth.uid() and p.role = 'kid' and p.status = 'approved'
     and s.active
     and (s.family or s.expires_on is null or s.expires_on >= (now() at time zone 'Asia/Seoul')::date);
$$;
