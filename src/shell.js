/* 공개되는 부분은 이 파일뿐이다: 로그인, 승인 확인, 앱 설치 안내.
   문제 생성·채점 등 앱 본체(src/app.js)는 승인된 계정으로 /api/app 을 불러야 받을 수 있다. */
(()=>{
const CFG=__MM_CONFIG__; /* 빌드할 때 {url,key} 로 바뀐다 */
const $=s=>document.querySelector(s);
const app=$('#app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hero=p=>`<div class="hero"><div class="wrapw"><div><h1>시나몬(수학)</h1><p>${p}</p></div></div></div>`;
const btn=(act,t,cls='btn ghost')=>`<button class="${cls}" type="button" data-shell="${act}">${t}</button>`;
const LINKS='<p class="note links"><a href="/privacy.html">개인정보처리방침</a> · <a href="/delete-account.html">계정 삭제 안내</a></p>';
/* 계정 삭제 요청 화면(/#delete). Google 로그인에 다녀오면 주소의 # 뒤가 사라져서 따로 기억한다 */
const wantDelete={
 get:()=>{try{return sessionStorage.getItem('mm.del')==='1'}catch(e){return false}},
 set:v=>{try{v?sessionStorage.setItem('mm.del','1'):sessionStorage.removeItem('mm.del')}catch(e){}},
};
const readHash=()=>{if(location.hash==='#delete'){wantDelete.set(true);history.replaceState(null,'','/?web=1');return true}return false};
readHash();
let user=null,mine=null,started=false;
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
/* 주소로 처음 온 사람은 설치 페이지로 보낸다. 앱 창, 로그인하고 돌아온 주소, "웹으로 열기"(?web=1)는 그대로 둔다 */
const toInstall=!wantDelete.get()&&!standalone()&&!location.search&&!location.hash;

const sb=window.supabase.createClient(CFG.url,CFG.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'pkce'}});

/* 로그인 상자(loginbox.js)는 모든 사이트가 같다. 로그인하면 아래 onAuthStateChange 가 이어받는다 */
const box={auth:async()=>sb.auth,redirect:location.origin+'/',open:location.origin+'/?web=1',color:'#2d56d6'};
function showNewPassword(){
 app.innerHTML=`${hero('새 비밀번호를 정해 주세요')}<div class="wrapw"><div class="login"><div id="lbx"></div></div></div>`;
 loginBox.newPassword($('#lbx'),{...box,done(){location.replace('/?web=1')}});
}
function showLogin(msg=''){
 app.innerHTML=`${hero('로그인한 다음 이름을 적어 신청하면 관리자가 승인해요')}
 <div class="wrapw"><div class="login"><h2>로그인</h2>
 <p class="note">아이는 자기 계정으로 들어오면 자기 기록만, 부모님(관리자) 계정은 모든 아이 기록을 볼 수 있어요.</p>
 <div id="lbx"></div></div>${LINKS}</div>`;
 loginBox($('#lbx'),{...box,note:msg});
}
const showBoot=()=>{app.innerHTML=hero('계정을 확인하는 중이에요…')};
/* 시나몬(수학)은 다른 앱과 따로 신청하고 승인받는다 (전체 회원관리 사이트에서 승인) */
function showNoAccess(){
 const st=mine&&mine.status||'new',ask=st==='new'||st==='rejected';
 const [h,t,p]={
  pending:['승인을 기다리고 있어요','승인 대기',`${esc(mine&&mine.requested_name||'')} 이름으로 신청했어요. 관리자가 승인하면 바로 쓸 수 있어요.`],
  expired:['사용 기간이 끝났어요','다시 쓰려면','관리자가 기간을 늘리면 지금까지의 기록 그대로 다시 쓸 수 있어요.'],
  rejected:['지금은 쓸 수 없는 계정이에요','다시 신청하기','관리자에게 문의하거나 이름을 적어 다시 신청해 주세요.'],
  new:['시나몬(수학)을 신청해 주세요','가입 신청','공부할 아이 이름을 적어 신청하면 관리자가 확인하고 승인해요.'],
 }[st]||['계정을 다시 확인해 주세요','확인이 필요해요','다시 확인을 눌러 주세요.'];
 app.innerHTML=`${hero(h)}
 <div class="wrapw"><div class="login"><h2>${t}</h2><p class="note">${p}</p>
 ${ask?`<form id="rq"><label class="note" for="rn">아이 이름</label><input id="rn" maxlength="20" required autocomplete="off" value="${esc(mine&&mine.requested_name||'')}" style="width:100%;min-height:48px;margin:4px 0 12px;padding:10px 12px;border:1px solid #8a8f98;border-radius:10px;font:inherit;font-size:16px"><button class="btn">신청하기</button></form><p class="note" id="rm" role="alert"></p>`:''}
 <p class="note">${esc(user&&user.email||'')}</p>
 <div class="act">${ask?'':btn('retry','다시 확인')}${btn('logout','다른 계정으로')}</div></div>${LINKS}</div>`;
 const f=$('#rq');if(f)f.onsubmit=async e=>{
  e.preventDefault();const b=f.querySelector('button');b.disabled=true;
  const {data,error}=await sb.rpc('mm_request',{p_name:$('#rn').value});
  if(error){b.disabled=false;$('#rm').textContent=/[가-힣]/.test(error.message)?error.message:'신청하지 못했어요. 잠시 뒤에 다시 해 주세요.';return}
  mine=data;showNoAccess();
 };
}
async function showDelete(){
 const head=hero('계정과 기록 삭제');
 app.innerHTML=head;
 const {data,error}=await sb.from('mm_delete_requests').select('created_at').eq('user_id',user.id).maybeSingle();
 const body=error?`<p class="note">요청 상태를 불러오지 못했어요. 인터넷 연결을 확인한 뒤 다시 열어 주세요.</p><div class="act">${btn('delclose','돌아가기')}</div>`
  :data?`<h2>삭제 요청을 받았어요</h2><p class="note">관리자가 확인한 뒤 30일 안에 계정과 기록을 지워요. 마음이 바뀌면 그 전에 취소할 수 있어요.</p>
   <div class="act">${btn('delcancel','요청 취소')}${btn('delclose','돌아가기')}</div>`
  :`<h2>삭제를 요청할까요?</h2><p class="note"><b>${esc(user.email||'')}</b> 계정과 시나몬(수학) 학습 기록이 모두 지워지고 되돌릴 수 없어요. 같은 계정으로 쓰는 신문읽기·체크리스트 등 다른 앱의 기록도 함께 지워져요. 만 14세 미만이면 보호자와 함께 요청해 주세요.</p>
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
  const {data:me,error}=await sb.rpc('mm_me');
  if(error)throw error;
  mine=me;
  if(!(me&&me.status==='approved')){started=false;showNoAccess();return}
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
 if(user&&(!u||u.id!==user.id)){location.replace('/?web=1');return}
 user=u;
 if(!u){if(toInstall)location.replace('/install');else showLogin(wantDelete.get()?'삭제할 계정으로 먼저 로그인해 주세요.':'')}else if(loginBox.recovering)showNewPassword();else setTimeout(wantDelete.get()?showDelete:start,0);
});

app.addEventListener('click',async e=>{
 const b=e.target.closest('[data-shell]');if(!b)return;
 const a=b.dataset.shell;
 if(a==='logout')sb.auth.signOut();
 else if(a==='delsend'||a==='delcancel'){
  b.disabled=true;
  const t=sb.from('mm_delete_requests');
  const {error}=a==='delsend'?await t.insert({user_id:user.id}):await t.delete().eq('user_id',user.id);
  if(error){b.disabled=false;$('#lmsg').textContent='처리하지 못했어요. 잠시 뒤 다시 눌러 주세요.'}else showDelete();
 }
 else if(a==='delclose'){wantDelete.set(false);location.replace('/?web=1')}
 else if(a==='retry')start();
});

addEventListener('hashchange',()=>{if(readHash())location.reload()});

/* ---------- 앱 설치 ---------- */
const inst=$('#inst');
const dismissed=()=>{try{return localStorage.getItem('mm.inst')==='no'}catch(e){return false}};
let prompt=null;
function showInstall(text,canInstall){
 if(standalone()||dismissed())return;
 inst.innerHTML=`<span>${text}</span>${canInstall?'<button class="btn" type="button" data-inst="yes">앱 설치</button>':''}<button class="lnk" type="button" data-inst="no">닫기</button>`;
 inst.hidden=false;
}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;showInstall('바탕화면에 시나몬(수학)을 만들면 주소창 없이 앱처럼 열려요.',true)});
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
