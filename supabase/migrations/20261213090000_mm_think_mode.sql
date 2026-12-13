-- 최상위 사고력(하루 1문제) 기록을 mm_sheets 에 mode='think' 로 저장
alter table public.mm_sheets drop constraint mm_sheets_mode_check;
alter table public.mm_sheets add constraint mm_sheets_mode_check check (mode in ('calc','word','think'));
