/* 휴지통(12.7, 사용자 2026-12-30): 직접 지운 것을 30일 동안 두었다가 되돌림. 설정 탭 '휴지통'
   저장: backups 컬렉션 문서 {at, nm, k, n, s} — id 'zt'+시각. t가 없어서 백업 목록에는 안 나옴. 지울 때와 한 묶음으로 저장되므로 둘 중 하나만 되는 일이 없음
   s = JSON {d:{id:지운 내용}, u:{id:[고치기 전, 고친 뒤]}} (u=같이 바뀐 것: 끝난 고정비, 풀린 연결) */
const TRDAY=30,trId0=t=>'zt'+String(Math.max(0,t)).padStart(13,'0');
const TRK={e:'일정',t:'가계부',f:'고정비',m:'별도 항목',c:'차계부',g:'가입현황',k:'카드 자동결제',l:'대출·예금'};
/* 화면에 보일 이름 */
function trNm(id,x){const k=id[0],w=n=>n>0?' '+won(n):'';if(k==='t')return(x.shop||catX(x)||'내역')+w(x.hb?x.hb.t:x.amt);if(k==='e')return x.title||'일정';
 if(k==='c')return[...new Set([].concat(x.items||x.item||[]).map(i=>typeof i==='string'?i:i&&i.nm).filter(Boolean))].join(', ')||x.memo||carNm(x.veh)+' 기록';if(k==='m')return(x.nm||'항목')+w(x.a);return x.nm||TRK[k]||'항목'}
/* f가 하는 동안 지우거나 고친 것을 모아 휴지통에 담음. main=사용자가 지운 항목 */
function trash(main,f){if(trB)return f();const M=trB=new Map();let r;try{r=holdRun(f)}finally{trB=null}
 const d={},u={};M.forEach((b,id)=>{if(!b||id[0]==='z')return;if(!D[id])d[id]=b;else if(!same(b,D[id]))u[id]=[b,JSON.parse(JSON.stringify(D[id]))]});const K=Object.keys(d);if(!K.length||!col)return r;
 const m=d[main]?main:K[0],at=Date.now(),o={at,nm:trNm(m,d[m]).slice(0,60),k:m[0],n:K.length,s:JSON.stringify({d,u})};
 const id=trId0(at)+'_'+Math.random().toString(36).slice(2,6);svAdd(id,b=>b.set(BKS().doc(id),o),{nm:'휴지통'});return r}
/* 같이 바뀐 항목 되돌리기: 지울 때 바뀐 칸만, 그 뒤에 또 고친 칸은 지금 것을 그대로 */
function trBack(b,a,now){const o={...now};new Set([...Object.keys(b),...Object.keys(a)]).forEach(k=>{if(same(b[k],a[k]))return;
  if(same(now[k],a[k])){if(b[k]===undefined)delete o[k];else o[k]=b[k]}
  else if(isMap(now[k])&&isMap(b[k]||{})&&isMap(a[k]||{})){const p=b[k]||{},q=a[k]||{},n={...now[k]};new Set([...Object.keys(p),...Object.keys(q)]).forEach(j=>{if(!same(p[j],q[j])&&same(n[j],q[j])){if(p[j]===undefined)delete n[j];else n[j]=p[j]}});o[k]=n}});return o}
/* 되돌린 뒤 연결이 한쪽만 남지 않게: 짝이 없어졌거나 그 사이 다른 것과 이어졌으면 연결만 비움 */
function trLinks(ids){const cut=(id,k,v)=>{const o={...D[id]};if(v===undefined)delete o[k];else o[k]=v;persist(id,o)};
 ids.forEach(id=>{const x=D[id],k=id[0],on=i=>i&&D[i];if(!x)return;
  if(k==='g'||k==='l'){const q=k==='g'?'gs':'ls';if(x.fx&&!(on(x.fx)&&D[x.fx][q]===id))cut(id,'fx','')}
  if('gkl'.includes(k)&&x.ev&&!on(x.ev))cut(id,'ev','');if(k==='g'&&x.rv&&!on(x.rv))cut(id,'rv','');
  if(k==='f'){if(x.gs&&!(on(x.gs)&&D[x.gs].fx===id))cut(id,'gs');if(x.ls&&!(on(x.ls)&&D[x.ls].fx===id))cut(id,'ls')}
  if(k==='e'&&x.sub&&!(on(x.sub)&&D[x.sub].ev===id))cut(id,'sub')})}
function trRestore(id,h){let o;try{o=JSON.parse(h.s)}catch(e){toast('되돌리지 못했어요.');return}const K=Object.keys(o.d),had=K.filter(k=>D[k]);
 holdRun(()=>{K.forEach(k=>{if(!D[k])persist(k,o.d[k])});Object.entries(o.u||{}).forEach(([k,[b,a]])=>{if(!D[k])return;const v=trBack(b,a,D[k]);if(!same(v,D[k]))persist(k,v)});trLinks([...K,...Object.keys(o.u||{})]);
  svAdd(id,b=>b.delete(BKS().doc(id)),{nm:h.nm})});
 toast(had.length===K.length?'이미 있는 항목이에요.':'되돌렸어요 · '+h.nm)}
/* 30일이 지난 것 지우기: 휴지통을 펼칠 때와 일주일에 한 번 백업을 정리할 때 */
async function trPurge(){try{const f=firebase.firestore.FieldPath.documentId(),z=await BKS().where(f,'>=','zt').where(f,'<',trId0(Date.now()-TRDAY*864e5)).limit(200).get();const L=z.docs.filter(d=>d.id.startsWith('zt')&&d.data().at<Date.now()-TRDAY*864e5);if(!L.length)return;const bt=fdb.batch();L.forEach(d=>bt.delete(d.ref));await bt.commit()}catch(e){}}
let trOn=false,trDocs=[];
function trDraw(){const L=$('#trl'),X=$('#trx');delete X.dataset.arm;X.textContent='휴지통 비우기';X.classList.toggle('hide',!trDocs.length);if(!trDocs.length){L.replaceChildren(mk('div','empty','휴지통이 비어 있어요.'));return}
 L.replaceChildren(...trDocs.map(({id,h})=>{const r=mk('div','item'),w=mk('div','it'),b=mk('button','','되돌리기'),left=Math.max(1,Math.ceil((h.at+TRDAY*864e5-Date.now())/864e5));w.append(mk('b','',h.nm||'항목'),mk('div','tag',(TRK[h.k]||'항목')+(h.n>1?' '+h.n+'건':'')+' · '+fdt(h.at).slice(5,10)+' 지움 · '+left+'일 남음'));
  b.onclick=()=>{b.disabled=true;trRestore(id,h)};r.append(w,b);return r}))}
/* 목록은 펼칠 때만 받음(앱을 열 때는 읽지 않음) */
function trShow(){if(!col||!bkInit){$('#trl').replaceChildren(mk('div','empty','서버와 연결되면 휴지통이 보여요.'));return}if(trOn){trDraw();return}trOn=true;$('#trl').replaceChildren(mk('div','empty','휴지통을 여는 중…'));trPurge();
 const f=firebase.firestore.FieldPath.documentId();offs.push(()=>{trOn=false;trDocs=[];trDraw()},BKS().where(f,'>=','zt').where(f,'<','zu').onSnapshot(s=>{trDocs=s.docs.filter(d=>d.id.startsWith('zt')).map(d=>({id:d.id,h:d.data()})).filter(d=>d.h.at>Date.now()-TRDAY*864e5).sort((a,b)=>b.h.at-a.h.at);trDraw()},()=>{trOn=false;$('#trl').replaceChildren(mk('div','empty','휴지통을 불러오지 못했어요.'))}))}
$('#stg [data-p="stp-trs"]').addEventListener('click',()=>{if(!$('#stp-trs').classList.contains('hide'))trShow()});
$('#trx').onclick=()=>{const X=$('#trx');if(!X.dataset.arm){X.dataset.arm='1';X.textContent='정말 비우기? (되돌릴 수 없어요)';setTimeout(()=>{delete X.dataset.arm;X.textContent='휴지통 비우기'},4000);return}
 delete X.dataset.arm;const L=trDocs.slice();for(let i=0;i<L.length;i+=400){const bt=fdb.batch();L.slice(i,i+400).forEach(d=>bt.delete(BKS().doc(d.id)));bt.commit().catch(e=>toast('비우지 못했어요: '+(e.code||e.message)))}toast('휴지통을 비웠어요.')};
