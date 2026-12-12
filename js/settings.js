/* 설정 탭(백업·복원, 데이터 이전, 문자 자동 수신, .ics 내보내기) */
let dataCol='data',otherCol='',otherN=0,otherDocs=[],unsubData=null;
/* 데이터 컬렉션은 로그인할 때 자동으로 찾아요 (data 또는 items) */
const ITEMS=()=>fdb.collection('households').doc('main').collection(dataCol);
function showLogin(m){$('#login').classList.remove('hide');$('#lmsg').textContent=m||''}
let loaded=false,bkInit=false,bkSet={auto:true,hours:6,keep:30,last:0};
const META=()=>fdb.collection('households').doc('main').collection('meta').doc('backup');
const BKS=()=>fdb.collection('households').doc('main').collection('backups');
const snapData=()=>{const o={};Object.keys(D).forEach(k=>{if(k[0]!=='p')o[k]=D[k]});return o};
const fdt=t=>{const d=new Date(t);return d.getFullYear()+'.'+P(d.getMonth()+1)+'.'+P(d.getDate())+' '+P(d.getHours())+':'+P(d.getMinutes())};
function dlJson(str,name){const u=URL.createObjectURL(new Blob([str],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)}
async function bulk(sets,dels){const ops=[...sets.map(([k,v])=>b=>b.set(ITEMS().doc(k),v)),...dels.map(k=>b=>b.delete(ITEMS().doc(k)))];for(let i=0;i<ops.length;i+=400){const bt=fdb.batch();ops.slice(i,i+400).forEach(f=>f(bt));await bt.commit()}}
async function makeBackup(kind){const o=snapData(),n=Object.keys(o).length;if(!col||!loaded||!n){if(kind==='manual')toast('백업할 데이터가 아직 없어요.');return false}
 const str=JSON.stringify(o);if(str.length>900000){toast('백업 용량이 너무 커요. 오래된 데이터를 정리해 주세요.');return false}
 const t=Date.now();await BKS().doc('b'+t).set({t,kind,ver:APP_VERSION,n,data:str});try{await META().set({last:t},{merge:true})}catch(e){}
 const q=await BKS().orderBy('t','desc').get();for(const d of q.docs.slice(bkSet.keep||30))await d.ref.delete();return true}
async function autoCheck(){if(!col||!loaded||!bkSet.auto)return;const day=t=>t?ymd(new Date(t)):'';if(day(bkSet.last)===TD())return;
 try{const ok=await fdb.runTransaction(async tx=>{const r=await tx.get(META()),l=(r.exists&&r.data().last)||0;if(day(l)===TD())return false;tx.set(META(),{last:Date.now()},{merge:true});return true});if(ok)await makeBackup('auto')}catch(e){}}
function loadMeta(){META().onSnapshot(s=>{const m=s.exists?s.data():{};bkSet={auto:m.auto!==false,hours:m.hours||6,keep:m.keep||30,last:m.last||0};$('#bkauto').checked=bkSet.auto;$('#bkhrs').value=String(bkSet.hours);$('#bkkeep').value=String(bkSet.keep);
 $('#bkinfo').textContent=(bkSet.auto?'하루 1번 자동 백업 (자정 이후 처음 앱을 열 때) · ':'자동 백업 꺼짐 · ')+(bkSet.last?'마지막 백업 '+fdt(bkSet.last):'아직 백업 없음')+' · 사진은 백업 파일에서 제외돼요';autoCheck()},()=>{$('#bkinfo').textContent='백업 설정을 불러오지 못했어요. Firebase 규칙이 새 버전으로 게시되었는지 확인해 주세요.'})}
async function restoreSnap(btn,b){if(!btn.dataset.arm){btn.dataset.arm='1';btn.textContent='정말 복원?';btn.style.color='var(--warn)';setTimeout(()=>{delete btn.dataset.arm;btn.textContent='복원';btn.style.color=''},4000);return}
 delete btn.dataset.arm;btn.textContent='복원';btn.style.color='';
 try{await makeBackup('pre');const o=JSON.parse(b.data);await bulk(Object.keys(o).map(k=>[k,o[k]]),Object.keys(D).filter(k=>k[0]!=='p'&&!(k in o)));$('#setm').textContent='복원했어요. ('+fdt(b.t)+' 시점)'}catch(e){$('#setm').textContent='복원 실패: '+e.message}}
function loadList(){BKS().orderBy('t','desc').limit(15).onSnapshot(s=>{const L=$('#bklist');L.innerHTML='';if(s.empty)L.appendChild(mk('div','empty','아직 백업이 없어요.'));
 s.docs.forEach(d=>{const b=d.data(),r=mk('div','item'),w=mk('div','it'),sv=mk('button','','저장'),rs=mk('button','','복원');w.appendChild(mk('b','',fdt(b.t)));w.appendChild(mk('div','tag',(b.kind==='auto'?'자동':b.kind==='manual'?'수동':'복원·불러오기 전')+' · '+b.n+'건 · v'+(b.ver||'?')));
  sv.onclick=()=>dlJson(b.data,'home-backup-'+fdt(b.t).replace(/\D/g,'')+'.json');rs.onclick=()=>restoreSnap(rs,b);r.append(w,sv,rs);L.appendChild(r)})},()=>{})}
$('#bkauto').onchange=()=>META().set({auto:$('#bkauto').checked},{merge:true});
$('#bkkeep').onchange=()=>META().set({keep:+$('#bkkeep').value},{merge:true});
setInterval(autoCheck,10*60*1000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)autoCheck()});
$('#bknow').onclick=async()=>{$('#setm').textContent='백업 중…';const ok=await makeBackup('manual');$('#setm').textContent=ok?'지금 백업했어요.':'백업하지 못했어요.'};
$('#expb').onclick=()=>dlJson(JSON.stringify(D),'home-backup-'+TD()+'.json');
$('#impb').onclick=()=>$('#impf').click();
$('#impf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f||!col)return;
 try{const o=JSON.parse(await f.text()),ks=Object.keys(o);await makeBackup('pre');await bulk(ks.map(k=>[k,o[k]]),[]);$('#setm').textContent=ks.length+'건을 불러왔어요. (지금 데이터와 합쳐져요)';setTimeout(()=>makeBackup('manual'),2500)}catch(err){$('#setm').textContent='불러오기 실패: '+err.message}};
/* automatic data migration (schema versions) */
const SCHEMA=4;
const SCH=()=>fdb.collection('households').doc('main').collection('meta').doc('schema');
/* 데이터 구조가 바뀔 때마다 아래에 "이전 버전 → 새 버전" 변환 규칙을 추가해요. 규칙은 {sets:[[id,문서]...],dels:[id...]} 를 돌려줘요. */
const MIG={3:work=>({sets:[],dels:[]}),
 4:work=>{const sets=[];Object.keys(work).forEach(k=>{const d=work[k];if(k[0]!=='f'||d.g!=='ins'||d.ins)return;const t=(d.nm||'')+' '+(d.nt||''),ins={};
  const ks=[['실손',/실비|실손/],['암',/암/],['3대질병',/3대질병/],['운전자',/운전자/],['어린이',/어린이/],['배상책임',/배상책임/]].filter(([n,re])=>re.test(t)).map(x=>x[0]);if(ks.length)ins.k=ks.join('+');
  if(d.nm0)ins.r='갱신';else if(/20년납|10년납|무해지/.test(t))ins.r='비갱신';
  const pp=t.match(/(\d+)\s*년납/);if(pp)ins.pp=pp[1]+'년납';const cv=t.match(/(\d+)\s*세?\s*만기/);if(cv)ins.cv=cv[1]+'세 만기';
  if(Object.keys(ins).length)sets.push([k,{...d,ins}])});return{sets,dels:[]}}};
async function runMig(){if(!col||!loaded)return;
 try{const cur=await fdb.runTransaction(async tx=>{const r=await tx.get(SCH()),m=r.exists?r.data():{},v=m.v||2;if(v>=SCHEMA)return -1;if(m.lock&&Date.now()-m.lock<3e5)return -2;tx.set(SCH(),{v,lock:Date.now()},{merge:true});return v});
  if(cur===-1){$('#migi').textContent='데이터 구조: v'+SCHEMA+' (최신)';return}
  if(cur===-2){$('#migi').textContent='다른 기기에서 데이터 구조를 업데이트하는 중이에요.';return}
  $('#migi').textContent='데이터 구조를 업데이트하는 중…';
  await makeBackup('pre');
  const work=JSON.parse(JSON.stringify(snapData()));
  for(let v=cur+1;v<=SCHEMA;v++){const ch=MIG[v]?MIG[v](work):{sets:[],dels:[]};ch.sets.forEach(([k,x])=>{work[k]=x});ch.dels.forEach(k=>{delete work[k]});await bulk(ch.sets,ch.dels)}
  await SCH().set({v:SCHEMA,lock:null,at:Date.now()},{merge:true});
  $('#migi').textContent='데이터 구조를 v'+cur+' → v'+SCHEMA+'로 업데이트했어요.';toast('데이터 구조를 새 버전으로 업데이트했어요.')}
 catch(e){$('#migi').textContent='데이터 구조 업데이트 실패: '+e.message;try{await SCH().set({lock:null},{merge:true})}catch(_){}}}
/* automatic message receiving (phone -> relay -> Firestore inbox -> this app) */
const INB=()=>fdb.collection('households').doc('main').collection('inbox');
const INM=()=>fdb.collection('households').doc('main').collection('meta').doc('inbox');
const CHANNELS=[{id:'sms',name:'문자(SMS)',from:['1588-1688'],hint:'KB국민카드 · 발신번호 1588-1688'},{id:'kakao',name:'카카오톡 알림톡',from:[],hint:'샘플을 받은 뒤 켜 주세요 (아직 꺼짐)'},{id:'push',name:'카드 앱 푸시 알림',from:[],hint:'샘플을 받은 뒤 켜 주세요 (아직 꺼짐)'}];
let inbCfg={key:'',relay:'',on:{sms:true,kakao:false,push:false}};
const digits=t=>String(t||'').replace(/\D/g,'');
const isCardMsg=t=>/\d\s*원/.test(t||'')&&/승인|결제|사용|취소|Pay|페이/.test(t||'');
const relayUrl=(src,from)=>inbCfg.relay&&inbCfg.key?inbCfg.relay+(inbCfg.relay.includes('?')?'&':'?')+'key='+encodeURIComponent(inbCfg.key)+'&src='+src+'&from='+(from||''):'';
function rInbCfg(){if(document.activeElement!==$('#inurl'))$('#inurl').value=inbCfg.relay||'';
 $('#inkeyi').textContent=inbCfg.key?'수신 키가 있어요. 키를 새로 만들면 Apps Script RELAY_KEY와 MacroDroid 주소도 바꿔야 해요.':'먼저 "수신 키 만들기"를 눌러 주세요.';
 $('#inbst').textContent=inbCfg.key&&inbCfg.relay?'연결 준비됨':'설정 필요';
 const B=$('#inchan');B.innerHTML='';
 CHANNELS.forEach(c=>{const r=mk('div','chn'),h=mk('div','chh'),on=!!inbCfg.on[c.id],u=relayUrl(c.id,c.from[0]);
  const tg=mk('button','chs'+(on?' on':''),on?'켜짐':'꺼짐');tg.onclick=()=>INM().set({on:{...inbCfg.on,[c.id]:!on}},{merge:true}).then(()=>{if(!on)reprocess()}).catch(inkErr);
  h.append(mk('b','',c.name),tg);r.append(h,mk('div','tag',c.hint));
  // 긴 주소는 한 줄로 줄여 보여 주고(끝은 …), 전체 주소는 복사 버튼으로 (v10.5)
  const ub=mk('div','chu'+(u?'':' off')),cd=mk('code','',u?shortUrl(u):'중계 주소·수신 키를 먼저 넣어 주세요');if(u)cd.title=u;
  const cp=mk('button','','주소 복사');cp.disabled=!u;cp.onclick=()=>{navigator.clipboard.writeText(u).then(()=>toast('주소를 복사했어요.'))};
  ub.append(cd,cp);r.appendChild(ub);B.appendChild(r)})}
// 'https://script.google.com/macros/s/긴ID/exec?key=..&src=sms' → 'script.google.com/…/exec · sms'
function shortUrl(u){try{const x=new URL(u),seg=x.pathname.split('/').filter(Boolean);return x.host+(seg.length>1?'/…/':'/')+(seg.pop()||'')+' · '+(x.searchParams.get('src')||'')}catch(e){return u}}
function rRev(s){const B=$('#inbrev');B.innerHTML='';const L=s.docs.filter(d=>d.data().st);if(!L.length)B.appendChild(mk('div','empty','확인이 필요한 문자가 없어요.'));
 L.forEach(d=>{const m=d.data(),r=mk('div','item'),w=mk('div','it');w.appendChild(mk('b','',(m.text||'').replace(/\s+/g,' ').slice(0,60)));w.appendChild(mk('div','tag',(m.why||'')+' · '+(m.src||'')));
  const add=mk('button','','거래로 추가'),del=mk('button','','삭제');add.onclick=()=>{setView('led');lvw='d';openSheet('led');$('#ptd').open=true;$('#pt').value=m.text||'';$('#prs').click()};del.onclick=()=>d.ref.delete();r.append(w,add,del);B.appendChild(r)})}
async function handleInbox(d){const m=d.data();if(m.st)return;const hold=(why)=>d.ref.update({st:'review',why}).catch(()=>{});
 try{
  if(m.src==='test'){await d.ref.delete();clearTimeout(tW);$('#inkeyi').textContent='✅ 연결 테스트 성공 · '+new Date().toLocaleTimeString('ko-KR');toast('연결 테스트 성공! 휴대폰 → 앱까지 이어졌어요.');return}
  const ch=CHANNELS.find(c=>c.id===m.src);
  if(!ch||!inbCfg.on[ch.id])return hold('이 수신 채널이 꺼져 있어요');
  {const fr=[...ch.from,...(ch.id==='sms'?Object.values(bnumOf()):[])];if(ch.from.length&&!fr.some(f=>digits(f)&&digits(m.from).includes(digits(f))))return hold('허용된 발신번호가 아니에요')}
  {const bl=parseBill(m.text);if(bl&&!bl.co)bl.co=m.src==='sms'?'kb':m.src==='kakao'?'ss':'';if(bl){const o=applyBill(bl);if(o.why)return hold('결제예정 문자: '+o.why);await d.ref.delete();toast(billMsg(o,bl));return}}
  const r=isCardMsg(m.text)?parseCard(m.text):null;if(!r)return hold('카드 승인 문자로 읽지 못했어요');
  const date=r.date||TD(),shop=r.shop||'(사용처 미확인)';
  if(r.cancel){const hg=by('t').find(k=>{const x=D[k];return x.hb&&x.hb.t===r.amt&&(x.shop||'')===shop&&Math.abs(dd(x.hb.d,date))<=10});
   if(hg){const K=hbOf(hg);await fdb.runTransaction(async tx=>{K.forEach(k=>tx.delete(ITEMS().doc(k)));tx.delete(d.ref)});toast('할부 취소 문자를 반영해서 '+shop+' '+won(r.amt)+' 할부 '+K.length+'건을 지웠어요.');return}
   const hit=by('t').find(k=>{const x=D[k];return x.amt===r.amt&&(x.shop||'')===shop&&Math.abs(dd(x.date,date))<=10});
   if(hit){await fdb.runTransaction(async tx=>{tx.delete(ITEMS().doc(hit));tx.delete(d.ref)});toast('취소 문자를 반영해서 '+shop+' '+won(r.amt)+' 내역을 지웠어요.');return}
   return hold('취소 문자인데 짝이 되는 승인 내역을 찾지 못했어요')}
  const dup=by('t').some(k=>{const x=D[k];return x.amt===r.amt&&x.date===date&&(x.shop||'')===shop}),tid='t'+d.id,cat=guessCat(shop)||'미분류';
  {const hn=hbN(r.inst);if(hn>1){const P=hbSplit({type:'out',amt:r.amt,cat,date,memo:'',shop,auto:true,card:true,src:m.src,...(coKey(r.card)?{cn:coKey(r.card)}:{})},hn,tid),dupH=by('t').some(k=>{const x=D[k];return x.hb&&x.hb.t===r.amt&&x.hb.d===date&&(x.shop||'')===shop});
   await fdb.runTransaction(async tx=>{const ex=await tx.get(ITEMS().doc(P[0][0]));if(!dupH&&!ex.exists)P.forEach(([k,v])=>tx.set(ITEMS().doc(k),v));tx.delete(d.ref)});
   if(!dupH)toast('📩 '+shop+' '+won(r.amt)+' '+hn+'개월 할부 · 매달 '+hn+'건으로 나눠 입력 · '+(cat==='미분류'?'분류 확인 필요':cat));return}}
  await fdb.runTransaction(async tx=>{const ex=await tx.get(ITEMS().doc(tid));if(!dup&&!ex.exists)tx.set(ITEMS().doc(tid),{type:'out',amt:r.amt,cat,date,memo:'',shop,auto:true,card:true,src:m.src,...(coKey(r.card)?{cn:coKey(r.card)}:{})});tx.delete(d.ref)});
  if(!dup)toast('📩 '+shop+' '+won(r.amt)+' 자동 입력 · '+(cat==='미분류'?'분류 확인 필요':cat))}
 catch(e){hold('처리 오류: '+e.message)}}
const reprocess=()=>INB().get().then(s=>s.docs.forEach(d=>{if(d.data().st==='review')d.ref.update({st:firebase.firestore.FieldValue.delete()})}));
function startInbox(){
 INM().onSnapshot(s=>{const m=s.exists?s.data():{};inbCfg={key:m.key||'',relay:m.relay||'',on:{sms:true,kakao:false,push:false,...(m.on||{})}};rInbCfg();if(s.metadata.hasPendingWrites)$('#inkeyi').textContent='⏳ 서버에 저장하는 중이에요. 오래 걸리면 Firestore 규칙을 확인해 주세요.'},()=>{$('#inbst').textContent='규칙 게시 필요'});
 INB().onSnapshot(s=>{s.docChanges().forEach(c=>{if(c.type==='added'||(c.type==='modified'&&!c.doc.data().st))handleInbox(c.doc)});rRev(s)},()=>{$('#inbst').textContent='규칙 게시 필요'})}
$('#insv').onclick=()=>{const u=$('#inurl').value.trim();if(u&&!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u)){toast('Apps Script 웹 앱 주소(…/exec) 형식이 아니에요.');return}INM().set({relay:u},{merge:true}).then(()=>toast('저장했어요.')).catch(inkErr)};
// 키를 바꾸면 Apps Script RELAY_KEY·MacroDroid 주소도 같이 바꿔야 함 → 바꾸기 전에 경고 (v10.7)
const KEY_WARN='수신 키를 새로 만들까요?\n\n새 키는 아래 두 곳에도 똑같이 넣어야 해요.\n① Apps Script 문자 중계 → 스크립트 속성 RELAY_KEY\n② MacroDroid 두 매크로의 주소 ("주소 복사"로 새 주소 복사)\n\n하나라도 다르면 카드 문자가 들어오지 않아요.';
$('#inkey').onclick=()=>{const had=!!inbCfg.key;if(had&&!confirm(KEY_WARN))return;
 const a=new Uint8Array(18);crypto.getRandomValues(a);const k=btoa(String.fromCharCode(...a)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'');INM().set({key:k},{merge:true}).then(()=>{toast(had?'새 수신 키를 만들었어요. RELAY_KEY와 MacroDroid 주소도 바꿔 주세요.':'수신 키를 만들었어요.')}).catch(inkErr)};
let tW=0;
$('#intest').onclick=async()=>{const u=relayUrl('test','test'),st=$('#inkeyi');
 if(!u){st.textContent='❗ 중계 주소를 입력하고 "저장"을 누른 뒤, 수신 키가 있는지 확인해 주세요. (위쪽 상태가 "연결 준비됨"이 되어야 해요)';toast('중계 주소와 수신 키를 먼저 저장해 주세요.');return}
 st.textContent='⏳ 테스트를 보내는 중이에요… (최대 15초)';
 try{await fetch(u,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain'},body:'연결 테스트'})}catch(e){st.textContent='❗ 보내지 못했어요: '+e.message+' · 인터넷 연결과 중계 주소를 확인해 주세요.';return}
 clearTimeout(tW);tW=setTimeout(()=>{st.textContent='❌ 테스트가 앱까지 오지 않았어요. ① 중계 주소를 브라우저에서 열어 "relay ready"가 나오는지 ② Firestore 규칙(최신 firestore-rules.txt)이 게시됐는지 ③ Apps Script 속성 RELAY_KEY가 있다면 이 앱의 수신 키와 같은지 확인해 주세요.'},15000)};
/* calendar export (.ics) so the phone calendar app can alert */
function dlFile(str,name,mime){const u=URL.createObjectURL(new Blob([str],{type:mime})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)}
const icsEsc=t=>String(t||'').replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
const icsD=d=>d.replace(/-/g,'');
function buildIcs(onlyKey){const now=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,''),L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//home-app//KO','CALSCALE:GREGORIAN','X-WR-CALNAME:우리집 관리'];let n=0;
 by('e').forEach(id=>{const e=D[id];if(onlyKey&&!e.key)return;n++;
  const last=e.type==='range'?(e.end||e.start):e.start,nd=prs(last);nd.setDate(nd.getDate()+1);
  L.push('BEGIN:VEVENT','UID:'+id+'@home-app','DTSTAMP:'+now,'SUMMARY:'+icsEsc((e.key?'★ ':'')+e.title),'DTSTART;VALUE=DATE:'+icsD(e.start),'DTEND;VALUE=DATE:'+icsD(ymd(nd)));
  if(e.type==='repeat'){const fr={day:'DAILY',week:'WEEKLY',month:'MONTHLY',year:'YEARLY'}[e.unit];L.push('RRULE:FREQ='+fr+';INTERVAL='+(e.n||1))}
  const memo=[e.cat,e.memo].filter(Boolean).join(' · ');if(memo)L.push('DESCRIPTION:'+icsEsc(memo));
  if(e.key)L.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+icsEsc(e.title),'TRIGGER:-PT15H','END:VALARM');
  L.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+icsEsc(e.title),'TRIGGER:PT9H','END:VALARM','END:VEVENT')});
 L.push('END:VCALENDAR');return{text:L.join('\r\n')+'\r\n',n}}
$('#icsb').onclick=()=>{const r=buildIcs($('#icsk').checked);if(!r.n){toast('내보낼 일정이 없어요. (주요 일정 체크를 풀어 보세요)');return}dlFile(r.text,'home-schedule-'+TD()+'.ics','text/calendar');toast(r.n+'개 일정을 파일로 만들었어요.')};
const inkErr=e=>{$('#inkeyi').textContent='❌ 저장하지 못했어요 ('+(e.code||e.message)+'). Firestore 규칙(최신 firestore-rules.txt)이 게시됐는지 확인해 주세요.';toast('저장 실패: '+(e.code||e.message))};
async function pickCol(){const root=fdb.collection('households').doc('main');let nd=0,ni=0,err=null;
 try{nd=(await root.collection('data').limit(1).get()).size}catch(e){err=e}
 try{ni=(await root.collection('items').limit(1).get()).size}catch(e){err=err||e}
 if(err&&!nd&&!ni)throw err;
 otherCol='';otherN=0;
 if(nd){dataCol='data';if(ni){otherCol='items';otherDocs=(await root.collection('items').get()).docs.map(d=>[d.id,d.data()]);otherN=otherDocs.length}}
 else if(ni){dataCol='items'}
 else dataCol='data'}
function rOldAl(){if(!otherCol||!loaded)return;const miss=otherDocs.filter(([id])=>!(id in D));if(!miss.length)return;
 const key=miss.map(x=>x[0]).sort().join(',');let no='';try{no=localStorage.getItem('oldNo')||''}catch(e){}if(no===key)return;
 const lab=d=>d.title||d.nm||d.shop||d.veh||d.cat||'항목',w=mk('div','alert'),r=mk('div','arow'),b=mk('button','','합치기'),x=mk('button','','숨기기');
 w.appendChild(mk('b','','📦 예전 위치(items)에만 있는 항목 '+miss.length+'건'));
 r.appendChild(mk('span','',miss.slice(0,4).map(([i,d])=>lab(d)).join(', ')+(miss.length>4?' 외 '+(miss.length-4)+'건':'')+' · 합치면 지금 데이터에 추가돼요. 원본은 지우지 않아요.'));
 b.onclick=async()=>{b.disabled=true;try{await makeBackup('pre');await bulk(miss,[]);toast(miss.length+'건을 합쳤어요.');w.remove()}catch(e){toast('합치기 실패: '+(e.code||e.message));b.disabled=false}};
 x.onclick=()=>{try{localStorage.setItem('oldNo',key)}catch(e){}w.remove()};
 r.append(b,x);w.appendChild(r);$('#alerts').appendChild(w)}
$('#dbck').onclick=async()=>{const R=$('#dbres');R.innerHTML='점검 중…';const root=fdb.collection('households').doc('main'),L=[];
 for(const c of ['data','items','backups','inbox']){try{const q=await root.collection(c).limit(500).get({source:'server'});L.push(c+': '+q.size+'건'+(q.size?' · 항목 예: '+q.docs.slice(0,3).map(d=>d.id).join(', '):''))}catch(e){L.push(c+': 읽기 실패 ('+(e.code||e.message)+')')}}
 for(const d of ['backup','schema','inbox']){try{const q=await root.collection('meta').doc(d).get({source:'server'}),m=q.exists?q.data():{};
  L.push('meta/'+d+': '+(q.exists?'서버에 있음':'서버에 없음')+(d==='inbox'?' · 수신 키 '+(m.key?'저장됨':'없음')+' · 중계 주소 '+(m.relay?'저장됨':'없음'):''))}catch(e){L.push('meta/'+d+': 읽기 실패 ('+(e.code||e.message)+')')}}
 L.push('앱이 지금 쓰는 데이터 위치: households/main/'+dataCol+' ('+Object.keys(D).length+'건 불러옴)');
 L.push('→ 수신 키가 "없음"이면 Firestore 규칙(firestore-rules.txt)을 게시한 뒤 "수신 키 만들기"를 다시 누르세요.');
 R.innerHTML='';L.forEach(x=>R.appendChild(mk('div','',x)))};

/* 매번 분류를 확인할 사용처 (v10.0) — 바꿀 때만 저장 */
function askSave(a){persist('zCfg',{...(D['zCfg']||{}),ask:a})}
function rAsk(){const L=$('#askl');if(!L)return;L.innerHTML='';const a=askList();
 if(!a.length)L.appendChild(mk('span','tag','없음 — 모든 사용처의 분류를 기억해요.'));
 a.forEach(w=>{const b=mk('button','',w+' ✕');b.title='목록에서 빼기';b.onclick=()=>{askSave(askList().filter(x=>x!==w));toast(w+' → 이제 고른 분류를 기억해요.')};L.appendChild(b)});
 const ad=$('#aska');if(ad)ad.onclick=()=>{const v=$('#askn').value.trim();if(!v){$('#askn').focus();return}const cur=askList();if(cur.some(x=>x.toUpperCase()===v.toUpperCase())){toast('이미 있어요.');return}askSave([...cur,v]);$('#askn').value='';toast(v+' → 매번 분류를 확인해요.')};
 const rs=$('#askr');if(rs)rs.onclick=()=>{askSave(ASK_DEF.slice());toast('기본 목록으로 돌렸어요.')}}

// 설정 타일 메뉴 (v10.4): 타일을 누르면 해당 메뉴만 펼침, 다시 누르면 접힘
$$('#stg [data-p]').forEach(b=>b.onclick=()=>{const k=b.dataset.p,open=!b.classList.contains('on');
 $$('#stg [data-p]').forEach(x=>x.classList.toggle('on',open&&x===b));$$('#set .stp').forEach(p=>p.classList.toggle('hide',!(open&&p.id===k)));
 if(open){const p=$('#'+k);setTimeout(()=>p.scrollIntoView({block:'nearest',behavior:'smooth'}),30)}});
/* v10.22 보험 가입현황 모두 지우기 (1회용) — 보험(g.cat==='보험')과 그 가계부 고정비·갱신 일정만. 대출·적금(f.ls, 자산·대출과 같은 이름) 고정비는 지우지 않고 연결만 풀어요. */
function insClrPlan(){const G=by('g').filter(i=>D[i].cat==='보험'),gs=new Set(G),del=new Set(),keep=new Set();
 const lnF=i=>{const f=D[i];return !!(f.ls||lnMatch(f.nm))};
 G.forEach(i=>{const x=D[i].fx;if(x&&D[x])(lnF(x)?keep:del).add(x)});
 by('f').forEach(i=>{const f=D[i];if(f.gs&&gs.has(f.gs)&&!del.has(i)&&!keep.has(i))(lnF(i)?keep:del).add(i)});
 /* 연결 안 된 보험 고정비도 남기면 앱이 가입현황에 보험을 다시 자동으로 만들어서 같이 지워요(autoInsLink와 같은 조건) */
 by('f').forEach(i=>{const f=D[i];if(del.has(i)||keep.has(i)||f.g!=='ins'||f.nl||lnF(i))return;if(f.gs&&D[f.gs])return;if(f.ins||INS_RX.test(f.nm||''))del.add(i)});
 return {G,del:[...del],keep:[...keep]}}
function insClrRun(){const P=insClrPlan(),gs=new Set(P.G);
 P.keep.forEach(i=>{const o={...D[i]};delete o.gs;delete o.ins;o.nl=true;persist(i,o)});
 P.del.forEach(i=>persist(i,null));
 P.G.forEach(i=>{const g=D[i];if(!g)return;if(g.rv&&D[g.rv])persist(g.rv,null);if(g.ev&&D[g.ev]){if(g.evFrom){const e={...D[g.ev]};delete e.sub;persist(g.ev,e)}else persist(g.ev,null)}});
 by('e').forEach(i=>{if(D[i].sub&&gs.has(D[i].sub)){const e={...D[i]};delete e.sub;persist(i,e)}});
 P.G.forEach(i=>{if(D[i])persist(i,null)});return P}
$('#insclr').onclick=async()=>{const b=$('#insclr'),r=$('#insres');if(!loaded){r.textContent='데이터를 불러온 뒤에 눌러 주세요.';return}
 const P=insClrPlan(),nm=a=>a.map(i=>D[i].nm||'(이름 없음)').join(', ');
 if(!P.G.length&&!P.del.length){r.textContent='지울 보험이 없어요.';b.textContent='지울 목록 보기';delete b.dataset.arm;return}
 if(!b.dataset.arm){r.innerHTML='';r.append(mk('div','','가입현황 보험 '+P.G.length+'건: '+(nm(P.G)||'없음')),mk('div','','가계부 고정비 '+P.del.length+'건(모든 달): '+(nm(P.del)||'없음')));if(P.keep.length)r.append(mk('div','','그대로 두는 대출·적금 고정비 '+P.keep.length+'건(연결만 풀어요): '+nm(P.keep)));
  b.dataset.arm='1';b.textContent='위 목록 모두 지우기';b.style.color='var(--warn)';b.style.borderColor='var(--warn)';return}
 if(!confirm('보험 '+P.G.length+'건과 가계부 고정비 '+P.del.length+'건을 지울까요?\n지우기 직전에 자동 백업해요(백업 목록에서 복원 가능).'))return;
 delete b.dataset.arm;b.textContent='지울 목록 보기';b.style.color='';b.style.borderColor='';r.textContent='백업 중…';
 let ok=false;try{ok=await makeBackup('pre')}catch(e){}
 if(!ok){r.textContent='백업이 안 돼서 지우지 않았어요. 인터넷 연결을 확인하고 다시 눌러 주세요.';return}
 const R=insClrRun();r.textContent='보험 '+R.G.length+'건, 가계부 고정비 '+R.del.length+'건을 지웠어요. 되돌리려면 위 백업 목록에서 방금 생긴 \'복원·불러오기 전\' 백업을 복원하세요.';toast('보험 가입현황을 모두 지웠어요.')};
