# 매일수학

아이별(7살 · 초3 · 초5) 연산 학습지와 문장제 연습 웹앱.

- **연산**: 시작 → 타이머 → 제출 → 채점, 틀린 문제는 "오답 수정 시작"으로 다시 풀기. 주간 학습 현황(100 / 오답제출 / 제출 도장).
- **문장제**: ① 문장 끊기 · 주어진 것 동그라미 · 구하는 것 밑줄 → ② 말로 식 쓰기 → ③ 숫자로 바꾸고 답·단위 쓰기.

## 구조
- `index.html` — 앱 전체(빌드 도구 없음)
- `scripts/build.mjs` — `dist/`에 복사하고 환경 변수로 `config.js` 생성
- `supabase/migrations/` — `mm_kids`(아이별 과정), `mm_sheets`(학습지) 테이블과 RLS

## 배포 (Vercel)
`main`에 푸시하면 자동 배포. 프로젝트 환경 변수:
- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY` (공개용 publishable 키)

## 계정 (신문읽기·체크리스트와 공유)
- 같은 Supabase의 **Google 로그인**과 `kc_profiles` 승인 정보를 그대로 씁니다.
- 아이 계정(체크리스트에서 부모님이 승인한 계정) → 자기 기록만 보고 씁니다.
- 부모(관리자) 계정(`kc_profiles.role = 'parent'`) → 세 아이 기록을 모두 보고, 아이별 과정을 바꿉니다.
- 승인 전 계정은 체크리스트 앱에서 승인 요청 → 부모님 승인 후 사용.
- 아이 명단·이름은 `kc_students`(family, active)를 따릅니다.
- Supabase → Authentication → URL Configuration → Redirect URLs 에 이 사이트 주소가 있어야 Google 로그인 후 돌아옵니다.
