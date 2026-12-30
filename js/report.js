/* 월간/연간 보고서 */
/* ===== reports (monthly / annual, A4) ===== */
const RP={bl:'#2F4FD8',or:'#EE8A00',nv:'#14204F',tx:'#1F2937',sb:'#6B7280',up:'#D6336C',dn:'#0A9168'};
const rpE=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const rpMan=n=>{n=Math.round(n);const a=Math.abs(n);if(a>=1e8)return(n/1e8).toFixed(1).replace(/\.0$/,'')+'억';if(a>=1e4)return Math.round(n/1e4).toLocaleString('ko-KR')+'만';return n.toLocaleString('ko-KR')};
const rpNice=v=>{if(v<=0)return 1;const p=Math.pow(10,Math.floor(Math.log10(v))),f=v/p;return(f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*p};
const rpPc=(a,b)=>b>0?(a-b)/b*100:null;
const rpPcT=(a,b)=>{const d=rpPc(a,b);return d==null?'비교 불가':(d>=0?'+':'-')+Math.abs(d).toFixed(1)+'%'};
const rpPcH=(a,b)=>{const d=rpPc(a,b);if(d==null)return'<span style="color:#9CA3AF">비교 데이터 없음</span>';if(Math.abs(d)<.05)return'<span style="color:#6B7280">– 0.0%</span>';return'<span style="color:'+(d>0?RP.up:RP.dn)+'">'+(d>0?'▲':'▼')+' '+Math.abs(d).toFixed(1)+'%</span>'};
function rptM(ym){const G={card:{p:0,u:0,n:0},ins:{p:0,u:0,n:0},'':{p:0,u:0,n:0},vx:{p:0,u:0,n:0}};
 fxList(ym).forEach(({it,v})=>{const g=it.g==='card'?'card':'ins';G[g].p+=payOf(it,v,ym);G[g].u+=useOf(it,v,ym);G[g].n++});G.ins.p+=ledCalc(ym).EX.reduce((s,x)=>s+x.a,0);
 vxView(ym).forEach(x=>{G.vx.p+=x.a-(x.pl||0);G.vx.u+=x.a;G.vx.n++});
 const pay=G.card.p+G.ins.p+G[''].p+G.vx.p,use=G.card.u+G.ins.u+G[''].u+G.vx.u;
 let inc=0,out=0,nTx=0;const cat={},shop={},day={};
 by('t').forEach(i=>{const x=D[i];if(!x.date||!x.date.startsWith(ym))return;nTx++;if(x.type==='in')inc+=x.amt;else{out+=x.amt;catEach(x,(c,a)=>cat[c]=(cat[c]||0)+a);const s=shN(x);shop[s]=(shop[s]||0)+x.amt;const d=+x.date.slice(8,10);day[d]=(day[d]||0)+x.amt}});
 return{ym,G,pay,use,inc,out,nTx,cat,shop,day,has:pay>0||use>0||nTx>0}}
const rpSvg=(W,H,b)=>'<svg width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" xmlns="http://www.w3.org/2000/svg" font-size="9.5" fill="#6B7280">'+b+'</svg>';
function rpGroup(W,H,labels,A,B,CA,CB){CA=CA||RP.bl;CB=CB||RP.or;const pl=42,pr=4,pt=10,pb=16,iw=W-pl-pr,ih=H-pt-pb,mx=rpNice(Math.max(1,...A,...B)),n=labels.length,gw=iw/n,bw=Math.min(14,gw*.32);let s='';
 for(let i=0;i<=4;i++){const y=pt+ih-ih*i/4;s+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+y+'" y2="'+y+'" stroke="#E5E7EB"/><text x="'+(pl-4)+'" y="'+(y+3)+'" text-anchor="end">'+rpMan(mx*i/4)+'</text>'}
 labels.forEach((l,i)=>{const cx=pl+gw*i+gw/2;[[A[i],CA,-bw-1],[B[i],CB,1]].forEach(([v,c,dx])=>{if(v>0){const h=Math.max(1,ih*v/mx);s+='<rect x="'+(cx+dx)+'" y="'+(pt+ih-h)+'" width="'+bw+'" height="'+h+'" fill="'+c+'" rx="2"/>'}});s+='<text x="'+cx+'" y="'+(H-3)+'" text-anchor="middle">'+rpE(l)+'</text>'});
 return rpSvg(W,H,s)}
function rpHbars(rows,W,color){const rh=22,lw=78,vw=96,bw=W-lw-vw,mx=Math.max(1,...rows.map(r=>r[1]));let s='';
 rows.forEach((r,i)=>{const y=i*rh+2,w=Math.max(2,bw*r[1]/mx);s+='<text x="0" y="'+(y+13)+'" font-size="10.5" fill="#1F2937">'+rpE(r[0].length>7?r[0].slice(0,7)+'…':r[0])+'</text><rect x="'+lw+'" y="'+(y+3)+'" width="'+w+'" height="12" rx="3" fill="'+color+'"/><text x="'+(lw+w+5)+'" y="'+(y+13)+'" font-size="10" fill="#1F2937">'+rpMan(r[1])+' · '+r[2]+'%</text>'});
 return rpSvg(W,rows.length*rh+4,s)}
const rpTbl=(heads,rows,al,tot)=>'<table class="rt"><thead><tr>'+heads.map((h,i)=>'<th style="text-align:'+al[i]+'">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((c,i)=>'<td style="text-align:'+al[i]+'">'+c+'</td>').join('')+'</tr>').join('')+'</tbody>'+(tot?'<tfoot><tr>'+tot.map((c,i)=>'<td style="text-align:'+al[i]+'">'+c+'</td>').join('')+'</tr></tfoot>':'')+'</table>';
const rpHead=(en,title,chip)=>'<div class="rh"><div><small>'+en+'</small><h1>'+title+'</h1></div><div class="rr">'+(chip?'<span class="chip" style="background:'+chip.c+'">'+chip.t+'</span>':'')+'<small>작성 '+TD().replace(/-/g,'.')+' · 앱 데이터 기준 자동 생성</small></div></div>';
const rpKpi=(l,v,s)=>'<div class="rk"><small>'+l+'</small><b>'+v+'</b><em>'+s+'</em></div>';
const rpBox=(t,h,cls)=>'<div class="rs '+(cls||'')+'"><h3>'+t+'</h3>'+h+'</div>';
/* ===== v10.33 월간 리포트(전문 보고서 형식) =====
   총지출 = 가계부 '사용금액'(고정비 + 카드 사용 + 별도 관리)과 같은 값. 분야별 합계도 이 합과 맞춤. */
const RPC={fx:'#2F55B8',cd:'#5B9BE6',vx:'#C9821E'};
function rpFxK(it){const g=D[it.gs||it.gs0],n=it.nm||'';
 if(it.ls||it.ls0||it.kd==='ln'||it.kd==='sv'||/대출|적금|상환/.test(n))return'대출·적금';
 if((g&&g.cat==='보험')||(!g&&insNm(it)))return'보험';
 if(g||it.kd==='tel'||it.kd==='sub'||/통신|인터넷|SK|KT|LG|U\+|휴대폰|핸드폰|넷플릭스|유튜브|티빙|웨이브|디즈니|구독|멤버십|렌탈|정수기/.test(n))return'통신·구독';
 return'기타 고정비'}
function rpData(ym){const fix=[],cards=[],cat={},add=(k,a)=>{if(a)cat[k]=(cat[k]||0)+a};let fx=0,cu=0,cp=0,vx=0,vl=0,fp=0;
 fxList(ym).forEach(({it,v})=>{if(it.g==='card'){const u=useOf(it,v,ym),p=payOf(it,v,ym),ids=cTx(it,ym,false);let ts=0;ids.forEach(i=>{const x=D[i];ts+=x.amt||0;catEach(x,add)});const cj=clAdj(it,ym);if(cj)add(clNm(it,ym,cj),cj);add('카드 (내역 없이 입력)',Math.max(0,u-ts-cj));cards.push({it,v,u,p,bill:billOf(it,ym),day:cDay(it,ym,v.d).d,n:ids.length});cu+=u;cp+=p}
  else{const a=useOf(it,v,ym),k=rpFxK(it);fix.push({it,v,a,k});fx+=a;fp+=payOf(it,v,ym);add(fxCat(D[it.id]||it),a)/* 11.68 세부내역 '분류별'과 같은 분류로 */}});fp+=ledCalc(ym).EX.reduce((s,x)=>s+x.a,0);/* 11.40 지난달 카드 고정비(연간·끝난 것) 출금 */
 const VL=vxView(ym);VL.forEach(x=>{vx+=x.a;vl+=x.pl||0;if(x.lp){lpTx(ym).forEach(i=>catEach(D[i],add));vxList(ym).filter(o=>o.au==='lp').forEach(o=>add(o.cat||'미분류',o.a||0))}else if(x.cash)cashTx(ym).forEach(i=>catEach(D[i],add));else add(fxCat(D[x.id]||x),x.a)});/* 11.24 청주페이는 분류별로 */
 let inc=0,nIn=0;const shop={},nU={n:0,a:0};
 by('t').forEach(i=>{const x=D[i];if(!x.date||!x.date.startsWith(ym))return;if(x.type==='in'){inc+=x.amt||0;nIn++;return}
  const s=shN(x);shop[s]=shop[s]||{a:0,n:0,c:x.cat};shop[s].a+=x.amt||0;shop[s].n++;if(!x.cat||x.cat==='미분류'){nU.n++;nU.a+=x.amt||0}});
 const use=fx+cu+vx;const cn=Object.values(cardPays(ymAdd(ym,1))).flat().reduce((s,x)=>s+x.a,0);/* 11.76 다음 달 카드 결제 예정(카드로 내는 고정비 포함 — 다음 달 달력과 같음) */return{ym,fix,cards,cat,fx,cu,cn,cp,vx,fp,var:cu+vx,use,pay:fp+cp+vx-vl,inc,nIn,shop,nU,has:use>0||inc>0||Object.keys(shop).length>0}}
const rpNone=ym=>({ym,fix:[],cards:[],cat:{},fx:0,cu:0,cn:0,cp:0,vx:0,fp:0,var:0,use:0,pay:0,inc:0,nIn:0,shop:{},nU:{n:0,a:0},has:false});
const rpTestB=t=>'<div class="mtest">⚠ '+t+'</div>';
const rpD=(a,b)=>{const d=rpPc(a,b);if(d==null)return'<span class="mz">–</span>';if(Math.abs(d)<.05)return'<span class="mz">0.0%</span>';return'<span class="'+(d>0?'mu':'md')+'">'+(d>0?'▲':'▼')+Math.abs(d).toFixed(1)+'%</span>'};
const rpSec=(no,t,h,sub)=>'<div class="ms"><h3><i>'+no+'</i>'+t+(sub?'<small>'+sub+'</small>':'')+'</h3>'+h+'</div>';
// 최근 6개월 누적 막대(고정비/카드/별도) + 3개월 평균 점선. 막대마다 위에 합계, 마우스를 올리면 구성 금액
function rpTrend(L,W,H0){const H=H0||190,pl=46,pr=8,pt=18,pb=22,iw=W-pl-pr,ih=H-pt-pb,mx=rpNice(Math.max(1,...L.map(x=>x.use))),n=L.length,gw=iw/n,bw=Math.min(46,gw*.5);let s='',T='';/* T=막대 위 금액: 평균 점선이 글자를 긋지 않게 점선 뒤에, 흰 테두리로(11.91) */
 for(let i=0;i<=4;i++){const y=pt+ih-ih*i/4;s+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+y+'" y2="'+y+'" stroke="'+(i?'#EEF0F3':'#C9CED6')+'"/><text x="'+(pl-6)+'" y="'+(y+3)+'" text-anchor="end">'+rpMan(mx*i/4)+'</text>'}
 L.forEach((x,i)=>{const cx=pl+gw*i+gw/2,last=i===n-1;let y=pt+ih;const seg=[['fx','고정비'],['cu','카드'],['vx','별도']];
  s+='<g><title>'+mmOf(x.ym)+'월 총지출 '+won(x.use)+'\n고정비 '+won(x.fx)+'\n카드 '+won(x.cu)+'\n별도 '+won(x.vx)+'</title>';
  seg.forEach(([k],j)=>{const v=x[k];if(v<=0)return;const h=ih*v/mx,hh=Math.max(1,h-(y<pt+ih?2:0));y-=h;s+='<rect x="'+(cx-bw/2)+'" y="'+y+'" width="'+bw+'" height="'+hh+'" fill="'+RPC[k==='cu'?'cd':k]+'"'+(last?'':' opacity=".55"')+'/>'});
  s+='<rect x="'+(cx-gw/2)+'" y="'+pt+'" width="'+gw+'" height="'+ih+'" fill="transparent"/></g>';
  if(x.use>0)T+='<text x="'+cx+'" y="'+(y-5)+'" text-anchor="middle" fill="#111827" style="stroke:#fff;stroke-width:4px;stroke-linejoin:round;paint-order:stroke"'+(last?' font-weight="700"':'')+'>'+rpMan(x.use)+'</text>';
  s+='<text x="'+cx+'" y="'+(H-6)+'" text-anchor="middle"'+(last?' fill="#111827" font-weight="700"':'')+'>'+mmOf(x.ym)+'월</text>'});
 const pv=L.slice(-4,-1).filter(x=>x.use>0);if(pv.length){const av=pv.reduce((a,x)=>a+x.use,0)/pv.length,ya=pt+ih-ih*av/mx;s+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+ya+'" y2="'+ya+'" stroke="#6B7280" stroke-dasharray="4 3"/>'}
 return rpSvg(W,H,s+T)}
const rpTb=(heads,rows,al,tot,cls)=>'<table class="mt'+(cls?' '+cls:'')+'"><thead><tr>'+heads.map((h,i)=>'<th class="'+al[i]+'">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((c,i)=>'<td class="'+al[i]+'">'+c+'</td>').join('')+'</tr>').join('')+'</tbody>'+(tot?'<tfoot><tr>'+tot.map((c,i)=>'<td class="'+al[i]+'">'+c+'</td>').join('')+'</tr></tfoot>':'')+'</table>';
// v10.35: A4 한 장 분량 — 핵심만(요약 · 추이 · 분야별 · 분야별 월별 변화 · 고정비 · 카드 · 사용처). v10.45: 맨 아래 '들어온 돈' 표(rpInc) 추가
// v10.45 들어온 돈(수입): 언제 · 누가(받은 사람) · 누구에게서(준 사람) · 얼마. 받은 사람별 합계도 한 줄로
// 12.0(사용자 2026-12-30) 가계 수입(임금+기타)과 별도수입(아이 용돈 등 생활비 합계 밖)을 표 두 개로. 구분은 가계부와 같은 inKind
const rpSum=a=>a.reduce((s,x)=>s+(x.amt||0),0);
const rpWho=L=>{const W={},ord=[...WHO,'가족','미지정'];L.forEach(x=>{const w=whoTo(x)||'미지정';(W[w]=W[w]||[]).push(x)});return Object.keys(W).sort((a,b)=>ord.indexOf(a)-ord.indexOf(b)).map(w=>({w,L:W[w],a:rpSum(W[w])}))};
/* 12.6 별도수입이 많은 달(설날에 두 아이가 여러 분께 받음)은 한 줄씩 쓰면 글씨가 아주 작아지거나 2쪽으로 넘어감 → 12건을 넘으면 준 사람별 한 줄로 */
function rpOwnW(L){const M=new Map();L.forEach(x=>{const k=gvKey(x);if(!M.has(k))M.set(k,[]);M.get(k).push(x)});const G=[...M.values()].sort((a,b)=>rpSum(b)-rpSum(a)),T=G.length>12?G.slice(0,11):G,R=G.slice(T.length).flat(),row=(n,A)=>[n,rpWho(A).map(x=>rpE(whoNm(x.w))+' '+won(x.a)).join(' · '),A.length+'건','<b>'+won(rpSum(A))+'</b>'];
 return rpTb(['준 사람','받은 사람별','건수','금액'],T.map(A=>row(rpE(fromOf(A[0])||'–'),A)).concat(R.length?[row('그 외 '+(G.length-T.length)+'명',R)]:[]),['l w','l w','r','r'],['합계','',L.length+'건','<b>'+won(rpSum(L))+'</b>'],'sm inc')}
function rpInc(ym){const A=inList(ym),own=A.filter(x=>inKind(x)==='own'),hh=A.filter(x=>inKind(x)!=='own'),o=inSum(ym);
 const tb=L=>rpTb(['날짜','받은 사람','준 사람','분류 · 메모','금액'],L.map(x=>[x.date.slice(5).replace('-','.'),rpE(whoNm(whoTo(x))||'–'),rpE(fromOf(x)||'–'),rpE(catX(x))+(x.why?' · '+rpE(x.why):'')+(x.memo?' <span class="mz">'+rpE(x.memo.length>14?x.memo.slice(0,14)+'…':x.memo)+'</span>':''),'<b>'+won(x.amt)+'</b>']),['l','l','l w','l w','r'],['합계','','',L.length+'건','<b>'+won(rpSum(L))+'</b>'],'sm inc');
 return(hh.length?rpSec('','들어온 돈 (수입)',tb(hh)+'<div class="mnote"><b>구분</b> 임금 '+won(o.wage)+' · 기타수입 '+won(o.etc)+'</div>','지출 합계와 별도'):'')
  +(own.length?rpSec('','별도수입',(own.length>12?rpOwnW(own):tb(own))+'<div class="mnote"><b>받은 사람별</b> '+rpWho(own).map(x=>rpE(whoNm(x.w))+' '+won(x.a)).join(' · ')+'</div>','생활비가 아니라 위 수입 합계에 안 넣은 돈'.replace(hh.length?'':'위 ','')):'')}
function rpMonth(ym){const Y=+ym.slice(0,4),M=+ym.slice(5),m=rpData(ym),six=[];for(let k=5;k>=0;k--){const q=ymAdd(ym,-k);six.push(!k?m:isTest(q)?rpNone(q):rpData(q))}// v10.80 LIVE0 전 달은 비교에서 뺌
 const pv=six[4],P3=six.slice(2,5).filter(x=>x.use>0),av=k=>P3.length?P3.reduce((a,x)=>a+x[k],0)/P3.length:0,a3=av('use');
 const today=TD(),live=today.slice(0,7)===ym,nD=dim(Y,M-1);
 const head='<header class="mh"><div><small>MONTHLY HOUSEHOLD FINANCE REPORT</small><h1>'+Y+'년 '+M+'월 가계 리포트</h1></div><div class="mhr"><span>대상 기간 '+Y+'.'+P(M)+'.01 – '+P(M)+'.'+nD+(live?' <b>· '+(+today.slice(8))+'일까지 집계</b>':'')+'</span><span>작성 '+today.replace(/-/g,'.')+' · 우리집 관리</span></div></header>'+(isTest(ym)?rpTestB(TEST_MSG+' 다른 달과 비교하지 않아요.'):ym===LIVE0?'<div class="mnote">첫 월간 보고서예요. 전월·평균 비교는 1월 보고서부터 나와요.</div>'/* 11.99 정식 첫 보고서라 주의(⚠) 표시 없이 */:'');
 const SI=rpInc(ym);
 if(!(m.use>0))return head+'<div class="mempty">이 달에는 아직 기록된 지출이 없습니다.</div>'+(()=>{let k=0;return SI.replace(/<i><\/i>/g,()=>'<i>'+P(++k)+'</i>')})();
 const fr=m.fx/m.use*100,pfr=pv.use?pv.fx/pv.use*100:null;
 /* 01 요약 */
 const kp=(l,v,s,c)=>'<div class="mk'+(c?' '+c:'')+'"><small>'+l+'</small><b>'+v+'</b><em>'+s+'</em></div>';
 const K='<div class="mkr">'+kp('총지출 (사용 기준'+(live?' · '+(+today.slice(8))+'일까지':'')+')',won(m.use),'전월 '+rpD(m.use,pv.use)+' · 3개월 '+rpD(m.use,a3),'kp1')
  +kp('고정비',won(m.fx),'총지출의 '+fr.toFixed(1)+'%'+(pfr!=null?' · 전월 '+pfr.toFixed(1)+'%':''))
  +kp('변동지출 (카드·별도)',won(m.var),'전월 '+rpD(m.var,pv.var)+' · 3개월 '+rpD(m.var,av('var')))
  +kp('통장 출금 (결제 기준)',won(m.pay),'카드는 '+mmOf(prevYm(ym))+'월 사용분'+(ym===LIVE0?' · 확인용':''))+'</div>';
 const C3={};P3.forEach(x=>Object.entries(x.cat).forEach(([k,v])=>C3[k]=(C3[k]||0)+v/P3.length));
 const T=[];
 T.push('총지출은 <b>'+won(m.use)+'</b>'+(isTest(prevYm(ym))?'':'으로 전월 대비 '+(pv.use?rpPcT(m.use,pv.use):'비교 불가'))+(P3.length?', 직전 '+P3.length+'개월 평균 대비 '+rpPcT(m.use,a3):'')+'입니다. 고정비 비중은 <b>'+fr.toFixed(1)+'%</b>'+(pfr!=null?'(전월 '+pfr.toFixed(1)+'%)':'')+'입니다.'+(live?' 진행 중인 달이라 이후 결제분은 아직 반영 전입니다.':''));
 {const mv=Object.keys({...m.cat,...pv.cat}).map(k=>[k,(m.cat[k]||0)-(pv.cat[k]||0)]).filter(x=>Math.abs(x[1])>=1e4).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,3);if(pv.use&&mv.length)T.push('전월 대비 분야별 변화가 큰 곳은 '+mv.map(([k,d])=>'<b>'+rpE(catNm(k))+'</b> '+(d>0?'+':'−')+won(Math.abs(d))).join(', ')+'입니다.')}
 const shR=Object.entries(m.shop).sort((a,b)=>b[1].a-a[1].a),shT=shR.reduce((a,x)=>a+x[1].a,0);
 if(shR.length>=3){const t3=shR.slice(0,3).reduce((a,x)=>a+x[1].a,0);T.push('상위 3개 사용처('+shR.slice(0,3).map(x=>rpE(x[0])).join(', ')+')가 세부내역 지출의 '+Math.round(t3/shT*100)+'%를 차지합니다.'+(m.cn?' '+mmOf(ymAdd(ym,1))+'월 카드 결제 예정액은 <b>'+won(m.cn)+'</b>입니다.':''))}
 else if(m.cn)T.push(mmOf(ymAdd(ym,1))+'월 카드 결제 예정액은 <b>'+won(m.cn)+'</b>입니다.');
 if(m.nU.n)T.push('<span class="mz">미분류 '+m.nU.n+'건('+won(m.nU.a)+')을 분류하면 분석이 더 정확해집니다.</span>');
 const S1=rpSec('01','핵심 요약',K+'<ul class="mi">'+T.map(x=>'<li>'+x+'</li>').join('')+'</ul>');
 /* 02 추이 + 03 분야별 (나란히) */
 const half=rpPrint||(innerWidth||800)>=760,W=half?350:Math.round(Math.min(718,Math.max(300,(innerWidth||800)-48)));
 const lg='<div class="mlg">'+[['fx','고정비'],['cd','카드'],['vx','별도']].map(([k,t])=>'<span><i style="background:'+RPC[k]+'"></i>'+t+'</span>').join('')+(P3.length?'<span><i class="avl"></i>3개월 평균 '+rpMan(a3)+'</span>':'')+'</div>';
 const catR=Object.entries(m.cat).sort((a,b)=>b[1]-a[1]),top=catR.slice(0,7),rest=catR.slice(7),rows=top.map(([k,v])=>[k,v]);if(rest.length)rows.push(['그 외 '+rest.length+'개',rest.reduce((a,x)=>a+x[1],0),1]);
 const S2=rpSec('02','지출 추이',lg+rpTrend(six.filter(x=>x.ym===ym||!isTest(x.ym)),W,150),'최근 6개월');
 const S3=rpSec('03','분야별 지출',rpTb(['분야','이번 달','비중','평균 대비'],rows.map(([k,v,o])=>['<i class="dot" style="background:'+(o?'#9CA3AF':catC(k))+'"></i>'+rpE(catNm(k)),'<b>'+won(v)+'</b>',(v/m.use*100).toFixed(1)+'%',o||!P3.length?'–':rpD(v,C3[k]||0)]),['l','r','r','r'],['합계','<b>'+won(m.use)+'</b>','100%',P3.length?rpD(m.use,a3):'–'],'sm'),'평균 = 직전 3개월');
 /* 04 분야별 월별 변화 */
 const sx=six.filter(x=>x.use>0),CT={};sx.forEach(x=>Object.entries(x.cat).forEach(([k,v])=>CT[k]=(CT[k]||0)+v));
 const tk=Object.entries(CT).sort((a,b)=>b[1]-a[1]).slice(0,8).map(x=>x[0]),nM=sx.length;
 const spk=vs=>{const w=52,h=12,mx=Math.max(1,...vs),st=w/Math.max(1,vs.length-1),pts=vs.map((v,i)=>(i*st).toFixed(1)+','+(h-2-(h-4)*v/mx).toFixed(1)),l=pts[pts.length-1].split(',');return'<svg class="spk" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'"><polyline points="'+pts.join(' ')+'" fill="none" stroke="#2F55B8" stroke-width="1.5"/><circle cx="'+l[0]+'" cy="'+l[1]+'" r="2" fill="#1E3A8A"/></svg>'};
 const S4=nM>=2&&tk.length?rpSec('04','분야별 월별 변화',rpTb(['분야'].concat(sx.map(x=>mmOf(x.ym)+'월'),['추이','전월 대비']),tk.map(k=>{const vs=sx.map(x=>x.cat[k]||0),a=vs[nM-1],b=vs[nM-2],d=a-b;return['<i class="dot" style="background:'+catC(k)+'"></i>'+rpE(catNm(k))].concat(vs.map((v,i)=>i===nM-1?'<b>'+(v?rpMan(v):'–')+'</b>':v?rpMan(v):'–'),[spk(vs),Math.abs(d)<1?'<span class="mz">변동 없음</span>':'<span class="'+(d>0?'mu':'md')+'">'+(d>0?'+':'−')+rpMan(Math.abs(d))+'</span>'+(b?' <span class="mz">('+(d>0?'+':'−')+Math.abs(d/b*100).toFixed(0)+'%)</span>':'')])}),['l'].concat(sx.map((x,i)=>i<nM-3?'r hm':'r'),['c hm','r']),null,'sm'),'최근 '+nM+'개월 · 상위 '+tk.length+'개 분야'):'';
 /* 05 고정비 | 06 카드 · 사용처 (나란히) */
 const FK=['보험','대출·적금','통신·구독','기타 고정비'],pfx=Object.fromEntries(pv.fix.map(x=>[x.it.id,x.a]));
 const kRow=FK.map(k=>{const L=m.fix.filter(x=>x.k===k),a=L.reduce((s,x)=>s+x.a,0),b=pv.fix.filter(x=>x.k===k).reduce((s,x)=>s+x.a,0);return a||b?[k,L.length+'건','<b>'+won(a)+'</b>',m.fx?(a/m.fx*100).toFixed(0)+'%':'–']:null}).filter(Boolean);
 const chg=[];m.fix.forEach(x=>{const b=pfx[x.it.id];if(b==null)chg.push(rpE(x.it.nm)+(x.it.cy==='y'?' 연 1회 결제 +':' 신규 +')+won(x.a));else if(b!==x.a)chg.push(rpE(x.it.nm)+' '+won(b)+'→'+won(x.a))});pv.fix.forEach(x=>{/* 11.76 연 1회 결제는 그 달에만 있는 것이 정상 → '종료'로 안 적음 */if(x.it.cy!=='y'&&!m.fix.some(y=>y.it.id===x.it.id))chg.push(rpE(x.it.nm)+' 종료 −'+won(x.a))});
 const big=m.fix.slice().sort((a,b)=>b.a-a.a).slice(0,3);
 const S5=m.fix.length?rpSec('05','고정비 분석',rpTb(['구분','건수','금액','비중'],kRow,['l','r','r','r'],['합계',m.fix.length+'건','<b>'+won(m.fx)+'</b>',pv.fx?rpD(m.fx,pv.fx):'–'],'sm')
  +'<div class="mnote"><b>큰 항목</b> '+big.map(x=>rpE(x.it.nm)+' '+rpMan(x.a)).join(' · ')+(isTest(prevYm(ym))?'':'<br><b>전월 대비</b> '+(chg.length?chg.slice(0,3).join(' · ')+(chg.length>3?' 외 '+(chg.length-3)+'건':''):'신규·종료·금액 변경 없음'))+'</div>',isTest(prevYm(ym))?'':'전월 대비 = 합계 줄'):'';
 const S6=(m.cards.length?rpSec('06','카드별 청구',rpTb(['카드','이번 달 결제','이번 달 사용'],m.cards.map(c=>[rpE(c.it.nm.length>14?c.it.nm.slice(0,14)+'…':c.it.nm)+(c.bill?'<small class="mk2">'+(c.bill.src==='결제예정 문자'?'문자 확인':'직접 입력')+'</small>':''),'<b>'+won(c.p)+'</b>',won(c.u)]),['l','r','r'],['합계','<b>'+won(m.cp)+'</b>',won(m.cu)],'sm'),'사용분은 '+mmOf(ymAdd(ym,1))+'월 결제 · 카드 고정비는 고정비 분석에'):'')
  +(shR.length?rpSec(m.cards.length?'07':'06','상위 사용처',rpTb(['사용처','건수','금액','비중'],shR.slice(0,5).map(([k,v])=>[rpE(k.length>12?k.slice(0,12)+'…':k),v.n+'건',won(v.a),(v.a/shT*100).toFixed(0)+'%']),['l','r','r','r'],null,'sm'),'세부내역 기준'):'');
 let n=0;const num=h=>h.replace(/<i>(\d\d)?<\/i>/,()=>'<i>'+P(++n)+'</i>');
 const g2=(x,y)=>x&&y?'<div class="mg2 eq">'+x+y+'</div>':(x||y);
 return head+[S1,g2(S2,S3),S4,g2(S5,'<div>'+S6+'</div>'),SI].filter(Boolean).map(h=>h.replace(/<i>(\d\d)?<\/i>/g,()=>'<i>'+P(++n)+'</i>')).join('')
  +'<footer class="mf">총지출 = 고정비 + 카드 사용 + 별도 관리(가계부 \'사용금액\'과 같음) · 3개월 = 직전 3개월 평균 · 앱 데이터로 자동 작성된 참고 자료</footer>'}
function rpYear(Y){if(isTest(Y+'-01'))return rpHead('HOME FINANCE · ANNUAL REPORT',Y+'년 연간 가계 보고서',null)+'<div class="rs" style="margin-top:40px;text-align:center;color:#6B7280;padding:60px 0">'+'2026년 12월부터 기록해서 연간 보고서는 2027년부터 나와요.<br>12월 자료는 월간 보고서에서 볼 수 있어요.</div>';const cur=TD().slice(0,7),ms=[];for(let k=1;k<=12;k++){const ym=Y+'-'+P(k);ms.push(ym>cur?{ym,fut:true,has:false,pay:0,use:0,inc:0,out:0,cat:{},G:{card:{u:0,p:0},ins:{u:0,p:0},'':{u:0,p:0},vx:{u:0,p:0}}}:rptM(ym))}
 ms.forEach(x=>{if(!x.fut)x.inc=rpHh(x.ym).tot});// v10.67 연간은 집 살림 수입만(아이들 몫 제외)
 const A=ms.filter(x=>x.has);if(!A.length)return rpHead('HOME FINANCE · ANNUAL REPORT',Y+'년 연간 가계 보고서',null)+'<div class="rs" style="margin-top:40px;text-align:center;color:#6B7280;padding:60px 0">이 해에는 아직 기록된 데이터가 없어요.</div>';
 const S=k=>A.reduce((s,x)=>s+x[k],0),pay=S('pay'),use=S('use'),inc=S('inc'),out=S('out'),n=A.length,avg=use/n;
 const hi=A.reduce((a,b)=>b.use>a.use?b:a),lo=A.reduce((a,b)=>b.use<a.use?b:a);
 const cat={};A.forEach(x=>Object.entries(rpData(x.ym).cat).forEach(([k,v])=>cat[k]=(cat[k]||0)+v));/* 11.68 월간 보고서·세부내역과 같은 분류(고정비 포함) */const catR=Object.entries(cat).sort((a,b)=>b[1]-a[1]);
 const gs=k=>A.reduce((s,x)=>s+x.G[k].u,0),GU={card:gs('card'),ins:gs('ins'),'':gs(''),vx:gs('vx')};
 let trend=null;if(n>=6){const a=A.slice(0,3).reduce((s,x)=>s+x.use,0)/3,b=A.slice(-3).reduce((s,x)=>s+x.use,0)/3;trend={a,b,d:rpPc(b,a)}}
 let rate={t:'데이터 축적 중',c:'#6B7280'};if(trend&&trend.d!=null){const r=trend.d/100;rate=r>.15?{t:'증가 추세',c:RP.up}:r>.05?{t:'소폭 증가',c:'#E8590C'}:r<-.05?{t:'감소 추세',c:RP.dn}:{t:'보합',c:RP.bl}}
 const B=[];
 B.push('<b>'+Y+'년 '+n+'개월 집계</b>: 결제금액 합계 <b>'+won(pay)+'</b>, 사용금액 합계 <b>'+won(use)+'</b>, 월평균 사용금액 '+won(avg)+'이에요.');
 B.push('사용금액 최고월은 <b>'+mmOf(hi.ym)+'월 '+won(hi.use)+'</b>(월평균 대비 '+rpPcT(hi.use,avg)+'), 최저월은 '+mmOf(lo.ym)+'월 '+won(lo.use)+'이에요.');
 B.push(trend?'전반 3개월 평균 사용 '+won(trend.a)+' → 최근 3개월 평균 '+won(trend.b)+'('+rpPcT(trend.b,trend.a)+')로 <b style="color:'+rate.c+'">'+rate.t+'</b>예요.':'집계월이 6개월 미만이라 추세 판단은 보류해요.');
 B.push('사용금액 구성은 카드 '+Math.round(GU.card/(use||1)*100)+'%, 고정비 '+Math.round(GU.ins/(use||1)*100)+'%, 별도 '+Math.round(GU.vx/(use||1)*100)+'%예요.'+(catR.length?' 가장 많이 쓴 분류는 <b>'+rpE(catNm(catR[0][0]))+' '+won(catR[0][1])+'</b>('+Math.round(catR[0][1]/(use||1)*100)+'%)예요.':''));
 const lm=A[A.length-1];B.push(''+(Math.abs(pay-use)<1?'결제금액과 사용금액의 합계가 같아요.':'결제금액과 사용금액의 차이('+(pay-use<0?'-':'+')+won(Math.abs(pay-use))+')는 카드 결제 시차 때문이에요.')+' 마지막 집계월('+mmOf(lm.ym)+'월)의 카드 사용분 '+won(lm.G.card.u)+'은 다음 달 결제로 이월돼요.'+(inc>0?' 기록된 수입 합계는 '+won(inc)+'이에요.':''));
 const rows=ms.map((x,i)=>{if(!x.has)return[(i+1)+'월','-','-','-','-','-'];const pv=i>0&&ms[i-1].has?ms[i-1]:null;return[(i+1)+'월',won(x.pay),won(x.use),pv?rpPcH(x.use,pv.use):'-',x.inc?won(x.inc):'-',x.out?won(x.out):'-']});
 const chart=rpGroup(718,132,ms.map((x,i)=>(i+1)+'월'),ms.map(x=>x.pay),ms.map(x=>x.use));
 const cr=catR.slice(0,6).map(([k,v])=>[catNm(k),v,Math.round(v/(use||1)*100)]);
 const Q=[1,2,3,4].map(q=>{const L=A.filter(x=>Math.ceil(mmOf(x.ym)/3)===q);return[q+'분기',L.length?L.length+'개월':'-',L.length?won(L.reduce((s,x)=>s+x.pay,0)):'-',L.length?won(L.reduce((s,x)=>s+x.use,0)):'-']});
 const stack=[['card','카드','#2F4FD8'],['ins','고정비','#14204F'],['vx','별도','#EE8A00']];
 const bar='<div class="stk">'+stack.map(([k,nm,c])=>GU[k]>0?'<i style="width:'+(GU[k]/(use||1)*100)+'%;background:'+c+'"></i>':'').join('')+'</div><div class="lg2">'+stack.map(([k,nm,c])=>'<span><i style="background:'+c+'"></i>'+nm+' '+won(GU[k])+'</span>').join('')+'</div>';
 return rpHead('HOME FINANCE · ANNUAL REPORT',Y+'년 연간 가계 보고서',{t:'연간 판단 · '+rate.t,c:rate.c})
 +'<div class="rkr">'+rpKpi('연간 결제금액 합계',won(pay),n+'개월 집계')+rpKpi('연간 사용금액 합계',won(use),'월평균 '+won(avg))+rpKpi('사용 최고월',mmOf(hi.ym)+'월 · '+won(hi.use),'월평균 대비 '+rpPcH(hi.use,avg))+(()=>{const hi2=A.reduce((s,x)=>s+rpHh(x.ym).tot,0),df=hi2-pay;return rpKpi('수입 − 결제금액',hi2?'<span style="color:'+(df<0?RP.up:RP.dn)+'">'+(df<0?'−':'+')+won(Math.abs(df))+'</span>':'-',hi2?'수입 '+won(hi2)+' · 2쪽 참고':'수입 내역 없음')})()+'</div>'
 +rpBox('Executive Summary · 핵심 요약','<ul>'+B.map(x=>'<li>'+x+'</li>').join('')+'</ul>','sum')
 +rpBox('월별 결제 · 사용 추이','<div class="lg"><i style="background:'+RP.bl+'"></i>결제금액 <i style="background:'+RP.or+'"></i>사용금액</div>'+chart)
 +rpBox('월별 상세',rpTbl(['월','결제금액','사용금액','사용 전월비','기록 수입','세부내역 지출'],rows,['left','right','right','right','right','right'],['합계',won(pay),won(use),'-',inc?won(inc):'-',out?won(out):'-']),'tb')
 +'<div class="rg2">'+rpBox('분류별 지출 Top 6 (연간)',cr.length?rpHbars(cr,340,RP.bl):'<div class="no">기록된 지출이 없어요.</div>')+rpBox('사용금액 구성 · 분기별',bar+rpTbl(['분기','집계','결제금액','사용금액'],Q,['left','right','right','right']))+'</div>'
 +'<div class="rf"><b>1 / 2쪽</b> · <b>산식 안내</b> 결제금액 = 해당 월에 통장에서 빠져나가는 돈(카드는 전월 사용분), 사용금액 = 해당 월에 실제로 쓴 돈. 아직 지나지 않은 달과 기록이 없는 달은 집계에서 제외해요. 세부내역 항목은 카드 사용일 기준이며 가계부 합계와 별도로 집계돼요. 앱에 입력된 데이터만으로 자동 작성된 참고 자료예요.</div>'+RP_PG+rpYear2(Y,ms,A)}
/* v10.67 연간 보고서 2쪽: 수입과 지출(결제금액) 총액 비교. 수입은 아이들 몫(자녀통장) 뺀 집 살림 수입(hhIn).
   명절보너스·평가급·소급분이 들어온 달만 플러스가 나기 쉬워서 달마다 보다 연간 총액으로 판단 */
const RP_PG='<!--rp-page-->',RP_BON=['명절보너스','평가급','소급분'];
function rpHh(ym){const o={tot:0,cat:{},n:0};by('t').forEach(i=>{const x=D[i];if(!hhIn(x)||!x.date||!x.date.startsWith(ym))return;const c=x.cat||'기타';o.tot+=x.amt||0;o.cat[c]=(o.cat[c]||0)+(x.amt||0);o.n++});return o}
function rpBal(W,H,labels,V,C){const pl=40,pr=6,pt=10,pb=16,iw=W-pl-pr,ih=H-pt-pb,mx=rpNice(Math.max(1,...V.map(v=>Math.abs(v||0)),...C.map(v=>Math.abs(v||0)))),n=labels.length,gw=iw/n,bw=Math.min(22,gw*.5),y0=pt+ih/2,sc=v=>ih/2*v/mx;let s='';
 [-1,-.5,0,.5,1].forEach(k=>{const y=y0-ih/2*k;s+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+y+'" y2="'+y+'" stroke="'+(k?'#EEF0F3':'#9CA3AF')+'"/><text x="'+(pl-4)+'" y="'+(y+3)+'" text-anchor="end">'+(k<0?'−':k>0?'+':'')+rpMan(Math.abs(mx*k))+'</text>'});
 const pts=[];labels.forEach((l,i)=>{const cx=pl+gw*i+gw/2,v=V[i];if(v!=null&&v!==0){const h=Math.max(1,Math.abs(sc(v)));s+='<rect x="'+(cx-bw/2)+'" y="'+(v>0?y0-h:y0)+'" width="'+bw+'" height="'+h+'" fill="'+(v>0?RP.dn:RP.up)+'" rx="2"/>'}
  if(C[i]!=null)pts.push(cx.toFixed(1)+','+(y0-sc(C[i])).toFixed(1));s+='<text x="'+cx+'" y="'+(H-3)+'" text-anchor="middle">'+rpE(l)+'</text>'});
 if(pts.length>1)s+='<polyline points="'+pts.join(' ')+'" fill="none" stroke="#14204F" stroke-width="1.6" stroke-dasharray="4 2"/>';pts.forEach(p=>{const[x,y]=p.split(',');s+='<circle cx="'+x+'" cy="'+y+'" r="2.2" fill="#14204F"/>'});
 return rpSvg(W,H,s)}
const rpMs=M=>M.length>=12?'매달':M.length>5?M.length+'개월':M.join('·')+'월';
// 12.0 연간 별도수입: 받은 사람별 합계(수입 총액·비교에는 안 들어감)
function rpOwnY(Y,ms){const L=inList(Y+'-').filter(x=>inKind(x)==='own'&&!(ms[+x.date.slice(5,7)-1]||{}).fut);if(!L.length)return{a:0,h:''};const a=rpSum(L);
 return{a,h:rpBox('별도수입 (연간)',rpTbl(['받은 사람','건수','금액','들어온 달'],rpWho(L).map(x=>{const M=[...new Set(x.L.map(y=>+y.date.slice(5,7)))];return[rpE(whoNm(x.w)),x.L.length+'건','<b>'+won(x.a)+'</b>',rpMs(M)]}),['left','right','right','left'],['합계',L.length+'건',won(a),'']),'tb')}}
function rpYear2(Y,ms,A){const own=rpOwnY(Y,ms);const H=ms.map(x=>x.fut?{tot:0,cat:{},n:0}:rpHh(x.ym)),inc=H.reduce((s,h)=>s+h.tot,0),pay=A.reduce((s,x)=>s+x.pay,0),use=A.reduce((s,x)=>s+x.use,0),df=inc-pay;
 const sg=v=>(v<0?'−':'+')+won(Math.abs(v)),sgc=v=>'<span style="color:'+(v<0?RP.up:RP.dn)+'">'+sg(v)+'</span>';
 const head=rpHead('HOME FINANCE · ANNUAL REPORT · 2',Y+'년 수입 · 지출 비교',inc?{t:'연간 '+(df<0?'마이너스':'플러스'),c:df<0?RP.up:RP.dn}:null);
 if(!inc)return head+'<div class="rs" style="margin-top:40px;text-align:center;color:#6B7280;padding:60px 0">'+Y+'년에 기록된 수입이 없어요.<br>KB스타뱅킹 입금 자동 인식이나 가계부 \'+ 수입 추가\'로 들어온 돈이 쌓이면 여기서 지출과 비교해요.</div>'+own.h+'<div class="rf"><b>2 / 2쪽</b></div>';
 const rows=[],dv=[],cv=[],pM=[],mM=[];let cum=0;
 ms.forEach((x,i)=>{const h=H[i];if(!(x.has||h.tot>0)){rows.push([(i+1)+'월','-','-','-','-','-']);dv.push(null);cv.push(null);return}
  const d=h.tot-x.pay;cum+=d;dv.push(d);cv.push(cum);(d>=0?pM:mM).push(i+1);
  const ex=Object.entries(h.cat).filter(([k])=>k!=='급여').sort((a,b)=>b[1]-a[1]).map(([k,v])=>rpE(catNm(k,'in'))+' '+rpMan(v)).slice(0,2).join(' · ');
  rows.push([(i+1)+'월',h.tot?won(h.tot):'-',won(x.pay),'<b>'+sgc(d)+'</b>',sgc(cum),ex||'<span style="color:#9CA3AF">'+(h.tot?rpE(catNm('급여','in'))+'만':'수입 없음')+'</span>'])});
 const CT={},CN={},CM={};H.forEach((h,i)=>Object.entries(h.cat).forEach(([k,v])=>{CT[k]=(CT[k]||0)+v;(CM[k]=CM[k]||[]).push(i+1)}));
 by('t').forEach(i=>{const x=D[i];if(hhIn(x)&&x.date&&x.date.startsWith(Y+'-')&&!(ms[+x.date.slice(5,7)-1]||{}).fut){const c=x.cat||'기타';CN[c]=(CN[c]||0)+1}});
 const ord=LC.in.filter(k=>CT[k]).concat(Object.keys(CT).filter(k=>!LC.in.includes(k)));
 /* 12.0 분류가 8개를 넘으면 큰 것 7개 + '그 외' 한 줄(A4 한 쪽에 맞게) */const ot=ord.length>8?ord.slice().sort((a,b)=>CT[b]-CT[a]).slice(7):[],oa=ot.reduce((s,k)=>s+CT[k],0);
 const catRows=ord.filter(k=>!ot.includes(k)).map(k=>[rpE(catNm(k,'in'))+(RP_BON.includes(k)?' <small style="color:#9CA3AF">상여</small>':''),(CN[k]||0)+'건','<b>'+won(CT[k])+'</b>',(CT[k]/inc*100).toFixed(0)+'%',rpMs(CM[k])]);if(ot.length)catRows.push(['그 외 '+ot.length+'개',ot.reduce((s,k)=>s+(CN[k]||0),0)+'건','<b>'+won(oa)+'</b>',(oa/inc*100).toFixed(0)+'%','']);
 const bon=RP_BON.reduce((s,k)=>s+(CT[k]||0),0),reg=inc-bon,nL=Math.max(1,pM.length+mM.length);
 const B=[];
 B.push('<b>'+Y+'년 총액</b>: 들어온 돈 <b>'+won(inc)+'</b>, 통장에서 나간 돈(결제금액) <b>'+won(pay)+'</b> → 연간 <b>'+sgc(df)+'</b>'+(df<0?' 모자랐어요.':' 남았어요.'));
 B.push('플러스 달 '+pM.length+'개월'+(pM.length?'('+pM.join('·')+'월)':'')+', 마이너스 달 '+mM.length+'개월'+(mM.length?'('+mM.join('·')+'월)':'')+'이에요.');
 if(bon)B.push('명절보너스·평가급·소급분(상여) 합계 <b>'+won(bon)+'</b>. 상여를 빼면 연간 '+sgc(reg-pay)+'이라, 평소 달은 '+(reg-pay<0?'상여로 메우는':'상여 없이도 남는')+' 구조예요.');
 B.push('월평균: 수입 '+won(inc/nL)+' · 결제금액 '+won(pay/nL)+' · 사용금액 '+won(use/nL)+' (사용금액 기준 연간 차이 '+sgc(inc-use)+').');
 const lab=ms.map((x,i)=>(i+1)+'월');
 return head
 +'<div class="rkr">'+rpKpi('연간 수입 총액',won(inc),own.a?'별도수입 '+won(own.a)+' 제외':'임금 + 기타수입')+rpKpi('연간 결제금액 (나간 돈)',won(pay),'사용금액 '+won(use))+rpKpi('수입 − 결제금액',sgc(df),'수입의 '+Math.round(Math.abs(df)/inc*100)+'% '+(df<0?'부족':'남음'))+rpKpi('플러스 · 마이너스 달',pM.length+'개월 · '+mM.length+'개월',bon?'상여 빼면 '+sg(reg-pay):'상여 없음')+'</div>'
 +rpBox('핵심 요약','<ul>'+B.map(x=>'<li>'+x+'</li>').join('')+'</ul>','sum')
 +'<div class="rg2">'+rpBox('월별 수입 · 결제금액','<div class="lg"><i style="background:'+RP.dn+'"></i>수입 <i style="background:'+RP.bl+'"></i>결제금액</div>'+rpGroup(350,150,lab.map(l=>l.replace('월','')),H.map(h=>h.tot),ms.map(x=>x.pay),RP.dn,RP.bl))
 +rpBox('달마다 남은 돈 · 누적','<div class="lg"><i style="background:'+RP.dn+'"></i>플러스 <i style="background:'+RP.up+'"></i>마이너스 <i style="background:#14204F"></i>누적(점선)</div>'+rpBal(350,150,lab.map(l=>l.replace('월','')),dv,cv))+'</div>'
 +rpBox('월별 비교표',rpTbl(['월','수입','결제금액','차이','누적',rpE(catNm('급여','in'))+' 말고 들어온 돈'],rows,['left','right','right','right','right','left'],['합계',won(inc),won(pay),'<b>'+sgc(df)+'</b>','-',bon?'상여 '+won(bon):'-']),'tb')
 +(own.h?'<div class="rg2">':'')+rpBox('수입 분류별 (연간)',rpTbl(['분류','건수','금액','비중','들어온 달'],catRows,['left','right','right','right','left'],['합계',ord.reduce((s,k)=>s+(CN[k]||0),0)+'건',won(inc),'100%','']),'tb')+(own.h?own.h+'</div>':'')
 +'<div class="rf"><b>2 / 2쪽</b> · 수입 = 가계부에 기록된 들어온 돈(KB 입금 자동 인식 + 직접 입력). 별도수입(아이 용돈처럼 생활비에 안 들어가는 돈)은 수입 총액과 비교에서 뺐어요. 결제금액 = 그 달 통장에서 빠져나간 돈(카드는 전월 사용분, 대출 상환·적금 포함). 상여 = 명절보너스·평가급·소급분.</div>'}
let rpMode='m',rpYm='',rpPrint=false;
function rpDraw(){const w=$('#rptw');if(!w)return;const M=rpMode==='m';$('#rpt-t').textContent=M?(+rpYm.slice(0,4))+'년 '+(+rpYm.slice(5))+'월':rpYm.slice(0,4)+'년';$('#rpt-m').classList.toggle('on',M);$('#rpt-y').classList.toggle('on',!M);
 let h;try{h=memoRun(()=>M?rpMonth(rpYm):rpYear(+rpYm.slice(0,4)))}catch(e){h='<div class="rs" style="margin-top:40px">보고서를 만들지 못했어요: '+rpE(e.message)+'</div>'}const pg=$('#rpt-pg'),P=String(h).split(RP_PG);pg.classList.toggle('mo',M);pg.innerHTML=P[0];$$('#rptw .rpt-pg2').forEach(x=>x.parentNode.removeChild(x));let at=pg;P.slice(1).forEach(x=>{const d=mk('div','rpt-pg rpt-pg2');d.innerHTML=x;at.after(d);at=d})}
function rpZoom(){const z=Math.min(1,(innerWidth-16)/794);$('#rptw').style.setProperty('--z',z)}
let rpRz=0;const rpResize=()=>{rpZoom();clearTimeout(rpRz);rpRz=setTimeout(()=>{if(rpMode==='m'&&$('#rptw').classList.contains('on'))rpDraw()},200)};
function rpOpen(mode){rpMode=mode;rpYm=ymd(lmo).slice(0,7);if(lvw==='y'){const n=TD().slice(0,7),Y=rpYm.slice(0,4);rpYm=Y===n.slice(0,4)?n:Y+'-12'}/* v10.81 자금 흐름에서 열면 그 해의 이번 달(지난 해면 12월) */let w=$('#rptw');if(!w){w=document.createElement('div');w.id='rptw';w.innerHTML='<div class="rpt-bar"><button id="rpt-m">월간</button><button id="rpt-y">연간</button><button id="rpt-p">‹</button><b id="rpt-t"></b><button id="rpt-n">›</button><button id="rpt-pr">🖨 <span>인쇄 · </span>PDF<span> 저장</span></button><button id="rpt-x" aria-label="닫기">✕</button></div><div class="rpt-pg" id="rpt-pg"></div>';document.body.appendChild(w);
  $('#rpt-m').onclick=()=>{rpMode='m';rpDraw()};$('#rpt-y').onclick=()=>{rpMode='y';rpDraw()};
  $('#rpt-p').onclick=()=>{rpYm=rpMode==='m'?ymAdd(rpYm,-1):(+rpYm.slice(0,4)-1)+rpYm.slice(4);rpDraw()};$('#rpt-n').onclick=()=>{rpYm=rpMode==='m'?ymAdd(rpYm,1):(+rpYm.slice(0,4)+1)+rpYm.slice(4);rpDraw()};
  $('#rpt-pr').onclick=()=>window.print();$('#rpt-x').onclick=()=>{w.classList.remove('on');document.body.style.overflow=''};addEventListener('resize',rpResize)}
 w.classList.add('on');document.body.style.overflow='hidden';rpZoom();rpDraw();w.scrollTop=0}
$('#rpm').onclick=()=>rpOpen('m');
$('#rpy').onclick=()=>rpOpen('y');
// v10.35 인쇄·PDF: 월간 리포트가 A4 한 장(1123px)을 넘으면 그만큼 줄여서 한 장에 맞춤
addEventListener('beforeprint',()=>{let pg=$('#rpt-pg');if(!pg||!pg.classList.contains('mo'))return;rpPrint=true;rpDraw();pg=$('#rpt-pg');pg.classList.add('pr');const w=pg.style.width;pg.style.width='794px';pg.style.zoom='1';const h=pg.scrollHeight;pg.style.width=w;pg.style.zoom='';pg.style.setProperty('--pz',h>1104?(1104/h).toFixed(3):'1')});// 11.68 1120이면 줄일 때 생기는 반올림 차이로 맨 아래 한 줄이 2쪽으로 넘어갔음
addEventListener('afterprint',()=>{const pg=$('#rpt-pg');if(!pg||!rpPrint)return;rpPrint=false;pg.classList.remove('pr');pg.style.removeProperty('--pz');rpDraw()});
