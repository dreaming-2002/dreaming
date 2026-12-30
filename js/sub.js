/* 가입현황 탭(보험·통신·구독, 카드 자동결제, 자산·대출, 서로 연동) */
const SC=['보험','통신·인터넷','구독','렌탈·멤버십','기타'];
const SCC={'보험':'#2563EB','통신·인터넷':'#16A34A','구독':'#7C3AED','렌탈·멤버십':'#EA580C','기타':'#64748B'};
const cardEnd=x=>ymd(new Date(+x.exp.slice(0,4),+x.exp.slice(5,7),0));
/* 11.70 '변경 완료' ✓ = k.ok[이름]: 누른 날짜(예전 자료는 true). 이번 만료 1년 안에 누른 것만 이번 만료의 완료로 보고, 그 밖은 누른 뒤 90일만 ✓로 보임
   → 새 유효기간으로 바꾼 카드도 다음 만료 때 다시 알림. 유효기간을 고쳐 저장하면 true는 그날 날짜로 바뀜(js/sheet.js) */
const kOk=(x,n)=>{const v=(x.ok||{})[n];return !!v&&(v===true||dd(cardEnd(x),v)<=365||dd(TD(),v)<=90)};
/* v11.16 카드 자동결제(k) ↔ 가계부 카드 연결: k.fc = 가계부 카드 항목(f, g:'card') id, '-'=연결 안 함, 없으면 카드사 이름으로 짐작(그 카드사 카드가 하나일 때만).
   가계부에서 그 카드로 내는 고정비(f.pc)는 자동결제 사용처에 자동으로 보임(저장 안 함 → 쓰기 없음) */
const cardLive=i=>!(D[i].en&&D[i].en<TD().slice(0,7));
const kGuess=nm=>{const k=coKey(nm);if(!k)return'';const C=by('f').filter(i=>D[i].g==='card'&&cardLive(i)&&itCo(D[i])===k);return C.length===1?C[0]:''};
const kCard=x=>x.fc==='-'?'':x.fc&&D[x.fc]&&D[x.fc].g==='card'?x.fc:kGuess(x.nm);
const kFx=cid=>cid?by('f').filter(i=>{const f=D[i];return f.g!=='card'&&!f.cyo&&f.pc===cid&&cardLive(i)}).map(i=>({id:i,nm:fxNm(i)})).sort((a,b)=>a.nm.localeCompare(b.nm)):[];
/* v11.18 건별 연결: k.fx = 이 카드로 내는 고정비 id 목록(같은 KB 청구라도 내 카드·가족카드가 다르니 하나씩 고름). 없으면(11.16 저장분) 다른 카드가 고르지 않은 것 전부 */
const kFxIds=x=>Array.isArray(x.fx)?x.fx:null;
const kClaim=skip=>{const S=new Set();by('k').forEach(i=>{if(i===skip)return;const L=kFxIds(D[i]);if(L)L.forEach(f=>S.add(f))});return S};
const kLinked=(x,id)=>{const cid=kCard(x),L=kFxIds(x);if(L)return L.filter(i=>D[i]&&D[i].g!=='card'&&cardLive(i)).map(i=>({id:i,nm:fxNm(i)}));const c=kClaim(id);return kFx(cid).filter(o=>!c.has(o.id))};
const kId=x=>x.id||by('k').find(i=>D[i]===x)||'';
const kAuto=x=>{const own=new Set(x.items||[]);return kLinked(x,kId(x)).filter(o=>!own.has(o.nm))};
const kItems=x=>[...(x.items||[]),...kAuto(x).map(o=>o.nm)];
/* 카드로 내는 고정비 중 어느 카드 자동결제에도 연결 안 된 것 → '등록' 줄 */
const kUsed=()=>{const S=new Set();by('k').forEach(i=>kLinked(D[i],i).forEach(o=>S.add(o.id)));return S};
const kSug=()=>{const U=kUsed();return by('f').filter(i=>D[i].g==='card'&&cardLive(i)).map(i=>({id:i,L:kFx(i).filter(o=>!U.has(o.id))})).filter(o=>o.L.length).map(o=>({...o,n:o.L.length,has:by('k').some(k=>kCard(D[k])===o.id)}))};
function kAdd(cid){openSheet('cd');const c=D[cid];$('#fn').value=coNm(itCo(c))||c.nm;$('#cdf').value=cid;cdAuto()}
function cdFill(e){const S=$('#cdf');S.innerHTML='';const o=mk('option','','연결 안 함');o.value='-';S.appendChild(o);
 cardFx().forEach(i=>{const x=mk('option','',D[i].nm+(cardLive(i)?'':' (끝남)'));x.value=i;S.appendChild(x)});S.value=(e?kCard(e):'')||'-'}
/* 입력창: 고른 가계부 카드의 고정비를 체크 목록으로. 편집이면 지금 연결된 것, 새 카드면 아직 아무 카드에도 연결 안 된 것이 체크됨 */
function cdAuto(){const W=$('#cdfl');W.innerHTML='';const cid=$('#cdf').value==='-'?'':$('#cdf').value,L=kFx(cid),e=edId&&D[edId];
 if(!cid){$('#cdai').textContent='';return}
 if(!L.length){$('#cdai').textContent='가계부에서 이 카드로 내는 고정비가 아직 없어요. 고정비 입력창 \'납부 방법\'에서 이 카드를 고르면 여기서 고를 수 있어요.';return}
 $('#cdai').textContent='이 카드로 내는 것만 체크하세요 (가족카드 등 다른 카드 것은 빼기)';
 const same=e&&kCard(e)===cid,on=new Set((same?kLinked(e,edId):[]).map(o=>o.id)),U=kUsed(),nm={};if(!same)L.forEach(o=>{if(!U.has(o.id))on.add(o.id)});
 by('k').forEach(i=>{if(i!==edId)kLinked(D[i],i).forEach(o=>nm[o.id]=D[i].nm)});
 L.forEach(o=>{const f=D[o.id],v=curV(f,TD().slice(0,7))||(f.h||[])[0],r=mk('label','cdfi'),c=mk('input');c.type='checkbox';c.value=o.id;c.checked=on.has(o.id);
  r.append(c,mk('span','',o.nm),mk('small','',(nm[o.id]&&!on.has(o.id)?nm[o.id]+' · ':'')+(v?won(v.a):'')));W.appendChild(r)})}
function rCardAl(){const t=TD(),A=$('#alerts'),L=by('k').map(i=>({id:i,x:D[i]})).map(o=>({...o,d:dd(cardEnd(o.x),t)})).filter(o=>o.d<=90&&!(kItems(o.x).length&&kItems(o.x).every(n=>kOk(o.x,n)))).sort((a,b)=>a.d-b.d);if(!L.length)return;
 const w=mk('div','alert');w.appendChild(mk('b','','💳 카드 유효기간이 다가와요 · 자동결제 변경이 필요해요'));
 L.forEach(({id,x,d})=>{const r=mk('div','arow'),s=mk('span','',x.nm);s.appendChild(mk('small','',(d<0?'유효기간 지남':'D-'+d)+' · 변경 완료 '+kItems(x).filter(n=>kOk(x,n)).length+'/'+kItems(x).length));const b=mk('button','','확인');b.onclick=()=>{sgv='cd';cgo=id;setView('sub')};r.append(s,b);w.appendChild(r)});A.appendChild(w)}
function rCards(){const t=TD();$('#add').textContent='+ 카드 추가';
 const K=by('k').map(i=>({id:i,...D[i]})).sort((a,b)=>a.exp<b.exp?-1:1),nx=K[0];
 $('#cm2').textContent=nx?(()=>{const d=dd(cardEnd(nx),t);return d<0?'유효기간 지남':'D-'+d})():'-';$('#cs1').textContent=K.length+'장';$('#cs2').textContent=K.reduce((s,x)=>s+kItems(x).length,0)+'곳';
 const L=$('#cdl');L.innerHTML='';{const S=kSug();if(S.length){const w=mk('div','card ksug');w.appendChild(mk('b','','어느 카드인지 안 정한 자동이체가 있어요'));w.appendChild(mk('small','','카드를 등록하면 유효기간 전에 바꿀 자동이체를 알려 드려요.'));S.forEach(o=>{const r=mk('div','arow'),b=mk('button','','등록');r.appendChild(mk('span','',D[o.id].nm+' · '+(o.has?'연결 안 된 ':'')+'고정비 '+o.n+'건'));b.onclick=()=>kAdd(o.id);r.appendChild(b);w.appendChild(r)});L.appendChild(w)}}
 if(!K.length&&!kSug().length)L.appendChild(mk('div','empty','+ 카드 추가로 자동결제가 걸린 카드를 등록해 보세요. (카드 번호는 입력하지 않아요)'));
 K.forEach(x=>{const d=dd(cardEnd(x),t),k=tile(d<=30?'#DC2626':d<=90?'#EA580C':'#16A34A'),open=cgo===x.id,IT=kItems(x),done=IT.filter(n=>kOk(x,n)).length,au=new Set(kAuto(x).map(o=>o.nm));k.classList.add('big');
  const top=mk('div','trow2'),eb=mk('button','','수정');eb.onclick=()=>openSheet('cd',x.id);top.append(mk('b','',x.nm),eb);k.appendChild(top);
  k.appendChild(mk('div','tbig'+(d<=30?' late':''),d<0?'유효기간 지남':'D-'+d));k.appendChild(mk('small','','유효기간 '+x.exp.replace('-','.')+' 말일까지 · 변경 완료 '+done+'/'+IT.length));
  const ls=mk('div','tls');IT.forEach(nm=>{const ok=kOk(x,nm),r=mk('div','tli ckr');r.append(mk('i','uck'+(ok?' on':''),ok?'✓':''),mk('span','',nm));if(au.has(nm))r.appendChild(mk('small','kfx','가계부'));r.onclick=()=>{const o=JSON.parse(JSON.stringify(x));delete o.id;o.ok=o.ok||{};if(ok)delete o.ok[nm];else o.ok[nm]=TD();persist(x.id,o)};ls.appendChild(r)});k.appendChild(ls);
  const gb=mk('button','',open?'변경 절차 닫기':'변경 절차 보기');gb.onclick=()=>{cgo=open?'':x.id;rCards()};k.appendChild(gb);
  if(open){const g=mk('div','guide');['새 카드(갱신 카드)를 받으면 카드사 앱이나 전화로 사용 등록(활성화)을 하세요.','유효기간만 바뀌고 카드번호는 그대로인 경우도 있고, 번호까지 바뀌는 경우도 있어요. 카드사에 확인해 주세요.','위 자동결제 등록처를 하나씩 열어서 결제수단(카드 정보)을 새 정보로 바꾸고, 바꾼 곳은 눌러서 ✓ 표시하세요.','모두 바꾼 뒤 다음 결제일에 정상적으로 결제되는지 확인하세요.','이전 카드는 자동결제가 남아 있지 않은지 확인한 뒤 해지하거나 폐기하세요.'].forEach((tx,i)=>g.appendChild(mk('div','',(i+1)+'. '+tx)));k.appendChild(g)}
  L.appendChild(k)})}
function rSubAll(){if(SGM[sgv])sgv=SGM[sgv];const f=sgv!=='all';
 $$('#sg button').forEach(b=>b.classList.toggle('on',b.dataset.sg===(f?'f':'all')));
 const cf=$('#sgf');cf.classList.toggle('hide',!f);cf.innerHTML='';if(f)FLD.forEach(x=>{const b=mk('button',x.k===sgv?'on':'',x.nm);b.onclick=()=>{sgv=x.k;sf='전체';sgSave();render()};cf.appendChild(b)});
 $('#subo').classList.toggle('hide',f);$('#suba').classList.toggle('hide',!(sgv==='ins'||sgv==='tel'));$('#subc').classList.toggle('hide',sgv!=='cd');$('#subl').classList.toggle('hide',sgv!=='ln');
 if(!f){rOv();$('#add').textContent='+ 추가'}else if(sgv==='cd')rCards();else if(sgv==='ln'){rLoan();$('#add').textContent='+ 대출·예금 추가'}else{rSub();$('#add').textContent=sgv==='ins'?'+ 보험 추가':'+ 통신·구독 추가'}}
/* 11.57 통신·구독 아이콘 */
const subIc=x=>{const c=x.cat||'',n=x.nm||'';return /통신|인터넷/.test(c)?(/인터넷|와이파이|TV/i.test(n)?'🌐':'📱'):/구독/.test(c)?'▶️':/렌탈|멤버/.test(c)?(/멤버/.test(n+(/렌탈/.test(c)?'':c))?'🎫':'🚰'):'📦'};
function rSub(){const t=TD(),F=FLD.find(x=>x.k===sgv)||FLD[0],A=by('g').map(i=>({id:i,...D[i]})).filter(x=>F.cats.includes(SC.includes(x.cat)?x.cat:'기타')),B=A.filter(x=>sf==='전체'||(F.k==='ins'?whoOf(x)===sf:x.cat===sf)),up=A.filter(x=>x.en&&x.en>=t).sort((a,b)=>a.en<b.en?-1:1)[0];
 {/* 11.76 한 줄에 다 보이게 짧게 */const Y=yrTx(A),sh=t=>Y&&t.length>7?t.slice(0,6)+'…':t;$('#sml').textContent=[Y,up?(Y?'만기 ':'가까운 만기 ')+sh(up.nm)+' '+(Y?+up.en.slice(5,7)+'/'+(+up.en.slice(8)):sd2(up.en)):''].filter(Boolean).join(' · ')||F.nm+' 월 납부 합계'};$('#smt').textContent=F.nm;$('#sm').textContent=won(A.reduce((s,x)=>s+gMon(x),0));$('#sc1').textContent=A.length+'건';
 if(up){const d=dd(up.en,t);$('#sn').textContent=dLb(d)}else $('#sn').textContent='-';
 const isI=F.k==='ins',cs=isI?whoList(A):SC.filter(c=>A.some(x=>x.cat===c)),cf=$('#sf');cf.innerHTML='';cf.classList.toggle('hide',cs.length<2);if(cs.length>1)['전체',...cs].forEach(c=>{const b=mk('button',c===sf?'on':'',(isI?whoNm(c):c)||'미지정');if(isI&&c!=='전체')b.style.setProperty('--c',whoC(c)),b.classList.add('whob');b.onclick=()=>{sf=c;rSub()};cf.appendChild(b)});
 const L=$('#sl');L.innerHTML='';if(!B.length)L.appendChild(mk('div','empty',F.k==='ins'?'+ 보험 추가로 가입한 보험을 등록해 보세요.':'+ 통신·구독 추가로 통신·인터넷, 구독, 렌탈 내역을 등록해 보세요.'));
  if(isI&&B.length)L.appendChild(phLegend());
 (isI?whoList(B):SC).forEach(c=>{const G=B.filter(x=>isI?whoOf(x)===c:(SC.includes(x.cat)?x.cat:'기타')===c).sort(isI?insSort:telSort);if(!G.length)return;
  const sm=G.length+'건 · '+sumTx(G),c0=isI?'보험':c,gr=mk('div','tg1');let box=L;
  if(isI){box=mk('div','whog');box.style.setProperty('--c',whoC(c));const h=mk('div','whoh');h.append(mk('span','whoa',(whoNm(c)||'?').slice(0,1)),mk('b','',whoNm(c)||'피보험자 미지정'),mk('small','',sm));box.appendChild(h);L.appendChild(box)}
  else L.appendChild(mk('div','dh',(isI?'🏷 ':'')+(c||'기타')+' · '+sm));
  G.forEach(x=>{const ph=insPh(x,false),k=tile(ph?ph.c:SCC[c0],()=>openSheet('sub',x.id)),LB=mk('div','rl'),RB=mk('div','rr');k.classList.add('row');if(isI)k.classList.add('nost');else{k.classList.add('uic');k.appendChild(icS(subIc(x)))}k.append(LB,RB);LB.appendChild(mk('div','tn',x.nm));RB.appendChild(mk('div','tbig',gAmtTx(x)));if(isYr(x))RB.appendChild(mk('small','',yrPayTx(x)));
   const m1=[x.co,gPayTx(x),x.st?'가입 '+sd2(x.st):''].filter(Boolean).join(' · ');if(m1)LB.appendChild(mk('small','',m1));{const t2=insTx(x.ins);if(t2)LB.appendChild(mk('small','tg',t2))}{const cm=TD().slice(0,7),c=x.fx&&D[x.fx]&&cfV(x.fx,cm);if(c)LB.appendChild(mk('small','tg','✓ '+mmOf(cm)+'월 '+(c.pt?ptTx(c):(c.b?'통장 출금':'결제')+' 확인'+(c.a!=null&&c.a!==gAmt(x)?' · 실제 '+won(c.a):''))))}if(ph)LB.appendChild(phChip(ph));if(x.fx&&D[x.fx]||x.ev&&D[x.ev])LB.appendChild(lkPills('sub',x.id));if(x.fx&&D[x.fx]){{const hh=lkHist(D[x.fx]);if(hh)LB.appendChild(hh)}}
   if(x.en){const d=dd(x.en,t);RB.appendChild(mk('small',d<=90?'late':'','만기 '+sd2(x.en)+' · '+(d<0?'만료':d===0?'D-day':'D-'+d)))}
   gr.appendChild(k)});box.appendChild(gr)})}
const LNC={loan:'#DC2626',save:'#16A34A',dep:'#0891B2',asset:'#7C3AED'},LNN={loan:'대출',save:'적금',dep:'예금',asset:'기타 자산'};
const lnN=(a,b)=>{const[y1,m1]=a.slice(0,7).split('-').map(Number),[y2,m2]=b.slice(0,7).split('-').map(Number);return(y2-y1)*12+(m2-m1)};
/* 11.68 적금 납입 횟수: 만기일은 마지막 납입이 아니라 그 다음 달(6/15 가입 24개월 → 만기 6/15, 납입은 5월까지 24번). 예전엔 만기 달까지 한 번 더 세서 만기 금액이 한 달치 많았음 */
const svN=x=>x.s&&x.e?Math.max(1,lnN(x.s,x.e)+(x.e.slice(8)>x.s.slice(8)?1:0)):0;
/* 11.90 가계부에서 마지막으로 나가는 달: 적금은 만기 전달(svN), 대출은 만기 달. 자산·대출 ↔ 고정비를 잇는 곳은 모두 이것을 쓸 것 */
const lnEn=l=>!l.e?'':l.k==='save'&&l.s?ymAdd(l.s.slice(0,7),svN(l)-1):l.e.slice(0,7);
/* 고정비 종료월을 en으로 고쳤을 때의 만기일: 만기일의 '일'은 그대로, 바뀐 달수만큼 옮김 */
const lnEnd=(l,en)=>{if(!l.e)return fxDay(en,31);const mv=(e,n)=>fxDay(ymAdd(e.slice(0,7),n),+l.e.slice(8)),e=mv(l.e,lnN(lnEn(l),en)),n=lnN(lnEn({...l,e}),en);return n?mv(e,n):e};
const lnTax=x=>x.tx==='n'?0:x.tx==='p'?.095:.154;
/* 11.76 대출 잔액 자동 계산(사용자 2026-12-26: 원리금균등이면 잔액이 저절로 줄어야): 저장하지 않고 볼 때마다 계산 — 쓰기 없음.
   기준은 직접 넣은 잔액 l.b와 그 날짜 l.bd(그 뒤 납부일마다), 잔액을 안 넣었으면 대출 원금과 시작일(다음 달부터 납부로 봄).
   납부일(쉬는 날이면 다음 영업일)이 될 때마다 이자 = 잔액×금리/12, 원금 = 그 달 상환액 − 이자. 원금균등은 매달 같은 원금, 만기일시는 그대로.
   그 달 상환액은 연결된 가계부 고정비의 그 달 금액(금리가 바뀌어도 지난 달은 그대로) */
function lnRun(x,b,from,y0,t,pay,N){const r=(x.r||0)/1200,mt=x.mt||'원리금균등';if(mt==='만기일시'||!(b>0))return b;
 const d=x.pd||(x.s?+x.s.slice(8):1),f=x.fx&&D[x.fx],y1=t.slice(0,7),ye=x.e?x.e.slice(0,7):'9999-12',left=x.e?Math.max(1,lnN(from,x.e)):0,eq=mt==='원금균등'?(x.p&&x.s&&x.e?x.p/Math.max(1,lnN(x.s,x.e)):left?b/left:0):0;
 for(let ym=y0,n=0;ym<=y1&&ym<=ye&&b>0&&(!N||n<N);ym=ymAdd(ym,1)){const q=bizDay(x.fx||'',ym,d),day=q.nx||fxDay(ym,q.d);if(day<=from)continue;if(day>t)break;n++;
  const c=f&&cfV(x.fx,ym),v=f&&curV(f,ym),p=c&&c.a>0?c.a:v?v.a:pay;b=Math.max(0,b-Math.max(0,eq||p-Math.round(b*r)))}
 return x.e&&t>=x.e&&b<pay?0:b}
/* 잔액 날짜(bd)가 없는 예전 대출: 넣어 둔 잔액이 지금도 맞는지 한 번만 물어보고 그 뒤로 자동 */
const lnAsk=x=>x.k==='loan'&&x.b>0&&!x.bd&&x.mt!=='만기일시'&&!(x.e&&TD()>x.e);
function rLnAl(){if(!loaded||!(view==='sub'||view==='led'))return;const L=by('l').filter(i=>lnAsk(D[i]));if(!L.length)return;
 const w=mk('div','alert');w.appendChild(mk('b','','🏦 대출 잔액이 지금 맞나요?'));w.appendChild(mk('div','tag','한 번만 확인하면 납부일마다 원금만큼 저절로 줄어들어요.'));
 L.forEach(i=>{const x=D[i],r=mk('div','arow'),ok=mk('button','',x.r==null?'안 할래요':'맞아요'),fix=mk('button','',x.r==null?'금리 넣기':'고치기');r.appendChild(mk('span','',x.nm+' '+won(x.b)+(x.r==null?' · 금리가 없어요':'')));
  ok.onclick=()=>{persist(i,{...D[i],bd:TD()});toast(x.r==null?'잔액을 그대로 둘게요.':'다음 납부일부터 잔액이 저절로 줄어들어요.')};fix.onclick=()=>openSheet('ln',i);r.append(ok,fix);w.appendChild(r)});$('#alerts').appendChild(w)}
function lnCalc(x,t){t=t||TD();const o={val:0,debt:0,pay:0,intr:0,est:false,left:null,prog:null,full:0,paid:0},r=(x.r||0)/1200;
 if(x.k==='loan'){const P=x.p||0,n=(x.s&&x.e)?Math.max(1,lnN(x.s,x.e)):0,mt=x.mt||'원리금균등';
  let pay=x.pay||0,pr=0;/* 원금균등일 때 매달 같은 원금 */if(!pay&&P&&n){if(mt==='원금균등')pr=P/n;pay=mt==='원금균등'?P/n+P*r:mt==='만기일시'?P*r:(r?P*r/(1-Math.pow(1+r,-n)):P/n)}
  if(!pay&&x.b>0&&x.e){const m=Math.max(1,lnN(x.bd||t,x.e));if(mt==='원금균등')pr=x.b/m;pay=mt==='원금균등'?x.b/m+x.b*r:mt==='만기일시'?x.b*r:r?x.b*r/(1-Math.pow(1+r,-m)):x.b/m}
  let bal;if(x.b!=null)bal=x.bd&&x.r!=null?lnRun(x,x.b,x.bd,prevYm(x.bd.slice(0,7)),t,pay,0):x.b;else{o.est=true;bal=P&&x.s?lnRun(x,P,fxDay(x.s.slice(0,7),31),ymAdd(x.s.slice(0,7),1),t,pay,n):P}
  bal=Math.max(0,Math.round(bal));if(pr)pay=Math.min(bal,pr)+bal*r;/* 11.91 원금균등은 이자가 줄어 매달 조금씩 덜 냄(예전엔 첫 달 금액 그대로) */o.debt=bal;o.pay=Math.round(pay);o.intr=Math.round(bal*r);o.prin=x.r==null||mt==='만기일시'?0:Math.min(bal,Math.max(0,Math.round(mt==='원금균등'&&P&&n?P/n:o.pay-o.intr)));o.prog=P?Math.max(0,Math.min(1,(P-bal)/P)):null}
 else if(x.k==='save'){const m=x.pay||0,n=svN(x),el=x.s?lnN(x.s,t):0,paid=x.s&&t>=x.s?Math.min(n||9999,el+(!el||+t.slice(8)>=(x.pd||+x.s.slice(8))?1:0)):0,tx=lnTax(x),i1=m*r*paid*(paid+1)/2,i2=n?m*r*n*(n+1)/2:0;o.paid=paid;o.tx=tx;o.val=Math.round(m*paid+i1*(1-tx));o.pay=m;o.est=true;o.full=n?Math.round(m*n+i2*(1-tx)):0;o.int=Math.round(i2);o.tax=Math.round(i2*tx);o.prog=n?Math.min(1,paid/n):null}
 else if(x.k==='dep'){const P=x.p||0,yrs=x.s?Math.max(0,dd(t,x.s))/365:0,tot=(x.s&&x.e)?Math.max(0,dd(x.e,x.s))/365:0,e=tot?Math.min(yrs,tot):yrs,tx=lnTax(x),i2=P*r*12*tot;o.tx=tx;o.val=Math.round(P+P*r*12*e*(1-tx));o.est=true;o.full=Math.round(P+i2*(1-tx));o.int=Math.round(i2);o.tax=Math.round(i2*tx);o.prog=tot?Math.min(1,yrs/tot):null}
 else o.val=x.b||0;
 o.left=x.e&&x.k!=='asset'?Math.max(0,lnN(t,x.e)):null;o.end=!!x.e&&x.k!=='asset'&&t>x.e;/* 11.68 만기가 지나면 매달 나가는 돈에서 뺌 */return o}
function lnOpen(e){setLn(e?e.k:'loan');$('#lnn').value=e?e.nm:'';$('#lnc').value=e&&e.co||'';$('#lnp').value=e&&e.p!=null?e.p:'';{const v=e&&e.b!=null?(e.k==='loan'?lnCalc(e).debt:e.b):'';$('#lnb').value=v;lnB0=v}$('#lnr').value=e&&e.r!=null?e.r:'';$('#lnm').value=e&&e.mt||'원리금균등';$('#lns').value=e&&e.s||'';$('#lne').value=e&&e.e||'';$('#lnpay').value=e&&e.pay!=null?e.pay:'';$('#lntx').value=e&&e.tx||'g';$('#lnev').checked=e?!!e.ev:(lnK!=='asset');$('#lnfx').checked=e?!!(e.fx&&D[e.fx]):(lnK==='loan'||lnK==='save');$('#lnpd').value=e&&e.pd||'';lnYN()}
let lnK='loan',lnB0='';/* 11.76 창을 열 때 보여 준 잔액(그대로 저장하면 기준을 안 바꿈) */
/* 저장할 잔액과 기준 날짜: 잔액도 조건도 그대로면 예전 기준 유지, 하나라도 바뀌면 오늘 잔액부터 새로 */
function lnBase(doc,o,b){if(o&&o.k==='loan'&&o.b!=null&&o.bd&&b===+lnB0&&['r','pay','mt','pd','e','p','s'].every(k=>(o[k]||'')===(doc[k]||''))){doc.b=o.b;doc.bd=o.bd}else{doc.b=b;doc.bd=TD()}}
function setLn(k){lnK=k;$$('#lnk button').forEach(b=>b.classList.toggle('on',b.dataset.k===k));$$('#g-ln [data-for]').forEach(el=>el.classList.toggle('hide',!el.dataset.for.split(' ').includes(k)));$('#lnpl').textContent=k==='dep'?'예치금(원)':'대출 원금 (처음 받은 금액)';$('#lnbh').classList.toggle('hide',k!=='loan');$('#lnbl').textContent=k==='asset'?'현재 가치(원)':'현재 잔액 (비우면 자동 추정)';$('#lnpayl').textContent=k==='save'?'월 납입액(원)':'월 상환액 (비우면 자동 계산)';if(!edId){$('#lnev').checked=k!=='asset';$('#lnfx').checked=(k==='loan'||k==='save')}lnYN()}
function lnYN(){const a=$('#lnev').checked,b=$('#lnfx').checked;$('#lnevt').textContent='일정 연동 (만기일 ★) '+(a?'Y':'N');$('#lnfxt').textContent='가계부 연동 (월 상환·납입) '+(b?'Y':'N')}
function rLoan(){const t=TD(),A=by('l').map(i=>({id:i,...D[i]})).map(x=>({x,c:lnCalc(x,t)})),sum=(f)=>A.reduce((s,o)=>s+f(o),0);
 const dp=sum(o=>o.x.k==='save'||o.x.k==='dep'?o.c.val:0),db=sum(o=>o.c.debt),pm=sum(o=>o.x.k==='loan'&&!o.c.end?o.c.pay:0);
 $('#ln2').textContent=won(dp);$('#ln3').textContent=won(db);$('#ln4').textContent=won(pm);
 const L=$('#lnl');L.innerHTML='';if(!A.length){L.appendChild(mk('div','empty','+ 자산·대출 추가로 대출, 적금, 예금, 보증금 등을 등록해 보세요.'));return}
 ['loan','save','dep','asset'].forEach(k=>{const G=A.filter(o=>o.x.k===k).sort((a,b)=>(a.x.e||'9')<(b.x.e||'9')?-1:1);if(!G.length)return;
  L.appendChild(mk('div','dh',LNN[k]+' · '+G.length+'건 · '+won(G.reduce((s,o)=>s+(k==='loan'?o.c.debt:o.c.val),0))));const gr=mk('div','tg1');
  G.forEach(({x,c})=>{const tl=tile(LNC[k],()=>openSheet('ln',x.id)),LB=mk('div','rl'),RB=mk('div','rr');tl.classList.add('row');tl.append(LB,RB);LB.appendChild(mk('div','tn',x.nm));
   const m1=[x.co,x.r!=null?'연 '+x.r+'%':'',k==='loan'?x.mt||'원리금균등':''].filter(Boolean).join(' · ');if(m1)LB.appendChild(mk('small','',m1));
   if(c.prog!=null){const bar=mk('div','');bar.style.cssText='height:6px;border-radius:3px;background:color-mix(in srgb,'+LNC[k]+' 18%,transparent);margin-top:4px;max-width:180px';const i=mk('i');i.style.cssText='display:block;height:100%;border-radius:3px;background:'+LNC[k]+';width:'+Math.round(c.prog*100)+'%';bar.appendChild(i);LB.appendChild(bar);LB.appendChild(mk('small','',(k==='loan'?'상환 ':'진행 ')+Math.round(c.prog*100)+'%'+(c.end||c.left==null?'':' · '+(c.left?(c.left>=12?Math.floor(c.left/12)+'년 ':'')+(c.left%12?c.left%12+'개월 ':'')+'남음':'이번 달 만기'))))}
   {const na=[];if(k!=='asset'&&!(x.ev&&D[x.ev]))na.push('📅 일정 연동 N');if((k==='loan'||k==='save')&&!(x.fx&&D[x.fx]))na.push('🔗 가계부 연동 N');const pw=lkPills('ln',x.id,na);if(pw.childNodes.length)LB.appendChild(pw)}
   const main=k==='loan'?c.debt:c.val;RB.appendChild(mk('div','tbig',won(main)));
   if(k==='loan'){if(!c.end){RB.appendChild(mk('small','',(c.est?'추정 잔액 · ':'')+'월 상환 '+won(c.pay)));RB.appendChild(mk('small','','이자 약 '+won(c.intr)+(c.prin?' · 원금 약 '+won(c.prin):'')))}}
   else if(k==='save'){if(!c.end)RB.appendChild(mk('small','','월 '+won(c.pay)+' 납입'));if(c.full){RB.appendChild(mk('small','','만기 '+(c.int?'세후 약 ':'원금 ')+won(c.full)));if(c.int)RB.appendChild(mk('small','','이자 '+won(c.int)+(c.tax?' − 세금 '+won(c.tax):x.tx==='n'?' · 비과세':'')))}}
   else if(k==='dep'&&c.full){RB.appendChild(mk('small','','만기 '+(c.int?'세후 약 ':'원금 ')+won(c.full)));if(c.int)RB.appendChild(mk('small','','이자 '+won(c.int)+(c.tax?' − 세금 '+won(c.tax):x.tx==='n'?' · 비과세':'')))}
   if(x.e&&k!=='asset'){const d=dd(x.e,t);RB.appendChild(mk('small',d<=90&&d>=0?'late':'','만기 '+sd2(x.e)+' · '+(d<0?'만기 지남':d===0?'D-day':'D-'+d)))}
   gr.appendChild(tl)});L.appendChild(gr)})}
$$('#lnk button').forEach(b=>b.onclick=()=>setLn(b.dataset.k));
const INS_RX=/보험|실비|실손|암|종신|운전자|어린이|연금|저축|건강|치아/;
let lkxT=false;
const readIns=()=>{const r=$('#ir').value,I={k:$('#ik').value.trim(),r,ry:(r==='갱신'||r==='mix')?Math.min(99,Math.max(0,Math.round(+$('#iy').value)||0)):0,pe:r==='갱신'?'':$('#ipe').value,age:Math.round(+$('#iage').value)||0,done:r!=='갱신'&&$('#ipd').checked};Object.keys(I).forEach(k=>{if(!I[k])delete I[k]});return I};
const peFb=(e,m)=>{if(!e)return'';const I=e.ins||{};if(I.pe)return I.pe;if(I.r==='갱신')return'';if(m==='fx'&&e.en)return e.en;return insPe(e)};
const insTx=I=>I?[I.r==='갱신'?'갱신형'+(I.ry?' '+I.ry+'년':''):I.r==='mix'?'일부 갱신형'+(I.ry?' '+I.ry+'년':''):I.r==='비갱신'?'비갱신형':'',I.ry&&I.rm?'다음 갱신 '+(()=>{let n=I.rm;const t=TD().slice(0,7);while(n<=t)n=ymAdd(n,I.ry*12);return n.replace('-','.')})():'',I.r!=='갱신'&&I.pe?'납입만기 '+I.pe.replace('-','.'):'',I.age?I.age+'세 만기':''].filter(Boolean).join(' · '):'';
const insPh=(rec,fx)=>{const I=rec.ins||{},nm=rec.nm||'';const isIns=fx?(rec.g==='ins'&&(rec.ins||insNm(rec))):rec.cat==='보험';if(!isIns)return null;
 const mix=I.r==='mix',ren=I.r==='갱신'||(!I.r&&/실손|실비/.test((I.k||'')+nm)),rn='🔁 '+(mix?'일부 갱신형':'갱신형')+(I.ry?' · '+I.ry+'년마다 갱신':'');
 if(ren&&!mix)return{k:'ren',c:'#7C3AED',t:rn+' · 만기 없음'};
 if(I.done)return mix?{k:'mix',c:'#7C3AED',t:rn+'\n✅ 납입형 부분 납입 완료 (갱신분은 계속)'}:{k:'done',c:'#16A34A',t:'✅ 납입 완료 · 보장만 받는 중'};
 const pe=peFb(rec,fx?'fx':'sub'),t=TD().slice(0,7);
 if(!pe)return mix?{k:'mix',c:'#7C3AED',t:rn+'\n💳 납입만기일을 입력해 주세요'}:{k:'cov',c:'#64748B',t:'🛡 보장 중 · 납입 만기일을 입력하면 납입 중/완료가 자동 구분돼요'};
 if(t>pe)return mix?{k:'mix',c:'#7C3AED',t:rn+'\n✅ 납입형 부분 납입 완료 (갱신분은 계속)'}:{k:'done',c:'#16A34A',t:'✅ 납입 완료 · 보장만 받는 중'};
 const[a,b]=pe.split('-').map(Number),[y2,m2]=t.split('-').map(Number),n=(a-y2)*12+(b-m2),left=n===0?'이번 달이 마지막 납입':(n>=12?Math.floor(n/12)+'년 ':'')+(n%12?n%12+'개월 ':'')+'남음';
 return mix?{k:'mix',c:'#7C3AED',t:rn+'\n💳 납입형 ~'+pe.replace('-','.')+' · '+left}:{k:'pay',c:'#D97706',t:'💳 납입 중 · '+left+(I.pe?'':' (~'+pe.replace('-','.')+')')}};
const phChip=ph=>mk('small','ib p-'+ph.k,ph.t);
const phLegend=()=>{const d=mk('div','lgd');[['ren','🔁 갱신형·일부 갱신'],['pay','💳 납입 중'],['done','✅ 납입 완료 · 보장만']].forEach(([k,t])=>d.appendChild(phChip({k,t})));return d};
function insVis(){const fk=mod==='fx'?$('#fkd').value:'',fxI=fk==='ins',sbI=mod==='sub'&&$('#sc').value==='보험',r=$('#ir').value;
 $('#g-lkx').classList.toggle('hide',!(FKLK[fk]||mod==='sub'));$('#g-ins').classList.toggle('hide',!(sbI||fxI));
 $('#ipew').classList.toggle('hide',r==='갱신');$('#ipdw').classList.toggle('hide',r==='갱신');$('#iy').classList.toggle('hide',!(r==='갱신'||r==='mix'));
 {const on=$('#lkx').checked;$('#lkxt').textContent=mod==='fx'?'📋 가입현황에도 넣기'+(FKLK[fk]?' ('+FKLK[fk]+')':''):'💰 가계부 고정비로 넣기';const gl=mod==='sub'&&edId&&D[edId]&&D[edId].fx&&D[D[edId].fx];if(mod==='sub')$('#pcw').classList.toggle('hide',!on||$('#fpc').options.length<2);$('#gfmw').classList.toggle('hide',!(gl&&on&&mod==='sub'&&!(sbI&&$('#ipd').checked)))}
 if(mod==='sub'){$('#ew label').textContent='만기일 (선택)';$('#ew').classList.toggle('hide',sbI&&!$('#e').value);$('#g-fx label').textContent=sbI?'상품명':'서비스명';$('#fn').placeholder='예: '+({'보험':'실비보험, 암보험','통신·인터넷':'휴대폰 요금, 인터넷','구독':'넷플릭스, 유튜브 프리미엄','렌탈·멤버십':'정수기 렌탈, 마트 멤버십'}[$('#sc').value]||'모임 회비, 보안 서비스');$('#whow').classList.toggle('hide',!sbI);$('#swl').textContent=sbI?'보험사 (선택)':'업체 (선택)';$('#sw').placeholder=sbI?'예: 삼성화재, DB손해보험':'예: KT, 넷플릭스';if(sbI)whoDraw()}const dh=$('#dh');if(dh)dh.classList.add('hide');fkVis();hintify()}
const SCMAP={'통신':'통신·인터넷','보험':'보험'};
const subNm=t=>t.replace(/\s*(만기|만료|종료|갱신)\s*$/,'').trim()||t;
let gFm='';
const gAmt=x=>{const f=x.fx&&D[x.fx],v=f&&curV(f,TD().slice(0,7));return v?v.a:(x.amt||0)};
/* v11.14 연간 결제: 월로 나눈 금액은 어디에도 안 씀(가계부와 헷갈림) → 월 합계엔 월간만, 연간은 '연 금액 · N월 결제'로 따로 */
const isYr=x=>!!x&&x.cy==='y',/* 11.59 납입이 끝난 보험(직접 표시 또는 납입만기 지남)은 가입현황 합계에서 뺌 — 가계부는 원래 빠짐 */
gPaid=x=>(insPh(x,false)||{}).k==='done',gMon=x=>isYr(x)||gPaid(x)?0:gAmt(x),gAmtTx=x=>gAmt(x)?(isYr(x)?'연 ':'')+won(gAmt(x)):'-',gPayTx=x=>isYr(x)?'연 1회':x.pd?'매월 '+x.pd+'일':'';
function yrNext(x){const t=TD(),m=String(x.pm||1).padStart(2,'0');let y=+t.slice(0,4);const mk2=y=>y+'-'+m+'-'+String(Math.min(x.pd||1,dim(y,(x.pm||1)-1))).padStart(2,'0');let d=mk2(y);if(d<t)d=mk2(y+1);return d}
/* v11.15 연간 결제 자동 갱신: g.ar='off' = 갱신 안 함(해지 예정), g.ae = 마지막으로 가계부에 남는 달(다음 결제 달 바로 전), g.ak = '계속 쓸게요'로 확인한 결제일 */
const yrOff=x=>isYr(x)&&x.ar==='off',yrGone=x=>yrOff(x)&&!!x.ae&&TD()>=ymAdd(x.ae,1)+'-'+String(Math.max(1,x.pd||1)).padStart(2,'0'),yrAct=x=>!yrGone(x);
/* 11.66 이미 낸 달(결제 확인·포인트)이면 그 달은 가계부에 남기고 다음 해부터 멈춤 */
const yrPaid=x=>!!(x.fx&&cfOf(x.fx,yrNext(x).slice(0,7)));
const yrStop=x=>{const n=yrNext(x).slice(0,7);return yrPaid(x)?n:prevYm(n)};
function yrPayTx(x){if(!isYr(x))return'';if(yrGone(x))return'해지됨';const n=yrNext(x),d=dd(n,TD()),dl=d<=60?' · '+(d===0?'D-day':'D-'+d):'',md=(+n.slice(5,7))+'월'+(x.pd?' '+x.pd+'일':'');return yrOff(x)?md+' 갱신 안 함'+dl:md+' 자동 갱신'+dl}
/* 연간 결제를 해지 예정으로: 가계부 고정비는 다음 결제 달 전까지만 */
function yrSetOff(id,off){const g={...D[id]};if(off){g.ar='off';g.ae=g.ae||yrStop(g)}else{delete g.ar;delete g.ae}persist(id,g);const f=g.fx&&D[g.fx];if(f){const o={...f};if(off)o.en=g.ae;else o.en=insPe(g)||'';persist(g.fx,o)}}
function rYrAl(){if(!loaded)return;const t=TD(),L=by('g').filter(i=>{const g=D[i];if(!isYr(g)||yrOff(g))return false;const n=yrNext(g),d=dd(n,t);return d>=0&&d<=14&&g.ak!==n&&!yrPaid(g)});if(!L.length)return;
 const w=mk('div','alert');w.appendChild(mk('b','','🔁 곧 자동 갱신되는 연간 결제'));L.forEach(i=>{const g=D[i],n=yrNext(g),r=mk('div','arow');r.appendChild(mk('span','',g.nm+' · '+(+n.slice(5,7))+'/'+(+n.slice(8))+' '+won(gAmt(g))+' (D-'+dd(n,t)+')'));
  const b=mk('button','','계속');b.onclick=()=>{persist(i,{...D[i],ak:n});toast('계속 쓰는 걸로 둘게요. 가계부에도 그대로 나가요.')};const x=mk('button','','해지');x.onclick=()=>{yrSetOff(i,true);toast('해지 예정으로 바꿨어요. 이번 갱신부터 가계부에 안 나가요. 실제 해지는 그 서비스에서 해 주세요.')};r.append(b,x);w.appendChild(r)});$('#alerts').appendChild(w)}
function sumTx(A){A=A.filter(x=>yrAct(x)&&!gPaid(x));const M=A.filter(x=>!isYr(x)),Y=A.filter(isYr),ys=Y.reduce((s,x)=>s+gAmt(x),0);return[M.length||!Y.length?'월 '+won(M.reduce((s,x)=>s+gAmt(x),0)):'',Y.length?'연 '+won(ys):''].filter(Boolean).join(' · ')}
function yrTx(A){const Y=A.filter(x=>isYr(x)&&yrAct(x)&&!gPaid(x));return Y.length?'연간 '+Y.length+'건 '+won(Y.reduce((s,x)=>s+gAmt(x),0))+' (따로)':''}
/* 11.76 끝내기 기준(사용자 2026-12-26: '그날부터 종료, 그 전 것은 인정'): 이번 달 것을 이미 냈으면(결제 확인됐거나 납부일이 지남) 이번 달까지, 아니면 지난달까지 가계부에 남김 */
function keepYm(fid){const t=TD(),ym=t.slice(0,7),x=fxList(ym).find(o=>o.it.id===fid);return x&&(cfOf(fid,ym)||(x.v.nx||fxDay(ym,x.v.d))<t)?ym:prevYm(ym)}
/* 고정비 끝내기. cap=보험 납입만기 달(더 이르면 그때까지). 원래 항목은 gs0(가입현황)·ls0(대출)으로 기억해 두었다가 다시 켜면 되살림(fxBack). 남길 달이 없으면 지우고 '' */
function fxStop(fid,cap,ex){const f=D[fid];if(!f)return'';const ym=TD().slice(0,7);let k=keepYm(fid);if(cap&&cap<k&&!cfOf(fid,ym))k=cap;if(f.en&&f.en<k)k=f.en;
 if(f.st>k){persist(fid,null);return''}const o={...f,en:k,nl:true};if(!f.who&&fxWho(fid))o.who=fxWho(fid);if(f.gs)o.gs0=f.gs;if(f.ls)o.ls0=f.ls;delete o.gs;delete o.ls;persist(fid,ex?{...o,...ex}:o);return k}
const endFx=fid=>fxStop(fid),endFxL=fid=>fxStop(fid),endFxPaid=(fid,g)=>fxStop(fid,insPe(g));
const stopTx=k=>k===TD().slice(0,7)?'이번 달 낸 것까지 가계부에 남기고, 다음 달부터 빠져요.':k?'이번 달부터 가계부에서 빠져요. 지난 기록은 그대로예요.':'가계부에서도 뺐어요.';
/* 끊었거나 끝낸 고정비를 다시 켤 때: 이번 달이나 지난달까지 이어지던 것이면 새로 만들지 않고 그것을 이어 감(같은 달에 두 번 나오지 않게) */
function fxBack(k,id){const pm=prevYm(TD().slice(0,7)),i=by('f').find(i=>{const f=D[i];return f[k]===id&&!f.cyo&&!f.gs&&!f.ls&&(!f.en||f.en>=pm)});return i||''}
const fxWake=i=>{const o={...D[i],en:''};['nl','gs0','ls0'].forEach(k=>delete o[k]);return o};
/* 월간 ↔ 연간: 지난 기록이 바뀌지 않게 예전 고정비는 여기서 끝내고(cyo) 새 고정비로 이어 감. 오늘 만든 항목을 고친 것이면 그 자리에서 바꿈 */
function cySwap(g,id,fid){const f=D[fid],ym=TD().slice(0,7),mt=parseInt(fid.slice(1,9),36),fresh=!cfOf(fid,ym)&&(f.st>ym||(f.st===ym&&mt>0&&ymd(new Date(mt))===TD()));if(fresh)return'';
 delBackup();const kp=fxStop(fid,'',{cyo:true});if(D[fid]){const o={...D[fid]};delete o.gs0;persist(fid,o)}
 let st=ym;if(g.cy!=='y'&&(kp===ym||fxDay(ym,g.pd||1)<TD()))st=ymAdd(ym,1);if((g.st||'').slice(0,7)>st)st=g.st.slice(0,7);
 const b={st,en:'',h:[],g:f.g};['pc','who','kw','cat','kd','nt','nd','o'].forEach(k=>{if(f[k]!=null)b[k]=f[k]});gFm='';
 const nid='f'+Date.now().toString(36)+'y';persist(nid,fxFromG(g,id,b));by('k').forEach(k=>{const L=kFxIds(D[k]);if(L&&L.includes(fid))persist(k,{...D[k],fx:L.map(i=>i===fid?nid:i)})});
 toast((g.cy==='y'?'연간':'월간')+' 결제로 바꿨어요. '+(kp===ym?'이번 달 낸 것까지':'지난달까지')+' 기록은 그대로예요. 다음 결제는 '+(g.cy==='y'?g.pm||1:mmOf(st))+'월이에요.');return nid}
function lnToF(l,id,old,amt){const ym=TD().slice(0,7),d=Math.min(31,Math.max(1,l.pd||1)),s0=(l.s||'').slice(0,7);
 const f=old?JSON.parse(JSON.stringify(old)):{st:s0&&s0>ym?s0:ym,en:'',h:[]};
 f.nm=l.nm+(l.k==='loan'?' 상환':' 납입');f.g='ins';f.ls=id;f.nm0=false;f.en=lnEn(l);delete f.nl;
 const fm=ym<f.st?f.st:ym;f.h=f.h||[];const cv=curV(f,fm);if(!cv||cv.d!==d||cv.a!==amt){f.h=f.h.filter(x=>x.f!==fm);f.h.push({f:fm,d,a:amt});f.h.sort((x,y)=>x.f<y.f?-1:1)}return f}
const AUTOM=['가계부에서 자동 연동','가입현황 연동','일정에서 등록','자산·대출 연동','카드 자동결제 연동'];
let memoKeep='';
const mShow=m=>AUTOM.includes(m)?'':(m||'');
const wonS=n=>n>=10000&&n%10000===0?(n/10000)+'만원':won(n);
function lkList(m,id){const o=D[id],L=[];if(!o)return L;const ok=i=>i&&D[i];
 if(m==='sub'||m==='ln'){if(ok(o.fx)){const f=D[o.fx],v=curV(f,TD().slice(0,7))||(f.h||[])[0];L.push({ic:'🔗',lb:'가계부',sb:v?(v.d>=31?'말일':v.d+'일')+' '+wonS(v.a):'',m:'fx',id:o.fx})}if(ok(o.ev))L.push({ic:'📅',lb:'일정',sb:o.ev&&D[o.ev].start?D[o.ev].start.slice(2).replace(/-/g,'.')+' 만기':'',m:'sch',id:o.ev})}
 else if(m==='fx'){if(ok(o.gs))L.push({ic:'📋',lb:'가입현황',sb:'',m:'sub',id:o.gs});if(ok(o.ls))L.push({ic:'🏦',lb:'자산·대출',sb:'',m:'ln',id:o.ls})}
 else if(m==='sch'){const g=o.sub&&D[o.sub]?o.sub:by('g').find(i=>D[i].ev===id||D[i].rv===id),l=by('l').find(i=>D[i].ev===id);if(g){L.push({ic:'📋',lb:'가입현황',sb:'',m:'sub',id:g});if(ok(D[g].fx))L.push({ic:'🔗',lb:'가계부',sb:'',m:'fx',id:D[g].fx})}if(l){L.push({ic:'🏦',lb:'자산·대출',sb:'',m:'ln',id:l});if(ok(D[l].fx))L.push({ic:'🔗',lb:'가계부',sb:'',m:'fx',id:D[l].fx})}}
 return L}
function lkPills(m,id,na){const w=mk('div','');lkList(m,id).forEach(t=>{const b=mk('button','lkp',t.ic+' '+t.lb+(t.sb?' · '+t.sb:''));b.onclick=ev=>{ev.stopPropagation();closeSheet();setTimeout(()=>goTo(t.m,t.id),30)};w.appendChild(b)});(na||[]).forEach(x=>w.appendChild(mk('span','lkp n',x)));return w}
function lkHist(f){const h=(f&&f.h||[]).slice();if(h.length<2)return null;return mk('div','lkhist','💰 금액 이력: '+h.map(v=>v.f.replace('-','.')+'부터 '+wonS(v.a)).join(' → '))}
function lkRender(m,id){let w=$('#lkt');if(!w){w=mk('div','');w.id='lkt';$('#m').after(w)}w.innerHTML='';if(!id||!['sub','ln','fx','sch'].includes(m))return;const L=lkList(m,id);if(!L.length&&m!=='sub')return;
 if(L.length){w.appendChild(mk('div','lkh','연동된 항목 (누르면 해당 화면으로 이동)'));w.appendChild(lkPills(m,id))}
 const fid=m==='fx'?id:(D[id]&&D[id].fx);const hh=lkHist(D[fid]);if(hh){w.appendChild(hh)}}
const insDone=g=>{const I=g.ins||{};return !!I.done&&!(I.r==='갱신'||I.r==='mix')};
const insRen=g=>{const I=g.ins||{};return I.r==='갱신'||I.r==='mix'||(!I.r&&/실손|실비/.test((I.k||'')+(g.nm||'')))};
function insPe(g){const I=g.ins||{};if(I.pe)return I.pe;const y=/(\d+)\s*년/.exec(I.pp||''),st=(g.st||'').slice(0,7);return y&&st?ymAdd(st,+y[1]*12-1):''}
/* 11.90 가입현황에서 납부 방법을 바꿔도 지난달 결제금액은 그대로: 이번 달(이번 달 것을 이미 확인했으면 다음 달)부터만 바뀌게 f.ph에 남김 — 고정비 입력창의 '변경 적용 시작월'과 같은 방식 */
function pcFrom(f,old,pc){if(old&&(old.pc||'')===pc)return;const ym=TD().slice(0,7),p=old&&old.cf&&old.cf[ym]?ymAdd(ym,1):ym,B=old&&old.st<p?(old.ph&&old.ph.length?old.ph:[{f:old.st,pc:old.pc&&D[old.pc]?old.pc:lpOf(old,old.st)?'lp':''}]).filter(x=>x.f<p):[];
 if(B.length)f.ph=[...B,{f:p,pc}];else delete f.ph;if(pc)f.pc=pc;else delete f.pc}
function fxFromG(g,id,old){const ym=TD().slice(0,7),d=Math.min(31,Math.max(1,g.pd||1)),a=g.amt||0,gst=(g.st||'').slice(0,7);
 const f=old?JSON.parse(JSON.stringify(old)):{st:gst>ym?gst:ym,en:'',h:[]};
 f.nm=g.nm;f.g=g.cat==='보험'?'ins':(old&&old.g&&old.g!=='ins'?old.g:'');f.gs=id;pcFrom(f,old,g.pc&&(g.pc==='lp'||D[g.pc])?g.pc:'');if(g.cy==='y'){f.cy='y';f.pm=g.pm||1}else{delete f.cy;delete f.pm}const yOff=g.cy==='y'&&g.ar==='off'&&g.ae,g0=D[id]||{},enA=!!f.en&&(f.en===insPe(g0)||g0.ar==='off'&&f.en===g0.ae);/* 11.91 저절로 넣었던 종료월인지 — 직접 넣은 것은 지우지 않음 */if(g.ins)f.ins=g.ins;else delete f.ins;const ren=insRen(g);f.nm0=ren;f.en=yOff?g.ae:!ren&&insPe(g)||(enA?'':f.en)||'';
 const fm=(gFm&&gFm>=f.st)?gFm:(ym<f.st?f.st:ym);f.h=f.h||[];const cv=curV(f,fm);if(!cv||cv.d!==d||cv.a!==a){f.h=f.h.filter(x=>x.f!==fm);f.h.push({f:fm,d,a});f.h.sort((x,y)=>x.f<y.f?-1:1)}return f}
function gSyncF(g,id){const on=$('#lkx').checked,fid=g.fx||'',has=fid&&D[fid];
 /* 11.76 납입 완료를 켜면 연동 스위치도 같이 꺼지므로 먼저 봄(그 전엔 연결만 풀리고 고정비가 계속 나갔음) */
 if(insDone(g)){if(has){delBackup();toast('납입 완료로 바꿨어요. '+stopTx(endFxPaid(fid,g)))}g.fx='';delete g.nf;return}
 if(!on){if(fid&&D[fid]){const o={...D[fid],gs0:id};delete o.gs;o.nl=true;persist(fid,o)}g.fx='';g.nf=true;return}delete g.nf;
 if(!(g.amt>0)&&!has){g.fx='';toast('월 납부액을 입력하면 가계부에도 자동 반영돼요.');return}
 if(has&&(D[fid].cy==='y')!==(g.cy==='y')){const n=cySwap(g,id,fid);if(n){g.fx=n;return}}
 const bk=has?'':fxBack('gs0',id);if(bk&&(D[bk].cy==='y')!==(g.cy==='y')){const n=cySwap(g,id,bk);if(n){g.fx=n;return}}/* 11.90 연결이 끊긴 사이 월간↔연간이 바뀐 것 */const nid=has?fid:bk||'f'+Date.now().toString(36)+'i';persist(nid,fxFromG(g,id,has?D[fid]:bk?fxWake(bk):null));g.fx=nid;if(!has)toast(bk?'가계부 고정비를 다시 이어서 계산해요.':'가계부 고정비에도 함께 등록했어요.')}
/* 11.51 고정비 항목 종류(js/fxkind.js)에 맞춰 가입현황(보험·통신·구독=g)·자산대출(대출·적금=l)과 잇기. 연동 스위치(#lkx)가 꺼져 있거나 이을 필요 없는 항목이면 연결만 풂 */
function fSyncG(f,id){const k=f.kd,on=$('#lkx').checked&&f.g!=='card',ym=TD().slice(0,7),v=curV(f,ym)||f.h[0],cat=on?fkCat(k,f.nm):'',ln=on&&(k==='ln'||k==='sv');
 if(f.ls&&D[f.ls]){const l={...D[f.ls]};
  if(ln){const o=D[id],ov=o&&(curV(o,ym)||(o.h||[])[0]);if(l.k!=='loan'||l.pay>0||!ov||ov.a!==v.a)l.pay=v.a;/* 11.91 자동 계산이던 월 상환액은 금액을 바꿨을 때만 고정(이름만 고쳐 저장해도 굳던 것) */l.pd=v.d;if(f.en&&f.en!==(D[id]||{}).en&&f.en!==lnEn(l)){l.e=lnEnd(l,f.en);if(l.ev&&D[l.ev])persist(l.ev,{...D[l.ev],start:l.e})}persist(f.ls,l);f.g='ins';return}
  persist(f.ls,{...l,fx:''});delete f.ls;f.nl=true;toast('자산·대출은 그대로 두고 연결만 풀었어요.')}
 if(!cat)fkFree(f);
 if(ln){lnFromF(f,id,v);return}
 if(k==='ins'){if(f.ins&&f.ins.pe&&f.ins.r!=='갱신'&&f.ins.r!=='mix'&&!f.en)f.en=f.ins.pe;if(f.ins&&insDone({ins:f.ins})&&!f.en){const k=keepYm(id);f.en=f.ins.pe&&f.ins.pe<k&&!cfOf(id,ym)?f.ins.pe:k}}
 if(!cat){if(f.g==='ins')f.nl=true;return}
 delete f.nl;const co=$('#fcm').value.trim(),fill=g=>{g.nm=f.nm;g.amt=v.a;g.pd=v.d;g.fx=id;delete g.nf;if(co)g.co=co;if(f.pc)g.pc=f.pc;else delete g.pc;if(k==='ins'&&f.ins)g.ins=f.ins;else delete g.ins;return g};
 if(f.gs&&D[f.gs]){const g=fill({...D[f.gs]});if(co!==(g.co||''))g.co=co;if(gKd(g)!==k){g.cat=cat;if(g.rv&&k!=='ins'){if(D[g.rv])persist(g.rv,null);delete g.rv}}persist(f.gs,g);return}
 if(lnMatch(f.nm,k)){delete f.gs;f.nl=true;toast('자산·대출에 같은 항목이 있어서 가입현황에는 따로 만들지 않았어요.');return}
 /* 가입현황에 같은 이름이 연결 안 된 채 있으면 새로 만들지 않고 그것과 이음 */
 const nn=t=>(t||'').replace(/\s+/g,'').toLowerCase(),m=by('g').find(i=>{const g=D[i],w=whoOf(g);return gKd(g)===k&&!(g.fx&&D[g.fx])&&nn(g.nm)===nn(f.nm)&&!(w&&f.who&&w!==f.who)});
 const ng=m||'g'+Date.now().toString(36)+'i',g=fill(m?{...D[m]}:{nm:f.nm,cat,co:'',st:f.st+'-01',en:'',memo:'',ev:'',evFrom:false});if(f.who&&!g.who)g.who=f.who;if(m&&D[m].ins&&!f.ins&&k==='ins'){g.ins=D[m].ins;f.ins=g.ins}
 persist(ng,g);f.gs=ng;toast('가입현황('+(k==='ins'?'보험':'통신·구독')+')'+(m?'의 같은 항목과 연결했어요.':'에도 함께 등록했어요.'))}
/* 가입현황 연결 풀기: 가계부가 스스로 만든 것(다른 정보 없음)은 지우고, 나머지는 그대로 두고 연결만 끊음 */
function fkFree(f){const i=f.gs,g=i&&D[i];delete f.gs;if(!g)return;if(f.kd!=='ins'&&g.memo==='가계부에서 자동 연동'&&!g.co&&!g.ev&&!g.rv){persist(i,null);toast('가입현황에 보험으로 자동 등록됐던 항목은 뺐어요.');return}persist(i,{...g,fx:'',nf:true});toast('가입현황 항목은 그대로 두고 연결만 풀었어요.')}
/* 고정비에서 대출·적금을 넣으면 자산·대출에도 등록(완납·만기 월이 있으면 일정도). 같은 이름이 연결 안 된 채 있으면 그것과 이음 */
function lnFromF(f,id,v){const m=lnMatch(f.nm,f.kd);if(m&&D[m].fx&&D[D[m].fx]&&D[m].fx!==id){f.nl=true;toast('"'+D[m].nm+'"은 이미 가계부와 연결돼 있어서 새로 연결하지 않았어요.');return}
 const loan=f.kd==='ln',lid=m||'l'+Date.now().toString(36),nm=f.nm.replace(/\s*(상환|납입)$/,'')||f.nm,l=m?{...D[m]}:{k:loan?'loan':'save',nm,memo:'',ev:'',...(loan?{mt:'원리금균등',b:Math.round(+$('#fba').value)||0,bd:TD()}:{tx:'g',s:f.st+'-01'})},co=$('#fcm').value.trim();
 l.pay=v.a;l.pd=v.d;l.fx=id;if(co)l.co=co;if(f.en&&!l.e)l.e=fxDay(f.en,31);else if(l.e&&!f.en)f.en=lnEn(l);
 if(l.e&&!(l.ev&&D[l.ev])){const ei='e'+Date.now().toString(36)+'l';persist(ei,{done:{},title:l.nm+(l.k==='loan'?' 대출 만기':' 만기'),type:'once',start:l.e,key:true,cat:'기타',memo:'자산·대출 연동'});l.ev=ei}
 persist(lid,l);f.ls=lid;f.g='ins';delete f.nl;delete f.ins;toast('가입현황(대출·예금)'+(m?'의 같은 항목과 연결했어요.':'에도 함께 등록했어요.'))}
const AUTOK=new Set();
function autoInsLink(){if(!loaded||!col)return;const ym=TD().slice(0,7),nn=t=>(t||'').replace(/\s+/g,'').toLowerCase();
 by('f').slice().forEach(i=>{const f=D[i];if(!f||f.g!=='ins'||f.ls)return;const isI=f.ins||insNm(f);
  if(!isI&&f.gs&&D[f.gs]&&D[f.gs].memo==='가계부에서 자동 연동'&&!AUTOK.has('c'+i)){AUTOK.add('c'+i);const o={...f,nl:true};delete o.gs;persist(i,o);persist(f.gs,null);return}
  if(f.nl||AUTOK.has(i)||f.gs||!isI||lnMatch(f.nm,f.kd||(f.ins?'ins':'')))return;if(f.en&&f.en<ym)return;
  const v=curV(f,ym)||f.h[0];if(!v)return;AUTOK.add(i);const m=by('g').find(g=>D[g].cat==='보험'&&!(D[g].fx&&D[D[g].fx])&&nn(D[g].nm)===nn(f.nm));
  if(m){persist(i,{...f,gs:m});persist(m,{...D[m],fx:i,amt:v.a,pd:v.d})}
  else{const ng='g'+i.slice(1)+'a',g={nm:f.nm,cat:'보험',co:'',amt:v.a,pd:v.d,st:f.st+'-01',en:'',memo:'가계부에서 자동 연동',ev:'',evFrom:false,fx:i};if(f.ins)g.ins=f.ins;persist(i,{...D[i],gs:ng});persist(ng,g)}})}
function rInsAl(){if(view!=='sub'||!(sgv==='ins'||sgv==='all')||!loaded)return;
 const ym0=TD().slice(0,7),G=by('g').filter(i=>{const g=D[i],I=g.ins||{};return g.cat==='보험'&&!(g.fx&&D[g.fx])&&!g.nf&&!I.done&&!(I.pe&&I.pe<ym0&&I.r!=='갱신'&&I.r!=='mix')}),F=by('f').filter(i=>{const f=D[i];return f.g==='ins'&&!f.ls&&!f.nl&&!(f.en&&f.en<ym0)&&!lnMatch(f.nm,f.kd||(f.ins?'ins':''))&&(f.ins||insNm(f))&&!(f.gs&&D[f.gs])});if(!G.length&&!F.length)return;
 const nn=t=>(t||'').replace(/\s+/g,'').toLowerCase(),w=mk('div','alert');w.appendChild(mk('b','','🔗 가계부와 아직 연결 안 된 보험'));let n=0;
 G.forEach(i=>{if(n>=5)return;const g=D[i],m=F.find(f=>nn(D[f].nm)===nn(g.nm)||(nn(g.nm).length>1&&(nn(D[f].nm).includes(nn(g.nm))||nn(g.nm).includes(nn(D[f].nm)))));n++;
  const r=mk('div','arow'),b=mk('button','',m?'가계부와 연결':(g.amt>0?'가계부에 추가':'금액 먼저 입력'));r.appendChild(mk('span','',g.nm+(m?' ↔ '+D[m].nm:'')));
  b.onclick=()=>{if(m){const f=D[m],v=curV(f,TD().slice(0,7))||f.h[0];persist(m,{...f,gs:i});persist(i,{...g,fx:m,amt:v?v.a:g.amt,pd:v?v.d:g.pd});toast('연결했어요. 금액·납부일은 가계부 기준으로 맞췄어요.')}else if(g.amt>0){const nid='f'+Date.now().toString(36)+'i';persist(nid,fxFromG(g,i,null));persist(i,{...g,fx:nid});toast('가계부 고정비에 추가했어요.')}else openSheet('sub',i)};const x=mk('button','','안 보기');x.onclick=()=>persist(i,{...D[i],nf:true});r.append(b,x);w.appendChild(r)});
 const used=new Set();G.forEach(i=>{const g=D[i],m=F.find(f=>nn(D[f].nm)===nn(g.nm)||(nn(g.nm).length>1&&(nn(D[f].nm).includes(nn(g.nm))||nn(g.nm).includes(nn(D[f].nm)))));if(m)used.add(m)});
 F.filter(f=>!used.has(f)).slice(0,5).forEach(f=>{const x=D[f],v=curV(x,TD().slice(0,7))||x.h[0],r=mk('div','arow'),b=mk('button','','가입현황에 추가');r.appendChild(mk('span','','가계부: '+x.nm));
  b.onclick=()=>{const ng='g'+Date.now().toString(36)+'i',g={nm:x.nm,cat:'보험',co:'',amt:v?v.a:0,pd:v?v.d:0,st:x.st+'-01',en:'',memo:'',ev:'',evFrom:false,fx:f};if(x.ins)g.ins=x.ins;persist(ng,g);persist(f,{...x,gs:ng});toast('가입현황에 추가했어요.')};const y=mk('button','','안 보기');y.onclick=()=>persist(f,{...D[f],nl:true});r.append(b,y);w.appendChild(r)});
 $('#alerts').appendChild(w)}

/* v10.8 갱신형 보험 → 갱신일 반복 일정(★ 주요, '가입현황 연동'). 가입일 + 갱신 주기(년)마다. 알림은 ★ 주요 일정 알림이 그대로 보냄 */
let rvSeq=0;
const rvWant=g=>{const I=g&&g.ins||{};return g&&g.cat==='보험'&&(I.r==='갱신'||I.r==='mix')&&I.ry>0&&I.ry<100&&!!(g.st||I.rm)};
function subRv(g,rv){const I=g.ins,ex=rv&&D[rv],ei=ex?rv:'e'+Date.now().toString(36)+'r'+(rvSeq++),o=ex?D[rv]:{done:{}};
 const ev={...o,title:g.nm+' 갱신',type:'repeat',unit:'year',n:I.ry,start:fxDay(ymAdd(I.rm||g.st.slice(0,7),I.ry*12),g.st?+g.st.slice(8,10):1),key:ex?o.key!==false:true,cat:'보험',memo:'가입현황 연동'};
 if(!ex||['title','unit','n','start','memo','cat'].some(k=>o[k]!==ev[k]))persist(ei,ev);return ei}
/* 알림 대상 요약: ★ 일정 중 가입현황·카드·자산대출에서 연결된 것, 빠진 갱신일 */
function ntSrc(){const t=TD(),E=by('e').filter(i=>D[i].key),lk=E.filter(i=>AUTOM.includes(D[i].memo)),miss=by('g').filter(i=>rvWant(D[i])&&!(D[i].rv&&D[D[i].rv]));
 const cnt=re=>lk.filter(i=>re.test(D[i].title||'')).length,ren=cnt(/갱신$/),exp=lk.length-ren;
 return{all:E.length,exp,ren,miss}}

/* v10.18 가입현황 = 한 목록 + 분야별 보기. 데이터는 그대로(g 가입·l 자산대출·k 카드), 화면만 분야로 묶음 */
const FLD=[{k:'ins',nm:'보험',ic:'🛡',c:'#2563EB',cats:['보험']},{k:'tel',nm:'통신·구독',ic:'📱',c:'#16A34A',cats:['통신·인터넷','구독','렌탈·멤버십','기타']},{k:'ln',nm:'대출·예금',ic:'🏦',c:'#DC2626'},{k:'cd',nm:'카드 자동결제',ic:'💳',c:'#7C3AED'}];
const SGM={a:'ins',c:'cd',l:'ln'},fldOf=cat=>cat==='보험'?'ins':'tel';
try{sgv=localStorage.getItem('sgv')||'all';if(SGM[sgv])sgv=SGM[sgv]}catch(e){}
function sgSave(){try{localStorage.setItem('sgv',sgv);if(sgv!=='all')localStorage.setItem('sgf',sgv)}catch(e){}}
const wonK=n=>n>=1e8?(Math.round(n/1e7)/10)+'억원':n>=1e4?Math.round(n/1e4).toLocaleString('ko-KR')+'만원':won(n);
const dLb=d=>d<0?'지남':d===0?'D-day':'D-'+d;
function ovRow(nm,meta,amt,sub,warn,fn){const r=mk('div','ovr'),a=mk('div','ovn'),b=mk('div','ova');r.onclick=fn;a.appendChild(mk('b','',nm));if(meta)a.appendChild(mk('small','',meta));b.appendChild(mk('b','',amt));if(sub)b.appendChild(mk('small',warn?'late':'',sub));r.append(a,b);return r}
function rOv(){const t=TD(),dg=new Set(dupList().filter(p=>p.g).map(p=>p.g)),G=by('g').filter(i=>!dg.has(i)).map(i=>({id:i,...D[i]})),LL=by('l').map(i=>({id:i,x:D[i],c:lnCalc(D[i],t)})),K=by('k').map(i=>({id:i,...D[i]}));
 const S={ins:G.filter(x=>x.cat==='보험'),tel:G.filter(x=>x.cat!=='보험')},mon=x=>gMon(x),lnPay=o=>(o.x.k==='loan'||o.x.k==='save')&&!o.c.end?o.c.pay:0;
 const tot=[...S.ins,...S.tel].reduce((s,x)=>s+mon(x),0)+LL.reduce((s,o)=>s+lnPay(o),0),debt=LL.reduce((s,o)=>s+o.c.debt,0);
 $('#ov1').textContent=won(tot);$('#ov2').textContent=(G.length+LL.length+K.length)+'건';$('#ov3').textContent=wonK(debt);
 const ups=[...G.filter(x=>x.en).map(x=>[x.en,x.nm]),...LL.filter(o=>o.x.e&&o.x.k!=='asset').map(o=>[o.x.e,o.x.nm]),...K.filter(x=>x.exp).map(x=>[cardEnd(x),x.nm+' 카드'])].filter(u=>u[0]>=t).sort((a,b)=>a[0]<b[0]?-1:1)[0];
 $('#ov4').textContent=ups?dLb(dd(ups[0],t)):'-';$('#ovy').textContent=ups?'가까운 만기 '+ups[1]+' '+sd2(ups[0]):'보험·통신·구독·대출·적금';
 const L=$('#ovl');L.innerHTML='';if(!G.length&&!LL.length&&!K.length){L.appendChild(mk('div','empty','+ 추가로 보험·통신·구독·대출·예금·카드 자동결제를 등록해 보세요.'));return}
 const sec=(F,n,sumTx,rows)=>{if(!n)return;const s=mk('div','card ovs');s.style.setProperty('--c',F.c);const h=mk('button','ovh');h.type='button';h.append(mk('b','',F.ic+' '+F.nm),mk('span','',/연 /.test(sumTx||'')?sumTx:n+'건'+(sumTx?' · '+sumTx:'')),mk('i','','분야별 ›'));h.onclick=()=>{sgv=F.k;sf='전체';sgSave();render();scrollTo(0,0)};s.appendChild(h);rows.forEach(r=>s.appendChild(r));L.appendChild(s)};
 const enTx=e=>{if(!e)return['',false];const d=dd(e,t);return['만기 '+sd2(e)+' · '+dLb(d),d<=90]};
 const gRow=x=>{const ph=insPh(x,false),st=ph?{ren:'갱신형',mix:'일부 갱신형',done:'납입 완료',pay:'납입 중'}[ph.k]||'':'',[e1,w]=enTx(x.en);return ovRow(x.nm,[x.cat!=='보험'?x.cat:'',x.co,gPayTx(x),st].filter(Boolean).join(' · '),gAmtTx(x),e1||yrPayTx(x),w,()=>openSheet('sub',x.id))};
 FLD.forEach(F=>{
  if(F.k==='ins'||F.k==='tel'){const I=F.k==='ins',A=S[F.k].slice().sort(I?(a,b)=>whoIdx(whoOf(a))-whoIdx(whoOf(b))||whoOf(a).localeCompare(whoOf(b))||insSort(a,b):telSort);let pw=null;const multi=I&&whoList(A).length>1;sec(F,A.length,sumTx(A),A.flatMap(x=>{const r=[];if(multi&&whoOf(x)!==pw){pw=whoOf(x);{const h=mk('div','ovp whoc');h.append(mk('i','av',pw?whoNm(pw).slice(0,1):'?'),whoNm(pw)||'피보험자 미지정');h.style.setProperty('--c',whoC(pw));r.push(h)}}r.push(gRow(x));return r}))}
  else if(F.k==='ln'){const A=LL.slice().sort((a,b)=>['loan','save','dep','asset'].indexOf(a.x.k)-['loan','save','dep','asset'].indexOf(b.x.k)),pm=A.reduce((s,o)=>s+lnPay(o),0);
   sec(F,A.length,pm?'월 '+won(pm):'',A.map(({id,x,c})=>{const k=x.k,m=(k==='loan'||k==='save')&&!c.end,[e1,w]=x.k==='asset'?['',false]:enTx(x.e);
    return ovRow(x.nm,[LNN[k],x.co,k==='loan'?'잔액 '+wonK(c.debt):k==='save'?'현재 '+wonK(c.val):''].filter(Boolean).join(' · '),m?'월 '+won(c.pay):won(k==='loan'?c.debt:c.val),e1,w&&dd(x.e,t)>=0,()=>openSheet('ln',id))}))}
  else{const A=K.slice().sort((a,b)=>a.exp<b.exp?-1:1),SG=kSug();sec(F,A.length+SG.length,'',[...A.map(x=>{const IT=kItems(x),d=dd(cardEnd(x),t),n=IT.length,ok=IT.filter(i=>kOk(x,i)).length;
   return ovRow(x.nm,'자동결제 '+n+'곳'+(d<=90&&n?' · 변경 '+ok+'/'+n:''),d<0?'유효기간 지남':'D-'+d,'유효기간 '+x.exp.replace('-','.'),d<=90,()=>{sgv='cd';cgo=x.id;render();scrollTo(0,0)})}),...SG.map(o=>ovRow(D[o.id].nm,'가계부 자동이체 '+o.n+'곳 · '+(o.has?'카드 연결 안 됨':'아직 등록 안 함'),'등록 ›','유효기간 넣기',false,()=>kAdd(o.id)))])}})}
/* + 추가 고르기 (한눈에 보기에서) */
function addPick(){const g=$('#adg');g.innerHTML='';FLD.forEach(F=>{const b=mk('button','',F.ic+' '+F.nm);b.style.setProperty('--c',F.c);b.onclick=()=>{$('#addw').classList.remove('open');addIn(F.k)};g.appendChild(b)});{const b=mk('button','','💸 사용내역');b.onclick=()=>{$('#addw').classList.remove('open');payAdd(TD())};g.appendChild(b)}$('#addw').classList.add('open')}
function addIn(k){if(k==='cd')openSheet('cd');else if(k==='ln')openSheet('ln');else{openSheet('sub');$('#sc').value=k==='ins'?'보험':(sgv==='tel'&&sf!=='전체'?sf:'통신·인터넷');$('#lkx').checked=k==='ins';insVis()}}

/* v10.18 중복 정리: 자산·대출(l)에 있는 대출·적금·예금이 가입현황(g)이나 가계부 고정비(f)에 따로 또 있으면 돈이 두 번 계산됨 → 알림 + '합치기' */
const lnCore=t=>{let s=(t||'').replace(/[\s·()\-_]/g,'').toLowerCase();for(;;){const n=s.replace(/(상환|납입|만기|대출|적금|예금)$/,'');if(n===s||n.length<2)return s;s=n}};
/* 11.91 은행·보험사 이름만 같은 것은 다른 항목: 이름이나 고정비 항목(k)에 대출·적금·예금이 적혀 있으면 그 종류하고만 짝(적금을 넣었는데 같은 은행 대출에 이어지던 것), 보험은 이름이 똑같을 때만 */
const lnHint=(t,k)=>k==='ln'?'loan':k==='sv'?'save':/대출|상환/.test(t)?'loan':/적금|청약/.test(t)?'save':/예금/.test(t)?'dep':'';
const lnInst=s=>/(은행|뱅크|금고|신협|농협|수협|생명|화재|손보|해상|증권|카드|캐피탈|조합)$/.test(s)||INSCO.some(([k])=>lnCore(k)===s);
const lnSame=(a,b,ins)=>{const x=lnCore(a),y=lnCore(b);if(!x||!y)return false;if(x===y)return!(ins&&lnInst(x))||a.replace(/\s/g,'')===b.replace(/\s/g,'');const[p,q]=x.length<y.length?[x,y]:[y,x];return p.length>=3&&q.includes(p)&&!lnInst(p)};
const lnMatch=(nm,k)=>{const t=nm||'',h=lnHint(t,k),ins=!h&&(k==='ins'||/보험|실비|실손|종신/.test(t));return by('l').find(i=>{const o=D[i].nm||'';return lnSame(o,t,ins)&&(!h||h===D[i].k||h===lnHint(o))})};
function dupList(){const ym=TD().slice(0,7),P=[],gs=new Set();
 by('g').forEach(i=>{const g=D[i];if(g.nd)return;const l=lnMatch(g.nm,g.ins?'ins':'');if(l){P.push({g:i,l});gs.add(i)}});
 by('f').forEach(i=>{const f=D[i];if(f.ls||f.nd||f.g==='card'||(f.gs&&gs.has(f.gs)))return;if(f.st>ym||(f.en&&f.en<ym))return;const l=lnMatch(f.nm,f.kd||(f.ins?'ins':''));if(!l)return;const lf=D[l].fx;if(lf&&D[lf]&&lf!==i)P.push({f:i,l})});return P}
/* 같은 출금이 두 고정비로 있을 때: 남길 것(keep)이 시작한 달 전까지만 dup을 남김(지난 기록 보존), 겹치면 dup 삭제 */
function fxDupEnd(dup,keep){const a=D[dup],k=D[keep];if(!a||!k)return;if(a.st<k.st){const pm=prevYm(k.st),o={...a,en:(a.en&&a.en<pm)?a.en:pm,nl:true};delete o.gs;persist(dup,o)}else persist(dup,null)}
function dupMerge(gid,lid){const g=D[gid],l0=D[lid];if(!g||!l0)return;trash(gid,()=>{const l={...l0},m=l.k==='loan'||l.k==='save';
 if(!l.co&&g.co)l.co=g.co;if(m&&!l.pd&&g.pd)l.pd=g.pd;if(!l.memo&&mShow(g.memo))l.memo=g.memo;
 if(g.fx&&D[g.fx]&&g.fx!==l.fx){if(l.fx&&D[l.fx])fxDupEnd(g.fx,l.fx);else{const f={...D[g.fx],ls:lid,g:'ins',nm0:false};if(!f.en&&l.e&&l.k!=='asset')f.en=lnEn(l);delete f.gs;delete f.ins;delete f.nl;persist(g.fx,f);l.fx=g.fx;if(m&&l.pay==null){const v=curV(f,TD().slice(0,7))||(f.h||[])[0];if(v){l.pay=v.a;l.pd=v.d}}}}
 if(g.ev&&D[g.ev]&&g.ev!==l.ev){const e={...D[g.ev]};delete e.sub;if(g.evFrom)persist(g.ev,e);else if(l.ev&&D[l.ev])persist(g.ev,null);else{e.memo='자산·대출 연동';persist(g.ev,e);l.ev=g.ev}}
 if(g.rv&&D[g.rv])persist(g.rv,null);by('e').forEach(i=>{if(D[i].sub===gid){const e={...D[i]};delete e.sub;persist(i,e)}});
 persist(lid,l);persist(gid,null);toast('"'+l.nm+'"을 자산·대출 하나로 합쳤어요. 가계부·일정에도 한 번만 들어가요.')})}
function dupFx(fid,lid){const lf=D[lid]&&D[lid].fx;if(!D[fid]||!lf||!D[lf])return;trash(fid,()=>{if(D[fid].gs&&D[D[fid].gs])persist(D[fid].gs,{...D[D[fid].gs],fx:''});fxDupEnd(fid,lf)});toast('가계부 고정비 중복을 정리했어요. 지난달까지 기록은 그대로예요.')}
function rDupAl(){if(!loaded||!(view==='sub'||view==='led'))return;const P=dupList();if(!P.length)return;
 const w=mk('div','alert');w.appendChild(mk('b','','🔁 같은 대출·예금이 두 번 들어가 있어요'));w.appendChild(mk('div','tag','자산·대출에 있는 항목이 가입현황이나 가계부에 따로 또 있어서 돈이 두 번 계산될 수 있어요. 합치면 자산·대출 하나로 관리돼요(지난 기록은 그대로).'));
 P.slice(0,5).forEach(p=>{const id=p.g||p.f,r=mk('div','arow'),b=mk('button','','합치기'),x=mk('button','','따로 두기');r.appendChild(mk('span','',(p.g?'가입현황':'가계부')+' "'+D[id].nm+'" = 자산·대출 "'+D[p.l].nm+'"'));
  b.onclick=()=>p.g?dupMerge(p.g,p.l):dupFx(p.f,p.l);x.onclick=()=>{const o=D[id];persist(id,{...o,nd:true});if(p.g&&o.fx&&D[o.fx])persist(o.fx,{...D[o.fx],nd:true})};r.append(b,x);w.appendChild(r)});
 $('#alerts').appendChild(w)}

/* v10.23 자동 정렬: 보험은 피보험자(엄마·아빠·큰딸·작은딸 순)로 묶고 그 안은 보험 종류 순, 다른 분야는 종류(분류) 순 → 금액 큰 순 */
const WHOA={'어머니':'엄마','아버지':'아빠','큰애':'큰딸','작은애':'작은딸'};
/* 피보험자: 입력값(g.who) 우선, 없으면 업체·가입자/이름/메모에서 엄마·아빠·큰딸·작은딸 글자를 찾아 짐작(화면만, 저장 안 함) */
function whoOf(x){if(x.who)return x.who;const t=[x.co,x.nm,mShow(x.memo)].join(' '),N=FAM.flatMap(p=>[p.k,p.nm]),
 /* 이름이 서로 들어 있으면('딸'·'큰딸') 긴 이름부터 지우고 찾음 */hit=w=>w.length>1&&N.reduce((s,o)=>o!==w&&o.includes(w)?s.split(o).join(' '):s,t).includes(w);
 for(const p of FAM)if(hit(p.k)||p.nm!==p.k&&hit(p.nm))return p.k;for(const a in WHOA)if(t.includes(a))return WHOA[a];return''}
const whoIdx=w=>{const i=WHO.indexOf(w);return i>=0?i:w?50:99};
const whoList=A=>[...new Set(A.map(whoOf))].sort((a,b)=>whoIdx(a)-whoIdx(b)||a.localeCompare(b));
const KIND=[['실손',/실손|실비/],['암',/암/],['3대질병',/3대|뇌|심장|심혈관|질병/],['건강',/건강|종합|간병|치매/],['운전자',/운전자|자동차/],['어린이',/어린이|자녀|태아/],['치아',/치아/],['배상책임',/배상|화재|주택/],['종신·정기',/종신|정기|사망/],['연금·저축',/연금|저축/]];
function insKind(x){const k=(x.ins&&x.ins.k)||'',t=x.nm||'';for(const[n,re]of KIND)if(re.test(t))return n;for(const[n,re]of KIND)if(k===n||re.test(k))return n;return '기타'}
const kindIdx=x=>{const n=insKind(x),i=KIND.findIndex(k=>k[0]===n);return i>=0?i:n?50:99};
const insSort=(a,b)=>kindIdx(a)-kindIdx(b)||(a.nm||'').localeCompare(b.nm||'');
const telSort=(a,b)=>SC.indexOf(SC.includes(a.cat)?a.cat:'기타')-SC.indexOf(SC.includes(b.cat)?b.cat:'기타')||gAmt(b)-gAmt(a)||(a.nm||'').localeCompare(b.nm||'');
/* v10.26 보험 목록: 묶기(사람별/종류별)·정렬(종류/금액/이름)·사람별 색 */
const whoC=w=>WHOC[w]||(w?'#7C3AED':'#868E96');
/* v10.24 보험 입력창: 피보험자 = 가족 버튼(아빠·엄마·큰딸·작은딸·직접), 보험 종류 = 버튼(상품명으로 자동 선택, 눌러서 바꾸기) */
let whoX=false;
function whoDraw(){const w=$('#iwho').value.trim(),P=$('#whop'),L=WHO.filter(n=>WHOV.includes(n)||n===w),cus=whoX||(w&&!L.includes(w));P.innerHTML='';
 [...L,'직접 쓰기'].forEach(n=>{const b=mk('button',(n==='직접 쓰기'?cus:w===n)?'on':'',whoNm(n));b.type='button';b.onclick=()=>{if(n==='직접 쓰기'){whoX=true;if(WHO.includes($('#iwho').value))$('#iwho').value='';setTimeout(()=>$('#iwho').focus(),30)}else{whoX=false;$('#iwho').value=$('#iwho').value===n?'':n}whoDraw()};P.appendChild(b)});
 $('#iwho').classList.toggle('hide',!cus)}
