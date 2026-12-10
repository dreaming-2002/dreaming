/* 가입현황 탭(보험·통신·구독, 카드 자동결제, 자산·대출, 서로 연동) */
const SC=['보험','통신·인터넷','구독','렌탈·멤버십','기타'];
const SCC={'보험':'#2563EB','통신·인터넷':'#16A34A','구독':'#7C3AED','렌탈·멤버십':'#EA580C','기타':'#64748B'};
const cardEnd=x=>ymd(new Date(+x.exp.slice(0,4),+x.exp.slice(5,7),0));
function rCardAl(){const t=TD(),A=$('#alerts'),L=by('k').map(i=>({id:i,x:D[i]})).map(o=>({...o,d:dd(cardEnd(o.x),t)})).filter(o=>o.d<=90&&!((o.x.items||[]).length&&(o.x.items||[]).every(n=>(o.x.ok||{})[n]))).sort((a,b)=>a.d-b.d);if(!L.length)return;
 const w=mk('div','alert');w.appendChild(mk('b','','💳 카드 유효기간이 다가와요 · 자동결제 변경이 필요해요'));
 L.forEach(({id,x,d})=>{const r=mk('div','arow'),s=mk('span','',x.nm);s.appendChild(mk('small','',(d<0?'유효기간 지남':'D-'+d)+' · 변경 완료 '+(x.items||[]).filter(n=>(x.ok||{})[n]).length+'/'+(x.items||[]).length));const b=mk('button','','확인');b.onclick=()=>{sgv='c';cgo=id;setView('sub')};r.append(s,b);w.appendChild(r)});A.appendChild(w)}
function rCards(){const t=TD();$('#add').textContent='+ 카드 추가';
 const K=by('k').map(i=>({id:i,...D[i]})).sort((a,b)=>a.exp<b.exp?-1:1),nx=K[0];
 $('#cm2').textContent=nx?(()=>{const d=dd(cardEnd(nx),t);return d<0?'유효기간 지남':'D-'+d})():'-';$('#cs1').textContent=K.length+'장';$('#cs2').textContent=K.reduce((s,x)=>s+(x.items||[]).length,0)+'곳';
 const L=$('#cdl');L.innerHTML='';if(!K.length)L.appendChild(mk('div','empty','+ 카드 추가로 자동결제가 걸린 카드를 등록해 보세요. (카드 번호는 입력하지 않아요)'));
 K.forEach(x=>{const d=dd(cardEnd(x),t),k=tile(d<=30?'#DC2626':d<=90?'#EA580C':'#16A34A'),open=cgo===x.id,done=(x.items||[]).filter(n=>(x.ok||{})[n]).length;k.classList.add('big');
  const top=mk('div','trow2'),eb=mk('button','','수정');eb.onclick=()=>openSheet('cd',x.id);top.append(mk('b','',x.nm),eb);k.appendChild(top);
  k.appendChild(mk('div','tbig'+(d<=30?' late':''),d<0?'유효기간 지남':'D-'+d));k.appendChild(mk('small','','유효기간 '+x.exp.replace('-','.')+' 말일까지 · 변경 완료 '+done+'/'+(x.items||[]).length));
  const ls=mk('div','tls');(x.items||[]).forEach(nm=>{const r=mk('div','tli');r.appendChild(mk('span','',((x.ok||{})[nm]?'✓ ':'○ ')+nm));r.onclick=()=>{const o=JSON.parse(JSON.stringify(x));delete o.id;o.ok=o.ok||{};if(o.ok[nm])delete o.ok[nm];else o.ok[nm]=true;persist(x.id,o)};ls.appendChild(r)});k.appendChild(ls);
  const gb=mk('button','',open?'변경 절차 닫기':'변경 절차 보기');gb.onclick=()=>{cgo=open?'':x.id;rCards()};k.appendChild(gb);
  if(open){const g=mk('div','guide');['새 카드(갱신 카드)를 받으면 카드사 앱이나 전화로 사용 등록(활성화)을 하세요.','유효기간만 바뀌고 카드번호는 그대로인 경우도 있고, 번호까지 바뀌는 경우도 있어요. 카드사에 확인해 주세요.','위 자동결제 등록처를 하나씩 열어서 결제수단(카드 정보)을 새 정보로 바꾸고, 바꾼 곳은 눌러서 ✓ 표시하세요.','모두 바꾼 뒤 다음 결제일에 정상적으로 결제되는지 확인하세요.','이전 카드는 자동결제가 남아 있지 않은지 확인한 뒤 해지하거나 폐기하세요.'].forEach((tx,i)=>g.appendChild(mk('div','',(i+1)+'. '+tx)));k.appendChild(g)}
  L.appendChild(k)})}
function rSubAll(){$$('#sg button').forEach(b=>b.classList.toggle('on',b.dataset.sg===sgv));$('#suba').classList.toggle('hide',sgv!=='a');$('#subc').classList.toggle('hide',sgv!=='c');$('#subl').classList.toggle('hide',sgv!=='l');if(sgv==='c')rCards();else if(sgv==='l'){rLoan();$('#add').textContent='+ 자산·대출 추가'}else{rSub();$('#add').textContent='+ 가입 추가'}}
function rSub(){const t=TD(),A=by('g').map(i=>({id:i,...D[i]})),B=A.filter(x=>sf==='전체'||x.cat===sf),up=A.filter(x=>x.en&&x.en>=t).sort((a,b)=>a.en<b.en?-1:1)[0];
 $('#sm').textContent=won(A.reduce((s,x)=>s+gAmt(x),0));$('#sc1').textContent=A.length+'건';
 if(up){const d=dd(up.en,t);$('#sn').textContent=up.nm+' · '+(d===0?'D-day':'D-'+d)}else $('#sn').textContent='-';
 const cf=$('#sf');cf.innerHTML='';['전체',...SC.filter(c=>A.some(x=>x.cat===c))].forEach(c=>{const b=mk('button',c===sf?'on':'',c);b.onclick=()=>{sf=c;rSub()};cf.appendChild(b)});
 const L=$('#sl');L.innerHTML='';if(!B.length)L.appendChild(mk('div','empty','+ 가입 추가로 보험, 통신, 구독 내역을 등록해 보세요.'));
 SC.forEach(c=>{const G=B.filter(x=>x.cat===c).sort((a,b)=>(a.en||'9')<(b.en||'9')?-1:1);if(!G.length)return;
  L.appendChild(mk('div','dh',c+' · '+G.length+'건 · 월 '+won(G.reduce((s,x)=>s+gAmt(x),0))));if(c==='보험')L.appendChild(phLegend());const gr=mk('div','tg1');
  G.forEach(x=>{const ph=insPh(x,false),k=tile(ph?ph.c:SCC[c],()=>openSheet('sub',x.id)),LB=mk('div','rl'),RB=mk('div','rr');k.classList.add('row');k.append(LB,RB);LB.appendChild(mk('div','tn',x.nm));RB.appendChild(mk('div','tbig',gAmt(x)?won(gAmt(x)):'-'));
   const m1=[x.co,x.pd?'매월 '+x.pd+'일':'',x.st?'가입 '+sd2(x.st):''].filter(Boolean).join(' · ');if(m1)LB.appendChild(mk('small','',m1));{const t2=insTx(x.ins);if(t2)LB.appendChild(mk('small','tg',t2))}if(ph)LB.appendChild(phChip(ph));if(x.fx&&D[x.fx]||x.ev&&D[x.ev])LB.appendChild(lkPills('sub',x.id));if(x.fx&&D[x.fx]){{const hh=lkHist(D[x.fx]);if(hh)LB.appendChild(hh)}}
   if(x.en){const d=dd(x.en,t);RB.appendChild(mk('small',d<=90?'late':'','만기 '+sd2(x.en)+' · '+(d<0?'만료':d===0?'D-day':'D-'+d)))}
   gr.appendChild(k)});L.appendChild(gr)})}
const LNC={loan:'#DC2626',save:'#16A34A',dep:'#0891B2',asset:'#7C3AED'},LNN={loan:'대출',save:'적금',dep:'예금',asset:'기타 자산'};
const lnN=(a,b)=>{const[y1,m1]=a.slice(0,7).split('-').map(Number),[y2,m2]=b.slice(0,7).split('-').map(Number);return(y2-y1)*12+(m2-m1)};
const lnTax=x=>x.tx==='n'?0:x.tx==='p'?.095:.154;
function lnCalc(x,t){t=t||TD();const o={val:0,debt:0,pay:0,intr:0,est:false,left:null,prog:null,full:0,paid:0},r=(x.r||0)/1200;
 if(x.k==='loan'){const P=x.p||0,n=(x.s&&x.e)?Math.max(1,lnN(x.s,x.e)):0,el=x.s?Math.max(0,n?Math.min(n,lnN(x.s,t)):lnN(x.s,t)):0,mt=x.mt||'원리금균등';
  let pay=x.pay||0;if(!pay&&P&&n){pay=mt==='원금균등'?P/n+P*r:mt==='만기일시'?P*r:(r?P*r/(1-Math.pow(1+r,-n)):P/n)}
  let bal;if(x.b!=null)bal=x.b;else{o.est=true;if(!P)bal=0;else if(mt==='만기일시')bal=P;else if(mt==='원금균등'&&n)bal=P-P/n*el;else if(n)bal=r?P*Math.pow(1+r,el)-pay*(Math.pow(1+r,el)-1)/r:P-pay*el;else bal=P}
  bal=Math.max(0,Math.round(bal));o.debt=bal;o.pay=Math.round(pay);o.intr=Math.round(bal*r);o.prog=P?Math.max(0,Math.min(1,(P-bal)/P)):null}
 else if(x.k==='save'){const m=x.pay||0,n=(x.s&&x.e)?Math.max(1,lnN(x.s,x.e)+1):0,paid=x.s&&t>=x.s?Math.min(n||9999,lnN(x.s,t)+1):0,tx=lnTax(x),i1=m*r*paid*(paid+1)/2,i2=n?m*r*n*(n+1)/2:0;o.paid=paid;o.tx=tx;o.val=Math.round(m*paid+i1*(1-tx));o.pay=m;o.est=true;o.full=n?Math.round(m*n+i2*(1-tx)):0;o.int=Math.round(i2);o.tax=Math.round(i2*tx);o.prog=n?Math.min(1,paid/n):null}
 else if(x.k==='dep'){const P=x.p||0,yrs=x.s?Math.max(0,dd(t,x.s))/365:0,tot=(x.s&&x.e)?Math.max(0,dd(x.e,x.s))/365:0,e=tot?Math.min(yrs,tot):yrs,tx=lnTax(x),i2=P*r*12*tot;o.tx=tx;o.val=Math.round(P+P*r*12*e*(1-tx));o.est=true;o.full=Math.round(P+i2*(1-tx));o.int=Math.round(i2);o.tax=Math.round(i2*tx);o.prog=tot?Math.min(1,yrs/tot):null}
 else o.val=x.b||0;
 o.left=x.e&&x.k!=='asset'?Math.max(0,lnN(t,x.e)):null;return o}
function lnOpen(e){setLn(e?e.k:'loan');$('#lnn').value=e?e.nm:'';$('#lnc').value=e&&e.co||'';$('#lnp').value=e&&e.p!=null?e.p:'';$('#lnb').value=e&&e.b!=null?e.b:'';$('#lnr').value=e&&e.r!=null?e.r:'';$('#lnm').value=e&&e.mt||'원리금균등';$('#lns').value=e&&e.s||'';$('#lne').value=e&&e.e||'';$('#lnpay').value=e&&e.pay!=null?e.pay:'';$('#lntx').value=e&&e.tx||'g';$('#lnev').checked=e?!!e.ev:(lnK!=='asset');$('#lnfx').checked=e?!!(e.fx&&D[e.fx]):(lnK==='loan'||lnK==='save');$('#lnpd').value=e&&e.pd||'';lnYN()}
let lnK='loan';
function setLn(k){lnK=k;$$('#lnk button').forEach(b=>b.classList.toggle('on',b.dataset.k===k));$$('#g-ln [data-for]').forEach(el=>el.classList.toggle('hide',!el.dataset.for.split(' ').includes(k)));$('#lnpl').textContent=k==='dep'?'예치금(원)':'대출 원금 (처음 받은 금액)';$('#lnbl').textContent=k==='asset'?'현재 가치(원)':'현재 잔액 (비우면 자동 추정)';$('#lnpayl').textContent=k==='save'?'월 납입액(원)':'월 상환액 (비우면 자동 계산)';if(!edId){$('#lnev').checked=k!=='asset';$('#lnfx').checked=(k==='loan'||k==='save')}lnYN()}
function lnYN(){const a=$('#lnev').checked,b=$('#lnfx').checked;$('#lnevt').textContent='일정 연동 '+(a?'Y':'N')+' · 만기일을 일정(★ 주요)에 자동 등록';$('#lnfxt').textContent='가계부 연동 '+(b?'Y · 월 상환·납입을 확정 고정비로 올려요':'N · 가계부에는 올리지 않아요')}
function rLoan(){const t=TD(),A=by('l').map(i=>({id:i,...D[i]})).map(x=>({x,c:lnCalc(x,t)})),sum=(f)=>A.reduce((s,o)=>s+f(o),0);
 const as=sum(o=>o.c.val),db=sum(o=>o.c.debt),pm=sum(o=>o.x.k==='loan'?o.c.pay:0);
 $('#ln1').textContent=(as-db<0?'-':'')+won(Math.abs(as-db));$('#ln2').textContent=won(as);$('#ln3').textContent=won(db);$('#ln4').textContent=won(pm);
 const L=$('#lnl');L.innerHTML='';if(!A.length){L.appendChild(mk('div','empty','+ 자산·대출 추가로 대출, 적금, 예금, 보증금 등을 등록해 보세요.'));return}
 ['loan','save','dep','asset'].forEach(k=>{const G=A.filter(o=>o.x.k===k).sort((a,b)=>(a.x.e||'9')<(b.x.e||'9')?-1:1);if(!G.length)return;
  L.appendChild(mk('div','dh',LNN[k]+' · '+G.length+'건 · '+won(G.reduce((s,o)=>s+(k==='loan'?o.c.debt:o.c.val),0))));const gr=mk('div','tg1');
  G.forEach(({x,c})=>{const tl=tile(LNC[k],()=>openSheet('ln',x.id)),LB=mk('div','rl'),RB=mk('div','rr');tl.classList.add('row');tl.append(LB,RB);LB.appendChild(mk('div','tn',x.nm));
   const m1=[x.co,x.r!=null?'연 '+x.r+'%':'',k==='loan'?x.mt||'원리금균등':''].filter(Boolean).join(' · ');if(m1)LB.appendChild(mk('small','',m1));
   if(c.prog!=null){const bar=mk('div','');bar.style.cssText='height:6px;border-radius:3px;background:color-mix(in srgb,'+LNC[k]+' 18%,transparent);margin-top:4px;max-width:180px';const i=mk('i');i.style.cssText='display:block;height:100%;border-radius:3px;background:'+LNC[k]+';width:'+Math.round(c.prog*100)+'%';bar.appendChild(i);LB.appendChild(bar);LB.appendChild(mk('small','',(k==='loan'?'상환 ':'진행 ')+Math.round(c.prog*100)+'%'+(c.left!=null?' · '+(c.left>=12?Math.floor(c.left/12)+'년 ':'')+(c.left%12?c.left%12+'개월 ':'')+'남음':'')))}
   {const na=[];if(k!=='asset'&&!(x.ev&&D[x.ev]))na.push('📅 일정 연동 N');if((k==='loan'||k==='save')&&!(x.fx&&D[x.fx]))na.push('🔗 가계부 연동 N');const pw=lkPills('ln',x.id,na);if(pw.childNodes.length)LB.appendChild(pw)}
   const main=k==='loan'?c.debt:c.val;RB.appendChild(mk('div','tbig',won(main)));
   if(k==='loan'){RB.appendChild(mk('small','',(c.est?'추정 잔액 · ':'')+'월 상환 '+won(c.pay)));RB.appendChild(mk('small','','월 이자 약 '+won(c.intr)))}
   else if(k==='save'){RB.appendChild(mk('small','','월 '+won(c.pay)+' 납입'));if(c.full){RB.appendChild(mk('small','','만기 세후 약 '+won(c.full)));RB.appendChild(mk('small','','이자 '+won(c.int)+(c.tax?' − 세금 '+won(c.tax):' · 비과세')))}}
   else if(k==='dep'&&c.full){RB.appendChild(mk('small','','만기 세후 약 '+won(c.full)));RB.appendChild(mk('small','','이자 '+won(c.int)+(c.tax?' − 세금 '+won(c.tax):' · 비과세')))}
   if(x.e&&k!=='asset'){const d=dd(x.e,t);RB.appendChild(mk('small',d<=90&&d>=0?'late':'','만기 '+sd2(x.e)+' · '+(d<0?'만기 지남':d===0?'D-day':'D-'+d)))}
   gr.appendChild(tl)});L.appendChild(gr)})}
$$('#lnk button').forEach(b=>b.onclick=()=>setLn(b.dataset.k));
function rSubOld(){const t=TD(),A=by('g').map(i=>({id:i,...D[i]})),B=A.filter(x=>sf==='전체'||x.cat===sf),up=A.filter(x=>x.en&&x.en>=t).sort((a,b)=>a.en<b.en?-1:1)[0];
 $('#sm').textContent=won(A.reduce((s,x)=>s+(x.amt||0),0));$('#sc1').textContent=A.length+'건';
 if(up){const d=dd(up.en,t);$('#sn').textContent=up.nm+' · '+(d===0?'D-day':'D-'+d)}else $('#sn').textContent='-';
 const cf=$('#sf');cf.innerHTML='';['전체',...SC.filter(c=>A.some(x=>x.cat===c))].forEach(c=>{const b=mk('button',c===sf?'on':'',c);b.onclick=()=>{sf=c;rSub()};cf.appendChild(b)});
 const L=$('#sl');L.innerHTML='';if(!B.length)L.appendChild(mk('div','empty','+ 가입 추가로 보험, 통신, 구독 내역을 등록해 보세요.'));
 SC.forEach(c=>{const G=B.filter(x=>x.cat===c).sort((a,b)=>(a.en||'9')<(b.en||'9')?-1:1);if(!G.length)return;
  L.appendChild(mk('div','dh',c+' · '+G.length+'건 · 월 '+won(G.reduce((s,x)=>s+(x.amt||0),0))));
  G.forEach(x=>{const r=mk('div','item'),w=mk('div','it');w.appendChild(mk('b','',x.nm));
   w.appendChild(mk('div','tag',[x.co,x.pd?'매월 '+x.pd+'일':'',x.st?'가입 '+sd2(x.st):'',mShow(x.memo)].filter(Boolean).join(' · ')));w.onclick=()=>openSheet('sub',x.id);
   const rt=mk('div');rt.style.textAlign='right';rt.appendChild(mk('div','amt',x.amt?won(x.amt)+'/월':'-'));
   if(x.en){const d=dd(x.en,t),e=mk('div','tag','만기 '+sd2(x.en)+' · '+(d<0?'만료':d===0?'D-day':'D-'+d));if(d<=90)e.style.color='var(--warn)';rt.appendChild(e)}
   r.append(w,rt);L.appendChild(r)})})}
const INS_RX=/보험|실비|실손|암|종신|운전자|어린이|연금|저축|건강|치아/;
let lkxT=false;
const readIns=()=>{const r=$('#ir').value,I={k:$('#ik').value.trim(),r,ry:(r==='갱신'||r==='mix')?(+$('#iy').value||0):0,pe:r==='갱신'?'':$('#ipe').value,age:Math.round(+$('#iage').value)||0,done:r!=='갱신'&&$('#ipd').checked};Object.keys(I).forEach(k=>{if(!I[k])delete I[k]});return I};
const peFb=(e,m)=>{if(!e)return'';const I=e.ins||{};if(I.pe)return I.pe;if(I.r==='갱신')return'';if(m==='fx'&&e.en)return e.en;const y=/(\d+)\s*년/.exec(I.pp||''),st=(e.st||'').slice(0,7);return y&&st?ymAdd(st,+y[1]*12-1):''};
const insTx=I=>I?[I.k,I.r==='갱신'?'갱신형'+(I.ry?' '+I.ry+'년':''):I.r==='mix'?'일부 갱신형'+(I.ry?' '+I.ry+'년':''):I.r==='비갱신'?'비갱신형':'',I.r!=='갱신'&&I.pe?'납입만기 '+I.pe.replace('-','.'):'',I.age?I.age+'세 만기':''].filter(Boolean).join(' · '):'';
const insPh=(rec,fx)=>{const I=rec.ins||{},nm=rec.nm||'';const isIns=fx?(rec.g==='ins'&&(rec.ins||INS_RX.test(nm))):rec.cat==='보험';if(!isIns)return null;
 const mix=I.r==='mix',ren=I.r==='갱신'||(!I.r&&/실손|실비/.test((I.k||'')+nm)),rn='🔁 '+(mix?'일부 갱신형':'갱신형')+(I.ry?' · '+I.ry+'년마다 갱신':'');
 if(ren&&!mix)return{k:'ren',c:'#7C3AED',t:rn+' · 만기 없이 계속'};
 if(I.done)return mix?{k:'mix',c:'#7C3AED',t:rn+' · ✅ 납입형 부분 납입 완료 (갱신분은 계속)'}:{k:'done',c:'#16A34A',t:'✅ 납입 완료 · 보장만 받는 중'};
 const pe=peFb(rec,fx?'fx':'sub'),t=TD().slice(0,7);
 if(!pe)return mix?{k:'mix',c:'#7C3AED',t:rn+' · 납입만기일을 입력해 주세요'}:{k:'cov',c:'#64748B',t:'🛡 보장 중 · 납입 만기일을 입력하면 납입 중/완료가 자동 구분돼요'};
 if(t>pe)return mix?{k:'mix',c:'#7C3AED',t:rn+' · ✅ 납입형 부분 납입 완료 (갱신분은 계속)'}:{k:'done',c:'#16A34A',t:'✅ 납입 완료 · 보장만 받는 중'};
 const[a,b]=pe.split('-').map(Number),[y2,m2]=t.split('-').map(Number),n=(a-y2)*12+(b-m2),left=n===0?'이번 달이 마지막 납입':(n>=12?Math.floor(n/12)+'년 ':'')+(n%12?n%12+'개월 ':'')+'남음';
 return mix?{k:'mix',c:'#7C3AED',t:rn+' · 💳 납입형 ~'+pe.replace('-','.')+' · '+left}:{k:'pay',c:'#D97706',t:'💳 납입 중 · 보장 받는 중 · '+left+' (~'+pe.replace('-','.')+')'}};
function markPaid(id){const g=D[id];if(!g)return;const g2={...g,ins:{...(g.ins||{}),done:true}};if(g2.fx&&D[g2.fx]){endFxPaid(g2.fx,g2);g2.fx=''}persist(id,g2);toast((g.nm||'보험')+' 납입 완료로 표시했어요. 되돌리려면 보험을 눌러 체크를 풀어 주세요.')}
const phChip=ph=>{const x=mk('small','ib',ph.t);x.style.setProperty('--c',ph.c);return x};
const phLegend=()=>{const d=mk('div','lgd');[['#7C3AED','🔁 갱신형·일부 갱신'],['#D97706','💳 납입 중'],['#16A34A','✅ 납입 완료 · 보장만']].forEach(([c,t])=>d.appendChild(phChip({c,t})));return d};
function insVis(){const fxI=mod==='fx'&&$('#fg').value==='ins',sbI=mod==='sub'&&$('#sc').value==='보험',r=$('#ir').value;
 $('#g-lkx').classList.toggle('hide',!(fxI||sbI));$('#g-ins').classList.toggle('hide',!(sbI||(fxI&&$('#lkx').checked)));
 $('#ipew').classList.toggle('hide',r==='갱신');$('#ipdw').classList.toggle('hide',r==='갱신');$('#iy').classList.toggle('hide',!(r==='갱신'||r==='mix'));
 {const on=$('#lkx').checked;$('#lkxt').textContent=mod==='fx'?'보험이에요 · 가입현황에도 함께 등록(연동) '+(on?'Y':'N'):'가계부 연동 '+(on?'Y · 금액·납부일을 고치면 가계부도 바뀌어요':'N · 가계부와 따로 관리해요 (납입 끝난 보험 등)');const gl=mod==='sub'&&edId&&D[edId]&&D[edId].fx&&D[D[edId].fx];$('#gfmw').classList.toggle('hide',!(gl&&on&&sbI&&!$('#ipd').checked))}
 if(mod==='sub')$('#ew label').textContent='만기일 (선택)';const dh=$('#dh');if(dh)dh.classList.toggle('hide',!sbI);hintify()}
const SCMAP={'통신':'통신·인터넷','보험':'보험'};
const subNm=t=>t.replace(/\s*(만기|만료|종료|갱신)\s*$/,'').trim()||t;
let gFm='';
const gAmt=x=>{const f=x.fx&&D[x.fx],v=f&&curV(f,TD().slice(0,7));return v?v.a:(x.amt||0)};
function linkOff(id){const g=D[id];if(!g)return;const fid=g.fx;if(fid&&D[fid]){const o={...D[fid]};delete o.gs;o.nl=true;persist(fid,o)}persist(id,{...g,fx:'',amt:gAmt(g)});toast('가계부 연동을 껐어요. 가계부에는 기존 고정비가 그대로 남아 있어요.')}
function linkOn(id){const g=D[id];if(!g)return;if(!(g.amt>0)){toast('월 납부액을 먼저 입력해 주세요.');return}gFm='';const old=by('f').find(k=>{const f=D[k];return f.g==='ins'&&!f.gs&&f.nm===g.nm});const nid=old||'f'+Date.now().toString(36)+'i',f=fxFromG(g,id,old?D[old]:null);delete f.nl;persist(nid,f);persist(id,{...g,fx:nid});toast('가계부와 다시 연동했어요.')}
function lnToF(l,id,old,amt){const ym=TD().slice(0,7),d=Math.min(31,Math.max(1,l.pd||1)),s0=(l.s||'').slice(0,7),e0=(l.e||'').slice(0,7);
 const f=old?JSON.parse(JSON.stringify(old)):{st:s0&&s0>ym?s0:ym,en:'',h:[]};
 f.nm=l.nm+(l.k==='loan'?' 상환':' 납입');f.g='ins';f.ls=id;f.nm0=false;f.en=e0||'';delete f.nl;
 const fm=ym<f.st?f.st:ym;f.h=f.h||[];const cv=curV(f,fm);if(!cv||cv.d!==d||cv.a!==amt){f.h=f.h.filter(x=>x.f!==fm);f.h.push({f:fm,d,a:amt});f.h.sort((x,y)=>x.f<y.f?-1:1)}return f}
function endFxL(fid){const f=D[fid];if(!f)return;const pm=prevYm(TD().slice(0,7));if(f.st>pm)persist(fid,null);else{const o={...f};o.en=(!o.en||o.en>pm)?pm:o.en;delete o.ls;persist(fid,o)}}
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
function endFxPaid(fid,g){const f=D[fid];if(!f)return;const pm=prevYm(TD().slice(0,7)),pe=insPe(g);if(f.st>pm){persist(fid,null);return}const o={...f};o.en=(pe&&pe<=pm)?pe:((!o.en||o.en>pm)?pm:o.en);delete o.gs;o.nl=true;persist(fid,o)}
const insRen=g=>{const I=g.ins||{};return I.r==='갱신'||I.r==='mix'||(!I.r&&/실손|실비/.test((I.k||'')+(g.nm||'')))};
function insPe(g){const I=g.ins||{};if(I.pe)return I.pe;const y=/(\d+)\s*년/.exec(I.pp||''),st=(g.st||'').slice(0,7);return y&&st?ymAdd(st,+y[1]*12-1):''}
function fxFromG(g,id,old){const ym=TD().slice(0,7),d=Math.min(31,Math.max(1,g.pd||1)),a=g.amt||0,gst=(g.st||'').slice(0,7);
 const f=old?JSON.parse(JSON.stringify(old)):{st:gst>ym?gst:ym,en:'',h:[]};
 f.nm=g.nm;f.g='ins';f.gs=id;if(g.ins)f.ins=g.ins;else delete f.ins;const ren=insRen(g);f.nm0=ren;f.en=ren?'':(insPe(g)||f.en||'');
 const fm=(gFm&&gFm>=f.st)?gFm:(ym<f.st?f.st:ym);f.h=f.h||[];const cv=curV(f,fm);if(!cv||cv.d!==d||cv.a!==a){f.h=f.h.filter(x=>x.f!==fm);f.h.push({f:fm,d,a});f.h.sort((x,y)=>x.f<y.f?-1:1)}return f}
function gSyncF(g,id){const on=$('#lkx').checked&&g.cat==='보험',fid=g.fx||'';
 if(!on){if(fid&&D[fid]){const o={...D[fid]};delete o.gs;o.nl=true;persist(fid,o)}g.fx='';return}
 const has=fid&&D[fid];if(insDone(g)){if(has)endFxPaid(fid,g);g.fx='';return}if(!(g.amt>0)&&!has){g.fx='';toast('월 납부액을 입력하면 가계부에도 자동 반영돼요.');return}
 const nid=has?fid:'f'+Date.now().toString(36)+'i';persist(nid,fxFromG(g,id,has?D[fid]:null));g.fx=nid;if(!has)toast('가계부 확정 고정비에도 함께 등록했어요.')}
function fSyncG(f,id){if(f.ls&&D[f.ls]){const v0=curV(f,TD().slice(0,7))||f.h[0],l={...D[f.ls]};if(v0){l.pay=v0.a;l.pd=v0.d}persist(f.ls,l);f.g='ins';return}if(f.g==='ins'&&f.ins&&f.ins.pe&&f.ins.r!=='갱신'&&f.ins.r!=='mix'&&!f.en)f.en=f.ins.pe;if(f.g==='ins'&&f.ins&&insDone({ins:f.ins})&&!f.en){const pm=prevYm(TD().slice(0,7));f.en=(f.ins.pe&&f.ins.pe<=pm)?f.ins.pe:pm}const ym=TD().slice(0,7),v=curV(f,ym)||f.h[0],gid=f.gs||'';
 if(f.g!=='ins'||!$('#lkx').checked){if(gid&&D[gid])persist(gid,{...D[gid],fx:''});delete f.gs;if(f.g==='ins')f.nl=true;return}delete f.nl;
 if(gid&&D[gid]){const g={...D[gid]};g.nm=f.nm;g.amt=v.a;g.pd=v.d;g.fx=id;if(f.ins)g.ins=f.ins;else delete g.ins;persist(gid,g);return}
 const ng='g'+Date.now().toString(36)+'i',g={nm:f.nm,cat:'보험',co:'',amt:v.a,pd:v.d,st:f.st+'-01',en:'',memo:'',ev:'',evFrom:false,fx:id};if(f.ins)g.ins=f.ins;persist(ng,g);f.gs=ng;toast('가입현황(보험)에도 함께 등록했어요.')}
function endFx(fid){const f=D[fid];if(!f)return;const pm=prevYm(TD().slice(0,7));if(f.st>pm)persist(fid,null);else{const o={...f};o.en=(!o.en||o.en>pm)?pm:o.en;delete o.gs;persist(fid,o)}}
const AUTOK=new Set();
function autoInsLink(){if(!loaded||!col)return;const ym=TD().slice(0,7),nn=t=>(t||'').replace(/\s+/g,'').toLowerCase();
 by('f').slice().forEach(i=>{const f=D[i];if(!f||f.g!=='ins'||f.ls)return;const isI=f.ins||INS_RX.test(f.nm||'');
  if(!isI&&f.gs&&D[f.gs]&&D[f.gs].memo==='가계부에서 자동 연동'&&!AUTOK.has('c'+i)){AUTOK.add('c'+i);const o={...f,nl:true};delete o.gs;persist(i,o);persist(f.gs,null);return}
  if(f.nl||AUTOK.has(i)||(f.gs&&D[f.gs])||!isI)return;if(f.en&&f.en<ym)return;
  const v=curV(f,ym)||f.h[0];if(!v)return;AUTOK.add(i);const m=by('g').find(g=>D[g].cat==='보험'&&!(D[g].fx&&D[D[g].fx])&&nn(D[g].nm)===nn(f.nm));
  if(m){persist(i,{...f,gs:m});persist(m,{...D[m],fx:i,amt:v.a,pd:v.d})}
  else{const ng='g'+i.slice(1)+'a',g={nm:f.nm,cat:'보험',co:'',amt:v.a,pd:v.d,st:f.st+'-01',en:'',memo:'가계부에서 자동 연동',ev:'',evFrom:false,fx:i};if(f.ins)g.ins=f.ins;persist(i,{...D[i],gs:ng});persist(ng,g)}})}
function rInsAl(){if(view!=='sub'||sgv!=='a'||!loaded)return;
 const G=by('g').filter(i=>{const g=D[i];return g.cat==='보험'&&!(g.fx&&D[g.fx])}),F=by('f').filter(i=>{const f=D[i];return f.g==='ins'&&!f.ls&&!f.nl&&(f.ins||INS_RX.test(f.nm||''))&&!(f.gs&&D[f.gs])});if(!G.length&&!F.length)return;
 const nn=t=>(t||'').replace(/\s+/g,'').toLowerCase(),w=mk('div','alert');w.appendChild(mk('b','','🔗 가계부와 아직 연결 안 된 보험'));let n=0;
 G.forEach(i=>{if(n>=5)return;const g=D[i],m=F.find(f=>nn(D[f].nm)===nn(g.nm)||(nn(g.nm).length>1&&(nn(D[f].nm).includes(nn(g.nm))||nn(g.nm).includes(nn(D[f].nm)))));n++;
  const r=mk('div','arow'),b=mk('button','',m?'가계부와 연결':(g.amt>0?'가계부에 추가':'금액 먼저 입력'));r.appendChild(mk('span','',g.nm+(m?' ↔ '+D[m].nm:'')));
  b.onclick=()=>{if(m){const f=D[m],v=curV(f,TD().slice(0,7))||f.h[0];persist(m,{...f,gs:i});persist(i,{...g,fx:m,amt:v?v.a:g.amt,pd:v?v.d:g.pd});toast('연결했어요. 금액·납부일은 가계부 기준으로 맞췄어요.')}else if(g.amt>0){const nid='f'+Date.now().toString(36)+'i';persist(nid,fxFromG(g,i,null));persist(i,{...g,fx:nid});toast('가계부 확정 고정비에 추가했어요.')}else openSheet('sub',i)};r.appendChild(b);w.appendChild(r)});
 const used=new Set();G.forEach(i=>{const g=D[i],m=F.find(f=>nn(D[f].nm)===nn(g.nm)||(nn(g.nm).length>1&&(nn(D[f].nm).includes(nn(g.nm))||nn(g.nm).includes(nn(D[f].nm)))));if(m)used.add(m)});
 F.filter(f=>!used.has(f)).slice(0,5).forEach(f=>{const x=D[f],v=curV(x,TD().slice(0,7))||x.h[0],r=mk('div','arow'),b=mk('button','','가입현황에 추가');r.appendChild(mk('span','','가계부: '+x.nm));
  b.onclick=()=>{const ng='g'+Date.now().toString(36)+'i',g={nm:x.nm,cat:'보험',co:'',amt:v?v.a:0,pd:v?v.d:0,st:x.st+'-01',en:'',memo:'',ev:'',evFrom:false,fx:f};if(x.ins)g.ins=x.ins;persist(ng,g);persist(f,{...x,gs:ng});toast('가입현황에 추가했어요.')};r.appendChild(b);w.appendChild(r)});
 $('#alerts').appendChild(w)}

/* v10.8 갱신형 보험 → 갱신일 반복 일정(★ 주요, '가입현황 연동'). 가입일 + 갱신 주기(년)마다. 알림은 ★ 주요 일정 알림이 그대로 보냄 */
let rvSeq=0;
const rvWant=g=>{const I=g&&g.ins||{};return g&&g.cat==='보험'&&(I.r==='갱신'||I.r==='mix')&&I.ry>0&&!!g.st};
function subRv(g,rv){const I=g.ins,ex=rv&&D[rv],ei=ex?rv:'e'+Date.now().toString(36)+'r'+(rvSeq++),o=ex?D[rv]:{done:{}};
 const ev={...o,title:g.nm+' 갱신',type:'repeat',unit:'year',n:I.ry,start:step(g.st,1,'year',I.ry),key:ex?o.key!==false:true,cat:'보험',memo:'가입현황 연동'};
 if(!ex||['title','unit','n','start','memo','cat'].some(k=>o[k]!==ev[k]))persist(ei,ev);return ei}
/* 알림 대상 요약: ★ 일정 중 가입현황·카드·자산대출에서 연결된 것, 빠진 갱신일 */
function ntSrc(){const t=TD(),E=by('e').filter(i=>D[i].key),lk=E.filter(i=>AUTOM.includes(D[i].memo)),miss=by('g').filter(i=>rvWant(D[i])&&!(D[i].rv&&D[D[i].rv]));
 const cnt=re=>lk.filter(i=>re.test(D[i].title||'')).length,ren=cnt(/갱신$/),exp=lk.length-ren;
 return{all:E.length,exp,ren,miss}}
