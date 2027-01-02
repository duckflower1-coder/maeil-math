/* 시나몬(수학) 앱 본체. 공개 파일로 배포하지 않고, 승인된 계정에만 /api/app 이 내려준다. shell.js 가 로그인·승인을 확인한 뒤 mmStart(ctx) 를 부른다. */
window.mmStart=ctx=>{
/* ---------- helpers ---------- */
const $=s=>document.querySelector(s);
const app=$('#app'),padEl=$('#pad');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const lcm=(a,b)=>a/gcd(a,b)*b;
const pad2=n=>String(n).padStart(2,'0');
const ds=d=>d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate());
const today=()=>ds(new Date());
const fmt=s=>pad2(Math.floor(s/60))+':'+pad2(s%60);
const fmtL=s=>{s=Math.round(s);const m=Math.floor(s/60);return (m?m+'분 ':'')+(s%60)+'초'};
const clone=o=>JSON.parse(JSON.stringify(o));
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const newId=()=>'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const hasB=w=>{const c=w.charCodeAt(w.length-1);return c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28>0};
const jo=(w,a,b)=>w+(hasB(w)?a:b);
const nm=n=>hasB(n)?n+'이':n;
const numJo=n=>{const s=String(n);return (s.endsWith('0')||'13678'.includes(s.slice(-1)))?'과':'와'};
const fracH=(n,d,w)=>`<span class="mx">${w?`<b>${w}</b>`:''}<span class="fr"><i>${n}</i><i>${d}</i></span></span>`;
const rich=s=>esc(s).replace(/(?:(\d+) )?(\d+)\/(\d+)/g,(m,w,n,d)=>fracH(n,d,w));
const DAYS='월화수목금토일';
const dayOf=str=>{const [y,m,d]=str.split('-').map(Number);return DAYS[(new Date(y,m-1,d).getDay()+6)%7]};
const fmtNum=v=>{if(Number.isInteger(v))return String(v);const r=Math.round(v*1000)/1000;return String(r)};

/* ---------- levels & kids ---------- */
const LV={g1:{name:'초등 1학년',short:'초1'},g2:{name:'초등 2학년',short:'초2'},g3:{name:'초등 3학년',short:'초3'},g4:{name:'초등 4학년',short:'초4'},g5:{name:'초등 5학년',short:'초5'},g6:{name:'초등 6학년',short:'초6'},k7:{name:'7살',short:'7살'}};
const LVSEL=['g1','g2','g3','g4','g5','g6'];
const normLv=l=>l==='k7'?'g1':LVSEL.includes(l)?l:'g3';
/* 문장제·사고력 문제는 세 묶음(저·중·고학년)으로 */
const band=l=>({g1:'k7',g2:'k7',k7:'k7',g3:'g3',g4:'g3',g5:'g5',g6:'g5'})[l]||'g3';
let kids=[];
let kidId=lsGet('mm.kid')||'';
const kidOf=id=>kids.find(k=>k.id===id)||kids[0];

/* ---------- 연산 problem generators ---------- */
const I=(q,a)=>({q,t:'int',a});
const Dc=(q,a)=>({q,t:'dec',a});
const Fr=(q,n,d)=>{const g=gcd(n,d);return {q,t:'fr',a:[n/g,d/g]}};
const DR=(dd,dv)=>({t:'dr',dd,dv,a:[Math.floor(dd/dv),dd%dv]});
const f2=(n,d)=>{const g=gcd(n,d);return [n/g,d/g]};
/* 학년별 1학기 단원 순서(교육과정)를 따라 쉬운 것 → 어려운 것. 문제와 정답은 모두 여기서 직접 만든다 */
const carries=(a,b)=>{let c=0,k=0;while(a>0||b>0){const s=a%10+b%10+k;k=s>=10?1:0;c+=k;a=Math.floor(a/10);b=Math.floor(b/10)}return c};
const borrows=(a,b)=>{let c=0,k=0;while(a>0||b>0){const d=a%10-b%10-k;k=d<0?1:0;c+=k;a=Math.floor(a/10);b=Math.floor(b/10)}return c};
function addC(lo1,hi1,lo2,hi2,c,fix){for(let t=0;t<500;t++){const a=fix?fix():ri(lo1,hi1),b=ri(lo2,hi2);if(c==null||carries(a,b)===c)return I(`${a} + ${b} =`,a+b)}const a=ri(lo1,hi1),b=ri(lo2,hi2);return I(`${a} + ${b} =`,a+b)}
function subB(lo1,hi1,lo2,hi2,c){for(let t=0;t<500;t++){const a=ri(lo1,hi1),b=ri(lo2,Math.min(hi2,a-1));if(b>=lo2&&(c==null||borrows(a,b)===c))return I(`${a} − ${b} =`,a-b)}const a=ri(lo1,hi1),b=ri(lo2,a-1);return I(`${a} − ${b} =`,a-b)}
const r10=(lo,hi)=>ri(lo,hi)*10;
function mul1(cond){for(let t=0;t<500;t++){const a=ri(11,99),b=ri(2,9);const u=(a%10)*b,tn=Math.floor(a/10)*b+Math.floor(u/10);const cu=u>=10,ct=tn>=10;if(cond(cu,ct))return I(`${a} × ${b} =`,a*b)}return I('12 × 3 =',36)}
/* 혼합 계산: 식을 만들고 계산 순서대로 값 구하기 (자연수, 나누어떨어지는 것만) */
/* 식 계산. 배포본의 보안 정책(CSP)이 Function·eval 을 막으므로 직접 읽어서 계산한다 */
const calcStr=q=>{const t=q.replace(/\{/g,'(').replace(/\}/g,')').match(/\d+|[^\s\d]/g)||[];let i=0;
 const E=()=>{let v=T();while(t[i]==='+'||t[i]==='−')v=t[i++]==='+'?v+T():v-T();return v};
 const T=()=>{let v=A();while(t[i]==='×'||t[i]==='÷')v=t[i++]==='×'?v*A():v/A();return v};
 const A=()=>{const x=t[i++];if(x==='('){const v=E();return t[i++]===')'?v:NaN}return /^\d+$/.test(x||'')?+x:NaN};
 const v=E();return i===t.length?v:NaN};
const divisible=q=>{/* (…) ÷ n, a ÷ n 모두 정수인지: 부분식마다 평가 */let ok=true;const js=q.replace(/\{/g,'(').replace(/\}/g,')');
 const re=/(\([^()]*\)|\d+)\s*÷\s*(\d+)/g;let m;while((m=re.exec(js))){if(!Number.isInteger(calcStr(m[1])/+m[2]))ok=false}return ok};
function mixD(f){for(let t=0;t<2000;t++){const q=f();const v=calcStr(q);if(Number.isInteger(v)&&v>=0&&v<100000&&divisible(q))return I(q+' =',v)}return I('2 + 3 =',5)}
const nDiv=n=>{let c=0;for(let i=1;i<=n;i++)if(n%i===0)c++;return c};
const fracPick=(lo,hi)=>{let d,n;do{d=ri(lo,hi);n=ri(1,d-1)}while(gcd(n,d)!==1);return [n,d]};
function mixedOp(op,carry){for(let t=0;t<800;t++){const[n1,d1]=fracPick(2,9),[n2,d2]=fracPick(2,9);if(d1===d2)continue;const w1=ri(1,4),w2=ri(1,3);const f1=n1/d1,f2=n2/d2;
  if(op==='+'){if((f1+f2>=1)!==carry)continue;const[n,d]=f2_((w1*d1+n1)*d2+(w2*d2+n2)*d1,d1*d2);return Fr(`${w1} ${n1}/${d1} + ${w2} ${n2}/${d2} =`,n,d)}
  if(w1<=w2)continue;if((f1<f2)!==carry||f1===f2)continue;const[n,d]=f2_((w1*d1+n1)*d2-(w2*d2+n2)*d1,d1*d2);return Fr(`${w1} ${n1}/${d1} − ${w2} ${n2}/${d2} =`,n,d)}return Fr('1 1/2 + 1 1/3 =',17,6)}
const f2_=(n,d)=>{const g=gcd(n,d);return[n/g,d/g]};
/* ---- 1~6학년 단계: 학년별 1·2학기 교육과정 단원 순서. 문제와 정답은 모두 여기서 직접 만든다 ---- */
const Frn=(q,n,d)=>Object.assign(Fr(q,n,d),{nr:true});
const dstr=(n,s)=>String(+(n/s).toFixed(6));
const tens=k=>k===1?10:k===2?100:1000;
const T1=(id,name,eg,gen,o)=>Object.assign({id,name,eg,gen},o||{});
const noCarry2=(a,b)=>a%10+b%10<10&&a+b<100;
const pr=(lo,hi)=>{let d,n;do{d=ri(lo,hi);n=ri(1,d-1)}while(gcd(n,d)!==1);return[n,d]};
const mixT=(w,n,d)=>`${w} ${n}/${d}`;
const DEC=s=>Object.assign(s,{dec:true});
const TOP={
g1:[ /* 1학년 1학기 3. 덧셈과 뺄셈 → 2학기 2·4·6. 덧셈과 뺄셈 */
 T1('k_split','두 수로 가르기','7 ▶ 3, □',()=>{const n=ri(2,9),a=ri(1,n-1);return I(`${n} ▶ ${a}, □`,n-a)}),
 T1('k_join','두 수 모으기','3, 4 ▶ □',()=>{const a=ri(1,8),b=ri(1,9-a);return I(`${a}, ${b} ▶ □`,a+b)}),
 T1('k_add9','몇 + 몇 (합이 9 이하)','3 + 5',()=>{const a=ri(1,8),b=ri(1,9-a);return I(`${a} + ${b} =`,a+b)}),
 T1('k_sub9','몇 − 몇','8 − 3',()=>{const a=ri(2,9),b=ri(1,a);return I(`${a} − ${b} =`,a-b)}),
 T1('k_rel1','덧셈과 뺄셈의 관계','3 + 4 = 7 → 7 − 3 = □',()=>{const a=ri(1,8),b=ri(1,9-a),c=a+b;return Math.random()<.5?I(`${a} + ${b} = ${c} → ${c} − ${a} = □`,b):I(`${a} + ${b} = ${c} → ${c} − ${b} = □`,a)}),
 T1('k_rel2','뺄셈과 덧셈의 관계','7 − 3 = 4 → 3 + □ = 7',()=>{const c=ri(2,9),a=ri(1,c-1),b=c-a;return I(`${c} − ${a} = ${b} → ${a} + □ = ${c}`,b)}),
 T1('k_box','□ 안의 수 찾기','4 + □ = 9',()=>{const c=ri(2,9),a=ri(1,c-1);return Math.random()<.5?I(`${a} + □ = ${c}`,c-a):I(`${c} − □ = ${a}`,c-a)}),
 T1('g1_t1','몇십 + 몇','30 + 5',()=>{const a=r10(1,9),b=ri(1,9);return Math.random()<.5?I(`${a} + ${b} =`,a+b):I(`${b} + ${a} =`,a+b)}),
 T1('g1_t2','몇십 몇 + 몇 (받아올림 없음)','34 + 5',()=>{let a,b;do{a=ri(11,98);b=ri(1,9)}while(a%10+b>9);return I(`${a} + ${b} =`,a+b)}),
 T1('g1_t3','몇십 + 몇십','30 + 40',()=>{const a=ri(1,8),b=ri(1,9-a);return I(`${a*10} + ${b*10} =`,(a+b)*10)}),
 T1('g1_t4','몇십 몇 + 몇십 몇 (받아올림 없음)','23 + 45',()=>{let a,b;do{a=ri(11,88);b=ri(11,88)}while(!noCarry2(a,b));return I(`${a} + ${b} =`,a+b)}),
 T1('g1_t5','몇십 − 몇십','70 − 30',()=>{const a=ri(2,9),b=ri(1,a-1);return I(`${a*10} − ${b*10} =`,(a-b)*10)}),
 T1('g1_t6','몇십 몇 − 몇 (받아내림 없음)','47 − 5',()=>{let a,b;do{a=ri(11,99);b=ri(1,9)}while(a%10<b);return I(`${a} − ${b} =`,a-b)}),
 T1('g1_t7','몇십 몇 − 몇십 몇 (받아내림 없음)','68 − 25',()=>{let a,b;do{a=ri(21,99);b=ri(11,a-1)}while(borrows(a,b)>0);return I(`${a} − ${b} =`,a-b)}),
 T1('g1_t8','두 자리 수 덧셈과 뺄셈의 관계','23 + 45 = 68 → 68 − 23 = □',()=>{let a,b;do{a=ri(11,88);b=ri(11,88)}while(!noCarry2(a,b));const c=a+b;return pick([I(`${a} + ${b} = ${c} → ${c} − ${a} = □`,b),I(`${c} − ${b} = ${a} → ${a} + □ = ${c}`,b)])}),
 T1('g1_3a','세 수의 덧셈 (합이 9 이하)','2 + 3 + 4',()=>{const a=ri(1,5),b=ri(1,8-a),c=ri(1,9-a-b);return I(`${a} + ${b} + ${c} =`,a+b+c)}),
 T1('g1_3s','세 수의 뺄셈','9 − 3 − 2',()=>{const a=ri(3,9),b=ri(1,a-1),c=ri(0,a-b);return I(`${a} − ${b} − ${c} =`,a-b-c)}),
 T1('g1_3m','세 수의 덧셈과 뺄셈','5 + 3 − 4',()=>{const a=ri(1,8),b=ri(1,9-a),c=ri(1,a+b);return Math.random()<.5?I(`${a} + ${b} − ${c} =`,a+b-c):(()=>{const x=ri(2,9),y=ri(1,x),z=ri(0,9-(x-y));return I(`${x} − ${y} + ${z} =`,x-y+z)})()}),
 T1('g1_10s','10을 두 수로 가르기','10 ▶ 3, □',()=>{const a=ri(1,9);return I(`10 ▶ ${a}, □`,10-a)}),
 T1('m10','10이 되도록 모으기','7 + □ = 10',()=>{const a=ri(1,9);return Math.random()<.5?I(`${a} + □ = 10`,10-a):I(`□ + ${a} = 10`,10-a)}),
 T1('g1_10m','10에서 빼기','10 − 4',()=>{const a=ri(1,9);return I(`10 − ${a} =`,10-a)}),
 T1('g1_10t','합이 10이 되는 세 수의 덧셈','6 + 4 + 5',()=>{const a=ri(1,9),c=ri(1,9);return Math.random()<.5?I(`${a} + ${10-a} + ${c} =`,10+c):I(`${c} + ${a} + ${10-a} =`,10+c)}),
 T1('a20','몇 + 몇 (받아올림 있음)','8 + 5',()=>{const a=ri(2,9),b=ri(11-a,9);return I(`${a} + ${b} =`,a+b)}),
 T1('g1_3c','몇 + 몇 + 몇 (받아올림 있음)','6 + 5 + 4',()=>{let a,b,c;do{a=ri(1,9);b=ri(1,9);c=ri(1,9)}while(a+b+c<11||a+b+c>20);return I(`${a} + ${b} + ${c} =`,a+b+c)}),
 T1('s20','십몇 − 몇 (받아내림 있음)','13 − 6',()=>{const a=ri(11,18),b=ri(a-9,9);return I(`${a} − ${b} =`,a-b)}),
 T1('g1_3b','십몇 − 몇 − 몇','15 − 7 − 3',()=>{const a=ri(11,18),b=ri(a-9,9),c=ri(1,a-b);return I(`${a} − ${b} − ${c} =`,a-b-c)}),
 T1('g1_mx','몇 + 몇 / 십몇 − 몇 섞어서','8 + 6 / 14 − 9',()=>Math.random()<.5?(()=>{const a=ri(2,9),b=ri(11-a,9);return I(`${a} + ${b} =`,a+b)})():(()=>{const a=ri(11,18),b=ri(a-9,9);return I(`${a} − ${b} =`,a-b)})())
],
g2:[ /* 2학년 1학기 3. 덧셈과 뺄셈 → 2학기 2. 곱셈구구 */
 T1('g2_a1','몇십 몇 + 몇 (받아올림)','47 + 6',()=>{let a,b;do{a=ri(11,89);b=ri(2,9)}while(a%10+b<10||a+b>=100);return I(`${a} + ${b} =`,a+b)}),
 T1('g2_a2','몇십 몇 + 몇십 몇 (받아올림 1번)','38 + 27',()=>{let a,b;do{a=ri(11,88);b=ri(11,88)}while(a%10+b%10<10||a+b>=100);return I(`${a} + ${b} =`,a+b)}),
 T1('g2_a3','몇십 몇 + 몇십 몇 (받아올림 2번)','76 + 58',()=>addC(11,99,11,99,2)),
 T1('g2_s1','몇십 몇 − 몇 (받아내림)','52 − 7',()=>{let a,b;do{a=ri(20,99);b=ri(2,9)}while(a%10>=b);return I(`${a} − ${b} =`,a-b)}),
 T1('g2_s2','몇십 몇 − 몇십 몇 (받아내림)','63 − 28',()=>subB(30,99,11,89,1)),
 T1('g2_pm1','몇십 몇 ± 몇','47 + 6 / 52 − 7',()=>Math.random()<.5?(()=>{let a,b;do{a=ri(11,89);b=ri(2,9)}while(a+b>=100);return I(`${a} + ${b} =`,a+b)})():(()=>{const a=ri(20,99),b=ri(2,9);return I(`${a} − ${b} =`,a-b)})()),
 T1('g2_pm2','몇십 몇 ± 몇십 몇','38 + 27 / 63 − 28',()=>Math.random()<.5?addC(11,88,11,88,null):subB(30,99,11,89,null)),
 T1('g2_3a','세 수 계산 (몇십 몇 ± 몇 ± 몇)','36 + 7 − 5',()=>{for(;;){const a=ri(15,85),b=ri(2,9),c=ri(2,9);const k=ri(0,3);const q=[`${a} + ${b} + ${c}`,`${a} − ${b} − ${c}`,`${a} + ${b} − ${c}`,`${a} − ${b} + ${c}`][k];const v=calcStr(q);if(v>=0&&v<100)return I(q+' =',v)}}),
 T1('g2_3b','세 수 계산 (몇십 몇끼리)','45 + 28 − 19',()=>{for(;;){const a=ri(11,89),b=ri(11,60),c=ri(11,60);const q=pick([`${a} + ${b} − ${c}`,`${a} − ${b} + ${c}`,`${a} + ${b} + ${c}`,`${a} − ${b} − ${c}`]);const v=calcStr(q);if(v>=0&&v<200)return I(q+' =',v)}}),
 T1('g2_t1','2, 5, 3, 4의 단','4 × 7',()=>{const a=pick([2,5,3,4]),b=ri(1,9);return I(`${a} × ${b} =`,a*b)}),
 T1('g2_t2','6, 7, 8, 9의 단','8 × 6',()=>{const a=pick([6,7,8,9]),b=ri(1,9);return I(`${a} × ${b} =`,a*b)}),
 T1('tab','곱셈구구 섞어서 (1의 단, 0의 단 포함)','7 × 0',()=>{const a=ri(0,9),b=ri(0,9);return I(`${a} × ${b} =`,a*b)}),
 T1('g2_t4','곱셈구구에서 □ 찾기','6 × □ = 42',()=>{const a=ri(2,9),b=ri(1,9);return Math.random()<.5?I(`${a} × □ = ${a*b}`,b):I(`□ × ${a} = ${a*b}`,b)})
],
g3:[ /* 3학년 1학기: 1. 덧셈과 뺄셈 → 3. 나눗셈 → 4. 곱셈 → 2학기 1. 곱셈, 2. 나눗셈, 4. 분수 */
 {id:'g3_a00',name:'몇백 · 몇백 몇십의 덧셈',eg:'230 + 450',gen(){for(;;){const a=Math.random()<.4?ri(1,8)*100:r10(10,89),b=Math.random()<.4?ri(1,8)*100:r10(10,89);if(a+b<1000&&carries(a,b)===0)return I(`${a} + ${b} =`,a+b)}}},
 {id:'g3_a0',name:'세 자리 수 덧셈 (받아올림 없음)',eg:'324 + 152',gen(){return addC(101,888,101,888,0)}},
 {id:'g3_a1',name:'세 자리 수 덧셈 (받아올림 1번)',eg:'358 + 127',gen(){return addC(101,888,101,888,1)}},
 {id:'g3_a2',name:'세 자리 수 덧셈 (받아올림 2번)',eg:'467 + 285',gen(){return addC(101,888,101,888,2)}},
 {id:'g3_a3',name:'세 자리 수 덧셈 (받아올림 3번)',eg:'678 + 456',gen(){return addC(150,999,150,999,3)}},
 {id:'g3_a43',name:'네 자리 수 + 세 자리 수',eg:'2468 + 375',gen(){return addC(1000,8999,100,999,null)}},
 {id:'g3_a44',name:'네 자리 수 + 네 자리 수',eg:'3547 + 2689',gen(){return addC(1000,7999,1000,7999,null)}},
 {id:'g3_s00',name:'몇백 · 몇백 몇십의 뺄셈',eg:'750 − 320',gen(){for(;;){const a=r10(20,99),b=r10(10,a/10-1);if(borrows(a,b)===0)return I(`${a} − ${b} =`,a-b)}}},
 {id:'g3_s0',name:'세 자리 수 뺄셈 (받아내림 없음)',eg:'587 − 243',gen(){return subB(200,999,101,899,0)}},
 {id:'g3_s1',name:'세 자리 수 뺄셈 (받아내림 1번)',eg:'542 − 218',gen(){return subB(200,999,101,899,1)}},
 {id:'g3_s2',name:'세 자리 수 뺄셈 (받아내림 2번)',eg:'612 − 345',gen(){return subB(200,999,101,899,2)}},
 {id:'g3_s43',name:'네 자리 수 − 세 자리 수',eg:'4215 − 768',gen(){return subB(1000,9999,100,999,null)}},
 {id:'g3_s44',name:'네 자리 수 − 네 자리 수',eg:'7302 − 4586',gen(){return subB(2000,9999,1000,8999,null)}},
 {id:'g3_pm3',name:'세 자리 수 덧셈·뺄셈 섞어서',eg:'456 + 378 / 702 − 365',gen(){return Math.random()<.5?addC(101,899,101,899,null):subB(200,999,101,899,null)}},
 {id:'g3_pm4',name:'네 자리 수 덧셈·뺄셈 섞어서',eg:'3547 + 2689 / 7302 − 4586',gen(){return Math.random()<.5?addC(1000,7999,1000,7999,null):subB(2000,9999,1000,8999,null)}},
 {id:'g3_3n',name:'세 수의 덧셈과 뺄셈',eg:'356 + 218 − 147',gen(){for(;;){const a=ri(100,700),b=ri(100,400),c=ri(100,500);const k=ri(0,2);if(k===0)return I(`${a} + ${b} + ${c} =`,a+b+c);if(k===1&&a+b-c>0)return I(`${a} + ${b} − ${c} =`,a+b-c);if(k===2&&a-c>0)return I(`${a} − ${c} + ${b} =`,a-c+b)}}},
 {id:'g3_dr',name:'곱셈과 나눗셈의 관계',eg:'4 × 7 = 28 → 28 ÷ 4 = □',gen(){const a=ri(2,9),b=ri(2,9);return Math.random()<.5?I(`${a} × ${b} = ${a*b} → ${a*b} ÷ ${a} = □`,b):I(`${a*b} ÷ ${a} = ${b} → ${a} × □ = ${a*b}`,b)}},
 {id:'d1',name:'곱셈구구로 나눗셈',eg:'56 ÷ 7',gen(){const b=ri(2,9),q=ri(2,9);return I(`${b*q} ÷ ${b} =`,q)}},
 {id:'g3_m10',name:'몇십 × 몇',eg:'40 × 3',gen(){const a=r10(1,9),b=ri(2,9);return I(`${a} × ${b} =`,a*b)}},
 {id:'g3_m0',name:'몇십 몇 × 몇 (올림 없음)',eg:'23 × 3',gen(){return mul1((u,t)=>!u&&!t)}},
 {id:'g3_mt',name:'몇십 몇 × 몇 (십의 자리 올림)',eg:'52 × 4',gen(){return mul1((u,t)=>!u&&t)}},
 {id:'g3_mu',name:'몇십 몇 × 몇 (일의 자리 올림)',eg:'27 × 3',gen(){return mul1((u,t)=>u&&!t)}},
 {id:'g3_mut',name:'몇십 몇 × 몇 (올림 두 번)',eg:'68 × 7',gen(){return mul1((u,t)=>u&&t)}},
 {id:'m21',name:'몇십 몇 × 몇 (종합)',eg:'47 × 6',gen(){const a=ri(12,98),b=ri(2,9);return I(`${a} × ${b} =`,a*b)}},
 T1('g3_m31a','세 자리 수 × 한 자리 수 (올림 없음)','213 × 3',()=>{const b=ri(2,4);const dg=()=>ri(0,Math.floor(9/b));const a=ri(1,Math.floor(9/b))*100+dg()*10+dg();return I(`${a} × ${b} =`,a*b)}),
 {id:'m31',name:'세 자리 수 × 한 자리 수 (올림 있음)',n:10,eg:'318 × 4',gen(){const a=ri(102,987),b=ri(2,9);return I(`${a} × ${b} =`,a*b)}},
 T1('g3_m1010','몇십 × 몇십','30 × 40',()=>{const a=r10(1,9),b=r10(1,9);return I(`${a} × ${b} =`,a*b)}),
 T1('g3_m2t','두 자리 수 × 몇십','23 × 40',()=>{const a=ri(11,99),b=r10(2,9);return Math.random()<.5?I(`${a} × ${b} =`,a*b):I(`${b} × ${a} =`,a*b)}),
 {id:'m22',name:'(두 자리 수) × (두 자리 수)',n:8,eg:'36 × 47',gen(){const a=ri(12,98),b=ri(12,98);return I(`${a} × ${b} =`,a*b)}},
 T1('g3_q1','몇십 ÷ 몇','60 ÷ 3',()=>{const b=ri(2,9),k=ri(1,Math.floor(9/b));return I(`${b*k*10} ÷ ${b} =`,k*10)}),
 T1('g3_q2','몇십 몇 ÷ 몇 (내림 없음)','48 ÷ 4',()=>{const b=ri(2,4),x=ri(1,Math.floor(9/b)),y=ri(0,Math.floor(9/b));return I(`${b*x*10+b*y} ÷ ${b} =`,x*10+y)}),
 T1('g3_q3','몇십 몇 ÷ 몇 (내림 있음, 나머지 없음)','72 ÷ 4',()=>{for(;;){const b=ri(2,9),q=ri(10,49),dd=b*q;if(dd<100&&Math.floor(dd/10)%b)return I(`${dd} ÷ ${b} =`,q)}}),
 {id:'d21',name:'(두 자리 수) ÷ (한 자리 수) 나머지',n:8,eg:'77 ÷ 4',gen(){const dv=ri(2,9);return DR(ri(Math.max(10,dv*2),99),dv)}},
 {id:'d31',name:'(세 자리 수) ÷ (한 자리 수)',n:8,eg:'538 ÷ 6',gen(){return DR(ri(100,999),ri(2,9))}},
 T1('g3_fr1','대분수를 가분수로','2 1/3 = □/3',()=>{const[n,d]=pr(2,9),w=ri(1,5);return I(`${mixT(w,n,d)} = □/${d}`,w*d+n)}),
 T1('g3_fr2','가분수를 대분수로','7/3 = □ 1/3',()=>{const[n,d]=pr(2,9),w=ri(1,5),N=w*d+n;return Math.random()<.5?I(`${N}/${d} = □ ${n}/${d}`,w):I(`${N}/${d} = ${w} □/${d}`,n)}),
 T1('g3_fr3','어떤 수의 분수만큼','12의 2/3',()=>{const[n,d]=pr(2,9),k=ri(2,9);return I(`${d*k}의 ${n}/${d} =`,n*k)})
],
g4:[ /* 4학년 1학기 3. 곱셈과 나눗셈 → 2학기 1. 분수의 덧셈과 뺄셈, 3. 소수의 덧셈과 뺄셈 */
 T1('g4_m1','두 자리 수 × 몇백, 몇천','34 × 200',()=>{const a=ri(11,99),b=ri(2,9)*pick([100,1000]);return I(`${a} × ${b} =`,a*b)}),
 T1('g4_m2','몇백, 몇천의 곱','300 × 40',()=>{const a=ri(1,9)*pick([10,100,1000]),b=ri(2,9)*pick([10,100]);return I(`${a} × ${b} =`,a*b)}),
 T1('g4_m3','세 자리 수 × 두 자리 수','326 × 47',()=>{const a=ri(102,987),b=ri(12,98);return I(`${a} × ${b} =`,a*b)}),
 T1('g4_m4','네 자리 수 × 두 자리 수','2408 × 36',()=>{const a=ri(1002,9876),b=ri(12,98);return I(`${a} × ${b} =`,a*b)}),
 T1('g4_m5','세 수의 곱셈','12 × 5 × 4',()=>{const a=ri(2,25),b=ri(2,9),c=ri(2,9);return I(`${a} × ${b} × ${c} =`,a*b*c)}),
 T1('g4_d1','몇십으로 나누기 (나머지 없음)','240 ÷ 30',()=>{const d=ri(1,9)*10,q=ri(2,9);return I(`${d*q} ÷ ${d} =`,q)}),
 T1('g4_d2','몇십으로 나누기 (나머지 있음)','257 ÷ 30',()=>{const d=ri(2,9)*10;for(;;){const dd=ri(d+1,d*10-1);if(dd%d)return DR(dd,d)}}),
 T1('g4_d3','두 자리 수 ÷ 두 자리 수 (나머지 없음)','84 ÷ 21',()=>{let d,q;do{d=ri(11,49);q=ri(2,9)}while(d*q>99);return I(`${d*q} ÷ ${d} =`,q)}),
 T1('g4_d4','두 자리 수 ÷ 두 자리 수 (나머지 있음)','89 ÷ 23',()=>{for(;;){const d=ri(11,49),dd=ri(d+1,99);if(dd%d)return DR(dd,d)}}),
 T1('g4_d5','세 자리 수 ÷ 두 자리 수 (나머지 없음)','336 ÷ 42',()=>{let d,q;do{d=ri(12,99);q=ri(2,9)}while(d*q<100);return I(`${d*q} ÷ ${d} =`,q)}),
 T1('g4_d6','세 자리 수 ÷ 두 자리 수 (몫이 한 자리, 나머지 있음)','350 ÷ 47',()=>{for(;;){const d=ri(12,99),dd=ri(Math.max(100,d+1),Math.min(999,d*10-1));if(dd%d)return DR(dd,d)}}),
 T1('d2','세 자리 수 ÷ 두 자리 수 (몫이 두 자리)','35)210',()=>{const dv=ri(11,49);return DR(ri(dv*10,999),dv)}),
 T1('g4_f1','분모가 같은 진분수의 덧셈 (합이 진분수)','2/7 + 3/7',()=>{const d=ri(3,12),a=ri(1,d-2),b=ri(1,d-1-a);return Frn(`${a}/${d} + ${b}/${d} =`,a+b,d)}),
 T1('g4_f2','분모가 같은 진분수의 덧셈 (합이 가분수)','5/7 + 4/7',()=>{const d=ri(3,12);let a,b;do{a=ri(1,d-1);b=ri(1,d-1)}while(a+b<=d);return Frn(`${a}/${d} + ${b}/${d} =`,a+b,d)}),
 T1('g4_f3','분모가 같은 대분수의 덧셈 (받아올림 없음)','1 2/7 + 2 3/7',()=>{const d=ri(3,12),a=ri(1,d-2),b=ri(1,d-1-a),w1=ri(1,5),w2=ri(1,5);return Frn(`${mixT(w1,a,d)} + ${mixT(w2,b,d)} =`,(w1+w2)*d+a+b,d)}),
 T1('g4_f4','분모가 같은 대분수의 덧셈 (받아올림 있음)','2 5/7 + 1 4/7',()=>{const d=ri(3,12);let a,b;do{a=ri(1,d-1);b=ri(1,d-1)}while(a+b<=d);const w1=ri(1,5),w2=ri(1,5);return Frn(`${mixT(w1,a,d)} + ${mixT(w2,b,d)} =`,(w1+w2)*d+a+b,d)}),
 T1('g4_f5','분모가 같은 진분수의 뺄셈','5/8 − 2/8',()=>{const d=ri(3,12),a=ri(2,d-1),b=ri(1,a-1);return Frn(`${a}/${d} − ${b}/${d} =`,a-b,d)}),
 T1('g4_f6','자연수 − 진분수','3 − 2/5',()=>{const d=ri(3,12),a=ri(1,d-1),w=ri(1,6);return Frn(`${w} − ${a}/${d} =`,w*d-a,d)}),
 T1('g4_f7','분모가 같은 대분수의 뺄셈 (받아내림 없음)','3 5/8 − 1 2/8',()=>{const d=ri(3,12),a=ri(2,d-1),b=ri(1,a-1),w1=ri(2,7),w2=ri(1,w1-1);return Frn(`${mixT(w1,a,d)} − ${mixT(w2,b,d)} =`,(w1-w2)*d+a-b,d)}),
 T1('g4_f8','분모가 같은 대분수의 뺄셈 (받아내림 있음)','4 2/8 − 1 5/8',()=>{const d=ri(3,12),a=ri(1,d-2),b=ri(a+1,d-1),w1=ri(2,7),w2=ri(1,w1-1);return Frn(`${mixT(w1,a,d)} − ${mixT(w2,b,d)} =`,(w1-w2)*d+a-b,d)}),
 T1('g4_f9','대분수와 진분수의 덧셈·뺄셈','2 3/7 + 5/7',()=>{const d=ri(3,12),a=ri(1,d-1),b=ri(1,d-1),w=ri(1,6);return Math.random()<.5?Frn(`${mixT(w,a,d)} + ${b}/${d} =`,w*d+a+b,d):Frn(`${mixT(w,a,d)} − ${b}/${d} =`,w*d+a-b,d)}),
 DEC(T1('g4_s1','소수 한 자리 수의 덧셈','0.4 + 0.3',()=>{const a=ri(1,9),b=ri(1,9);return Dc(`${dstr(a,10)} + ${dstr(b,10)} =`,(a+b)/10)})),
 DEC(T1('g4_s2','소수 두 자리 수 범위의 덧셈','0.45 + 0.3',()=>{const a=ri(11,99),b=ri(1,99);return Dc(`${dstr(a,100)} + ${dstr(b,100)} =`,(a+b)/100)})),
 DEC(T1('g4_s3','자연수가 있는 소수 두 자리 수의 덧셈','2.45 + 3.78',()=>{const a=ri(101,999),b=ri(101,999);return Dc(`${dstr(a,100)} + ${dstr(b,100)} =`,(a+b)/100)})),
 DEC(T1('g4_s4','소수 세 자리 수 범위의 덧셈','1.256 + 3.47',()=>{const a=ri(1001,9999),b=ri(11,999)*10;return Dc(`${dstr(a,1000)} + ${dstr(b,1000)} =`,(a+b)/1000)})),
 DEC(T1('g4_s5','소수 한 자리 수의 뺄셈','0.9 − 0.4',()=>{const a=ri(2,99),b=ri(1,a-1);return Dc(`${dstr(a,10)} − ${dstr(b,10)} =`,(a-b)/10)})),
 DEC(T1('g4_s6','소수 두 자리 수 범위의 뺄셈','0.72 − 0.35',()=>{const a=ri(20,99),b=ri(1,a-1);return Dc(`${dstr(a,100)} − ${dstr(b,100)} =`,(a-b)/100)})),
 DEC(T1('g4_s7','자연수가 있는 소수 두 자리 수의 뺄셈','5.32 − 2.67',()=>{const a=ri(200,999),b=ri(101,a-1);return Dc(`${dstr(a,100)} − ${dstr(b,100)} =`,(a-b)/100)})),
 DEC(T1('g4_s8','소수 세 자리 수 범위의 뺄셈','4.2 − 1.375',()=>{const a=ri(200,999)*10,b=ri(1001,a-1);return Dc(`${dstr(a,1000)} − ${dstr(b,1000)} =`,(a-b)/1000)}))
],
g5:[ /* 5학년 1학기: 혼합 계산 → 약수와 배수 → 약분과 통분 → 분수의 덧셈과 뺄셈 → 2학기 분수의 곱셈, 소수의 곱셈 */
 {id:'g5_x1',name:'덧셈과 뺄셈의 혼합 계산',eg:'45 − 18 + 27',gen(){return mixD(()=>{const a=ri(20,90),b=ri(5,a),c=ri(5,60);return pick([`${a} − ${b} + ${c}`,`${a} + ${c} − ${b}`,`${a} − ${b} − ${ri(1,a-b)}`])})}},
 {id:'g5_x2',name:'곱셈과 나눗셈의 혼합 계산',eg:'36 ÷ 4 × 7',gen(){return mixD(()=>{const b=ri(2,9),q=ri(2,12),c=ri(2,9);return pick([`${b*q} ÷ ${b} × ${c}`,`${c} × ${b*q} ÷ ${b}`])})}},
 {id:'g5_x3',name:'덧셈, 뺄셈, 곱셈의 혼합 계산',eg:'25 + 6 × 4 − 13',gen(){return mixD(()=>{const a=ri(10,60),b=ri(2,9),c=ri(2,9),d=ri(1,a);return pick([`${a} + ${b} × ${c} − ${d}`,`${a} − ${ri(1,Math.max(1,Math.floor(a/9)))} × ${c} + ${d}`])})}},
 {id:'g5_x4',name:'덧셈, 뺄셈, 나눗셈의 혼합 계산',eg:'40 − 56 ÷ 8 + 9',gen(){return mixD(()=>{const c=ri(2,9),q=ri(2,9),a=ri(q+1,60),d=ri(2,30);return pick([`${a} − ${c*q} ÷ ${c} + ${d}`,`${a} + ${c*q} ÷ ${c} − ${ri(1,a)}`])})}},
 {id:'g5_x5',name:'덧셈, 뺄셈, 곱셈, 나눗셈의 혼합 계산',eg:'30 + 4 × 6 − 42 ÷ 7',gen(){return mixD(()=>{const a=ri(10,60),b=ri(2,9),c=ri(2,9),e=ri(2,9),q=ri(2,9);return `${a} + ${b} × ${c} − ${e*q} ÷ ${e}`})}},
 {id:'g5_p1',name:'( )가 있는 덧셈·뺄셈',eg:'80 − (25 + 17)',gen(){return mixD(()=>{const a=ri(40,99),b=ri(5,30),c=ri(5,30);return pick([`${a} − (${b} + ${c})`,`${a} − (${b+c} − ${c})`,`(${a} − ${b}) + ${c}`])})}},
 {id:'g5_p2',name:'( )가 있는 곱셈·나눗셈',eg:'96 ÷ (4 × 3)',gen(){return mixD(()=>{const b=ri(2,6),c=ri(2,5),q=ri(2,9);return pick([`${q*b*c} ÷ (${b} × ${c})`,`${q} × (${b*c} ÷ ${c})`])})}},
 {id:'g5_p3',name:'( )가 있는 덧셈·뺄셈·곱셈',eg:'(12 + 8) × 3 − 15',gen(){return mixD(()=>{const a=ri(5,30),b=ri(5,30),c=ri(2,9);return pick([`(${a} + ${b}) × ${c} − ${ri(1,(a+b)*c)}`,`${ri(60,200)} − (${a} − ${ri(1,a-1)}) × ${c}`])})}},
 {id:'g5_p4',name:'( )가 있는 덧셈·뺄셈·나눗셈',eg:'(63 − 31) ÷ 8 + 5',gen(){return mixD(()=>{const c=ri(2,9),q=ri(2,12),b=ri(2,40),d=ri(1,30);return pick([`(${b+c*q} − ${b}) ÷ ${c} + ${d}`,(()=>{const r=ri(1,Math.max(1,q-1));return `${ri(q+1,80)} − (${c*(q-r)} + ${c*r}) ÷ ${c}`})()])})}},
 {id:'g5_p5',name:'( )가 있는 네 연산 혼합 계산',eg:'(15 + 9) × 3 − 48 ÷ 6',gen(){return mixD(()=>{const a=ri(5,30),b=ri(5,30),c=ri(2,9),e=ri(2,9),q=ri(2,9);return `(${a} + ${b}) × ${c} − ${e*q} ÷ ${e}`})}},
 {id:'g5_p6',name:'{ }가 있는 혼합 계산',eg:'{(8 + 4) × 5 − 12} ÷ 6',gen(){return mixD(()=>{const a=ri(2,15),b=ri(2,15),c=ri(2,9),e=ri(2,9),q=ri(2,12);const d=(a+b)*c-q*e;return `{(${a} + ${b}) × ${c} − ${d}} ÷ ${e}`})}},
 {id:'g5_dv',name:'약수의 개수',eg:'24의 약수의 개수',gen(){const n=ri(6,72);return I(`${n}의 약수의 개수 =`,nDiv(n))}},
 {id:'g5_ml',name:'배수 구하기',eg:'7의 배수 중 5번째 수',gen(){const a=ri(3,15),k=ri(3,12);return I(`${a}의 배수 중 ${k}번째 수 =`,a*k)}},
 {id:'g5_cd',name:'공약수의 개수',eg:'12와 18의 공약수의 개수',gen(){let a,b;do{a=ri(8,72);b=ri(8,72)}while(a===b||gcd(a,b)<2);return I(`${a}${numJo(a)} ${b}의 공약수의 개수 =`,nDiv(gcd(a,b)))}},
 {id:'gcd',name:'최대공약수 구하기',n:10,eg:'18과 24의 최대공약수',gen(){let x,y;do{x=ri(2,9);y=ri(2,9)}while(x===y||gcd(x,y)!==1);const g=ri(2,9);const a=g*x,b=g*y;return I(`${a}${numJo(a)} ${b}의 최대공약수 =`,g)}},
 {id:'g5_cm',name:'공배수 구하기',eg:'4와 6의 공배수 중 3번째로 작은 수',gen(){let a,b;do{a=ri(2,12);b=ri(2,12)}while(a===b||lcm(a,b)>60);const k=ri(2,4);return I(`${a}${numJo(a)} ${b}의 공배수 중 ${k}번째로 작은 수 =`,lcm(a,b)*k)}},
 {id:'lcm',name:'최소공배수 구하기',n:10,eg:'6과 8의 최소공배수',gen(){let a,b;do{a=ri(2,16);b=ri(2,16)}while(a===b||lcm(a,b)>120||lcm(a,b)===Math.max(a,b)&&Math.random()<.6);return I(`${a}${numJo(a)} ${b}의 최소공배수 =`,lcm(a,b))}},
 {id:'g5_eq',name:'크기가 같은 분수 만들기',eg:'2/3 = □/12',gen(){let n,d;do{d=ri(2,9);n=ri(1,d-1)}while(gcd(n,d)!==1);const k=ri(2,6);return Math.random()<.5?I(`${n}/${d} = □/${d*k}`,n*k):I(`${n*k}/${d*k} = □/${d}`,n)}},
 {id:'red',name:'약분하기 (기약분수로)',n:10,eg:'12/18 → 2/3',gen(){let n,d;do{d=ri(3,12);n=ri(1,d-1)}while(gcd(n,d)!==1);const k=ri(2,6);return Fr(`${n*k}/${d*k} =`,n,d)}},
 {id:'g5_cmd',name:'분수의 통분',eg:'3/4, 5/6 → 3/4 = □/12',gen(){let d1,d2;do{d1=ri(2,12);d2=ri(2,12)}while(d1===d2||lcm(d1,d2)>72);const n1=ri(1,d1-1),n2=ri(1,d2-1),L=Math.random()<.6?lcm(d1,d2):d1*d2;return Math.random()<.5?I(`${n1}/${d1}, ${n2}/${d2} 통분 → ${n1}/${d1} = □/${L}`,n1*L/d1):I(`${n1}/${d1}, ${n2}/${d2} 통분 → ${n2}/${d2} = □/${L}`,n2*L/d2)}},
 {id:'g5_f2d',name:'분수를 소수로 나타내기',eg:'3/4 = 0.75',dec:true,gen(){const d=pick([2,4,5,10,20,25,50]);let n;do{n=ri(1,d-1)}while(gcd(n,d)!==1&&Math.random()<.7);return Dc(`${n}/${d} =`,n/d)}},
 {id:'g5_d2f',name:'소수를 분수로 나타내기 (기약분수)',eg:'0.75 = 3/4',gen(){const d=pick([10,100]);let n;do{n=ri(1,d-1)}while(n%10===0&&d===100);const[a,b]=f2_(n,d);return Fr(`${n/d} =`,a,b)}},
 {id:'fadd',name:'분모가 다른 분수의 덧셈',n:8,eg:'1/2 + 2/3',gen(){let d1,d2;do{d1=ri(2,10);d2=ri(2,10)}while(d1===d2);const n1=ri(1,d1-1),n2=ri(1,d2-1);const[n,d]=f2(n1*d2+n2*d1,d1*d2);return Fr(`${n1}/${d1} + ${n2}/${d2} =`,n,d)}},
 {id:'g5_ma0',name:'대분수의 덧셈 (받아올림 없음)',eg:'1 1/3 + 2 1/4',gen(){return mixedOp('+',false)}},
 {id:'g5_ma1',name:'대분수의 덧셈 (받아올림 있음)',eg:'2 2/3 + 1 3/4',gen(){return mixedOp('+',true)}},
 {id:'fsub',name:'분모가 다른 분수의 뺄셈',n:8,eg:'3/4 − 1/6',gen(){let d1,d2,n1,n2;do{d1=ri(2,10);d2=ri(2,10);n1=ri(1,d1-1);n2=ri(1,d2-1)}while(d1===d2||n1*d2<=n2*d1);const[n,d]=f2(n1*d2-n2*d1,d1*d2);return Fr(`${n1}/${d1} − ${n2}/${d2} =`,n,d)}},
 {id:'g5_ms0',name:'대분수의 뺄셈 (받아내림 없음)',eg:'3 3/4 − 1 1/6',gen(){return mixedOp('−',false)}},
 {id:'g5_ms1',name:'대분수의 뺄셈 (받아내림 있음)',eg:'4 1/6 − 1 3/4',gen(){return mixedOp('−',true)}},
 T1('g5_fm1','분수 × 자연수','3/4 × 6',()=>{const[n,d]=pr(2,12),k=ri(2,9);return Fr(`${n}/${d} × ${k} =`,n*k,d)}),
 T1('g5_fm2','자연수 × 분수','6 × 3/4',()=>{const[n,d]=pr(2,12),k=ri(2,12);return Fr(`${k} × ${n}/${d} =`,n*k,d)}),
 T1('g5_fm3','진분수 × 진분수','3/4 × 2/9',()=>{const[n1,d1]=pr(2,9),[n2,d2]=pr(2,9);return Fr(`${n1}/${d1} × ${n2}/${d2} =`,n1*n2,d1*d2)}),
 T1('g5_fm4','대분수 × 대분수','1 1/2 × 2 2/3',()=>{const[n1,d1]=pr(2,6),[n2,d2]=pr(2,6),w1=ri(1,3),w2=ri(1,3);return Fr(`${mixT(w1,n1,d1)} × ${mixT(w2,n2,d2)} =`,(w1*d1+n1)*(w2*d2+n2),d1*d2)}),
 T1('g5_fm5','세 분수의 곱셈','1/2 × 2/3 × 3/5',()=>{const[a,b]=pr(2,8),[c,d]=pr(2,8),[e,f]=pr(2,8);return Fr(`${a}/${b} × ${c}/${d} × ${e}/${f} =`,a*c*e,b*d*f)}),
 DEC(T1('g5_dm1','소수 × 자연수','1.6 × 4',()=>{const a=ri(11,99),k=ri(2,9);return Math.random()<.5?Dc(`${dstr(a,10)} × ${k} =`,a*k/10):Dc(`${k} × ${dstr(a,100)} =`,a*k/100)})),
 DEC(T1('g5_dm2','곱의 소수점 위치','3.45 × 100',()=>{const a=ri(101,999),m=pick([10,100,1000]);return Math.random()<.5?Dc(`${dstr(a,100)} × ${m} =`,a*m/100):(()=>{const k=pick([10,100]);return Dc(`${a} × ${dstr(1,k)} =`,a/k)})()})),
 {id:'dmul',name:'소수의 곱셈',n:10,eg:'1.6 × 2.4',dec:true,gen(){const A=ri(11,99);if(Math.random()<.4){const b=ri(2,9);return Dc(`${A/10} × ${b} =`,A*b/10)}let B;do{B=ri(11,49)}while(B%10===0);return Dc(`${A/10} × ${B/10} =`,A*B/100)}},
 DEC(T1('g5_dm3','세 소수의 곱셈','0.2 × 1.5 × 4',()=>{const a=ri(1,9),b=ri(11,29),c=ri(2,9);return Dc(`${dstr(a,10)} × ${dstr(b,10)} × ${c} =`,a*b*c/100)}))
],
g6:[ /* 6학년 1학기 1. 분수의 나눗셈, 3. 소수의 나눗셈, 4. 비와 비율 → 2학기 1·2. 나눗셈, 4. 비례식과 비례배분 */
 T1('g6_f1','분수 ÷ 자연수','4/5 ÷ 2',()=>{const[n,d]=pr(2,12),k=ri(2,9);return Fr(`${n}/${d} ÷ ${k} =`,n,d*k)}),
 T1('g6_f2','분수와 자연수의 곱셈·나눗셈','3/4 × 6 ÷ 9',()=>{const[n,d]=pr(2,12),a=ri(2,9),b=ri(2,9);return Fr(`${n}/${d} × ${a} ÷ ${b} =`,n*a,d*b)}),
 DEC(T1('g6_d1','소수 ÷ 자연수','7.2 ÷ 3',()=>{const k=ri(2,9),q=ri(11,99);return Dc(`${dstr(q*k,10)} ÷ ${k} =`,q/10)})),
 DEC(T1('g6_d2','소수 ÷ 자연수 (0을 내려 계산)','3.6 ÷ 8',()=>{for(;;){const k=pick([2,4,5,8]),q=ri(11,199);if((q*k)%10===0&&(q*k)%100!==0){return Dc(`${dstr(q*k,100)} ÷ ${k} =`,q/100)}}})),
 DEC(T1('g6_d3','자연수 ÷ 자연수 (몫을 소수로)','7 ÷ 4',()=>{for(;;){const b=pick([2,4,5,8,20,25]),a=ri(1,60);const v=a/b;if(!Number.isInteger(v)&&Math.round(v*1000)===v*1000)return Dc(`${a} ÷ ${b} =`,v)}})),
 DEC(T1('g6_d4','자연수 ÷ 자연수 (반올림해서 소수 첫째 자리까지)','10 ÷ 3 ≈ 3.3',()=>{for(;;){const b=pick([3,6,7,9,11,12]),a=ri(5,99);if(a%b)return Dc(`${a} ÷ ${b} ≈ (소수 첫째 자리까지)`,Math.round(a/b*10)/10)}})),
 DEC(T1('g6_r1','비율을 소수로 나타내기','3 : 4의 비율 = 0.75',()=>{const b=pick([2,4,5,10,20,25,50]),a=ri(1,b*2);return Dc(`${a} : ${b}의 비율 (소수) =`,a/b)})),
 T1('g6_r2','백분율','3/4 = □%',()=>{const b=pick([2,4,5,10,20,25,50]),a=ri(1,b);return Math.random()<.5?I(`${a}/${b} = □%`,a*100/b):I(`${dstr(a*100/b,100)} = □%`,a*100/b)}),
 T1('g6_q1','분모가 같은 분수의 나눗셈','6/7 ÷ 2/7',()=>{const d=ri(3,13),a=ri(1,d-1);let b;do{b=ri(1,d-1)}while(b===a);return Fr(`${a}/${d} ÷ ${b}/${d} =`,a,b)}),
 T1('g6_q2','분모가 다른 분수의 나눗셈','3/4 ÷ 2/5',()=>{let n1,d1,n2,d2;do{[n1,d1]=pr(2,10);[n2,d2]=pr(2,10)}while(d1===d2);return Fr(`${n1}/${d1} ÷ ${n2}/${d2} =`,n1*d2,d1*n2)}),
 T1('g6_q3','대분수의 나눗셈','2 1/3 ÷ 1 3/4',()=>{const[n1,d1]=pr(2,8),[n2,d2]=pr(2,8),w1=ri(1,4),w2=ri(1,3);return Fr(`${mixT(w1,n1,d1)} ÷ ${mixT(w2,n2,d2)} =`,(w1*d1+n1)*d2,d1*(w2*d2+n2))}),
 DEC(T1('g6_e1','소수 한 자리 수 ÷ 소수 한 자리 수','4.8 ÷ 0.6',()=>{const b=ri(2,19),q=ri(2,15);return I(`${dstr(b*q,10)} ÷ ${dstr(b,10)} =`,q)})),
 DEC(T1('g6_e2','소수 두 자리 수 ÷ 소수 두 자리 수','2.56 ÷ 0.32',()=>{const b=ri(11,99),q=ri(2,15);return I(`${dstr(b*q,100)} ÷ ${dstr(b,100)} =`,q)})),
 DEC(T1('g6_e3','자릿수가 다른 두 소수의 나눗셈','5.4 ÷ 0.45',()=>{for(;;){const b=ri(11,99),q=ri(2,30);if((b*q)%10===0&&b%10)return I(`${dstr(b*q,100)} ÷ ${dstr(b,100)} =`,q)}})),
 DEC(T1('g6_e4','자연수 ÷ 소수','12 ÷ 0.4',()=>{for(;;){const b=ri(2,25),q=ri(2,60);if((b*q)%10===0)return I(`${b*q/10} ÷ ${dstr(b,10)} =`,q)}})),
 DEC(T1('g6_e5','소수의 나눗셈에서 나머지 구하기','몫을 자연수까지 구할 때 나머지',()=>{for(;;){const b=ri(2,9),dd=ri(30,299);const r=dd%(b*10);if(r)return Dc(`${dstr(dd,10)} ÷ ${b}의 몫을 자연수까지 구할 때 나머지 =`,r/10)}})),
 T1('g6_e6','소수 ÷ 분수, 분수 ÷ 소수','0.6 ÷ 3/5',()=>{const x=ri(1,19),[n,d]=pr(2,9);return Math.random()<.5?Fr(`${dstr(x,10)} ÷ ${n}/${d} =`,x*d,10*n):Fr(`${n}/${d} ÷ ${dstr(x,10)} =`,n*10,d*x)}),
 T1('g6_p1','가장 작은 자연수의 비로 나타내기','12 : 18 = 2 : □',()=>{let a,b;do{a=ri(1,9);b=ri(1,9)}while(a===b||gcd(a,b)!==1);const k=ri(2,9);return I(`${a*k} : ${b*k} = ${a} : □`,b)}),
 T1('g6_p2','비례식에서 □ 구하기','3 : 5 = 12 : □',()=>{const a=ri(1,9),b=ri(1,9),k=ri(2,9);return pick([I(`${a} : ${b} = ${a*k} : □`,b*k),I(`${a} : ${b} = □ : ${b*k}`,a*k),I(`□ : ${b} = ${a*k} : ${b*k}`,a)])}),
 T1('g6_p3','소수·분수가 있는 비례식','0.4 : 0.6 = 2 : □',()=>{let a,b;do{a=ri(1,9);b=ri(1,9)}while(a===b||gcd(a,b)!==1);return Math.random()<.5?I(`${dstr(a,10)} : ${dstr(b,10)} = ${a} : □`,b):I(`1/${a+1} : 1/${b+1} = ${b+1} : □`,a+1)}),
 T1('g6_p4','비례배분','35를 3 : 4로 나누기',()=>{const a=ri(1,9),b=ri(1,9),k=ri(2,12);return Math.random()<.5?I(`${(a+b)*k}${objJo((a+b)*k)} ${a} : ${b}로 나눌 때 앞의 몫 =`,a*k):I(`${(a+b)*k}${objJo((a+b)*k)} ${a} : ${b}로 나눌 때 뒤의 몫 =`,b*k)}),
 T1('g6_p5','연비로 비례배분','60을 1 : 2 : 3으로 나누기',()=>{const a=ri(1,5),b=ri(1,5),c=ri(1,5),k=ri(2,10);return I(`${(a+b+c)*k}${objJo((a+b+c)*k)} ${a} : ${b} : ${c}로 나눌 때 가운데 몫 =`,b*k)})
]};

const fieldsOf=p=>p.t==='dr'?['q','r']:p.t==='fr'?['w','n','d']:['v'];
const qText=p=>p.t==='dr'?`${p.dd} ÷ ${p.dv}`:p.q.replace(/ =$/,'');
function isBlank(p,a){a=a||{};if(p.t==='dr')return !a.q;if(p.t==='fr')return !a.n&&!a.w;return !a.v}
function okAns(p,a){a=a||{};
 if(p.t==='int')return !!a.v&&+a.v===p.a;
 if(p.t==='dec')return !!a.v&&/^\d*\.?\d+$/.test(a.v)&&Math.abs(+a.v-p.a)<1e-9;
 if(p.t==='dr')return !!a.q&&+a.q===p.a[0]&&+(a.r||0)===p.a[1];
 if(p.t==='fr'){const[tn,td]=p.a;const w=+(a.w||0);
   if(!a.n&&!a.d)return !!a.w&&td===1&&w===tn;
   if(!a.n||!a.d)return false;const n=+a.n,d=+a.d;if(!d)return false;
   if(!p.nr&&gcd(n,d)!==1)return false;if(w>0&&n>=d)return false;
   return (w*d+n)*td===tn*d}
 return false}
function ansText(p){if(p.t==='dr')return `몫 ${p.a[0]}, 나머지 ${p.a[1]}`;if(p.t==='fr'){const[n,d]=p.a;if(d===1)return String(n);const w=Math.floor(n/d);return w?`${w} ${n%d}/${d}`:`${n}/${d}`}return fmtNum(p.a)}

/* ---------- 연산: 하루 80문제, 난이도 순서대로 자동 진행 ---------- */
const DAY_GOAL=80;
const HEAVY=new Set(['m31','m22','d21','d31','fadd','fsub','d2','g3_a44','g3_s44','g3_pm4','g5_x5','g5_p3','g5_p4','g5_p5','g5_p6','g5_ma0','g5_ma1','g5_ms0','g5_ms1','g5_cmd','g4_m3','g4_m4','g4_d4','g4_d5','g4_d6','g4_f3','g4_f4','g4_f7','g4_f8','g5_fm4','g5_fm5','g5_dm3','g6_q2','g6_q3','g6_e3','g6_e5','g6_e6','g6_f2','g6_p5']);
const sheetN=t=>HEAVY.has(t.id)?10:20;
/* 기록으로 지금 단계를 계산: 처음 제출 정답률 90% 이상 학습지를 2장 연속하면 다음 단계 */
function progOf(k){const list=TOP[k.lv];let step=0,streak=0;
 sheetsOf(k.id).filter(s=>s.mode==='calc'&&s.lv===k.lv).sort((a,b)=>a.ts-b.ts).forEach(s=>{
  if(step>=list.length||s.topic!==list[step].id)return;const n=s.probs.length||1,acc=1-(s.wrong0||0)/n;
  if(acc>=0.9){streak++;if(streak>=2){step++;streak=0}}else streak=0});
 return {step,streak,len:list.length}}
const todayCount=k=>sheetsOf(k.id).filter(s=>s.mode==='calc'&&s.date===today()).reduce((t,s)=>t+s.probs.length,0);

/* ---------- 학생 고르기: 그룹·학년으로 나누어 보기 (관리자) ---------- */
let kgroups=[];let kf=(()=>{try{return JSON.parse(lsGet('mm.kf')||'null')||{g:null,lv:''}}catch(e){return {g:null,lv:''}}})();
const grpOf=x=>x.family?'__family':(x.group||'__none');
const grpName=g=>g==='__family'?'가족':g==='__none'?'그룹 없음':((kgroups.find(x=>x.id===g)||{}).name||'그룹');
function grpList(){const ids=['__family',...kgroups.map(g=>g.id),'__none'];return ids.filter(g=>kids.some(x=>grpOf(x)===g))}
function kidPicker(k,extra){
 const gl=grpList();const many=adminView()&&(gl.length>1||kids.length>4);
 const card=x=>`<button class="kid" data-kid="${esc(x.id)}" aria-pressed="${x.id===k.id}"><b>${esc(x.name)}</b><span>${esc(LV[x.lv].name)} 과정</span></button>`;
 const grid=l=>`<div class="kids" style="grid-template-columns:repeat(${Math.min(Math.max(l.length,1),4)},minmax(0,1fr));${extra||''}">${l.map(card).join('')}</div>`;
 if(!many)return grid(kids);
 if(kf.g==null||(kf.g!==''&&!gl.includes(kf.g)))kf.g=grpOf(k);
 const inG=kids.filter(x=>kf.g===''||grpOf(x)===kf.g);const lvs=LVSEL.filter(l=>inG.some(x=>x.lv===l));
 if(kf.lv&&!lvs.includes(kf.lv))kf.lv='';
 const shown=inG.filter(x=>!kf.lv||x.lv===kf.lv);
 const chip=(attr,v,cur,t,n)=>`<button class="chip" ${attr}="${esc(v)}" aria-pressed="${v===cur}">${esc(t)}${n!=null?` <small>${n}</small>`:''}</button>`;
 const bar=`<div class="kfbar"><div class="chips"><b>그룹</b>${chip('data-kg','',kf.g,'전체',kids.length)}${gl.map(g=>chip('data-kg',g,kf.g,grpName(g),kids.filter(x=>grpOf(x)===g).length)).join('')}</div>
 ${lvs.length>1?`<div class="chips"><b>학년</b>${chip('data-kl','',kf.lv,'전체')}${lvs.map(l=>chip('data-kl',l,kf.lv,LV[l].name,inG.filter(x=>x.lv===l).length)).join('')}</div>`:''}</div>`;
 const body=kf.g===''?gl.map(g=>{const l=shown.filter(x=>grpOf(x)===g);return l.length?`<h3 class="kgh">${esc(grpName(g))} <small>${l.length}명</small></h3>${grid(l)}`:''}).join(''):(shown.length?grid(shown):'<p class="note">이 조건에 맞는 학생이 없어요.</p>');
 return `<div class="kpick" style="${extra||''}">${bar}${body}</div>`;
}
function setKf(o){kf={...kf,...o};lsSet('mm.kf',JSON.stringify(kf));
 const inG=kids.filter(x=>(kf.g===''||grpOf(x)===kf.g)&&(!kf.lv||x.lv===kf.lv));
 if(inG.length&&!inG.some(x=>x.id===kidId)){kidId=inG[0].id;lsSet('mm.kid',kidId)}render()}

/* ---------- 최상위 사고력 (하루 1문제, 직접 만든 문제) ---------- */
const objJo=n=>'2459'.includes(String(n).slice(-1))?'를':'을';
const numB=n=>'013678'.includes(String(n).slice(-1));
const iga=n=>numB(n)?'이':'가';
const roJo=n=>'360'.includes(String(n).slice(-1))?'으로':'로';
const waJo=n=>numB(n)?'과':'와';
const THINK={
k7:[
 ()=>{const a=ri(2,6),b=ri(2,6);return{q:`친구들이 한 줄로 서 있어요. 지우는 앞에서 ${a}번째, 뒤에서 ${b}번째에 서 있어요. 줄에 선 친구는 모두 몇 명일까요?`,a:a+b-1,u:'명',hint:'그림으로 동그라미를 그려 보세요. 지우를 두 번 세지 않았나요?',sol:`앞에서 ${a}번째까지는 ${a}명이고, 지우 뒤에는 ${b-1}명이 더 있어요. ${a} + ${b-1} = ${a+b-1}(명)`}},
 ()=>{const x=ri(2,3),y=ri(2,4);return{q:`사과 1개의 무게는 귤 ${x}개의 무게와 같아요. 귤 1개의 무게는 방울토마토 ${y}개의 무게와 같아요. 사과 1개의 무게는 방울토마토 몇 개의 무게와 같을까요?`,a:x*y,u:'개',hint:'사과를 귤로 바꾸고, 귤을 하나씩 방울토마토로 바꿔 보세요.',sol:`사과 1개 = 귤 ${x}개이고, 귤 1개마다 방울토마토 ${y}개예요. ${Array(x).fill(y).join(' + ')} = ${x*y}(개)`}},
 ()=>{const c=ri(1,4),r=ri(1,3);return{q:`마당에 닭과 토끼가 모두 ${c+r}마리 있어요. 다리를 세어 보니 모두 ${2*c+4*r}개였어요. 토끼는 몇 마리일까요?`,a:r,u:'마리',hint:'모두 닭이라고 생각하면 다리는 몇 개일까요? 토끼는 닭보다 다리가 2개 더 많아요.',sol:`모두 닭이면 다리는 ${2*(c+r)}개예요. 실제보다 ${2*r}개 적으니, 토끼 한 마리마다 다리 2개씩 더해 주면 토끼는 ${r}마리예요.`}},
 ()=>{const a=ri(1,5),d=ri(2,4);const q=[0,1,2,3].map(i=>a+d*i);return{q:`규칙에 따라 수를 늘어놓았어요. ${q.join(', ')}, □ 에서 □에 알맞은 수는 무엇일까요?`,a:a+4*d,u:'',hint:'옆의 수와 얼마씩 차이가 나는지 살펴보세요.',sol:`${d}씩 커지는 규칙이에요. ${q[3]} + ${d} = ${a+4*d}`}},
 ()=>{const m=ri(3,7),d=ri(2,4);return{q:`형은 나보다 ${d}살 많아요. 내 나이와 형의 나이를 더하면 ${2*m+d}살이에요. 나는 몇 살일까요?`,a:m,u:'살',hint:`형의 나이에서 ${d}살을 빼면 나와 똑같아져요.`,sol:`${2*m+d} − ${d} = ${2*m}이고, 이것은 내 나이를 두 번 더한 것이에요. ${m} + ${m} = ${2*m}이므로 나는 ${m}살이에요.`}},
 ()=>{const n=ri(3,5);return{q:`블록으로 계단을 쌓아요. 1층짜리 계단은 블록 1개, 2층짜리 계단은 블록 3개(1 + 2)가 필요해요. ${n}층짜리 계단을 쌓으려면 블록이 몇 개 필요할까요?`,a:n*(n+1)/2,u:'개',hint:'3층짜리 계단은 1 + 2 + 3개예요.',sol:`${Array.from({length:n},(_,i)=>i+1).join(' + ')} = ${n*(n+1)/2}(개)`}},
 ()=>{const n=ri(3,5);return{q:`${n}명의 친구가 서로 한 번씩 악수를 했어요. 악수는 모두 몇 번 했을까요?`,a:n*(n-1)/2,u:'번',hint:'첫 번째 친구는 몇 명과 악수할까요? 두 번째 친구는 이미 한 악수를 빼면 몇 번 남을까요?',sol:`${Array.from({length:n-1},(_,i)=>n-1-i).join(' + ')} = ${n*(n-1)/2}(번)`}},
],
g3:[
 ()=>{const c=ri(5,15),r=ri(3,12);return{q:`농장에 닭과 돼지가 모두 ${c+r}마리 있어요. 다리 수를 세어 보니 모두 ${2*c+4*r}개였어요. 돼지는 몇 마리일까요?`,a:r,u:'마리',hint:'모두 닭이라고 생각하고 다리 수를 비교해 보세요.',sol:`모두 닭이면 다리는 ${c+r} × 2 = ${2*(c+r)}개. 실제와 ${2*r}개 차이가 나요. 돼지 한 마리는 닭보다 다리가 2개 많으니 ${2*r} ÷ 2 = ${r}(마리)`}},
 ()=>{const d=ri(3,8),k=ri(6,15);return{q:`길이가 ${d*k} m인 길의 한쪽에 처음부터 끝까지 ${d} m 간격으로 나무를 심으려고 해요. 나무는 모두 몇 그루 필요할까요?`,a:k+1,u:'그루',hint:'짧은 길로 그림을 그려 보세요. 간격의 수와 나무의 수는 같을까요?',sol:`간격은 ${d*k} ÷ ${d} = ${k}군데이고, 양 끝에 모두 심으니 나무는 간격보다 1그루 많아요. ${k} + 1 = ${k+1}(그루)`}},
 ()=>{const sm=ri(10,60),b=sm+ri(4,30);return{q:`두 수의 합은 ${b+sm}이고, 차는 ${b-sm}이에요. 두 수 중에서 큰 수는 얼마일까요?`,a:b,u:'',hint:'합에 차를 더하면 큰 수를 두 번 더한 것과 같아요.',sol:`(${b+sm} + ${b-sm}) ÷ 2 = ${2*b} ÷ 2 = ${b}`}},
 ()=>{const x=ri(6,25),m=ri(3,9);return{q:`어떤 수에 ${m}${objJo(m)} 곱해야 할 것을 잘못하여 ${m}${objJo(m)} 더했더니 ${x+m}이 되었어요. 바르게 계산하면 얼마일까요?`,a:x*m,u:'',hint:'먼저 어떤 수를 거꾸로 구해 보세요.',sol:`어떤 수는 ${x+m} − ${m} = ${x}. 바르게 계산하면 ${x} × ${m} = ${x*m}`}},
 ()=>{const n=ri(5,12);return{q:`성냥개비로 정사각형을 옆으로 이어 붙여 만들어요. 정사각형 1개에는 4개, 2개에는 7개가 필요해요. 정사각형 ${n}개를 만들려면 성냥개비가 몇 개 필요할까요?`,a:3*n+1,u:'개',hint:'정사각형이 하나 늘 때마다 성냥개비가 몇 개 늘어날까요?',sol:`처음 4개에서 정사각형이 하나 늘 때마다 3개씩 늘어요. 4 + 3 × ${n-1} = ${3*n+1}(개)`}},
 ()=>{const ds=shuffle([1,2,3,4,5,6,7,8,9]).slice(0,3).sort((a,b)=>b-a);const [a,b,c]=ds;return{q:`숫자 카드 3장(${shuffle(ds).join(', ')})을 한 번씩만 사용하여 세 자리 수를 만들어요. 만들 수 있는 수 중에서 두 번째로 큰 수는 무엇일까요?`,a:a*100+c*10+b,u:'',hint:'가장 큰 수를 먼저 만들고, 뒤의 두 자리를 바꿔 보세요.',sol:`가장 큰 수는 ${a}${b}${c}, 두 번째로 큰 수는 ${a}${c}${b}`}},
 ()=>{const g=ri(3,9),r=ri(4,15);return{q:`가지고 있던 구슬의 절반을 형에게 주고, 남은 구슬 중에서 ${g}개를 동생에게 주었더니 ${r}개가 남았어요. 처음 가지고 있던 구슬은 몇 개일까요?`,a:2*(r+g),u:'개',hint:'끝에서부터 거꾸로 생각해 보세요.',sol:`동생에게 주기 전에는 ${r} + ${g} = ${r+g}개. 이것이 절반이므로 처음에는 ${r+g} × 2 = ${2*(r+g)}(개)`}},
],
g5:[
 ()=>{const [a,b,c]=pick([[4,6,9],[6,8,12],[4,5,6],[6,9,12],[8,12,18],[5,6,8],[4,6,10]]);const L=lcm(lcm(a,b),c),r=ri(1,a-1),N=ri(100,400),k=Math.floor((N-r)/L)+1,v=L*k+r;
  return{d:3,q:`어떤 자연수를 ${a}${roJo(a)} 나누어도, ${b}${roJo(b)} 나누어도, ${c}${roJo(c)} 나누어도 나머지는 항상 ${r}입니다. 이런 수 중에서 ${N}보다 큰 수 가운데 가장 작은 수는 무엇일까요?`,a:v,u:'',hint:`나머지 ${r}을(를) 빼면 ${a}, ${b}, ${c} 어느 것으로도 나누어떨어지는 수가 돼요. 그런 수는 무엇의 배수일까요?`.replace(`${r}을(를)`,`${r}${objJo(r)}`),sol:`${a}, ${b}, ${c}의 최소공배수는 ${L}입니다. 구하는 수는 (${L}의 배수) + ${r} 꼴이에요. ${L} × ${k-1} + ${r} = ${L*(k-1)+r} 은 ${N}보다 크지 않고, ${L} × ${k} + ${r} = ${v} 이 ${N}보다 큰 가장 작은 수예요.`}},
 ()=>{const [a,b,c]=pick([[4,6,8],[5,6,8],[6,8,9],[3,4,5],[4,6,9],[6,9,10],[4,5,6]]);const L=lcm(lcm(a,b),c),s=ri(1,Math.min(a,b,c)-1),k=Math.floor((999+s)/L),v=L*k-s;
  return{d:4,q:`어떤 세 자리 수를 ${a}${roJo(a)} 나누면 나머지가 ${a-s}, ${b}${roJo(b)} 나누면 나머지가 ${b-s}, ${c}${roJo(c)} 나누면 나머지가 ${c-s}입니다. 이런 수 중에서 가장 큰 세 자리 수는 무엇일까요?`,a:v,u:'',hint:`나누는 수와 나머지의 차이를 살펴보세요. 그 수에 ${s}만큼 더하면 어떻게 될까요?`,sol:`나머지가 모두 나누는 수보다 ${s}만큼 작으므로, 구하는 수에 ${s}${objJo(s)} 더하면 ${a}, ${b}, ${c}의 공배수가 돼요. 최소공배수는 ${L}이므로 구하는 수는 (${L}의 배수) − ${s} 꼴이에요. 이 중 999보다 크지 않은 가장 큰 수는 ${L} × ${k} − ${s} = ${v}`}},
 ()=>{let x,y;do{x=ri(2,9);y=ri(2,9)}while(x===y||gcd(x,y)!==1);const g=ri(4,15),A=g*Math.max(x,y),B=g*Math.min(x,y);
  return{d:3,q:`가로 ${A} cm, 세로 ${B} cm인 직사각형 모양의 종이를 남는 부분 없이 크기가 같은 정사각형 여러 장으로 자르려고 해요. 정사각형을 될 수 있는 대로 크게 자르면 모두 몇 장이 될까요?`,a:x*y,u:'장',hint:'정사각형의 한 변은 가로와 세로를 모두 나누어떨어지게 해야 해요. 가장 큰 그런 수는?',sol:`${A}${waJo(A)} ${B}의 최대공약수는 ${g}이므로 정사각형의 한 변은 ${g} cm. 가로로 ${A} ÷ ${g} = ${A/g}장, 세로로 ${B} ÷ ${g} = ${B/g}장이므로 ${A/g} × ${B/g} = ${x*y}(장)`}},
 ()=>{let x,y;do{x=ri(2,9);y=ri(2,9)}while(x===y||gcd(x,y)!==1);const g=ri(3,12),A=g*Math.max(x,y),B=g*Math.min(x,y);
  return{d:3,q:`가로 ${A} m, 세로 ${B} m인 직사각형 모양 공원의 둘레에 같은 간격으로 나무를 심으려고 해요. 네 모퉁이에는 반드시 나무를 심고, 나무는 될 수 있는 대로 적게 심으려면 모두 몇 그루가 필요할까요?`,a:2*(x+y),u:'그루',hint:'간격이 가로와 세로를 모두 나누어떨어지게 해야 모퉁이에 심을 수 있어요. 나무를 적게 심으려면 간격은?',sol:`간격은 ${A}${waJo(A)} ${B}의 최대공약수인 ${g} m. 둘레는 (${A} + ${B}) × 2 = ${2*(A+B)} m이고, 둥글게 이어진 둘레에서는 간격의 수와 나무의 수가 같아요. ${2*(A+B)} ÷ ${g} = ${2*(x+y)}(그루)`}},
 ()=>{let a,b,L;do{a=ri(3,12)*4;b=ri(3,12)*3;L=lcm(a,b)}while(a===b||L/a<3||L/a>12);
  return{d:3,q:`톱니가 ${a}개인 톱니바퀴 ㉮와 톱니가 ${b}개인 톱니바퀴 ㉯가 맞물려 돌고 있어요. 처음에 맞물렸던 두 톱니가 다시 처음으로 맞물리려면 ㉮는 적어도 몇 바퀴 돌아야 할까요?`,a:L/a,u:'바퀴',hint:'두 톱니바퀴가 맞물려 지나간 톱니의 수는 언제나 같아요.',sol:`맞물려 지나간 톱니 수는 ${a}${waJo(a)} ${b}의 공배수여야 하고, 가장 작은 것은 최소공배수 ${L}개입니다. ㉮는 ${L} ÷ ${a} = ${L/a}(바퀴)`}},
 ()=>{const iv=pick([[12,18],[15,20],[10,25],[12,16],[8,12,20],[6,10,15],[12,15,20]]);const L=iv.reduce(lcm),nm=['㉮','㉯','㉰'],v=Math.floor(300/L)+1;
  return{d:3,q:`버스 터미널에서 ${iv.map((m,i)=>`${nm[i]} 버스는 ${m}분마다`).join(', ')} 출발해요. 오전 7시에 ${iv.length===2?'두':'세'} 버스가 동시에 출발했어요. 오전 7시부터 낮 12시까지 ${iv.length===2?'두':'세'} 버스가 동시에 출발하는 것은 모두 몇 번일까요? (오전 7시와 낮 12시도 넣어서 세어요.)`,a:v,u:'번',hint:'동시에 출발하는 간격은 몇 분일까요? 오전 7시부터 낮 12시까지는 몇 분일까요?',sol:`${iv.join(', ')}의 최소공배수는 ${L}이므로 ${L}분마다 동시에 출발해요. 7시부터 12시까지는 300분이고 300 ÷ ${L} = ${Math.floor(300/L)}${300%L?` … ${300%L}`:''}. 오전 7시의 1번을 더하면 ${v}(번)`}},
 ()=>{let a,b,c,d,L,n;do{b=ri(3,9);d=ri(3,9);a=ri(1,b-1);c=ri(1,d-1);L=lcm(b,d)*ri(1,3);n=c*L/d-a*L/b-1}while(gcd(a,b)!==1||gcd(c,d)!==1||b===d||L>72||n<3||n>20);
  return{d:3,q:`${a}/${b}보다 크고 ${c}/${d}보다 작은 분수 중에서 분모가 ${L}인 분수는 모두 몇 개일까요?`,a:n,u:'개',hint:`두 분수를 분모가 ${L}인 분수로 통분해 보세요.`,sol:`${a}/${b} = ${a*L/b}/${L}, ${c}/${d} = ${c*L/d}/${L}. 분자가 ${a*L/b+1}부터 ${c*L/d-1}까지이므로 ${c*L/d-1} − ${a*L/b+1} + 1 = ${n}(개)`}},
 ()=>{const N=pick([12,15,18,20,21,24,28,30,36,40]);const l=[];for(let i=1;i<N;i++)if(gcd(i,N)===1)l.push(i);
  return{d:4,q:`분모가 ${N}인 진분수(1/${N}, 2/${N}, …, ${N-1}/${N}) 중에서 더 이상 약분할 수 없는 기약분수는 모두 몇 개일까요?`,a:l.length,u:'개',hint:`${N}을(를) 소수의 곱으로 나타내 보세요. 분자가 그 소수의 배수이면 약분할 수 있어요.`.replace(`${N}을(를)`,`${N}${objJo(N)}`),sol:`분자와 ${N}의 최대공약수가 1인 것만 기약분수예요. 분자는 ${l.join(', ')}로 모두 ${l.length}개`}},
 ()=>{let p,q;do{q=ri(3,9);p=ri(1,q-1)}while(gcd(p,q)!==1);const k=ri(3,12),S=k*(p+q);
  return{d:3,q:`분모와 분자의 합이 ${S}인 분수가 있어요. 이 분수를 기약분수로 나타내면 ${p}/${q}입니다. 처음 분수의 분모는 얼마일까요?`,a:k*q,u:'',hint:`${p}/${q}의 분모와 분자에 같은 수를 곱한 분수예요. 그때 분모와 분자의 합은 어떻게 변할까요?`,sol:`${p}/${q}의 분모와 분자의 합은 ${p+q}입니다. ${S} ÷ ${p+q} = ${k}이므로 분모와 분자에 ${k}${objJo(k)} 곱한 분수 ${p*k}/${q*k}. 분모는 ${q*k}`}},
 ()=>{const a=ri(3,9),x=a*ri(4,15),b=ri(5,30),W=x*a-b;
  return{d:3,q:`어떤 수를 ${a}${roJo(a)} 나눈 다음 ${b}${objJo(b)} 더해야 할 것을, 잘못하여 ${a}${objJo(a)} 곱한 다음 ${b}${objJo(b)} 뺐더니 ${W}이(가) 되었어요. 바르게 계산하면 얼마일까요?`.replace(`${W}이(가)`,`${W}${iga(W)}`),a:x/a+b,u:'',hint:'잘못 계산한 과정을 거꾸로 되돌려 먼저 어떤 수를 구하세요.',sol:`어떤 수를 □라 하면 □ × ${a} − ${b} = ${W}, □ × ${a} = ${W+b}, □ = ${x}. 바르게 계산하면 ${x} ÷ ${a} + ${b} = ${x/a+b}`}},
 ()=>{let A,B,C;do{A=2*ri(15,25);B=2*ri(15,25);C=2*ri(15,25)}while(new Set([A,B,C]).size<3);const p=(A+B)/2,q=(B+C)/2,r=(A+C)/2,M=Math.max(A,B,C);
  return{d:4,q:`가, 나, 다 세 사람이 있어요. 가와 나의 몸무게 평균은 ${p} kg, 나와 다의 평균은 ${q} kg, 가와 다의 평균은 ${r} kg입니다. 세 사람 중에서 가장 무거운 사람의 몸무게는 몇 kg일까요?`,a:M,u:'kg',hint:'평균 × 2 = 두 사람 몸무게의 합. 세 개의 합을 모두 더하면 각 사람이 몇 번씩 들어갈까요?',sol:`가+나 = ${2*p}, 나+다 = ${2*q}, 가+다 = ${2*r}. 모두 더하면 (가+나+다) × 2 = ${2*(p+q+r)}이므로 가+나+다 = ${p+q+r}. 가 = ${p+q+r} − ${2*q} = ${A}, 나 = ${p+q+r} − ${2*r} = ${B}, 다 = ${p+q+r} − ${2*p} = ${C}. 가장 무거운 사람은 ${M} kg`}},
 ()=>{let k,m,n,S;do{k=ri(3,7);m=ri(2,k-1);n=ri(2,20);S=n*(m-1)/(k-m)}while(!Number.isInteger(S)||S<4||S>14);
  return{d:4,q:`올해 어머니의 나이는 아들 나이의 ${k}배예요. ${n}년 뒤에는 어머니의 나이가 아들 나이의 ${m}배가 돼요. 올해 아들은 몇 살일까요?`,a:S,u:'살',hint:'아들 나이를 □라고 하고, 몇 년이 지나도 두 사람의 나이 차이는 변하지 않는다는 것을 이용해 보세요.',sol:`올해 아들 □살, 어머니 □ × ${k}살이에요. ${n}년 뒤: 어머니 (□ × ${k} + ${n}) = (□ + ${n}) × ${m}. 정리하면 □ × ${k-m} = ${n*(m-1)}, □ = ${S}. 확인: 올해 ${S}살·${S*k}살, ${n}년 뒤 ${S+n}살·${S*k+n}살 (${m}배)`}},
 ()=>{const y=ri(5,20),dd=ri(2,10),x=y+dd,P=2*(x+y);
  return{d:3,q:`둘레가 ${P} cm이고, 가로가 세로보다 ${dd} cm 더 긴 직사각형이 있어요. 이 직사각형의 넓이는 몇 cm²일까요?`,a:x*y,u:'cm²',hint:'가로와 세로의 합은 둘레의 절반이에요. 합과 차를 알면 두 수를 구할 수 있어요.',sol:`가로 + 세로 = ${P} ÷ 2 = ${x+y}, 가로 − 세로 = ${dd}. 세로 = (${x+y} − ${dd}) ÷ 2 = ${y}, 가로 = ${x}. 넓이 = ${x} × ${y} = ${x*y}(cm²)`}},
 ()=>{let a,b,h;do{a=ri(3,15);b=ri(a+2,24);h=ri(4,16)}while((a+b)*h%2);const S=(a+b)*h/2;
  return{d:3,q:`넓이가 ${S} cm²인 사다리꼴이 있어요. 윗변의 길이는 ${a} cm, 아랫변의 길이는 ${b} cm입니다. 이 사다리꼴의 높이는 몇 cm일까요?`,a:h,u:'cm',hint:'(사다리꼴의 넓이) = (윗변 + 아랫변) × 높이 ÷ 2 를 거꾸로 생각해 보세요.',sol:`(${a} + ${b}) × 높이 ÷ 2 = ${S}이므로 ${a+b} × 높이 = ${2*S}, 높이 = ${2*S} ÷ ${a+b} = ${h}(cm)`}},
 ()=>{const n=ri(5,15);
  return{d:4,q:`1/(1×2) + 1/(2×3) + 1/(3×4) + … + 1/(${n}×${n+1}) 의 값을 기약분수로 나타냈을 때, 분모와 분자의 합은 얼마일까요?`,a:2*n+1,u:'',hint:'1/(1×2) = 1 − 1/2, 1/(2×3) = 1/2 − 1/3 처럼 두 분수의 차로 바꿔 보세요.',sol:`각 항을 1/(□×(□+1)) = 1/□ − 1/(□+1)로 바꾸면 가운데가 모두 지워져서 1 − 1/${n+1} = ${n}/${n+1}. 분모와 분자의 합은 ${n+1} + ${n} = ${2*n+1}`}},
 ()=>{const N=ri(30,200),ps=[2,3,5,7,11,13].filter(p=>p*p<=N);
  return{d:4,q:`1부터 ${N}까지의 자연수 중에서 약수가 꼭 3개인 수는 모두 몇 개일까요?`,a:ps.length,u:'개',hint:'4의 약수는 1, 2, 4로 3개예요. 9는? 6은? 약수가 3개인 수들의 공통점을 찾아보세요.',sol:`약수가 3개인 수는 (소수) × (소수) 꼴, 즉 소수를 두 번 곱한 수예요(약수: 1, 소수, 자기 자신). ${N} 이하에는 ${ps.map(p=>`${p*p}`).join(', ')}로 ${ps.length}개`}},
 ()=>{const n=ri(6,15),o=4*n-4;
  return{d:3,q:`바둑돌을 속이 꽉 찬 정사각형 모양으로 빈틈없이 늘어놓았어요. 가장 바깥쪽 둘레에 놓인 바둑돌이 ${o}개라면, 바둑돌은 모두 몇 개일까요?`,a:n*n,u:'개',hint:'한 변에 n개를 놓으면 둘레의 바둑돌은 몇 개일까요? 모퉁이를 두 번 세지 않게 조심하세요.',sol:`한 변에 □개면 둘레는 □ × 4 − 4(모퉁이 겹침)개. □ × 4 − 4 = ${o}, □ = ${n}. 전체는 ${n} × ${n} = ${n*n}(개)`}},
 ()=>{const [a,b]=pick([[6,3],[12,6],[10,15],[20,30],[12,4],[6,12],[30,15],[24,8],[36,12]]);const t=a*b/(a+b);
  return{d:3,q:`어떤 일을 하는 데 가은이는 혼자 ${a}일, 나은이는 혼자 ${b}일이 걸려요. 두 사람이 함께 하면 며칠 만에 끝낼 수 있을까요?`,a:t,u:'일',hint:'전체 일의 양을 1이라고 하면, 하루에 각자 얼마만큼 할까요?',sol:`하루에 가은이는 1/${a}, 나은이는 1/${b}만큼 해요. 함께 하면 하루에 1/${a} + 1/${b} = 1/${t}이므로 ${t}일`}},
 ()=>{const N=ri(100,300),[a,b]=pick([[2,3],[3,4],[4,6],[3,5],[2,5],[4,10],[6,8]]);const L=lcm(a,b),v=N-Math.floor(N/a)-Math.floor(N/b)+Math.floor(N/L);
  return{d:4,q:`1부터 ${N}까지의 자연수 중에서 ${a}의 배수도 아니고 ${b}의 배수도 아닌 수는 모두 몇 개일까요?`,a:v,u:'개',hint:`${a}의 배수와 ${b}의 배수를 빼면, 두 수의 공배수는 두 번 빠져요.`,sol:`${a}의 배수 ${Math.floor(N/a)}개, ${b}의 배수 ${Math.floor(N/b)}개, 공배수(${L}의 배수) ${Math.floor(N/L)}개. ${N} − ${Math.floor(N/a)} − ${Math.floor(N/b)} + ${Math.floor(N/L)} = ${v}(개)`}},
 ()=>{const n=ri(4,7);let t=0;for(let i=1;i<=n;i++)t+=i*i;
  return{d:3,q:`가로 ${n}칸, 세로 ${n}칸인 바둑판 모양의 그림이 있어요. 이 그림에서 찾을 수 있는 크고 작은 정사각형은 모두 몇 개일까요?`,a:t,u:'개',hint:'1칸짜리, 2칸짜리(2×2) … 크기별로 나누어 세어 보세요.',sol:`${Array.from({length:n},(_,i)=>`${i+1}×${i+1} 크기 ${(n-i)*(n-i)}개`).join(', ')}. 모두 더하면 ${t}개`}},
]};

/* ---------- 문장제 templates ---------- */
const NM=['민준','서연','지우','하준','도윤','수아','지호','하은','예준','유나','시우','소율'];
const two=()=>{const a=pick(NM);let b;do{b=pick(NM)}while(b===a);return [nm(a),nm(b)]};
const UNITS=['개','명','마리','권','장','자루','원','번','cm','m','L','살','줄','도막','상자','봉지'];
const WT={
k7:[
 ()=>{const a=ri(5,9),b=ri(1,a-1),[x,y]=two();return{s:`${jo(x,'은','는')} 사탕을 [${a}개] 가지고 있었습니다. ${jo(y,'이','가')} 사탕을 [${b}개] 가져갔습니다. <남은 사탕은 몇 개>일까요?`,c:[[`${jo(x,'이','가')} 가지고 있던 사탕`,a,'g'],[`${jo(y,'이','가')} 가져간 사탕`,b,'g'],['남은 사탕 수',a-b,'a']],u:'개',ex:[0,'−',1,'=',2]}},
 ()=>{const a=ri(2,7),b=ri(1,10-a);return{s:`연못에 오리가 [${a}마리] 있었습니다. 오리 [${b}마리]가 더 날아왔습니다. <연못에 있는 오리는 모두 몇 마리>일까요?`,c:[['처음 있던 오리',a,'g'],['더 날아온 오리',b,'g'],['모두 오리 수',a+b,'a']],u:'마리',ex:[0,'+',1,'=',2]}},
 ()=>{const a=ri(2,6),b=ri(1,10-a);return{s:`바구니에 사과가 [${a}개], 귤이 [${b}개] 있습니다. <사과와 귤은 모두 몇 개>일까요?`,c:[['사과 수',a,'g'],['귤 수',b,'g'],['사과와 귤을 합한 수',a+b,'a']],u:'개',ex:[0,'+',1,'=',2]}},
 ()=>{const a=ri(5,10),b=ri(1,a-1);return{s:`버스에 [${a}명]이 타고 있었습니다. 정류장에서 [${b}명]이 내렸습니다. <버스에 남은 사람은 몇 명>일까요?`,c:[['처음 타고 있던 사람',a,'g'],['내린 사람',b,'g'],['남은 사람 수',a-b,'a']],u:'명',ex:[0,'−',1,'=',2]}},
 ()=>{const a=ri(5,10),b=ri(1,a-1);return{s:`빨간 색연필이 [${a}자루], 파란 색연필이 [${b}자루] 있습니다. <빨간 색연필은 파란 색연필보다 몇 자루 더 많을까요>?`,c:[['빨간 색연필 수',a,'g'],['파란 색연필 수',b,'g'],['더 많은 색연필 수',a-b,'a']],u:'자루',ex:[0,'−',1,'=',2]}},
 ()=>{const a=ri(2,6),b=ri(1,9-a);return{s:`나는 구슬을 [${a}개] 가지고 있습니다. 동생은 나보다 구슬을 [${b}개] 더 많이 가지고 있습니다. <동생이 가진 구슬은 몇 개>일까요?`,c:[['내가 가진 구슬',a,'g'],['동생이 더 가진 구슬',b,'g'],['동생이 가진 구슬 수',a+b,'a']],u:'개',ex:[0,'+',1,'=',2]}},
 ()=>{const a=ri(5,10),b=ri(1,a-1);return{s:`풍선이 [${a}개] 있었습니다. 그중에서 [${b}개]가 터졌습니다. <남은 풍선은 몇 개>일까요?`,c:[['처음 있던 풍선',a,'g'],['터진 풍선',b,'g'],['남은 풍선 수',a-b,'a']],u:'개',ex:[0,'−',1,'=',2]}},
],
g3:[
 ()=>{const a=ri(120,680),b=ri(105,300);return{s:`도서관에 책이 [${a}권] 있었습니다. 새 책을 [${b}권] 더 사 왔습니다. <도서관에 있는 책은 모두 몇 권>일까요?`,c:[['처음 있던 책',a,'g'],['새로 사 온 책',b,'g'],['모두 책 수',a+b,'a']],u:'권',ex:[0,'+',1,'=',2]}},
 ()=>{const a=ri(105,400),b=ri(a+20,800),[x]=two();return{s:`${jo(x,'은','는')} 줄넘기를 어제 [${a}번], 오늘 [${b}번] 했습니다. <오늘은 어제보다 몇 번 더 많이> 했을까요?`,c:[['오늘 한 줄넘기 수',b,'g'],['어제 한 줄넘기 수',a,'g'],['더 많이 한 수',b-a,'a']],u:'번',ex:[0,'−',1,'=',2]}},
 ()=>{const a=ri(12,48),b=ri(3,9);return{s:`초콜릿이 한 상자에 [${a}개]씩 들어 있습니다. [${b}상자]에 들어 있는 <초콜릿은 모두 몇 개>일까요?`,c:[['한 상자의 초콜릿 수',a,'g'],['상자 수',b,'g'],['모두 초콜릿 수',a*b,'a']],u:'개',ex:[0,'×',1,'=',2]}},
 ()=>{const b=ri(2,9),q=ri(2,9);return{s:`색종이 [${b*q}장]을 [${b}명]에게 똑같이 나누어 주려고 합니다. <한 명에게 몇 장>씩 줄 수 있을까요?`,c:[['전체 색종이 수',b*q,'g'],['나누어 줄 사람 수',b,'g'],['한 명이 받는 색종이 수',q,'a']],u:'장',ex:[0,'÷',1,'=',2]}},
 ()=>{const a=ri(25,60),b=ri(5,a-5),c=ri(6,30);return{s:`귤이 [${a}개] 있었습니다. 그중에서 [${b}개]를 먹고, 귤을 [${c}개] 더 사 왔습니다. <지금 있는 귤은 몇 개>일까요?`,c:[['처음 있던 귤',a,'g'],['먹은 귤',b,'g'],['더 사 온 귤',c,'g'],['지금 있는 귤 수',a-b+c,'a']],u:'개',ex:[0,'−',1,'+',2,'=',3]}},
 ()=>{const a=ri(6,15),b=ri(3,8),c=ri(3,a*b-5);return{s:`사탕이 한 봉지에 [${a}개]씩 [${b}봉지] 있습니다. 그중에서 [${c}개]를 동생에게 주었습니다. <남은 사탕은 몇 개>일까요?`,c:[['한 봉지의 사탕 수',a,'g'],['봉지 수',b,'g'],['동생에게 준 사탕',c,'g'],['남은 사탕 수',a*b-c,'a']],u:'개',ex:[0,'×',1,'−',2,'=',3]}},
 ()=>{const a=ri(3,9)*100,b=ri(4,12)*100,c=ri(2,8);return{s:`사과 한 개는 [${a}원], 배 한 개는 {${b}원}입니다. 사과 [${c}개]를 사려면 <얼마>가 필요할까요?`,c:[['사과 한 개의 값',a,'g'],['배 한 개의 값',b,'x'],['사는 사과 수',c,'g'],['필요한 돈',a*c,'a']],u:'원',ex:[0,'×',2,'=',3]}},
 ()=>{const b=ri(3,9),q=ri(3,9);return{s:`리본 [${b*q} cm]를 [${b} cm]씩 자르면 <몇 도막>이 될까요?`,c:[['전체 리본 길이',b*q,'g'],['한 도막의 길이',b,'g'],['도막 수',q,'a']],u:'도막',ex:[0,'÷',1,'=',2]}},
 ()=>{const b=ri(3,8),q=ri(3,9);return{s:`학생 [${b*q}명]이 한 줄에 [${b}명]씩 서려고 합니다. <모두 몇 줄>이 될까요?`,c:[['전체 학생 수',b*q,'g'],['한 줄에 서는 학생 수',b,'g'],['줄 수',q,'a']],u:'줄',ex:[0,'÷',1,'=',2]}},
],
g5:[
 ()=>{const a=ri(6,15)*100,b=ri(2,6),c=ri(3,9)*100;return{s:`한 권에 [${a}원]인 공책을 [${b}권] 사고, [${c}원]인 지우개를 한 개 샀습니다. <내야 할 돈은 모두 얼마>일까요?`,c:[['공책 한 권의 값',a,'g'],['산 공책 수',b,'g'],['지우개 값',c,'g'],['내야 할 돈',a*b+c,'a']],u:'원',ex:[0,'×',1,'+',2,'=',3]}},
 ()=>{let p,a,b;do{p=pick([5000,10000]);a=ri(6,18)*50;b=ri(2,6)}while(a*b>=p);const[x]=two();return{s:`${jo(x,'은','는')} [${p}원]을 내고 한 자루에 [${a}원]인 색연필을 [${b}자루] 샀습니다. <거스름돈은 얼마>일까요?`,c:[['낸 돈',p,'g'],['색연필 한 자루의 값',a,'g'],['산 색연필 수',b,'g'],['거스름돈',p-a*b,'a']],u:'원',ex:[0,'−',1,'×',2,'=',3]}},
 ()=>{const b=ri(3,6),g=ri(4,8),c=ri(2,5);return{s:`학생 [${b*g}명]이 한 모둠에 [${b}명]씩 모둠을 만들었습니다. 모둠마다 공을 [${c}개]씩 나누어 주면 <필요한 공은 모두 몇 개>일까요?`,c:[['전체 학생 수',b*g,'g'],['한 모둠의 학생 수',b,'g'],['한 모둠에 주는 공',c,'g'],['필요한 공의 수',g*c,'a']],u:'개',ex:[0,'÷',1,'×',2,'=',3]}},
 ()=>{let A;do{A=ri(5,25)}while(A%10===0);const b=ri(3,9);return{s:`주스가 한 병에 [${A/10} L]씩 들어 있습니다. [${b}병]에 들어 있는 <주스는 모두 몇 L>일까요?`,c:[['한 병의 주스 양',A/10,'g'],['병의 수',b,'g'],['모든 주스의 양',A*b/10,'a']],u:'L',ex:[0,'×',1,'=',2]}},
 ()=>{const c=ri(2,6),q=ri(2,9),b=ri(3,20);return{s:`끈 [${b+c*q} m] 중에서 [${b} m]를 사용했습니다. 남은 끈을 [${c}명]이 똑같이 나누어 가지면 <한 명이 가지는 끈은 몇 m>일까요?`,c:[['처음 끈의 길이',b+c*q,'g'],['사용한 끈의 길이',b,'g'],['나누어 가지는 사람 수',c,'g'],['한 명이 가지는 끈',q,'a']],u:'m',ex:['(',0,'−',1,')','÷',2,'=',3]}},
 ()=>{const d=pick([6,8,9,10,12]);let x,y;do{x=ri(1,d-2);y=ri(1,d-2)}while(x+y>=d||x===y);return{s:`형은 피자 한 판의 [${x}/${d}]를 먹고, 동생은 [${y}/${d}]를 먹었습니다. <두 사람이 먹은 피자는 전체의 몇 분의 몇>일까요?`,c:[['형이 먹은 피자',x/d,'g'],['동생이 먹은 피자',y/d,'g'],['두 사람이 먹은 피자',(x+y)/d,'a']],u:'',ex:[0,'+',1,'=',2],fr:true}},
 ()=>{const a=ri(36,48),b=ri(26,34),c=ri(2,5);return{s:`어머니의 나이는 [${a}살]입니다. 나는 어머니보다 [${b}살] 적고, 동생은 나보다 [${c}살] 적습니다. <동생의 나이는 몇 살>일까요?`,c:[['어머니의 나이',a,'g'],['어머니와 나의 나이 차이',b,'g'],['나와 동생의 나이 차이',c,'g'],['동생의 나이',a-b-c,'a']],u:'살',ex:[0,'−',1,'−',2,'=',3]}},
 ()=>{const b=ri(4,9),g=ri(3,9),c=ri(5,30)*100;return{s:`사과 [${b*g}개]를 한 상자에 [${b}개]씩 담았습니다. 한 상자를 [${c}원]에 팔면 <사과를 판 돈은 모두 얼마>일까요?`,c:[['전체 사과 수',b*g,'g'],['한 상자의 사과 수',b,'g'],['한 상자의 값',c,'g'],['판 돈',g*c,'a']],u:'원',ex:[0,'÷',1,'×',2,'=',3]}}
]};
const WN={k7:3,g3:4,g5:4};
function mkWord(fn,ti){
 let o;for(let t=0;t<80;t++){o=fn();const v=o.c.map(c=>Math.round(c[1]*1e6));if(new Set(v).size===v.length&&v.every(x=>x>0))break}
 const units=o.u?shuffle([o.u,...shuffle(UNITS.filter(u=>u!==o.u)).slice(0,2)]):[];
 return {ti,s:o.s,c:o.c,u:o.u,units,ex:o.ex,order:shuffle(o.c.map((_,i)=>i)),fr:!!o.fr};
}
function parseWords(s){
 const re=/(\[[^\]]+\]|<[^>]+>|\{[^}]+\})|(\s+)|([^\s\[<{]+)/g;const words=[];let cur=null,m;
 while((m=re.exec(s))){
  if(m[2]){cur=null;continue}
  if(!cur){cur={pre:'',core:'',post:'',tag:null};words.push(cur)}
  if(m[1]){cur.tag={'[':'g','<':'a','{':'x'}[m[1][0]];cur.core=m[1].slice(1,-1)}
  else if(cur.tag)cur.post+=m[3];else cur.pre+=m[3];
 }
 words.forEach(w=>{if(!w.tag){w.core=w.pre;w.pre=''}});
 words.forEach((w,k)=>{const full=w.pre+w.core+w.post;w.cut=k<words.length-1&&/[.?!]$/.test(full)});
 return words;
}
function parseNum(s){if(s==null||s==='')return NaN;const m=/^(\d+)\/(\d+)$/.exec(s);if(m)return +m[2]?+m[1]/+m[2]:NaN;if(/^\d*\.?\d+$/.test(s))return +s;return NaN}
function evalTok(t){let i=0;const pk=()=>t[i];
 function E(){let v=T();while(pk()==='+'||pk()==='−'){const o=t[i++];const r=T();v=o==='+'?v+r:v-r}return v}
 function T(){let v=Fa();while(pk()==='×'||pk()==='÷'){const o=t[i++];const r=Fa();v=o==='×'?v*r:v/r}return v}
 function Fa(){const x=t[i++];if(x==='('){const v=E();if(t[i++]!==')')return NaN;return v}return typeof x==='number'?x:NaN}
 const v=E();return i===t.length?v:NaN}
const near=(a,b)=>Math.abs(a-b)<1e-9;

/* ---------- storage ---------- */
const store={sheets:new Map(),state:'loading'};
let saveQ={};
const {sb,me}=ctx;
/* 신문읽기·체크리스트(kids-checklist)와 같은 Google 계정·승인 정보(kc_profiles)를 쓴다 */
const KC_LV={k:'g1',low:'g3',high:'g5'};
const gradeLv=g=>{const m=/(\d)\s*학년/.exec(g||'');return m&&+m[1]>=1&&+m[1]<=6?'g'+m[1]:null};
const isAdmin=()=>!!(me&&me.role==='parent'&&me.status==='approved');
function saveSheet(s){
 const c=clone(s);store.sheets.set(c.id,c);
 const prev=saveQ[c.id]||Promise.resolve();
 saveQ[c.id]=prev.then(async()=>{const {error}=await sb.from('mm_sheets').upsert({id:c.id,kid:c.kid,mode:c.mode,sheet_date:c.date,data:c,updated_at:new Date().toISOString()});if(error)throw error}).catch(e=>toast('기록을 저장하지 못했어요. 인터넷 연결을 확인해 주세요.'));
}
function saveKids(){
 sb.from('mm_kids').upsert(kids.map(k=>({kid:k.id,lv:k.lv,updated_at:new Date().toISOString()}))).then(({error})=>{if(error)toast('과정을 저장하지 못했어요')})}
async function sbLoad(){
 const [a,b,c,d,m]=await Promise.all([
  sb.from('mm_sheets').select('id,data').order('created_at',{ascending:true}).limit(5000),
  sb.from('kc_students').select('id,name,level,grade,family,sort,group_id').eq('active',true).order('sort'),
  sb.from('mm_kids').select('kid,lv'),
  sb.from('kc_groups').select('id,name,sort,active').order('sort'),
  /* 관리자 명단은 전체 회원관리에서 시나몬 권한을 받은 아이만. 시나일보만 쓰는 아이는 넣지 않는다 */
  isAdmin()?sb.rpc('mm_members'):null]);
 if(d&&!d.error)kgroups=d.data||[];
 if(a.error){store.state='err'}else{const m=new Map();a.data.forEach(r=>{if(r.data&&typeof r.data==='object')m.set(r.id,r.data)});store.sheets=m;store.state='ok'}
 if(!b.error&&!(m&&m.error)){const ok=new Set(m&&m.data||[]);const L=new Map((c.data||[]).map(r=>[r.kid,r.lv]));
  kids=b.data.filter(x=>isAdmin()?ok.has(x.id):x.id===me.kid).sort((x,y)=>(y.family?1:0)-(x.family?1:0)).map(x=>({id:x.id,name:String(x.name||x.id).slice(0,12),family:!!x.family,group:x.group_id||null,lv:L.get(x.id)?normLv(L.get(x.id)):x.family?(KC_LV[x.level]||gradeLv(x.grade)||'g3'):(gradeLv(x.grade)||'g3')}));
  if(!kids.length&&!isAdmin()){ctx.noAccess();return}}
 if(kids.length&&!kids.some(k=>k.id===kidId))kidId=kids[0].id;
 if(view==='home'||view==='topics'||view==='anl')render();
}
/* ---------- ui state ---------- */
let view='home',week=0,S=null,phase='ready',elapsed=0,t0=0,tick=null,F=null,pen=false,penMode='draw',viewRun=null;
const adminView=isAdmin;
let tool='o',badW=new Set(),badCut=new Set(),badN=new Set(),badU=false,msg={};
function toast(t){const e=$('#toast');e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,2600)}
function modal(html,btns){return new Promise(res=>{const m=$('#modal');m.innerHTML=`<div class="box" role="dialog" aria-modal="true">${html}<div class="btns">${btns.map((b,i)=>`<button class="${b.cls||'btn ghost'}" data-r="${i}">${esc(b.t)}</button>`).join('')}</div></div>`;m.hidden=false;
 m.onclick=e=>{const b=e.target.closest('[data-r]');if(b){m.hidden=true;res({r:+b.dataset.r,box:m})}};const f=m.querySelector('input,button');f&&f.focus()})}
function startTimer(){stopTimer();elapsed=0;t0=Date.now();const c=$('#clock');c&&(c.textContent='00:00');tick=setInterval(()=>{elapsed=Math.floor((Date.now()-t0)/1000);const c=$('#clock');if(c)c.textContent=fmt(elapsed)},250)}
function stopTimer(){if(tick){clearInterval(tick);tick=null;elapsed=Math.floor((Date.now()-t0)/1000)}}

function sheetsOf(kid){return [...store.sheets.values()].filter(s=>s.kid===kid&&s.runs&&s.runs.length)}
function stampInfo(s){const t=s.stamp;if(t==='100')return['s-100','100'];if(t==='오답제출')return['s-fix','오답<br>제출'];if(t==='완료')return['s-done','완료'];return['s-sub','제출']}

/* ---------- render: home ---------- */
function render(){
 padEl.hidden=true;
 if(view==='home')return renderHome();
 if(view==='topics')return renderTopics();
 if(view==='calc')return renderCalc();
 if(view==='word')return renderWord();
 if(view==='review')return renderReview();
 if(view==='think')return renderThink();
 if(view==='anl')return renderAnl();
}
function weekRange(off){const d=new Date();d.setHours(0,0,0,0);const day=(d.getDay()+6)%7;const mon=new Date(d);mon.setDate(d.getDate()-day-7*off);const sun=new Date(mon);sun.setDate(mon.getDate()+6);return[mon,sun]}
function renderHome(){
 if(!kids.length){app.innerHTML=`<div class="hero"><div class="wrapw"><div><h1>시나몬(수학)</h1><p>아이 명단을 불러오지 못했어요</p></div></div></div><div class="wrapw"><div class="empty" style="margin-top:14px">인터넷 연결을 확인한 뒤 <button class="lnk" data-act="recheck">다시 불러오기</button> <button class="lnk" data-act="logout">로그아웃</button></div></div>`;return}
 const k=kidOf(kidId);const now=new Date();const pg=progOf(k),tc=todayCount(k);const thinkToday=sheetsOf(k.id).find(s=>s.mode==='think'&&s.date===today());
 const [mon,sun]=weekRange(week);const a=ds(mon),b=ds(sun);
 const list=sheetsOf(k.id).filter(s=>s.date>=a&&s.date<=b).sort((x,y)=>x.ts-y.ts);
 const avg=list.length?list.reduce((t,s)=>t+(s.total||0),0)/list.length:0;
 const need=list.filter(s=>s.stamp==='제출').length,perfect=list.filter(s=>s.stamp==='100').length;
 const groups=[];list.forEach(s=>{const key=s.mode+'|'+s.tname;let g=groups.find(g=>g.key===key);if(!g){g={key,name:s.tname,mode:s.mode,items:[]};groups.push(g)}g.items.push(s)});
 const st=store.state;
 const note=st==='loading'?'<p class="note">기록을 불러오는 중이에요…</p>':st==='err'?'<p class="note">기록을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.</p>':'';
 app.innerHTML=`<div class="hero"><div class="wrapw"><div><h1>시나몬(수학)</h1><p>오늘도 한 장씩, 차근차근</p></div><div class="date">${now.getMonth()+1}월 ${now.getDate()}일 (${DAYS[(now.getDay()+6)%7]})</div></div></div>
 <div class="wrapw">
  ${kidPicker(k)}
  <div class="rowlink"><span class="note" style="margin:0">${isAdmin()?'관리자 · 모든 아이 보기':'내 기록만 보여요'}</span><button class="lnk" data-act="topics">연산 진도표</button>${adminView()?'<button class="lnk" data-act="anl">오답 분석</button>':''}${isAdmin()?'<button class="lnk" data-act="kids">과정 바꾸기</button>':''}<button class="lnk" data-act="logout">로그아웃</button></div>
  <div class="modes">
   <button class="mode c" data-act="calc"><div><h2>연산</h2><p>${pg.step<pg.len?`${pg.step+1}단계 · ${esc(TOP[k.lv][pg.step].name)}`:'모든 단계 통과! 섞어서 복습해요'}</p></div><div><div class="eg">${rich((TOP[k.lv][pg.step]||TOP[k.lv][pg.len-1]).eg)} …</div><div class="goal">오늘 ${tc} / ${DAY_GOAL}문제${tc>=DAY_GOAL?' · 목표 달성!':''}</div><div class="gbar"><i style="width:${Math.min(100,tc/DAY_GOAL*100)}%"></i></div></div></button>
   <button class="mode t" data-act="think"><div><h2>최상위 사고력</h2><p>하루에 4문제, 깊이 생각해서 풀어요</p></div><div class="eg">${thinkToday?(thinkToday.stamp==='100'||thinkToday.stamp==='오답제출'?'오늘 문제 해결 ✓':(thinkToday.done!=null&&thinkToday.items&&thinkToday.done>=thinkToday.items.length?'오늘 문제 마침 ✓':`오늘 ${thinkToday.done||0}/${(thinkToday.items||[0]).length} 풀었어요`)):'오늘의 4문제'}</div></button>
   <button class="mode w" data-act="word"><div><h2>문장제</h2><p>끊고, 동그라미·밑줄 치고, 말로 식을 세운 다음 숫자로</p></div><div class="eg">${sheetsOf(k.id).some(s=>s.mode==='word'&&s.date===today())?'오늘 문제 마침 ✓':WN[band(k.lv)]+'문제 한 세트'}</div></button>
  </div>
  ${adminView()?`<a class="ext" href="https://www.11math.com/calc" target="_blank" rel="noopener"><b>일일수학(11math) 연산문제지 ↗</b><span>${esc(LV[k.lv].name.replace('초등 ',''))} 문제지를 골라 보거나 인쇄해요 · 새 창에서 열려요 · 관리자에게만 보여요</span></a>`:''}
  <section>
   <div class="sec-h"><h2>${esc(k.name)}의 주간 학습 현황</h2>
    <div class="tabs">${[2,1,0].map(w=>`<button data-week="${w}" aria-pressed="${week===w}">${w===0?'이번 주':w===1?'지난주':'2주 전'}</button>`).join('')}</div></div>
   <div class="sum"><div class="big">제출 <em>${list.length}</em>장</div><div>1장 평균 학습 시간 <b>${list.length?fmtL(avg):'-'}</b></div><div>100점 <b>${perfect}</b>장</div><div>오답 수정이 남은 학습지 <b style="color:var(--indigo)">${need}</b>장</div><small>${mon.getMonth()+1}월 ${mon.getDate()}일(월) ~ ${sun.getMonth()+1}월 ${sun.getDate()}일(일)</small></div>
   ${note}
   ${groups.length?groups.map(g=>`<div class="grp"><i>${g.mode==='calc'?'연산':g.mode==='word'?'문장제':'사고력'}</i>${esc(g.name)}</div><div class="cards">${g.items.map(cardHTML).join('')}</div>`).join(''):`<div class="empty" style="margin-top:14px">이 주에 제출한 학습지가 아직 없어요.</div>`}
  </section>
 </div>`;
}
function cardHTML(s){const[cls,txt]=stampInfo(s);
 const mini=s.mode==='calc'?s.probs.slice(0,5).map((p,i)=>`(${i+1}) ${qText(p)}`).join('\n'):s.mode==='think'?String((thinkNorm(clone(s)).items[0]||{p:{}}).p.q||'').slice(0,60)+'…':String(s.probs[0]&&s.probs[0].s||'').replace(/[\[\]<>{}]/g,'').slice(0,60)+'…';
 return `<button class="tc" data-open="${esc(s.id)}"><span class="day">${dayOf(s.date)}</span><div class="mini">${esc(mini)}</div><span class="stp ${cls}">${txt}</span><span class="cap">#${esc(s.no)} <span class="tm">${fmt(Math.round(s.total||0))}</span></span></button>`}
function renderTopics(){
 const k=kidOf(kidId);const pg=progOf(k);const done=sheetsOf(k.id).filter(s=>s.mode==='calc'&&s.lv===k.lv);
 app.innerHTML=`<div class="bar"><button class="back" data-act="home" aria-label="뒤로">‹</button><h2 style="font-size:26px">${esc(k.name)} · 연산 진도표</h2></div>
 <div class="wrapw"><p class="note" style="margin:16px 0 0">${esc(LV[k.lv].name)} 과정이에요. 쉬운 단계부터 차례로 풀어요. 처음 제출에서 90% 이상 맞힌 학습지가 <b>2장 연속</b>이면 다음 단계로 올라가요. 하루 목표는 ${DAY_GOAL}문제예요.</p>
 <div class="path">${TOP[k.lv].map((t,i)=>{const n=done.filter(s=>s.topic===t.id).length;const st=i<pg.step?'dn':i===pg.step?'cur':'';
  return `<div class="pst ${st}"><span class="n">${i<pg.step?'✓':i+1}</span><div><b>${esc(t.name)}</b><div class="eg">${rich(t.eg)}</div><span>한 장 ${sheetN(t)}문제 · 지금까지 ${n}장${i===pg.step?` · 연속 통과 ${pg.streak}/2`:''}</span></div></div>`}).join('')}
 ${pg.step>=pg.len?'<div class="pst cur"><span class="n">★</span><div><b>모든 단계 통과</b><span>이제 여러 단계를 섞어서 복습해요</span></div></div>':''}</div>
 <div class="act" style="margin-bottom:40px"><button class="btn" data-act="calc">오늘의 연산 시작</button></div></div>`;
}

/* ---------- 연산 sheet ---------- */
function newCalc(){
 const k=kidOf(kidId),list=TOP[k.lv],pg=progOf(k);const review=pg.step>=pg.len;const ti=review?ri(0,list.length-1):pg.step;const tp=list[ti];
 const n=sheetN(tp);const seen=new Set(),probs=[];
 for(let g=0;probs.length<n&&g<600;g++){const p=tp.gen();const key=qText(p);if(seen.has(key)&&g<400)continue;seen.add(key);probs.push(p)}
 const no=sheetsOf(k.id).filter(s=>s.mode==='calc'&&s.topic===tp.id).length+1;
 S={id:newId(),kid:k.id,mode:'calc',lv:k.lv,topic:tp.id,tname:tp.name,step:ti,review,dec:!!tp.dec,no,date:today(),ts:Date.now(),probs,ans:probs.map(()=>({})),res:probs.map(()=>null),firstWrong:[],runs:[],total:0,wrong0:null,stamp:''};
 phase='ready';pen=false;penMode='draw';F=null;viewRun=null;view='calc';render();
}
function editable(i){return viewRun==null&&(phase==='run'||(phase==='fix'&&S.res[i]===false))}
function slotH(i,f,sm){return `<span class="slot${sm?' sm':''}" id="s-${i}-${f}" data-i="${i}" data-f="${f}" tabindex="-1" role="textbox" aria-label="${i+1}번 답"></span>`}
function probHTML(p,i){
 let body;
 if(p.t==='dr')body=`<div class="ld"><span>${p.dv}</span><span class="dd">${p.dd}</span></div><div class="drans">몫 ${slotH(i,'q')} 나머지 ${slotH(i,'r')}</div>`;
 else{const ans=p.t==='fr'?`<span class="frans">${slotH(i,'w',1)}<span class="frs">${slotH(i,'n',1)}<em></em>${slotH(i,'d',1)}</span></span>`:slotH(i,'v');
  body=p.q.includes('□')?`<div class="ex">${rich(p.q).replace('□',ans)}</div>`:`<div class="ex">${rich(p.q)} ${ans}</div>`}
 return `<div class="pb" id="p-${i}"><span class="no">(${i+1})</span>${body}<span class="mark"></span><span class="fixed"></span></div>`;
}
function toolHTML(){return `<button class="pill sm${pen?' on':''}" data-act="pen" aria-pressed="${pen}">필기</button>${pen?`<button class="pill sm${penMode==='draw'?' on':''}" data-act="pdraw" aria-pressed="${penMode==='draw'}">✏️ 펜</button><button class="pill sm${penMode==='erase'?' on':''}" data-act="perase" aria-pressed="${penMode==='erase'}">지우개</button><button class="pill sm" data-act="clear">모두 지우기</button>`:''}`}
function barHTML(showPen){
 const canStart=phase==='ready'||(phase==='graded');
 const startLabel=phase==='graded'?'오답 수정 시작':'시작';
 const canSub=phase==='run'||phase==='fix';
 return `<div class="bar"><button class="back" data-act="leave" aria-label="뒤로">‹</button>
 <button class="pill${canStart?' hot':''}" data-act="start" ${canStart?'':'disabled'}><span class="tri">▶</span>${startLabel}</button>
 <span class="clock" id="clock">${fmt(phase==='run'||phase==='fix'?elapsed:Math.round(S.total||0))}</span>
 <button class="pill${canSub?' hot':''}" data-act="submit" ${canSub?'':'disabled'}><span class="chk">✓</span>제출</button>
 ${showPen?`<span class="tool">${toolHTML()}</span>`:''}</div>`;
}
function renderCalc(){
 padEl.hidden=true;
 const k=kidOf(S.kid),n=S.probs.length,right=S.res.filter(r=>r===true).length;
 const q0=S.probs[0].q||'';const inst=S.probs[0].t==='dr'?'나눗셈을 하세요.':S.probs[0].t==='fr'?(S.probs[0].nr?'계산하세요. (가분수나 대분수로 써요)':'계산하여 기약분수로 나타내세요.'):q0.includes('▶')?'□에 알맞은 수를 쓰세요. (가르기·모으기)':q0.includes('□')?'□에 알맞은 수를 쓰세요.':'계산을 하세요.';
 const[cls,txt]=stampInfo(S);
 app.innerHTML=`${barHTML(true)}
 <div class="paper"><div class="sh-head"><div><div class="code">${esc(LV[S.lv].short)} 연산 · #${esc(S.no)}</div><h1>${esc(S.tname)}</h1></div>
 <div class="meta">이름 <b>${esc(k.name)}</b><br>날짜 <b>${esc(S.date)}</b><br>문제 <b>${n}</b>개</div></div>
 ${S.runs.length?`<div class="result"><b>${right} / ${n} 맞음</b><span>총 ${fmtL(S.total)}</span><span>${S.runs.map((r,i)=>`${r.k==='first'?'처음':'오답 수정'} ${fmt(r.sec)}${r.wrong?` (틀림 ${r.wrong})`:''}`).join(' → ')}</span>${phase==='graded'?'<span class="msg no">틀린 문제를 고쳐요. 위의 “오답 수정 시작”을 눌러요.</span>':''}${phase==='done'?`<span class="msg yes">${S.wrong0===0?'한 번에 100점!':'오답 수정 끝!'}</span>`:''}${phase==='done'&&S.date===today()&&S.kid===kidId?`<span>오늘 ${todayCount(k)} / ${DAY_GOAL}문제</span><button class="pill hot" data-act="calc">다음 학습지</button>`:''}</div>`:''}
 ${adminView()&&S.runs.length&&phase==='done'?runTabsHTML():''}${adminView()&&S.runs.length&&phase==='graded'?`<details class="anl" ${viewRun!=null?'open':''}><summary>관리자 · 제출 기록 보기 (정답이 보여요)</summary>${runTabsHTML()}</details>`:''}
 <p class="inst">◆ ${inst}</p>
 <div class="wrap${phase==='ready'?' locked':''}" id="wrap">${S.runs.length?`<div class="stamp"><span class="stp ${cls}">${txt}</span></div>`:''}<div class="pbs">${S.probs.map(probHTML).join('')}</div><canvas id="cv"></canvas><div class="cover"><button type="button" data-act="start">▶ 시작을 누르면 문제가 보이고<br>시간이 재지기 시작해요</button></div></div></div>`;
 const snap=viewRun!=null&&S.runs[viewRun]&&S.runs[viewRun].ans?S.runs[viewRun]:null;const A=snap?snap.ans:S.ans,R=snap?snap.res:S.res;
 S.probs.forEach((p,i)=>{fieldsOf(p).forEach(f=>{const e=$(`#s-${i}-${f}`);e.textContent=(A[i]||{})[f]||'';if(editable(i))e.classList.add('ed');if(R[i]===false)e.classList.add('bad')});
  const pb=$('#p-'+i);if(R[i]===true)pb.classList.add('ok');if(R[i]===false)pb.classList.add('no');if(R[i]===true&&S.firstWrong.includes(i)&&(!snap||viewRun>0))pb.querySelector('.fixed').textContent='고침';});
 setupCanvas();
 if(phase==='run'||phase==='fix'){showPad(S.dec,false);if(!F||!$('#'+F.id))focusFirst()}else{F=null}
 if(F)markFocus();
}
function setCalcFocus(i,f){F={id:`s-${i}-${f}`,get:()=>S.ans[i][f]||'',set:v=>{S.ans[i][f]=v;const e=$('#'+F.id);e.textContent=v;e.classList.remove('bad')},max:f==='v'?7:4};markFocus()}
function markFocus(){document.querySelectorAll('.slot.focus').forEach(e=>e.classList.remove('focus'));if(F){const e=$('#'+F.id);if(e){e.classList.add('focus');const r=e.getBoundingClientRect();if(r.bottom>innerHeight-150||r.top<70)e.scrollIntoView({block:'center',behavior:'smooth'})}}}
function focusFirst(){const e=document.querySelector('.slot.ed');if(!e){F=null;return}focusEl(e)}
function focusEl(e){if(e.dataset.i!=null)setCalcFocus(+e.dataset.i,e.dataset.f);else if(e.dataset.j!=null)setWordFocus(+e.dataset.j);else if(e.dataset.t!=null)setThinkFocus()}
function focusNext(){const all=[...document.querySelectorAll('.slot.ed')];const i=all.findIndex(e=>F&&e.id===F.id);if(i>=0&&i<all.length-1)focusEl(all[i+1])}
function showPad(dot,slash){padEl.innerHTML=['1','2','3','4','5','6','⌫','7','8','9','0',dot?'.':'',slash?'/':'','다음'].map(k=>k?`<button data-k="${k}" class="${k==='다음'?'nx':k==='⌫'?'bk':''}">${k}</button>`:'<span></span>').join('');padEl.hidden=false}
function keyIn(k){if(!F)return;let v=F.get();
 if(k==='⌫')v=v.slice(0,-1);else if(k==='다음'||k==='Enter'){focusNext();return}
 else{if(v.length>=(F.max||7))return;if(k==='.'&&(v.includes('.')||v.includes('/')))return;if(k==='/'&&(v.includes('/')||v.includes('.')||!v))return;v+=k}
 F.set(v)}
async function startCalc(){
 if(phase==='ready'){phase='run'}else if(phase==='graded'){phase='fix'}else return;
 F=null;startTimer();renderCalc();
}
async function submitCalc(){
 if(!(phase==='run'||phase==='fix'))return;
 const idx=S.probs.map((_,i)=>i).filter(i=>phase==='run'||S.res[i]===false);
 const blanks=idx.filter(i=>isBlank(S.probs[i],S.ans[i])).length;
 if(blanks){const {r}=await modal(`<p>아직 답을 쓰지 않은 문제가 <b>${blanks}개</b> 있어요.<br>그래도 제출할까요?</p>`,[{t:'계속 풀기'},{t:'제출하기',cls:'btn'}]);if(r!==1)return}
 stopTimer();const sec=elapsed;
 idx.forEach(i=>S.res[i]=okAns(S.probs[i],S.ans[i]));
 const wrong=S.res.filter(r=>r===false).length;
 const first=phase==='run';
 if(first){S.wrong0=wrong;S.firstWrong=S.res.map((r,i)=>r===false?i:-1).filter(i=>i>=0)}
 S.runs.push({k:first?'first':'fix',sec,wrong,at:Date.now(),ans:clone(S.ans),res:clone(S.res)});S.total+=sec;
 S.stamp=wrong===0?(S.wrong0===0?'100':'오답제출'):'제출';
 phase=wrong===0?'done':'graded';F=null;
 saveSheet(S);renderCalc();window.scrollTo({top:0,behavior:'smooth'});
}
/* ---------- 관리자: 제출 기록과 오답 분석 ---------- */
function giveText(p,a){a=a||{};if(isBlank(p,a))return '(빈칸)';if(p.t==='dr')return `몫 ${a.q||'?'}, 나머지 ${a.r||0}`;if(p.t==='fr'){const w=a.w?a.w+' ':'';return a.n||a.d?`${w}${a.n||'?'}/${a.d||'?'}`:String(a.w)}return String(a.v)}
function errType(p,a){a=a||{};if(isBlank(p,a))return '빈칸';
 if(p.t==='int'||p.t==='dec'){const v=+a.v,c=p.a,d=Math.round((v-c)*1000)/1000;if(isNaN(v))return '숫자 오류';
  const nums=(p.q.match(/\d+(\.\d+)?/g)||[]).map(Number);
  if(nums.length===2&&!p.q.includes('□')&&!/공약수|공배수/.test(p.q)){const[x,y]=nums;if([x+y,x-y,x*y,y?x/y:NaN].some(z=>near(z,v)))return '연산 기호 헷갈림'}
  if(p.t==='dec'&&[10,100,0.1,0.01].some(t=>near(v,c*t)))return '소수점 위치';
  if([10,100,1000].some(t=>near(Math.abs(d),t)))return '받아올림·받아내림';
  const sv=String(a.v).replace('.',''),sc=fmtNum(c).replace('.','');if(sv!==sc&&sv.length===sc.length&&[...sv].sort().join('')===[...sc].sort().join(''))return '자리 바뀜';
  if(Math.abs(d)<=2)return '계산 실수(조금 차이)';return '계산 실수'}
 if(p.t==='dr'){const q=+a.q,r=+(a.r||0);if(r>=p.dv)return '나머지가 나누는 수보다 큼';if(q!==p.a[0])return '몫 계산';return '나머지 계산'}
 if(p.t==='fr'){const w=+(a.w||0),n=+(a.n||0),d=+(a.d||0);const[tn,td]=p.a;if(d&&(w*d+n)*td===tn*d)return gcd(n,d)!==1?'약분 안 함':'대분수로 안 고침';return d&&td%d!==0&&d%td!==0?'통분·분모':'분자 계산'}
 return '실수'}
/* 한 학습지의 문제별 시도 기록: [{run, a, ok}] */
function triesOf(s,i){const out=[];(s.runs||[]).forEach((r,k)=>{if(!r.ans)return;const prev=k?s.runs[k-1].res:null;if(k&&prev&&prev[i]===true)return;out.push({k,a:r.ans[i],ok:r.res[i]===true})});return out}
function runTabsHTML(){
 const has=S.runs.some(r=>r.ans);
 const tabs=S.runs.map((r,i)=>`<button class="pill sm${viewRun===i?' on':''}" data-run="${i}" ${r.ans?'':'disabled'}>${i===0?'처음 제출':'오답 수정 '+i} · ${fmt(r.sec)}${r.wrong?` · 틀림 ${r.wrong}`:''}</button>`).join('');
 const rows=S.firstWrong.map(i=>{const p=S.probs[i],tr=triesOf(S,i);
  return `<tr><td>(${i+1})</td><td>${rich(qText(p))}</td><td>${esc(ansText(p))}</td><td>${tr.length?tr.map(t=>`<span class="${t.ok?'o':'x'}">${esc(giveText(p,t.a))} ${t.ok?'○':'✗'}</span>${t.ok?'':` <span class="tag">${esc(errType(p,t.a))}</span>`}`).join('<br>'):'<span class="note">기록 전 학습지</span>'}</td></tr>`}).join('');
 return `<div class="anl"><h3>관리자 · 제출 기록</h3>${has?`<div class="runs"><button class="pill sm${viewRun==null?' on':''}" data-run="-1">지금 상태</button>${tabs}</div><p class="note">버튼을 누르면 그때 제출한 답안 그대로 볼 수 있어요.</p>`:'<p class="note">이 학습지는 기록 기능 전에 풀어서 제출 때 답안이 남아 있지 않아요.</p>'}
 ${S.firstWrong.length?`<table class="tbl"><tr><th>번호</th><th>문제</th><th>정답</th><th>쓴 답 (제출 순서)</th></tr>${rows}</table>`:'<p class="note">처음 제출에서 모두 맞혔어요.</p>'}</div>`}
function renderAnl(){
 const k=kidOf(kidId);const [mon,sun]=weekRange(week);const a=ds(mon),b=ds(sun);
 const list=sheetsOf(k.id).filter(s=>s.date>=a&&s.date<=b).sort((x,y)=>y.ts-x.ts);
 const calc=list.filter(s=>s.mode==='calc');const nP=calc.reduce((t,s)=>t+s.probs.length,0),nW=calc.reduce((t,s)=>t+(s.wrong0||0),0);
 const byT={};calc.forEach(s=>{const o=byT[s.tname]||(byT[s.tname]={n:0,p:0,w:0,sec:0});o.n++;o.p+=s.probs.length;o.w+=s.wrong0||0;o.sec+=s.runs[0]?s.runs[0].sec:0});
 const items=[],types={};calc.forEach(s=>(s.firstWrong||[]).forEach(i=>{const p=s.probs[i],tr=triesOf(s,i);const f=tr[0];const ty=f?errType(p,f.a):'기록 없음';types[ty]=(types[ty]||0)+1;items.push({s,i,p,tr,ty})}));
 const thinks=list.filter(s=>s.mode==='think');
 app.innerHTML=`<div class="bar"><button class="back" data-act="home" aria-label="뒤로">‹</button><h2 style="font-size:26px">${esc(k.name)} · 오답 분석</h2></div>
 <div class="wrapw">${kidPicker(k,'margin-top:14px')}
 <section><div class="sec-h"><h2>연산 정답률</h2><div class="tabs">${[2,1,0].map(w=>`<button data-week="${w}" aria-pressed="${week===w}">${w===0?'이번 주':w===1?'지난주':'2주 전'}</button>`).join('')}</div></div>
 <div class="kpi"><div>푼 문제<b>${nP}</b></div><div>처음 제출 정답률<b>${nP?Math.round((1-nW/nP)*100)+'%':'-'}</b></div><div>틀린 문제<b>${nW}</b></div>${Object.entries(types).sort((x,y)=>y[1]-x[1]).slice(0,3).map(([t,c])=>`<div>${esc(t)}<b>${c}</b></div>`).join('')}</div>
 ${Object.keys(byT).length?`<table class="tbl"><tr><th>학습지</th><th>장</th><th>문제</th><th>처음 정답률</th><th>1장 평균 시간</th></tr>${Object.entries(byT).map(([n,o])=>`<tr><td>${esc(n)}</td><td>${o.n}</td><td>${o.p}</td><td>${Math.round((1-o.w/o.p)*100)}%</td><td>${fmtL(o.sec/o.n)}</td></tr>`).join('')}</table>`:'<div class="empty">이 주에 푼 연산 학습지가 없어요.</div>'}</section>
 <section><h2 style="font-size:28px;margin-bottom:10px">틀린 문제와 쓴 답</h2>
 ${items.length?`<table class="tbl"><tr><th>날짜</th><th>학습지</th><th>문제</th><th>정답</th><th>쓴 답 (제출 순서)</th><th>실수 유형</th></tr>${items.map(o=>`<tr><td>${esc(o.s.date.slice(5))}(${dayOf(o.s.date)})</td><td><button class="lnk" data-open="${esc(o.s.id)}">${esc(o.s.tname)} #${esc(o.s.no)}</button></td><td>(${o.i+1}) ${rich(qText(o.p))}</td><td>${esc(ansText(o.p))}</td><td>${o.tr.length?o.tr.map(t=>`<span class="${t.ok?'o':'x'}">${esc(giveText(o.p,t.a))} ${t.ok?'○':'✗'}</span>`).join(' → '):'<span class="note">기록 전</span>'}</td><td><span class="tag">${esc(o.ty)}</span></td></tr>`).join('')}</table>`:'<div class="empty">틀린 문제가 없어요.</div>'}</section>
 <section><h2 style="font-size:28px;margin-bottom:10px">최상위 사고력</h2>
 ${thinks.length?`<table class="tbl"><tr><th>날짜</th><th>문제</th><th>난이도</th><th>정답</th><th>쓴 답</th><th>결과</th></tr>${thinks.map(s0=>{const s=thinkNorm(clone(s0));return s.items.map((it,j)=>`<tr><td>${j?'':`${esc(s.date.slice(5))}(${dayOf(s.date)})`}</td><td><button class="lnk" data-open="${esc(s.id)}" style="text-align:left">${j+1}. ${esc(String(it.p.q).slice(0,40))}…</button></td><td>${'★'.repeat(it.p.d||2)}</td><td>${esc(fmtNum(it.p.a))}${esc(it.p.u)}</td><td>${it.tries.map(t=>`<span class="${t.ok?'o':'x'}">${esc(t.v)} ${t.ok?'○':'✗'}</span>`).join(' → ')||'-'}</td><td>${it.tries.length&&it.tries[0].ok?'한 번에 정답':it.tries.some(t=>t.ok)?'다시 풀어 정답':it.sol?'풀이 봄':'아직 안 풂'}${it.hint?' · 힌트 봄':''}</td></tr>`).join('')}).join('')}</table>`:'<div class="empty">이 주에 푼 사고력 문제가 없어요.</div>'}</section></div>`}

/* ---------- 최상위 사고력 ---------- */
function thinkNorm(s){if(s&&!s.items){s.items=[{p:s.prob,tries:s.tries||[],hint:!!s.hint,sol:!!s.solShown,ans:''}];s.cur=0}if(s&&s.cur==null)s.cur=0;return s}
const tDone=it=>it.sol||it.tries.some(t=>t.ok);
const TN=4;
/* 저장된 사고력을 연다. 다 못 푼 문제가 있으면 지난 날짜라도 이어서 풀 수 있다 (관리자가 기록에서 열 때는 보기만) */
function resumeThink(canSolve){
 thinkNorm(S);S.base=S.total||0;msg={};F=null;pen=false;view='think';
 const j=S.items.findIndex(it=>!tDone(it));S.cur=canSolve&&j>=0?j:0;
 if(canSolve&&j>=0){phase='run';startTimer()}else phase='done';
}
function openThink(){
 const k=kidOf(kidId);const ex=sheetsOf(k.id).find(s=>s.mode==='think'&&s.date===today());
 if(ex){S=clone(ex);resumeThink(true);render();return}
 const list=THINK[band(k.lv)];const ids=shuffle(list.map((_,i)=>i)).slice(0,Math.min(TN,list.length));
 const items=ids.map(i=>{const p=list[i]();p.d=p.d||2;return {p,tries:[],hint:false,sol:false,ans:''}}).sort((x,y)=>x.p.d-y.p.d);
 const no=sheetsOf(k.id).filter(s=>s.mode==='think').length+1;
 S={id:newId(),kid:k.id,mode:'think',lv:k.lv,topic:'think',tname:'최상위 사고력',no,date:today(),ts:Date.now(),items,cur:0,runs:[],total:0,base:0,stamp:''};
 phase='run';pen=false;penMode='draw';F=null;view='think';startTimer();thinkSave();render();
}
function renderThink(){
 const k=kidOf(S.kid),i=S.cur,it=S.items[i],p=it.p,nItems=S.items.length;
 const ro=phase!=='run'||tDone(it);const nWrong=it.tries.filter(t=>!t.ok).length;const solved=it.tries.some(t=>t.ok);
 const nextUndone=S.items.findIndex((x,j)=>j!==i&&!tDone(x));
 app.innerHTML=`<div class="bar"><button class="back" data-act="leave" aria-label="뒤로">‹</button><span class="clock" id="clock">${fmt(phase==='run'?elapsed:Math.round(S.total||0))}</span><span class="tool">${toolHTML()}</span></div>
 <div class="paper"><div class="sh-head"><div><div class="code">${esc(LV[S.lv].short)} 최상위 사고력 · #${esc(S.no)}</div><h1>${S.date===today()?'오늘의':'지난'} ${nItems}문제</h1></div><div class="meta">이름 <b>${esc(k.name)}</b><br>날짜 <b>${esc(S.date)}</b></div></div>
 ${nItems>1?`<div class="wtop">${S.items.map((x,j)=>`<button class="dot${j===i?' cur':''}${tDone(x)?' dn':''}" data-tgo="${j}" aria-label="${j+1}번 문제">${j+1}</button>`).join('')}<span class="note">${'★'.repeat(p.d||2)} 난이도</span></div>`:''}
 <p class="tq"><b>${i+1}.</b> ${esc(p.q)}</p>
 <div class="work" id="wrap"><span class="ph">여기에 그림을 그리거나 계산해 보세요 (위의 “필기”)</span><canvas id="cv"></canvas></div>
 ${it.tries.length?`<p class="note">내가 쓴 답: ${it.tries.map(t=>`<b style="color:var(--${t.ok?'green':'red'})">${esc(t.v)}${esc(p.u)} ${t.ok?'○':'✗'}</b>`).join(' → ')}</p>`:''}
 ${ro?'':`<div class="tans">답 <span class="slot ed" id="t-0" data-t="0" tabindex="-1" role="textbox">${esc(it.ans||'')}</span> ${esc(p.u)} <button class="btn" data-act="tchk">확인</button><span class="msg no">${esc(msg.t||'')}</span></div>
 <div class="act">${nWrong>=1&&!it.hint?'<button class="btn ghost" data-act="thint">힌트 보기</button>':''}${nWrong>=2?'<button class="btn ghost" data-act="tsol">풀이 보기</button>':''}</div>`}
 ${it.hint?`<div class="hintb">💡 ${esc(p.hint)}</div>`:''}
 ${solved?`<div class="good"><b>${nWrong?'끝까지 해냈어요!':'한 번에 정답!'}</b><div class="sol">답: <b>${esc(fmtNum(p.a))}${esc(p.u)}</b></div></div>`:''}
 ${solved||it.sol||phase!=='run'?`<div class="solb"><b>풀이</b><br>${esc(p.sol)}</div>`:''}
 <div class="act">${ro&&phase==='run'&&nextUndone>=0?`<button class="btn" data-tgo="${nextUndone}">다음 문제 →</button>`:''}${phase!=='run'?(i<nItems-1?`<button class="btn ghost" data-tgo="${i+1}">다음 문제 →</button>`:'')+'<button class="btn" data-act="home">처음으로</button>':''}</div>
 ${phase==='done'&&S.items.every(tDone)&&nItems>1?`<p class="note">${nItems}문제 중 한 번에 맞힌 문제 ${S.items.filter(x=>x.tries.length&&x.tries[0].ok).length}개</p>`:''}</div>`;
 setupCanvas();
 if(!ro){showPad(false,false);setThinkFocus()}else{padEl.hidden=true;F=null}
}
function setThinkFocus(){const it=S.items[S.cur];F={id:'t-0',get:()=>it.ans||'',set:v=>{it.ans=v;const e=$('#t-0');e.textContent=v;e.classList.remove('bad')},max:7};markFocus()}
function thinkSave(){S.total=(S.base||0)+elapsed;const its=S.items;const all=its.every(tDone);
 S.stamp=!all?'제출':its.every(x=>x.tries.length&&x.tries[0].ok)?'100':its.every(x=>!x.sol)?'오답제출':'제출';
 S.done=its.filter(tDone).length;S.right=its.filter(x=>x.tries.length&&x.tries[0].ok).length;
 S.runs=[{k:'first',sec:S.total,wrong:its.reduce((t,x)=>t+x.tries.filter(y=>!y.ok).length,0),at:Date.now()}];
 const o=clone(S);delete o.base;saveSheet(o)}
function thinkStep(){if(S.items.every(tDone)){stopTimer();phase='done'}thinkSave();renderThink()}
function tchk(){const it=S.items[S.cur];if(!it.ans){msg={t:'답을 써 주세요.'};renderThink();return}
 const ok=near(+it.ans,it.p.a);it.tries.push({v:it.ans,ok,at:Date.now()});
 if(ok){msg={};toast('정답이에요!')}else{msg={t:it.tries.filter(t=>!t.ok).length>=2?'아직 아니에요. 풀이를 봐도 좋아요.':'다시 생각해 봐요.'};it.ans=''}
 thinkStep()}
function tgo(j){msg={};S.cur=j;F=null;renderThink();window.scrollTo({top:0,behavior:'smooth'})}

/* drawing layer */
let cvCtx=null,drawing=false,tapSlot=null;
/* 필기 판 아래에 있는 답 칸 */
const slotUnder=e=>document.elementsFromPoint(e.clientX,e.clientY).map(x=>x.closest('.slot.ed')).find(Boolean)||null;
function setupCanvas(){const cv=$('#cv'),w=$('#wrap');if(!cv||!w)return;const dpr=devicePixelRatio||1;cv.width=w.clientWidth*dpr;cv.height=w.clientHeight*dpr;cv.style.width=w.clientWidth+'px';cv.style.height=w.clientHeight+'px';cvCtx=cv.getContext('2d');cvCtx.scale(dpr,dpr);cvCtx.lineCap='round';cvCtx.lineJoin='round';cvCtx.lineWidth=2.6;cvCtx.strokeStyle=getComputedStyle(document.body).getPropertyValue('--blue')||'#2d56d6';cv.classList.toggle('on',pen);
 cv.onpointerdown=e=>{if(!pen)return;drawing=true;const er=penMode==='erase';cvCtx.globalCompositeOperation=er?'destination-out':'source-over';cvCtx.lineWidth=er?28:2.6;cv.setPointerCapture(e.pointerId);const r=cv.getBoundingClientRect();cvCtx.beginPath();cvCtx.moveTo(e.clientX-r.left,e.clientY-r.top);
  const el=slotUnder(e);tapSlot=el&&{el,x:e.clientX,y:e.clientY}};
 cv.onpointermove=e=>{if(!drawing)return;
  /* 답 칸을 톡 누른 것이면 그리지 않고, 8px 넘게 움직이면 필기로 본다 */
  if(tapSlot){if(Math.hypot(e.clientX-tapSlot.x,e.clientY-tapSlot.y)<8)return;tapSlot=null}
  const r=cv.getBoundingClientRect();cvCtx.lineTo(e.clientX-r.left,e.clientY-r.top);cvCtx.stroke()};
 cv.onpointerup=()=>{drawing=false;if(tapSlot){focusEl(tapSlot.el);tapSlot=null}};
 cv.onpointercancel=()=>{drawing=false;tapSlot=null}}

/* ---------- 문장제 ---------- */
function newWord(){
 const k0=kidOf(kidId),ex=sheetsOf(k0.id).find(s=>s.mode==='word'&&s.date===today());
 if(ex){S=clone(ex);F=null;phase='done';view='review';render();return}
 const k=k0,list=WT[band(k.lv)];const idx=shuffle(list.map((_,i)=>i)).slice(0,WN[band(k.lv)]);
 const probs=idx.map(i=>mkWord(list[i],i));
 const no=sheetsOf(k.id).filter(s=>s.mode==='word').length+1;
 S={id:newId(),kid:k.id,mode:'word',lv:k.lv,topic:'word',tname:'문장제 '+LV[k.lv].short,no,date:today(),ts:Date.now(),probs,st:probs.map(()=>({step:0,cuts:[],marks:{},eq:[],nums:{},unit:'',miss:[0,0,0],shown:[0,0,0]})),cur:0,runs:[],total:0,stamp:''};
 phase='ready';F=null;tool='o';clearBad();view='word';render();
}
function clearBad(){badW=new Set();badCut=new Set();badN=new Set();badU=false;msg={}}
const OPS={k7:['+','−','='],g3:['+','−','×','÷','='],g5:['+','−','×','÷','(',')','=']};
function eqTokHTML(p,t){return t.c!=null?`<span class="t">${esc(p.c[t.c][0])}</span>`:`<span class="o">${esc(t.o)}</span>`}
function wordText(p,st,interactive){
 const words=parseWords(p.s);
 return words.map((w,k)=>{const mk=st.marks[k];const cls=['w'];if(mk==='o')cls.push('mo');if(mk==='u')cls.push('mu');if(badW.has(k)&&interactive)cls.push('bad');
  return `<span class="${cls.join(' ')}" data-w="${k}">${rich(w.pre)}<span class="core">${rich(w.core)}</span>${rich(w.post)}</span>${st.cuts.includes(k)?`<span class="cutm${badCut.has(k)&&interactive?' bad':''}">/</span>`:''}`}).join(' ');
}
function renderWord(){
 padEl.hidden=true;
 const k=kidOf(S.kid);const i=S.cur,p=S.probs[i],st=S.st[i];
 const allDone=S.st.every(x=>x.step>=3);
 const stepH=(n,title,body,doneTxt)=>`<div class="step${st.step===n-1?' cur':''}${st.step>n-1?' dn':''}"><h3><span class="n">${n}</span>${title}${st.step>n-1?`<span class="ok">✓ ${doneTxt||'완료'}</span>`:''}</h3>${body}</div>`;
 let s1='',s2='',s3='';
 // step 1
 s1=st.step===0?`<p class="hint">문장이 끝나는 곳을 <b>끊고</b>, 문제에 <b>주어진 것</b>에는 동그라미, <b>구하는 것</b>에는 밑줄을 쳐요. 도구를 고르고 낱말을 눌러요.</p>
  <div class="tools">${[['c','<span class="c">/</span> 끊기'],['o','<span class="o"></span> 주어진 것'],['u','<span class="u"></span> 구하는 것'],['e','지우개']].map(([t,l])=>`<button class="tbtn" data-tool="${t}" aria-pressed="${tool===t}">${l}</button>`).join('')}</div>
  <div class="act"><button class="btn" data-act="chk0">확인</button>${st.miss[0]>=2?'<button class="btn ghost" data-act="show0">정답 보기</button>':''}<span class="msg ${msg.ok?'yes':'no'}">${esc(msg[0]||'')}</span></div>`:'';
 // step 2
 if(st.step>=1){
  if(st.step===1){const ops=OPS[band(S.lv)];
   s2=`<p class="hint">숫자 대신 <b>말로</b> 식을 세워요. 카드를 순서대로 눌러요. 예) 처음 있던 사탕 − 가져간 사탕 = 남은 사탕 수</p>
   <div class="eqrow">${st.eq.length?st.eq.map(t=>eqTokHTML(p,t)).join(''):'<span class="ph">아래 카드를 눌러 식을 만들어요</span>'}</div>
   <div class="chips">${p.order.map(ci=>`<button class="chip card" data-ci="${ci}">${esc(p.c[ci][0])}</button>`).join('')}</div>
   <div class="chips">${ops.map(o=>`<button class="chip op" data-op="${o}">${o}</button>`).join('')}<button class="chip" data-act="eqbk">⌫ 하나 지우기</button><button class="chip" data-act="eqclr">모두 지우기</button></div>
   <div class="act"><button class="btn" data-act="chk1">확인</button>${st.miss[1]>=2?'<button class="btn ghost" data-act="show1">예시 보기</button>':''}<span class="msg no">${esc(msg[1]||'')}</span></div>`;
  }else s2=`<div class="eqrow">${st.eq.map(t=>eqTokHTML(p,t)).join('')}</div>`;
 }
 // step 3
 if(st.step>=2){
  const ro=st.step>2;
  s3=`${ro?'':'<p class="hint">말로 쓴 식의 각 칸에 알맞은 <b>수</b>를 쓰고, 계산해서 답을 구해요.'+(p.fr?' 분수는 3/8처럼 써요.':'')+'</p>'}
  <div class="numrow">${st.eq.map((t,j)=>t.c!=null?`<div class="nc"><small>${esc(p.c[t.c][0])}</small><span class="slot${ro?'':' ed'}${badN.has(j)&&!ro?' bad':''}" id="w-${j}" data-j="${j}" tabindex="-1" role="textbox">${esc(st.nums[j]||'')}</span></div>`:`<div class="nop">${esc(t.o)}</div>`).join('')}</div>
  ${p.u?`<div class="units"><b>답의 단위</b>${p.units.map(u=>`<button class="chip${badU&&!ro&&st.unit===u?' bad':''}" data-unit="${esc(u)}" aria-pressed="${st.unit===u}" ${ro?'disabled':''}>${esc(u)}</button>`).join('')}</div>`:''}
  ${ro?'':`<div class="act"><button class="btn" data-act="chk2">확인</button>${st.miss[2]>=2?'<button class="btn ghost" data-act="show2">정답 보기</button>':''}<span class="msg no">${esc(msg[2]||'')}</span></div>`}`;
 }
 const ansC=p.c.findIndex(c=>c[2]==='a');
 const good=st.step>=3?`<div class="good"><b>잘했어요!</b><div class="sol">답: <b style="font-size:22px">${rich(fmtAns(p))}${esc(p.u)}</b></div><div class="act">${i<S.probs.length-1?'<button class="btn" data-act="nextp">다음 문제 →</button>':allDone?'<span class="msg yes">모든 문제를 풀었어요. 위의 “제출”을 눌러요!</span>':''}</div></div>`:'';
 app.innerHTML=`${barHTML(false)}
 <div class="paper"><div class="sh-head"><div><div class="code">${esc(LV[S.lv].short)} 문장제 · #${esc(S.no)}</div><h1>문장제 학습지</h1></div><div class="meta">이름 <b>${esc(k.name)}</b><br>날짜 <b>${esc(S.date)}</b></div></div>
 ${S.runs.length?`<div class="result"><b>${S.date===today()?'오늘 문장제 마침 ✓':'제출 완료'}</b><span>걸린 시간 ${fmtL(S.total)}</span><span>다시 고친 횟수 ${S.miss||0}번</span><button class="pill hot" data-act="home">처음으로</button></div>`:''}
 <div class="wrap${phase==='ready'?' locked':''}"><div class="pbs" style="display:block">
  <div class="wtop">${S.probs.map((_,j)=>`<button class="dot${j===i?' cur':''}${S.st[j].step>=3?' dn':''}" data-goto="${j}" ${phase==='ready'?'disabled':''}>${j+1}</button>`).join('')}</div>
  <p class="wp" id="wp">${wordText(p,st,st.step===0)}</p>
  ${stepH(1,'문제 읽기 CHECK',s1,'끊기·동그라미·밑줄')}
  ${st.step>=1?stepH(2,'말로 식 쓰기',s2,'식 완성'):''}
  ${st.step>=2?stepH(3,'숫자로 바꾸고 답 쓰기',s3,'정답'):''}
  ${good}
 </div><div class="cover"><button type="button" data-act="start">▶ 시작을 누르면 문제가 보이고<br>시간이 재지기 시작해요</button></div></div></div>`;
 if(phase==='run'&&st.step===2){showPad(band(S.lv)==='g5',!!p.fr);if(!F||!$('#'+F.id))focusFirst();else markFocus()}else F=null;
}
function fmtAns(p){const a=p.c.find(c=>c[2]==='a')[1];
 if(p.fr){// find denominator from text
  const m=/\/(\d+)\]/.exec(p.s);const d=m?+m[1]:12;const n=Math.round(a*d);const g=gcd(n,d);return `${n/g}/${d/g}`}
 return fmtNum(a)}
function setWordFocus(j){F={id:'w-'+j,get:()=>S.st[S.cur].nums[j]||'',set:v=>{S.st[S.cur].nums[j]=v;const e=$('#w-'+j);e.textContent=v;e.classList.remove('bad');badN.delete(j)},max:7};markFocus()}
function chk0(){const p=S.probs[S.cur],st=S.st[S.cur],words=parseWords(p.s);badW=new Set();badCut=new Set();let nm=0,nc=0;
 words.forEach((w,k)=>{const mk=st.marks[k]||null;let exp=w.tag==='g'?'o':w.tag==='a'?'u':null;const okk=w.tag==='x'?(mk===null||mk==='o'):mk===exp;if(!okk){badW.add(k);nm++}
  const hasCut=st.cuts.includes(k);if(hasCut!==w.cut){if(hasCut)badCut.add(k);else badW.add(k);nc++}});
 if(!nm&&!nc){st.step=1;clearBad();toast('문제를 잘 읽었어요!')}else{st.miss[0]++;msg={0:[nc?`끊기 ${nc}곳`:'',nm?`표시 ${nm}곳`:''].filter(Boolean).join(', ')+'을 다시 살펴봐요. (빨간 곳)'}}
 renderWord()}
function show0(){const p=S.probs[S.cur],st=S.st[S.cur],words=parseWords(p.s);st.marks={};st.cuts=[];words.forEach((w,k)=>{if(w.tag==='g')st.marks[k]='o';if(w.tag==='a')st.marks[k]='u';if(w.cut)st.cuts.push(k)});st.shown[0]=1;st.step=1;clearBad();renderWord()}
function chk1(){const p=S.probs[S.cur],st=S.st[S.cur];const A=p.c.findIndex(c=>c[2]==='a');const e=st.eq;let m='';
 const eqI=e.map((t,i)=>t.o==='='?i:-1).filter(i=>i>=0);
 if(eqI.length!==1)m='식에는 = 가 한 번 있어야 해요.';
 else{const L=e.slice(0,eqI[0]),R=e.slice(eqI[0]+1);let ex=null;
  if(R.length===1&&R[0].c===A)ex=L;else if(L.length===1&&L[0].c===A)ex=R;
  if(!ex)m='구하는 것(“'+p.c[A][0]+'”)을 = 의 한쪽에 혼자 써요.';
  else if(!ex.length)m='계산할 식이 비어 있어요.';
  else{const v=evalTok(ex.map(t=>t.c!=null?p.c[t.c][1]:t.o));
   if(isNaN(v))m='식의 모양이 이상해요. 카드와 기호 순서를 살펴봐요.';
   else if(!near(v,p.c[A][1])){const usedX=ex.some(t=>t.c!=null&&p.c[t.c][2]==='x');m=usedX?'필요 없는 것이 들어 있어요. 문제를 다시 읽어 봐요.':'식이 맞지 않아요. 무엇을 더하고 빼는지(곱하고 나누는지) 생각해 봐요.'}}}
 if(m){st.miss[1]++;msg={1:m}}else{st.step=2;clearBad();toast('식을 잘 세웠어요!')}
 renderWord()}
function show1(){const p=S.probs[S.cur],st=S.st[S.cur];st.eq=p.ex.map(t=>typeof t==='number'?{c:t}:{o:t});st.shown[1]=1;st.step=2;clearBad();renderWord()}
function chk2(){const p=S.probs[S.cur],st=S.st[S.cur];badN=new Set();badU=false;
 st.eq.forEach((t,j)=>{if(t.c==null)return;const v=parseNum(st.nums[j]);if(isNaN(v)||!near(v,p.c[t.c][1]))badN.add(j)});
 if(p.u&&st.unit!==p.u)badU=true;
 if(!badN.size&&!badU){st.step=3;clearBad();F=null;checkAllDone()}
 else{st.miss[2]++;const ai=st.eq.findIndex(t=>t.c!=null&&p.c[t.c][2]==='a');msg={2:badN.has(ai)&&badN.size===1&&!badU?'계산을 다시 해 봐요.':[badN.size?'빨간 칸의 수를 다시 확인해요.':'',badU?'단위를 다시 골라요.':''].filter(Boolean).join(' ')}}
 renderWord()}
function show2(){const p=S.probs[S.cur],st=S.st[S.cur];st.eq.forEach((t,j)=>{if(t.c!=null){const v=p.c[t.c][1];st.nums[j]=p.fr?(()=>{const m=/\/(\d+)\]/.exec(p.s);const d=m?+m[1]:12;return Math.round(v*d)+'/'+d})():fmtNum(v)}});st.unit=p.u;st.shown[2]=1;st.step=3;clearBad();F=null;checkAllDone();renderWord()}
function checkAllDone(){if(S.st.every(x=>x.step>=3))toast('모든 문제를 풀었어요! 제출을 눌러요.')}
async function submitWord(){
 if(phase!=='run')return;const left=S.st.filter(x=>x.step<3).length;
 if(left){const {r}=await modal(`<p>아직 끝내지 않은 문제가 <b>${left}개</b> 있어요.<br>끝까지 풀고 제출해요.</p>`,[{t:'계속 풀기',cls:'btn'}]);return}
 stopTimer();S.total=elapsed;S.miss=S.st.reduce((t,x)=>t+x.miss[0]+x.miss[1]+x.miss[2],0);
 S.runs=[{k:'first',sec:elapsed,wrong:S.miss,at:Date.now()}];S.stamp=S.miss===0?'100':'완료';phase='done';F=null;
 saveSheet(S);renderWord();window.scrollTo({top:0,behavior:'smooth'})}
function renderReview(){
 const k=kidOf(S.kid);
 app.innerHTML=`<div class="bar"><button class="back" data-act="home" aria-label="뒤로">‹</button><h2 style="font-size:24px">${esc(k.name)} · 문장제 #${esc(S.no)}</h2></div>
 <div class="paper"><div class="result"><b>${S.stamp==='100'?'한 번에 모두 정답!':'완료'}</b><span>${esc(S.date)}</span><span>걸린 시간 ${fmtL(S.total)}</span><span>다시 고친 횟수 ${S.miss||0}번</span></div>
 ${S.date===today()?'<p class="good" style="padding:12px 16px;margin:10px 0"><b>오늘 문장제 마침 ✓</b> 내일 새 문제가 나와요.</p>':''}
 ${S.probs.map((p,i)=>{const st={marks:{},cuts:[]};parseWords(p.s).forEach((w,k)=>{if(w.tag==='g')st.marks[k]='o';if(w.tag==='a')st.marks[k]='u';if(w.cut)st.cuts.push(k)});
  const ex=p.ex.map(t=>typeof t==='number'?{c:t}:{o:t});const m=S.st[i].miss;
  return `<div class="rv"><b>문제 ${i+1}</b><p class="wp">${wordText(p,st,false)}</p><div class="sol"><div class="eqw">${ex.map(t=>t.c!=null?esc(p.c[t.c][0]):esc(t.o)).join(' ')}</div><div>${ex.map(t=>t.c!=null?(p.fr?rich(fmtFr(p,p.c[t.c][1])):fmtNum(p.c[t.c][1])):esc(t.o)).join(' ')}</div><div>답: <b>${rich(fmtAns(p))}${esc(p.u)}</b></div><div class="note">다시 고친 횟수: 문제 읽기 ${m[0]} · 말로 식 ${m[1]} · 숫자 식 ${m[2]}</div></div></div>`}).join('')}</div>`}
function fmtFr(p,v){const m=/\/(\d+)\]/.exec(p.s);const d=m?+m[1]:12;const n=Math.round(v*d);return n+'/'+d}

/* ---------- events ---------- */
async function leave(){
 if(view==='think'){stopTimer();if(phase==='run')thinkSave();S=null;F=null;phase='ready';view='home';render();window.scrollTo(0,0);return}
 if((phase==='run'||phase==='fix')){const {r}=await modal(`<p>${phase==='run'&&!S.runs.length?'지금 그만두면 이 학습지는 기록되지 않아요.':'지금 그만두면 이번 오답 수정은 기록되지 않아요.'}<br>그만둘까요?</p>`,[{t:'계속 풀기',cls:'btn'},{t:'그만두기'}]);if(r!==1)return}
 stopTimer();S=null;F=null;phase='ready';view='home';render();window.scrollTo(0,0)}
async function editKids(){
 const {r,box}=await modal(`<h2 style="font-size:24px;margin-bottom:10px">과정 바꾸기</h2><p class="note">이름은 체크리스트 앱의 아이 명단을 따라요.</p>${kids.map((x,i)=>`<label><input id="kn${i}" value="${esc(x.name)}" maxlength="12" aria-label="이름 ${i+1}" readonly><select id="kl${i}" aria-label="과정 ${i+1}">${LVSEL.map(l=>`<option value="${l}" ${x.lv===l?'selected':''}>${LV[l].name}</option>`).join('')}</select></label>`).join('')}`,[{t:'취소'},{t:'저장',cls:'btn'}]);
 if(r!==1)return;kids=kids.map((x,i)=>({id:x.id,name:(box.querySelector('#kn'+i).value.trim()||x.name).slice(0,12),lv:box.querySelector('#kl'+i).value}));saveKids();render()}
app.addEventListener('click',e=>{
 const t=e.target;let b;
 if((b=t.closest('[data-kid]'))){kidId=b.dataset.kid;lsSet('mm.kid',kidId);render();return}
 if((b=t.closest('[data-kg]'))){setKf({g:b.dataset.kg,lv:''});return}
 if((b=t.closest('[data-kl]'))){setKf({lv:b.dataset.kl});return}
 if((b=t.closest('[data-week]'))){week=+b.dataset.week;render();return}
 if(view==='think'&&(b=t.closest('[data-tgo]'))){tgo(+b.dataset.tgo);return}
 if((b=t.closest('[data-run]'))){const v=+b.dataset.run;viewRun=v<0?null:v;renderCalc();return}
 if((b=t.closest('[data-open]'))){const s=store.sheets.get(b.dataset.open);if(!s)return;S=clone(s);F=null;pen=false;viewRun=null;
   if(S.mode==='think'){resumeThink(!isAdmin());render();window.scrollTo(0,0);return}
   if(S.mode==='calc'){phase=S.res.every(r=>r===true)?'done':'graded';view='calc'}else{view='review'}render();window.scrollTo(0,0);return}
 if(view==='calc'||view==='word'||view==='think'){
  const sl=t.closest('.slot.ed');if(sl){focusEl(sl);return}
 }
 if(view==='word'&&phase==='run'){
  const st=S.st[S.cur];
  if((b=t.closest('[data-tool]'))){tool=b.dataset.tool;renderWord();return}
  if(st.step===0&&(b=t.closest('[data-w]'))){const k=+b.dataset.w;const words=parseWords(S.probs[S.cur].s);badW.delete(k);badCut.delete(k);
   if(tool==='c'){if(k<words.length-1){const i=st.cuts.indexOf(k);i>=0?st.cuts.splice(i,1):st.cuts.push(k)}}
   else if(tool==='e'){delete st.marks[k];const i=st.cuts.indexOf(k);if(i>=0)st.cuts.splice(i,1)}
   else{st.marks[k]===tool?delete st.marks[k]:st.marks[k]=tool}
   $('#wp').innerHTML=wordText(S.probs[S.cur],st,true);return}
  if((b=t.closest('[data-ci]'))){st.eq.push({c:+b.dataset.ci});msg={};renderWord();return}
  if((b=t.closest('[data-op]'))){st.eq.push({o:b.dataset.op});msg={};renderWord();return}
  if((b=t.closest('[data-unit]'))){st.unit=b.dataset.unit;badU=false;renderWord();return}
  if((b=t.closest('[data-goto]'))){S.cur=+b.dataset.goto;clearBad();F=null;renderWord();return}
 }
 b=t.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='home'){S=null;view='home';render();window.scrollTo(0,0)}
 else if(a==='topics'){S=null;view='topics';render();window.scrollTo(0,0)}
 else if(a==='calc'){newCalc();window.scrollTo(0,0)}
 else if(a==='think'){openThink();window.scrollTo(0,0)}
 else if(a==='anl'){S=null;view='anl';render();window.scrollTo(0,0)}
 else if(a==='tchk')tchk();
 else if(a==='thint'){S.items[S.cur].hint=true;thinkSave();renderThink()}
 else if(a==='tsol'){S.items[S.cur].sol=true;thinkStep()}
 else if(a==='pdraw'||a==='perase'){penMode=a==='perase'?'erase':'draw';const bar=document.querySelector('.bar .tool');bar.innerHTML=toolHTML()}
 else if(a==='word'){newWord();window.scrollTo(0,0)}
 else if(a==='kids')editKids();
 else if(a==='logout')sb.auth.signOut();
 else if(a==='recheck')sbLoad();
 else if(a==='leave')leave();
 else if(a==='start'){if(view==='calc')startCalc();else if(phase==='ready'){phase='run';startTimer();renderWord()}}
 else if(a==='submit'){view==='calc'?submitCalc():submitWord()}
 else if(a==='pen'){pen=!pen;if(pen)penMode='draw';const cv=$('#cv');cv&&cv.classList.toggle('on',pen);const bar=document.querySelector('.bar .tool');bar.innerHTML=toolHTML()}
 else if(a==='clear'){const cv=$('#cv');cvCtx&&cvCtx.clearRect(0,0,cv.width,cv.height)}
 else if(a==='chk0')chk0();else if(a==='show0')show0();
 else if(a==='chk1')chk1();else if(a==='show1')show1();
 else if(a==='chk2')chk2();else if(a==='show2')show2();
 else if(a==='eqbk'){S.st[S.cur].eq.pop();msg={};renderWord()}
 else if(a==='eqclr'){S.st[S.cur].eq=[];msg={};renderWord()}
 else if(a==='nextp'){S.cur=Math.min(S.cur+1,S.probs.length-1);clearBad();F=null;renderWord();window.scrollTo({top:0,behavior:'smooth'})}
});
padEl.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b)keyIn(b.dataset.k)});
document.addEventListener('keydown',e=>{if(!$('#modal').hidden||!F||padEl.hidden)return;if(e.target.closest&&e.target.closest('input,select,textarea'))return;
 if(/^[0-9]$/.test(e.key)||e.key==='.'||e.key==='/'){if((e.key==='.'&&!padEl.querySelector('[data-k="."]'))||(e.key==='/'&&!padEl.querySelector('[data-k="/"]')))return;keyIn(e.key);e.preventDefault()}
 else if(e.key==='Backspace'){keyIn('⌫');e.preventDefault()}else if(e.key==='Enter'||e.key==='Tab'){keyIn('다음');e.preventDefault()}});
addEventListener('resize',()=>{if(view==='calc'&&!pen)setupCanvas()});

document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&(view==='home'||view==='topics'||view==='anl'))sbLoad()});
sbLoad(); /* 첫 화면은 기록을 읽은 뒤 그린다. 그때까지는 shell 의 확인 중 화면이 보인다 */
};
