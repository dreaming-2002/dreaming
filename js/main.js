/* 버튼 연결·Firebase 시작·앱 실행 (반드시 마지막에 불러오기) */
$('#prev').onclick=()=>{cur=new Date(cur.getFullYear(),cur.getMonth()-1,1);render()};
$('#next').onclick=()=>{cur=new Date(cur.getFullYear(),cur.getMonth()+1,1);render()};
/* v10.77 달력: '2026년 12월'을 누르면 연·월 바로 고르기(월 선택 달력 재사용), 옆으로 밀어서 달 넘기기 */
$('#ttlb').onclick=()=>{const el=$('#calmp');el.value=cur.getFullYear()+'-'+String(cur.getMonth()+1).padStart(2,'0');mpOpen(el)};
$('#calmp').onchange=e=>{const v=e.target.value;if(!/^\d{4}-\d{2}$/.test(v))return;cur=new Date(+v.slice(0,4),+v.slice(5,7)-1,1);calAll=false;render()};
(()=>{const C=$('#cal');let x0=null,y0=0;C.addEventListener('touchstart',e=>{if(e.touches.length!==1){x0=null;return}x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
 C.addEventListener('touchend',e=>{if(x0===null)return;const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;x0=null;if(Math.abs(dx)<50||Math.abs(dx)<Math.abs(dy)*1.5)return;
  cur=new Date(cur.getFullYear(),cur.getMonth()+(dx<0?1:-1),1);calAll=false;render();C.classList.remove('swl','swr');void C.offsetWidth;C.classList.add(dx<0?'swl':'swr')},{passive:true})})();
$('#tdy').onclick=()=>{cur=new Date();sel=TD();render()};
$('#lp').onclick=()=>{lmo=new Date(lmo.getFullYear(),lmo.getMonth()-(lvw==='y'?12:1),1);render()};
$('#ln').onclick=()=>{lmo=new Date(lmo.getFullYear(),lmo.getMonth()+(lvw==='y'?12:1),1);render()};
$$('#nv [data-v]').forEach(b=>b.onclick=()=>setView(b.dataset.v));
$$('#lv button').forEach(b=>b.onclick=()=>{lvw=b.dataset.lv;render()});
$$('#dsv button').forEach(b=>b.onclick=()=>setDsv(b.dataset.v));
$$('#kdc button').forEach(b=>b.onclick=()=>setKdc(b.dataset.k));
$('#trel').onchange=spVis;
$('#dq').oninput=()=>rDet();
/* v10.56 검색칸은 🔍를 눌렀을 때만 펼침. 다시 누르면 검색어를 지우고 접음 */
$('#dqb').onclick=()=>{const w=$('#dqw'),op=w.classList.contains('hide');if(!op){dqClear();return}w.classList.remove('hide');$('#dqb').classList.add('on');$('#dq').focus()};
$('#dqs').onchange=rDet;$('#dr1').onchange=dqRng;$('#dr2').onchange=dqRng;$('#drx').onclick=()=>{$('#dr1').value='';$('#dr2').value='';if(dper==='r')dper='m';rDet()};
$('#fn').onchange=()=>{if(mod!=='vx'||edId)return;const p=by('m').map(i=>D[i]).filter(x=>x.nm===$('#fn').value.trim()).sort((a,b)=>a.ym<b.ym?-1:1).pop();if(p){if($('#a').value==='')$('#a').value=p.a;if(!$('#fd').value)$('#fd').value=p.d}else if($('#fn').value.trim()==='청주페이'&&!$('#fd').value)$('#fd').value=31};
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
$('#sp').onchange=()=>{const v=$('#sp').value.trim(),m=askShop(v)?null:shopMap()[v];if(m&&!edId){setLt(m.type);$('#c').value=m.cat}};
$('#nton').onchange=()=>ntSave({on:$('#nton').checked});
$('#nthr').onchange=()=>ntSave({hr:+$('#nthr').value});
$('#ntdev').onclick=ntReg;
$('#nttest').onclick=ntTest;
$('#ntdiag').onclick=ntDiag;
$('#ntchrome').onclick=ntChrome;
/* storage: Firebase */
if(typeof firebase==='undefined'){$('#lmsg').textContent='Firebase를 불러오지 못했어요. 미리보기에서는 로그인이 안 돼요. GitHub 주소(https://...github.io/...)에서 열어 주세요.';throw new Error('firebase not loaded')}
firebase.initializeApp(FBCFG);
const auth=firebase.auth(),fdb=firebase.firestore();
try{fdb.enablePersistence({synchronizeTabs:true}).catch(()=>{})}catch(e){}
$('#ver').textContent='v'+APP_VERSION;
$('#outb').onclick=()=>auth.signOut();
$('#gbtn').onclick=()=>auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(e=>showLogin('로그인 실패: '+(e.code||e.message)));
function init(){setView('sch');
 auth.onAuthStateChanged(async u=>{
  if(!u){if(unsubData){unsubData();unsubData=null}col=null;D={};loaded=false;render();showLogin('');$('#st').textContent='로그인이 필요해요';return}
  $('#login').classList.add('hide');$('#st').textContent=u.email+' · 데이터 위치 확인 중…';$('#acct').textContent='로그인: '+u.email;
  try{await pickCol()}catch(e){col=null;showLogin('이 계정은 접근이 허용되지 않았어요 ('+u.email+') · '+(e.code||e.message));$('#st').textContent='접근 불가';return}
  $('#st').textContent=u.email+' · 동기화 중 ('+dataCol+')';
  col=ITEMS();if(unsubData)unsubData();
  unsubData=col.onSnapshot(s=>{D={};s.docs.forEach(d=>{D[d.id]=catFix(d.id,d.data())});loaded=true;render();if(!bkInit){bkInit=true;loadMeta();loadList();runMig();startInbox();ntRefresh()}},err=>{col=null;showLogin('이 계정은 접근이 허용되지 않았어요 ('+u.email+')');$('#st').textContent='접근 불가'})})}
initMoney();
// v10.58: 접속(로그인·데이터) 전에 최신 버전부터 확인 → 새 버전이면 업데이트 후 다시 열림
$('#st').textContent='최신 버전 확인 중…';
verGate(true).then(u=>{if(!u)init()});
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
// v10.58: 앱을 켜 둔 채로 오래 쓰는 기기도 30분마다 최신 버전 확인, 입력 중이라 미뤘으면 입력창이 닫힐 때 확인
setInterval(()=>{if(document.visibilityState==='visible')verGate(false)},30*60000);
new MutationObserver(()=>{if(vgPend&&!$('#sheet').classList.contains('open')){vgPend=false;vgAt=0;verGate(false)}}).observe($('#sheet'),{attributes:true,attributeFilter:['class']});
/* 알림 상자를 '닫기'로 지우면 '확인할 것 N건' 숫자도 바로 맞춤(v10.15) */
new MutationObserver(R=>{if(R.some(r=>[...r.removedNodes].some(n=>n.classList&&n.classList.contains('alert'))))alFold()}).observe($('#alerts'),{childList:true});
$('#dot').oninput=dotVis;
$('#v').onchange=()=>{if($('#tg .kmb.on')){const ov=D[vidOf($('#v').value)];$('#o').value=ov&&ov.km||''}};
$('#dpb').onclick=()=>{$('#dqpw').classList.toggle('hide');rDet()};// v10.99 기간은 버튼을 눌러야 펼침
$('#dnf').onclick=()=>{calnf=!calnf;try{localStorage.setItem('calnf',calnf?'1':'')}catch(e){}render()};// v10.98 세부내역 고정비 빼기
$('#fn').addEventListener('change',()=>{if($('#kww').classList.contains('hide'))return;const v=$('#fcat').value;fcatFill({...(edId&&D[edId]||{}),...(mod==='fx'?{kd:$('#fkd').value}:{}),cat:v})});// v10.98 이름을 바꾸면 '자동 (분류)' 추측도 다시
$('#cdf').onchange=cdAuto;$('#fn').addEventListener('change',()=>{if(mod!=='cd'||$('#cdf').value!=='-')return;const g=kGuess($('#fn').value);if(g){$('#cdf').value=g;cdAuto()}});// v11.16 카드 자동결제 ↔ 가계부 카드 연결
