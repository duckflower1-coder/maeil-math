# 시나몬(수학)

초등 1~6학년 연산 학습지와 문장제·사고력 연습 웹앱. 학년별 1·2학기 교육과정 단원 순서대로 단계가 나뉘어 있고(1학년 27 · 2학년 13 · 3학년 37 · 4학년 29 · 5학년 37 · 6학년 22단계), 문제와 정답은 앱이 직접 만들어요.

- **연산**: 하루 80문제 목표. 문제 유형은 아이가 고르지 않고 진도표 순서(쉬운 것 → 어려운 것)대로 자동으로 나와요. 처음 제출 정답률 90% 이상 학습지 2장 연속이면 다음 단계. 시작 → 타이머 → 제출 → 채점, 틀린 문제는 "오답 수정 시작"으로 다시 풀기. 필기(펜·부분 지우개·모두 지우기).
- **최상위 사고력**: 하루 1문제(직접 만든 사고력 문제). 틀리면 힌트, 두 번 틀리면 풀이 보기.
- **관리자(부모) 오답 분석**: 학습지마다 제출 순서별 답안 그대로 보기, 문제별로 쓴 답과 실수 유형, 주간 정답률.
- **문장제**: ① 문장 끊기 · 주어진 것 동그라미 · 구하는 것 밑줄 → ② 말로 식 쓰기 → ③ 숫자로 바꾸고 답·단위 쓰기.

## 구조
- `src/index.html`, `src/shell.js`, `src/styles.css`: 누구나 받는 부분. 로그인, 승인 확인, 앱 설치 안내만 있어요.
- `src/install.html`, `src/install.js`: 앱 설치 전용 페이지 `/install`. 로그인 전에 주소로 들어온 사람도 여기로 와요(`/?web=1`은 제외).
- `src/guide.html`, `src/guide.js`: 사람들에게 보내는 그림 설치 안내 `/guide`
- `src/app.js`: 앱 본체(문제 생성·채점·기록). 공개 파일로 배포하지 않아요.
- `server/app.mjs`: `GET /api/app`. 로그인 토큰으로 부모이거나 승인된 아이인지 확인한 뒤에만 앱 본체를 내려줘요.
- `public/`: 앱 아이콘과 `manifest.webmanifest` (바탕화면 앱 설치)
- `scripts/build.mjs`: 코드를 난독화하고 `.vercel/output`(Build Output API)을 만들어요. 보안 헤더(CSP 등)도 여기 있어요.
- `supabase/migrations/`: `mm_kids`(아이별 과정), `mm_sheets`(학습지) 테이블과 RLS

## 보안
- 브라우저에 보이는 Supabase publishable 키는 공개용이에요. 데이터는 RLS가 지켜요: 로그인 안 하면 접근 불가, 아이는 자기 기록만, 부모만 전체.
- 승인되지 않은 사람은 앱 코드를 받을 수 없어요. 승인된 사람의 브라우저에는 난독화된 코드가 내려가므로 완전히 숨길 수는 없어요. 비밀 값은 `src/`에 넣지 마세요.
- 외부 스크립트나 새 API 주소를 쓰려면 `scripts/build.mjs`의 CSP에 추가해야 해요.

## 배포 (Vercel)
`main`에 푸시하면 자동 배포. 프로젝트 환경 변수:
- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY` (공개용 publishable 키)

## 계정 (신문읽기·체크리스트와 공유)
- 같은 Supabase의 **Google 로그인**과 `kc_profiles` 승인 정보를 그대로 씁니다.
- 아이 계정(체크리스트에서 부모님이 승인한 계정) → 자기 기록만 보고 씁니다.
- 부모(관리자) 계정(`kc_profiles.role = 'parent'`) → 세 아이 기록을 모두 보고, 아이별 과정을 바꿉니다.
- 처음 온 계정은 시나몬(수학)에서 이름을 적어 신청하고, 전체 회원관리 사이트(member-admin 저장소)에서 승인합니다 (`mm_access`).
- 학생 명단·이름은 `kc_students`(active)를 따릅니다. 가족이 아닌 학생도 체크리스트에서 승인되면 자기 기록만 쓸 수 있어요. 학년은 관리자가 "과정 바꾸기"에서 정하고, 정하지 않으면 학생 정보의 학년을 따라요.
- Supabase → Authentication → URL Configuration → Redirect URLs 에 이 사이트 주소가 있어야 Google 로그인 후 돌아옵니다.

## Android 앱 (Google Play)
`android/` 는 이 웹앱을 주소창 없이 여는 Trusted Web Activity 앱이에요(`kr.maeilmath.app`). 화면과 기능은 웹을 고쳐 배포하면 바로 바뀌고, 앱 이름·아이콘·주소·targetSdk 를 바꿀 때만 새 파일을 올려요.
- 빌드: `android/keystore.properties`(업로드 키 정보, 저장소에 넣지 않음)를 두고 `cd android && ./gradlew bundleRelease` → `app/build/outputs/bundle/release/app-release.aab`. 올릴 때마다 `versionCode` 를 1씩 올려요.
- `public/.well-known/assetlinks.json`: 주소창을 없애려면 Play Console "앱 서명"의 **앱 서명 키 SHA-256** 도 여기에 추가해야 해요(지금은 업로드 키만 있음).
- `src/privacy.html`, `src/delete-account.html`: 운영자 이름과 연락처는 환경 변수 `PRIVACY_OWNER_NAME`, `PRIVACY_OWNER_EMAIL` 로 넣어요.
- 계정 삭제 요청은 `mm_delete_requests` 에 쌓이고 관리자 홈에 건수가 보여요. 실제 삭제는 관리자가 해요.
