-- 매일수학 테이블(mm_)만 권한을 줄인다. 다른 앱과 함께 쓰는 kc_ 등은 건드리지 않는다.
-- 앱이 쓰지 않는 권한 회수
revoke truncate, references, trigger on public.mm_sheets, public.mm_kids from authenticated;
revoke all on public.mm_sheets, public.mm_kids from anon, public;
-- 앱을 거치지 않고 API 로 큰 데이터를 밀어 넣지 못하게 크기 제한 (지금 가장 큰 기록은 약 6KB)
alter table public.mm_sheets
  add constraint mm_sheets_id_len check (length(id) between 1 and 64),
  add constraint mm_sheets_data_size check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 262144);
