# 매일수학

아이별(7살 · 초3 · 초5) 연산 학습지와 문장제 연습 웹앱.

- **연산**: 시작 → 타이머 → 제출 → 채점, 틀린 문제는 "오답 수정 시작"으로 다시 풀기. 주간 학습 현황(100 / 오답제출 / 제출 도장).
- **문장제**: ① 문장 끊기 · 주어진 것 동그라미 · 구하는 것 밑줄 → ② 말로 식 쓰기 → ③ 숫자로 바꾸고 답·단위 쓰기.

## 구조
- `index.html` — 앱 전체(빌드 도구 없음)
- `scripts/build.mjs` — `dist/`에 복사하고 환경 변수로 `config.js` 생성
- `supabase/migrations/` — `mm_settings`, `mm_sheets` 테이블과 RLS(로그인한 본인 데이터만)

## 배포 (Vercel)
`main`에 푸시하면 자동 배포. 프로젝트 환경 변수:
- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY` (공개용 publishable 키)

로그인은 Supabase 이메일·비밀번호 계정(부모님 계정)으로 한 번 하면 기기에 유지됩니다.
