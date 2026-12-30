/* 설정 탭(백업·복원, 데이터 이전, 문자 자동 수신, .ics 내보내기) */
/* 자료 위치는 늘 data. 예전 위치 items는 v10.27부터 안 불러오고 지우지도 않음 */
const dataCol='data';let unsubData=null;
const ITEMS=()=>fdb.collection('households').doc('main').collection(dataCol);
function showLogin(m){$('#login').classList.remove('hide');$('#lmsg').textContent=m||''}
const offs=[];/* 로그아웃 때 끌 것들 */
let loaded=false,bkInit=false,bkSet={auto:true,keep:30,last:0,trim:0};
const META=()=>fdb.collection('households').doc('main').collection('meta').doc('backup');
const BKS=()=>fdb.collection('households').doc('main').collection('backups');
const snapData=()=>{const o={};Object.keys(D).forEach(k=>{if(k[0]!=='p')o[k]=D[k]});return o};
const fdt=t=>{const d=new Date(t);return d.getFullYear()+'.'+P(d.getMonth()+1)+'.'+P(d.getDate())+' '+P(d.getHours())+':'+P(d.getMinutes())};
function dlFile(str,name,mime='application/json'){const u=URL.createObjectURL(new Blob([str],{type:mime})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)}
async function bulk(sets,dels){const ops=[...sets.map(([k,v])=>b=>b.set(ITEMS().doc(k),v)),...dels.map(k=>b=>b.delete(ITEMS().doc(k)))];for(let i=0;i<ops.length;i+=400){const bt=fdb.batch();ops.slice(i,i+400).forEach(f=>f(bt));await bt.commit()}}
/* 백업 저장(v11.45): Firestore 문서 1개는 1MiB(한글 1글자=3바이트)까지라, 크면 조각 문서로 나눠 저장.
   작을 때: 예전처럼 문서 1개(data). 클 때: 머리 문서 {t,kind,ver,n,np:조각 수,pb:조각 id 앞부분,len:전체 글자 수} + 조각 문서 {s} (id = pb_0, pb_1 …).
   조각에는 t를 넣지 말 것 — orderBy('t') 목록·개수 정리에서 저절로 빠지는 이유. 규칙에 막히지 않게 같은 backups 컬렉션을 씀.
   머리 문서와 '마지막 백업' 날짜는 맨 마지막 묶음에 함께 저장 → 다 저장됐을 때만 목록·날짜에 나타남 */
const BKMAX=900000,BKPC=300000,BKGRP=8;// 문서 1개 최대 바이트 · 조각 글자 수(최대 90만 바이트) · 한 번에 보내는 조각 수(요청 한도 10MB)
let bkHeads={},bkBusy=false,bkErr=(()=>{try{return JSON.parse(localStorage.getItem('bkerr'))}catch(e){return null}})();
function bkCut(str){const L=[];for(let i=0;i<str.length;){let e=Math.min(str.length,i+BKPC);const c=str.charCodeAt(e-1);if(e<str.length&&c>=0xD800&&c<0xDC00)e--;L.push(str.slice(i,e));i=e}return L}
const bkPids=b=>b&&b.np?Array.from({length:b.np},(_,i)=>b.pb+'_'+i):[];
async function bkWrite(id,kind,o,meta){const t=Date.now(),str=JSON.stringify(o),h={t,kind,ver:APP_VERSION,n:Object.keys(o).length};let old=[];
 let P=[];if(new Blob([str]).size<=BKMAX)h.data=str;else{P=bkCut(str);h.np=P.length;h.pb='p'+t+'_'+Math.random().toString(36).slice(2,6);h.len=str.length;if(id){/* 같은 날 '삭제 전 백업'을 덮어쓸 때 옛 조각도 지우게 */if(!bkHeads[id])try{const q=await BKS().doc(id).get();if(q.exists)bkHeads[id]=q.data()}catch(e){}old=bkPids(bkHeads[id])}}
 let bt=fdb.batch();for(let i=0;i<P.length;i++){if(i&&i%BKGRP===0){await bt.commit();bt=fdb.batch()}bt.set(BKS().doc(h.pb+'_'+i),{s:P[i]})}
 bt.set(BKS().doc(id||'b'+t),h);old.forEach(k=>bt.delete(BKS().doc(k)));if(meta)bt.set(META(),{last:t},{merge:true});await bt.commit();if(id)bkHeads[id]={np:h.np,pb:h.pb}}
/* 저장된 백업의 전체 글자(조각이면 모아서 합침). 하나라도 없거나 길이가 다르면 오류 → 잘린 자료로 복원하지 않음 */
async function bkData(b){if(!b.np)return b.data;const Q=await Promise.all(bkPids(b).map(k=>BKS().doc(k).get()));const s=Q.map(q=>q.exists?q.data().s:'').join('');if(Q.some(q=>!q.exists)||s.length!==b.len)throw new Error('이 백업은 일부가 빠져 있어요. 다른 날짜의 백업을 골라 주세요.');return s}
/* 보관 개수를 넘은 백업 지우기(조각도 함께). 남은 백업보다 오래된 주인 없는 조각도 정리. 실패해도 백업 자체는 된 것.
   11.91 보관 중인 백업을 모두 읽어야 해서(자료가 크면 수 MB) 일주일에 한 번만 — 그동안은 보관 개수보다 며칠치 더 남을 수 있음 */
async function bkTrim(){if(Date.now()-bkSet.trim<6.5*864e5)return;try{const q=await BKS().orderBy('t','desc').get(),keep=q.docs.slice(0,bkSet.keep||30);
  for(const d of q.docs.slice(bkSet.keep||30)){const bt=fdb.batch();bkPids(d.data()).forEach(k=>bt.delete(BKS().doc(k)));bt.delete(d.ref);await bt.commit()}
  await META().set({trim:Date.now()},{merge:true});await trPurge();if(!keep.length)return;const id=firebase.firestore.FieldPath.documentId(),end='p'+keep[keep.length-1].data().t,z=await BKS().where(id,'>=','p').where(id,'<',end).limit(100).get();for(const d of z.docs)if(d.id[0]==='p'&&d.id<end)await d.ref.delete()}catch(e){}}
function bkFail(e){bkErr=e?{at:Date.now(),m:String(e.code||e.message||e)}:null;try{e?localStorage.setItem('bkerr',JSON.stringify(bkErr)):localStorage.removeItem('bkerr')}catch(_){}render()}
/* 자료가 없으면 false, 저장 실패면 오류를 던짐(알림은 여기서 띄움) */
async function makeBackup(kind){const o=snapData();if(!col||!loaded||!Object.keys(o).length){if(kind==='manual')toast('백업할 데이터가 아직 없어요.');return false}
 let tm;const w=bkWrite('',kind,o,true).then(()=>{if(bkErr)bkFail(null)});
 try{await Promise.race([w,new Promise((_,no)=>{tm=setTimeout(()=>no(new Error('인터넷 연결을 확인해 주세요')),90000)})])}catch(e){w.catch(()=>{});bkFail(e);throw e}finally{clearTimeout(tm)}
 await bkTrim();return true}
/* 삭제 직전 자동 백업(v10.36): 입력창 '삭제'를 두 번 눌러 실제로 지울 때, 지우기 전 데이터를 백업. 하루 1개(같은 날은 최근 것으로 덮어쓰기) */
let bkDelDay='';
function delBackup(){const o=snapData();if(!col||!loaded||!Object.keys(o).length)return;const day=TD();
 bkWrite('bdel'+day.replace(/-/g,''),'del',o).then(()=>{if(bkDelDay===day)return;bkDelDay=day;return bkTrim()}).catch(bkFail)}
/* meta/backup: last=마지막으로 '성공한' 백업, try=지금 백업 중인 기기가 시작한 시각(9분 동안 다른 기기는 기다림. 실패하면 그 뒤 다시 시도) */
async function autoCheck(){if(bkBusy||!col||!loaded||!bkSet.auto)return;const day=t=>t?ymd(new Date(t)):'';if(day(bkSet.last)===TD())return;bkBusy=true;
 try{let ok;try{ok=await fdb.runTransaction(async tx=>{const r=await tx.get(META()),m=(r.exists&&r.data())||{};if(day(m.last)===TD()||Math.abs(Date.now()-(m.try||0))<9*60000)return false;tx.set(META(),{try:Date.now()},{merge:true});return true})}catch(e){if(e.code!=='unavailable'&&navigator.onLine)bkFail(e);return}
  if(ok)await makeBackup('auto')}catch(e){}finally{bkBusy=false}}
/* 위쪽 '확인할 것': 백업 실패. 그 뒤에 성공한 백업이 있으면(다른 기기 포함) 안 보임 */
function rBkAl(){if(!loaded||!bkErr||bkSet.last>bkErr.at)return;const w=mk('div','alert'),r=mk('div','arow'),s=mk('span','','마지막 백업 '+(bkSet.last?fdt(bkSet.last):'없음')),b=mk('button','','다시 백업');w.appendChild(mk('b','','⚠ 백업이 저장되지 않았어요'));s.appendChild(mk('small','',fdt(bkErr.at)+' 실패 ('+bkErr.m+')'));
 b.onclick=async()=>{b.disabled=true;b.textContent='백업 중…';try{if(await makeBackup('manual'))toast('백업했어요.')}catch(e){toast('이번에도 저장하지 못했어요.')}};r.append(s,b);w.appendChild(r);$('#alerts').appendChild(w)}
function loadMeta(){offs.push(META().onSnapshot(s=>{const m=s.exists?s.data():{};bkSet={auto:m.auto!==false,keep:m.keep||30,last:m.last||0,trim:m.trim||0};$('#bkauto').checked=bkSet.auto;$('#bkkeep').value=String(bkSet.keep);
 $('#bkinfo').textContent=(bkSet.auto?'하루 1번 자동 백업 (자정 이후 처음 앱을 열 때) · ':'자동 백업 꺼짐 · ')+(bkSet.last?'마지막 백업 '+fdt(bkSet.last):'아직 백업 없음')+' · 차 사진은 자동 백업에서 빠져요';if(bkErr)render();autoCheck()},()=>{$('#bkinfo').textContent='백업 설정을 불러오지 못했어요. Firebase 규칙이 새 버전으로 게시되었는지 확인해 주세요.'}))}
/* 11.89 알림 받을 기기·시각(zNtf)과 버전(zVer)은 옛 백업으로 되돌리면 알림이 끊기므로 지금 것을 그대로 둠(지금 없으면 백업 것) */
const bkSkip=k=>(k==='zNtf'||k==='zVer')&&!!D[k];
async function restoreSnap(btn,b){if(!btn.dataset.arm){btn.dataset.arm='1';btn.textContent='정말 복원?';btn.style.color='var(--warn)';setTimeout(()=>{delete btn.dataset.arm;btn.textContent='복원';btn.style.color=''},4000);return}
 delete btn.dataset.arm;btn.textContent='복원';btn.style.color='';
 try{$('#setm').textContent='복원 중…';const o=JSON.parse(await bkData(b));await makeBackup('pre');await bulk(Object.keys(o).filter(k=>!bkSkip(k)).map(k=>[k,o[k]]),Object.keys(D).filter(k=>k[0]!=='p'&&!bkSkip(k)&&!(k in o)));$('#setm').textContent='복원했어요. ('+fdt(b.t)+' 시점)'}catch(e){$('#setm').textContent='복원 실패: '+e.message}}
/* 11.91 백업 목록은 설정에서 펼칠 때만 받음(앱을 열 때마다 백업 15개를 통째로 받아서 자료가 늘수록 느려지고 데이터가 들었음) */
let bkLst=false;
function bkShow(){const L=$('#bklist');if(!bkInit||!col){bkLst=false;bkHeads={};L.replaceChildren(mk('div','empty','서버와 연결되면 백업 목록이 보여요.'));return}if(bkLst||!L.closest('details').open)return;bkLst=true;L.replaceChildren(mk('div','empty','백업 목록을 받는 중…'));loadList()}
$('#bklist').closest('details').addEventListener('toggle',bkShow);
function loadList(){offs.push(BKS().orderBy('t','desc').limit(15).onSnapshot(s=>{const L=$('#bklist');L.innerHTML='';if(s.empty)L.appendChild(mk('div','empty',s.metadata&&s.metadata.fromCache?'인터넷에 연결되면 백업 목록이 보여요.':'아직 백업이 없어요.'));
 bkHeads={};s.docs.forEach(d=>{const b=bkHeads[d.id]=d.data(),r=mk('div','item'),w=mk('div','it'),sv=mk('button','','저장'),rs=mk('button','','복원');w.appendChild(mk('b','',fdt(b.t)));w.appendChild(mk('div','tag',(b.kind==='auto'?'자동':b.kind==='manual'?'수동':b.kind==='del'?'삭제 전':'복원·불러오기 전')+' · '+b.n+'건 · v'+(b.ver||'?')));
  sv.onclick=async()=>{try{dlFile(await bkData(b),'home-backup-'+fdt(b.t).replace(/\D/g,'')+'.json')}catch(e){$('#setm').textContent='저장 실패: '+e.message}};rs.onclick=()=>restoreSnap(rs,b);r.append(w,sv,rs);L.appendChild(r)})},()=>{$('#bklist').replaceChildren(mk('div','empty','백업 목록을 불러오지 못했어요.'))}))}
$('#bkauto').onchange=()=>META().set({auto:$('#bkauto').checked},{merge:true});
$('#bkkeep').onchange=()=>META().set({keep:+$('#bkkeep').value,trim:0},{merge:true});
setInterval(autoCheck,10*60*1000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)autoCheck()});
$('#bknow').onclick=async()=>{$('#setm').textContent='백업 중…';let ok=false;try{ok=await makeBackup('manual')}catch(e){}$('#setm').textContent=ok?'지금 백업했어요.':'백업하지 못했어요.'};
$('#expb').onclick=()=>dlFile(JSON.stringify(D),'home-backup-'+TD()+'.json');
$('#impb').onclick=()=>$('#impf').click();
/* 11.76 이 앱의 백업 파일이 맞는지 먼저 확인(엉뚱한 파일을 넣으면 이상한 자료가 섞임). err=불러오지 않음, bad=몇 건만 이상하면 그것만 빼고 불러옴 */
function bkCheck(o){const no={err:'우리집 관리 백업 파일이 아니에요.',bad:[]};if(!o||typeof o!=='object'||Array.isArray(o))return no;
 const need={e:x=>x.title!=null,t:x=>x.amt!=null,f:x=>x.nm!=null&&Array.isArray(x.h),m:x=>x.ym,g:x=>x.nm!=null,k:x=>x.nm!=null,l:x=>x.nm!=null},ks=Object.keys(o),
  bad=ks.filter(k=>{const v=o[k];return !v||typeof v!=='object'||Array.isArray(v)||!/^[etfmcgklzvp][\w-]*$/i.test(k)||!!(need[k[0]]&&!need[k[0]](v))});
 return bad.length*2>=ks.length?no:{err:'',bad}}
$('#impf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f||!col)return;
 try{const o=JSON.parse(await f.text()),c=bkCheck(o);if(c.err){$('#setm').textContent='불러오지 않았어요: '+c.err;return}const ks=Object.keys(o).filter(k=>!c.bad.includes(k)&&!bkSkip(k));$('#setm').textContent='불러오는 중…';await makeBackup('pre');await bulk(ks.map(k=>[k,o[k]]),[]);$('#setm').textContent=ks.length+'건을 불러왔어요. (지금 데이터와 합쳐져요)'+(c.bad.length?' 모양이 이상한 '+c.bad.length+'건은 뺐어요.':'');setTimeout(()=>makeBackup('manual').catch(()=>{}),2500)}catch(err){$('#setm').textContent='불러오기 실패: '+err.message}};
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
const CHANNELS=[{id:'sms',name:'문자(SMS)',from:['1588-1688'],hint:'카드사 문자 (폰마다 읽을 카드는 휴대폰 앱에서 골라요)'},{id:'kakao',name:'카카오톡 알림톡',from:[],hint:'카드사 카톡 알림톡 (모든 카드사)'},{id:'push',name:'카드 앱 푸시 알림',from:[],hint:'카드사·은행 앱 알림 (모든 카드사 · 휴대폰 앱에서도 켜야 해요)'},{id:'bank',name:'KB스타뱅킹 입금 알림',from:[],hint:'정한 보낸 사람의 입금만 수입으로 넣어요 (아래 "은행 입금 → 수입")'}];
let inbCfg={key:'',relay:'',on:{sms:true,kakao:false,push:false,bank:true}},inbLd=false;
/* 11.91 중계 설정을 서버에서 받기 전(인터넷 끊김)엔 빈칸이라 저장하면 주소가 지워지고, 키도 묻지 않고 새로 만들어졌음 → 받은 뒤에만 */
const inbOk=()=>{if(bkInit&&inbLd)return true;toast('아직 서버와 연결되지 않았어요. 연결된 뒤에 눌러 주세요.');return false};
const digits=t=>String(t||'').replace(/\D/g,'');
const isCardMsg=t=>/\d\s*원/.test(t||'')&&/승인|결제|사용|취소|자동납부|Pay|페이/.test(t||'');
/* 11.1 광고·안내 문자 거르기(모든 카드사를 받게 되면서): ① (광고)·수신거부·080 번호가 있으면 광고 → 버림
   ② 이벤트·캐시백·혜택·카드론 같은 말이 있고 승인·취소·결제 시각이 없으면 '안내 문자 같음' → 넣지 않고 '확인이 필요한 문자'로 */
const adHard=t=>/\(\s*광고\s*\)|\[\s*광고\s*\]|^\s*광고|수신\s*거부|무료\s*거부|080[\s\-]?\d{3,4}[\s\-]?\d{4}/m.test(unInv(t));
const adSoft=t=>{const s=unInv(t);return /이벤트|캐시백|혜택|경품|응모|프로모션|추첨|카드론|현금\s*서비스|리볼빙|장기\s*카드\s*대출|금리|한도\s*(상향|증액|안내)|신규\s*발급|발급\s*신청|포인트\s*적립\s*안내|청구\s*할인\s*안내|최대\s*[\d,]+\s*(만\s*)?원/.test(s)&&!/승인|취소/.test(s)&&!/\d{1,2}:\d{2}/.test(s)&&!(LOCALPAY.test(s)&&/\[\s*결제\s*\]|결제가?\s*(완료|금액|되었)/.test(s))};
const NPMSG='돈이 나가지 않은 알림(인증번호·충전·적립 안내)이라 넣지 않았어요.',WDRNO='출금이 안 된 알림 같아요(잔액 부족 등) · 통장을 확인해 주세요';
/* 11.68 돈이 나가지 않은 알림은 지출·결제예정·결제 확인으로 넣지 않음. 'x' = 버림(인증번호·청주페이 충전·적립), 그 밖의 글 = 보류 이유('광고·안내…'는 설정에서만, 미납은 위쪽 알림에도 보임).
   승인 거절 문자는 실제 글을 아직 못 봐서 지우지 않고 보류 — 결제를 거절로 잘못 읽어도 사라지지 않게. '화로불가'·'참숯불가마'·'북실패션'·'신차단지' 같은 가게 이름에 걸리지 않게 '결제·승인' 바로 뒤에 붙은 말만 봄 */
const NPW='(?=하|했|되|됐|된|됨|입|처|안내|사유|로\\s|능|합|해|$|[^가-힣])',NP_NO=new RegExp('거절'+NPW+'|비밀번호\\s*오류|(?:승인|결제|출금|이체|충전)(?:\\s|이|가|에|을|를|은|는|처리|요청|시도|승인|결제|진행|정상적으로|완료)*(?:(?:실패|불가|차단)'+NPW+'|되지\\s*않(?!는))');
const NP_LACK=/한도\s*초과|잔액\s*부족/,NP_OK=/자동\s*충전|충전\s*(?:후|하여|해서)|(?:결제|승인)\s*(?:이|가)?\s*(?:완료|되었|됐)/;// 청주페이 '잔액부족으로 자동충전 후 결제 완료'는 결제
const wdrNo=t=>isWdr(t)&&(/(?:잔액|잔고|예금)\s*부족|불능|미처리/.test(t)||NP_NO.test(t));// 통장 자동이체가 안 된 알림
function noPay(t){const s=unInv(t).replace(/\s+/g,' ');
 if(/인증\s*(번호|코드)/.test(s)&&(/인증\s*(번호|코드)[^\d]{0,6}\d{4,8}(?!\d)/.test(s)||!(/승인/.test(s)&&/\d{1,2}\/\d{1,2}\s*\d{1,2}:\d{2}/.test(s))))return'x';// 승인 문자에 '인증번호 유출 주의' 같은 안내가 붙은 것은 결제
 if(NP_NO.test(s)||NP_LACK.test(s)&&!NP_OK.test(s))return'광고·안내 문자 같아요 (승인이 거절돼 돈이 안 나간 알림)';
 if(LOCALPAY.test(s)&&/충전/.test(s.replace(/충전\s*(후\s*)?잔액/g,''))&&!/결제|승인|취소|[사이]용\s*(?:금액|완료|되|됐|하셨|[:：\d])/.test(s))return'x';
 // 적립·지급 안내: 캐시백·포인트·잔액 금액을 빼고 남는 'N원'이 없을 때만(결제 글에 '적립 예정'이 같이 적힌 것은 결제)
 if(/(적립|지급)이?\s*(되었|됐|완료|예정)/.test(s)&&!/승인/.test(s)&&!/\d\s*원/.test(s.replace(/(캐시백|인센티브|포인트|적립금?|잔액|가능\s*금액|보유\s*금액|누적)[^\d]{0,8}[\d,]+\s*원?/g,'')))return'x';
 if(/승인/.test(s))return'';
 if(/(?:미납|연체)(?=되|된|됐|입|금|액|료|이|으로|안내|상태|중|건|$|[^가-힣])/.test(s)&&!/결제\s*예정|예정\s*금액|청구\s*금액/.test(s))return'미납 안내 문자예요 · 지출로 넣지 않았어요';
 if(/(?<![가-힣])(?:선|즉시)\s*결제(?=되|된|됐|입|가|이|를|금|안내|완|처|신|$|[^가-힣])/.test(s))return'광고·안내 문자 같아요 (카드값을 미리 낸 안내)';
 if(/자동\s*(납부|이체|결제)\s*(신청|등록|해지|변경|접수)/.test(s))return'광고·안내 문자 같아요 (자동납부 신청·변경 안내)';
 return''}
const relayUrl=(src,from)=>inbCfg.relay&&inbCfg.key?inbCfg.relay+(inbCfg.relay.includes('?')?'&':'?')+'key='+encodeURIComponent(inbCfg.key)+'&src='+src+'&from='+(from||''):'';
function rInbCfg(){if(document.activeElement!==$('#inurl'))$('#inurl').value=inbCfg.relay||'';if(document.activeElement!==$('#inpush'))$('#inpush').value=inbCfg.push||'';
 $('#inkeyi').textContent=inbCfg.key?'수신 키가 있어요. 키를 새로 만들면 Apps Script RELAY_KEY를 바꾸고, 폰마다 "이 폰 앱에 연결"을 다시 눌러야 해요.':'먼저 "수신 키 만들기"를 눌러 주세요.';
 $('#inbst').textContent=!(inbCfg.key&&inbCfg.relay)?'설정 필요':revDocs.length?'확인할 문자 '+revDocs.length+'건':'연결 준비됨';
 const B=$('#inchan');B.innerHTML='';rAppBox();
 CHANNELS.forEach(c=>{const r=mk('div','chn'),h=mk('div','chh'),on=!!inbCfg.on[c.id];
  const tg=mk('button','chs'+(on?' on':''),on?'켜짐':'꺼짐');tg.onclick=()=>INM().set({on2:{...inbCfg.on,[c.id]:!on}},{merge:true}).then(()=>{if(!on)reprocess()}).catch(inkErr);
  h.append(mk('b','',c.name),tg);r.append(h,mk('div','tag',c.hint));B.appendChild(r);})}
/* 휴대폰 앱(v10.63, android/): 앱이 알림을 읽어 같은 중계로 보냄.
   '이 폰 앱에 연결' = dreamhome://setup?r=중계주소&k=수신키[&p=가족 폰 알림 주소&d=이 기기 알림 id(v10.90)] (앱이 받아서 이 폰에 저장). 폰마다 읽을 카드는 앱 화면에서 */
const APK_URL='https://github.com/dreaming-2002/dreaming/releases/download/android/home-app.apk';
const INAPP=(()=>{try{if(/[?&]app=1/.test(location.search)||String(document.referrer).startsWith('android-app://'))sessionStorage.inapp='1';return sessionStorage.inapp==='1'}catch(e){return false}})();
const isAnd=/Android/i.test(navigator.userAgent);
function appGo(u){location.href=u;const t=setTimeout(()=>{if(!document.hidden)toast('휴대폰 앱이 설치되어 있지 않은 것 같아요. 먼저 설치 파일을 받아 설치해 주세요.')},1800);document.addEventListener('visibilitychange',()=>clearTimeout(t),{once:true})}
function rAppBox(){const B=$('#appbox');if(!B)return;B.innerHTML='';const ok=!!(inbCfg.relay&&inbCfg.key);
 B.appendChild(mk('div','nth','📱 휴대폰 앱'+(INAPP?' (지금 앱에서 보는 중)':'')));
 if(!isAnd){B.append(mk('div','tag','휴대폰(갤럭시)에서 앱을 설치하고, 폰의 이 화면에서 "이 폰 앱에 연결"을 누르면 돼요. 폰마다 읽을 카드는 앱에서 골라요.'));const a=mk('a','slnk','설치 파일 주소 복사');a.href='#';a.onclick=e=>{e.preventDefault();navigator.clipboard.writeText(APK_URL).then(()=>toast('설치 파일 주소를 복사했어요. 휴대폰에서 열어 주세요.'))};B.appendChild(a);return}
 const sb=mk('div','sbt'),c=mk('button','','이 폰 앱에 연결'),o=mk('button','','앱 설정 열기');
 c.disabled=!ok;c.onclick=()=>appGo('dreamhome://setup?r='+encodeURIComponent(inbCfg.relay)+'&k='+encodeURIComponent(inbCfg.key)+(inbCfg.push?'&p='+encodeURIComponent(inbCfg.push)+'&d='+encodeURIComponent(ntDev()):''));o.onclick=()=>appGo('dreamhome://setup');sb.append(c,o);B.appendChild(sb);
 B.appendChild(mk('div','tag',ok?'처음 한 번: 설치 → "이 폰 앱에 연결" → 앱에서 알림 읽기 허용 · 읽을 카드 고르기':'아래 "중계 설정"에 주소와 수신 키가 있어야 연결할 수 있어요.'));
 if(!INAPP){const a=mk('a','slnk','설치 파일(APK) 받기');a.href=APK_URL;B.appendChild(a)}}
// 'https://script.google.com/macros/s/긴ID/exec?key=..&src=sms' → 'script.google.com/…/exec · sms'
function rRev(s){const B=$('#inbrev');B.innerHTML='';const L=s.docs.filter(d=>d.data().st);if(!L.length)B.appendChild(mk('div','empty','확인이 필요한 문자가 없어요.'));
 L.forEach(d=>{const m=d.data(),r=mk('div','item'),w=mk('div','it');w.appendChild(mk('b','',(m.text||'').replace(/\s+/g,' ').slice(0,60)));w.appendChild(mk('div','tag',(m.why||'')+' · '+(m.src||'')));
  const add=mk('button','','거래로 추가'),del=mk('button','','삭제');add.onclick=()=>revAdd(m.text,[d.ref],inbDay(m));del.onclick=()=>d.ref.delete();r.append(w,add,del);B.appendChild(r)})}
/* 옛 화면 차단(v10.50): 예전 버전은 meta/inbox의 on을 보고, 새 버전은 on2를 봄. on은 모두 꺼 둠 →
   새로고침 안 한 옛 화면은 문자를 '채널 꺼짐'으로 보류만 하고 가계부엔 못 넣음 → 새 버전이 그 보류 문자를 이어서 처리 */
const OFFWHY='이 수신 채널이 꺼져 있어요',OFFALL={sms:false,kakao:false,push:false,bank:false};
// 10.64: 받을 종류는 폰마다 휴대폰 앱에서 고름 → 웹 쪽 켜짐/꺼짐은 없애고 모두 받음(예전 on2 값은 그대로 둠, 꺼져서 보류됐던 문자도 이어서 처리)
const ALLON={sms:true,kakao:true,push:true,bank:true};
const offHeld=m=>m.st==='review'&&m.why===OFFWHY&&!!inbCfg.on[m.src];
let inbLock=false;
// v10.91 같은 결제가 두 번 들어오는 것 막기: 같은 날·금액·사용처면 문서 id가 같게(서버 트랜잭션이 '이미 있음'을 확인) → 두 폰(가족카드)·문자+카톡이 거의 동시에 와도 1건
const txId=(date,amt,shop)=>{let h=5381;const k=date+'|'+amt+'|'+shop;for(let i=0;i<k.length;i++)h=((h*33)^k.charCodeAt(i))>>>0;return 'ta'+date.replace(/-/g,'')+'_'+amt+'_'+h.toString(36)};
/* 10.92 고정비 카드결제 겹침 막기: 결제 알림이 고정비·별도 항목이면 그 항목을 찾음
   ① 사용처 이름: 항목의 '결제 알림 사용처'(kw, 쉼표로 여러 개 — 학원이 바뀌면 입력창에서 고침) 또는 항목 이름(학원 항목은 '영어학원'→'영어'가 학원 이름 안에 있으면)
   ② 금액: 청주페이 등은 금액이 같은 고정비·별도 항목, 신용카드는 '납부 방법=그 카드'인 고정비 중 금액 같고 납부일 ±5일
   결제 날짜가 납부일과 며칠 달라도 가계부엔 원래 납부일로 셈(사용자 2026-12-18). 같은 날·같은 금액으로 이미 확인된 건 중복 알림 → 버림 */
const kwN=s=>String(s||'').replace(/\(주\)|주식회사|㈜|\s/g,'').toLowerCase();
const ACAD=[/(학원비|학원|교습소|교습비)$/,/(어학원|학원비)$/];
const rawNm=x=>(x.id&&D[x.id]?D[x.id].nm:x.nm)||'';/* 10.94 목록의 nm엔 사람 이름이 앞에 붙어 있어 원래 이름으로 맞춤 */
function kwOf(x,vx){let k=x.kw;if(!k&&vx){const p=by('m').map(i=>D[i]).filter(o=>o.nm===rawNm(x)&&o.kw).sort((a,b)=>a.ym<b.ym?1:-1)[0];if(p)k=p.kw}return String(k||'').split(/[,，\n]/).map(kwN).filter(w=>w.length>=2)}
function nmHit(x,shop,vx){const s=kwN(shop);if(s.length<2)return false;if(kwOf(x,vx).some(w=>s.includes(w)||(s.length>=3&&w.includes(s))))return true;
 const n=kwN(rawNm(x));if(n.length>=2&&s.includes(n))return true;
 // 10.93 통신비 항목은 통신사 이름으로 알아봄(카드 내역엔 'SK텔레콤-자동납부'처럼 나옴, 사용자 2026-12-18)
 if((/통신|휴대폰|핸드폰|폰요금|전화|약정|요금제/.test(x.nm||'')||(x.gs&&D[x.gs]&&/통신/.test(D[x.gs].cat||'')))&&/sk텔레콤|skt|^kt|케이티|kt통신|lgu|유플러스|엘지유플/.test(s))return true;return /학원|교습/.test(s)&&ACAD.some(re=>{const c=n.replace(re,'');return c!==n&&c.length>=2&&s.includes(c)})}
/* 11.68 금액만 같다고 '낸 것'으로 치지 않기(치킨 55,000원이 휴대폰 요금 55,000원으로 들어가 지출에서 빠지던 것). 이름이 안 맞는 항목은
   ① 가게 업종이 항목 분류와 다르면(식비 ↔ 통신) 다른 결제 ② 납부 방법이 같고 업종도 같은 교육·통신·보험·대출이면 그 항목 ③ 나머지는 ask → 새 지출로 넣고 위쪽 알림(rFxOvAl)에서 물어봄 */
const FXSURE=['교육','주거·통신','보험','대출'];
const fxKin=(o,shop,local)=>{const a=guessCat(shop,true),b=fxCat(D[o.id]||o.x,true);if(local&&['보험','대출','주거·통신'].includes(b)&&(o.vx||!lpOf(o.x,o.ym)))return'n';/* 청주페이로 낼 수 없는 것 */return!a||a==='기타'||b==='기타'?'':a!==b?'n':FXSURE.includes(a)?'y':''};
// 사용자가 '같은 결제'·'맞아요'로 확인한 적 있는 가게(이니시스·네이버처럼 이름을 배울 수 없는 곳도 다음 달부터 알아서)
const fxKnew=(id,shop,ym)=>Object.keys((D[id]||{}).cf||{}).some(m=>{const c=D[id].cf[m];return m!==ym&&!!c&&!!c.ck&&!!c.s&&kwN(c.s)===kwN(shop)});
const amtNear=(a,b)=>Math.abs(a-b)<=Math.max(a,b)*.3;
// 직접 '낸 것으로 표시'한 달(cfMan)은 나중에 온 실제 알림으로 바꿔 줌 → 표시한 날과 알림 날이 달라도 두 번 더해지지 않음
const cfHand=c=>!!(c&&c.m&&!c.pt&&c.s==='직접 확인');
/* 11.86 같은 날·같은 금액이 이미 확인됐어도 다른 결제인지(큰딸·작은딸 요금이 같을 때 두 번째가 빠지던 것): 시각이 5분 넘게 다르거나 누적금액이 딱 이번 금액만큼 차이 나면 다른 결제.
   시각이 5분 안으로 다르면 같은 금액의 아직 안 낸 고정비(sib)가 있을 때만. 모르면 예전처럼 같은 알림 */
const cfOth=(c,r,sib)=>{const g=c.h&&r.time?Math.abs(twMin(c.h)-twMin(r.time)):0,u=c.u&&r.cum;if(u&&c.u===r.cum&&g<=5)return false;return g>5||!!u&&Math.abs(c.u-r.cum)===r.amt||g>0&&!!sib};
// 결제 확인에 남기는 시각·누적(cfOth가 봄) — 자동 수신과 붙여넣기가 같이 씀
const cfTm=r=>({...(r.time?{h:r.time}:{}),...(r.cum?{u:r.cum}:{}),...(r.bk?{bk:1}:{}),...(r.dc?{dc:1}:{})});// bk=토스로 통장에서 바로 나감(11.90)
function fxHit(r,shop,date,local){if(r.cancel||!(r.amt>0))return null;const ym0=date.slice(0,7),co=coKey(r.card),mine=(o,L)=>L?!o.pc:r.dc?(o.pc?!co||itCo(D[o.pc])===co:!lpOf(o.x,o.ym)):r.bk?!o.pc&&!(!o.vx&&lpOf(o.x,o.ym)):!!o.pc&&(!co||itCo(D[o.pc])===co);// 12.7 체크카드 알림은 통장으로 내는 것·같은 카드사 카드로 내는 것 둘 다
 // 10.93 출금일이 납부일과 ±며칠 어긋나도(주말·늦은 결제, 달을 넘어가도) 앞뒤 달 항목까지 보고 납부일이 가장 가까운 것을 고름(사용자 2026-12-18)
 const due=(m,d)=>{const[y,mo]=m.split('-').map(Number);return P(y)+'-'+P(mo)+'-'+P(Math.min(d,dim(y,mo-1)))},C=[];
 [prevYm(ym0),ym0,ymAdd(ym0,1)].forEach(ym=>{fxList(ym).filter(({it})=>it.g!=='card').forEach(({it,v})=>C.push({id:it.id,x:it,a:v.a,d:v.d,vx:false,pc:pcOf(it,ym),ym}));vxList(ym).filter(x=>!x.au).forEach(x=>C.push({id:x.id,x,a:x.a,d:x.d,vx:true,pc:'',ym}))});
 /* 11.63 일부만 포인트로 낸 달: 카드로 나간 나머지 금액의 알림이면 그 달 확인에 합침 */C.forEach(o=>{const c=cfV(o.id,o.ym);if(c&&c.pt>0&&c.a>0){o.a=c.a;o.pt=ptWait(c)}});
 C.forEach(o=>o.gap=Math.abs(dd(date,due(o.ym,o.d))));
 // 네이버·쿠팡처럼 여러 가지를 사는 곳은 이름이 맞아도 금액이 비슷할 때만(네이버멤버십 ↔ 네이버 장보기)
 const N=C.filter(o=>o.gap<=10&&nmHit(o.x,shop,o.vx)&&(!askShop(shop)||amtNear(o.a,r.amt))),A0=C.filter(o=>!N.includes(o)&&o.gap<=(o.vx?1:5)&&o.a===r.amt&&mine(o,local)&&(o.kin=fxKin(o,shop,local))!=='n');// 손으로 적은 현금 항목은 금액이 겹치기 쉬워 같은 날·하루 차이만
 // 11.75 이름은 같아도 금액이 2배 넘게 많거나 1/3도 안 되면 다른 결제일 수 있어 물어봄(관리비처럼 매달 다른 것은 빼고)
 const far=o=>!o.x.va&&o.a>0&&(r.amt>o.a*2||r.amt<o.a/3),nSort=(a,b)=>(a.a!==r.amt)-(b.a!==r.amt)||Math.abs(a.a-r.amt)-Math.abs(b.a-r.amt)||a.gap-b.gap;
 // 11.23 청주페이 알림은 납부 방법이 '청주페이'인 항목이 있으면 그것만(계좌이체 항목과 금액이 같아도 헷갈리지 않게). 이름이 맞으면 카드로 낸 학원비도 예전처럼 확인
 const A=local&&A0.some(o=>!o.vx&&lpOf(o.x,o.ym))?A0.filter(o=>!o.vx&&lpOf(o.x,o.ym)):A0;
 // 11.86 가게 이름을 아직 모르는데 업종이 같고 금액이 비슷하면(학원비가 오른 첫 달) 물어봄
 const R=C.filter(o=>!o.vx&&!o.x.va&&!o.pt&&!N.includes(o)&&!A0.includes(o)&&o.gap<=5&&o.a!==r.amt&&amtNear(o.a,r.amt)&&!cfV(o.id,o.ym)&&(local?lpOf(o.x,o.ym):mine(o))&&fxKin(o,shop,local)==='y').map(o=>({...o,near:1})).sort(nSort);
 // 11.8 이름이 같은 항목이 여럿이면(아빠·엄마 통신비 둘 다 SK텔레콤) 금액이 같거나 가까운 것 먼저
 const L=[...N.filter(o=>!far(o)).sort(nSort),...A.sort((a,b)=>a.gap-b.gap),...N.filter(far).sort(nSort),...R];if(!L.length)return null;
 const sure=o=>o.near?false:N.includes(o)?!far(o)&&(!askShop(shop)||o.a===r.amt):o.kin==='y'&&(!local||!o.vx&&lpOf(o.x,o.ym))||!o.vx&&fxKnew(o.id,shop,o.ym);
 // 11.83 직접 확정한 관리비(va)와 이름·금액이 같은 알림은 같은 결제(확정한 날과 알림 날이 달라도). 금액이 다르면 새 지출로 넣고 물어봄
 const handVa=o=>{const c=cfV(o.id,o.ym);return!!o.x.va&&cfHand(c)&&N.includes(o)},hv=L.find(o=>handVa(o)&&cfV(o.id,o.ym).a===r.amt);if(hv)return{dup:true,hand:true,o:hv};
 const dup=L.find(o=>{const c=cfV(o.id,o.ym);return c&&!o.pt&&!cfHand(c)&&c.d===date&&(c.a==null||c.a===r.amt)&&(N.includes(o)||!c.s||twShop(c.s,shop))&&!cfOth(c,r,L.some(k=>k.a===r.amt&&!cfV(k.id,k.ym)&&sure(k)))});if(dup)return{dup:true,o:dup};
 const o=L.find(o=>{const c=cfV(o.id,o.ym);return o.pt?o.a===r.amt:!c||cfHand(c)&&(!o.x.va||handVa(o))&&amtNear(c.a,r.amt)});return o?{o,ym:o.ym,ask:!sure(o)||handVa(o)}:null}
// 취소 알림: 결제 확인으로만 남은 건(새 지출이 없음)이면 그 확인을 지움
function cfUndo(amt,shop,date){const L=[];for(const m of [date.slice(0,7),prevYm(date.slice(0,7)),ymAdd(date.slice(0,7),1)])for(const i of [...by('f'),...by('m')]){const c=cfV(i,m);if(c&&c.a===amt&&(c.s||'')===shop&&Math.abs(dd(c.d,date))<=10)L.push([i,m,Math.abs(dd(c.d,date))])}return L.sort((a,b)=>a[2]-b[2])[0]||null}
// 11.48 문자는 한 건씩 차례로 처리(두 폰 문자가 같이 쌓여 있을 때 서로 못 보고 둘 다 넣는 것 막기)
let inbQ=Promise.resolve();const inbNext=d=>{inbQ=inbQ.then(()=>handleInbox(d)).catch(()=>{})};
/* 11.58 부분취소(사용자 2026-12-23): 원래 결제 금액에서 취소된 만큼 빼고 t.rf=[{a:취소금액,d:취소일,r:원문}]로 남김(할부는 줄어든 총액을 다시 나눔)
   자동 반영은 문자에 '부분취소'가 있고 같은 사용처의 결제가 딱 하나일 때만. 그 밖엔 위쪽 '카드 취소 문자' 알림에서 어느 결제인지 고름.
   zCfg.cx = 반영한 취소 문자 표시(최근 30개) — 가족카드로 두 폰에 온 같은 취소 문자를 한 번만 반영 */
const CXOLD='취소 문자인데 짝이 되는 승인 내역을 찾지 못했어요',CXWHY='취소 문자예요. 가계부 위쪽 알림에서 원래 결제를 골라 주세요',CXBAD='취소 문자인데 금액을 읽지 못했어요';
const cxHeld=m=>m.st==='review'&&m.src!=='bank'&&(m.why===CXOLD||(m.why==='카드 승인 문자로 읽지 못했어요'&&/취소/.test(m.text||'')));// 옛 버전이 보류한 취소 문자는 한 번 다시 처리
const rfSum=x=>(x.rf||[]).reduce((a,v)=>a+(v.a||0),0),hbT0=x=>x.hb.t-(x.hb.e||0),oAmt=x=>(x.hb?hbT0(x):x.amt)+rfSum(x);// 처음 결제한 금액(hb.e = 11.76 회차 금액을 손으로 고쳐 달라진 만큼)
const rfTx=x=>x.rf&&x.rf.length?'부분취소 −'+won(rfSum(x)):'';
const cxShop=s=>kwN(s).replace(/^이랜드(몰|월드)/,'이랜드');// 이랜드몰 결제는 문자에 '이랜드월드'로도 옴
const cxSame=(a,b)=>{const p=cxShop(a),q=cxShop(b);return!!p&&(p===q||twShop(p,q))};
/* 11.75 취소로 지운 결제의 승인 문자 표시: 다른 폰에서 늦게 온 같은 승인 문자가 결제를 되살리지 않게. 결제 시각이 적힌 문자만(시각을 모르면 새 결제일 수 있음) */
const CXN=60,okKey=(date,amt,shop,time)=>['승인',date,amt,time,kwN(shop)].join('|'),okOf=x=>{const p=x&&x.raw?parseCard(x.raw):null;return p&&p.time&&!p.cancel?[okKey(x.hb?x.hb.d:x.date,oAmt(x),x.shop,p.time)]:[]};
const cxKey=(r,shop)=>[r.date||TD(),r.amt,r.time||shop].join('|');
/* 11.68 전체 취소할 결제 고르기: 같은 가게·같은 금액이 여러 날 있으면 문자에 적힌 원래 결제일 → 취소한 날 → 그래도 여럿이면 '?'(위쪽 알림에서 고름). 예전엔 먼저 찾은 것을 지워 엉뚱한 달이 줄었음 */
const cxDays=(text,date)=>[...cnorm(unInv(text)).matchAll(/(?<![\d\/])(\d{1,2})\/(\d{1,2})(?![\d\/])/g)].map(m=>P(+m[1])+'-'+P(+m[2])).filter(v=>v!==date.slice(5));
function cxOne(L,dt,date,text){const p=L.filter(k=>dt(k)<=date),A=p.length?p:L,md=cxDays(text,date);for(const f of [k=>md.includes(dt(k).slice(5)),k=>dt(k)===date,()=>true]){const H=A.filter(f);if(H.length)return new Set(H.map(dt)).size>1?'?':H[0]}return ''}
function cxCand(r,text){const date=r.date||TD(),co=coKey(r.card),L=by('t').filter(k=>{const x=D[k];if(x.type!=='out'||!x.date||(x.hb&&x.hb.i!==1))return false;const g=dd(date,x.hb?x.hb.d:x.date),c=x.cn||'';return(x.hb?x.hb.t:x.amt)>=r.amt&&g>=0&&g<=90&&(!co||!c||c===co)});
 // 문자에 취소일 말고 다른 날짜(원래 결제일)가 있으면 그 날짜 결제를 먼저
 const md=cxDays(text,date),on=k=>md.includes((D[k].hb?D[k].hb.d:D[k].date).slice(5));
 let same=L.filter(k=>cxSame(D[k].shop,r.shop));const hay=kwN(unInv(text)).replace(/이랜드(몰|월드)/g,'이랜드');
 if(!same.length)same=L.filter(k=>{const q=cxShop(D[k].shop);return q.length>=3&&hay.includes(q)});// 사용처를 못 읽는 모양이면 글 안에 가게 이름이 있는 결제
 const hit=same.filter(on);
 return{same:hit.length?hit:same,all:L.sort((a,b)=>same.includes(b)-same.includes(a)||on(b)-on(a)||(D[a].date<D[b].date?1:-1))}}
// 취소 반영(서버의 지금 내용 기준, 한 번만). 결과: 'ok' | 'dup'(이미 반영한 같은 문자) | 'no'(그새 지워졌거나 금액이 모자람)
async function cxApply(id,r,shop,text,refs){const ks=hbOf(id).length?hbOf(id).sort((a,b)=>D[a].hb.i-D[b].hb.i):[id],z=ITEMS().doc('zCfg'),key=cxKey(r,shop);let out='no';
 await fdb.runTransaction(async tx=>{out='no';const c=await tx.get(z),cx=(c.exists&&c.data().cx)||[],S=[];for(const k of ks)S.push(await tx.get(ITEMS().doc(k)));
  if(cx.includes(key))out='dup';else if(S.every(s=>s.exists)){const X=S.map(s=>s.data()),x0=X[0],left=(x0.hb?x0.hb.t:x0.amt)-r.amt;
   if(left>=0){out='ok';const n=X.length,e=Math.floor(left/n);X.forEach((x,i)=>{const f=ITEMS().doc(ks[i]);if(!left)tx.delete(f);else tx.set(f,{...x,amt:e+(i?0:left-e*n),...(x.hb?{hb:{...x.hb,t:left}}:{}),rf:[...(x.rf||[]),{a:r.amt,d:r.date||TD(),r:String(text||'').slice(0,300)}]})});tx.set(z,{cx:[...cx,key,...(left?[]:okOf(x0))].slice(-CXN)},{merge:true})}}
  if(out!=='no')refs.forEach(f=>tx.delete(f))});return out}
const cxMsg=(x,a)=>'취소 문자를 반영했어요 · '+(x.shop||catX(x))+' '+won(x.hb?x.hb.t:x.amt)+' → '+won((x.hb?x.hb.t:x.amt)-a);
// 전체 취소·결제 확인 취소도 반영했다는 표시를 남김(두 번째 폰 문자가 '짝 없음' 알림으로 뜨지 않게)
const cxMark=(tx,...ks)=>{const c=[...((D['zCfg']||{}).cx||[]).filter(k=>!ks.includes(k)),...ks].slice(-CXN);if(D['zCfg'])D['zCfg']={...D['zCfg'],cx:c};tx.set(ITEMS().doc('zCfg'),{cx:c},{merge:true})};
let revDocs=[];
/* 11.59 읽지 못한 문자를 위쪽 '확인할 것'에도 보이기(예전엔 설정 안에만 있어 빠진 지출을 모름, 사용자 2026-12-23). 광고·안내로 보류한 것은 설정에만 둠 */
const FXWHY='해외결제 문자예요. 원화 금액을 넣어 주세요',FXCX='해외결제 취소 문자예요. 원래 내역을 확인해 주세요',ERRWHY='처리 오류';
function revAdd(text,refs,day){setView('led');lvw='d';openSheet('led');setPk('card');const q=frnOf(text);inbPend={refs,raw:String(text||'').slice(0,400),...(q?{frn:q.frn}:{})};$('#ptd').open=!q;$('#pt').value=text||'';if(day)$('#s').value=day;$('#prs').click()}
function rRevAl(){if(!loaded||(view!=='led'&&view!=='sch')||verOld())return;const G={};
 revDocs.forEach(d=>{const m=d.data(),w=m.why||'';if(w===CXWHY||w===CXBAD||w===WDASK||w.startsWith('광고·안내'))return;const q=frnOf(m.text),k=q?[q.frn,q.shop,q.date,q.time,q.cancel].join('|'):kwN(unInv(m.text));(G[k]=G[k]||{m,q,refs:[]}).refs.push(d.ref)});
 const L=Object.values(G);if(!L.length)return;const w=mk('div','alert rva');w.appendChild(mk('b','','📩 가계부에 못 넣은 문자 '+L.length+'건 · 확인해 주세요'));
 L.forEach(({m,q,refs})=>{const y=m.why||'',row=mk('div','arow'),s=mk('span','',q?'🌐 '+q.shop+' '+q.frn+(q.cancel?' 취소':''):unInv(m.text).replace(/\[Web발신\]/g,'').replace(/\s+/g,' ').trim().slice(0,70)||'(빈 문자)');
  s.appendChild(mk('small','',q?(q.date||inbDay(m)).slice(5).replace('-','/')+(q.time?' '+q.time:'')+' · '+(q.cancel?'가계부에 넣었다면 그 내역을 지워 주세요':'원화 금액을 넣어 주세요'):y));row.appendChild(s);
  // 고친 뒤 다시 읽으면 되는 것(보험사·카드 등록 등)은 '다시 읽기', 나머지는 입력창으로
  if(q?!q.cancel:!/^(미납|출금이 안)/.test(y)){const again=!q&&(/^(보험 출금|카드값 출금|결제예정 문자)/.test(y)||y.startsWith(ERRWHY)||y===OFFWHY),b=mk('button','',again?'다시 읽기':q?'금액 넣기':'직접 넣기');
   b.onclick=()=>{if(!again)return revAdd(m.text,refs,inbDay(m));refs.forEach(f=>f.update({st:firebase.firestore.FieldValue.delete()}).catch(()=>{}));toast('다시 읽는 중이에요.')};row.appendChild(b)}
  const x=mk('button','','지우기');x.onclick=()=>{if(!x.dataset.arm){x.dataset.arm='1';x.textContent='정말 지우기?';return}refs.forEach(f=>f.delete().catch(e=>toast('지우지 못했어요: '+(e.code||e.message))))};row.appendChild(x);w.appendChild(row)});$('#alerts').appendChild(w)}
/* 11.59 처리하는 순간 인터넷이 끊긴 문자: 보류하지 않고 두었다가, 다시 연결되면(또는 30초·1분·2분…10분 뒤) 서버의 지금 내용으로 다시 처리.
   옛 버전이 '처리 오류'로 보류한 문자는 앱을 열 때 한 번 다시 처리(errHeld) */
const netErr=e=>navigator.onLine===false||/unavailable|deadline|network|offline|aborted|cancelled|exhausted|failed to fetch/i.test(((e&&e.code)||'')+' '+((e&&e.message)||''));
const inbWait=new Map(),errSeen=new Set(),errHeld=d=>{const m=d.data();return m.st==='review'&&String(m.why||'').startsWith(ERRWHY)&&!errSeen.has(d.id)};
function inbGo(id){const w=inbWait.get(id);if(!w||w.busy)return;clearTimeout(w.t);w.ref.get({source:'server'}).then(s=>{if(inbWait.get(id)!==w)return;if(!s.exists){inbWait.delete(id);return}w.busy=true;inbNext(s)}).catch(()=>inbRetry(w.ref))}
function inbRetry(ref){const w=inbWait.get(ref.id)||{ref,n:0};clearTimeout(w.t);w.busy=false;w.t=setTimeout(()=>inbGo(ref.id),[30,60,120,300,600][Math.min(w.n,4)]*1e3);w.n++;inbWait.set(ref.id,w)}
window.addEventListener('online',()=>[...inbWait.keys()].forEach(inbGo));
function rCxAl(){if(!loaded||(view!=='led'&&view!=='sch')||verOld())return;const G={};
 revDocs.forEach(d=>{const m=d.data();if(m.why!==CXWHY&&m.why!==CXBAD)return;const r=parseCard(m.text);if(r)r.date=r.date||inbDay(m);const k=r?cxKey(r,r.shop):d.id;(G[k]=G[k]||{m,r,refs:[]}).refs.push(d.ref)});
 const L=Object.values(G);if(!L.length)return;const w=mk('div','alert');w.appendChild(mk('b','','↩️ 카드 취소 문자 '+L.length+'건 · 어느 결제인지 골라 주세요'));
 L.forEach(({m,r,refs})=>{const row=mk('div','arow'),s=mk('span','',r?(r.shop||'(사용처 미확인)')+' '+won(r.amt)+' 취소':String(m.text||'').replace(/\s+/g,' ').slice(0,60));if(r)s.appendChild(mk('small','',(r.date||TD()).slice(5).replace('-','/')+(r.time?' '+r.time:'')));
  const sel=mk('select');sel.style.width='auto';sel.style.maxWidth='55%';const op=(v,t)=>{const o=mk('option','',t);o.value=v;sel.appendChild(o)};op('','결제 고르기');
  if(r)cxCand(r,m.text).all.slice(0,15).forEach(k=>{const x=D[k];op(k,(x.hb?x.hb.d:x.date).slice(5).replace('-','/')+' '+(x.shop||catX(x))+' '+won(x.hb?x.hb.t:x.amt))});op('-','반영 안 함 (문자 지우기)');
  sel.onchange=async()=>{const v=sel.value;if(!v)return;sel.disabled=true;try{if(v==='-'){await Promise.all(refs.map(f=>f.delete()));toast('취소 문자를 지웠어요.');return}
   const t=cxMsg(D[v],r.amt),o=await cxApply(v,r,r.shop,m.text,refs);toast(o==='ok'?t:o==='dup'?'이미 반영한 취소예요.':'그 결제가 바뀌었어요. 다시 골라 주세요.');if(o==='no')render()}catch(e){toast('저장 실패: '+(e.code||e.message));render()}};
  row.append(s,sel);w.appendChild(row)});$('#alerts').appendChild(w)}
/* 11.75 알림을 받은 날(중계가 적은 시각 at): 글에 날짜가 없으면 앱을 연 날이 아니라 이 날로 넣음 */
const inbDay=m=>{const t=new Date((m&&m.at)||NaN);return isNaN(t)||t>new Date()?TD():ymd(t)};
async function handleInbox(d){const m=d.data(),day=inbDay(m);const eh=errHeld(d);if((m.st&&!offHeld(m)&&!cxHeld(m)&&!eh)||verOld())return;if(eh)errSeen.add(d.id);const hold=(why)=>m.st==='review'&&m.why===why?null:d.ref.update({st:'review',why}).catch(()=>{});
 try{
  if(m.src==='test'){await d.ref.delete();clearTimeout(tW);$('#inkeyi').textContent='✅ 연결 테스트 성공 · '+new Date().toLocaleTimeString('ko-KR');toast('연결 테스트 성공! 휴대폰 → 앱까지 이어졌어요.');return}
  const ch=CHANNELS.find(c=>c.id===m.src);
  if(!ch||!inbCfg.on[ch.id])return hold(OFFWHY);
  {const fr=[...ch.from,...(ch.id==='sms'?Object.values(bnumOf()):[])];if(ch.from.length&&!fr.some(f=>digits(f)&&digits(m.from).includes(digits(f))))return hold('허용된 발신번호가 아니에요')}
  if(m.src==='bank'){
   if(wdrNo(m.text))return hold(WDRNO);
   // 통장 출금: 카드값(11.22) → 보험(11.20) → 고정비 전체(11.86). 판단은 wdPlan 하나(11.90 — 붙여넣기도 같이 씀)
   if(isWdr(m.text)){const p=wdPlan(m.text,day);if(p.k==='card'){const o=applyWd(p.cw);if(o.why)return hold(o.why);await d.ref.delete();if(!o.dup)toast(wdMsg(o));return}
    if(p.k==='ask')return hold(WDASK);if(p.k==='why')return hold(p.why);if(p.k==='dup'||p.k==='drop'){await d.ref.delete();return}
    const U=p.k==='ins'?insUpd(p.w,p.date,p.h):[[p.h.o.id,p.h.ym,bkCf(p.h,p.h.o,p.date)]],ms=p.k==='ins'?insWMsg(p.w,p.h):bkMsg(p.h,p.h.o);
    await fdb.runTransaction(async tx=>{U.forEach(([id,ym,v])=>tx.update(ITEMS().doc(id),{['cf.'+ym]:v}));tx.delete(d.ref)});U.forEach(u=>cfPut(...u));toast(ms);return}
   const dp=parseDep(m.text);if(!dp){if(isWdr(m.text)||!/입금/.test(m.text||'')){await d.ref.delete();return}return hold('입금 알림으로 읽지 못했어요')}
   dp.date=dp.date||day;const r=incPick(dp,m.text),date=dp.date;if(!r){await d.ref.delete();toast('입금 '+won(dp.amt)+(dp.from?' ('+dp.from+')':'')+'은 정한 보낸 사람이 아니라서 넣지 않았어요.');return}
   const tid=txId(date,dp.amt,'in|'+(dp.from||'')),ic=r.c;await fdb.runTransaction(async tx=>{const ex=await tx.get(ITEMS().doc(tid));if(!depDup(dp,date)&&!ex.exists)tx.set(ITEMS().doc(tid),depDoc(dp,ic,r.ask,r.to));tx.delete(d.ref)});toast('💰 '+(dp.from||'입금')+' '+won(dp.amt)+(r.ask?' · 회사 입금 같아요. 위쪽 알림에서 확인해 주세요':' → 수입('+catNm(ic,'in')+')'));return}
  if(adHard(m.text)){await d.ref.delete();return}
  {const q=noPay(m.text);if(q==='x'){await d.ref.delete();toast(NPMSG);return}if(q)return hold(q)}
  {const q=tossOf(m.text);if(q&&!q.bk){await d.ref.delete();toast('토스로 낸 카드 결제는 카드사 알림으로 넣어요. 토스 알림은 넣지 않았어요.');return}}
  if(adSoft(m.text))return hold('광고·안내 문자 같아요 (결제면 "거래로 추가")');
  {const bl=parseBill(m.text);if(bl&&!bl.co)bl.co=m.src==='sms'?smsCo(m.text):m.src==='kakao'?'ss':'';if(bl){const o=applyBill(bl);if(o.why)return hold('결제예정 문자: '+o.why);await d.ref.delete();toast(billMsg(o,bl));return}}
  /* 11.59 해외결제(외화): 원화 금액을 모르니 위쪽 알림에서 넣게 함. 이미 넣은 결제의 같은 문자(두 번째 폰)는 버리고, 취소는 짝이 하나면 지움 */
  {const q=frnOf(m.text);if(q){const qd=q.date||day,same=by('t').filter(k=>{const x=D[k];return x.frn===q.frn&&cxSame(x.shop,q.shop)});
   if(!q.cancel){if(same.some(k=>D[k].date===qd&&(()=>{const o=frnOf(D[k].raw||'');return!o||!o.time||!q.time||Math.abs(twMin(o.time)-twMin(q.time))<=5})())){await d.ref.delete();return}return hold(FXWHY)}
   const key=[qd,q.frn,q.time||q.shop].join('|'),z=await ITEMS().doc('zCfg').get();if(((z.exists&&z.data().cx)||[]).includes(key)){await d.ref.delete();return}
   const c=same.filter(k=>{const g=dd(qd,D[k].date);return g>=0&&g<=90});if(c.length!==1)return hold(FXCX);
   const x=D[c[0]];await fdb.runTransaction(async tx=>{tx.delete(ITEMS().doc(c[0]));cxMark(tx,key);tx.delete(d.ref)});toast('해외결제 취소를 반영해서 '+x.shop+' '+won(x.amt)+' 내역을 지웠어요.');return}}
  const r=isCardMsg(m.text)?parseCard(m.text):null;if(!r)return hold(/취소/.test(m.text||'')?CXBAD:'카드 승인 문자로 읽지 못했어요');
  r.date=r.date||day;const date=r.date,shop=r.shop&&!CARDNM.test(r.shop)?r.shop:'(사용처 미확인)';
  if(r.cancel){const key=cxKey(r,shop);{const z=await ITEMS().doc('zCfg').get();if(((z.exists&&z.data().cx)||[]).includes(key)){await d.ref.delete();return}}
   if(r.part){const c=cxCand(r,m.text).same;if(c.length!==1)return hold(CXWHY);const t=cxMsg(D[c[0]],r.amt),o=await cxApply(c[0],r,shop,m.text,[d.ref]);if(o==='no')return hold(CXWHY);if(o==='ok')toast(t);return}
   const hg=cxOne(by('t').filter(k=>{const x=D[k];return x.hb&&hbT0(x)===r.amt&&(x.shop||'')===shop&&Math.abs(dd(x.hb.d,date))<=10}),k=>D[k].hb.d,date,m.text);if(hg==='?')return hold(CXWHY);
   if(hg){const K=hbOf(hg);await fdb.runTransaction(async tx=>{K.forEach(k=>tx.delete(ITEMS().doc(k)));cxMark(tx,key,...okOf(D[hg]));tx.delete(d.ref)});toast('할부 취소 문자를 반영해서 '+shop+' '+won(r.amt)+' 할부 '+K.length+'건을 지웠어요.');return}
   const hit=cxOne(by('t').filter(k=>{const x=D[k];return x.type==='out'&&x.amt===r.amt&&(x.shop||'')===shop&&Math.abs(dd(x.date,date))<=10}),k=>D[k].date,date,m.text);if(hit==='?')return hold(CXWHY);
   if(hit){await fdb.runTransaction(async tx=>{tx.delete(ITEMS().doc(hit));cxMark(tx,key,...okOf(D[hit]));tx.delete(d.ref)});toast('취소 문자를 반영해서 '+shop+' '+won(r.amt)+' 내역을 지웠어요.');return}
   {const hm=by('m').find(k=>{const x=D[k];return x.au==='lp'&&x.a===r.amt&&(x.shop||'')===shop&&Math.abs(dd(x.ym+'-'+P(x.d),date))<=10});
    if(hm){await fdb.runTransaction(async tx=>{tx.delete(ITEMS().doc(hm));cxMark(tx,key);tx.delete(d.ref)});toast('취소 문자를 반영해서 '+LPN+' '+shop+' '+won(r.amt)+'을 지웠어요.');return}}
   {const cf=cfUndo(r.amt,shop,date);if(cf){await fdb.runTransaction(async tx=>{tx.update(ITEMS().doc(cf[0]),{['cf.'+cf[1]]:firebase.firestore.FieldValue.delete()});cxMark(tx,key);tx.delete(d.ref)});toast('취소 문자를 반영해서 '+(D[cf[0]].nm||'고정 항목')+' 결제 확인을 지웠어요.');return}}
   return hold(CXWHY)}
  if(r.time){const z=await ITEMS().doc('zCfg').get();if(((z.exists&&z.data().cx)||[]).includes(okKey(date,r.amt,shop,r.time))){await d.ref.delete();return}}
  const lp=LOCALPAY.test(m.text||''),pay={card:!lp&&!noCr(r),...(lp?{lp:true}:r.dc?{dc:true}:{}),src:m.src,pv:APP_VERSION,raw:String(m.text||'').slice(0,400),...(coKey(r.card)?{cn:coKey(r.card)}:{})};
  // 고정비 겹침 막기(10.65 청주페이 → 10.92 모든 카드): 이번 달 고정비·별도 항목(학원비·통신비 등)의 결제 알림이면 새 지출로 넣지 않고 그 항목에 '결제 확인'만
  {const h=fxHit(r,shop,date,lp);if(h&&h.dup){await d.ref.delete();return}
   if(h&&!h.ask){const o=h.o,ym=h.ym,ci=lp||noCr(r)||o.pc?'':txItem({cn:coKey(r.card),src:m.src,raw:m.text},cardsIn(ym)),v={...ptKeep(o.id,ym),d:date,a:r.amt,s:shop,...(ci?{c:ci}:{}),...cfTm(r)};
    await fdb.runTransaction(async tx=>{tx.update(ITEMS().doc(o.id),{['cf.'+ym]:v});tx.delete(d.ref)});cfPut(o.id,ym,v);
    toast('✓ '+(o.x.nm||'고정 항목')+' '+won(r.amt)+' 결제 확인'+(ci&&D[ci]?' ('+D[ci].nm+')':'')+(r.amt!==o.a&&!o.x.va?' · 정해 둔 '+won(o.a)+'과 달라요':'')+' · 새 지출로는 안 넣었어요');return}}
  // 11.24 고정비가 아닌 청주페이 결제(장보기 등)는 세부내역 거래로(lp:true, 사용처·분류 그대로) — 가계부 별도 관리 칸엔 합계만(vxView). 11.23의 별도 항목(m) 방식은 없앰(사용자 2026-12-20)
  // 11.43 같은 날·금액·사용처라도 '같은 알림'(twSame)일 때만 버림 — 시각이 다르면 다른 결제라 따로 넣음(5분 이내면 위쪽 '중복 결제 의심' 알림에서 확인)
  const dup=by('t').some(k=>{const x=D[k];return!x.hb&&oAmt(x)===r.amt&&x.date===date&&((x.shop||'')===shop||twShop(x.shop,shop)||(x.raw&&(badShop(x.shop)||[x.shop,shop].includes('(사용처 미확인)'))))&&twSame(x,m.text)}),tid=txId(date,r.amt,shop),cat=guessCat(shop)||'미분류';
  {const hn=r.dc?1:hbN(r.inst);if(hn>1){const P=hbSplit({type:'out',amt:r.amt,cat,date,memo:'',shop,auto:true,...pay},hn,tid),dupH=by('t').some(k=>{const x=D[k];return x.hb&&oAmt(x)===r.amt&&x.hb.d===date&&(x.shop||'')===shop});
   await fdb.runTransaction(async tx=>{const ex=await tx.get(ITEMS().doc(P[0][0]));if(!dupH&&!ex.exists)P.forEach(([k,v])=>tx.set(ITEMS().doc(k),v));tx.delete(d.ref)});
   if(!dupH)toast('📩 '+shop+' '+won(r.amt)+' '+hn+'개월 할부 · 매달 '+hn+'건으로 나눠 입력 · '+(cat==='미분류'?'분류 확인 필요':catNm(cat)));return}}
  let added=false;
  let nid='',nd=null;await fdb.runTransaction(async tx=>{let id=tid;const ex=await tx.get(ITEMS().doc(id));added=!dup;if(added&&ex.exists){if(twSame(ex.data(),m.text))added=false;else{id=tid+'_'+(r.time||'').replace(':','')+'_'+(r.cum||0);added=!(await tx.get(ITEMS().doc(id))).exists}}
   nid=id;if(added)tx.set(ITEMS().doc(id),nd={type:'out',amt:r.amt,cat,date,memo:'',shop,auto:true,...pay});tx.delete(d.ref)});
  if(added&&!D[nid])D[nid]=nd;/* 11.48 서버에서 돌아오기 전에 다음 문자가 비교할 수 있게 */
  if(added)toast('📩 '+shop+' '+won(r.amt)+' 자동 입력 · '+(cat==='미분류'?'분류 확인 필요':catNm(cat)))}
 catch(e){if(netErr(e)){inbRetry(d.ref);return}hold(ERRWHY+': '+e.message)}
 finally{const w=inbWait.get(d.id);if(w&&w.busy)inbWait.delete(d.id)}}
const reprocess=()=>INB().get().then(s=>s.docs.forEach(d=>{if(d.data().st==='review')d.ref.update({st:firebase.firestore.FieldValue.delete()})}));
function startInbox(){
 offs.push(INM().onSnapshot(s=>{const m=s.exists?s.data():{};inbCfg={key:m.key||'',relay:m.relay||'',push:m.push||'',on:{...ALLON}};inbLd=s.exists||!(s.metadata&&s.metadata.fromCache);rInbCfg();
  if(s.exists&&!m.on2&&!inbLock&&!verOld()){inbLock=true;INM().set({on2:{...inbCfg.on},on:OFFALL},{merge:true}).catch(()=>{inbLock=false})}if(s.metadata.hasPendingWrites)$('#inkeyi').textContent='⏳ 서버에 저장하는 중이에요. 오래 걸리면 Firestore 규칙을 확인해 주세요.'},()=>{$('#inbst').textContent='규칙 게시 필요'}));
 offs.push(INB().onSnapshot(s=>{s.docChanges().forEach(c=>{if(c.type==='added'||(c.type==='modified'&&(!c.doc.data().st||offHeld(c.doc.data())||cxHeld(c.doc.data()))))inbNext(c.doc)});rRev(s);{const n=revDocs.length;revDocs=s.docs.filter(d=>d.data().st==='review');if(inbCfg.key&&inbCfg.relay)$('#inbst').textContent=revDocs.length?'확인할 문자 '+revDocs.length+'건':'연결 준비됨';if(loaded&&(n||revDocs.length))render()}},()=>{$('#inbst').textContent='규칙 게시 필요'}))}
$('#inpsv').onclick=()=>{if(!inbOk())return;const u=$('#inpush').value.trim();if(u&&!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u)){toast('Apps Script 웹 앱 주소(…/exec) 형식이 아니에요.');return}if(u&&u===inbCfg.relay){toast('문자 중계 주소와 같아요. 일정 알림 Apps Script를 웹 앱으로 배포한 주소를 넣어 주세요.');return}INM().set({push:u},{merge:true}).then(()=>toast(u?'저장했어요. 폰마다 "이 폰 앱에 연결"을 한 번 더 눌러 주세요.':'지웠어요.')).catch(inkErr)};
/* 가족 폰 알림 시험(11.39): 앱 대신 이 화면에서 같은 주소로 보내 봄 → 서버 쪽(주소·Apps Script 새 코드·받을 휴대폰 등록)이 되는지 확인 */
$('#inptest').onclick=async()=>{if(!inbOk())return;const O=$('#inptesti'),say=t=>{O.textContent=t};const u=inbCfg.push;
 if(!u){say('❌ 가족 폰 알림 주소가 비어 있어요. 일정 알림 Apps Script를 웹 앱으로 배포한 주소를 위 칸에 저장해 주세요.');return}
 if(!inbCfg.key){say('❌ 수신 키가 없어요.');return}
 const me=ntDev(),tk=ntCfg().tk,ph=Object.entries(tk).filter(([k,v])=>k!==me&&!((v&&v.w)||[]).includes(me)&&/갤럭시|안드로이드|아이폰/.test((v&&v.nm)||''));
 const L=Object.entries(tk).map(([k,v])=>((v&&v.nm)||'기기')+(k===me?'(이 기기)':'')+' 등록 '+((v&&v.at)||''));
 if(!ph.length){say('❌ 받을 휴대폰이 없어요. 등록된 기기: '+(L.join(', ')||'없음')+'\n→ 배우자 폰에서 웹(앱)을 열고 설정 → 일정 알림 → "이 기기에서 알림 받기"를 눌러 주세요.');return}
 say('보내는 중… (받을 휴대폰: '+ph.map(([,v])=>v.nm+' '+(v.at||'')).join(', ')+')');
 const body=JSON.stringify({key:inbCfg.key,dev:me,title:'가족 폰 알림 시험',body:'이 알림이 보이면 가족 폰 알림이 잘 돼요'});
 try{const r=await fetch(u,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body});const t=(await r.text()).trim();
  if(/^ok\s+0/.test(t))say('⚠️ 서버는 받았는데 보낸 휴대폰이 0대예요. 받을 폰의 알림 등록이 오래돼 지워졌을 수 있어요 → 배우자 폰에서 "이 기기에서 알림 받기"를 다시 눌러 주세요.');
  else if(/^ok/.test(t))say('✅ 보냈어요 ('+t.replace('ok','').trim()+'대). 배우자 폰에 "가족 폰 알림 시험"이 떴는지 보세요.\n뜨면 서버 쪽은 정상 → 카드 알림 때 안 오면 문자를 받은 폰의 휴대폰 앱에서 "가족 폰 알림: 켜짐"인지 확인(꺼짐이면 그 폰에서 "이 폰 앱에 연결" 다시).');
  else if(t==='key')say('❌ 수신 키가 안 맞아요. Apps Script가 다른 가계부를 보고 있는지 확인해 주세요.');
  else if(t==='limit')say('❌ 오늘 보낼 수 있는 300건을 다 썼어요.');
  else if(/doPost/.test(t))say('❌ Apps Script에 가족 폰 알림 코드(doPost)가 없어요. 새 push-alarm.gs.txt를 붙여넣고 "새 배포"(또는 배포 관리 → 새 버전)를 해 주세요.');
  else say('❌ 예상 못 한 답이에요: '+t.slice(0,120)+'\n→ Apps Script를 웹 앱으로 배포할 때 "액세스: 모든 사용자"인지, 새 버전으로 배포했는지 확인해 주세요.')}
 catch(e){try{await fetch(u,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body});say('보냈지만 결과는 못 읽었어요. 배우자 폰에 "가족 폰 알림 시험"이 떴는지 보세요. 안 뜨면 Apps Script 배포(액세스: 모든 사용자·새 버전)를 확인해 주세요.')}catch(e2){say('❌ 주소에 연결하지 못했어요: '+(e2.message||e2))}}};
$('#insv').onclick=()=>{if(!inbOk())return;const u=$('#inurl').value.trim();if(u&&!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u)){toast('Apps Script 웹 앱 주소(…/exec) 형식이 아니에요.');return}INM().set({relay:u},{merge:true}).then(()=>toast('저장했어요.')).catch(inkErr)};
// 키를 바꾸면 Apps Script RELAY_KEY도 바꾸고 폰마다 다시 연결해야 함 → 바꾸기 전에 경고 (v10.7)
const KEY_WARN='수신 키를 새로 만들까요?\n\n새 키는 아래 두 곳에도 똑같이 넣어야 해요.\n① Apps Script 문자 중계 → 스크립트 속성 RELAY_KEY\n② 휴대폰마다 이 화면에서 "이 폰 앱에 연결" 다시 누르기\n\n하나라도 다르면 카드 문자가 들어오지 않아요.';
$('#inkey').onclick=()=>{if(!inbOk())return;const had=!!inbCfg.key;if(had&&!confirm(KEY_WARN))return;
 const a=new Uint8Array(18);crypto.getRandomValues(a);const k=btoa(String.fromCharCode(...a)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'');INM().set({key:k},{merge:true}).then(()=>{toast(had?'새 수신 키를 만들었어요. RELAY_KEY를 바꾸고 폰마다 "이 폰 앱에 연결"을 다시 눌러 주세요.':'수신 키를 만들었어요.')}).catch(inkErr)};
let tW=0;
$('#intest').onclick=async()=>{if(!inbOk())return;const u=relayUrl('test','test'),st=$('#inkeyi');
 if(!u){st.textContent='❗ 중계 주소를 입력하고 "저장"을 누른 뒤, 수신 키가 있는지 확인해 주세요. (위쪽 상태가 "연결 준비됨"이 되어야 해요)';toast('중계 주소와 수신 키를 먼저 저장해 주세요.');return}
 st.textContent='⏳ 테스트를 보내는 중이에요… (최대 15초)';
 try{await fetch(u,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain'},body:'연결 테스트'})}catch(e){st.textContent='❗ 보내지 못했어요: '+e.message+' · 인터넷 연결과 중계 주소를 확인해 주세요.';return}
 clearTimeout(tW);tW=setTimeout(()=>{st.textContent='❌ 테스트가 앱까지 오지 않았어요. ① 중계 주소를 브라우저에서 열어 "relay ready"가 나오는지 ② Firebase 콘솔의 Firestore 규칙이 그대로인지 ③ Apps Script 속성 RELAY_KEY가 있다면 이 앱의 수신 키와 같은지 확인해 주세요.'},15000)};
/* calendar export (.ics) so the phone calendar app can alert */
const icsEsc=t=>String(t||'').replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
const icsD=d=>d.replace(/-/g,'');
function buildIcs(){const now=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,''),L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//home-app//KO','CALSCALE:GREGORIAN','X-WR-CALNAME:우리집 관리'];let n=0;
 /* 11.71 시간을 적은 일정(e.tm)은 그 시각부터 1시간, 1시간 전 알림. 나머지는 예전처럼 종일 */if(by('e').some(i=>D[i].tm))L.push('BEGIN:VTIMEZONE','TZID:Asia/Seoul','BEGIN:STANDARD','DTSTART:19700101T000000','TZOFFSETFROM:+0900','TZOFFSETTO:+0900','TZNAME:KST','END:STANDARD','END:VTIMEZONE');
 by('e').forEach(id=>{const e=D[id];n++;
  const last=e.type==='range'?(e.end||e.start):e.start,nd=prs(last);nd.setDate(nd.getDate()+1);const tm=e.tm&&e.tm.split(':').map(Number),at=(d,h=0)=>{const x=prs(d);x.setHours(tm[0]+h,tm[1]);return icsD(ymd(x))+'T'+P(x.getHours())+P(x.getMinutes())+'00'},TZ=';TZID=Asia/Seoul:';
  L.push('BEGIN:VEVENT','UID:'+id+'@home-app','DTSTAMP:'+now,'SUMMARY:'+icsEsc((e.key?'★ ':'')+e.title),...(tm?['DTSTART'+TZ+at(e.start),'DTEND'+TZ+at(e.start,1)]:['DTSTART;VALUE=DATE:'+icsD(e.start),'DTEND;VALUE=DATE:'+icsD(ymd(nd))]));
  if(e.type==='repeat'&&e.unit==='lyear'){const R=[];for(let k=1;k<40;k++){const x=stepE(e,k);if(!x)break;R.push(tm?at(x):icsD(x))}if(R.length)L.push('RDATE'+(tm?TZ:';VALUE=DATE:')+R.join(','))}
  else if(e.type==='repeat'){const fr={day:'DAILY',week:'WEEKLY',month:'MONTHLY',year:'YEARLY'}[e.unit];const dy=+e.start.slice(8),end=e.unit==='month'&&dy>28||e.unit==='year'&&e.start.slice(5)==='02-29';
   /* 11.89 29~31일 반복: 그날이 없는 달을 건너뛰지 않고 앱(step)처럼 말일로 */L.push('RRULE:FREQ='+fr+';INTERVAL='+(e.n||1)+(end?(e.unit==='year'?';BYMONTH=2':'')+(dy===31||e.unit==='year'?';BYMONTHDAY=-1':';BYMONTHDAY='+[28,29,30].filter(d=>d<=dy).join(',')+';BYSETPOS=-1'):''))}
  const memo=[e.cat,e.memo].filter(Boolean).join(' · ');if(memo)L.push('DESCRIPTION:'+icsEsc(memo));
  if(e.key)L.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+icsEsc(e.title),'TRIGGER:-PT'+(tm?900+tm[0]*60+tm[1]+'M':'15H'),'END:VALARM');
  L.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+icsEsc(e.title),'TRIGGER:'+(tm?'-PT1H':'PT9H'),'END:VALARM','END:VEVENT')});
 L.push('END:VCALENDAR');return{text:L.join('\r\n')+'\r\n',n}}
$('#icsb').onclick=()=>{const r=buildIcs();if(!r.n){toast('내보낼 일정이 없어요.');return}dlFile(r.text,'home-schedule-'+TD()+'.ics','text/calendar');toast(r.n+'개 일정을 파일로 만들었어요.')};
const inkErr=e=>{$('#inkeyi').textContent='❌ 저장하지 못했어요 ('+(e.code||e.message)+'). Firebase 콘솔 → Firestore → 규칙에서 이 계정이 허용돼 있는지 확인해 주세요.';toast('저장 실패: '+(e.code||e.message))};
$('#dbck').onclick=async()=>{const R=$('#dbres');R.innerHTML='점검 중…';const root=fdb.collection('households').doc('main'),L=[];
 for(const c of ['data','items','backups','inbox']){try{const q=await root.collection(c).limit(500).get({source:'server'});const n=c==='backups'?q.docs.filter(d=>d.data().t).length:q.size;L.push(c+': '+n+'건'+(q.size?' · 항목 예: '+q.docs.slice(0,3).map(d=>d.id).join(', '):''))}catch(e){L.push(c+': 읽기 실패 ('+(e.code||e.message)+')')}}
 for(const d of ['backup','schema','inbox']){try{const q=await root.collection('meta').doc(d).get({source:'server'}),m=q.exists?q.data():{};
  L.push('meta/'+d+': '+(q.exists?'서버에 있음':'서버에 없음')+(d==='inbox'?' · 수신 키 '+(m.key?'저장됨':'없음')+' · 중계 주소 '+(m.relay?'저장됨':'없음'):''))}catch(e){L.push('meta/'+d+': 읽기 실패 ('+(e.code||e.message)+')')}}
 L.push('앱이 지금 쓰는 데이터 위치: households/main/'+dataCol+' ('+Object.keys(D).length+'건 불러옴)');
 {let b={};try{b=JSON.parse(localStorage.getItem('boot')||'{}')}catch(e){}const sec=x=>x==null?'-':(x/1000).toFixed(1)+'초';L.push('지난 접속 시간: 버전 확인 '+sec(b.ver)+' · 로그인 확인 '+sec(b.auth)+' · 자료 도착 '+sec(b.data)+(b.v?' (v'+b.v+')':''))}
 L.push('→ 수신 키가 "없음"이면 Firebase 콘솔의 Firestore 규칙을 확인한 뒤 "수신 키 만들기"를 다시 누르세요.');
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
