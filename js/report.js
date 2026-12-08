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
 fxList(ym).forEach(({it,v})=>{const g=it.g==='card'||it.g==='ins'?it.g:'';G[g].p+=payOf(it,v,ym);G[g].u+=useOf(it,v,ym);G[g].n++});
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
function rpMonth(ym){const m=rptM(ym),pv=rptM(prevYm(ym)),nx=rptM(ymAdd(ym,1)),Y=+ym.slice(0,4),M=+ym.slice(5);
 if(!m.has)return rpHead('HOME FINANCE · MONTHLY REPORT',Y+'년 '+M+'월 가계 보고서',null)+'<div class="rs" style="margin-top:40px;text-align:center;color:#6B7280;padding:60px 0">이 달에는 아직 기록된 데이터가 없어요.</div>';
 const pr=[1,2,3].map(k=>rptM(ymAdd(ym,-k))).filter(x=>x.use>0),avg=pr.length?pr.reduce((s,x)=>s+x.use,0)/pr.length:0;
 let rate={t:'데이터 축적 중',c:'#6B7280'};if(avg&&m.use>0){const r=m.use/avg-1;rate=r>.25?{t:'경계',c:RP.up}:r>.1?{t:'주의',c:'#E8590C'}:r<-.05?{t:'양호',c:RP.dn}:{t:'안정',c:RP.bl}}
 const catR=Object.entries(m.cat).sort((a,b)=>b[1]-a[1]),shopR=Object.entries(m.shop).sort((a,b)=>b[1]-a[1]);
 const B=[];
 B.push('<b>'+M+'월 결제금액 '+won(m.pay)+'</b>(전월 대비 '+rpPcT(m.pay,pv.pay)+'), <b>사용금액 '+won(m.use)+'</b>(전월 대비 '+rpPcT(m.use,pv.use)+')'+(avg?'. 직전 '+pr.length+'개월 평균 사용금액 '+won(avg)+' 대비 '+rpPcT(m.use,avg)+'로 <b style="color:'+rate.c+'">'+rate.t+'</b> 수준입니다.':'입니다.'));
 if(m.use>0){const f=k=>Math.round(m.G[k].u/m.use*100),fx=m.G.ins.u+m.G[''].u;B.push('사용금액 구성은 카드 '+f('card')+'%, 확정 고정비 '+f('ins')+'%, 기타 고정 '+f('')+'%, 별도(관리비·현금) '+f('vx')+'%예요. 고정성 지출(확정·기타)은 '+won(fx)+'으로 '+Math.round(fx/m.use*100)+'%를 차지해요.')}
 if(catR.length){const [k,v]=catR[0];let t='세부내역 지출 '+won(m.out)+' 중 1위는 <b>'+rpE(k)+' '+won(v)+'</b>('+Math.round(v/m.out*100)+'%)예요.';const up=catR.map(([c,a])=>[c,a-(pv.cat[c]||0)]).sort((a,b)=>b[1]-a[1])[0];if(pv.out>0&&up&&up[1]>0)t+=' 전월 대비 가장 크게 늘어난 분류는 '+rpE(up[0])+'(+'+won(up[1])+')이에요.';B.push(t)}
 if(m.inc>0)B.push('기록된 수입 '+won(m.inc)+' 대비 사용금액 비율은 '+Math.round(m.use/m.inc*100)+'%, 수입−사용 잔액은 '+(m.inc-m.use<0?'-':'')+won(Math.abs(m.inc-m.use))+'이에요.');
 B.push('<b>'+mmOf(ymAdd(ym,1))+'월 결제 예정액은 '+won(nx.pay)+'</b>이에요.'+(nx.G.card.p>0?' 이 중 카드 결제분이 '+won(nx.G.card.p)+'(이번 달 카드 사용분 이월)이에요.':''));
 const tn=(n,s)=>s?Math.round(n/s*100)+'%':'-';
 const rows=[['card','카드'],['ins','확정 고정비'],['','기타 고정'],['vx','별도(관리비·현금)']].map(([k,nm])=>[nm,m.G[k].n+'건',won(m.G[k].p),won(m.G[k].u),tn(m.G[k].u,m.use)]);
 const six=[];for(let k=5;k>=0;k--)six.push(rptM(ymAdd(ym,-k)));
 const chart=rpGroup(340,205,six.map(x=>mmOf(x.ym)+'월'),six.map(x=>x.pay),six.map(x=>x.use));
 const cr=catR.slice(0,6).map(([k,v])=>[k,v,Math.round(v/m.out*100)]);
 const dl=rpHbars(cr,340,RP.bl);
 const nD=new Date(Y,M,0).getDate(),mxd=Object.entries(m.day).sort((a,b)=>b[1]-a[1])[0];
 return rpHead('HOME FINANCE · MONTHLY REPORT',Y+'년 '+M+'월 가계 보고서',{t:'지출 판단 · '+rate.t,c:rate.c})
 +'<div class="rkr">'+rpKpi('결제금액 · 통장 출금',won(m.pay),'전월 대비 '+rpPcH(m.pay,pv.pay))+rpKpi('사용금액 · 실제 지출',won(m.use),'전월 대비 '+rpPcH(m.use,pv.use))+rpKpi('기록 수입 (세부내역)',m.inc?won(m.inc):'-',m.inc?'수입 대비 사용 '+Math.round(m.use/m.inc*100)+'%':'수입 내역 없음')+rpKpi(mmOf(ymAdd(ym,1))+'월 결제 예정',won(nx.pay),'카드 이월 '+won(nx.G.card.p))+'</div>'
 +rpBox('Executive Summary · 핵심 요약','<ul>'+B.map(x=>'<li>'+x+'</li>').join('')+'</ul>','sum')
 +'<div class="rg2">'+rpBox('최근 6개월 결제 · 사용 추이','<div class="lg"><i style="background:'+RP.bl+'"></i>결제금액 <i style="background:'+RP.or+'"></i>사용금액</div>'+chart)+rpBox('분류별 지출 Top 6 (세부내역 · 사용 기준)',cr.length?dl:'<div class="no">세부내역 지출이 없어요.</div>')+'</div>'
 +'<div class="rg2">'+rpBox('지출 구성표',rpTbl(['구분','건수','결제금액','사용금액','비중'],rows,['left','right','right','right','right'],['합계',m.G.card.n+m.G.ins.n+m.G[''].n+m.G.vx.n+'건',won(m.pay),won(m.use),'100%']))
 +rpBox('사용처 Top 5 (세부내역)',shopR.length?rpTbl(['사용처','금액','비중'],shopR.slice(0,5).map(([k,v])=>[rpE(k.length>12?k.slice(0,12)+'…':k),won(v),Math.round(v/m.out*100)+'%'],),['left','right','right']):'<div class="no">세부내역 지출이 없어요.</div>')+'</div>'
 +rpBox('일별 사용 추이 (세부내역 기준)'+(mxd?' · 최다 '+mxd[0]+'일 '+won(mxd[1]):''),m.out>0?rpDaily(718,150,m.day,nD):'<div class="no">세부내역 지출이 없어요.</div>')
 +'<div class="rf"><b>산식 안내</b> 결제금액 = 해당 월에 통장에서 실제로 빠져나가는 돈(카드는 전월 사용분). 사용금액 = 해당 월에 실제로 쓴 돈. 세부내역 항목은 카드를 사용한 날짜 기준이며, 가계부 합계(고정·카드·별도)와 별도로 집계돼요. 본 보고서는 앱에 입력된 데이터만으로 자동 작성된 참고 자료예요.</div>'}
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
 B.push('사용금액 구성은 카드 '+Math.round(GU.card/use*100)+'%, 확정 고정비 '+Math.round(GU.ins/use*100)+'%, 기타 고정 '+Math.round(GU['']/use*100)+'%, 별도 '+Math.round(GU.vx/use*100)+'%예요.'+(catR.length?' 세부내역 지출 1위는 <b>'+rpE(catR[0][0])+' '+won(catR[0][1])+'</b>('+Math.round(catR[0][1]/out*100)+'%)예요.':''));
 const lm=A[A.length-1];B.push(''+(Math.abs(pay-use)<1?'결제금액과 사용금액의 합계가 같아요.':'결제금액과 사용금액의 차이('+(pay-use<0?'-':'+')+won(Math.abs(pay-use))+')는 카드 결제 시차 때문이에요.')+' 마지막 집계월('+mmOf(lm.ym)+'월)의 카드 사용분 '+won(lm.G.card.u)+'은 다음 달 결제로 이월돼요.'+(inc>0?' 기록된 수입 합계는 '+won(inc)+'이에요.':''));
 const rows=ms.map((x,i)=>{if(!x.has)return[(i+1)+'월','-','-','-','-','-'];const pv=i>0&&ms[i-1].has?ms[i-1]:null;return[(i+1)+'월',won(x.pay),won(x.use),pv?rpPcH(x.use,pv.use):'-',x.inc?won(x.inc):'-',x.out?won(x.out):'-']});
 const chart=rpGroup(718,132,ms.map((x,i)=>(i+1)+'월'),ms.map(x=>x.pay),ms.map(x=>x.use));
 const cr=catR.slice(0,6).map(([k,v])=>[k,v,Math.round(v/out*100)]);
 const Q=[1,2,3,4].map(q=>{const L=A.filter(x=>Math.ceil(mmOf(x.ym)/3)===q);return[q+'분기',L.length?L.length+'개월':'-',L.length?won(L.reduce((s,x)=>s+x.pay,0)):'-',L.length?won(L.reduce((s,x)=>s+x.use,0)):'-']});
 const stack=[['card','카드','#2F4FD8'],['ins','확정 고정비','#14204F'],['','기타 고정','#7C93F0'],['vx','별도','#EE8A00']];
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
 let h;try{h=M?rpMonth(rpYm):rpYear(+rpYm.slice(0,4))}catch(e){h='<div class="rs" style="margin-top:40px">보고서를 만들지 못했어요: '+rpE(e.message)+'</div>'}$('#rpt-pg').innerHTML=h}
function rpZoom(){const z=Math.min(1,(innerWidth-16)/794);$('#rptw').style.setProperty('--z',z)}
function rpOpen(mode){rpMode=mode;rpYm=ymd(lmo).slice(0,7);let w=$('#rptw');if(!w){w=document.createElement('div');w.id='rptw';w.innerHTML='<div class="rpt-bar"><button id="rpt-m">월간</button><button id="rpt-y">연간</button><button id="rpt-p">‹</button><b id="rpt-t"></b><button id="rpt-n">›</button><button id="rpt-pr">🖨 인쇄 · PDF 저장</button><button id="rpt-x">닫기</button></div><div class="rpt-pg" id="rpt-pg"></div>';document.body.appendChild(w);
  $('#rpt-m').onclick=()=>{rpMode='m';rpDraw()};$('#rpt-y').onclick=()=>{rpMode='y';rpDraw()};
  $('#rpt-p').onclick=()=>{rpYm=rpMode==='m'?ymAdd(rpYm,-1):(+rpYm.slice(0,4)-1)+rpYm.slice(4);rpDraw()};$('#rpt-n').onclick=()=>{rpYm=rpMode==='m'?ymAdd(rpYm,1):(+rpYm.slice(0,4)+1)+rpYm.slice(4);rpDraw()};
  $('#rpt-pr').onclick=()=>window.print();$('#rpt-x').onclick=()=>{w.classList.remove('on');document.body.style.overflow=''};addEventListener('resize',rpZoom)}
 w.classList.add('on');document.body.style.overflow='hidden';rpZoom();rpDraw();w.scrollTop=0}
$('#rpm').onclick=()=>rpOpen('m');
$('#rpy').onclick=()=>rpOpen('y');
