/* 공통 도우미($, mk, persist, render, toast, 날짜 계산, 금액 입력칸) */
/* 금액 입력칸: 쓰는 동안 1,000 처럼 자동으로 쉼표가 들어가요. 읽을 때는 숫자만 나와요.
   12.7 '3만'·'1만5천'·'12000+3000'도 읽음(그 전엔 숫자만 이어 붙여 3원·15원이 됨). 그런 글은 적는 동안 그대로 두고 칸을 벗어나면 계산한 금액으로 바꿈 */
const MNU={천:1e3,백:100,십:10},MNB={만:1e4,억:1e8};
function mnyNum(w){if(/^\d*\.?\d+$|^\d+\.$/.test(w))return +w;let all=0,sec=0,n=null;for(const m of w.matchAll(/\d+(?:\.\d+)?|[천백십만억]/g)){const k=m[0];
  if(MNU[k]){sec+=(n==null?1:n)*MNU[k];n=null}else if(MNB[k]){all+=(sec+(n||0)||1)*MNB[k];sec=0;n=null}else n=+k}return all+sec+(n||0)}
/* 글 → 금액. 단위·계산식이 아니면 null(예전처럼 숫자만 읽음) */
function mnyCalc(v){const s=String(v||'').replace(/[\s,₩]|원/g,'').replace(/[×xX]/g,'*').replace(/^[+\-*]+|[+\-*]+$/g,'');if(!/\d/.test(s)||!/[천백십만억+\-*]/.test(s)||!/^[\d.천백십만억]+([+\-*][\d.천백십만억]+)*$/.test(s))return null;
 let sum=0;for(const m of s.matchAll(/([+\-]?)([^+\-]+)/g))sum+=(m[1]==='-'?-1:1)*m[2].split('*').reduce((a,w)=>a*mnyNum(w),1);return Math.max(0,Math.round(sum))}
(function(){const d=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value'),num=v=>{const c=mnyCalc(v);return c==null?String(v==null?'':v).replace(/(\d)\.\d{1,2}(?=\D*$)/,'$1')/* 11.91 '35,000.00'을 붙여넣으면 100배가 되던 것 */.replace(/[^\d]/g,''):String(c)},fm=v=>{v=num(v);return v===''?'':v.replace(/\B(?=(\d{3})+(?!\d))/g,',')};
 /* 휴대폰 숫자 자판엔 만·천·+가 없어서, 칸을 누르고 있는 동안만 칸 위에 작은 단추를 띄움(계산 중이면 결과도) */
 let B=null,on=null;const bar=()=>{if(B)return B;B=mk('div','mnb hide');['만','천','+'].forEach(t=>{const b=mk('button','',t);b.type='button';b.tabIndex=-1;b.setAttribute('aria-label',t==='+'?'더하기':t);b.onpointerdown=e=>e.preventDefault();b.onmousedown=e=>e.preventDefault();
   b.onclick=()=>{const el=on;if(!el)return;const v=d.get.call(el),p=el.selectionStart==null?v.length:el.selectionStart,q=el.selectionEnd==null?p:el.selectionEnd;if(!/\d/.test(v.slice(0,p)))return;d.set.call(el,v.slice(0,p)+t+v.slice(q));try{el.setSelectionRange(p+1,p+1)}catch(e){}el.dispatchEvent(new Event('input',{bubbles:true}))};B.appendChild(b)});B.appendChild(mk('span'));document.body.appendChild(B);return B},
  put=()=>{if(!on||!B||B.classList.contains('hide'))return;const r=on.getBoundingClientRect(),c=mnyCalc(d.get.call(on));B.lastChild.textContent=c==null?'':'= '+c.toLocaleString('ko-KR')+(on.id==='o'?' km':'원');B.style.top=r.top-B.offsetHeight-3+'px';B.style.left=Math.max(6,Math.min(r.left,innerWidth-B.offsetWidth-6))+'px'},
  show=el=>{on=el;bar().classList.toggle('hide',!el);put()};
 window.addEventListener('scroll',put,true);window.addEventListener('resize',put);
 window.initMoney=()=>document.querySelectorAll('input[data-money]').forEach(el=>{if(el._mn)return;el._mn=1;
  Object.defineProperty(el,'value',{get(){return num(d.get.call(el))},set(v){d.set.call(el,fm(v));if(on===el)put()},configurable:true});
  const fin=()=>{const v=d.get.call(el),o=fm(v);if(v!==o)d.set.call(el,o)};el.addEventListener('focus',()=>show(el));el.addEventListener('blur',()=>{fin();if(on===el)show(null)});el.addEventListener('change',fin);
  el.addEventListener('input',e=>{const cur=d.get.call(el);/* 한글을 적는 중이거나 계산식이면 건드리지 않음 */if(e.isComposing||/[ㄱ-힣+\-*×xX]/.test(cur)||/\d\.\d*$/.test(cur)){put();return}
   const pos=el.selectionStart==null?cur.length:el.selectionStart,digits=cur.slice(0,pos).replace(/[^\d]/g,'').length,out=fm(cur);d.set.call(el,out);let p=0,c=0;while(p<out.length&&c<digits){if(/\d/.test(out[p]))c++;p++}try{el.setSelectionRange(p,p)}catch(e){}put()})})})();
const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s),P=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+P(d.getMonth()+1)+'-'+P(d.getDate());
const prs=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const dd=(a,b)=>Math.round((prs(a)-prs(b))/864e5),dim=(y,m)=>new Date(y,m+1,0).getDate();
const fm=n=>Math.round(n).toLocaleString('ko-KR'),won=n=>fm(n)+'원',TD=()=>ymd(new Date());
const nn=t=>(t||'').replace(/\s+/g,'').toLowerCase();// 이름 비교용(빈칸·대소문자 무시)
const UN={day:'일',week:'주',month:'개월',year:'년'},UE={day:'매일',week:'매주',month:'매월',year:'매년'};
// v10.49 지출 분류 정리: 예전 분류 → 새 분류(불러올 때 화면용으로만 바꿈, 고쳐 저장할 때 새 이름으로 저장)
const CATMAP={'카페·간식':'식비','교통':'교통·차량','주유·차량':'교통·차량','관리비':'주거·통신','쇼핑':'생활·쇼핑','생활용품':'생활·쇼핑','문화·여가':'여가·여행','현금':'기타'};
const catFix=(id,x)=>{if(id[0]==='t'&&x){if(x.type!=='in'&&CATMAP[x.cat])x.cat=CATMAP[x.cat];if(!/^\d{4}-\d\d-\d\d$/.test(x.date))x.date='';/* 11.75 날짜가 망가진 내역 하나 때문에 가계부가 멈추지 않게(위쪽 알림 rNoDtAl에서 고침) */if(typeof x.amt!=='number')x.amt=+x.amt||0}return x};
const V={sch:'일정',led:'가계부',car:'차계부',fx:'고정 항목',vx:'변동 항목',sub:'가입',set:'설정',cd:'카드 자동결제',ln:'자산·대출'};
let sgv='a',cgo='',dupOk=false,kcat='전체',lbasis='pay',kmode='',sf='전체',lvw='s',dper='m',dsel='',hf='전체',cvh='소나타',D={},col=null,cur=new Date(),lmo=new Date(),sel=ymd(new Date()),view='sch',edId=null,mod='sch',type='once',lt='out';
/* 11.70 화면·보고서를 한 번 그리는 동안(memoRun)만 같은 목록을 기억: 기록이 쌓이면 같은 목록을 수천 번 다시 만들어 가계부가 느려짐(2년 치 약 3초).
   그리는 중에 자료가 바뀌면(persist) 비우고 새로 만듦. 기억한 목록은 읽기만 할 것(memo가 준 객체를 고치지 말 것) */
let memoM=null,memoN=0;
const memo=(k,f)=>{if(!memoM)return f();if(!memoM.has(k)){const v=f();memoM.set(k,v);return v}return memoM.get(k)};
function memoRun(f){if(!memoN++)memoM=new Map();try{return f()}finally{if(!--memoN)memoM=null}}
const by=p=>memo(p,()=>Object.keys(D).filter(i=>i[0]===p)).slice();
/* 11.84 바뀐 칸만 저장: 예전엔 문서를 통째로 덮어써서, 두 폰이 같은 항목의 다른 칸을 고치면 먼저 고친 것이 조용히 사라졌음.
   base = 서버에서 받은 마지막 내용(문서 id → {s:스냅샷} 또는 {o:내용}), shB = 입력창을 연 때의 base(입력창이 열려 있는 사이 다른 기기가 고친 칸을 옛 값으로 되돌리지 않게).
   바뀐 칸은 한 단계 안쪽(cf['2027-01'], bl[..] 등)까지 나눠 보고, 배열은 통째로. 이 기기엔 아직 없던 묶음(cf 등)도 안쪽 칸만 보냄 — 그 사이 다른 폰이 먼저 만들었을 수 있음 */
const base=new Map();let shB=null;
const isMap=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
function same(a,b){if(a===b)return true;if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
 const K=o=>Object.keys(o).filter(k=>o[k]!==undefined),A=K(a);return A.length===K(b).length&&A.every(k=>same(a[k],b[k]))}
const baseOf=(M,id)=>{const e=M&&M.get(id);return e?e.o||(e.o=e.s.data()):null};
/* was=고치기 시작한 때, now=지금 서버 내용, doc=저장할 내용 → u:{칸 이름:값, undefined면 지움}, m:합친 내용, hit:다른 기기도 같은 칸을 고쳤음 */
function svDiff(was,now,doc){const u={},m={...now};let hit=false;
 const each=(w,n,d,put)=>new Set([...Object.keys(w),...Object.keys(n),...Object.keys(d)]).forEach(k=>{if(same(d[k],n[k])||same(d[k],w[k]))return;put(k,d[k],w[k],n[k])});
 const set=(o,k,v)=>{if(v===undefined)delete o[k];else o[k]=v};
 each(was,now,doc,(k,d,w,n)=>{
  if(!isMap(d)||!(isMap(n)||n===undefined&&Object.keys(d).length)){if(!same(w,n))hit=true;u[k]=d;set(m,k,d);return}
  const mm={...n},uu={};let whole=false;
  each(isMap(w)?w:{},n||{},d,(q,a,b,c)=>{if(!same(b,c))hit=true;if(!q||/[.~*\/\[\]]/.test(q))whole=true;uu[k+'.'+q]=a;set(mm,q,a)});
  if(whole)u[k]=mm;else Object.assign(u,uu);m[k]=mm});
 return{u,m,hit}}
/* 한 번에 저장(가입현황 ↔ 가계부 ↔ 일정처럼 같이 바뀌는 것)은 한 묶음으로 보내 일부만 저장되는 일이 없게 */
let svB=null,trB=null;/* trB: 휴지통에 담는 중(js/trash.js) — 바꾸거나 지우기 전 내용을 모음 */
function svAdd(id,op,doc){if(!svB){const B=svB={ops:[]};B.p=new Promise((ok,no)=>queueMicrotask(()=>{svB=null;try{const bt=fdb.batch();B.ops.forEach(f=>f(bt));bt.commit().then(ok,no)}catch(e){no(e)}}))}
 const B=svB;B.ops.push(op);svGo(id,()=>B.p,doc)}
function persist(id,doc){if(memoM)memoM.clear();if(trB&&!trB.has(id))trB.set(id,D[id]?JSON.parse(JSON.stringify(D[id])):null);const now=baseOf(base,id);
 if(!col){if(doc)D[id]=doc;else delete D[id];render();return}
 const ref=col.doc(id),cp=x=>JSON.parse(JSON.stringify(x)),keep=M=>{if(M)M.set(id,{o:cp(D[id])})};
 if(!doc){delete D[id];base.delete(id);if(shB)shB.delete(id);svAdd(id,b=>b.delete(ref))}
 else if(!now){const c=cp(doc);D[id]=doc;keep(base);keep(shB);svAdd(id,b=>b.set(ref,c),doc)}
 else{const was=baseOf(shB,id)||now,{u,m,hit}=svDiff(was,now,doc),K=Object.keys(u);K.forEach(k=>{if(u[k]!==undefined)u[k]=cp(u[k])});D[id]=m;keep(base);
  if(shB){const o=cp(was);K.forEach(k=>{const i=k.indexOf('.'),a=i<0?o:o[k.slice(0,i)]=isMap(o[k.slice(0,i)])?o[k.slice(0,i)]:{},q=k.slice(i+1);if(u[k]===undefined)delete a[q];else a[q]=cp(u[k])});shB.set(id,{o})}
  if(K.length)svAdd(id,b=>b.update(ref,Object.fromEntries(K.map(k=>[k,u[k]===undefined?firebase.firestore.FieldValue.delete():u[k]]))),m);
  if(hit)setTimeout(()=>toast('다른 기기에서도 같은 칸을 고쳤어요. 방금 적은 값으로 저장했어요.'),2700)}
 render()}
/* 11.70 저장 상태 띠(#net): 인터넷이 끊겨도, 하루 저장 한도를 넘겨도 Firestore는 오류 없이 답만 기다림(이 기기에 적어 두고 연결되면 보냄)
   → 답을 못 받은 저장(svQ)을 세어 끊겼으면 바로, 아니면 10초 뒤 화면 위에 보임. 서버가 거절한 저장(svErr)은 화면에서도 되돌아가므로 '닫기'를 누를 때까지 알림 */
const svQ=new Map(),SVW=1e4;let svErr=null,svLocal=true,netAt=0,netN=0;// svLocal=이 기기에 적어 둘 수 있음, netAt=다시 연결된 때, netN=띠에 보여 준 건수
function svGo(id,f,doc){const k={t:Date.now()};let p;svQ.set(id,k);try{p=f()}catch(e){p=Promise.reject(e)}
 p.catch(e=>{if(id!=='zVer')svErr={n:doc&&(doc.title||doc.shop||doc.nm)||'',m:e.code==='not-found'?'다른 기기에서 지운 항목이에요':e.code||e.message}}).then(()=>{if(svQ.get(id)===k)svQ.delete(id);rNet()});
 rNet();setTimeout(rNet,SVW+50)}
/* 지난번에 끊긴 채 닫아서 아직 못 보낸 것도 이어서 셈(보내는 일은 Firestore가 알아서 함) */
function svOld(s){const W=s.docs.filter(d=>d.metadata&&d.metadata.hasPendingWrites);if(!W.length)return;const p=fdb.waitForPendingWrites();W.forEach(d=>svGo(d.id,()=>p))}
function rNet(){const B=$('#net'),off=navigator.onLine===false,W=[...svQ].filter(([i])=>i!=='zVer').map(x=>x[1]),n=W.length,late=W.some(k=>Date.now()-Math.max(k.t,netAt)>=SVW),
  kp=svLocal?'은 이 기기에 있어요. 연결되면 저장돼요.':'은 아직 저장 전이에요. 앱을 닫지 말고 기다려 주세요.';let a='',b='';
 if(svErr){a='❌ 저장하지 못했어요';b=(svErr.n?"'"+svErr.n+"' ":'')+'다시 적어 주세요. ('+svErr.m+')'}
 else if(off){a='⚠️ 인터넷이 끊겼어요';b=n?'방금 적은 '+n+'건'+kp:svLocal?'지금 적는 것은 이 기기에 두었다가 연결되면 저장해요.':'다시 연결된 뒤에 적어 주세요.'}
 else if(late){a='⚠️ 아직 저장되지 않았어요';b='적은 '+n+'건'+kp}
 else if(n&&netN){a='🔄 저장하는 중이에요';b='적은 '+n+'건을 보내고 있어요.'}
 if(a&&!svErr)netN=Math.max(netN,n);if(!n&&netN){toast('✓ 밀려 있던 '+netN+'건을 저장했어요.');netN=0}
 B.classList.toggle('hide',!a);if(!a||B.dataset.t===a+b)return;B.dataset.t=a+b;B.innerHTML='';B.append(mk('b','',a),mk('div','',b));
 if(svErr){const x=mk('button','','닫기');x.onclick=()=>{svErr=null;rNet()};B.append(x)}}
{const back=()=>{netAt=Date.now();rNet();setTimeout(rNet,SVW+50)};window.addEventListener('online',back);window.addEventListener('offline',()=>setTimeout(rNet,2000));// 와이파이 ↔ 데이터로 잠깐 바뀔 때는 안 보이게
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')back()})}
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
/* 11.75 앱을 켜 둔 채 날이 바뀌면: 어제(또는 지난달)를 보고 있던 화면을 오늘로. 다른 날·다른 달을 골라 보던 것은 그대로 두고, 입력창이 열려 있으면 닫힌 뒤에 맞춤 */
let dayAt=TD();
function dayRoll(){const t=TD(),o=dayAt;if(t===o||$('#sheet').classList.contains('open'))return;dayAt=t;const om=o.slice(0,7);
 if(sel===o){sel=t;if(ymd(cur).startsWith(om))cur=prs(t)}if(ymd(lmo).startsWith(om))lmo=prs(t);render()}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')dayRoll()});setInterval(dayRoll,30000);
/* 12.7 여러 건을 한꺼번에 바꾸는 동안(rnHold)은 그리지 않음 — 반만 바뀐 것을 보고 자동 연동(autoInsLink)이 끼어들지 않게 */
let rnHold=0;function render(){if(rnHold)return;memoRun(draw)}
function holdRun(f){rnHold++;try{return f()}finally{if(!--rnHold)render()}}
function draw(){applyCfg();rAlerts();rCardAl();rUncatAl();rBillAl();rRpAl();rCoAl();rUnkAl();rIncAl();rOldTxAl();rNoDtAl();rAcadAl();rFxOvAl();rCfAl();rTwinAl();rCxAl();rWdrAl();rRevAl();rLinkAl();autoInsLink();rInsAl();rInsChgAl();rVaAl();rLnAl();rYrAl();rDupAl();rBkAl();rVerAl();alFold();if(view==='sch'){rSch();rKey()}else if(view==='led'){rLed();rFx();if(lvw==='k')rKid();else if(lvw==='y')rYr();else{$('#lp').classList.remove('hide');$('#ln').classList.remove('hide')}}else if(view==='car')rCar2();else if(view==='sub')rSubAll();else if(view==='set'){rNtf();rAsk();rInc();rCco();rCarm();rCustom()}tapAll();hbFit()}
/* 11.91 위쪽 파란 카드의 세 칸: 1,000만 원이 넘으면 숫자가 칸 밖으로 나갔음 → 넘치는 숫자만 글씨를 조금 줄여 맞춤 */
function hbFit(){const L=[...$$('.hb3 .hb b,.cvs:not(.ev) .cvb b')].filter(b=>b.offsetParent);L.forEach(b=>{b.style.fontSize=''});
 L.map(b=>{const c=b.closest('.hb,.cvb'),s=getComputedStyle(c),w=c.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight)+(getComputedStyle(b).overflowX==='visible'?2:-1),r=document.createRange();r.selectNodeContents(b);const n=r.getBoundingClientRect().width;return n>w?[b,parseFloat(getComputedStyle(b).fontSize)*w/n-.1]:null}).forEach(x=>{if(x)x[0].style.fontSize=x[1].toFixed(1)+'px'})}
window.addEventListener('resize',hbFit);
/* 11.84 누를 수 있는 줄·그림(div)도 키보드(탭·엔터·스페이스)와 화면 읽어 주기로 쓸 수 있게 */
const TAPS='.tli,.ovr,#cimg,.kdy,.kdr,.unr';
function tapAll(){$$(TAPS).forEach(e=>{if(!e.onclick||e.tabIndex>=0)return;e.tabIndex=0;if(!e.querySelector('button,select,input'))e.setAttribute('role','button')})}
document.addEventListener('keydown',e=>{const t=e.target;if((e.key==='Enter'||e.key===' ')&&t.matches&&t.matches(TAPS)&&t.onclick){e.preventDefault();t.click()}});
/* 확인할 것 한 줄로 묶기(v10.15): 위쪽 알림 상자들을 '확인할 것 N건' 한 줄로 접어 두고, 누르면 펼침 */
let alOpen=false;
function alFold(){const A=$('#alerts');A.querySelectorAll(':scope>.alsum').forEach(x=>x.remove());const L=[...A.querySelectorAll(':scope>.alert:not(.upd)')];
 if(!L.length){alOpen=false;return}
 const T=L.map(a=>{const b=a.querySelector('b');return(b?b.textContent:'').replace(/^[^\p{L}\p{N}]+/u,'').replace(/\s*·\s*확인해 주세요$/,'').trim()}).filter(Boolean);
 const bar=mk('button','alsum'+(alOpen?' on':''));bar.type='button';bar.setAttribute('aria-expanded',alOpen);
 bar.append(mk('b','','🔔 확인할 것 '+L.length+'건'),mk('span','',T.join(' · ')),mk('i','',alOpen?'접기':'펼치기'));
 bar.onclick=()=>{alOpen=!alOpen;alFold()};{const u=A.querySelector(':scope>.upd');if(u)u.after(bar);else A.prepend(bar)}L.forEach(a=>a.classList.toggle('hide',!alOpen))}
const tile=(c,f)=>{const t=mk('div','tile');t.style.setProperty('--c',c);if(f)t.onclick=f;return t};
const prevYm=ym=>{const[y,m]=ym.split('-').map(Number);return ymd(new Date(y,m-2,1)).slice(0,7)};
/* v10.80 LIVE0 전 달은 보이기만 하고 다른 달과 비교(전월 대비·월별·연간)에는 넣지 않음. 자료는 지우지 않음. 11.67(사용자 2026-12-24): 12월 결제·사용부터 제대로 입력 → 2027-01에서 2026-12로 당기고 '테스트' 글자 없앰 */
const LIVE0='2026-12',isTest=ym=>ym<LIVE0,TEST_MSG='2026년 12월 전 자료라 실제와 안 맞을 수 있어요.';
const ymAdd=(ym,n)=>{const[a,b]=ym.split('-').map(Number),t=a*12+(b-1)+n;return Math.floor(t/12)+'-'+String(t%12+1).padStart(2,'0')};
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)};
window.alert=toast;
function setView(v){view=v;$$('section').forEach(s=>s.classList.toggle('on',s.id===v));$$('#nv [data-v]').forEach(b=>b.classList.toggle('on',b.dataset.v===v));$('#add').textContent='+ '+V[v]+' 추가';$('#add').classList.toggle('hide',v==='set');render()}
/* 옛 버전 기기에 업데이트 안내(v10.36): 가장 새 버전을 data/zVer에 적어 두고(새 버전이 처음 열릴 때 1번 쓰기), 이 기기 버전이 낮으면 맨 위에 안내 */
const vNum=v=>String(v||'0').split('.').map(Number);
const vCmp=(a,b)=>{const x=vNum(a),y=vNum(b);for(let i=0;i<Math.max(x.length,y.length);i++){const d=(x[i]||0)-(y[i]||0);if(d)return d}return 0};
let verW=false;
// v10.43: 더 새 버전이 있으면 이 기기는 카드 문자를 처리하지 않고(옛 규칙으로 잘못 들어가는 것 방지), 입력창이 닫혀 있을 때 스스로 업데이트·새로고침(세션마다 버전당 1번)
const verOld=()=>{const v=(D.zVer||{}).v;return !!v&&vCmp(APP_VERSION,v)<0};
function verAuto(v){try{if(sessionStorage.getItem('vauto')===v||$('#sheet').classList.contains('open'))return;sessionStorage.setItem('vauto',v)}catch(e){return}
 (async()=>{try{const r=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();if(r)await r.update()}catch(e){}setTimeout(()=>location.reload(),1500)})()}
function rVerAl(){if(!loaded)return;const v=(D.zVer||{}).v;
 if(!v||vCmp(APP_VERSION,v)>0){if(!verW){verW=true;persist('zVer',{v:APP_VERSION,at:Date.now()})}return}
 if(vCmp(APP_VERSION,v)>=0)return;
 verAuto(v);
 const w=mk('div','alert upd'),b=mk('button','','지금 업데이트');w.append(mk('b','','⬆️ 새 버전 '+v+'이 있어요'),b);w.title='이 기기는 '+APP_VERSION;
 // v10.73: 서버에 새 파일이 실제로 있는지 먼저 확인 → 있으면 바로 업데이트(방금 해 본 기록도 무시), 아직 없으면(배포 중) 안내만
 b.onclick=async()=>{b.disabled=true;b.textContent='확인 중…';const s=await verNet();
  if(s&&vCmp(s,APP_VERSION)>0){b.textContent='업데이트 중…';try{sessionStorage.removeItem('vgate')}catch(e){}verUpd(s);return}
  b.disabled=false;b.textContent='지금 업데이트';toast(s?'새 버전이 아직 서버에 올라가는 중이에요. 2~3분 뒤 다시 눌러 주세요':'인터넷 연결을 확인해 주세요')};
 $('#alerts').prepend(w)}
/* v10.58 접속 전 최신 버전 확인: 앱을 열 때·다시 화면으로 돌아올 때 서버의 js/config.js 버전을 먼저 봄.
   더 새 버전이면 '업데이트 중' 화면 → 휴대폰에 저장된 옛 화면 파일을 지우고 새로 불러온 뒤 접속. 인터넷이 없거나 4초 안에 답이 없으면 그냥 접속 */
const verNet=()=>{if(!/^https?:$/.test(location.protocol)||navigator.onLine===false)return Promise.resolve(null);
 const ac=window.AbortController?new AbortController():null,t=setTimeout(()=>ac&&ac.abort(),4000);
 return fetch('js/config.js?vc='+Date.now(),{cache:'no-store',signal:ac?ac.signal:undefined}).then(r=>r.ok?r.text():'')
  .then(s=>(s.match(/APP_VERSION\s*=\s*['"]([\d.]+)['"]/)||[])[1]||null).catch(()=>null).finally(()=>clearTimeout(t))};
let vgBusy=false,vgPend=false,vgAt=0;
// 12.1 켜 둔 화면이 스스로 바뀌어도 되는 때인지: 보고서 같은 창을 보거나 글을 적는 중이면 다음 확인 때로 미룸(적던 글이 사라지지 않게)
/* 12.6 체크칸·선택칸·빈 검색칸은 한 번 누르면 계속 '고른 상태'라 새 버전이 영영 안 뜰 수 있었음 → 글이 적힌 칸만 */
const vgHold=()=>{const a=document.activeElement||{};return lyNow().length>0||(a.tagName==='TEXTAREA'||a.tagName==='INPUT'&&!/^(checkbox|radio|button|file)$/.test(a.type))&&!!a.value||[...$$('textarea')].some(t=>t.value&&t.offsetParent)};
async function verGate(boot){if(vgBusy)return false;if(!boot&&Date.now()-vgAt<30000)return false;vgBusy=true;vgAt=Date.now();
 try{const v=await verNet();if(!v||vCmp(v,APP_VERSION)<=0)return false;
  let k={};try{k=JSON.parse(sessionStorage.getItem('vgate')||'{}')}catch(e){}
  if(k.v===v&&Date.now()-(k.at||0)<120000)return false; // 방금 업데이트했는데도 그대로면(서버 반영 지연) 무한 반복하지 않고 그냥 접속
  if(!boot&&$('#sheet').classList.contains('open')){vgPend=true;return false} // 입력 중이면 창을 닫은 뒤에
  if(!boot&&vgHold())return false;
  try{sessionStorage.setItem('vgate',JSON.stringify({v,at:Date.now()}))}catch(e){}
  await verUpd(v);return true}finally{vgBusy=false}}
async function verUpd(v){const w=mk('div');w.id='upw';w.append(mk('div','',''));w.firstChild.append(mk('b','','최신 버전으로 업데이트 중…'),mk('span','',APP_VERSION+' → '+v));document.body.append(w);
 try{const ks=await caches.keys();await Promise.all(ks.filter(x=>/^home-(?!ext)/.test(x)).map(x=>caches.delete(x)))}catch(e){}
 try{const r=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();if(r)await r.update()}catch(e){}
 location.reload()}
