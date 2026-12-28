/* 일정 알림(설정 탭, v11.12~ 늘 모든 일정 — '★만' 선택 없앰): 언제 알릴지 고르기 + 이 휴대폰을 알림 받을 기기로 등록
   실제 발송은 Google Apps Script(push-alarm.gs.txt)가 매일 정해진 시각에 FCM으로 보냄 → 앱이 꺼져 있어도 알림이 옴
   설정 문서: data/zNtf = {on, all(없으면 true=전체 일정), days:[7,1], hr:8, tk:{기기id:{t:FCM토큰, nm:기기이름, at:등록일}}} */
const NT_DAYS=[[0,'당일'],[1,'1일 전'],[3,'3일 전'],[7,'1주 전'],[14,'2주 전'],[30,'1달 전']];
const ntCfg=()=>{const c=D['zNtf']||{};return{on:!!c.on,all:c.all!==false,days:Array.isArray(c.days)?c.days.slice():[7,1],hr:c.hr==null?8:+c.hr,tk:{...(c.tk||{})}}};
function ntSave(p){const c={...(D['zNtf']||{}),...ntCfg(),...p};persist('zNtf',c)}
const ntDev=()=>{try{let d=localStorage.getItem('ntdev');if(!d){d='d'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);localStorage.setItem('ntdev',d)}return d}catch(e){return 'd0'}};
const ntName=()=>{const u=navigator.userAgent;return /SM-|Galaxy|Samsung/i.test(u)?'갤럭시':/Android/i.test(u)?'안드로이드':/iPhone|iPad/i.test(u)?'아이폰':/Windows/i.test(u)?'윈도우 PC':/Mac/i.test(u)?'맥':'기기'};
const ntSam=()=>/SamsungBrowser/i.test(navigator.userAgent);
// 크롬으로 같은 주소 열기(안드로이드 intent 주소)
function ntChrome(){const u=location.href.split('#')[0].replace(/^https?:\/\//,'');location.href='intent://'+u+'#Intent;scheme=https;package=com.android.chrome;end'}
const ntOk=()=>'Notification' in window&&'serviceWorker' in navigator&&typeof firebase!=='undefined'&&typeof firebase.messaging==='function';
// 오늘(t) 기준으로 알림 대상인 일정(all=false면 ★만): 다음 날짜까지 남은 날이 고른 날(days) 중 하나
function ntDue(t,days,all=ntCfg().all){const L=[];by('e').forEach(id=>{const e=D[id];if(!all&&!e.key||e.type==='range'&&e.start<t)return;/* 11.70 이미 시작한 긴 일정은 알리지 않음 */const n=nextOcc(e,t);if(!n)return;const d=dd(n,t);if(days.includes(d))L.push({id,e,n,d})});return L.sort((a,b)=>a.d-b.d||evSrt(a.id,b.id))}
const ntWhen=d=>d===0?'오늘':d===1?'내일':d===7?'1주 뒤':d===14?'2주 뒤':d+'일 뒤';
let ntAllFix=0; /* v11.12 '★만' 선택 없앰 → 예전에 ★만으로 저장돼 있으면 한 번만 전체로 바꿔 저장 */
function rNtf(){if(!$('#ntcard'))return;const c=ntCfg(),me=ntDev(),mine=c.tk[me],app=Object.values(c.tk).find(v=>v&&v.app&&(v.w||[]).includes(me)); /* 11.82 app=이 폰의 '우리집 관리' 앱이 알림을 직접 받음 */
 $('#ntsam').classList.toggle('hide',!ntSam()||!!app); $('#nton').checked=c.on;$('#ntrp').checked=(D['zNtf']||{}).rpOn!==false;$('#ntbody').classList.toggle('dim',!c.on);
 if(D['zNtf']&&D['zNtf'].all===false&&!ntAllFix){ntAllFix=1;ntSave({all:true})}
 const W=$('#ntd');W.innerHTML='';NT_DAYS.forEach(([v,l])=>{const b=mk('button',c.days.includes(v)?'on':'',l);b.onclick=()=>{const s=new Set(ntCfg().days);s.has(v)?s.delete(v):s.add(v);if(!s.size){toast('하나 이상은 골라 주세요.');return}ntSave({days:[...s].sort((a,b)=>b-a)})};W.appendChild(b)});
 const H=$('#nthr');if(!H.options.length){for(let h=6;h<=22;h++){const o=mk('option','',(h<12?'오전 ':'오후 ')+(h>12?h-12:h)+'시');o.value=h;H.appendChild(o)}}H.value=c.hr;
 {const S=ntSrc();$('#ntsrc').textContent='주요 일정 '+by('e').length+'건이 알림 대상이에요 ('+'가입현황·카드·자산대출에서 연결된 만기 '+S.exp+'건 · 보험 갱신 '+S.ren+'건 포함). 가입현황에서 \'일정 연동\'을 켜 두면 만기일·갱신일도 자동으로 같이 알려줘요.';
  $('#ntfixw').classList.toggle('hide',!S.miss.length);$('#ntfix').textContent='빠진 보험 갱신일 '+S.miss.length+'건 일정에 등록';
  $('#ntfix').onclick=()=>{const M=ntSrc().miss;M.forEach(i=>{const g=D[i];persist(i,{...g,rv:subRv(g,g.rv)})});toast('보험 갱신일 '+M.length+'건을 ★ 일정에 등록했어요.');rNtf()}}
 const n=Object.keys(c.tk).length;$('#ntst').textContent=!c.on?'꺼짐':app?'앱으로 받는 중':mine?'이 기기 받는 중':n?'기기 '+n+'대':'기기 등록 필요';
 $('#ntdev').textContent=mine?(app?'이 브라우저 등록 지우기':'이 기기 알림 끄기'):'이 기기에서 알림 받기';
 const cov=new Set(Object.values(c.tk).flatMap(v=>v&&v.app?v.w||[]:[]));
 const L=Object.entries(c.tk).map(([k,v])=>(k===me?'✓ ':'· ')+(v.nm||'기기')+' (등록 '+(v.at||'')+')'+(k===me?' · 지금 이 기기':'')+(cov.has(k)?' · 앱이 대신 받음':''));
 $('#ntdl').textContent=L.length?L.join('\n'):'아직 알림 받을 기기가 없어요. 휴대폰에서 "이 기기에서 알림 받기"를 눌러 주세요.';
 const P=ntDue(TD(),[...Array(31).keys()]).filter(x=>x.d<=Math.max(...c.days)).slice(0,3);
 $('#ntpv').textContent=P.length?'다가오는 일정: '+P.map(x=>(x.e.key?'★ ':'')+x.e.title+' ('+(x.d?'D-'+x.d:'D-day')+(x.e.tm?' '+tmTx(x.e.tm):'')+')').join(', '):'알림 범위 안에 다가오는 '+(c.all?'':'★ 주요 ')+'일정이 없어요.'}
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
  await reg.showNotification('일정 알림 (테스트)',{body:L.length?(L[0].e.key?'★ ':'')+L[0].e.title+' · '+ntWhen(L[0].d)+(L[0].e.tm?' '+tmTx(L[0].e.tm):'')+' ('+L[0].n+')':'알림이 이렇게 표시돼요.',icon:'icon-192-v2.png',badge:'icon-192-v2.png',tag:'nt-test-'+Date.now(),data:{url:'./'}});
  toast('테스트 알림을 보냈어요. 화면 맨 위를 끌어내려 알림창을 확인해 보세요.')}
 catch(e){toast('테스트 알림 실패: '+(e.message||e))}}
// 앱을 열 때 이 기기의 알림 주소(토큰)가 바뀌었으면 조용히 갱신(바뀌었을 때만 1번 저장)
async function ntRefresh(){try{const c=ntCfg(),me=ntDev();if(!c.tk[me]||!ntOk()||Notification.permission!=='granted')return;
 const reg=await navigator.serviceWorker.ready,t=await firebase.messaging().getToken({serviceWorkerRegistration:reg});
 if(t&&t!==c.tk[me].t){const n=ntCfg();ntSave({tk:{...n.tk,[me]:{...n.tk[me],t}}})}}catch(e){}}
/* 알림 진단(v10.1): 브라우저마다 어디서 알림이 멈추는지 한 화면에 보여줌. 쓰기 없음.
   A=앱 화면에서 아이콘 포함, B=앱 화면에서 제목만, C=서비스워커 안에서 직접(실제 푸시와 같은 길), D=페이지 Notification */
async function ntDiag(){const O=$('#ntdg'),L=[],add=(k,v)=>{L.push(k+': '+v);O.textContent=L.join('\n')};O.classList.remove('hide');O.textContent='진단 중…';
 const to=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error('응답 없음')),ms))]);
 const ua=navigator.userAgent,br=(ua.match(/SamsungBrowser\/[\d.]+/)||ua.match(/Chrome\/[\d.]+/)||['기타'])[0];
 add('브라우저',br);add('앱 모드',matchMedia('(display-mode: standalone)').matches?'홈 화면 앱(standalone)':matchMedia('(display-mode: minimal-ui)').matches?'홈 화면 앱(minimal-ui)':'브라우저 탭');add('앱 버전',APP_VERSION);
 add('알림 권한','Notification' in window?Notification.permission:'지원 안 함');
 if(!('serviceWorker' in navigator)){add('서비스워커','지원 안 함');return}
 let reg;try{reg=await to(navigator.serviceWorker.ready,8000);const w=reg.active;add('서비스워커',(w?w.state:'없음')+' · '+(w?w.scriptURL.split('/').pop():'')+' · 범위 '+reg.scope.replace(location.origin,''))}catch(e){add('서비스워커','오류 '+e.message);return}
 try{add('푸시 권한',await reg.pushManager.permissionState({userVisibleOnly:true}))}catch(e){add('푸시 권한','확인 불가 '+e.message)}
 try{const sb=await reg.pushManager.getSubscription();add('푸시 구독',sb?'있음 ('+new URL(sb.endpoint).host+')':'없음')}catch(e){add('푸시 구독','오류 '+e.message)}
 add('이 기기 등록',ntCfg().tk[ntDev()]?'됨':'안 됨');
 const cnt=async tag=>{try{await new Promise(r=>setTimeout(r,700));const n=await reg.getNotifications({tag});return n.length?'브라우저에 생김':'브라우저에 없음'}catch(e){return '확인 불가'}};
 const T=Date.now();
 try{await to(reg.showNotification('진단 A · 아이콘 있음',{body:'이 알림이 보이면 A 성공',icon:'icon-192-v2.png',badge:'icon-192-v2.png',tag:'dgA'+T}),8000);add('A 아이콘 포함','요청 성공 · '+await cnt('dgA'+T))}catch(e){add('A 아이콘 포함','실패 '+(e.name||'')+' '+e.message)}
 try{await to(reg.showNotification('진단 B · 제목만',{tag:'dgB'+T}),8000);add('B 제목만','요청 성공 · '+await cnt('dgB'+T))}catch(e){add('B 제목만','실패 '+(e.name||'')+' '+e.message)}
 try{const w=reg.active;const r=await to(new Promise(res=>{const ch=new MessageChannel();ch.port1.onmessage=e=>res(e.data);w.postMessage({t:'ntdiag',tag:'dgC'+T},[ch.port2])}),8000);add('C 서비스워커 직접',r)}catch(e){add('C 서비스워커 직접','실패 '+e.message+(String(e.message).includes('응답')?' (새 버전 서비스워커가 아직 안 들어옴: 앱을 껐다 켜고 다시)':''))}
 try{const n=new Notification('진단 D · 화면 알림');add('D 페이지 알림','요청 성공');setTimeout(()=>n.close&&n.close(),8000)}catch(e){add('D 페이지 알림','지원 안 함('+(e.name||'')+')')}
 add('→ 확인','지금 알림창에 "진단 A/B/C/D" 중 무엇이 보이는지 이 화면과 함께 캡처해 주세요')}

/* 11.80 월간 가계부 보고서 알림(사용자 2026-12-27 '내가 마감 완료하면'): 결제월 P의 카드값이 모두 끝나면(마감했거나·명세서와 내역이 거의 같거나·직접 넣은 금액)
   사용월 U(=P 전달) 보고서가 준비된 것 → zNtf.rp={ym:U,at,t,b}를 한 번만 저장. Apps Script(push-alarm)가 알림 시각~밤 10시에 휴대폰 알림(누르면 ?rp=U → 그 달 보고서).
   앱 위쪽에도 7일 동안 '보고서 보기'. 켜고 끄기는 zNtf.rpOn(없으면 켜짐) */
function clDone(P){if(!billCmp(P))return false;const L=by('f').filter(i=>D[i].g==='card'&&cPayS(D[i],P));let n=0;
 const ok=L.every(i=>{const c=D[i],it={id:i,...c},b=billOf(it,P);if(!b)return expOf(it,P)===0;n++;if(b.src==='직접 입력'||b.ok||clOf(c,P))return true;return!billOff(b.a-expOf(it,P))});return ok&&n>0}
let rpBusy=0;
function rpChk(){if(!loaded||rpBusy)return;const cur=TD().slice(0,7),o=(D['zNtf']||{}).rp;
 for(const P of[cur,prevYm(cur)]){const U=prevYm(P);if(o&&o.ym>=U)return;if(!clDone(P))continue;
  const r=rptM(U),pr=isTest(prevYm(U))?null:rptM(prevYm(U)),df=pr?r.use-pr.use:null;rpBusy=1;
  ntSave({rp:{ym:U,at:TD(),t:mmOf(U)+'월 가계부 보고서가 준비됐어요',b:'사용 '+won(r.use)+(df==null?'':' · 지난달보다 '+(df>=0?'+':'−')+won(Math.abs(df)))}});return}}
function rpGo(ym){try{localStorage.setItem('rpSeen',ym)}catch(e){}rpOpen('m');rpYm=ym;rpDraw();render()}
function rRpAl(){rpChk();if(!loaded||(view!=='led'&&view!=='sch'))return;const o=(D['zNtf']||{}).rp;if(!o||!o.ym)return;
 let seen='';try{seen=localStorage.getItem('rpSeen')||''}catch(e){}if(seen>=o.ym||(prs(TD())-prs(o.at||TD()))/864e5>7)return;
 const w=mk('div','alert');w.appendChild(mk('b','','📄 '+(o.t||mmOf(o.ym)+'월 가계부 보고서가 준비됐어요')));if(o.b)w.appendChild(mk('div','nt',o.b));
 const sb=mk('div','sbt'),go=mk('button','pri','보고서 보기'),no=mk('button','','닫기');go.onclick=()=>rpGo(o.ym);no.onclick=()=>{try{localStorage.setItem('rpSeen',o.ym)}catch(e){}render()};
 sb.append(go,no);w.appendChild(sb);$('#alerts').appendChild(w)}
let rpUrlDone=0;
function rpUrl(){if(rpUrlDone)return;rpUrlDone=1;const q=new URLSearchParams(location.search).get('rp');if(!q||!/^\d{4}-\d{2}$/.test(q))return;
 try{history.replaceState(history.state,'',location.pathname+location.hash)}catch(e){}rpGo(q)}
if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',e=>{const d=e.data||{};if(d.t==='rp'&&/^\d{4}-\d{2}$/.test(d.ym||'')&&loaded)rpGo(d.ym)});
