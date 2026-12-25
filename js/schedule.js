/* 일정 탭(달력·반복 일정·주요 일정·연동 알림) */
/* schedule logic */
/* 음력(v10.68~): 한국천문연구원 기준 2000~2070년 음력 표. 해마다 '설날 위치(1월1일부터 며칠째)+윤달(0=없음)+큰달(30일) 표시'를 36진수로 줄여 둠 */
const LUN0=2000,LUN='z01ar,n446f,16010r,v021n,l247u,1300oa,s75ed,1c02as,110289,p558z,180239,x010t,m321p,14023x,u94a2,1d015e,1202p1,r55sa,1a02mi,z0239,o446l,16011y,v0245,l24a2,1401ci,s62w5,1b02w5,1102tm,q52hi,1702hn,x0122,m3251,150295,ub4lu,1d01g2,120279,r64ej,190217,y00x7,n5123,16012l,v0295,l25ea,1402oi,t75r9,1b02lh,100219,p5431,1800ja,w014l,m32p5,1502q1,v85ua,1d02vm,1202li,r621i,19021j,y00ye,n41bp,1601cl,w02x5,l32vm,1301ar,s746j,1b010r,z021n,p547u,18012i,x028l,m44ll,150289'.split(',').map(x=>({o:parseInt(x.slice(0,-4),36),l:parseInt(x.slice(-4,-3),36),b:parseInt(x.slice(-3),36)}));
const lunNy=y=>{const q=LUN[y-LUN0];if(!q)return null;const d=new Date(y,0,1);d.setDate(1+q.o);return d};
const lunLen=(q,i)=>q.b>>i&1?30:29;
/* 음력 y년 m월 d일 → 양력 'YYYY-MM-DD' (윤달은 쓰지 않고 평달 기준, 30일이 없는 달은 29일) */
function lun2sol(y,m,d){const q=LUN[y-LUN0],d0=lunNy(y);if(!q||!d0)return null;const k=m-1+(q.l&&m>q.l?1:0);let off=0;for(let i=0;i<k;i++)off+=lunLen(q,i);d0.setDate(d0.getDate()+off+Math.min(d,lunLen(q,k))-1);return ymd(d0)}
const LSC={};
/* 양력 → 음력 {y,m,d,l(윤달)} */
function sol2lun(s){if(LSC[s]!==undefined)return LSC[s];const t=prs(s);let y=t.getFullYear(),n0=lunNy(y);if(n0&&t<n0){y--;n0=lunNy(y)}let r=null;
 if(n0){const q=LUN[y-LUN0];let off=Math.round((t-n0)/864e5);for(let i=0;i<(q.l?13:12);i++){const L=lunLen(q,i);if(off<L){const lp=q.l&&i===q.l;r={y,m:i+1-(q.l&&i>=q.l?1:0),d:off+1,l:!!lp};break}off-=L}}
 return LSC[s]=r}
/* 11.69 쉬는 날(공휴일)과 은행 영업일 (사용자 2026-12-25: 25일 보험료 출금일이 성탄절이면 다음 영업일에 빠짐)
   공휴일은 해마다 규칙으로 계산: 양력(HOLF) + 음력(설·부처님오신날·추석) + 대체공휴일(2=토·일과 겹치면, 1=일요일만(설·추석), 0=없음. 평일에 두 공휴일이 겹치면 하루).
   노동절·제헌절은 2026년부터 공휴일. 선거일·임시공휴일은 계산할 수 없어 HOLX에 적음(새로 정해지면 여기에 추가). 2027·2028년 날 수를 tests/money.js에서 확인 */
const HOLF=[['01-01','신정',0],['03-01','3·1절',2],['05-01','노동절',2],['05-05','어린이날',2],['06-06','현충일',0],['07-17','제헌절',2],['08-15','광복절',2],['10-03','개천절',2],['10-09','한글날',2],['12-25','성탄절',2]];
const HOLX={'2026-06-03':'지방선거일','2028-04-12':'국회의원 선거일'},HOLC={};
const dAdd=(s,n)=>{const d=prs(s);d.setDate(d.getDate()+n);return ymd(d)},wkd=s=>prs(s).getDay();
function holYr(y){if(HOLC[y])return HOLC[y];const R={},K={},put=(d,nm,k)=>{if(!d)return;if(!R[d])R[d]=nm;(K[d]||(K[d]=[])).push(k)};
 HOLF.forEach(([d,nm,k])=>{if(y>=2026||(nm!=='노동절'&&nm!=='제헌절'))put(y+'-'+d,nm,k)});
 [[1,1,'설 연휴'],[8,15,'추석 연휴']].forEach(([m,d,nm])=>{const c=lun2sol(y,m,d);if(c)[-1,0,1].forEach(n=>put(dAdd(c,n),nm,1))});put(lun2sol(y,4,8),'부처님오신날',2);
 Object.keys(HOLX).forEach(d=>{if(+d.slice(0,4)===y)put(d,HOLX[d],0)});
 Object.keys(K).sort().forEach(d=>{const w=wkd(d),L=K[d];let n=w===0?L.filter(k=>k).length:w===6?L.filter(k=>k===2).length:L.some(k=>k)?L.length-1:0;
  for(let x=d;n>0;){x=dAdd(x,1);if(wkd(x)%6&&!R[x]){R[x]='대체공휴일';n--}}});return HOLC[y]=R}
const holNm=s=>holYr(+s.slice(0,4))[s]||'',offNm=s=>holNm(s)||{0:'일요일',6:'토요일'}[wkd(s)]||'';
/* 통장에서 빠지는 날 {d:표시할 날, d0:원래 날, why:옮긴 이유, nx:다음 달로 넘어간 실제 출금일}. 쉬는 날이면 다음 영업일로, 그게 다음 달이면 그 달 합계가 안 바뀌게 원래 날에 두고 nx만 알려 줌 */
function bday(ym,d){const[y,m]=ym.split('-').map(Number),d0=Math.min(Math.max(1,+d||1),dim(y,m-1));let t=ym+'-'+P(d0);const why=offNm(t);if(!why)return{d:d0};
 do t=dAdd(t,1);while(offNm(t));return t.startsWith(ym)?{d:+t.slice(8),d0,why}:{d:d0,d0,why,nx:t}}
const iRa=w=>w+((w.charCodeAt(w.length-1)-0xAC00)%28?'이라':'라');
const bdTx=b=>!b.why?'':b.d0+'일이 '+iRa(b.why)+' '+(b.nx?'실제 출금은 '+(+b.nx.slice(5,7))+'/'+(+b.nx.slice(8)):b.d+'일 출금');
/* 반복 일정의 k번째 날짜(음력 반복은 lm·ld로) */
function stepE(e,k){if(e.unit!=='lyear')return step(e.start,k,e.unit,e.n||1);const p=sol2lun(e.start);return p&&lun2sol(p.y+k*(e.n||1),e.lm,e.ld)}
function step(s,k,u,n){const d=prs(s);if(u==='day'||u==='week'){d.setDate(d.getDate()+k*n*(u==='week'?7:1));return ymd(d)}
 const t=new Date(d.getFullYear(),d.getMonth()+k*n*(u==='year'?12:1),1);t.setDate(Math.min(d.getDate(),dim(t.getFullYear(),t.getMonth())));return ymd(t)}
function occurs(e,d){if(e.type==='once')return e.start===d;if(e.type==='range')return e.start<=d&&d<=(e.end||e.start);
 if(d<e.start)return false;const u=e.unit,n=e.n||1;if(u==='lyear'){const p=sol2lun(d),a=sol2lun(e.start);return !!(p&&a&&!p.l&&(p.y-a.y)%n===0&&p.m===e.lm&&lun2sol(p.y,e.lm,e.ld)===d)}if(u==='day'||u==='week')return dd(d,e.start)%(n*(u==='week'?7:1))===0;
 const a=prs(e.start),b=prs(d),m=(b.getFullYear()-a.getFullYear())*12+b.getMonth()-a.getMonth();
 return m%(n*(u==='year'?12:1))===0&&b.getDate()===Math.min(a.getDate(),dim(b.getFullYear(),b.getMonth()))}
/* 11.33 지난 일정 중 '확인·완료'가 필요한 것만(만료·갱신 등). 생일·모임·병원 같은 일정은 날짜가 지나면 저절로 끝난 걸로 봄 (사용자 2026-12-20) */
const needCk=e=>['통신','카드','보험','차량'].includes(e.cat)||/만료|만기|갱신|마감|납부|제출|신청|해지|검사/.test(e.title||'');
function overdue(e,t){if(!needCk(e))return null;const dn=e.done||{};
 if(e.type==='once')return e.start<t&&!dn[e.start]?{key:e.start,date:e.start}:null;
 if(e.type==='range'){const x=e.end||e.start;return x<t&&!dn[e.start]?{key:e.start,date:x}:null}
 let last=null;for(let k=0;k<3000;k++){const x=stepE(e,k);if(!x||x>=t)break;last=x}return last&&!dn[last]?{key:last,date:last}:null}
const keyOf=(e,d)=>e.type==='range'?e.start:d;
const rtxt=e=>e.unit==='lyear'?((e.n||1)>1?e.n+'년마다':'매년')+' 음력 '+e.lm+'월 '+e.ld+'일':(e.n||1)===1?UE[e.unit]:(e.n+UN[e.unit]+'마다');
const tagOf=e=>[e.cat,e.type==='repeat'?'반복 · '+rtxt(e):e.type==='range'?'기간 · '+e.start.slice(5)+' ~ '+(e.end||e.start).slice(5):''].filter(Boolean).join(' · ');
function mark(id,key){const e=JSON.parse(JSON.stringify(D[id]));e.done=e.done||{};if(e.done[key])delete e.done[key];else e.done[key]=true;persist(id,e)}
function rAlerts(){const t=TD(),od=[];by('e').forEach(id=>{const o=overdue(D[id],t);if(o)od.push({id,e:D[id],o})});od.sort((a,b)=>a.o.date<b.o.date?-1:1);
 const A=$('#alerts');A.innerHTML='';if(!od.length)return;const w=mk('div','alert');w.appendChild(mk('b','','⚠ 기한이 지난 일정 '+od.length+'건 · 확인해 주세요'));
 od.forEach(x=>{const r=mk('div','arow'),s=mk('span','',x.e.title);s.appendChild(mk('small','',x.o.date+' ('+dd(t,x.o.date)+'일 지남)'));const b=mk('button','','확인·완료');b.onclick=()=>mark(x.id,x.o.key);r.append(s,b);w.appendChild(r)});A.appendChild(w)}
function nextOcc(e,t){const dn=e.done||{};
 if(e.type==='once')return e.start>=t&&!dn[e.start]?e.start:null;
 if(e.type==='range'){const z=e.end||e.start;return z>=t&&!dn[e.start]?(e.start>=t?e.start:t):null}
 for(let k=0;k<3000;k++){const x=stepE(e,k);if(!x)return null;if(x>=t)return x}return null}
let kpg=0,ksig='',kps=(()=>{try{return +localStorage.getItem('kps')||10}catch(e){return 10}})();
function kBar(C,n){const pages=Math.max(1,Math.ceil(n/kps));if(kpg>=pages){kpg=pages-1}if(n<=5)return;const w=mk('div','kbar');w.style.cssText='display:flex;align-items:center;justify-content:center;gap:8px;margin-top:10px;flex-wrap:wrap';
 const pv=mk('button','','‹'),nx=mk('button','','›'),sl=mk('select','');pv.style.cssText=nx.style.cssText='padding:5px 12px';pv.disabled=kpg<=0;nx.disabled=kpg>=pages-1;pv.onclick=()=>{kpg--;rKey()};nx.onclick=()=>{kpg++;rKey()};
 [5,10,20,30].forEach(v=>{const o=mk('option','',v+'개씩');o.value=v;if(v===kps)o.selected=true;sl.appendChild(o)});sl.onchange=()=>{kps=+sl.value;kpg=0;try{localStorage.setItem('kps',kps)}catch(e){}rKey()};
 w.append(pv,mk('span','tag',(kpg+1)+' / '+pages+'쪽 · 총 '+n+'건'),nx,sl);C.appendChild(w)}
function rKey(){$$('#km button').forEach(b=>b.classList.toggle('on',b.dataset.k===kmode));{const open=!!kmode;$('#kcf').classList.toggle('hide',!open);$('#key').classList.toggle('hide',!open);$('#km').closest('.card').classList.toggle('kmin',!open);{const kb=$('#km [data-k="key"]'),t0=TD();let nk=0,nx=null;by('e').forEach(i=>{const n=nextOcc(D[i],t0);if(!n)return;nk++;const d=dd(n,t0);if(!nx||d<nx.d)nx={d,ti:D[i].title}});kb.innerHTML='';kb.appendChild(mk('span','kmt','주요 일정'+(nk?' '+nk+'건':'')));if(!open&&nx)kb.appendChild(mk('span','kmn',(nx.d===0?'오늘':'D-'+nx.d)+' · '+nx.ti))}if(!open){$('#kcount').textContent='';return}}const kf=$('#kcf');kf.innerHTML='';['전체',...EC.filter(c=>by('e').some(i=>(D[i].cat||'기타')===c))].forEach(c=>{const b=mk('button',c===kcat?'on':'',(ECI[c]?ECI[c]+' ':'')+c);b.onclick=()=>{kcat=c;rKey()};kf.appendChild(b)});const t=TD(),K=[];by('e').forEach(id=>{const e=D[id];if(kcat!=='전체'&&(e.cat||'기타')!==kcat)return;const n=nextOcc(e,t);if(n)K.push({id,e,n,d:dd(n,t)})});K.sort((a,b)=>a.d-b.d);{const sg=kmode+'|'+kcat;if(sg!==ksig){kpg=0;ksig=sg}}const KP=K.slice(kpg*kps,kpg*kps+kps);
 const C=$('#key');C.innerHTML='';$('#kcount').textContent=K.length?K.length+'건':'';
 if(!K.length){C.appendChild(mk('div','empty','다가오는 일정이 없어요. 달력에서 날짜를 눌러 일정을 추가해 보세요.'));return}
 const g=mk('div','tg1'),W='일월화수목금토',F=s=>{const q=prs(s);return q.getFullYear()+'.'+(q.getMonth()+1)+'.'+q.getDate()+' ('+W[q.getDay()]+')'};
 (kcat==='전체'?[null]:[kcat]).forEach(cn=>{const KK=cn?KP.filter(x=>(x.e.cat||'기타')===cn):KP;if(!KK.length)return;if(cn)C.appendChild(mk('div','dh',cn+' · '+KK.length+'건'));const g=mk('div','tg1');KK.forEach(x=>{const prog=x.e.type==='range'&&x.e.start<t,k=tile(ECC[x.e.cat]||ECC['기타'],()=>openSheet('sch',x.id)),LB=mk('div','rl'),RB=mk('div','rr');k.classList.add('row','uic');k.append(icS(ECI[x.e.cat]||'🗓️'),LB,RB);LB.appendChild(mk('div','tn',x.e.title));
  {const bg=mk('div','tbig',prog?'진행 중':x.d===0?'D-day':'D-'+x.d);if(prog||x.d<=7)bg.style.color='var(--warn)';else if(x.d<=30)bg.style.color='#EA580C';RB.appendChild(bg)}RB.appendChild(mk('small','',prog?'~ '+F(x.e.end||x.e.start):F(x.n)));
  const tg=tagOf(x.e);if(tg)LB.appendChild(mk('small','',tg));
  g.appendChild(k)});C.appendChild(g)});kBar(C,K.length)}
/* 11.57 목록 앞 작은 아이콘 칸: 일정은 분류, 결제·사용금액은 지출 분류(CATI, js/ledger.js) */
const ECI={'통신':'📱','카드':'💳','보험':'🛡️','주요행사':'🎉','차량':'🚗','주거·관리':'🏠','기타':'🗓️'},icS=t=>mk('i','ici sm',t);
const calIc=x=>{const o=D[x.id]||{};return x.ty==='led'?CATI[o.cat]||'📦':x.ty==='fx'&&o.g==='card'?'💳':CATI[fxCat(o)]||'📦'};
const EC=['통신','카드','보험','주요행사','차량','주거·관리','기타'],ECC={'통신':'#16A34A','카드':'#2563EB','보험':'#7C3AED','주요행사':'#DB2777','차량':'#D97706','주거·관리':'#0891B2','기타':'#64748B'};
/* 달력 보기 3가지(v10.10~): 일정 / 결제금액(통장에서 빠져나가는 날) / 사용금액(실제로 쓴 날). 금액 기준은 가계부 '결제금액·사용금액'과 같음 */
let calv=(()=>{try{const v=localStorage.getItem('calv');return ['ev','pay','use'].includes(v)?v:'ev'}catch(e){return 'ev'}})();
const CVC={pay:'#4361EE',use:'#E8590C'},CVN={pay:'결제',use:'사용'};
const swon=n=>n>=1e8?(n/1e8).toFixed(1).replace(/\.0$/,'')+'억':n>=1e6?Math.round(n/1e4)+'만':n>=1e4?(n/1e4).toFixed(1).replace(/\.0$/,'')+'만':fm(n);
// 11.50 일정 달력에도 금액이 매달 다른 고정비(관리비)를 카드 출금처럼 표시(카드로 내는 건 카드 출금에 들어 있어 뺌)
function evPays(ym){const R=cardPays(ym);fxList(ym).forEach(({it,v})=>{if(!it.va||pcAt(it,ym)||!(v.a>0))return;const d=+fxDay(ym,v.d).slice(8);(R[d]||(R[d]=[])).push({id:it.id,nm:fxNm(it.id),a:v.a,es:v.es,va:true})});return R}
function moneyDays(ym,mode){const[y,m]=ym.split('-').map(Number),last=dim(y,m-1),R={},nd=[];let tot=0;
 const add=(d,o)=>{d=Math.min(Math.max(1,+d||1),last);(R[d]||(R[d]=[])).push(o);tot+=o.a};const FL=fxList(ym);
 FL.forEach(({it,v})=>{const cd=it.g==='card';
  if(cd&&mode==='use'){const u=(it.u||{})[ym]||0;if(u){nd.push({nm:it.nm,a:u,ty:'fx',id:it.id});tot+=u}/* 11.59 카드할인·알림서비스는 날짜 칸엔 안 넣고 월 합계에서만(사용자 2026-12-23) */const j=clAdj(it,ym);if(j){nd.push({nm:it.nm+' '+clNm(it,ym,j),a:j,ty:'fx',id:it.id,adj:clNm(it,ym,j),tg:'결제 마감 · '+mmOf(ymAdd(ym,1))+'월 실제 결제금액과 차이'});tot+=j}return}
  if(mode==='pay'&&pcAt(it,ym)&&cAct(D[pcAt(it,ym)],ymAdd(ym,1))){const pt=ptAmt(it.id,ym);if(pt)add(v.d,{nm:it.nm,a:pt,ty:'fx',id:it.id,tg:'포인트 결제 · 고정비',fx:true});return}/* 11.65 포인트 몫은 현금처럼 그 달 결제 */
  const a=mode==='use'?useOf(it,v,ym):cd?payOf(it,v,ym):cfAmt(it,v,ym)+ptAmt(it.id,ym),bd=cd&&mode==='pay'?cDay(it,ym,v.d):v,bl=cd&&mode==='pay'&&billOf(it,ym);if(a>0||bl)add(bd.d,{nm:it.nm+(cd&&mode==='pay'?' 출금':''),a,ty:'fx',id:it.id,tg:(cd?'카드 · '+mmOf(prevYm(ym))+'월 사용분'+(bl?' · 청구액('+bl.src+') '+won(bl.a):'')+(bd.wd&&bd.d!==v.d?' · 문자에 적힌 출금일':''):(ptAll(cfV(it.id,ym))?'포인트 결제 · ':pcAt(it,ym)?(ptAmt(it.id,ym)?'포인트 '+won(ptAmt(it.id,ym))+' + ':'')+'카드 · '+D[pcAt(it,ym)].nm+' · ':'')+(v.es?'예상 금액 · ':'')+'고정비')+(bdTx(bd)?' · '+bdTx(bd):''),fx:!cd,es:v.es})});
 if(mode==='pay'){const pm=prevYm(ym);fxList(pm).forEach(({it,v})=>{const ci=pcAt(it,pm);if(!ci||!(cfAmt(it,v,pm)>0))return;const c=D[ci],cv=cAct(c,ym);
  if(cv)add(cDay(c,ym,cv.d).d,{nm:it.nm,a:cfAmt(it,v,pm),ty:'fx',id:it.id,tg:c.nm+' 결제에 포함 · '+mmOf(pm)+'월 '+(v.d>=31?'말일':v.d+'일')+' 납부분',fx:true})})}
 vxList(ym).forEach(x=>{if(x.a>0)add(x.d,{nm:x.nm,a:x.a,ty:'vx',id:x.id,tg:x.au==='lp'?'청주페이':'별도 관리'})});
 lpTx(ym).forEach(i=>{const x=D[i];add(x.date.slice(8),{nm:x.shop||x.cat,a:x.amt||0,ty:'led',id:i,tg:'청주페이 · '+(x.cat||'미분류')})});/* 11.24 청주페이는 결제=사용, 쓴 날에 */
 cashTx(ym).filter(i=>!D[i].card||(mode==='pay'&&!cLater(i,ym))).forEach(i=>{const x=D[i];add(x.date.slice(8),{nm:x.shop||x.cat,a:x.amt||0,ty:'led',id:i,tg:'그 밖의 지출 · '+(x.cat||'미분류')})});/* 11.28 카드 칸에 안 잡힌 지출도 쓴 날에 */
 if(mode==='use')/* 11.67 이 달에 카드 항목이 없어도 빠뜨리지 않음 */cardTx(ym).forEach(i=>{const x=D[i];add(x.date.slice(8),{nm:x.shop||x.cat,a:x.amt||0,ty:'led',id:i,tg:'카드 · '+x.cat+(x.hb?' · 할부 '+x.hb.i+'/'+x.hb.n:'')})});
 Object.values(R).forEach(L=>L.sort((a,b)=>b.a-a.a));return{R,tot,nd}}
/* v10.69 결제/사용 합계를 누르면 그 달 전체 목록: 금액순·날짜순, 고정비 빼기 (설정은 이 기기에 기억) */
let evo=false;/* 11.54 일정 보기: 달력 위 '오늘의 일정' 칸을 눌러 목록을 펼쳤는지(다른 날을 누르면 접힘) */
let calAll=false,cals=(()=>{try{return localStorage.getItem('cals')||'a'}catch(e){return 'a'}})(),calnf=(()=>{try{return localStorage.getItem('calnf')==='1'}catch(e){return false}})();
function rCalAll(ym,M){const Dl=$('#dlist');Dl.innerHTML='';const all=[];Object.entries(M.R).forEach(([d,L])=>L.forEach(x=>all.push({...x,d:+d})));M.nd.forEach(x=>all.push({...x,d:0,tg:x.tg||'카드 · 날짜 없는 사용분'}));
 const L=all.filter(x=>!(calnf&&x.fx)).sort((a,b)=>!!b.adj-!!a.adj||(cals==='a'?b.a-a.a||a.d-b.d:a.d-b.d||b.a-a.a)),sum=L.reduce((s,x)=>s+x.a,0),fxs=all.filter(x=>x.fx).reduce((s,x)=>s+x.a,0);
 $('#dtt').textContent=mmOf(ym)+'월 전체 '+CVN[calv]+' · '+L.length+'건 · '+won(sum);
 const bar=mk('div','cab'),sg=mk('div','seg');[['a','금액순'],['d','날짜순']].forEach(([k,t])=>{const b=mk('button',cals===k?'on':'',t);b.onclick=()=>{cals=k;try{localStorage.setItem('cals',k)}catch(e){}render()};sg.appendChild(b)});
 const nf=mk('button','cnf'+(calnf?' on':''),(calnf?'✓ ':'')+'고정비 빼기');nf.onclick=()=>{calnf=!calnf;try{localStorage.setItem('calnf',calnf?'1':'')}catch(e){}render()};bar.append(sg,nf);Dl.appendChild(bar);
 {const o=inSum(ym);if(o.tot||o.own)Dl.appendChild(mk('div','bnote','💰 수입 '+inBrk(o)+(o.own?' · 별도수입 '+won(o.own)+'(합계 밖)':'')))}
 if(calnf&&fxs)Dl.appendChild(mk('div','bnote','고정비 '+won(fxs)+'을 뺐어요.'+(calv==='pay'?' 카드 결제는 한 줄로 보여요(카드별 내역은 사용금액에서).':'')));
 if(!L.length)Dl.appendChild(mk('div','empty','이 달에는 '+(calnf?'고정비 말고 ':'')+(calv==='pay'?'빠져나가는 돈이 없어요.':'쓴 돈이 없어요.')));
 L.forEach(x=>{const r=mk('div','item uic'),w=mk('div','it');w.appendChild(mk('b','',x.nm));w.appendChild(mk('div','tag',(x.d?mmOf(ym)+'/'+x.d:x.adj?'월 합계에서만 계산':'날짜 없음')+(x.tg?' · '+x.tg:'')));w.onclick=()=>{if(x.ty!=='led')lmo=prs(ym+'-01');openSheet(x.ty,x.id)};r.append(icS(x.adj?'🏷️':calIc(x)),w,mk('div','amt',won(x.a)));Dl.appendChild(r)})}
function incDays(ym){const R={};let tot=0;by('t').forEach(id=>{const x=D[id];if(!hhIn(x)||!x.date||!x.date.startsWith(ym)||(incv==='w'&&inKind(x)!=='wage'))return;const d=+x.date.slice(8,10);(R[d]=R[d]||[]).push({id,a:x.amt||0,nm:x.shop||x.cat||'입금',c:x.cat||''});tot+=x.amt||0});return{R,tot}}
const moS=(c,t)=>mk('span',c+(t.length>5?' lg':''),t);/* 11.57 달력 금액: 글자가 길면(+1200만) 조금 작게 */
function rSch(){const t=TD(),ids=by('e'),y=cur.getFullYear(),m=cur.getMonth(),ym=y+'-'+P(m+1),mv=calv!=='ev';$('#ttl').textContent=y+'년 '+(m+1)+'월';
 $$('#cv button').forEach(b=>b.classList.toggle('on',b.dataset.c===calv));$('#add').textContent=mv?'+ 사용내역 추가':'+ 일정 추가';
 const M=mv?moneyDays(ym,calv):null,mx=M?Math.max(1,...Object.values(M.R).map(L=>L.reduce((s,x)=>s+x.a,0))):1,col=CVC[calv];
 /* v11.53 합계는 같은 크기 세 칸: 합계(누르면 전체 목록) / 수입(누르면 임금 ↔ 임금+기타) / 차이 — 수입이 없는 달은 합계 한 칸 */
 {const S=$('#cvs');S.classList.remove('hide','one','lg','ev');S.innerHTML='';$('#evl').innerHTML='';if(mv){const I=incDays(ym),o=inSum(ym),nd=M.nd.reduce((s,x)=>s+(x.adj?0:x.a),0),aj=M.nd.filter(x=>x.adj),ajT=[...new Set(aj.map(x=>x.adj))].map(k=>k+' '+won(aj.filter(x=>x.adj===k).reduce((s,x)=>s+x.a,0))).join(' · '),hasIn=!!(o.tot||o.own);
  const box=(cls,lb,v,go)=>{const b=mk(go?'button':'div','cvb '+cls);const w=mk('b','',v.replace('원',''));w.appendChild(mk('i','','원'));b.append(lb,w);if(go)b.onclick=go;S.appendChild(b);return b};
  box(calAll?'on':'',mk('small','',CVN[calv]+' 합계 '+(calAll?'▴':'▾')+(!hasIn&&ajT?' · '+ajT+' 반영':'')),won(M.tot),()=>{calAll=!calAll;render()}).title='전체 목록 보기'+(nd?' · 날짜 없는 카드 사용 '+won(nd)+' 포함':'')+(ajT?' · '+ajT+' 반영':'');
  S.classList.toggle('one',!hasIn);S.classList.toggle('lg',hasIn&&Math.max(M.tot,I.tot,Math.abs(I.tot-M.tot))>=1e7);
  if(hasIn){const bl=I.tot-M.tot;box('in',incTg(mk('small')),'+'+won(I.tot),()=>setIncv(incv==='w'?'a':'w')).title='누르면 임금 ↔ 임금+기타 · '+inBrk(o)+(o.own?' · 별도 '+won(o.own):'');
   box('cvd '+(bl<0?'neg':'in'),mk('small','','차이'),(bl<0?'−':'+')+won(Math.abs(bl))).title='수입 − '+CVN[calv]}
  S.style.setProperty('--mc',col)}}
 const CPM=mv?{}:evPays(ym),C=$('#cal');C.innerHTML='';C.classList.toggle('money',mv);const IM=mv?incDays(ym):null;if(mv)C.style.setProperty('--mc',col);'일월화수목금토'.split('').forEach(w=>C.appendChild(mk('div','dow',w)));
 const f=new Date(y,m,1);f.setDate(1-f.getDay());
 const nC=Math.ceil((new Date(y,m+1,0).getDate()+new Date(y,m,1).getDay())/7)*7; /* v10.71 다음 달만 있는 줄은 빼서 한 화면에 */
 for(let i=0;i<nC;i++){const d=new Date(f);d.setDate(f.getDate()+i);const s=ymd(d);
  const b=mk('button','day'+(d.getMonth()!==m?' out':'')+(s===t?' today':'')+(s===sel?' sel':'')+(d.getDay()===0?' sun':d.getDay()===6?' sat':''));b.appendChild(mk('span','n',d.getDate()));
  if(mv){const L=d.getMonth()===m&&M.R[d.getDate()],IN=d.getMonth()===m&&IM.R[d.getDate()];
   /* 11.60 위에서부터 날짜 → 입금 → 출금 → 건수. 건수가 없는 날도 빈 줄을 두어 출금 금액이 늘 같은 높이에 오게 함(사용자 2026-12-23) */
   if(IN){b.classList.add('inc');b.appendChild(moS('mi','+'+swon(IN.reduce((a,x)=>a+x.a,0))))}
   if(L){const sum=L.reduce((a,x)=>a+x.a,0);b.classList.add('has');b.style.setProperty('--h',Math.round(5+25*Math.sqrt(Math.max(0,sum)/mx))+'%');b.appendChild(moS('mo',(L.some(x=>x.es)?'약 ':'')+swon(sum)))}
   if(L||IN)b.appendChild(mk('span','mn',L&&L.length>1?L.length+'건':''))}
  else{const L=ids.filter(id=>occurs(D[id],s)),CP=d.getMonth()===m&&CPM[d.getDate()]||[],n=L.length+CP.length;
  L.slice(0,2).forEach(id=>{const e=D[id],dn=(e.done||{})[keyOf(e,s)];{const c=mk('span','chip'+(dn?' dn':s<t&&needCk(e)?' late':''),e.title);c.style.borderLeft='3px solid '+(ECC[e.cat]||ECC['기타']);b.appendChild(c)}});
  CP.slice(0,Math.max(0,2-L.length)).forEach(x=>b.appendChild(mk('span','chip cpay',cpShort(x.nm)+' '+(x.es?'약 ':'')+swon(x.a))));
  if(n>2)b.appendChild(mk('span','more','+'+(n-2)))}
  b.onclick=()=>{sel=s;calAll=evo=false;if(d.getMonth()!==m)cur=new Date(d.getFullYear(),d.getMonth(),1);render()};C.appendChild(b)}
 const sd=prs(sel),dh=(sd.getMonth()+1)+'월 '+sd.getDate()+'일 ('+'일월화수목금토'[sd.getDay()]+')'+(sel===t?' · 오늘':'');
 const Dl=$('#dlist');Dl.innerHTML='';
 $('#sch').classList.toggle('evm',!mv);
 if(mv&&calAll){rCalAll(ym,M);return}
 if(mv){const sm=sel.slice(0,7),MM=sm===ym?M:moneyDays(sm,calv),L=MM.R[sd.getDate()]||[],sum=L.reduce((a,x)=>a+x.a,0);$('#dtt').textContent=dh+(sum?' · '+CVN[calv]+' '+won(sum):'');
  const IL=(sm===ym?IM:incDays(sm)).R[sd.getDate()]||[];
  if(!L.length&&!IL.length)Dl.appendChild(mk('div','empty',calv==='pay'?'이 날은 빠져나가는 돈이 없어요.':'이 날은 쓴 돈이 없어요.'));
  L.forEach(x=>{const r=mk('div','item uic'),w=mk('div','it');w.appendChild(mk('b','',x.nm));if(x.tg)w.appendChild(mk('div','tag',x.tg));w.onclick=()=>{if(x.ty!=='led')lmo=new Date(sd.getFullYear(),sd.getMonth(),1);openSheet(x.ty,x.id)};r.append(icS(calIc(x)),w,mk('div','amt',won(x.a)));Dl.appendChild(r)});
  IL.forEach(x=>{const r=mk('div','item cini uic'),w=mk('div','it');w.appendChild(mk('b','',x.nm+' 입금'));w.appendChild(mk('div','tag',x.c));w.onclick=()=>openSheet('led',x.id);r.append(icS('💰'),w,mk('div','amt in','+'+won(x.a)));Dl.appendChild(r)});
  return}
 $('#dtt').textContent=dh;
 const dl=ids.filter(id=>occurs(D[id],sel)),cp=(sel.slice(0,7)===ym?CPM:evPays(sel.slice(0,7)))[sd.getDate()]||[],n=dl.length+cp.length;
 const fill=Dl=>{if(!n)Dl.appendChild(mk('div','empty','이 날은 일정이 없어요.'));dl.forEach(id=>Dl.appendChild(item(id,sel)));
 cp.forEach(x=>{const r=mk('div','item cpi uic'),w=mk('div','it');w.appendChild(mk('b','',x.va?x.nm+(x.es?' (예상)':''):x.nm+' 출금'));w.appendChild(mk('div','tag',x.va?(x.es?'예상 금액 · 낸 뒤 눌러서 확정하세요':'고정비 · 확정'):mmOf(prevYm(sel.slice(0,7)))+'월 사용분'+(x.bill?' · 실제 청구액':' · 앱 계산')+(x.bt?' · '+x.bt:'')+(x.wd?' · 문자에 적힌 출금일':'')));w.onclick=()=>{lmo=new Date(sd.getFullYear(),sd.getMonth(),1);openSheet('fx',x.id)};r.append(icS(x.va?'🏠':'💳'),w,mk('div','amt',won(x.a)));Dl.appendChild(r)})};
 fill(Dl);
 /* 11.54 고른 날의 일정을 달력 위 칸으로(결제·사용금액 합계 칸과 같은 높이). 휴대폰은 이 칸을 누르면 목록이 펼쳐지고 달력 아래 목록은 숨김, 넓은 화면은 오른쪽 목록 그대로 */
 const S=$('#cvs');S.classList.add('one','ev');const nar=!matchMedia('(min-width:860px)').matches,op=evo&&n&&nar,go=n&&nar,b=mk(go?'button':'div','cvb'+(n?'':' no')+(op?' on':'')),h=mk('small','',dh+(sel===t?'의 일정':' 일정'));
 if(n)h.appendChild(mk('em','',n+'건'+(go?(op?' ▴':' ▾'):'')));
 b.append(h,mk('b','',n?[...dl.map(id=>D[id].title),...cp.map(x=>x.nm+(x.va?'':' 출금'))].join(' · '):'일정이 없어요'));
 if(go){b.setAttribute('aria-expanded',!!op);b.onclick=()=>{evo=!evo;render()}}S.appendChild(b);if(op)fill($('#evl'));
 }
function item(id,s,up){const e=D[id],key=keyOf(e,s),dn=(e.done||{})[key],r=mk('div','item uic'),c=mk('button','ck'+(dn?' on':''),dn?'✓':'');c.setAttribute('aria-label','완료 표시');c.onclick=()=>mark(id,key);
 const w=mk('div','it'+(dn?' dn':''));w.appendChild(mk('b','',(e.key?'★ ':'')+e.title));const tg=[tagOf(e),mShow(e.memo)].filter(Boolean).join(' · ');
 if(tg||up)w.appendChild(mk('div','tag',(up?s.slice(5).replace('-','/')+' · ':'')+tg));w.onclick=()=>openSheet('sch',id);r.append(icS(ECI[e.cat]||'🗓️'),w);
 if(up){const k=dd(s,TD());r.appendChild(mk('div','dd',k===0?'D-day':'D-'+k))}r.appendChild(c);return r}
const lnEv=id=>!!id&&(by('l').some(i=>D[i].ev===id)||(D[id]&&D[id].memo==='자산·대출 연동'));
function skVis(){const x=$('#ecat').value==='주요행사'||lnEv(edId);$('#skw').classList.toggle('hide',x);if(x)$('#sk').checked=false}
function evEn(e){return e.type==='range'?(e.end||e.start):e.type==='repeat'?(nextOcc(e,TD())||e.start):e.start}
function mkSubFromEv(id,e){const gi='g'+Date.now().toString(36)+'e';persist(gi,{nm:subNm(e.title),cat:SCMAP[e.cat]||'기타',co:'',amt:0,pd:0,st:'',en:evEn(e),memo:'일정에서 등록',ev:id,evFrom:true});return gi}
function linkSub(doc,id,oldId){const want=$('#sk').checked&&doc.cat!=='주요행사'&&!lnEv(id)&&!(doc.memo==='자산·대출 연동'),old=oldId&&D[oldId]&&D[oldId].sub&&D[D[oldId].sub]?D[oldId].sub:'';
 if(want){if(old){persist(old,{...D[old],en:evEn(doc)||D[old].en,ev:id});doc.sub=old}else{doc.sub=mkSubFromEv(id,doc);toast('가입현황에도 등록했어요. 금액·업체는 가입현황에서 채워 주세요.')}}
 else if(old){persist(old,{...D[old],ev:'',evFrom:false});toast('가입현황에는 그대로 남겨 뒀어요.')}}
function rLinkAl(){if(view!=='sch'||!loaded)return;const L=by('e').filter(i=>{const e=D[i];return ['통신','보험'].includes(e.cat)&&!e.nx&&!(e.sub&&D[e.sub])&&!by('g').some(g=>D[g].ev===i||D[g].rv===i)});if(!L.length)return;
 const w=mk('div','alert');w.appendChild(mk('b','','📋 가입현황에 아직 없는 일정 '+L.length+'건'));
 L.slice(0,4).forEach(i=>{const e=D[i],r=mk('div','arow'),b=mk('button','','가입현황에 추가'),x=mk('button','','제외');r.appendChild(mk('span','',e.title));
  b.onclick=()=>{const gi=mkSubFromEv(i,e);persist(i,{...D[i],sub:gi});toast('가입현황에 추가했어요.')};x.onclick=()=>persist(i,{...D[i],nx:true});r.append(b,x);w.appendChild(r)});
 if(L.length>4)w.appendChild(mk('small','tag','외 '+(L.length-4)+'건은 위 항목을 처리하면 이어서 보여요.'));$('#alerts').appendChild(w)}
