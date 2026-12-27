/* 공개되는 부분은 이 파일뿐이다: 로그인, 승인 확인, 앱 설치 안내.
   문제 생성·채점 등 앱 본체(src/app.js)는 승인된 계정으로 /api/app 을 불러야 받을 수 있다. */
(()=>{
const CFG=__MM_CONFIG__; /* 빌드할 때 {url,key} 로 바뀐다 */
const CHECKLIST_URL='https://kids-checklist-gamma.vercel.app';
const $=s=>document.querySelector(s);
const app=$('#app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hero=p=>`<div class="hero"><div class="wrapw"><div><h1>매일수학</h1><p>${p}</p></div></div></div>`;
const btn=(act,t,cls='btn ghost')=>`<button class="${cls}" type="button" data-shell="${act}">${t}</button>`;
const LINKS='<p class="note links"><a href="/privacy.html">개인정보처리방침</a> · <a href="/delete-account.html">계정 삭제 안내</a></p>';
let user=null,started=false;
/* 계정 삭제 요청 화면(/#delete). Google 로그인에 다녀오면 주소의 # 뒤가 사라져서 따로 기억한다 */
const wantDelete={
 get:()=>{try{return sessionStorage.getItem('mm.del')==='1'}catch(e){return false}},
 set:v=>{try{v?sessionStorage.setItem('mm.del','1'):sessionStorage.removeItem('mm.del')}catch(e){}},
};
const readHash=()=>{if(location.hash==='#delete'){wantDelete.set(true);history.replaceState(null,'','/');return true}return false};
readHash();

const sb=window.supabase.createClient(CFG.url,CFG.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'pkce'}});

function showLogin(msg=''){
 app.innerHTML=`${hero('신문읽기·체크리스트와 같은 Google 계정으로 로그인해요')}
 <div class="wrapw"><div class="login"><h2>로그인</h2>
 <p class="note">아이는 자기 계정으로 들어오면 자기 기록만, 부모님(관리자) 계정은 모든 아이 기록을 볼 수 있어요.</p>
 <div class="act">${btn('google','Google 계정으로 로그인','btn')}</div>
 <details class="idlogin"><summary>아이디로 로그인</summary>
 <form id="idform"><label>아이디(이메일)<input name="email" type="email" autocomplete="username" autocapitalize="none" required></label>
 <label>비밀번호<input name="password" type="password" autocomplete="current-password" required></label>
 <button class="btn ghost" type="submit">로그인</button></form>
 <p class="note">관리자에게 아이디를 받은 사람만 쓸 수 있어요.</p></details>
 <p class="note" id="lmsg" role="status">${esc(msg)}</p></div>${LINKS}</div>`;
}
const showBoot=()=>{app.innerHTML=hero('계정을 확인하는 중이에요…')};
function showNoAccess(){
 app.innerHTML=`${hero('아직 승인되지 않은 계정이에요')}
 <div class="wrapw"><div class="login"><h2>부모님 승인이 필요해요</h2>
 <p class="note"><b>${esc(user&&user.email||'')}</b> 계정은 아직 아이와 연결되지 않았어요. 체크리스트 앱에 같은 계정으로 들어가 승인을 요청하고, 부모님이 승인하면 여기서도 바로 쓸 수 있어요.</p>
 <div class="act"><a class="btn" href="${CHECKLIST_URL}" target="_blank" rel="noopener">체크리스트 앱 열기</a>${btn('retry','다시 확인')}${btn('logout','다른 계정으로')}</div></div>${LINKS}</div>`;
}
async function showDelete(){
 const head=hero('계정과 기록 삭제');
 app.innerHTML=head;
 const {data,error}=await sb.from('mm_delete_requests').select('created_at').eq('user_id',user.id).maybeSingle();
 const body=error?`<p class="note">요청 상태를 불러오지 못했어요. 인터넷 연결을 확인한 뒤 다시 열어 주세요.</p><div class="act">${btn('delclose','돌아가기')}</div>`
  :data?`<h2>삭제 요청을 받았어요</h2><p class="note">관리자가 확인한 뒤 30일 안에 계정과 기록을 지워요. 마음이 바뀌면 그 전에 취소할 수 있어요.</p>
   <div class="act">${btn('delcancel','요청 취소')}${btn('delclose','돌아가기')}</div>`
  :`<h2>삭제를 요청할까요?</h2><p class="note"><b>${esc(user.email||'')}</b> 계정과 매일수학 학습 기록이 모두 지워지고 되돌릴 수 없어요. 같은 계정을 쓰는 신문읽기·체크리스트 앱의 기록도 함께 지워져요. 만 14세 미만이면 보호자와 함께 요청해 주세요.</p>
   <div class="act">${btn('delsend','삭제 요청하기','btn')}${btn('delclose','돌아가기')}</div>`;
 app.innerHTML=`${head}<div class="wrapw"><div class="login">${body}<p class="note" id="lmsg" role="status"></p></div>${LINKS}</div>`;
}
function showError(){
 app.innerHTML=`${hero('앱을 불러오지 못했어요')}
 <div class="wrapw"><div class="login"><p class="note">인터넷 연결을 확인한 뒤 다시 눌러 주세요.</p>
 <div class="act">${btn('retry','다시 불러오기','btn')}${btn('logout','로그아웃')}</div></div></div>`;
}

function runCode(code){return new Promise((ok,no)=>{
 const u=URL.createObjectURL(new Blob([code],{type:'text/javascript'})),s=document.createElement('script');
 s.src=u;s.onload=()=>{URL.revokeObjectURL(u);s.remove();ok()};s.onerror=no;document.head.append(s)})}

async function start(){
 if(started||!user)return;
 started=true;showBoot();
 try{
  const {data:me,error}=await sb.rpc('kc_ensure_profile');
  if(error)throw error;
  if(!(me&&me.status==='approved'&&(me.role==='parent'||me.kid))){started=false;showNoAccess();return}
  const {data:{session}}=await sb.auth.getSession();
  const r=await fetch('/api/app',{headers:{authorization:'Bearer '+session.access_token},cache:'no-store'});
  if(r.status===403){started=false;showNoAccess();return}
  if(!r.ok)throw new Error('app '+r.status);
  await runCode(await r.text());
  const run=window.mmStart;delete window.mmStart;
  run({sb,me,noAccess:showNoAccess});
 }catch(e){started=false;showError()}
}

sb.auth.onAuthStateChange((ev,session)=>{
 const u=session&&session.user||null;
 /* 로그아웃하거나 계정이 바뀌면 새로 열어서 앞 사람의 기록과 앱 코드를 화면·메모리에서 비운다 */
 if(user&&(!u||u.id!==user.id)){location.replace('/');return}
 user=u;
 if(!u)showLogin(wantDelete.get()?'삭제할 계정으로 먼저 로그인해 주세요.':'');else setTimeout(wantDelete.get()?showDelete:start,0);
});

app.addEventListener('click',async e=>{
 const b=e.target.closest('[data-shell]');if(!b)return;
 const a=b.dataset.shell;
 if(a==='google'){
  const say=t=>{const m=$('#lmsg');if(m)m.textContent=t};
  say('Google로 이동하는 중…');
  const {error}=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+'/',queryParams:{prompt:'select_account'}}});
  if(error)say('로그인하지 못했어요: '+error.message);
 }
 else if(a==='logout')sb.auth.signOut();
 else if(a==='delsend'||a==='delcancel'){
  b.disabled=true;
  const t=sb.from('mm_delete_requests');
  const {error}=a==='delsend'?await t.insert({user_id:user.id}):await t.delete().eq('user_id',user.id);
  if(error){b.disabled=false;$('#lmsg').textContent='처리하지 못했어요. 잠시 뒤 다시 눌러 주세요.'}else showDelete();
 }
 else if(a==='delclose'){wantDelete.set(false);location.replace('/')}
 else if(a==='retry')start();
});

app.addEventListener('submit',async e=>{
 if(e.target.id!=='idform')return;
 e.preventDefault();
 const f=e.target,b=f.querySelector('button'),m=$('#lmsg');
 b.disabled=true;m.textContent='로그인하는 중…';
 const {error}=await sb.auth.signInWithPassword({email:f.email.value.trim(),password:f.password.value});
 if(error){b.disabled=false;m.textContent='로그인하지 못했어요. 아이디와 비밀번호를 확인해 주세요.'}
});
addEventListener('hashchange',()=>{if(readHash())location.reload()});

/* ---------- 앱 설치 ---------- */
const inst=$('#inst');
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const dismissed=()=>{try{return localStorage.getItem('mm.inst')==='no'}catch(e){return false}};
let prompt=null;
function showInstall(text,canInstall){
 if(standalone()||dismissed())return;
 inst.innerHTML=`<span>${text}</span>${canInstall?'<button class="btn" type="button" data-inst="yes">앱 설치</button>':''}<button class="lnk" type="button" data-inst="no">닫기</button>`;
 inst.hidden=false;
}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;showInstall('바탕화면에 매일수학을 만들면 주소창 없이 앱처럼 열려요.',true)});
addEventListener('appinstalled',()=>{prompt=null;inst.hidden=true});
/* iPhone·iPad 는 설치 버튼을 띄울 수 없어 방법을 글로 알려 준다 */
if(/iPhone|iPad/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1))
 showInstall('공유 버튼 → "홈 화면에 추가"를 누르면 앱처럼 열려요.',false);
inst.addEventListener('click',async e=>{
 const b=e.target.closest('[data-inst]');if(!b)return;
 inst.hidden=true;
 if(b.dataset.inst==='no'){try{localStorage.setItem('mm.inst','no')}catch(e){}return}
 if(prompt){prompt.prompt();prompt=null}
});

/* ---------- 개발자 도구 단축키·오른쪽 클릭 막기 (호기심 방지용. 실제 보호는 /api/app 의 승인 확인과 DB 권한이 맡는다) ---------- */
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{
 const c=e.code,mod=e.ctrlKey||e.metaKey;
 if(e.key==='F12'||(mod&&(e.shiftKey||e.altKey)&&(c==='KeyI'||c==='KeyJ'||c==='KeyC'))||(mod&&(c==='KeyU'||c==='KeyS'))){e.preventDefault();e.stopPropagation()}
},true);
})();
