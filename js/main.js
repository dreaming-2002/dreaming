/* 버튼 연결·Firebase 시작·앱 실행 (반드시 마지막에 불러오기) */
$('#prev').onclick=()=>{cur=new Date(cur.getFullYear(),cur.getMonth()-1,1);render()};
$('#next').onclick=()=>{cur=new Date(cur.getFullYear(),cur.getMonth()+1,1);render()};
/* v10.77 달력: '2026년 12월'을 누르면 연·월 바로 고르기(월 선택 달력 재사용), 옆으로 밀어서 달 넘기기 */
$('#ttlb').onclick=()=>{const el=$('#calmp');el.value=cur.getFullYear()+'-'+String(cur.getMonth()+1).padStart(2,'0');mpOpen(el)};
$('#calmp').onchange=e=>{const v=e.target.value;if(!/^\d{4}-\d{2}$/.test(v))return;cur=new Date(+v.slice(0,4),+v.slice(5,7)-1,1);calAll=false;render()};
(()=>{const C=$('#cal');let x0=null,y0=0;C.addEventListener('touchstart',e=>{if(e.touches.length!==1){x0=null;return}x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
 C.addEventListener('touchend',e=>{if(x0===null)return;const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;x0=null;if(Math.abs(dx)<50||Math.abs(dx)<Math.abs(dy)*1.5)return;
  cur=new Date(cur.getFullYear(),cur.getMonth()+(dx<0?1:-1),1);calAll=false;render();C.classList.remove('swl','swr');void C.offsetWidth;C.classList.add(dx<0?'swl':'swr')},{passive:true})})();
$('#tdy').onclick=()=>{cur=new Date();sel=TD();calAll=false;render()};
$('#lp').onclick=()=>{lmo=new Date(lmo.getFullYear(),lmo.getMonth()-(lvw==='y'?12:1),1);render()};
$('#ln').onclick=()=>{lmo=new Date(lmo.getFullYear(),lmo.getMonth()+(lvw==='y'?12:1),1);render()};
$$('#nv [data-v]').forEach(b=>b.onclick=()=>setView(b.dataset.v));
$$('#lv button').forEach(b=>b.onclick=()=>{lvw=b.dataset.lv;render()});
$$('#dsv button').forEach(b=>b.onclick=()=>setDsv(b.dataset.v));
$('#trel').onchange=spVis;
$('#dq').oninput=()=>rDet();
/* v10.56 검색칸은 🔍를 눌렀을 때만 펼침. 다시 누르면 검색어를 지우고 접음 */
$('#dqb').onclick=()=>{const w=$('#dqw'),op=w.classList.contains('hide');if(!op){dqClear();return}w.classList.remove('hide');$('#dqb').classList.add('on');$('#dq').focus()};
$('#dqs').onchange=rDet;$('#dr1').onchange=dqRng;$('#dr2').onchange=dqRng;$('#drx').onclick=()=>{$('#dr1').value='';$('#dr2').value='';if(dper==='r')dper='m';rDet()};
$('#fn').onchange=()=>{if(mod!=='vx'||edId)return;const p=by('m').map(i=>D[i]).filter(x=>x.nm===$('#fn').value.trim()).sort((a,b)=>a.ym<b.ym?-1:1).pop();if(p){if($('#a').value==='')$('#a').value=p.a;if(!$('#fd').value)$('#fd').value=p.d}else if($('#fn').value.trim()===LPN&&!$('#fd').value)$('#fd').value=31};
$('#ecat').onchange=()=>{if(!edId)$('#sk').checked=['통신','보험'].includes($('#ecat').value);skVis()};
$('#fkd').onchange=()=>fkPick($('#fkd').value);$('#fd').addEventListener('input',fdHint);$('#fpc').addEventListener('change',fdHint);$('#fmr').onclick=()=>{fkM=!fkM;fkVis()};
$('#sc').onchange=()=>{if(mod==='sub'&&!edId&&!lkxT)$('#lkx').checked=$('#sc').value==='보험';insVis()};
$('#ir').onchange=insVis;
['#lk','#lkx','#ipd','#lnev','#lnfx','#cdk','#sk','#kc'].forEach(q=>{const l=$(q)&&$(q).closest('label');if(l)l.classList.add('tg2')});
document.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('input[data-mp]');if(el)mpOpen(el)});
$('#mpp').onclick=()=>{mpY--;mpDraw()};
$('#mpn').onclick=()=>{mpY++;mpDraw()};
$('#mpc').onclick=()=>{mpEl.value='';mpEl.dispatchEvent(new Event('input',{bubbles:true}));mpEl.dispatchEvent(new Event('change',{bubbles:true}));$('#mpw').classList.remove('open')};
$('#mpt').onclick=()=>{mpY=+TD().slice(0,4);mpEl.value=TD().slice(0,7);mpEl.dispatchEvent(new Event('input',{bubbles:true}));mpEl.dispatchEvent(new Event('change',{bubbles:true}));$('#mpw').classList.remove('open')};
$('#mpx').onclick=()=>$('#mpw').classList.remove('open');
$('#mpw').onclick=e=>{if(e.target.id==='mpw')$('#mpw').classList.remove('open')};
$('#lkx').onchange=()=>{lkxT=true;insVis()};
$('#lnev').onchange=lnYN;
$('#lnfx').onchange=lnYN;
$('#ipd').onchange=()=>{if(mod==='sub'){$('#lkx').checked=!$('#ipd').checked}insVis()};
$$('#sg button').forEach(b=>b.onclick=()=>{if(b.dataset.sg==='all')sgv='all';else if(sgv==='all'){let k='ins';try{k=localStorage.getItem('sgf')||'ins'}catch(e){}sgv=k}sgSave();render()});
$('#adx').onclick=()=>$('#addw').classList.remove('open');
$('#addw').onclick=e=>{if(e.target.id==='addw')$('#addw').classList.remove('open')};
$$('#cv button').forEach(b=>b.onclick=()=>{calv=b.dataset.c;try{localStorage.setItem('calv',calv)}catch(e){}render()});
$$('#km button').forEach(b=>b.onclick=()=>{kmode=kmode===b.dataset.k?'':b.dataset.k;render()});
$$('#lhb .hb[data-b]').forEach(b=>b.onclick=()=>{lbasis=b.dataset.b;render()});$('#hbib').onclick=hbInc;$('#lbd').onclick=lhdT;
$('#cimg').onclick=()=>$('#pf').click();
$('#pf').onchange=e=>{const f=e.target.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{const im=new Image();im.onload=()=>{const s=Math.min(1,800/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);let q=.8,u=c.toDataURL('image/jpeg',q);while(u.length>230000&&q>.3){q-=.1;u=c.toDataURL('image/jpeg',q)}persist(photoId(cvh),{veh:cvh,img:u});e.target.value=''};im.src=rd.result};rd.readAsDataURL(f)};
$('#sp').onchange=()=>{if(edId)return;const v=$('#sp').value.trim(),c=v&&inCatOf(v);/* 12.6 이름이 같다고 지출 ↔ 수입을 바꾸지 않음(친척에게 준 돈이 수입으로, 가게 이름과 같은 입금이 지출로 들어갔음). 월급 주는 곳만 예전처럼 수입으로. 분류를 직접 골랐으면 그대로 */if(lt==='out'&&WAGE.includes(c)&&!(shopMap()[v]&&shopMap()[v].type==='out'))setLt('in');if(lt==='out')catAuto();else if(c&&!catT){setC(c);hhVis()}};
$('#sp').addEventListener('input',()=>{clearTimeout(spW);spW=setTimeout(catAuto,300)});
$('#nton').onchange=()=>ntSave({on:$('#nton').checked});
$('#nthr').onchange=()=>ntSave({hr:+$('#nthr').value});
$('#ntrp').onchange=()=>ntSave({rpOn:$('#ntrp').checked});
$('#ntdev').onclick=ntReg;
$('#nttest').onclick=ntTest;
$('#ntdiag').onclick=ntDiag;
$('#ntchrome').onclick=ntChrome;
/* storage: Firebase */
if(typeof firebase==='undefined'){$('#lmsg').textContent='Firebase를 불러오지 못했어요. 미리보기에서는 로그인이 안 돼요. GitHub 주소(https://...github.io/...)에서 열어 주세요.';$('#login').classList.remove('hide');throw new Error('firebase not loaded')}
firebase.initializeApp(FBCFG);
const auth=firebase.auth(),fdb=firebase.firestore();
try{fdb.enablePersistence({synchronizeTabs:true}).catch(()=>{svLocal=false})}catch(e){svLocal=false}
let winB=null;try{winB=new BroadcastChannel('home-win')}catch(e){}// 이 기기에 같이 열린 다른 창과 주고받는 줄(11.91)
$('#ver').textContent='v'+APP_VERSION;
$('#outb').onclick=()=>auth.signOut();
$('#gbtn').onclick=()=>auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(e=>showLogin('로그인 실패: '+(e.code||e.message)));
/* 11.70 못 들어간 까닭: 인터넷·하루 한도 문제를 '접근이 허용되지 않았어요'로 잘못 알리지 않게 */
function noIn(u,e){const c=' ('+(e.code||e.message)+')';col=null;showLogin(netErr(e)?'자료를 불러오지 못했어요. 인터넷이 약하거나 하루 사용 한도를 넘었을 수 있어요. 잠시 뒤 다시 열어 주세요.'+c:'이 계정은 접근이 허용되지 않았어요 · '+u.email+c);$('#st').textContent='접근 불가'}
function init(){setView('sch');rNet();
 auth.onAuthStateChanged(async u=>{bootMark('auth');
  if(!u){/* 11.76 로그아웃하면 듣던 것(문자 수신함·백업 설정)을 끄고, 다시 로그인하면 처음부터 다시 켬 */bkInit=false;offs.splice(0).forEach(f=>{if(typeof f==='function')f()});revDocs=[];if(unsubData){unsubData();unsubData=null}col=null;bkShow();D={};base.clear();shB=null;loaded=false;render();showLogin('');$('#st').textContent='로그인이 필요해요';return}
  $('#login').classList.add('hide');$('#st').textContent=u.email+' · 자료를 받는 중…';$('#acct').textContent='로그인: '+u.email;
  col=ITEMS();if(unsubData)unsubData();
  /* 11.84 처음 쓰는 기기는 자료의 일부만 먼저 올 수 있음 → 서버에서 전부 받은 적이 있을 때만(full 표시) 기기에 적어 둔 자료를 먼저 보여 줌.
     문자 처리·백업처럼 자료를 바꾸는 일은 이번에 서버 자료를 다 받은 뒤에만 시작 */
  let old=false,ls=null;const fk='full:'+u.uid,had=(()=>{try{return !!localStorage.getItem(fk)}catch(e){return false}})(),part=s=>!!(s.metadata&&s.metadata.fromCache),
   take=s=>{if(!old){old=true;svOld(s)}if(part(s)&&!had&&!bkInit){$('#st').textContent=u.email+' · 자료를 받는 중…';return}
    D={};base.clear();s.docs.forEach(d=>{base.set(d.id,{s:d});D[d.id]=catFix(d.id,d.data())});loaded=true;bootMark('data');$('#st').textContent=u.email+' · 동기화 중 ('+dataCol+')';render();rpUrl()},
   ready=(s,ok)=>{if(part(s)&&!ok||bkInit)return;bkInit=true;try{localStorage.setItem(fk,'1')}catch(e){}take(s);irKeep();loadMeta();bkShow();runMig();startInbox();ntRefresh()},
   stop=[col.onSnapshot(take,err=>noIn(u,err)),col.onSnapshot({includeMetadataChanges:true},s=>{ls=s;ready(s)},()=>{})];
  /* 11.91 한 기기에 창이 둘이면(앱과 크롬, PC 창 두 개) 둘째 창은 첫 창이 받은 자료를 나눠 받을 뿐 '서버에서 다 받음' 표시가 안 와서 설정(백업·문자 수신)이 비어 있었음 → 다 받은 창이 있는지 물어보고, 있으면 준비된 것으로 */
  if(winB){winB.onmessage=e=>{const m=e.data||{};if(m.q===u.uid&&bkInit)winB.postMessage({a:u.uid});else if(m.a===u.uid&&ls&&loaded)ready(ls,true)};
   const ask=setInterval(()=>{if(bkInit)clearInterval(ask);else if(loaded)winB.postMessage({q:u.uid})},1500);stop.push(()=>{clearInterval(ask);winB.onmessage=null})}
  unsubData=()=>stop.forEach(f=>f())})}
initMoney();
// v10.58: 접속(로그인·데이터) 전에 최신 버전부터 확인 → 새 버전이면 업데이트 후 다시 열림
$('#st').textContent='최신 버전 확인 중…';
verGate(true).then(u=>{bootMark('ver');if(!u)init()});
if('serviceWorker' in navigator){
 // 버전별 서비스워커 등록 + 새 버전이 오면 자동 새로고침(입력창이 열려 있으면 닫힌 뒤에)
 const sw=navigator.serviceWorker,hadCtl=!!sw.controller;let swR=null,swPend=false;
 const swReload=()=>{if($('#sheet').classList.contains('open')){swPend=true;return}location.reload()};
 sw.addEventListener('controllerchange',()=>{if(hadCtl&&!swR){swR=1;swReload()}});
 new MutationObserver(()=>{if(swPend&&!$('#sheet').classList.contains('open')){swPend=false;toast('새 버전으로 업데이트합니다');setTimeout(()=>location.reload(),800)}}).observe($('#sheet'),{attributes:true,attributeFilter:['class']});
 sw.register('sw.js?v='+APP_VERSION,{updateViaCache:'none'}).then(reg=>{
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){reg.update().catch(()=>{});verGate(false)}});
 }).catch(()=>{});
}
// v10.58: 앱을 켜 둔 채로 오래 쓰는 기기도 5분마다(12.1, 전엔 30분) + PC에서 다른 창에 갔다가 이 창을 누를 때(12.1, 탭이 계속 보이면 visibilitychange가 안 옴) 최신 버전 확인, 입력 중이라 미뤘으면 입력창이 닫힐 때 확인
setInterval(()=>{if(document.visibilityState==='visible')verGate(false)},5*60000);
addEventListener('focus',()=>verGate(false));
new MutationObserver(()=>{if(vgPend&&!$('#sheet').classList.contains('open')){vgPend=false;vgAt=0;verGate(false)}}).observe($('#sheet'),{attributes:true,attributeFilter:['class']});
new MutationObserver(dayRoll).observe($('#sheet'),{attributes:true,attributeFilter:['class']});// 11.75 입력하는 사이 날이 바뀌었으면 닫힌 뒤 오늘로
/* 알림 상자를 '닫기'로 지우면 '확인할 것 N건' 숫자도 바로 맞춤(v10.15) */
new MutationObserver(R=>{if(R.some(r=>[...r.removedNodes].some(n=>n.classList&&n.classList.contains('alert'))))alFold()}).observe($('#alerts'),{childList:true});
$('#dot').oninput=dotVis;
$('#v').onchange=()=>{if($('#tg .kmb.on')){const ov=D[vidOf($('#v').value)];$('#o').value=ov&&ov.km||''}};
$('#dpb').onclick=()=>{$('#dqpw').classList.toggle('hide');rDet()};// v10.99 기간은 버튼을 눌러야 펼침
$('#dnf').onclick=()=>{calnf=!calnf;try{localStorage.setItem('calnf',calnf?'1':'')}catch(e){}render()};// v10.98 세부내역 고정비 빼기
$('#fn').addEventListener('change',()=>{if($('#kww').classList.contains('hide'))return;const v=$('#fcat').value;fcatFill({...(edId&&D[edId]||{}),...(mod==='fx'?{kd:$('#fkd').value}:{}),cat:v})});// v10.98 이름을 바꾸면 '자동 (분류)' 추측도 다시
$('#cdf').onchange=cdAuto;$('#fn').addEventListener('change',()=>{if(mod!=='cd'||$('#cdf').value!=='-')return;const g=kGuess($('#fn').value);if(g){$('#cdf').value=g;cdAuto()}});// v11.16 카드 자동결제 ↔ 가계부 카드 연결
/* 11.70 휴대폰 '뒤로': 열린 창이 있으면 앱이 닫히지 않고 맨 위 창만 닫힘. 입력창에 적던 것이 있으면 한 번 더 눌러야 닫힘.
   열린 창 수(+적던 것 1)만큼 방문 기록(state.ly)을 쌓고, 화면 단추로 닫으면 그만큼 되돌림.
   기록은 사용자가 누르거나 적을 때만 쌓을 것 — '뒤로'를 받은 자리에서 다시 쌓으면 크롬이 기록을 모두 건너뛰고 앱을 닫음 */
const LYS=[['sheet','open',()=>closeSheet()],['addw','open',()=>$('#adx').click()],['mpw','open',()=>$('#mpx').click()],['ucw','on',()=>closeUncat()],['rptw','on',()=>$('#rpt-x').click()]];// 아래에서 위 순서
let lyEd=false,lyBusy=0;/* 되돌리기(history.go)를 기다리는 타이머. 11.91 끝나면 꼭 지움 — 남은 타이머가 다음 되돌리기와 겹쳐 두 번 뒤로 가 앱 밖으로 나가던 것 */
const lyAt=()=>(history.state||{}).ly||0;
function lyNow(){const L=[];if(!$('#sheet').classList.contains('open'))lyEd=false;LYS.forEach(([id,c,f])=>{const e=document.getElementById(id);if(!e||!e.classList.contains(c))return;L.push(f);if(id==='sheet'&&lyEd)L.push(()=>{lyEd=false;toast('적던 내용이 있어요. 한 번 더 누르면 닫혀요.')})});return L}
function lySync(){if(lyBusy)return;const n=lyNow().length,c=lyAt();for(let i=c+1;i<=n;i++)history.pushState({ly:i},'');if(n<c){lyBusy=setTimeout(()=>{lyBusy=0},1500);history.go(n-c)}}
window.addEventListener('popstate',()=>{if(lyBusy){clearTimeout(lyBusy);lyBusy=0;lySync();return}for(let L=lyNow();L.length>lyAt();L=lyNow())L.pop()()});
{const ob=new MutationObserver(lySync),on=e=>ob.observe(e,{attributes:true,attributeFilter:['class']});['sheet','addw','mpw'].forEach(i=>on($('#'+i)));
 new MutationObserver(R=>R.forEach(r=>r.addedNodes.forEach(n=>{if(n.id==='ucw'||n.id==='rptw'){on(n);lySync()}}))).observe(document.body,{childList:true})}// 이 두 창은 처음 열 때 만들어짐
['input','change'].forEach(t=>$('#sheet').addEventListener(t,()=>{if(!lyEd&&$('#sheet').classList.contains('open')){lyEd=true;lySync()}}));
history.scrollRestoration='manual';lySync();
