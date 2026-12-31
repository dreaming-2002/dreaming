/* 월간/연간 보고서 */
/* ===== reports (monthly / annual, A4) ===== */
const RP={bl:'#2F4FD8',or:'#EE8A00',up:'#D6336C',dn:'#0A9168'};
const rpE=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const rpMan=n=>{n=Math.round(n);const a=Math.abs(n);if(a>=1e8)return(n/1e8).toFixed(1).replace(/\.0$/,'')+'억';if(a>=1e4)return Math.round(n/1e4).toLocaleString('ko-KR')+'만';return n.toLocaleString('ko-KR')};
const rpPc=(a,b)=>b>0?(a-b)/b*100:null;
const rpPcT=(a,b)=>{const d=rpPc(a,b);return d==null?'비교 불가':(d>=0?'+':'-')+Math.abs(d).toFixed(1)+'%'};
function rptM(ym){const G={card:{p:0,u:0},ins:{p:0,u:0},vx:{p:0,u:0}};
 fxList(ym).forEach(({it,v})=>{const g=G[it.g==='card'?'card':'ins'];g.p+=payOf(it,v,ym);g.u+=useOf(it,v,ym)});G.ins.p+=ledCalc(ym).EX.reduce((s,x)=>s+x.a,0);
 vxView(ym).forEach(x=>{G.vx.p+=x.a-(x.pl||0);G.vx.u+=x.a});
 const pay=G.card.p+G.ins.p+G.vx.p,use=G.card.u+G.ins.u+G.vx.u;let out=0,n=0;
 by('t').forEach(i=>{const x=D[i];if(!x.date||!x.date.startsWith(ym))return;n++;if(x.type!=='in')out+=x.amt});
 return{ym,G,pay,use,inc:rpHh(ym).tot/* v10.67 집 살림 수입만(별도수입 제외) */,out,has:pay>0||use>0||n>0}}
// 표: rpTbl=연간(정렬을 style로), rpTb=월간(정렬을 class로)
const rpTab=(cls,at,heads,rows,al,tot)=>{const r=(t,C)=>'<tr>'+C.map((c,i)=>'<'+t+' '+at+al[i]+'">'+c+'</'+t+'>').join('')+'</tr>';return'<table class="'+cls+'"><thead>'+r('th',heads)+'</thead><tbody>'+rows.map(x=>r('td',x)).join('')+'</tbody>'+(tot?'<tfoot>'+r('td',tot)+'</tfoot>':'')+'</table>'};
const rpTbl=(heads,rows,al,tot)=>rpTab('rt','style="text-align:',heads,rows,al,tot),rpTb=(heads,rows,al,tot,cls)=>rpTab('mt'+(cls?' '+cls:''),'class="',heads,rows,al,tot);
const rpHead=(en,title,chip)=>'<div class="rh"><div><small>'+en+'</small><h1>'+title+'</h1></div><div class="rr">'+(chip?'<span class="chip" style="background:'+chip.c+'">'+chip.t+'</span>':'')+'<small>작성 '+TD().replace(/-/g,'.')+' · 앱 데이터 기준 자동 생성</small></div></div>';
const rpKpi=(l,v,s)=>'<div class="rk"><small>'+l+'</small><b>'+v+'</b><em>'+s+'</em></div>';
const rpBox=(t,h,cls)=>'<div class="rs '+(cls||'')+'"><h3>'+t+'</h3>'+h+'</div>';
const rpCn=k=>k==='저축'?'저축 (적금)':rpE(catNm(k));
/* ===== v10.33 월간 리포트(전문 보고서 형식) =====
   총지출 = 가계부 '사용금액'(고정비 + 카드 사용 + 별도 관리)과 같은 값. 분야별 합계도 이 합과 맞춤. */
function rpFxK(it){const g=D[it.gs||it.gs0],n=it.nm||'';
 if(it.kd==='sv'||/적금/.test(n))return'저축 (적금)';if(it.ls||it.ls0||it.kd==='ln'||/대출|상환/.test(n))return'대출';
 if((g&&g.cat==='보험')||(!g&&insNm(it)))return'보험';
 if(g||it.kd==='tel'||it.kd==='sub'||/통신|인터넷|SK|KT|LG|U\+|휴대폰|핸드폰|넷플릭스|유튜브|티빙|웨이브|디즈니|구독|멤버십|렌탈|정수기/.test(n))return'통신·구독';
 return'기타 고정비'}
function rpData(ym){const fix=[],cards=[],cat={},add=(k,a)=>{if(a)cat[k]=(cat[k]||0)+a};let fx=0,cu=0,cp=0,vx=0,vl=0,fp=0;
 fxList(ym).forEach(({it,v})=>{if(it.g==='card'){const u=useOf(it,v,ym),p=payOf(it,v,ym),ids=cTx(it,ym,false);let ts=0;ids.forEach(i=>{const x=D[i];ts+=x.amt||0;catEach(x,add)});const cj=clAdj(it,ym);if(cj)add(clNm(it,ym,cj),cj);add('카드 (내역 없이 입력)',Math.max(0,u-ts-cj));cards.push({it,u,p,bill:billOf(it,ym)});cu+=u;cp+=p}
  else{const a=useOf(it,v,ym),k=rpFxK(it);fix.push({it,v,a,k});fx+=a;fp+=payOf(it,v,ym);add(fxCatS(D[it.id]||it),a)/* 11.68 세부내역 '분류별'과 같은 분류로 */}});fp+=ledCalc(ym).EX.reduce((s,x)=>s+x.a,0);/* 11.40 지난달 카드 고정비(연간·끝난 것) 출금 */
 const VL=vxView(ym);VL.forEach(x=>{vx+=x.a;vl+=x.pl||0;if(x.lp){lpTx(ym).forEach(i=>catEach(D[i],add));vxList(ym).filter(o=>o.au==='lp').forEach(o=>add(o.cat||'미분류',o.a||0))}else if(x.cash)cashTx(ym).forEach(i=>catEach(D[i],add));else add(fxCat(D[x.id]||x),x.a)});/* 11.24 청주페이는 분류별로 */
 const shop={},nU={n:0,a:0};
 by('t').forEach(i=>{const x=D[i];if(x.type==='in'||!x.date||!x.date.startsWith(ym))return;
  const s=shN(x);shop[s]=shop[s]||{a:0,n:0,c:x.cat};shop[s].a+=x.amt||0;shop[s].n++;if(!x.cat||x.cat==='미분류'){nU.n++;nU.a+=x.amt||0}});
 const use=fx+cu+vx;const cn=Object.values(cardPays(ymAdd(ym,1))).flat().reduce((s,x)=>s+x.a,0);/* 11.76 다음 달 카드 결제 예정(카드로 내는 고정비 포함 — 다음 달 달력과 같음) */return{ym,fix,cards,cat,fx,cu,cn,cp,vx,var:cu+vx,use,pay:fp+cp+vx-vl,shop,nU}}
const rpNone=ym=>({ym,fix:[],cat:{},fx:0,cu:0,vx:0,var:0,use:0});
const rpTestB=t=>'<div class="mtest">⚠ '+t+'</div>';
const rpD=(a,b)=>{const d=rpPc(a,b);if(d==null)return'<span class="mz">–</span>';if(Math.abs(d)<.05)return'<span class="mz">0.0%</span>';return'<span class="'+(d>0?'mu':'md')+'">'+(d>0?'▲':'▼')+Math.abs(d).toFixed(1)+'%</span>'};
const rpSec=(no,t,h,sub)=>'<div class="ms"><h3><i>'+no+'</i>'+t+(sub?'<small>'+sub+'</small>':'')+'</h3>'+h+'</div>';
// v10.35: A4 한 장 분량 — 핵심만(요약 · 추이 · 분야별 · 분야별 월별 변화 · 고정비 · 카드 · 사용처). v10.45: 맨 아래 '들어온 돈' 표(rpInc) 추가
// v10.45 들어온 돈(수입): 언제 · 누가(받은 사람) · 누구에게서(준 사람) · 얼마. 받은 사람별 합계도 한 줄로
// 12.0(사용자 2026-12-30) 가계 수입(임금+기타)과 별도수입(아이 용돈 등 생활비 합계 밖)을 표 두 개로. 구분은 가계부와 같은 inKind
const rpSum=a=>a.reduce((s,x)=>s+(x.amt||0),0);
const rpWho=L=>{const W={},ord=[...WHO,'가족','미지정'];L.forEach(x=>{const w=whoTo(x)||'미지정';(W[w]=W[w]||[]).push(x)});return Object.keys(W).sort((a,b)=>ord.indexOf(a)-ord.indexOf(b)).map(w=>({w,L:W[w],a:rpSum(W[w])}))};
function rpInc(ym){const A=inList(ym),own=A.filter(x=>inKind(x)==='own'),hh=A.filter(x=>inKind(x)!=='own'),o=inSum(ym),MX=8;
 const nmOf=x=>rpE(x.cat==='용돈'||x.cat==='경조사'?(fromOf(x)||catX(x)):catX(x)+(inKind(x)==='etc'&&fromOf(x)?' · '+fromOf(x):''))+(x.why?' · '+rpE(x.why):''),dt=x=>x.date.slice(5).replace('-','.');
 const one=L=>rpTb(['날짜','받은 사람','내용','금액'],L.map(x=>[dt(x),rpE(whoNm(whoTo(x))||'–'),nmOf(x),'<b>'+won(x.amt)+'</b>']),['l','l','l w','r'],['합계','',L.length+'건','<b>'+won(rpSum(L))+'</b>'],'sm inc');
 /* 준 사람마다 받은 사람별 금액이 똑같고 모두 한 건씩이면 한 줄로. 이름은 모두 남김 */
 const many=(L,h)=>{const fam=x=>x.cat==='용돈'||x.cat==='경조사',M=new Map();L.forEach(x=>{const nm=fromOf(x)||catX(x),k=(fam(x)?'':catX(x))+'|'+nm;if(!M.has(k))M.set(k,{nm,c:fam(x)?'':catX(x),L:[]});M.get(k).L.push(x)});
  const S=new Map();[...M.values()].forEach((g,i)=>{const W=rpWho(g.L),one1=W.every(w=>w.L.length===1);g.W=W;g.one=one1;const k=one1?g.c+'|'+W.map(w=>w.w+w.a).join(','):'#'+i;if(!S.has(k))S.set(k,[]);S.get(k).push(g)});
  const w4=G=>{const W=G[0].W,same=W.every(w=>w.a===W[0].a),n=x=>rpE(whoNm(x.w)),v=x=>Math.round(x).toLocaleString('ko-KR');return G[0].one&&same?W.map(n).join('·')+(G.length*W.length>1?' <span style="white-space:nowrap">각 '+v(W[0].a)+'</span>':''):W.map(w=>'<span style="white-space:nowrap">'+n(w)+' '+(w.L.length>1?w.L.length+'건 ':'')+v(w.a)+'</span>').join(' · ')};
  const rows=[...S.values()].map(G=>({G,a:G.reduce((t,g)=>t+rpSum(g.L),0)})).sort((x,y)=>y.a-x.a);
  return rpTb([h,'받은 사람','금액'],rows.map(({G,a})=>[(G[0].c&&G[0].c!==G[0].nm?rpE(G[0].c)+' · ':'')+G.map(g=>'<span style="white-space:nowrap">'+rpE(g.nm)+'</span>').join(', '),w4(G),'<b>'+won(a)+'</b>']),['l w','l w','r'],['합계',L.length+'건','<b>'+won(rpSum(L))+'</b>'],'sm inc')};
 const H=hh.length?rpSec('','들어온 돈 (수입)',(hh.length>MX?many(hh,'내용'):one(hh))+'<div class="mnote"><b>구분</b> 임금 '+won(o.wage)+' · 기타수입 '+won(o.etc)+'</div>','생활비로 들어온 돈'):'';
 const O=own.length?rpSec('','별도수입',(own.length>MX?many(own,'준 사람'):one(own))+'<div class="mnote"><b>받은 사람별</b> '+rpWho(own).map(x=>rpE(whoNm(x.w))+' '+won(x.a)).join(' · ')+'</div>','수입 합계에 안 넣은 돈'):'';
 if(rpPrint){const no=t=>'<div class="mnone">'+t+'</div>';return'<div class="mg2 eq">'+(H||rpSec('','들어온 돈 (수입)',no('이 달에 들어온 돈이 없어요.'),'생활비로 들어온 돈'))+(O||rpSec('','별도수입',no('이 달에는 별도수입이 없어요.'),'수입 합계에 안 넣은 돈'))+'</div>'}
 return H||O?'<div class="incp">'+(H&&O?'<div class="mg2 eq">'+H+O+'</div>':H+O)+'</div>':''}
function rpMonth(ym){const Y=+ym.slice(0,4),M=+ym.slice(5),m=rpData(ym),six=[];for(let k=5;k>=0;k--){const q=ymAdd(ym,-k);six.push(!k?m:isTest(q)?rpNone(q):rpData(q))}// v10.80 LIVE0 전 달은 비교에서 뺌
 const pv=six[4],P3=six.slice(2,5).filter(x=>x.use>0),av=k=>P3.length?P3.reduce((a,x)=>a+x[k],0)/P3.length:0,a3=av('use');
 const today=TD(),live=today.slice(0,7)===ym,nD=dim(Y,M-1);
 const FIRST='첫 월간 보고서예요. 전월·평균 비교는 1월 보고서부터 나와요.',head='<header class="mh"><div><small>MONTHLY HOUSEHOLD FINANCE REPORT</small><h1>'+Y+'년 '+M+'월 가계 리포트</h1></div><div class="mhr"><span>대상 기간 '+Y+'.'+P(M)+'.01 – '+P(M)+'.'+nD+(live?' <b>· '+(+today.slice(8))+'일까지 집계</b>':'')+'</span><span>작성 '+today.replace(/-/g,'.')+' · 우리집 관리</span></div></header>'+(rpPrint?'':isTest(ym)?rpTestB(TEST_MSG+' 다른 달과 비교하지 않아요.'):ym===LIVE0?'<div class="mnote">'+FIRST+'</div>'/* 11.99 정식 첫 보고서라 주의(⚠) 표시 없이. 인쇄에선 칸 자리가 밀리지 않게 요약의 첫 줄로 */:'');
 const SI=rpInc(ym);
 if(!(m.use>0))return head+'<div class="mempty">이 달에는 아직 기록된 지출이 없습니다.</div>'+(()=>{let k=0;return SI.replace(/<i><\/i>/g,()=>'<i>'+P(++k)+'</i>')})();
 const fr=m.fx/m.use*100,pfr=pv.use?pv.fx/pv.use*100:null;
 /* 01 요약: 들어온 돈 → 나간 돈(결제) → 쓴 돈(사용) */
 const o=inSum(ym),oth=m.pay-m.cp,row=(l,v)=>'<div class="kl"><span>'+l+'</span><span>'+v+'</span></div>',sg=v=>'<span class="'+(v<0?'mu':'md')+'">'+(v<0?'−':'+')+won(Math.abs(v))+'</span>';
 const kp=(l,sb,v,h,c)=>'<div class="mk'+(c?' '+c:'')+'"><small><span class="kt">'+l+'</span> '+sb+'</small><b>'+v+'</b>'+h+'</div>';
 let cu=0,cm=0;for(let k=1;k<=M;k++){const q=Y+'-'+P(k);if(isTest(q))continue;const x=rptM(q);if(!x.has)continue;cu+=x.inc-x.pay;cm++}
 const K='<div class="mkr k4">'
  +kp('수입','임금+기타',won(o.tot),row('임금만',won(o.wage))+row('기타수입',won(o.etc)),'kin')
  +kp('사용금액',M+'월에 쓴 돈'+(live?' · '+(+today.slice(8))+'일까지':''),won(m.use),row('고정비 '+fr.toFixed(0)+'%',won(m.fx))+row('변동 '+(100-+fr.toFixed(0))+'%',won(m.var)),'kus')
  +kp('결제금액','통장에서 나간 돈',won(m.pay),row('카드 ('+mmOf(prevYm(ym))+'월분'+(ym===LIVE0?'·확인용':'')+')',won(m.cp))+row('고정비·별도',won(oth)),'kpa')
  +kp('남은 돈','수입 − 결제',sg(o.tot-m.pay),row('임금만으로',sg(o.wage-m.pay))+(cm>1?row(Y+'년 누적',sg(cu)):''),'kle')+'</div>';
 const C3={};P3.forEach(x=>Object.entries(x.cat).forEach(([k,v])=>C3[k]=(C3[k]||0)+v/P3.length));
 const T=rpPrint&&(isTest(ym)||ym===LIVE0)?[isTest(ym)?TEST_MSG+' 다른 달과 비교하지 않아요.':FIRST]:[];
 T.push('사용금액은 <b>'+won(m.use)+'</b>'+(isTest(prevYm(ym))?'':'으로 전월 대비 '+(pv.use?rpPcT(m.use,pv.use):'비교 불가'))+(P3.length?', 직전 '+P3.length+'개월 평균 대비 '+rpPcT(m.use,a3):'')+'입니다. 고정비 비중은 <b>'+fr.toFixed(1)+'%</b>'+(pfr!=null?'(전월 '+pfr.toFixed(1)+'%)':'')+'입니다.'+(live?' 진행 중인 달이라 이후 결제분은 아직 반영 전입니다.':''));
 {const mv=Object.keys({...m.cat,...pv.cat}).map(k=>[k,(m.cat[k]||0)-(pv.cat[k]||0)]).filter(x=>Math.abs(x[1])>=1e4).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,3);if(pv.use&&mv.length)T.push('전월 대비 분야별 변화가 큰 곳은 '+mv.map(([k,d])=>'<b>'+rpCn(k)+'</b> '+(d>0?'+':'−')+won(Math.abs(d))).join(', ')+'입니다.')}
 const cl=(t,n)=>t.length>n?t.slice(0,n)+'…':t,shR=Object.entries(m.shop).sort((a,b)=>b[1].a-a[1].a),shT=shR.reduce((a,x)=>a+x[1].a,0);
 if(shR.length>=3){const t3=shR.slice(0,3).reduce((a,x)=>a+x[1].a,0);T.push('상위 3개 사용처('+shR.slice(0,3).map(x=>rpE(rpPrint?cl(x[0],10):x[0])).join(', ')+')가 세부내역 지출의 '+Math.round(t3/shT*100)+'%를 차지합니다.'+(m.cn?' '+mmOf(ymAdd(ym,1))+'월 카드 결제 예정액은 <b>'+won(m.cn)+'</b>입니다.':''))}
 else if(m.cn)T.push(mmOf(ymAdd(ym,1))+'월 카드 결제 예정액은 <b>'+won(m.cn)+'</b>입니다.');
 if(m.nU.n)T.push('<span class="mz">미분류 '+m.nU.n+'건('+won(m.nU.a)+')을 분류하면 분석이 더 정확해집니다.</span>');
 const S1=rpSec('01','핵심 요약',K+'<ul class="mi">'+T.map(x=>'<li>'+x+'</li>').join('')+'</ul>');
 /* 02 지출 추이: 6개월 표 */
 const n0=v=>Math.round(v).toLocaleString('ko-KR'),TM=six.filter(x=>x.use>0);
 const LS=[];for(let k=6;k>=0;k--){const q=ymAdd(ym,-k),x=k<6?six[5-k]:isTest(q)?rpNone(q):rpData(q);LS.push(x)}
 const RW=LS.map((x,i)=>({x,d:i&&LS[i-1].use>0?x.use-LS[i-1].use:null})).slice(1).filter(r=>r.x.use>0),mxd=Math.max(1,...RW.map(r=>Math.abs(r.d||0)));
 const dT=d=>d==null?'<span class="mz">–</span>':Math.abs(d)<1?'<span class="mz">같음</span>':'<span class="'+(d>0?'mu':'md')+'">'+(d>0?'+':'−')+n0(Math.abs(d))+'</span>';
 const dB=d=>{const w=130,c=w/2,l=d?Math.max(1.5,(c-2)*Math.abs(d)/mxd):0;return'<svg class="dbar" width="'+w+'" height="11" viewBox="0 0 '+w+' 11"><line x1="'+c+'" x2="'+c+'" y1="0" y2="11" stroke="#9CA3AF"/>'+(l?'<rect x="'+(d>0?c:c-l)+'" y="1.5" width="'+l+'" height="8" rx="1.5" fill="'+(d>0?RP.up:RP.dn)+'"/>':'')+'</svg>'};
 /* 2027-12부터: 앞 12달이 모두 있으면 '1년 평균보다'·'작년 같은 달보다' */
 const Y12=[];for(let k=12;k>=1;k--){const q=ymAdd(ym,-k),x=isTest(q)?rpNone(q):k<6?six[5-k]:rpData(q);if(x.use>0)Y12.push(x)}
 const yOk=Y12.length===12,yv=k=>Y12.reduce((a,x)=>a+x[k],0)/12,ya=yv('use'),RY=yOk?RW.map(({x})=>{const q=ymAdd(x.ym,-12),o=isTest(q)?0:(Y12.find(z=>z.ym===q)||rpData(q)).use;return{x,a:x.use-ya,o:o>0?x.use-o:null}}):[];
 /* 설·추석이 작년과 다른 달이고, 표의 '작년 같은 달보다'에 영향이 있을 때만 표 아래 한 줄 */
 const holM=(y,n)=>{for(let mo=n==='설날'?1:9;mo<=(n==='설날'?2:10);mo++)for(let d=1;d<=dim(y,mo-1);d++)if(holNm(y+'-'+P(mo)+'-'+P(d))===n)return mo;return 0};
 const HL=[];['설날','추석'].forEach(n=>[...new Set(RY.map(r=>+r.x.ym.slice(0,4)))].forEach(y=>{const a=holM(y,n),b=holM(y-1,n);if(a&&b&&a!==b&&RY.some(r=>r.o!=null&&+r.x.ym.slice(0,4)===y&&[a,b].includes(mmOf(r.x.ym))))HL.push('<b>'+(n==='설날'?'설':n)+'</b> '+(y-1)+'년 '+b+'월 → '+y+'년 '+a+'월')}));
 const hN=HL.length?'<div class="mnote">'+HL.join(' · ')+'<span class="mz"> — 명절 달이 달라 작년과 차이가 크게 보일 수 있어요</span></div>':'';
 const S2=yOk?rpSec('02','지출 추이',rpTb(['월','고정비','카드','별도','합계','1년 평균보다','작년 같은 달보다'],RY.map(({x,a,o},i)=>{const L=i===RY.length-1,b=v=>L?'<b>'+n0(v)+'</b>':n0(v);return[L?'<b>'+mmOf(x.ym)+'월</b>':mmOf(x.ym)+'월',b(x.fx),b(x.cu),b(x.vx),'<b'+(L?' style="color:#1E3A8A"':'')+'>'+n0(x.use)+'</b>',dT(a),dT(o)]}),['l','r hm','r hm','r hm','r','r','r'],['1년 평균',n0(yv('fx')),n0(yv('cu')),n0(yv('vx')),n0(ya),'',''],'sm tr6 try')+hN,'최근 6개월 · 사용금액 · 단위 원 · 1년 평균 = 앞 12달'):rpSec('02','지출 추이',rpTb(['월','고정비','카드','별도','합계','전월보다'].concat('줄었음 ← → 늘었음'),RW.map(({x,d},i)=>{const L=i===RW.length-1,b=v=>L?'<b>'+n0(v)+'</b>':n0(v);return[L?'<b>'+mmOf(x.ym)+'월</b>':mmOf(x.ym)+'월',b(x.fx),b(x.cu),b(x.vx),'<b'+(L?' style="color:#1E3A8A"':'')+'>'+n0(x.use)+'</b>',dT(d),dB(d)]}),['l','r','r','r','r','r','c hm'],P3.length?['3개월 평균',n0(av('fx')),n0(av('cu')),n0(av('vx')),n0(a3),'','']:null,'sm tr6'),'최근 6개월 · 사용금액 · 단위 원');
 const sx=TM,nM=sx.length,CT={};sx.forEach(x=>Object.entries(x.cat).forEach(([k,v])=>CT[k]=(CT[k]||0)+v));
 const ks=Object.keys(CT).filter(k=>k!=='저축').sort((a,b)=>(m.cat[b]||0)-(m.cat[a]||0)||CT[b]-CT[a]);if(CT['저축'])ks.push('저축');
 if(rpPrint&&ks.length>12){const K=ks.filter(k=>k!=='저축'),sv=ks.includes('저축'),keep=K.slice(0,sv?10:11),rs=K.slice(keep.length),nm='\u0001그 외 '+rs.length+'개';sx.forEach(x=>{x.cat={...x.cat,[nm]:rs.reduce((t,k)=>t+(x.cat[k]||0),0)}});C3[nm]=rs.reduce((t,k)=>t+(C3[k]||0),0);ks.length=0;ks.push(...keep,nm,...(sv?['저축']:[]))}
 const S4=rpSec('03','분야별 지출',rpTb(['분야'].concat(sx.slice(0,-1).map(x=>mmOf(x.ym)+'월'),[M+'월','비중','전월 대비','평균 대비']),ks.map(k=>{const vs=sx.map(x=>x.cat[k]||0),a=vs[nM-1],d=a-(vs[nM-2]||0);return['<i class="dot" style="background:'+catC(k)+'"></i>'+(k[0]==='\u0001'?k.slice(1):rpCn(k))].concat(vs.slice(0,-1).map(v=>v?rpMan(v):'–'),['<b>'+(a?won(a):'–')+'</b>',(a/m.use*100).toFixed(1)+'%',nM<2?'–':Math.abs(d)<1?'<span class="mz">같음</span>':'<span class="'+(d>0?'mu':'md')+'">'+(d>0?'+':'−')+rpMan(Math.abs(d))+'</span>',P3.length?rpD(a,C3[k]||0):'–'])}),['l'].concat(sx.slice(0,-1).map((x,i)=>i<nM-2?'r hm':'r'),['r','r','r','r hm']),['합계'].concat(sx.slice(0,-1).map(x=>rpMan(x.use)),['<b>'+won(m.use)+'</b>','100%',nM<2?'–':(m.use-pv.use>0?'+':'−')+rpMan(Math.abs(m.use-pv.use)),P3.length?rpD(m.use,a3):'–']),'sm ct3'),'지난달까지는 만 원 단위 · 평균 = 직전 3개월');
 /* 05 고정비 | 06 카드 · 사용처 (나란히) */
 const FK=['보험','대출','저축 (적금)','통신·구독','기타 고정비'],pfx=Object.fromEntries(pv.fix.map(x=>[x.it.id,x.a]));
 const kRow=FK.map(k=>{const L=m.fix.filter(x=>x.k===k),a=L.reduce((s,x)=>s+x.a,0),b=pv.fix.filter(x=>x.k===k).reduce((s,x)=>s+x.a,0);return a||b?[k,L.length+'건','<b>'+won(a)+'</b>',m.fx?(a/m.fx*100).toFixed(0)+'%':'–']:null}).filter(Boolean);
 const chg=[];m.fix.forEach(x=>{const b=pfx[x.it.id];if(b==null)chg.push(rpE(x.it.nm)+(x.it.cy==='y'?' 연 1회 결제 +':' 신규 +')+won(x.a));else if(b!==x.a)chg.push(rpE(x.it.nm)+' '+won(b)+'→'+won(x.a))});pv.fix.forEach(x=>{/* 11.76 연 1회 결제는 그 달에만 있는 것이 정상 → '종료'로 안 적음 */if(x.it.cy!=='y'&&!m.fix.some(y=>y.it.id===x.it.id))chg.push(rpE(x.it.nm)+' 종료 −'+won(x.a))});
 const nC=rpPrint?2:3,big=m.fix.slice().sort((a,b)=>b.a-a.a).slice(0,3);
 const S5=m.fix.length?rpSec('05','고정비 분석',rpTb(['구분','건수','금액','비중'],kRow,['l','r','r','r'],['합계',m.fix.length+'건','<b>'+won(m.fx)+'</b>',pv.fx?rpD(m.fx,pv.fx):'–'],'sm')
  +'<div class="mnote"><b>큰 항목</b> '+big.map(x=>rpE(x.it.nm)+' '+rpMan(x.a)).join(' · ')+(isTest(prevYm(ym))?'':'<br><b>전월 대비</b> '+(chg.length?chg.slice(0,nC).join(' · ')+(chg.length>nC?' 외 '+(chg.length-nC)+'건':''):'신규·종료·금액 변경 없음'))+'</div>',isTest(prevYm(ym))?'':'전월 대비 = 합계 줄'):'';
 const S6=m.cards.length?rpSec('06','카드별 청구',rpTb(['카드','이번 달 결제','이번 달 사용'],m.cards.map(c=>[rpE(c.it.nm.length>14?c.it.nm.slice(0,14)+'…':c.it.nm)+(c.bill?'<small class="mk2">'+(c.bill.src==='결제예정 문자'?'문자 확인':c.bill.src)+'</small>':''),'<b>'+won(c.p)+'</b>',won(c.u)]),['l','r','r'],['합계','<b>'+won(m.cp)+'</b>',won(m.cu)],'sm'),'사용분은 '+mmOf(ymAdd(ym,1))+'월 결제 · 카드 고정비는 고정비 분석에'):'',
  S7=shR.length?rpSec('07','상위 사용처',rpTb(['사용처','건수','금액','비중'],shR.slice(0,5).map(([k,v])=>[rpE(cl(k,rpPrint||innerWidth<=360?9:12)),v.n+'건',won(v.a),(v.a/shT*100).toFixed(0)+'%']),['l','r','r','r'],null,'sm'),'세부내역 기준'):'';
 let n=0;
 const foot='<footer class="mf">결제금액 = 그 달 통장에서 나간 돈(카드는 지난달 쓴 것) · 사용금액 = 그 달에 쓴 돈(고정비 + 카드 + 별도) · 3개월 = 직전 3개월 평균 · 앱 데이터로 자동 작성된 참고 자료</footer>';
 const g2=(x,y)=>x&&y?'<div class="mg2 eq">'+x+y+'</div>':(x||y);
 if(rpPrint){const no=(k,t)=>rpSec(k,t,'<div class="mnone">이 달에는 없어요.</div>');
  return head+[S1,S2,S4,'<div class="mg3">'+(S5||no('05','고정비 분석'))+(S6||no('06','카드별 청구'))+(S7||no('07','상위 사용처'))+'</div>',SI].map((h,i)=>'<div class="slot s'+(i+1)+'"><div class="in">'+h.replace(/<i>(\d\d)?<\/i>/g,()=>'<i>'+P(++n)+'</i>')+'</div></div>').join('')+foot}
 return head+[S1,S2,S4,g2(S5,S6||S7?'<div>'+S6+S7+'</div>':''),SI].filter(Boolean).map(h=>h.replace(/<i>(\d\d)?<\/i>/g,()=>'<i>'+P(++n)+'</i>')).join('')
  +foot}
/* 13.1(사용자 2026-12-31) 연간 '올해 특이사항': 고정비가 아닌 한 건이 그 해 가운데 달 사용금액의 20% 이상인 것, 큰 순서로 5건까지. 할부는 총액 한 건, 이유 = 그 내역의 메모.
   odd(ym)='평소에 없던 지출': 한 건 10만 원 이상 + 같은 이름으로 쓴 달이 그 해 3달 이하(특이사항에 든 것은 늘) */
function rpBig(A){const u=A.map(x=>x.use).sort((a,b)=>a-b),md=u[Math.floor((u.length-1)/2)]||0,M=new Map(),yms=new Set(A.map(x=>x.ym)),seen={},sum=(P,f)=>P.reduce((t,q)=>t+(!f||f(q)?q.a:0),0);
 by('t').forEach(i=>{const x=D[i],ym=(x.date||'').slice(0,7);if(x.type==='in'||!yms.has(ym))return;const k=x.hb?'h'+x.hb.g:i;if(!M.has(k))M.set(k,{d:x.hb?x.hb.d||x.date:x.date,nm:shN(x),a:x.hb?x.hb.t:x.amt||0,n:x.hb?x.hb.n:0,m:'',P:[]});const o=M.get(k),t=mShow(x.memo||'').replace(/\d+\/\d+회 할부/,'').trim();if(t)o.m=t;o.P.push({ym,a:x.amt||0,k:!!x.card})});
 A.forEach(({ym})=>vxList(ym).forEach(x=>{if(x.au!=='lp')M.set('v'+x.id,{d:fxDay(ym,x.d),nm:x.nm,a:x.a||0,n:0,m:mShow(x.memo||''),v:1,P:[{ym,a:x.a||0}]})}));
 const all=[...M.values()];all.forEach(o=>(seen[nn(o.nm)]=seen[nn(o.nm)]||new Set()).add(o.d.slice(0,7)));const few=o=>seen[nn(o.nm)].size<=3;
 const L=all.filter(o=>md&&sum(o.P)>=md*.2&&(!o.v||few(o)||o.a>=md*.5)/* 매달 비슷하게 나가는 별도 항목은 뺌 */).sort((a,b)=>b.a-a.a).slice(0,5);
 return{L,at:ym=>L.reduce((t,o)=>t+sum(o.P,q=>q.ym===ym),0),odd:ym=>all.filter(o=>few(o)||L.includes(o)).map(o=>[o,sum(o.P,q=>q.ym===ym)]).filter(v=>v[1]>=1e5).sort((a,b)=>(a[0].n?1:0)-(b[0].n?1:0)||b[1]-a[1]),
  sum:L.reduce((t,o)=>t+sum(o.P),0),/* 그 해 통장에서 나간 몫: 카드는 다음 달 */paid:L.reduce((t,o)=>t+sum(o.P,q=>!q.k||yms.has(ymAdd(q.ym,1))),0)}}
function rpYear(Y){if(isTest(Y+'-01'))return rpHead('HOME FINANCE · ANNUAL REPORT',Y+'년 연간 가계 보고서',null)+'<div class="rs" style="margin-top:40px;text-align:center;color:#6B7280;padding:60px 0">'+'2026년 12월부터 기록해서 연간 보고서는 2027년부터 나와요.<br>12월 자료는 월간 보고서에서 볼 수 있어요.</div>';const cur=TD().slice(0,7),ms=[];for(let k=1;k<=12;k++){const ym=Y+'-'+P(k);ms.push(ym>cur?{ym,fut:true,has:false,pay:0,use:0}:rptM(ym))}
 const A=ms.filter(x=>x.has);if(!A.length)return rpHead('HOME FINANCE · ANNUAL REPORT',Y+'년 연간 가계 보고서',null)+'<div class="rs" style="margin-top:40px;text-align:center;color:#6B7280;padding:60px 0">이 해에는 아직 기록된 데이터가 없어요.</div>';
 const S=k=>A.reduce((s,x)=>s+x[k],0),pay=S('pay'),use=S('use'),inc=S('inc'),n=A.length,BG=rpBig(A),/* 평균은 끝난 달만(진행 중인 달은 뺌) */AF=A.filter(x=>x.ym<cur).length?A.filter(x=>x.ym<cur):A,nF=AF.length,avgT=AF.reduce((s,x)=>s+x.use,0)/nF,avg=AF.reduce((s,x)=>s+x.use-BG.at(x.ym),0)/nF,live=AF.length<A.length;
 const hi=A.reduce((a,b)=>b.use>a.use?b:a),lo=A.reduce((a,b)=>b.use<a.use?b:a);
 const cat={};A.forEach(x=>Object.entries(rpData(x.ym).cat).forEach(([k,v])=>cat[k]=(cat[k]||0)+v));/* 11.68 월간 보고서·세부내역과 같은 분류(고정비 포함) */const catR=Object.entries(cat).sort((a,b)=>b[1]-a[1]);
 const gs=k=>A.reduce((s,x)=>s+x.G[k].u,0),GU={card:gs('card'),ins:gs('ins'),vx:gs('vx')};
 let trend=null;if(nF>=6){const a=AF.slice(0,3).reduce((s,x)=>s+x.use-BG.at(x.ym),0)/3,b=AF.slice(-3).reduce((s,x)=>s+x.use-BG.at(x.ym),0)/3;trend={a,b,d:rpPc(b,a)}}
 let rate={t:'데이터 축적 중',c:'#6B7280'};if(trend&&trend.d!=null){const r=trend.d/100;rate=r>.15?{t:'증가 추세',c:RP.up}:r>.05?{t:'소폭 증가',c:'#E8590C'}:r<-.05?{t:'감소 추세',c:RP.dn}:{t:'보합',c:RP.bl}}
 const B=[];
 B.push('<b>'+Y+'년 '+n+'개월 집계</b>: 결제금액 합계 <b>'+won(pay)+'</b>, 사용금액 합계 <b>'+won(use)+'</b>, 월평균 사용금액 '+won(avgT)+'이에요.');if(BG.L.length)B.push('크게 쓴 '+BG.L.length+'건(이 해에 쓴 몫 '+won(BG.sum)+')을 빼면 <b>한 달 평균은 '+won(avg)+'</b>이에요. 아래 비교는 이 금액이 기준이에요.');
 B.push('사용금액 최고월은 <b>'+mmOf(hi.ym)+'월 '+won(hi.use)+'</b>(한 해 평균보다 +'+rpMan(hi.use-avg)+'), 최저월은 '+mmOf(lo.ym)+'월 '+won(lo.use)+'이에요.');
 B.push(trend?(BG.L.length?'크게 쓴 건을 빼고 ':'')+'첫 3개월 평균 '+won(trend.a)+' → 최근 3개월 평균 '+won(trend.b)+'('+rpPcT(trend.b,trend.a)+')로 <b style="color:'+rate.c+'">'+rate.t+'</b>예요.':'집계월이 6개월 미만이라 추세 판단은 보류해요.');
 B.push('사용금액 구성은 카드 '+Math.round(GU.card/(use||1)*100)+'%, 고정비 '+Math.round(GU.ins/(use||1)*100)+'%, 별도 '+Math.round(GU.vx/(use||1)*100)+'%예요.'+(catR.length?' 가장 많이 쓴 분류는 <b>'+rpCn(catR[0][0])+' '+won(catR[0][1])+'</b>('+Math.round(catR[0][1]/(use||1)*100)+'%)예요.':''));
 const df=x=>x.use-avg,isL=x=>live&&x.ym===cur;
 const why=x=>{const O=BG.odd(x.ym),o=[];let w=0;for(const [q,v] of O){const nm=q.nm+(!q.v&&q.m&&q.m.length<=10?'('+q.m+')':'')+(q.n?' 할부':''),t=nm+' '+rpMan(v),z=[...t].reduce((c,h)=>c+(h.charCodeAt()>255?2:1.1),2);if(o.length&&w+z>70)break;w+=z;o.push(rpE(nm)+' <b>'+rpMan(v)+'</b>')}return o.join(' · ')+(O.length>o.length?' <small>외 '+(O.length-o.length)+'건</small>':'')};
 const rows=ms.map((x,i)=>{if(!x.has)return[(i+1)+'월','-','-','-',''];const d=df(x);return[(i+1)+'월'+(isL(x)?' <small>진행 중</small>':''),won(x.pay),'<b>'+won(x.use)+'</b>',isL(x)?'-':'<span style="color:'+(d>0?RP.up:RP.dn)+';font-weight:600">'+(d>0?'+':'−')+won(Math.abs(d))+'</span>',why(x)]});
 const Q=[1,2,3,4].map(q=>{const L=A.filter(x=>Math.ceil(mmOf(x.ym)/3)===q);return[q+'분기',L.length?L.length+'개월':'-',L.length?won(L.reduce((s,x)=>s+x.pay,0)):'-',L.length?won(L.reduce((s,x)=>s+x.use,0)):'-']});
 const stack=[['card','카드','#2F4FD8'],['ins','고정비','#14204F'],['vx','별도','#EE8A00']];
 const bar='<div class="stk">'+stack.map(([k,nm,c])=>GU[k]>0?'<i style="width:'+(GU[k]/(use||1)*100)+'%;background:'+c+'"></i>':'').join('')+'</div><div class="lg2">'+stack.map(([k,nm,c])=>'<span><i style="background:'+c+'"></i>'+nm+' '+won(GU[k])+'</span>').join('')+'</div>';
 return rpHead('HOME FINANCE · ANNUAL REPORT',Y+'년 연간 가계 보고서',{t:'연간 판단 · '+rate.t,c:rate.c})
 +'<div class="rkr">'+rpKpi('연간 결제금액 합계',won(pay),n+'개월 집계')+rpKpi('연간 사용금액 합계',won(use),'한 달 평균 '+won(avg))+rpKpi('가장 많이 쓴 달',mmOf(hi.ym)+'월 · '+won(hi.use),'한 해 평균보다 +'+rpMan(hi.use-avg))+rpKpi('수입 − 결제금액',inc?'<span style="color:'+(inc<pay?RP.up:RP.dn)+'">'+(inc<pay?'−':'+')+won(Math.abs(inc-pay))+'</span>':'-',inc?'수입 '+won(inc)+' · 2쪽 참고':'수입 내역 없음')+'</div>'
 +rpBox('Executive Summary · 핵심 요약','<ul>'+B.map(x=>'<li>'+x+'</li>').join('')+'</ul>','sum')
 +rpBox('월별 사용금액 · 한 해 평균과 비교',rpTbl(['월','결제금액','사용금액','한 해 평균보다','평소에 없던 지출'],rows,['left','right','right','right','left'],['한 해 평균','',won(avg),'더 쓴 달 '+AF.filter(x=>df(x)>0).length+'개월',''])+'<div class="rf" style="border:0;padding:4px 0 0">연간 합계: 결제금액 '+won(pay)+' · 사용금액 '+won(use)+(BG.L.length?' · 한 해 평균은 아래 특이사항 '+BG.L.length+'건을 뺀 것(모두 넣으면 한 달 '+won(avgT)+')':'')+(live?' · 진행 중인 달은 평균에서 뺌':'')+'</div>','tb')
 +'<div class="rg2">'+rpBox('분야별 지출 (연간)',rpTbl(['분야','한 해 합계','비중','월평균'],catR.map(([k,v])=>[rpCn(k),'<b>'+won(v)+'</b>',(v/(use||1)*100).toFixed(0)+'%',won(v/n)]),['left','right','right','right'],['합계',won(use),'100%',won(use/n)]),'tb')+'<div class="rs tb qbox bigs"><h3>사용금액 구성 · 분기별</h3>'+bar+rpTbl(['분기','집계','결제금액','사용금액'],Q,['left','right','right','right'])+'<h3 class="h2nd">올해 특이사항 <small>크게 쓴 것과 이유</small></h3>'+(BG.L.length?'<table class="rt bg"><tbody>'+BG.L.slice().sort((a,b)=>a.d<b.d?-1:1).map(o=>'<tr><td>'+(+o.d.slice(5,7))+'.'+(+o.d.slice(8,10))+'</td><td><b>'+rpE(o.nm)+'</b>'+(o.n?' <small>'+o.n+'개월 할부</small>':'')+'<div>'+(o.m?rpE(o.m):'<u></u>')+'</div></td><td><b>'+won(o.a)+'</b></td></tr>').join('')+'</tbody></table>':'<div class="mnone">평소보다 크게 쓴 건이 없어요.</div>')+'</div>'+'</div>'
 +'<div class="rf"><b>1 / 2쪽</b> · <b>산식 안내</b> 결제금액 = 해당 월에 통장에서 빠져나가는 돈(카드는 전월 사용분), 사용금액 = 해당 월에 실제로 쓴 돈. 아직 지나지 않은 달과 기록이 없는 달은 집계에서 제외해요. 앱에 입력된 데이터만으로 자동 작성된 참고 자료예요.</div>'+RP_PG+rpYear2(Y,ms,A,BG)}
/* v10.67 연간 보고서 2쪽: 수입과 지출(결제금액) 총액 비교. 수입은 아이들 몫(자녀통장) 뺀 집 살림 수입(hhIn).
   명절보너스·평가급·소급분이 들어온 달만 플러스가 나기 쉬워서 달마다 보다 연간 총액으로 판단 */
const RP_PG='<!--rp-page-->',RP_BON=['명절보너스','평가급','소급분'];
function rpHh(ym){const o={tot:0,cat:{}};by('t').forEach(i=>{const x=D[i];if(!hhIn(x)||!x.date||!x.date.startsWith(ym))return;const c=x.cat||'기타';o.tot+=x.amt||0;o.cat[c]=(o.cat[c]||0)+(x.amt||0)});return o}
function rpYear2(Y,ms,A,BG){const H=ms.map(x=>x.fut?{tot:0,cat:{}}:rpHh(x.ym)),inc=H.reduce((s,h)=>s+h.tot,0),pay=A.reduce((s,x)=>s+x.pay,0),use=A.reduce((s,x)=>s+x.use,0),df=inc-pay;
 const sg=v=>(v<0?'−':'+')+won(Math.abs(v)),sgc=v=>'<span style="color:'+(v<0?RP.up:RP.dn)+'">'+sg(v)+'</span>';
 const head=rpHead('HOME FINANCE · ANNUAL REPORT · 2',Y+'년 수입 · 지출 비교',inc?{t:'연간 '+(df<0?'마이너스':'플러스'),c:df<0?RP.up:RP.dn}:null);
 /* 13.1 누가 얼마: 준 사람(보낸 곳)마다 한 해 합계를 받은 사람 칸으로. 이름은 모두 남김(많으면 아래 한 줄로) */
 const gB=(t,kind,base)=>{const ol=inList(Y+'-').filter(x=>inKind(x)===kind&&!(ms[+x.date.slice(5,7)-1]||{}).fut);if(!ol.length)return'';
  const W2=x=>whoTo(x)||'미지정',wh=base.concat([...new Set(ol.map(W2))].filter(w=>!base.includes(w))),GM=new Map();ol.forEach(x=>{const k=fromOf(x)||catNm(x.cat,'in')||'–';if(!GM.has(k))GM.set(k,[]);GM.get(k).push(x)});
  const gv=[...GM].map(([k,L])=>({k,L,a:rpSum(L)})).sort((a,b)=>b.a-a.a),mx=14,g1=gv.length>mx?gv.slice(0,mx-1):gv,g2=gv.slice(g1.length),c=(L,w)=>{const a=rpSum(L.filter(x=>W2(x)===w));return a?won(a):'-'};
  return rpBox(t,rpTbl(['준 사람 · 보낸 곳'].concat(wh.map(w=>rpE(whoNm(w))),['합계']),g1.map(g=>[rpE(g.k)].concat(wh.map(w=>c(g.L,w)),['<b>'+won(g.a)+'</b>'])),['left'].concat(wh.map(()=>'right'),['right']),['합계 '+ol.length+'건'].concat(wh.map(w=>c(ol,w)),[won(rpSum(ol))]))+(g2.length?'<div class="rmore">그 밖: '+g2.map(g=>rpE(g.k)+' '+won(g.a)).join(' · ')+'</div>':''),'tb')};
 const eB=gB('기타수입 — 누가 얼마','etc',FAM.filter(x=>!x.h&&x.r==='a').map(x=>x.k).concat('가족')),oB=gB('별도수입 — 누가 얼마 <small style="font-weight:400;color:#6B7280">수입 합계에 안 넣은 돈</small>','own',FAM.filter(x=>!x.h&&x.r!=='a').map(x=>x.k));
 if(!inc)return head+'<div class="rs" style="margin-top:40px;text-align:center;color:#6B7280;padding:60px 0">'+Y+'년에 기록된 수입이 없어요.<br>KB스타뱅킹 입금 자동 인식이나 가계부 \'+ 수입 추가\'로 들어온 돈이 쌓이면 여기서 지출과 비교해요.</div>'+oB+'<div class="rf"><b>2 / 2쪽</b></div>';
 const W=k=>WAGE.includes(k),wg=H.map(h=>Object.entries(h.cat).reduce((t,[k,v])=>t+(W(k)?v:0),0)),wT=wg.reduce((a,b)=>a+b,0),w0=v=>v?won(v):'-';
 let cum=0,pM=0,mM=0;const rows=ms.map((x,i)=>{const h=H[i],n=(i+1)+'월';if(!(x.has||h.tot>0))return[n,'-','-','-','-','-','-'];
  const d=h.tot-x.pay;cum+=d;d>=0?pM++:mM++;return[n,w0(wg[i]),w0(h.tot-wg[i]),w0(h.tot),won(x.pay),'<b>'+sgc(d)+'</b>',sgc(cum)]});
 const CT={},CN={};H.forEach(h=>Object.entries(h.cat).forEach(([k,v])=>{CT[k]=(CT[k]||0)+v}));
 by('t').forEach(i=>{const x=D[i];if(hhIn(x)&&x.date&&x.date.startsWith(Y+'-')&&!(ms[+x.date.slice(5,7)-1]||{}).fut){const c=x.cat||'기타';CN[c]=(CN[c]||0)+1}});
 const ord=LC.in.filter(k=>CT[k]).concat(Object.keys(CT).filter(k=>!LC.in.includes(k)));
 /* 12.0 분류가 8개를 넘으면 큰 것 7개 + '그 외' 한 줄(A4 한 쪽에 맞게) */const ot=ord.length>8?ord.slice().sort((a,b)=>CT[b]-CT[a]).slice(7):[],oa=ot.reduce((s,k)=>s+CT[k],0);
 const catRows=ord.filter(k=>!ot.includes(k)).map(k=>[rpE(catNm(k,'in'))+(RP_BON.includes(k)?' <small style="color:#9CA3AF">상여</small>':''),(CN[k]||0)+'건','<b>'+won(CT[k])+'</b>',(CT[k]/inc*100).toFixed(0)+'%']);if(ot.length)catRows.push(['그 외 '+ot.length+'개',ot.reduce((s,k)=>s+(CN[k]||0),0)+'건','<b>'+won(oa)+'</b>',(oa/inc*100).toFixed(0)+'%']);
 const bon=RP_BON.reduce((s,k)=>s+(CT[k]||0),0),reg=inc-bon,nL=Math.max(1,pM+mM);
 const B=[];
 B.push('<b>'+Y+'년 총액</b>: 들어온 돈 <b>'+won(inc)+'</b>, 통장에서 나간 돈(결제금액) <b>'+won(pay)+'</b> → 연간 <b>'+sgc(df)+'</b>'+(df<0?' 모자랐어요.':' 남았어요.'));
 if(BG.L.length)B.push('올해 크게 쓴 '+BG.L.length+'건('+won(BG.paid)+')을 빼면 연간 <b>'+sgc(df+BG.paid)+'</b>이에요.');
 if(bon)B.push('명절보너스·평가급·소급분(상여) 합계 <b>'+won(bon)+'</b>. '+(BG.L.length?'크게 쓴 건과 상여를 모두 빼면':'상여를 빼면')+' 연간 '+sgc(reg-pay+BG.paid)+(reg-pay+BG.paid<0?'이에요. 평소 달은 상여로 메워요.':' 남아요.'));
 B.push('월평균: 수입 '+won(inc/nL)+' · 결제금액 '+won(pay/nL)+' · 사용금액 '+won(use/nL)+' (사용금액 기준 연간 차이 '+sgc(inc-use)+').');
 /* 들어온 돈이 어디로 갔나: 통장에서 나간 돈(결제금액)을 종류별로. 합계 = 연간 결제금액 + 남은 돈 */
 const F={};let card=0,vxp=0;A.forEach(x=>{const d=rpData(x.ym);d.fix.forEach(f=>{const a=payOf(f.it,f.v,x.ym);F[f.k]=(F[f.k]||0)+a});card+=x.G.card.p;vxp+=x.G.vx.p});
 const sv=F['저축 (적금)']||0,known=['대출','보험','통신·구독'].map(k=>[k,F[k]||0]),rest=pay-card-vxp-sv-known.reduce((t,x)=>t+x[1],0),pc=v=>(v<0?'−':'')+Math.round(Math.abs(v)/inc*100)+'%',mo=v=>won(v/nL);
 const go=[['카드값',card],...known,['그 외 고정비',rest],['현금·청주페이 등 별도',vxp]].filter(x=>Math.abs(x[1])>=1).sort((a,b)=>b[1]-a[1]).map(([k,v])=>[k,'<b>'+won(v)+'</b>',pc(v),mo(v)]);
 if(sv)go.push(['저축 (적금)','<b>'+won(sv)+'</b>',pc(sv),mo(sv)]);go.push([df<0?'모자란 돈':'통장에 남은 돈','<b>'+sgc(df)+'</b>',pc(df),(df<0?'−':'')+won(Math.abs(df)/nL)]);
 const KIN=rpBox('수입 분류별 (연간)',rpTbl(['분류','건수','금액','비중'],catRows,['left','right','right','right'],['합계',ord.reduce((s,k)=>s+(CN[k]||0),0)+'건',won(inc),'100%']),'tb');
 return head
 +'<div class="rkr">'+rpKpi('연간 수입 총액',won(inc),'임금 '+rpMan(wT)+' · 기타 '+rpMan(inc-wT))+rpKpi('연간 결제금액 (나간 돈)',won(pay),'월평균 '+won(pay/nL))+rpKpi('남은 돈 (수입 − 결제)',sgc(df),'수입의 '+Math.round(Math.abs(df)/inc*100)+'% '+(df<0?'부족':'남음'))+rpKpi('플러스 · 마이너스 달',pM+'개월 · '+mM+'개월',BG.L.length?'크게 쓴 건 빼면 '+(df+BG.paid<0?'−':'+')+rpMan(Math.abs(df+BG.paid)):bon?'상여 빼면 '+sg(reg-pay):'상여 없음')+'</div>'
 +rpBox('핵심 요약','<ul>'+B.map(x=>'<li>'+x+'</li>').join('')+'</ul>','sum')
 +'<div class="rg2 r64">'+rpBox('들어온 돈이 어디로 갔나',rpTbl(['나간 곳','한 해 합계','수입에서','월평균'],go,['left','right','right','right'],['들어온 돈',won(inc),'100%',won(inc/nL)]),'tb')+KIN+'</div>'
 +rpBox('달마다 들어온 돈 · 나간 돈 · 남은 돈',rpTbl(['월','임금','기타수입','수입 합계','결제금액','남은 돈','누적'],rows,['left','right','right','right','right','right','right'],['합계',won(wT),won(inc-wT),won(inc),won(pay),'<b>'+sgc(df)+'</b>','']),'tb')
 +(eB&&oB?'<div class="rg2 r55">'+eB+oB+'</div>':eB+oB)
 +'<div class="rf"><b>2 / 2쪽</b> · 수입 = 가계부에 기록된 들어온 돈(KB 입금 자동 인식 + 직접 입력). 별도수입(아이 용돈처럼 생활비에 안 들어가는 돈)은 수입 총액과 비교에서 뺐어요. 결제금액 = 그 달 통장에서 빠져나간 돈(카드는 전월 사용분, 대출 상환·적금 포함). 상여 = 명절보너스·평가급·소급분.</div>'}
let rpMode='m',rpYm='',rpPrint=false;
function rpDraw(){const w=$('#rptw');if(!w)return;const M=rpMode==='m';$('#rpt-t').textContent=M?(+rpYm.slice(0,4))+'년 '+(+rpYm.slice(5))+'월':rpYm.slice(0,4)+'년';$('#rpt-m').classList.toggle('on',M);$('#rpt-y').classList.toggle('on',!M);
 let h;try{h=memoRun(()=>M?rpMonth(rpYm):rpYear(+rpYm.slice(0,4)))}catch(e){h='<div class="rs" style="margin-top:40px">보고서를 만들지 못했어요: '+rpE(e.message)+'</div>'}const pg=$('#rpt-pg'),P=String(h).split(RP_PG);pg.classList.toggle('mo',M);pg.innerHTML=P[0];$$('#rptw .rpt-pg2').forEach(x=>x.parentNode.removeChild(x));let at=pg;P.slice(1).forEach(x=>{const d=mk('div','rpt-pg rpt-pg2');d.innerHTML=x;at.after(d);at=d});if(!M)rpFit()}
/* 13.1 연간은 두 장: 분류·준 사람이 아주 많아 한 쪽(1123)을 넘으면 그 쪽 글씨만 조금 줄임 */
function rpFit(){$$('#rptw .rpt-pg').forEach(e=>{e.style.removeProperty('--ky');if(!$('#rptw').classList.contains('on'))return;let k=1;for(let i=0;i<8&&e.scrollHeight>e.clientHeight+1;i++)e.style.setProperty('--ky',k=Math.max(.6,k-.04))})}
function rpZoom(){const z=Math.min(1,(innerWidth-16)/794);$('#rptw').style.setProperty('--z',z)}
let rpRz=0;const rpResize=()=>{rpZoom();clearTimeout(rpRz);rpRz=setTimeout(()=>{if(rpMode==='m'&&$('#rptw').classList.contains('on'))rpDraw()},200)};
function rpOpen(mode){rpMode=mode;rpYm=ymd(lmo).slice(0,7);if(lvw==='y'){const n=TD().slice(0,7),Y=rpYm.slice(0,4);rpYm=Y===n.slice(0,4)?n:Y+'-12'}/* v10.81 자금 흐름에서 열면 그 해의 이번 달(지난 해면 12월) */let w=$('#rptw');if(!w){w=document.createElement('div');w.id='rptw';w.innerHTML='<div class="rpt-bar"><button id="rpt-m">월간</button><button id="rpt-y">연간</button><button id="rpt-p">‹</button><b id="rpt-t"></b><button id="rpt-n">›</button><button id="rpt-pr">🖨 <span>인쇄 · </span>PDF<span> 저장</span></button><button id="rpt-x" aria-label="닫기">✕</button></div><div class="rpt-pg" id="rpt-pg"></div>';document.body.appendChild(w);
  $('#rpt-m').onclick=()=>{rpMode='m';rpDraw()};$('#rpt-y').onclick=()=>{rpMode='y';rpDraw()};
  $('#rpt-p').onclick=()=>{rpYm=rpMode==='m'?ymAdd(rpYm,-1):(+rpYm.slice(0,4)-1)+rpYm.slice(4);rpDraw()};$('#rpt-n').onclick=()=>{rpYm=rpMode==='m'?ymAdd(rpYm,1):(+rpYm.slice(0,4)+1)+rpYm.slice(4);rpDraw()};
  $('#rpt-pr').onclick=()=>window.print();$('#rpt-x').onclick=()=>{w.classList.remove('on');document.body.style.overflow=''};addEventListener('resize',rpResize)}
 w.classList.add('on');document.body.style.overflow='hidden';rpZoom();rpDraw();w.scrollTop=0}
$('#rpm').onclick=()=>rpOpen('m');
$('#rpy').onclick=()=>rpOpen('y');
/* 13.1 월간 인쇄·PDF(사용자 2026-12-31): 달마다 칸(01~08)의 자리·높이·글씨 크기가 같게 고정(.fix, css/report.css). 수입 표가 자리보다 길면(준 사람 10명이 모두 다른 금액이어도 들어감) 그 표만 2쪽에 이름까지 모두 적고 1쪽엔 합계만 */
const rpP2=()=>$$('#rptw .rpt-pg.p2').forEach(x=>x.remove());
addEventListener('beforeprint',()=>{let pg=$('#rpt-pg');if(!pg||!pg.classList.contains('mo'))return;rpPrint=true;rpDraw();rpP2();pg=$('#rpt-pg');pg.classList.add('pr');const q=pg.querySelector('.s5');if(!q)return;pg.classList.add('fix');
 const bt=x=>x.getBoundingClientRect().bottom,ov=[...q.querySelectorAll('.ms')].filter(e=>Math.max(0,...[...e.querySelectorAll('tr,.mnote')].map(bt))>bt(q)+1);if(!ov.length)return;
 const d=mk('div','rpt-pg mo pr fix p2');d.innerHTML='<header class="mh"><div><h1>'+rpE($('#rpt-t').textContent)+' 가계 리포트 · 수입 모두 보기</h1></div></header><div class="mg2 eq">'+ov.map(e=>e.outerHTML).join('')+'</div>';pg.after(d);
 ov.forEach(e=>{e.querySelector('tbody').innerHTML='<tr><td class="l" colspan="'+e.querySelectorAll('th').length+'">건수가 많아 2쪽에 모두 적었어요.</td></tr>'})});
addEventListener('afterprint',()=>{const pg=$('#rpt-pg');if(!pg||!rpPrint)return;rpPrint=false;rpP2();pg.classList.remove('pr','fix');rpDraw()});
