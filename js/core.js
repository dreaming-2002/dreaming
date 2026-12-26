/* 공통 도우미($, mk, persist, render, toast, 날짜 계산, 금액 입력칸) */
/* 금액 입력칸: 쓰는 동안 1,000 처럼 자동으로 쉼표가 들어가요. 읽을 때는 숫자만 나와요. */
(function(){const d=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value'),fm=v=>{v=String(v==null?'':v).replace(/[^\d]/g,'');return v===''?'':v.replace(/\B(?=(\d{3})+(?!\d))/g,',')};
 window.initMoney=()=>document.querySelectorAll('input[data-money]').forEach(el=>{if(el._mn)return;el._mn=1;
  Object.defineProperty(el,'value',{get(){return d.get.call(el).replace(/[^\d]/g,'')},set(v){d.set.call(el,fm(v))},configurable:true});
  el.addEventListener('input',()=>{const cur=d.get.call(el),pos=el.selectionStart==null?cur.length:el.selectionStart,digits=cur.slice(0,pos).replace(/[^\d]/g,'').length,out=fm(cur);d.set.call(el,out);let p=0,c=0;while(p<out.length&&c<digits){if(/\d/.test(out[p]))c++;p++}try{el.setSelectionRange(p,p)}catch(e){}})})})();
const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s),P=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+P(d.getMonth()+1)+'-'+P(d.getDate());
const prs=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const dd=(a,b)=>Math.round((prs(a)-prs(b))/864e5),dim=(y,m)=>new Date(y,m+1,0).getDate();
const fm=n=>Math.round(n).toLocaleString('ko-KR'),won=n=>fm(n)+'원',TD=()=>ymd(new Date());
const UN={day:'일',week:'주',month:'개월',year:'년'},UE={day:'매일',week:'매주',month:'매월',year:'매년'};
const LC={out:['식비','생활·쇼핑','가전·가구','교통·차량','주거·통신','보험','대출','의료','교육','여가·여행','경조사','기타','미분류'],in:['급여','초과근무수당','출장비','명절보너스','평가급','소급분','복지포인트','아동수당','용돈','경조사','부수입','기타']},KD=['주유','정비·부품','세차','보험·세금','주차·통행','기타'];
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
function persist(id,doc){if(doc)D[id]=doc;else delete D[id];if(memoM)memoM.clear();
 if(col)svGo(id,()=>doc?col.doc(id).set(doc):col.doc(id).delete(),doc);
 else{try{localStorage.setItem('sch',JSON.stringify(D))}catch(e){}}render()}
/* 11.70 저장 상태 띠(#net): 인터넷이 끊겨도, 하루 저장 한도를 넘겨도 Firestore는 오류 없이 답만 기다림(이 기기에 적어 두고 연결되면 보냄)
   → 답을 못 받은 저장(svQ)을 세어 끊겼으면 바로, 아니면 10초 뒤 화면 위에 보임. 서버가 거절한 저장(svErr)은 화면에서도 되돌아가므로 '닫기'를 누를 때까지 알림 */
const svQ=new Map(),SVW=1e4;let svErr=null,svLocal=true,netAt=0,netN=0;// svLocal=이 기기에 적어 둘 수 있음, netAt=다시 연결된 때, netN=띠에 보여 준 건수
function svGo(id,f,doc){const k={t:Date.now()};let p;svQ.set(id,k);try{p=f()}catch(e){p=Promise.reject(e)}
 p.catch(e=>{if(id!=='zVer')svErr={n:doc&&(doc.title||doc.shop||doc.nm)||'',m:e.code||e.message}}).then(()=>{if(svQ.get(id)===k)svQ.delete(id);rNet()});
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
function render(){memoRun(draw)}
function draw(){applyCfg();rAlerts();rCardAl();rUncatAl();rBillAl();rCoAl();rIncAl();rOldTxAl();rNoDtAl();rAcadAl();rFxOvAl();rCfAl();rTwinAl();rCxAl();rRevAl();rLinkAl();autoInsLink();rInsAl();rInsChgAl();rVaAl();rYrAl();rDupAl();rBkAl();rVerAl();alFold();if(view==='sch'){rSch();rKey()}else if(view==='led'){rLed();rFx();if(lvw==='k')rKid();else if(lvw==='y')rYr();else{$('#lp').classList.remove('hide');$('#ln').classList.remove('hide')}}else if(view==='car')rCar2();else if(view==='sub')rSubAll();else if(view==='set'){rNtf();rAsk();rInc();rCco();rCarm()}}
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
async function verGate(boot){if(vgBusy)return false;if(!boot&&Date.now()-vgAt<30000)return false;vgBusy=true;vgAt=Date.now();
 try{const v=await verNet();if(!v||vCmp(v,APP_VERSION)<=0)return false;
  let k={};try{k=JSON.parse(sessionStorage.getItem('vgate')||'{}')}catch(e){}
  if(k.v===v&&Date.now()-(k.at||0)<120000)return false; // 방금 업데이트했는데도 그대로면(서버 반영 지연) 무한 반복하지 않고 그냥 접속
  if(!boot&&$('#sheet').classList.contains('open')){vgPend=true;return false} // 입력 중이면 창을 닫은 뒤에
  try{sessionStorage.setItem('vgate',JSON.stringify({v,at:Date.now()}))}catch(e){}
  await verUpd(v);return true}finally{vgBusy=false}}
async function verUpd(v){const w=mk('div');w.id='upw';w.append(mk('div','',''));w.firstChild.append(mk('b','','최신 버전으로 업데이트 중…'),mk('span','',APP_VERSION+' → '+v));document.body.append(w);
 try{const ks=await caches.keys();await Promise.all(ks.filter(x=>/^home-(?!ext)/.test(x)).map(x=>caches.delete(x)))}catch(e){}
 try{const r=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();if(r)await r.update()}catch(e){}
 location.reload()}
