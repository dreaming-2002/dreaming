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
 fxList(ym).forEach(({it,v})=>{const g=it.g==='card'?'card':'ins';G[g].p+=payOf(it,v,ym);G[g].u+=useOf(it,v,ym);G[g].n++});
 vxList(ym).forEach(x=>{G.vx.p+=x.a;G.vx.u+=x.a;G.vx.n++});
 const pay=G.card.p+G.ins.p+G[''].p+G.vx.p,use=G.card.u+G.ins.u+G[''].u+G.vx.u;
 let inc=0,out=0,nTx=0;const cat={},shop={},day={};
 by('t').forEach(i=>{const x=D[i];if(!x.date||!x.date.startsWith(ym))return;nTx++;if(x.type==='in')inc+=x.amt;else{out+=x.amt;cat[x.cat]=(cat[x.cat]||0)+x.amt;const s=shN(x);shop[s]=(shop[s]||0)+x.amt;const d=+x.date.slice(8,10);day[d]=(day[d]||0)+x.amt}});
 return{ym,G,pay,use,inc,out,nTx,cat,shop,day,has:pay>0||use>0||nTx>0}}
const rpSvg=(W,H,b)=>'<svg width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" xmlns="http://www.w3.org/2000/svg" font-size="9.5" fill="#6B7280">'+b+'</svg>';
function rpGroup(W,H,labels,A,B){const pl=34,pr=4,pt=10,pb=16,iw=W-pl-pr,ih=H-pt-pb,mx=rpNice(Math.max(1,...A,...B)),n=labels.length,gw=iw/n,bw=Math.min(14,gw*.32);let s='';
 for(let i=0;i<=4;i++){const y=pt+ih-ih*i/4;s+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+y+'" y2="'+y+'" stroke="#E5E7EB"/><text x="'+(pl-4)+'" y="'+(y+3)+'" text-anchor="end">'+rpMan(mx*i/4)+'</text>'}
 labels.forEach((l,i)=>{const cx=pl+gw*i+gw/2;[[A[i],RP.bl,-bw-1],[B[i],RP.or,1]].forEach(([v,c,dx])=>{if(v>0){const h=Math.max(1,ih*v/mx);s+='<rect x="'+(cx+dx)+'" y="'+(pt+ih-h)+'" width="'+bw+'" height="'+h+'" fill="'+c+'" rx="2"/>'}});s+='<text x="'+cx+'" y="'+(H-3)+'" text-anchor="middle">'+rpE(l)+'</text>'});
 return rpSvg(W,H,s)}
function rpHbars(rows,W,color){const rh=22,lw=78,vw=96,bw=W-lw-vw,mx=Math.max(1,...rows.map(r=>r[1]));let s='';
 rows.forEach((r,i)=>{const y=i*rh+2,w=Math.max(2,bw*r[1]/mx);s+='<text x="0" y="'+(y+13)+'" font-size="10.5" fill="#1F2937">'+rpE(r[0].length>7?r[0].slice(0,7)+'…':r[0])+'</text><rect x="'+lw+'" y="'+(y+3)+'" width="'+w+'" height="12" rx="3" fill="'+color+'"/><text x="'+(lw+w+5)+'" y="'+(y+13)+'" font-size="10" fill="#1F2937">'+rpMan(r[1])+' · '+r[2]+'%</text>'});
 return rpSvg(W,rows.length*rh+4,s)}
function rpDaily(W,H,days,n){const pl=34,pr=4,pt=8,pb=14,iw=W-pl-pr,ih=H-pt-pb,vals=[];for(let d=1;d<=n;d++)vals.push(days[d]||0);const mx=rpNice(Math.max(1,...vals)),bw=iw/n,avg=vals.reduce((a,b)=>a+b,0)/n;let s='',mxd=vals.indexOf(Math.max(...vals));
 for(let i=0;i<=2;i++){const y=pt+ih-ih*i/2;s+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+y+'" y2="'+y+'" stroke="#E5E7EB"/><text x="'+(pl-4)+'" y="'+(y+3)+'" text-anchor="end">'+rpMan(mx*i/2)+'</text>'}
 vals.forEach((v,i)=>{if(v>0){const h=Math.max(1,ih*v/mx);s+='<rect x="'+(pl+bw*i+1)+'" y="'+(pt+ih-h)+'" width="'+Math.max(2,bw-2)+'" height="'+h+'" fill="'+(i===mxd?RP.or:'#9DB0F5')+'" rx="1.5"/>'}if((i+1)%5===0||i===0)s+='<text x="'+(pl+bw*i+bw/2)+'" y="'+(H-2)+'" text-anchor="middle">'+(i+1)+'</text>'});
 const ya=pt+ih-ih*avg/mx;s+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+ya+'" y2="'+ya+'" stroke="'+RP.up+'" stroke-dasharray="3 3"/><text x="'+(pl+3)+'" y="'+(ya-2)+'" text-anchor="start" fill="'+RP.up+'">일평균 '+rpMan(avg)+'</text>';
 return rpSvg(W,H,s)}
const rpTbl=(heads,rows,al,tot)=>'<table class="rt"><thead><tr>'+heads.map((h,i)=>'<th style="text-align:'+al[i]+'">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((c,i)=>'<td style="text-align:'+al[i]+'">'+c+'</td>').join('')+'</tr>').join('')+'</tbody>'+(tot?'<tfoot><tr>'+tot.map((c,i)=>'<td style="text-align:'+al[i]+'">'+c+'</td>').join('')+'</tr></tfoot>':'')+'</table>';
const rpHead=(en,title,chip)=>'<div class="rh"><div><small>'+en+'</small><h1>'+title+'</h1></div><div class="rr">'+(chip?'<span class="chip" style="background:'+chip.c+'">'+chip.t+'</span>':'')+'<small>작성 '+TD().replace(/-/g,'.')+' · 앱 데이터 기준 자동 생성</small></div></div>';
const rpKpi=(l,v,s)=>'<div class="rk"><small>'+l+'</small><b>'+v+'</b><em>'+s+'</em></div>';
const rpBox=(t,h,cls)=>'<div class="rs '+(cls||'')+'"><h3>'+t+'</h3>'+h+'</div>';
/* ===== v10.33 월간 리포트(전문 보고서 형식) =====
   총지출 = 가계부 '사용금액'(고정비 + 카드 사용 + 별도 관리)과 같은 값. 분야별 합계도 이 합과 맞춤. */
const RPC={fx:'#2F55B8',cd:'#5B9BE6',vx:'#C9821E'};
function rpFxK(it){const g=it.gs&&D[it.gs],n=it.nm||'';
 if(it.ls||/대출|적금|상환/.test(n))return'대출·적금';
 if((g&&g.cat==='보험')||(!g&&INS_RX.test(n)))return'보험';
 if(g||/통신|인터넷|SK|KT|LG|U\+|휴대폰|핸드폰|넷플릭스|유튜브|티빙|웨이브|디즈니|구독|멤버십|렌탈|정수기/.test(n))return'통신·구독';
 return'기타 고정비'}
function rpData(ym){const fix=[],cards=[],cat={},add=(k,a)=>{if(a)cat[k]=(cat[k]||0)+a};let fx=0,cu=0,cp=0,vx=0,fp=0;
 fxList(ym).forEach(({it,v})=>{if(it.g==='card'){const u=useOf(it,v,ym),p=payOf(it,v,ym),ids=cTx(it,ym,false);let ts=0;ids.forEach(i=>{const x=D[i];ts+=x.amt||0;add(x.cat||'미분류',x.amt||0)});add('카드 (내역 없이 입력)',Math.max(0,u-ts));cards.push({it,v,u,p,bill:billOf(it,ym),day:cDay(it,ym,v.d).d,n:ids.length});cu+=u;cp+=p}
  else{const a=useOf(it,v,ym),k=rpFxK(it);fix.push({it,v,a,k});fx+=a;fp+=payOf(it,v,ym);add(k,a)}});
 const VL=vxList(ym);VL.forEach(x=>{vx+=x.a;add('관리비·현금 등',x.a)});
 let inc=0,nIn=0;const shop={},nU={n:0,a:0};
 by('t').forEach(i=>{const x=D[i];if(!x.date||!x.date.startsWith(ym))return;if(x.type==='in'){inc+=x.amt||0;nIn++;return}
  const s=shN(x);shop[s]=shop[s]||{a:0,n:0,c:x.cat};shop[s].a+=x.amt||0;shop[s].n++;if(!x.cat||x.cat==='미분류'){nU.n++;nU.a+=x.amt||0}});
 const use=fx+cu+vx;return{ym,fix,cards,cat,fx,cu,cp,vx,fp,var:cu+vx,use,pay:fp+cp+vx,inc,nIn,shop,nU,has:use>0||inc>0||Object.keys(shop).length>0}}
const rpD=(a,b)=>{const d=rpPc(a,b);if(d==null)return'<span class="mz">–</span>';if(Math.abs(d)<.05)return'<span class="mz">0.0%</span>';return'<span class="'+(d>0?'mu':'md')+'">'+(d>0?'▲':'▼')+Math.abs(d).toFixed(1)+'%</span>'};
const rpS=n=>(n>=0?'+':'−')+won(Math.abs(n));
const rpSec=(no,t,h,sub)=>'<div class="ms"><h3><i>'+no+'</i>'+t+(sub?'<small>'+sub+'</small>':'')+'</h3>'+h+'</div>';
const rpBar=(p,c)=>'<span class="mb"><i style="width:'+Math.max(0,Math.min(100,p)).toFixed(1)+'%;background:'+(c||RPC.fx)+'"></i></span>';
// 최근 6개월 누적 막대(고정비/카드/별도) + 3개월 평균 점선. 막대마다 위에 합계, 마우스를 올리면 구성 금액
function rpTrend(L,W){const H=190,pl=46,pr=8,pt=18,pb=22,iw=W-pl-pr,ih=H-pt-pb,mx=rpNice(Math.max(1,...L.map(x=>x.use))),n=L.length,gw=iw/n,bw=Math.min(46,gw*.5);let s='';
 for(let i=0;i<=4;i++){const y=pt+ih-ih*i/4;s+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+y+'" y2="'+y+'" stroke="'+(i?'#EEF0F3':'#C9CED6')+'"/><text x="'+(pl-6)+'" y="'+(y+3)+'" text-anchor="end">'+rpMan(mx*i/4)+'</text>'}
 L.forEach((x,i)=>{const cx=pl+gw*i+gw/2,last=i===n-1;let y=pt+ih;const seg=[['fx','고정비'],['cu','카드'],['vx','별도']];
  s+='<g><title>'+mmOf(x.ym)+'월 총지출 '+won(x.use)+'\n고정비 '+won(x.fx)+'\n카드 '+won(x.cu)+'\n별도 '+won(x.vx)+'</title>';
  seg.forEach(([k],j)=>{const v=x[k];if(v<=0)return;const h=ih*v/mx,hh=Math.max(1,h-(y<pt+ih?2:0));y-=h;s+='<rect x="'+(cx-bw/2)+'" y="'+y+'" width="'+bw+'" height="'+hh+'" fill="'+RPC[k==='cu'?'cd':k]+'"'+(last?'':' opacity=".55"')+'/>'});
  s+='<rect x="'+(cx-gw/2)+'" y="'+pt+'" width="'+gw+'" height="'+ih+'" fill="transparent"/></g>';
  if(x.use>0)s+='<text x="'+cx+'" y="'+(y-5)+'" text-anchor="middle" fill="#111827"'+(last?' font-weight="700"':'')+'>'+rpMan(x.use)+'</text>';
  s+='<text x="'+cx+'" y="'+(H-6)+'" text-anchor="middle"'+(last?' fill="#111827" font-weight="700"':'')+'>'+mmOf(x.ym)+'월</text>'});
 const pv=L.slice(-4,-1).filter(x=>x.use>0);if(pv.length){const av=pv.reduce((a,x)=>a+x.use,0)/pv.length,ya=pt+ih-ih*av/mx;s+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+ya+'" y2="'+ya+'" stroke="#6B7280" stroke-dasharray="4 3"/>'}
 return rpSvg(W,H,s)}
const rpTb=(heads,rows,al,tot,cls)=>'<table class="mt'+(cls?' '+cls:'')+'"><thead><tr>'+heads.map((h,i)=>'<th class="'+al[i]+'">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((c,i)=>'<td class="'+al[i]+'">'+c+'</td>').join('')+'</tr>').join('')+'</tbody>'+(tot?'<tfoot><tr>'+tot.map((c,i)=>'<td class="'+al[i]+'">'+c+'</td>').join('')+'</tr></tfoot>':'')+'</table>';
function rpMonth(ym){const Y=+ym.slice(0,4),M=+ym.slice(5),m=rpData(ym),six=[];for(let k=5;k>=0;k--)six.push(k?rpData(ymAdd(ym,-k)):m);
 const pv=six[4],P3=six.slice(2,5).filter(x=>x.use>0),av=k=>P3.length?P3.reduce((a,x)=>a+x[k],0)/P3.length:0,a3=av('use');
 const today=TD(),live=today.slice(0,7)===ym,nD=dim(Y,M-1);
 const head='<header class="mh"><div><small>MONTHLY HOUSEHOLD FINANCE REPORT</small><h1>'+Y+'년 '+M+'월 가계 리포트</h1></div><div class="mhr"><span>대상 기간 '+Y+'.'+P(M)+'.01 – '+P(M)+'.'+nD+(live?' <b>· '+(+today.slice(8))+'일까지 집계</b>':'')+'</span><span>작성 '+today.replace(/-/g,'.')+' · 우리집 관리</span></div></header>';
 if(!m.has)return head+'<div class="mempty">이 달에는 아직 기록된 지출·수입이 없습니다.</div>';
 const fr=m.use?m.fx/m.use*100:0,pfr=pv.use?pv.fx/pv.use*100:null,hasIn=m.inc>0,bal=m.inc-m.use;
 /* 01 핵심 지표 */
 const kp=(l,v,s,c)=>'<div class="mk'+(c?' '+c:'')+'"><small>'+l+'</small><b>'+v+'</b><em>'+s+'</em></div>';
 const K='<div class="mkr">'+kp('총지출 (사용 기준'+(live?' · '+(+today.slice(8))+'일까지':'')+')',won(m.use),'전월 '+rpD(m.use,pv.use)+' · 3개월 평균 '+rpD(m.use,a3),'kp1')
  +kp('고정비',won(m.fx),'총지출의 '+fr.toFixed(1)+'%'+(pfr!=null?' · 전월 '+pfr.toFixed(1)+'%':''))
  +kp('변동지출 (카드·별도)',won(m.var),'전월 '+rpD(m.var,pv.var)+' · 3개월 평균 '+rpD(m.var,av('var')))
  +(hasIn?kp('월 수지',rpS(bal),'수입 '+won(m.inc)+' · 저축률 '+(bal/m.inc*100).toFixed(1)+'%',bal<0?'kng':'kps'):kp('통장 출금 (결제 기준)',won(m.pay),'카드는 '+mmOf(prevYm(ym))+'월 사용분 · 수입 기록 없음'))+'</div>';
 /* 분석 문장 */
 const catR=Object.entries(m.cat).sort((a,b)=>b[1]-a[1]),C3={};P3.forEach(x=>Object.entries(x.cat).forEach(([k,v])=>C3[k]=(C3[k]||0)+v/P3.length));
 const T=[];
 T.push('총지출은 <b>'+won(m.use)+'</b>으로 전월('+won(pv.use)+') 대비 '+(pv.use?rpPcT(m.use,pv.use):'비교 불가')+(P3.length?', 직전 '+P3.length+'개월 평균('+won(a3)+') 대비 '+rpPcT(m.use,a3):'')+'입니다.'+(live?' 진행 중인 달이므로 이후 결제분은 아직 반영되지 않았습니다.':''));
 T.push('고정비는 '+won(m.fx)+'로 총지출의 <b>'+fr.toFixed(1)+'%</b>를 차지합니다'+(pfr!=null?' (전월 '+pfr.toFixed(1)+'%)':'')+'. 변동지출은 '+won(m.var)+'입니다.');
 if(P3.length){const dv=Object.keys({...m.cat,...C3}).map(k=>[k,(m.cat[k]||0)-(C3[k]||0)]).filter(x=>Math.abs(x[1])>=1e4).sort((a,b)=>b[1]-a[1]);const up=dv[0],dn=dv[dv.length-1];let t='';
  if(up&&up[1]>0)t+='평균 대비 가장 크게 늘어난 분야는 <b>'+rpE(up[0])+'</b>(+'+won(up[1])+')';if(dn&&dn[1]<0)t+=(t?', ':'')+'가장 크게 줄어든 분야는 '+rpE(dn[0])+'('+'−'+won(-dn[1])+')';if(t)T.push(t+'입니다.')}
 {const mv=Object.keys({...m.cat,...pv.cat}).map(k=>[k,(m.cat[k]||0)-(pv.cat[k]||0)]).filter(x=>Math.abs(x[1])>=1e4).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,3);if(pv.use&&mv.length)T.push('전월 대비 분야별 변화: '+mv.map(([k,d])=>rpE(k)+' '+(d>0?'+':'−')+won(Math.abs(d))).join(', ')+'.')}
 const shR=Object.entries(m.shop).sort((a,b)=>b[1].a-a[1].a),shT=shR.reduce((a,x)=>a+x[1].a,0);
 if(shR.length>=3){const t3=shR.slice(0,3).reduce((a,x)=>a+x[1].a,0);T.push('세부내역 기준 상위 3개 사용처('+shR.slice(0,3).map(x=>rpE(x[0])).join(', ')+')가 지출의 '+Math.round(t3/shT*100)+'%를 차지합니다.')}
 if(hasIn)T.push('기록된 수입 '+won(m.inc)+' 대비 수지는 <b>'+rpS(bal)+'</b>'+(bal<0?'로 지출이 수입을 넘었습니다.':'이며 저축률은 '+(bal/m.inc*100).toFixed(1)+'%입니다.'));
 if(m.cards.length)T.push(mmOf(ymAdd(ym,1))+'월 카드 결제 예정액은 이번 달 카드 사용분 기준 <b>'+won(m.cu)+'</b>입니다.');
 if(m.nU.n)T.push('<span class="mz">미분류 내역 '+m.nU.n+'건('+won(m.nU.a)+')이 있습니다. 분류하면 분야별 분석이 더 정확해집니다.</span>');
 const S1=rpSec('01','핵심 요약',K+'<ul class="mi">'+T.map(x=>'<li>'+x+'</li>').join('')+'</ul>');
 /* 02 추이 */
 const W=Math.round(Math.min(718,Math.max(300,(innerWidth||800)-48)));
 const lg='<div class="mlg">'+[['fx','고정비'],['cd','카드'],['vx','별도 관리 (관리비·현금 등)']].map(([k,t])=>'<span><i style="background:'+RPC[k]+'"></i>'+t+'</span>').join('')+(P3.length?'<span><i class="avl"></i>직전 '+P3.length+'개월 평균 '+rpMan(a3)+'</span>':'')+'</div>';
 const S2=rpSec('02','지출 추이',lg+rpTrend(six,W)+rpTb(['','고정비','카드','별도','총지출'],six.filter(x=>x.use>0).map(x=>[mmOf(x.ym)+'월',rpMan(x.fx),rpMan(x.cu),rpMan(x.vx),'<b>'+rpMan(x.use)+'</b>']),['l','r','r','r','r'],null,'sm'),'최근 6개월 · 사용 기준');
 /* 03 분야별 */
 const top=catR.slice(0,9),rest=catR.slice(9),rows=top.map(([k,v])=>[k,v]);if(rest.length)rows.push(['그 외 '+rest.length+'개 분야',rest.reduce((a,x)=>a+x[1],0),1]);
 const S3=rpSec('03','분야별 지출',rpTb(['분야','이번 달','비중','전월','3개월 평균','평균 대비'],rows.map(([k,v,o])=>{const p=o?null:(pv.cat[k]||0),q=o?null:(C3[k]||0);return['<i class="dot" style="background:'+(o?'#9CA3AF':catC(k))+'"></i>'+rpE(k),'<b>'+won(v)+'</b>',rpBar(v/m.use*100,o?'#9CA3AF':RPC.fx)+'<span class="pc">'+(v/m.use*100).toFixed(1)+'%</span>',o?'':p?won(p):'–',o?'':q?won(q):'–',o?'':P3.length?rpD(v,q):'–']}),['l','r','cb','r hm','r hm','r'],['합계','<b>'+won(m.use)+'</b>','100%',won(pv.use),P3.length?won(a3):'–',P3.length?rpD(m.use,a3):'–']),'총지출 = 가계부 사용금액');
 /* 03-2 분야별 월별 변화(최근 6개월) — 사용자 요청: 주거·통신, 식비 등 분야별 소비 변화 */
 const sx=six.filter(x=>x.use>0),CT={};sx.forEach(x=>Object.entries(x.cat).forEach(([k,v])=>CT[k]=(CT[k]||0)+v));
 const tk=Object.entries(CT).sort((a,b)=>b[1]-a[1]).slice(0,10).map(x=>x[0]);
 const spk=vs=>{const w=64,h=18,mx=Math.max(1,...vs),st=w/Math.max(1,vs.length-1),pts=vs.map((v,i)=>(i*st).toFixed(1)+','+(h-2-(h-4)*v/mx).toFixed(1));return'<svg class="spk" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'"><polyline points="'+pts.join(' ')+'" fill="none" stroke="#2F55B8" stroke-width="1.5"/><circle cx="'+pts[pts.length-1].split(',')[0]+'" cy="'+pts[pts.length-1].split(',')[1]+'" r="2.2" fill="#1E3A8A"/></svg>'};
 const nM=sx.length,hmI=i=>i<nM-3?'r hm':'r';
 const S3b=sx.length>=2&&tk.length?rpSec('03','분야별 월별 변화',rpTb(['분야'].concat(sx.map(x=>mmOf(x.ym)+'월'),['추이','전월 대비']),tk.map(k=>{const vs=sx.map(x=>x.cat[k]||0),a=vs[nM-1],b=vs[nM-2],d=a-b;return['<i class="dot" style="background:'+catC(k)+'"></i>'+rpE(k)].concat(vs.map((v,i)=>i===nM-1?'<b>'+(v?rpMan(v):'–')+'</b>':v?rpMan(v):'–'),[spk(vs),(Math.abs(d)<1?'<span class="mz">변동 없음</span>':'<span class="'+(d>0?'mu':'md')+'">'+(d>0?'+':'−')+rpMan(Math.abs(d))+'</span>'+(b?' <span class="mz">('+(d>0?'+':'−')+Math.abs(d/b*100).toFixed(0)+'%)</span>':''))])}),['l'].concat(sx.map((x,i)=>hmI(i)),['c hm','r']),null,'sm'),'최근 '+nM+'개월 · 상위 '+tk.length+'개 분야'):'';
 /* 04 고정비 */
 const FK=['보험','대출·적금','통신·구독','기타 고정비'],pfx=Object.fromEntries(pv.fix.map(x=>[x.it.id,x.a]));
 const kRow=FK.map(k=>{const L=m.fix.filter(x=>x.k===k),a=L.reduce((s,x)=>s+x.a,0),b=pv.fix.filter(x=>x.k===k).reduce((s,x)=>s+x.a,0);return a||b?[k,L.length+'건','<b>'+won(a)+'</b>',m.fx?(a/m.fx*100).toFixed(1)+'%':'–',b?rpD(a,b):'–']:null}).filter(Boolean);
 const chg=[];m.fix.forEach(x=>{const b=pfx[x.it.id];if(b==null)chg.push(rpE(x.it.nm)+' 신규 +'+won(x.a));else if(b!==x.a)chg.push(rpE(x.it.nm)+' '+won(b)+' → '+won(x.a))});pv.fix.forEach(x=>{if(!m.fix.some(y=>y.it.id===x.it.id))chg.push(rpE(x.it.nm)+' 종료 −'+won(x.a))});
 const fL=m.fix.slice().sort((a,b)=>b.a-a.a),fTop=fL.slice(0,10);
 const S4=m.fix.length?rpSec('04','고정비 분석','<div class="mg2"><div>'+rpTb(['구분','건수','금액','비중','전월 대비'],kRow,['l','r','r','r','r'],['합계',m.fix.length+'건','<b>'+won(m.fx)+'</b>','100%',pv.fx?rpD(m.fx,pv.fx):'–'])
  +'<div class="mnote"><b>전월 대비 변동</b>'+(chg.length?'<ul>'+chg.slice(0,6).map(x=>'<li>'+x+'</li>').join('')+(chg.length>6?'<li>외 '+(chg.length-6)+'건</li>':'')+'</ul>':'<p>신규·종료·금액 변경 없음</p>')+'</div></div><div>'
  +rpTb(['항목 (금액 순)','납부일','금액','비중'],fTop.map(x=>[rpE(x.it.nm)+'<small class="mk2">'+x.k+'</small>',x.v.d>=31?'말일':x.v.d+'일',won(x.a),rpBar(x.a/m.fx*100)+'<span class="pc">'+(x.a/m.fx*100).toFixed(1)+'%</span>']),['l','r','r','cb'],fL.length>10?['외 '+(fL.length-10)+'건','',won(fL.slice(10).reduce((s,x)=>s+x.a,0)),'']:null)+'</div></div>','카드로 자동납부되는 고정비 포함'):'';
 /* 05 카드 */
 const S5=m.cards.length?rpSec('05','카드별 사용 · 청구',rpTb(['카드','결제일','이번 달 결제','청구 근거','이번 달 사용','사용 건수'],m.cards.map(c=>[rpE(c.it.nm),c.day+'일','<b>'+won(c.p)+'</b>',c.bill?c.bill.src==='결제예정 문자'?'카드사 문자':'직접 입력':'<span class="mz">앱 계산</span>',won(c.u),c.n?c.n+'건':'–']),['l','r hm','r','l','r','r hm'],['합계','','<b>'+won(m.cp)+'</b>','',won(m.cu),m.cards.reduce((s,c)=>s+c.n,0)+'건']),'결제 = '+mmOf(prevYm(ym))+'월 사용분 · 사용분은 '+mmOf(ymAdd(ym,1))+'월에 결제'):'';
 /* 06 사용처 */
 const S6=shR.length?rpSec(m.cards.length?'06':'05','상위 사용처',rpTb(['#','사용처','분류','건수','금액','비중'],shR.slice(0,8).map(([k,v],i)=>[i+1,rpE(k.length>16?k.slice(0,16)+'…':k),'<span class="mz">'+rpE(v.c||'미분류')+'</span>',v.n+'건',won(v.a),(v.a/shT*100).toFixed(1)+'%']),['r','l','l hm','r','r','r'],null),'세부내역 기준 · 총 '+shR.length+'곳 '+won(shT)):'';
 /* 수입·수지 (수입 기록이 있을 때만) */
 const anyIn=six.some(x=>x.inc>0);
 const S7=anyIn?rpSec('','수입 · 수지',rpTb(['','수입','총지출','수지','저축률'],six.filter(x=>x.use>0||x.inc>0).map(x=>[mmOf(x.ym)+'월',x.inc?won(x.inc):'–',won(x.use),x.inc?'<span class="'+(x.inc-x.use<0?'mu':'md')+'">'+rpS(x.inc-x.use)+'</span>':'–',x.inc?((x.inc-x.use)/x.inc*100).toFixed(1)+'%':'–']),['l','r','r','r','r'],null,'sm'),'세부내역의 수입 기록 기준'):'';
 let n=0;const secs=[S1,S2,S3,S3b,S4,S5,S6,S7].filter(Boolean).map(h=>h.replace(/<i>(\d\d)?<\/i>/,()=>'<i>'+P(++n)+'</i>'));
 return head+secs.join('')+'<footer class="mf">총지출(사용 기준) = 고정비 + 카드 사용액 + 별도 관리 항목으로, 가계부 \'사용금액\'과 같습니다. 통장 출금(결제 기준)은 카드의 경우 전월 사용분입니다. 상위 사용처는 세부내역(카드 문자·직접 입력) 기준입니다. 앱에 기록된 데이터로 자동 작성된 참고 자료입니다.</footer>'}
function rpYear(Y){const cur=TD().slice(0,7),ms=[];for(let k=1;k<=12;k++){const ym=Y+'-'+P(k);ms.push(ym>cur?{ym,fut:true,has:false,pay:0,use:0,inc:0,out:0,cat:{},G:{card:{u:0,p:0},ins:{u:0,p:0},'':{u:0,p:0},vx:{u:0,p:0}}}:rptM(ym))}
 const A=ms.filter(x=>x.has);if(!A.length)return rpHead('HOME FINANCE · ANNUAL REPORT',Y+'년 연간 가계 보고서',null)+'<div class="rs" style="margin-top:40px;text-align:center;color:#6B7280;padding:60px 0">이 해에는 아직 기록된 데이터가 없어요.</div>';
 const S=k=>A.reduce((s,x)=>s+x[k],0),pay=S('pay'),use=S('use'),inc=S('inc'),out=S('out'),n=A.length,avg=use/n;
 const hi=A.reduce((a,b)=>b.use>a.use?b:a),lo=A.reduce((a,b)=>b.use<a.use?b:a);
 const cat={};A.forEach(x=>Object.entries(x.cat).forEach(([k,v])=>cat[k]=(cat[k]||0)+v));const catR=Object.entries(cat).sort((a,b)=>b[1]-a[1]);
 const gs=k=>A.reduce((s,x)=>s+x.G[k].u,0),GU={card:gs('card'),ins:gs('ins'),'':gs(''),vx:gs('vx')};
 let trend=null;if(n>=6){const a=A.slice(0,3).reduce((s,x)=>s+x.use,0)/3,b=A.slice(-3).reduce((s,x)=>s+x.use,0)/3;trend={a,b,d:rpPc(b,a)}}
 let rate={t:'데이터 축적 중',c:'#6B7280'};if(trend&&trend.d!=null){const r=trend.d/100;rate=r>.15?{t:'증가 추세',c:RP.up}:r>.05?{t:'소폭 증가',c:'#E8590C'}:r<-.05?{t:'감소 추세',c:RP.dn}:{t:'보합',c:RP.bl}}
 const B=[];
 B.push('<b>'+Y+'년 '+n+'개월 집계</b>: 결제금액 합계 <b>'+won(pay)+'</b>, 사용금액 합계 <b>'+won(use)+'</b>, 월평균 사용금액 '+won(avg)+'이에요.');
 B.push('사용금액 최고월은 <b>'+mmOf(hi.ym)+'월 '+won(hi.use)+'</b>(월평균 대비 '+rpPcT(hi.use,avg)+'), 최저월은 '+mmOf(lo.ym)+'월 '+won(lo.use)+'이에요.');
 B.push(trend?'전반 3개월 평균 사용 '+won(trend.a)+' → 최근 3개월 평균 '+won(trend.b)+'('+rpPcT(trend.b,trend.a)+')로 <b style="color:'+rate.c+'">'+rate.t+'</b>예요.':'집계월이 6개월 미만이라 추세 판단은 보류해요.');
 B.push('사용금액 구성은 카드 '+Math.round(GU.card/use*100)+'%, 고정비 '+Math.round(GU.ins/use*100)+'%, 별도 '+Math.round(GU.vx/use*100)+'%예요.'+(catR.length?' 세부내역 지출 1위는 <b>'+rpE(catR[0][0])+' '+won(catR[0][1])+'</b>('+Math.round(catR[0][1]/out*100)+'%)예요.':''));
 const lm=A[A.length-1];B.push(''+(Math.abs(pay-use)<1?'결제금액과 사용금액의 합계가 같아요.':'결제금액과 사용금액의 차이('+(pay-use<0?'-':'+')+won(Math.abs(pay-use))+')는 카드 결제 시차 때문이에요.')+' 마지막 집계월('+mmOf(lm.ym)+'월)의 카드 사용분 '+won(lm.G.card.u)+'은 다음 달 결제로 이월돼요.'+(inc>0?' 기록된 수입 합계는 '+won(inc)+'이에요.':''));
 const rows=ms.map((x,i)=>{if(!x.has)return[(i+1)+'월','-','-','-','-','-'];const pv=i>0&&ms[i-1].has?ms[i-1]:null;return[(i+1)+'월',won(x.pay),won(x.use),pv?rpPcH(x.use,pv.use):'-',x.inc?won(x.inc):'-',x.out?won(x.out):'-']});
 const chart=rpGroup(718,132,ms.map((x,i)=>(i+1)+'월'),ms.map(x=>x.pay),ms.map(x=>x.use));
 const cr=catR.slice(0,6).map(([k,v])=>[k,v,Math.round(v/out*100)]);
 const Q=[1,2,3,4].map(q=>{const L=A.filter(x=>Math.ceil(mmOf(x.ym)/3)===q);return[q+'분기',L.length?L.length+'개월':'-',L.length?won(L.reduce((s,x)=>s+x.pay,0)):'-',L.length?won(L.reduce((s,x)=>s+x.use,0)):'-']});
 const stack=[['card','카드','#2F4FD8'],['ins','고정비','#14204F'],['vx','별도','#EE8A00']];
 const bar='<div class="stk">'+stack.map(([k,nm,c])=>GU[k]>0?'<i style="width:'+(GU[k]/use*100)+'%;background:'+c+'"></i>':'').join('')+'</div><div class="lg2">'+stack.map(([k,nm,c])=>'<span><i style="background:'+c+'"></i>'+nm+' '+won(GU[k])+'</span>').join('')+'</div>';
 return rpHead('HOME FINANCE · ANNUAL REPORT',Y+'년 연간 가계 보고서',{t:'연간 판단 · '+rate.t,c:rate.c})
 +'<div class="rkr">'+rpKpi('연간 결제금액 합계',won(pay),n+'개월 집계')+rpKpi('연간 사용금액 합계',won(use),'월평균 '+won(avg))+rpKpi('사용 최고월',mmOf(hi.ym)+'월 · '+won(hi.use),'월평균 대비 '+rpPcH(hi.use,avg))+rpKpi('기록 수입 합계 (세부내역)',inc?won(inc):'-',inc?'수입 대비 사용 '+Math.round(use/inc*100)+'%':'수입 내역 없음')+'</div>'
 +rpBox('Executive Summary · 핵심 요약','<ul>'+B.map(x=>'<li>'+x+'</li>').join('')+'</ul>','sum')
 +rpBox('월별 결제 · 사용 추이','<div class="lg"><i style="background:'+RP.bl+'"></i>결제금액 <i style="background:'+RP.or+'"></i>사용금액</div>'+chart)
 +rpBox('월별 상세',rpTbl(['월','결제금액','사용금액','사용 전월비','기록 수입','세부내역 지출'],rows,['left','right','right','right','right','right'],['합계',won(pay),won(use),'-',inc?won(inc):'-',out?won(out):'-']),'tb')
 +'<div class="rg2">'+rpBox('분류별 지출 Top 6 (세부내역 · 연간)',cr.length?rpHbars(cr,340,RP.bl):'<div class="no">세부내역 지출이 없어요.</div>')+rpBox('사용금액 구성 · 분기별',bar+rpTbl(['분기','집계','결제금액','사용금액'],Q,['left','right','right','right']))+'</div>'
 +'<div class="rf"><b>산식 안내</b> 결제금액 = 해당 월에 통장에서 빠져나가는 돈(카드는 전월 사용분), 사용금액 = 해당 월에 실제로 쓴 돈. 아직 지나지 않은 달과 기록이 없는 달은 집계에서 제외해요. 세부내역 항목은 카드 사용일 기준이며 가계부 합계와 별도로 집계돼요. 앱에 입력된 데이터만으로 자동 작성된 참고 자료예요.</div>'}
let rpMode='m',rpYm='';
function rpDraw(){const w=$('#rptw');if(!w)return;const M=rpMode==='m';$('#rpt-t').textContent=M?(+rpYm.slice(0,4))+'년 '+(+rpYm.slice(5))+'월':rpYm.slice(0,4)+'년';$('#rpt-m').classList.toggle('on',M);$('#rpt-y').classList.toggle('on',!M);
 let h;try{h=M?rpMonth(rpYm):rpYear(+rpYm.slice(0,4))}catch(e){h='<div class="rs" style="margin-top:40px">보고서를 만들지 못했어요: '+rpE(e.message)+'</div>'}const pg=$('#rpt-pg');pg.classList.toggle('mo',M);pg.innerHTML=h}
function rpZoom(){const z=Math.min(1,(innerWidth-16)/794);$('#rptw').style.setProperty('--z',z)}
let rpRz=0;const rpResize=()=>{rpZoom();clearTimeout(rpRz);rpRz=setTimeout(()=>{if(rpMode==='m'&&$('#rptw').classList.contains('on'))rpDraw()},200)};
function rpOpen(mode){rpMode=mode;rpYm=ymd(lmo).slice(0,7);let w=$('#rptw');if(!w){w=document.createElement('div');w.id='rptw';w.innerHTML='<div class="rpt-bar"><button id="rpt-m">월간</button><button id="rpt-y">연간</button><button id="rpt-p">‹</button><b id="rpt-t"></b><button id="rpt-n">›</button><button id="rpt-pr">🖨 인쇄 · PDF 저장</button><button id="rpt-x">닫기</button></div><div class="rpt-pg" id="rpt-pg"></div>';document.body.appendChild(w);
  $('#rpt-m').onclick=()=>{rpMode='m';rpDraw()};$('#rpt-y').onclick=()=>{rpMode='y';rpDraw()};
  $('#rpt-p').onclick=()=>{rpYm=rpMode==='m'?ymAdd(rpYm,-1):(+rpYm.slice(0,4)-1)+rpYm.slice(4);rpDraw()};$('#rpt-n').onclick=()=>{rpYm=rpMode==='m'?ymAdd(rpYm,1):(+rpYm.slice(0,4)+1)+rpYm.slice(4);rpDraw()};
  $('#rpt-pr').onclick=()=>window.print();$('#rpt-x').onclick=()=>{w.classList.remove('on');document.body.style.overflow=''};addEventListener('resize',rpResize)}
 w.classList.add('on');document.body.style.overflow='hidden';rpZoom();rpDraw();w.scrollTop=0}
$('#rpm').onclick=()=>rpOpen('m');
$('#rpy').onclick=()=>rpOpen('y');
