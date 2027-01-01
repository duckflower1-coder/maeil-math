// 설치 안내 페이지 (/install): 카카오톡으로 보내는 설치 링크
// 카카오톡 안에서는 설치할 수 없어서 먼저 크롬·사파리로 넘기고, 넘어간 뒤에는 기기에 맞는 설치 방법을 보여 줌
// 체크리스트 앱의 /install 과 같은 모양·동작
(() => {
// 어떤 기기·브라우저에서 열었는지
const ua = navigator.userAgent;
const isApp = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const isIPad = /iPad/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isIOS = isIPad || /iPhone|iPod/.test(ua);
const isAndroid = /Android/.test(ua);
const isKakao = /KAKAOTALK/i.test(ua);
const inApp = isKakao || /NAVER\(inapp|Instagram|FBAN|FBAV|\bLine\/|DaumApps|; wv\)/i.test(ua);   // 다른 앱 안에서 열린 화면: 설치가 안 됨
const isIOSChrome = isIOS && /CriOS/.test(ua);
const safariVersion = isIOS ? +(ua.match(/Version\/(\d+)/)?.[1] || 0) : 0;   // iOS 26 부터는 OS 버전이 18 로 고정돼 있어 Version 을 봐야 함
const isEdge = /Edg/.test(ua);

const $g = document.getElementById("guide");
const URL_ = location.origin + "/install";
const KAKAO_OUT = "kakaotalk://web/openExternal?url=" + encodeURIComponent(URL_);
const CHROME = `intent://${location.host}/install#Intent;scheme=https;package=com.android.chrome;end`;
let prompt = null, done = false;

/* ---------- 그림 ---------- */
const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const SHARE = svg('<path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/>');
const DOTS = svg('<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.5"/>');
const VDOTS = svg('<path d="M12 5v.01M12 12v.01M12 19v.01" stroke-width="3.5"/>');
const PLUS = svg('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/>');
const CHECK = svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>');
const GLOBE = svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>');
const steps = (list) => `<ol class="ins-steps">${list.map(([icon, text]) => `<li><span class="ins-ic">${icon}</span><span>${text}</span></li>`).join("")}</ol>`;
const copyBtn = `<button class="btn ghost" id="copy" type="button">링크 복사하기</button>`;

/* ---------- 화면 ---------- */
function draw(html) {
  $g.innerHTML = html;
  const copy = document.getElementById("copy"), add = document.getElementById("add");
  if (copy) copy.onclick = async () => {
    try { await navigator.clipboard.writeText(URL_); copy.textContent = "복사했어요"; }
    catch { copy.outerHTML = `<input class="ins-url" readonly value="${URL_}" aria-label="설치 링크">`; }   // 복사가 막힌 화면: 길게 눌러 복사
  };
  if (add) add.onclick = async () => {
    const p = prompt;
    prompt = null; add.disabled = true;   // 설치 창은 한 번만 띄울 수 있음
    p.prompt();
    const { outcome } = await p.userChoice;
    if (outcome !== "accepted" && !done && !prompt) manual();
  };
}

// 다른 앱(카카오톡 등) 안에서 열렸을 때
function outside() {
  const out = isAndroid ? CHROME : isKakao ? KAKAO_OUT : "";
  draw(`<h2>${isIOS ? "사파리로" : "크롬으로"} 열어 주세요</h2>
    <p>${isKakao ? "카카오톡" : "이 앱"} 안에서는 설치할 수 없어요.${isKakao ? " 자동으로 넘어가지 않으면 아래 버튼을 눌러 주세요." : ""}</p>
    ${out ? `<a class="btn ins-go" href="${out}">${isIOS ? "사파리로" : "크롬으로"} 열기</a>` : ""}
    <h3>${out ? "버튼을 눌러도 안 넘어가면" : "여는 방법"}</h3>
    ${steps(isIOS
      ? [[SHARE, "화면 아래 <b>공유</b> 버튼을 눌러요."], [GLOBE, "목록에서 <b>Safari</b>를 골라요."]]
      : [[VDOTS, "화면 구석의 <b>더보기(⋮)</b>를 눌러요."], [GLOBE, "<b>다른 브라우저로 열기</b>를 골라요."]])}
    ${copyBtn}`);
}

// 브라우저가 설치 창을 띄울 수 있을 때
const ready = () => draw(`<h2>앱을 설치해 주세요</h2>
  <p>버튼을 누르고, 뜨는 창에서 <b>설치</b>를 한 번 더 눌러 주세요.</p>
  <button class="btn ins-go" id="add" type="button">앱 설치</button>`);

// 설치 창을 띄울 수 없을 때: 메뉴에서 직접 설치
function manual() {
  if (isIOS) {
    const more = !isIOSChrome && !isIPad && safariVersion >= 26;   // iOS 26 사파리는 공유가 ⋯ 메뉴 안에 있음
    return draw(`<h2>홈 화면에 추가해 주세요</h2>
      <p>아이폰·아이패드는 직접 추가해야 해요.</p>
      ${steps([
        more ? [DOTS, "주소창 옆 <b>⋯</b>를 누르고 <b>공유</b>를 눌러요."]
          : [SHARE, `${isIOSChrome || isIPad ? "화면 위" : "화면 아래"} <b>공유</b> 버튼을 눌러요.`],
        [PLUS, "목록을 내려 <b>홈 화면에 추가</b>를 눌러요."],
        [CHECK, "오른쪽 위 <b>추가</b>를 눌러요."],
      ])}`);
  }
  if (isAndroid) return draw(`<h2>홈 화면에 추가해 주세요</h2>
    <p>이미 설치했다면 홈 화면의 아이콘을 눌러 열면 돼요.</p>
    ${steps([
      [VDOTS, "브라우저의 <b>메뉴</b> 버튼(⋮ 또는 ≡)을 눌러요."],
      [PLUS, "<b>앱 설치</b> 또는 <b>홈 화면에 추가</b>를 눌러요."],
      [CHECK, "뜨는 창에서 <b>설치</b>를 눌러요."],
    ])}
    <a class="btn ghost" href="${CHROME}">크롬으로 열기</a>`);
  draw(`<h2>크롬이나 엣지에서 설치해 주세요</h2>
    <p>이미 설치했다면 바탕화면의 아이콘을 눌러 열면 돼요.</p>
    ${steps([
      [GLOBE, "크롬이나 엣지로 이 페이지를 열어요."],
      [PLUS, "주소창 오른쪽 끝의 <b>설치</b> 아이콘을 눌러요."],
      [CHECK, "뜨는 창에서 <b>설치</b>를 눌러요."],
    ])}
    ${copyBtn}`);
}

const finished = () => draw(`<h2>설치했어요!</h2><p>${isAndroid ? "홈 화면" : "바탕화면"}의 <b>시나몬(수학)</b> 아이콘을 눌러 열어 주세요.<br>아이콘이 생기는 데 잠깐 걸릴 수 있어요.</p>${isEdge && !isAndroid ? '<p>엣지가 물어보면 <b>바탕 화면 바로 가기 만들기</b>에 체크해 주세요.</p>' : ""}`);

/* ---------- 시작 ---------- */
// 설치하면 크롬·엣지가 이 탭을 앱 창으로 바꾸기도 한다. 그때는 앱 첫 화면으로 보낸다
matchMedia("(display-mode: standalone)").addEventListener("change", (e) => { if (e.matches) location.replace("/"); });
if (isApp) location.replace("/");
else if (inApp) {
  outside();
  // 안내 화면이 다 그려진 뒤 기본 브라우저로 넘기기 (안 넘어가도 안내가 남아 있게)
  const leave = () => setTimeout(() => { location.href = KAKAO_OUT; }, 300);
  if (isKakao) document.readyState === "complete" ? leave() : window.addEventListener("load", leave);
} else {
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); prompt = e; if (!done) ready(); });
  window.addEventListener("appinstalled", () => { done = true; finished(); });
  if (isIOS) manual();
  else {
    draw(`<p class="note">설치할 수 있는지 확인하고 있어요…</p>`);
    setTimeout(() => { if (!prompt && !done && !document.getElementById("add")) manual(); }, 3000);
  }
}
})();
