/* 앱 설치 전용 페이지(/install). 브라우저가 설치 창을 띄울 수 있으면 큰 버튼을, 아니면 그 기기에 맞는 방법을 보여 준다. */
(()=>{
const step=document.querySelector('#step');
const ua=navigator.userAgent;
const ios=/iPhone|iPad/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const android=/Android/.test(ua),edge=/Edg/.test(ua),kakao=/KAKAOTALK/i.test(ua);
const inApp=kakao||/NAVER\(|Instagram|FBAN|FBAV|Line\/|DaumApps|; wv\)/i.test(ua);
const app=matchMedia('(display-mode: standalone)');
const list=a=>`<ol>${a.map(t=>`<li>${t}</li>`).join('')}</ol>`;
let prompt=null,done=false;

/* 설치하면 크롬·엣지가 이 탭을 앱 창으로 바꾸기도 한다. 그때는 앱 첫 화면으로 보낸다 */
const openApp=()=>location.replace('/');
if(app.matches||navigator.standalone===true){openApp();return}
app.addEventListener('change',e=>{if(e.matches)openApp()});

const showButton=()=>{step.innerHTML='<button class="btn" type="button" data-go>앱 설치하기</button>'};
function showDone(){
 done=true;
 step.innerHTML=`<h2>설치했어요!</h2><p>${android?'홈 화면':'바탕화면'}의 매일수학 아이콘을 눌러서 열어요.</p>${edge&&!android?'<p>엣지가 물어보면 "바탕 화면 바로 가기 만들기"에 체크하고 허용을 눌러요.</p>':''}`;
}
function showManual(){
 if(prompt||done)return;
 const how=ios?['화면 아래나 위의 <b>공유 버튼</b>(네모에 위쪽 화살표)을 눌러요.','<b>홈 화면에 추가</b>를 눌러요.','<b>추가</b>를 눌러요.']
  :android?['브라우저 <b>메뉴</b>(⋮)를 눌러요.','<b>홈 화면에 추가</b> 또는 <b>앱 설치</b>를 눌러요.']
  :edge?['주소창 오른쪽의 <b>앱 설치 아이콘</b>을 눌러요. 안 보이면 메뉴(⋯)에서 <b>앱</b>을 찾아요.','<b>설치</b>를 누르고, <b>바탕 화면 바로 가기 만들기</b>에 체크해요.']
  :/Chrome/.test(ua)?['주소창 오른쪽의 <b>설치 아이콘</b>을 눌러요. 안 보이면 메뉴(⋮)의 <b>전송, 저장, 공유</b>를 열어요.','<b>설치</b>를 눌러요.']
  :['<b>크롬</b>이나 <b>엣지</b>에서 이 주소를 열어요.','<b>앱 설치하기</b> 버튼을 눌러요.'];
 step.innerHTML=`<h2>이렇게 설치해요</h2>${list(how)}${ios?'':'<p class="note">이미 설치했다면 매일수학 아이콘으로 열면 돼요.</p>'}`;
}
/* 카카오톡 같은 앱 안의 브라우저는 설치를 할 수 없어서 밖의 브라우저로 넘긴다 */
function showInApp(){
 const here=location.origin+'/install';
 const out=kakao?'kakaotalk://web/openExternal?url='+encodeURIComponent(here)
  :android?`intent://${location.host}/install#Intent;scheme=https;package=com.android.chrome;end`:'';
 step.innerHTML=out?`<p>이 화면에서는 설치할 수 없어서 브라우저로 열어야 해요.</p><a class="btn" href="${out}">브라우저에서 설치하기</a>`
  :`<h2>사파리에서 열어 주세요</h2>${list(['화면의 메뉴에서 <b>Safari로 열기</b>(또는 외부 브라우저로 열기)를 눌러요.','열린 화면의 안내대로 설치해요.'])}`;
 if(kakao)addEventListener('load',()=>setTimeout(()=>{location.href=out},300));
}

addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;done=false;showButton()});
addEventListener('appinstalled',showDone);
step.addEventListener('click',async e=>{
 if(!e.target.closest('[data-go]')||!prompt)return;
 const p=prompt;prompt=null;
 p.prompt();
 const {outcome}=await p.userChoice;
 if(outcome==='accepted')showDone();else if(!prompt)showManual();
});
if(inApp)showInApp();
else if(ios)showManual();
else setTimeout(showManual,2500);
})();
