/* 주요 일정 알림(설정 탭): 언제 알릴지 고르기 + 이 휴대폰을 알림 받을 기기로 등록
   실제 발송은 Google Apps Script(push-alarm.gs.txt)가 매일 정해진 시각에 FCM으로 보냄 → 앱이 꺼져 있어도 알림이 옴
   설정 문서: data/zNtf = {on, days:[7,1], hr:8, tk:{기기id:{t:FCM토큰, nm:기기이름, at:등록일}}} */
const NT_DAYS=[[0,'당일'],[1,'1일 전'],[3,'3일 전'],[7,'1주 전'],[14,'2주 전'],[30,'1달 전']];
const ntCfg=()=>{const c=D['zNtf']||{};return{on:!!c.on,days:Array.isArray(c.days)?c.days.slice():[7,1],hr:c.hr==null?8:+c.hr,tk:{...(c.tk||{})}}};
function ntSave(p){const c={...(D['zNtf']||{}),...ntCfg(),...p};persist('zNtf',c)}
const ntDev=()=>{try{let d=localStorage.getItem('ntdev');if(!d){d='d'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);localStorage.setItem('ntdev',d)}return d}catch(e){return 'd0'}};
const ntName=()=>{const u=navigator.userAgent;return /SM-|Galaxy|Samsung/i.test(u)?'갤럭시':/Android/i.test(u)?'안드로이드':/iPhone|iPad/i.test(u)?'아이폰':/Windows/i.test(u)?'윈도우 PC':/Mac/i.test(u)?'맥':'기기'};
const ntSam=()=>/SamsungBrowser/i.test(navigator.userAgent);
// 크롬으로 같은 주소 열기(안드로이드 intent 주소)
function ntChrome(){const u=location.href.split('#')[0].replace(/^https?:\/\//,'');location.href='intent://'+u+'#Intent;scheme=https;package=com.android.chrome;end'}
const ntOk=()=>'Notification' in window&&'serviceWorker' in navigator&&typeof firebase!=='undefined'&&typeof firebase.messaging==='function';
// 오늘(t) 기준으로 알림 대상인 주요 일정: 다음 날짜까지 남은 날이 고른 날(days) 중 하나
function ntDue(t,days){const L=[];by('e').forEach(id=>{const e=D[id];if(!e.key)return;const n=nextOcc(e,t);if(!n)return;const d=dd(n,t);if(days.includes(d))L.push({id,e,n,d})});return L.sort((a,b)=>a.d-b.d)}
const ntWhen=d=>d===0?'오늘':d===1?'내일':d===7?'1주 뒤':d===14?'2주 뒤':d+'일 뒤';
function rNtf(){if(!$('#ntcard'))return;const c=ntCfg(),me=ntDev(),mine=c.tk[me];
 $('#ntsam').classList.toggle('hide',!ntSam()); $('#nton').checked=c.on;$('#ntbody').classList.toggle('dim',!c.on);
 const W=$('#ntd');W.innerHTML='';NT_DAYS.forEach(([v,l])=>{const b=mk('button',c.days.includes(v)?'on':'',l);b.onclick=()=>{const s=new Set(ntCfg().days);s.has(v)?s.delete(v):s.add(v);if(!s.size){toast('하나 이상은 골라 주세요.');return}ntSave({days:[...s].sort((a,b)=>b-a)})};W.appendChild(b)});
 const H=$('#nthr');if(!H.options.length){for(let h=6;h<=22;h++){const o=mk('option','',(h<12?'오전 ':'오후 ')+(h>12?h-12:h)+'시');o.value=h;H.appendChild(o)}}H.value=c.hr;
 const n=Object.keys(c.tk).length;$('#ntst').textContent=!c.on?'꺼짐':mine?'이 기기 받는 중':n?'기기 '+n+'대':'기기 등록 필요';
 $('#ntdev').textContent=mine?'이 기기 알림 끄기':'이 기기에서 알림 받기';
 const L=Object.entries(c.tk).map(([k,v])=>(k===me?'✓ ':'· ')+(v.nm||'기기')+' (등록 '+(v.at||'')+')'+(k===me?' · 지금 이 기기':''));
 $('#ntdl').textContent=L.length?L.join('\n'):'아직 알림 받을 기기가 없어요. 휴대폰에서 "이 기기에서 알림 받기"를 눌러 주세요.';
 const P=ntDue(TD(),[...Array(31).keys()]).filter(x=>x.d<=Math.max(...c.days)).slice(0,3);
 $('#ntpv').textContent=P.length?'다가오는 주요 일정: '+P.map(x=>x.e.title+' ('+(x.d?'D-'+x.d:'D-day')+')').join(', '):'알림 범위 안에 다가오는 ★ 주요 일정이 없어요.'}
async function ntReg(){const c=ntCfg(),me=ntDev();
 if(c.tk[me]){const tk={...c.tk};delete tk[me];ntSave({tk});try{if(ntOk())await firebase.messaging().deleteToken()}catch(e){}toast('이 기기는 알림을 받지 않아요.');return}
 if(!ntOk()){toast('이 브라우저는 앱 알림을 지원하지 않아요. 휴대폰 크롬에서 홈 화면에 추가한 앱으로 열어 주세요.');return}
 const st=$('#ntinfo'),c2=ntCfg();
 // 단계마다 안내문을 바꾸고, 20초 넘게 응답이 없으면 멈추지 않고 어느 단계에서 막혔는지 알려줌
 const lim=(pr,ms,msg)=>Promise.race([pr,new Promise((_,r)=>setTimeout(()=>r(new Error(msg)),ms))]);
 const DENY='❌ 알림이 차단돼 있어요. 휴대폰 설정 → 애플리케이션 → "우리집 관리"(없으면 "Chrome") → 알림 → 허용으로 바꾼 뒤 다시 눌러 주세요. 크롬에서 열었다면 주소창 왼쪽 자물쇠(또는 ⓘ) → 권한 → 알림 → 허용도 확인해 주세요.';
 try{
  if(Notification.permission==='denied'){st.textContent=DENY;return}
  let p=Notification.permission;
  if(p!=='granted'){st.textContent='⏳ 1/3 알림 권한을 요청하는 중… 화면 아래나 주소창에 "알림 허용" 창(또는 🔔 아이콘)이 보이면 "허용"을 눌러 주세요.';
   p=await lim(Notification.requestPermission(),30000,'권한 창이 뜨지 않았어요(1단계).')}
  if(p!=='granted'){st.textContent=p==='denied'?DENY:'❌ 권한 창에서 "허용"을 누르지 않았어요. 다시 눌러 주세요.';return}
  st.textContent='⏳ 2/3 앱 준비 확인 중…';
  const reg=await lim(navigator.serviceWorker.ready,20000,'앱(서비스워커) 준비가 안 됐어요(2단계). 앱을 완전히 껐다 켠 뒤 다시 눌러 주세요.');
  st.textContent='⏳ 3/3 이 기기를 알림 서버에 등록하는 중…';
  const t=await lim(firebase.messaging().getToken({serviceWorkerRegistration:reg}),30000,'알림 서버 등록이 응답하지 않아요(3단계). 인터넷 연결을 확인하고 다시 눌러 주세요.');
  if(!t)throw new Error('토큰을 받지 못했어요(3단계)');
  ntSave({on:true,tk:{...c2.tk,[me]:{t,nm:ntName(),at:TD()}}});st.textContent='✅ 이 기기를 등록했어요. 이제 Apps Script에서 testPush를 실행해 보세요.'}
 catch(e){st.textContent='❌ '+(e.code?'등록 실패: '+e.code+' · '+(e.message||''):e.message)}}
async function ntTest(){if(!('Notification' in window)||!('serviceWorker' in navigator)){toast('이 브라우저는 알림을 지원하지 않아요.');return}
 // 이미 허용됐으면 권한을 다시 묻지 않음(삼성 인터넷은 다시 물으면 응답이 없을 수 있음)
 if(Notification.permission!=='granted'){toast('먼저 "이 기기에서 알림 받기"로 알림을 허용해 주세요.');return}
 try{const reg=await Promise.race([navigator.serviceWorker.ready,new Promise((_,r)=>setTimeout(()=>r(new Error('앱 준비가 안 됐어요. 앱을 껐다 켜 주세요.')),10000))]),L=ntDue(TD(),[...Array(31).keys()]).slice(0,1);
  await reg.showNotification('★ 주요 일정 알림 (테스트)',{body:L.length?L[0].e.title+' · '+ntWhen(L[0].d)+' ('+L[0].n+')':'알림이 이렇게 표시돼요.',icon:'icon-192-v2.png',badge:'icon-192-v2.png',tag:'nt-test-'+Date.now(),data:{url:'./'}});
  toast('테스트 알림을 보냈어요. 화면 맨 위를 끌어내려 알림창을 확인해 보세요.')}
 catch(e){toast('테스트 알림 실패: '+(e.message||e))}}
// 앱을 열 때 이 기기의 알림 주소(토큰)가 바뀌었으면 조용히 갱신(바뀌었을 때만 1번 저장)
async function ntRefresh(){try{const c=ntCfg(),me=ntDev();if(!c.tk[me]||!ntOk()||Notification.permission!=='granted')return;
 const reg=await navigator.serviceWorker.ready,t=await firebase.messaging().getToken({serviceWorkerRegistration:reg});
 if(t&&t!==c.tk[me].t){const n=ntCfg();ntSave({tk:{...n.tk,[me]:{...n.tk[me],t}}})}}catch(e){}}
