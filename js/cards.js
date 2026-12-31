/* 카드사별 결제일 · 결제예정금액 문자 · 미매입 이월 (v10.12~) */
// 1일~말일 사용분이 다음 달에 청구되는 결제일 (2026-12 카드고릴라·알면좋은 등 정리 기준, 카드사 사정에 따라 바뀔 수 있어 설정에서 고칠 수 있음)
const CARDCO0=[{k:'hdp',nm:'현대백화점카드',re:/현대백화점(?=\s*카드)/,d:15},{k:'hd',nm:'현대카드',re:/현대/,d:12},{k:'sh',nm:'신한카드',re:/신한/,d:14},{k:'kb',nm:'KB국민카드',re:/KB|국민/,d:14},{k:'ss',nm:'삼성카드',re:/삼성/,d:13},{k:'nh',nm:'NH농협카드',re:/농협|NH/,d:14},{k:'hn',nm:'하나카드',re:/하나/,d:13},{k:'wr',nm:'우리카드',re:/우리/,d:14},{k:'lt',nm:'롯데카드',re:/롯데/,d:14},{k:'bc',nm:'BC카드',re:/BC|비씨/,d:14},{k:'ct',nm:'씨티카드',re:/씨티|시티/,d:14},{k:'ib',nm:'IBK기업카드',re:/IBK|기업(?=\s*(카드|체크|BC))/,d:14},{k:'kk',nm:'카카오뱅크',re:/카카오뱅크/,d:14},{k:'tb',nm:'토스뱅크',re:/토스뱅크/,d:14},{k:'kbk',nm:'케이뱅크',re:/케이뱅크/,d:14},{k:'sc',nm:'SC제일카드',re:/SC\s*제일/,d:14},{k:'bnk',nm:'BNK카드',re:/BNK|(경남|부산)(?=\s*(카드|체크))/,d:14},{k:'im',nm:'iM카드',re:/iM(?=\s*(카드|뱅크|체크))|DGB|대구(?=\s*(카드|체크))/,d:14},{k:'sh2',nm:'수협카드',re:/수협(?=\s*(카드|체크|은행))/,d:14},{k:'kj',nm:'광주카드',re:/광주(?=\s*(카드|체크))/,d:14},{k:'jb',nm:'전북카드',re:/전북(?=\s*(카드|체크))/,d:14},{k:'jj',nm:'제주카드',re:/제주(?=\s*(카드|체크))/,d:14},{k:'po',nm:'우체국카드',re:/우체국(?=\s*(카드|체크))/,d:14},{k:'mg',nm:'MG새마을금고',re:/MG(?=\s*(카드|체크|새마을))|새마을(?=\s*금고\s*(카드|체크))/,d:14},{k:'cu',nm:'신협카드',re:/신협(?=\s*(카드|체크))/,d:14}];// 11.1 다른 카드사도(결제일은 설정에서 고침)
/* 11.88 설정에서 더한 카드사(새 카드사 또는 있는 카드사의 다른 이름). 더한 이름을 먼저 봄('카드'·'체크'가 붙어 있을 때만) */
cfgVar('CARDCO',()=>{const X=NMX.card,re=x=>reE(x.w)+'(?=\\s*(?:체크\\s*)?(?:카드|뱅크)|\\s*체크)',al=k=>X.filter(x=>x.k===k).map(re);
 const N=X.filter(x=>x.nm&&!CARDCO0.some(c=>c.k===x.k));if(!X.length)return CARDCO0;
 return[...N.map(x=>({k:x.k,nm:x.nm,re:new RegExp(al(x.k).join('|')),d:+x.d||14})),...CARDCO0.map(c=>{const a=al(c.k);return a.length?{...c,re:new RegExp([...a,c.re.source].join('|'))}:c})]});
const MYCO=['hd','sh','kb','ss','nh','hdp'],isMy=c=>MYCO.includes(c.k)||!CARDCO0.some(x=>x.k===c.k);
// 글에서 카드사 찾기: 'OO카드'를 먼저, 없으면 은행 이름(출금 계좌)이 아닌 것 중 가장 앞에 나온 것
const coKey=s=>{s=String(s||'');for(const tail of ['\\s*카드','(?!\\s*은행)']){let best='',bi=1e9;CARDCO.forEach(c=>{const m=s.match(new RegExp('(?:'+c.re.source+')'+tail));if(m&&m.index<bi){bi=m.index;best=c.k}});if(best)return best}return ''};
const coNm=k=>(CARDCO.find(c=>c.k===k)||{}).nm||'';
const coDef=k=>(CARDCO.find(c=>c.k===k)||{}).d||14;
const itCo=it=>it.co||coKey(it.nm);
// 카드 이름이 없는 문자는 KB(예전부터), 11.70 '[예시카드]'처럼 모르는 카드 이름이 적혀 있으면 '모름'
const smsCo=t=>/삼성/.test(t||'')?'ss':/\[[^\]\n]{1,14}카드\s*\]/.test(unInv(t))?'':'kb';
const txCo=t=>t.cn||coKey(t.raw)||(t.src==='sms'?smsCo(t.raw):t.src==='kakao'?'ss':'');
const bmOf=t=>t.bm||t.date.slice(0,7);
const cActS=(c,m)=>m>=c.st&&(!c.en||m<=c.en);
/* 11.76 종료월(en) = 마지막으로 쓴 달 → 그 달에 쓴 돈은 다음 달에 한 번 더 빠짐. cPayS = 그 달에 결제가 있는 카드인지 */
const cPayS=(c,m)=>cActS(c,m)||!!(c.en&&c.en>=c.st&&m===ymAdd(c.en,1)),cByM=m=>(a,b)=>cActS(D[b],m)-cActS(D[a],m)||(a<b?-1:1);
// 끝난 다음 달에 나갈 돈이 남아 있는지(없으면 가계부에 줄을 안 보임)
const cTail=(it,m)=>{const pm=prevYm(m);return m===ymAdd(it.en,1)&&!!(billOf(it,m)||(it.u||{})[pm]||cSum(it,pm,true)||pcSum(it.id,pm))};
// m월 사용분을 담을 카드 항목들(그 달 또는 다음 달에 있는 카드 항목, id 순 → 첫 항목이 '카드사 모름' 내역을 받음)
const cardsIn=m=>by('f').filter(i=>D[i].g==='card'&&(cActS(D[i],m)||cActS(D[i],ymAdd(m,1)))).sort();
function txItem(t,L){const k=txCo(t),h=k&&L.find(i=>itCo(D[i])===k);return h||L[0]||''}
// 카드 항목 it에 잡히는 m월 사용 내역. pay=true면 청구 기준(미매입으로 넘긴 bm 반영), false면 실제로 쓴 날 기준
function cTx(it,m,pay){const L=cardsIn(m);if(!L.includes(it.id))return[];return by('t').filter(i=>{const x=D[i];return x.type==='out'&&x.card&&x.date&&(pay?bmOf(x):x.date.slice(0,7))===m&&txItem(x,L)===it.id})}
const cSum=(it,m,pay)=>cTx(it,m,pay).reduce((s,i)=>s+(D[i].amt||0),0);
// 이 카드로 자동납부되는 고정비(m월분) 합계
// 10.92: 이번 달 카드 결제 알림으로 확인된 고정비·별도 항목(학원비를 신용카드로 낸 달 등, cf[m].c)도 그 카드 청구에 포함
const pcSum=(cid,m)=>fxList(m).reduce((s,{it,v})=>pcAt(it,m)===cid?s+cfAmt(it,v,m):s,0)+vxList(m).reduce((s,x)=>{const c=cfV(x.id,m);return s+(c&&c.c===cid?(c.a!=null?c.a:x.a):0)},0);
// 실제 청구액: 직접 입력(p) > 통장 출금(wd, 11.22 — 실제로 빠져나간 돈) > 결제예정 문자(bl). 모두 '카드 자동납부 고정비 포함 총액'
// 13.0 이용 기간은 1일~말일이라 결제월이 되기 전에 온 결제예정 문자(중간 안내·결제 알림을 잘못 읽은 것)는 확정 금액이 아님 → 결제월에 새 문자·출금이 올 때까지 사용액으로 계산(사용자 2026-12-31). 받은 날(at)이 없는 옛 기록은 그대로 믿음
const blEarly=(ym,b)=>!!(b&&b.at&&b.at<ym+'-01'),blOf=(it,ym)=>{const b=(it.bl||{})[ym];return blEarly(ym,b)?null:b};
const billOf=(it,ym)=>{const p=(it.p||{})[ym];if(p!=null)return{a:p,src:'직접 입력'};const w=(it.wd||{})[ym],b=blOf(it,ym);if(w)return{a:w.a,src:'통장 출금',at:w.at,wd:1,...(b?{ba:b.a}:{})};return b?{a:b.a,src:'결제예정 문자',at:b.at,ok:b.ok,...(b.P?{P:b.P}:{})}:null};
const expOf=(it,ym)=>{const pm=prevYm(ym);return((it.u||{})[pm]||0)+cSum(it,pm,true)+pcSum(it.id,pm)};
// 카드 출금일: 통장 출금(wd)이나 결제예정 문자에 적힌 출금일(bl.d)이 있으면 그 날, 없으면 결제일(주말·공휴일이면 다음 영업일 — bday, js/schedule.js)
function cDay(c,ym,d){const w=(c.wd||{})[ym];if(w&&w.d&&(c.p||{})[ym]==null){const[y,m]=ym.split('-').map(Number);return{d:Math.min(w.d,dim(y,m-1)),wd:true}}const b=blOf(c,ym);if(b&&b.d&&(c.p||{})[ym]==null){const[y,m]=ym.split('-').map(Number);return{d:Math.min(b.d,dim(y,m-1)),wd:true}}return bday(ym,d)}

/* 결제예정금액 문자 */
const BILL_RE=/카드\s*대금|명세서|결제\s*금액|결제\s*예정|청구\s*(?:예정\s*)?금액|결제\s*하실\s*금액|결제\s*금액\s*안내|출금\s*예정|납부\s*하실\s*금액/;
const bnumOf=()=>(D['zCfg']||{}).bnum||{};
function parseBill(t){const s=String(t||'').replace(/\r/g,'');if(!BILL_RE.test(s)||/승인|취소/.test(s.replace(/결제\s*예정/g,'')))return null;
 // 11.1 '결제 12:30'처럼 시각이 있는 건 결제 알림(체크카드 등) — 명세서·대금·예정·청구 말이 있을 때만 결제예정으로
 if(/\d{1,2}:\d{2}/.test(s)&&!/명세서|카드\s*대금|결제\s*예정|청구|출금\s*예정|납부\s*하실/.test(s))return null;
 if(adHard(s)||adSoft(s))return null;
 const i=s.search(BILL_RE),am=s.slice(i).match(/([\d,]{2,})\s*원/)||s.match(/([\d,]{2,})\s*원/);if(!am)return null;const amt=Math.round(+am[1].replace(/,/g,''));if(!(amt>=0))return null;
 let co=coKey(s);if(!co){const dg=digits(s),bn=bnumOf();for(const k in bn){const w=String(bn[k]||'').trim(),n=digits(w);if(n.length>=7?dg.includes(n):w&&s.includes(w)){co=k;break}}}
 const now=new Date(),cy=now.getFullYear(),cm=now.getMonth()+1;let mo=0;
 const m1=s.match(/(\d{1,2})\s*월\s*(?:\d{1,2}\s*일\s*)?(?:결제|청구|출금|납부|카드\s*대금)/);if(m1)mo=+m1[1];
 if(!mo){const ds=[...s.matchAll(/(\d{1,2})\s*월\s*(\d{1,2})\s*일|(?:^|[^\d\/.])(\d{1,2})[\/.](\d{1,2})(?![\d\/.])/g)].map(x=>[+(x[1]||x[3]),+(x[2]||x[4])]).filter(([a,b])=>a>=1&&a<=12&&b>=1&&b<=31);
  if(ds.length){const sc=([a,b])=>{let y=cy;if(a<cm-6)y++;else if(a>cm+6)y--;return y*400+a*32+b};mo=ds.sort((p,q)=>sc(q)-sc(p))[0][0]}}
 let y=cy;if(mo){if(mo<cm-6)y++;else if(mo>cm+6)y--}else{mo=now.getDate()<=20?cm:cm+1;if(mo>12){mo=1;y++}}
 const w=s.match(/(\d{1,2})[\/.](\d{1,2})\s*출금/)||s.match(/출금\s*일?\s*[:：]?\s*(\d{1,2})\s*월\s*(\d{1,2})\s*일/)||s.match(/(\d{1,2})\s*월\s*(\d{1,2})\s*일\s*출금/),wd=w&&+w[1]===mo&&+w[2]>=1&&+w[2]<=31?+w[2]:0;
 const who=billKey(s);
 return{amt,co,ym:y+'-'+P(mo),...(wd?{wd}:{}),who}}
// 11.26 같은 카드사 결제예정 문자라도 글이 다르면(나·배우자 각자 카드, 받는 사람 이름이 다름) 따로 저장해 합침, 글이 똑같으면(가족카드처럼 두 폰에 같은 문자) 한 번만
// (사용자 2026-12-20: 삼성카드 알림서비스 300원+300원=600원). 키 = 받는 사람('홍*동#' — 붙여넣기처럼 제목이 빠져도 같은 사람이면 한 건), 이름이 없으면 글 지문('#…')
function billKey(s){const w=billWho(s);if(w)return w+'#';const t=unInv(s).replace(/\[?Web발신\]?/gi,'').replace(/\s+/g,'');let h=5381;for(let i=0;i<t.length;i++)h=((h*33)^t.charCodeAt(i))>>>0;return '#'+h.toString(36)}
const billLb=(k,i)=>k.split('#')[0]||'문자'+(i+1);
function billWho(s){const m=String(s).match(/([가-힣]{1,2}[*＊]+[가-힣]{0,2}|[가-힣]{2,4})\s*님/);return m&&!/고객|회원|카드/.test(m[1])?m[1].replace(/＊/g,'*'):''}
// 결제예정 문자를 그 카드 항목의 그 달 청구액으로 저장 (쓰기 1번)
function applyBill(r){const L=by('f').filter(i=>D[i].g==='card'&&cPayS(D[i],r.ym)).sort(cByM(r.ym)),id=r.co?L.find(i=>itCo(D[i])===r.co):(L.length===1?L[0]:'');
 if(!id)return{why:r.co?coNm(r.co)+' 카드 항목이 없어요 (설정 → 카드 결제일에서 등록)':'어느 카드사 문자인지 모르겠어요'};
 // 11.26 문자별(P, 키=billKey)로 저장하고 합계를 청구액으로 — 같은 글이 다시 오면 덮어씀(두 번 더하지 않음). 예전 저장(P 없음)은 덮어씀
 const c=D[id],b=blEarly(r.ym,(c.bl||{})[r.ym])&&TD()>=r.ym+'-01'?null:(c.bl||{})[r.ym]/* 결제월 전에 온 금액엔 더하지 않고 새로 */,P0=b&&b.P&&r.who?b.P:{},Pn=r.who?{...P0,[r.who]:r.amt}:null,a=Pn?Object.values(Pn).reduce((x,y)=>x+y,0):r.amt;
 if(!(b&&b.a===a&&(b.d||0)===(r.wd||0)&&(!Pn||JSON.stringify(b.P||{})===JSON.stringify(Pn))))persist(id,clAuto({...c,bl:{...(c.bl||{}),[r.ym]:{a,at:TD(),...(r.wd?{d:r.wd}:{}),...(Pn?{P:Pn}:{})}}},id,r.ym));
 const it={id,...D[id]},df=a-expOf(it,r.ym);return{id,nm:c.nm,df,a,early:TD()<r.ym+'-01',n:Pn?Object.keys(Pn).length:1}}
// v11.3 결제예정금액과 앱 계산 차이가 1,000원 이하면 맞는 걸로 봄 (카드 문자 알림 이용료 월 300원 안팎·몇백 원 할인 — 명세서에만 찍힘, 사용자 2026-12-18)
/* 11.67 12월 결제(11월 사용분)는 앞달 내역이 앱에 없어 비교하지 않음 — 넣은 결제금액 그대로 */
const billCmp=ym=>!isTest(prevYm(ym));
const billNear=df=>!!df&&Math.abs(df)<=BILLTOL,billOff=df=>Math.abs(df||0)>BILLTOL,dfTxt=df=>(df>0?'+':'-')+won(Math.abs(df));
const billMsg=(o,r)=>o.why?'결제예정 문자: '+o.why:o.early?'💳 '+o.nm+' '+mmOf(r.ym)+'월 결제예정 '+won(r.amt)+' 문자를 받았어요. '+mmOf(prevYm(r.ym))+'월이 아직 안 끝나서 결제금액은 지금까지 쓴 금액으로 보여요.':'💳 '+o.nm+' '+mmOf(r.ym)+'월 결제예정 '+won(r.amt)+(o.n>1?' 반영 (문자 '+o.n+'건 합계 '+won(o.a)+')':' 반영')+(!billCmp(r.ym)?'':billOff(o.df)?' · 앱 계산과 '+won(Math.abs(o.df))+' 차이 (가계부에서 확인)':o.df?' · 앱 계산과 거의 같아요 ('+dfTxt(o.df)+', 알림 이용료 등)':' · 앱 계산과 같아요');

/* 미매입 이월: 청구액과 앱 계산이 다르면 말일 무렵 내역을 다음 달 청구로 넘기거나(앱 > 청구) 지난달 말일 내역을 이번 청구로 가져옴(청구 > 앱) */
function subsetHit(L,tg){const n=Math.min(L.length,14);let best=null;for(let m=1;m<(1<<n);m++){let s=0,c=0;for(let i=0;i<n;i++)if(m>>i&1){s+=D[L[i]].amt||0;c++}if(s===tg&&(!best||c<best.c))best={m,c}}return best?L.slice(0,n).filter((_,i)=>best.m>>i&1):[]}
function lateTx(it,m){const[y,mo]=m.split('-').map(Number),lim=dim(y,mo-1)-4;return cTx(it,m,true).filter(i=>D[i].date.slice(0,7)===m&&+D[i].date.slice(8)>=lim).sort((a,b)=>D[a].date<D[b].date?1:-1)}
function cbFill(e,ym){const W=$('#cbw');if(!W)return;W.innerHTML='';if(!e||!edId||e.g!=='card'){W.classList.add('hide');return}W.classList.remove('hide');
 const it={id:edId,...e},pm=prevYm(ym),b=billOf(it,ym),ex=expOf(it,ym),u=(it.u||{})[pm]||0,cs=cSum(it,pm,true),ps=pcSum(edId,pm);
 W.appendChild(mk('div','nth',mmOf(ym)+'월 결제 확인 ('+mmOf(pm)+'월 사용분)'));
 const bx=mk('div','sbox cbx'),row=(a,b2,cl)=>{const r=mk('div','cbr'+(cl?' '+cl:''));r.append(mk('span','',a),mk('b','',b2));bx.appendChild(r)};
 const cmp=billCmp(ym);if(cmp)row('앱 계산',won(ex));
 if(cmp)bx.appendChild(mk('small','',[cs?'문자·직접 입력 내역 '+won(cs):'',u?'직접 입력 사용액 '+won(u):'',ps?'카드 자동납부 고정비 '+won(ps):''].filter(Boolean).join(' + ')||'잡힌 사용 내역 없음'));
 row(b&&b.wd?'통장 출금 ✓':'실제 청구액',b?won(b.a):'아직 없음');if(b)bx.appendChild(mk('small','',b.src+(b.at?' · '+b.at.slice(5).replace('-','/')+' 받음':'')+(b.wd&&((it.wd||{})[ym].L||[]).length>1?' · '+it.wd[ym].L.length+'번 나눠 빠짐':'')+(b.ba!=null?' · 결제예정 문자 '+won(b.ba)+(b.ba===b.a?' (같아요)':''):'')));if(b&&b.P&&Object.keys(b.P).length>1)bx.appendChild(mk('small','','문자 합계: '+Object.entries(b.P).map(([k,v],i)=>billLb(k,i)+' '+won(v)).join(' + ')));
 {const e0=(it.bl||{})[ym];if(!b&&blEarly(ym,e0))bx.appendChild(mk('small','',e0.at.slice(5).replace('-','/')+'에 온 문자의 '+won(e0.a)+'은 '+mmOf(pm)+'월이 끝나기 전 금액이라 확정으로 안 봐요. 지금은 쓴 금액으로 계산해요.'))}
 const df=b&&cmp?b.a-ex:0;if(!cmp)bx.appendChild(mk('small','',mmOf(pm)+'월 사용 내역은 앱에 없어서 비교하지 않고, 넣은 결제금액을 그대로 써요.'));if(b&&cmp)row('차이',!df?'같아요 👍':billNear(df)?'✓ 거의 같음 ('+dfTxt(df)+')':dfTxt(df),billOff(df)?'warn':'');if(billNear(df))bx.appendChild(mk('small','','카드 문자 알림 이용료(월 300원 안팎)·몇백 원 할인처럼 명세서에만 찍히는 차이라 맞는 걸로 봐요.'));W.appendChild(bx);
 if(!b){W.appendChild(mk('div','tag sinf','매달 초에 오는 카드사 "결제예정금액" 문자나 통장에서 카드값이 빠질 때 오는 출금 알림이 자동 수신되거나, 가계부 → 거래 추가 → 문자 붙여넣기에 넣으면 여기서 비교해요.'));}
 const moved=cTx(it,pm,true).filter(i=>D[i].date.slice(0,7)!==pm),out=by('t').filter(i=>{const x=D[i];return x.card&&x.bm===ym&&x.date&&x.date.startsWith(pm)&&txItem(x,cardsIn(pm))===edId});
 const list=(ttl,L,btn,fn,pre)=>{if(!L.length)return;W.appendChild(mk('div','tag',ttl));const B=mk('div','sbox cbl'),ck={};
  L.forEach(i=>{const x=D[i],lb=mk('label','cbt'),c=document.createElement('input');c.type='checkbox';c.checked=!!(pre&&pre.includes(i));ck[i]=c;lb.append(c,mk('span','',x.date.slice(5).replace('-','/')+' '+(x.shop||catX(x))),mk('b','',won(x.amt)));B.appendChild(lb)});
  const bt=mk('button','',btn);bt.onclick=()=>{const S=L.filter(i=>ck[i].checked);if(!S.length){toast('옮길 내역을 체크해 주세요.');return}S.forEach(i=>fn(i));cbFill(D[edId],ym)};const sb=mk('div','sbt');sb.appendChild(bt);B.appendChild(sb);W.appendChild(B)};
 const setBm=(i,v)=>{const o={...D[i]};if(v&&v!==o.date.slice(0,7))o.bm=v;else delete o.bm;persist(i,o)};
 if(b&&billOff(df)&&df<0){const L=lateTx(it,pm);W.appendChild(mk('div','tag sinf','앱 계산보다 '+won(-df)+' 적게 청구됐어요. '+mmOf(pm)+'월 말일 무렵 사용분이 아직 매입되지 않아 다음 달로 넘어갔거나, 청구할인일 수 있어요(청구할인이면 아래 차이 맞추기에서 "청구할인").'+(L.length?'':' 말일 무렵(마지막 5일) 이 카드 내역이 없어요.')));
  list('넘어간 내역을 체크하면 '+mmOf(ymAdd(ym,1))+'월 결제로 옮겨요'+(subsetHit(L,-df).length?' (금액이 딱 맞는 내역을 미리 체크했어요)':''),L,'체크한 내역 다음 달 결제로 넘기기',i=>setBm(i,ym),subsetHit(L,-df))}
 if(b&&billOff(df)&&df>0){const L=lateTx(it,prevYm(pm)).filter(i=>!D[i].bm);W.appendChild(mk('div','tag sinf','앱 계산보다 '+won(df)+' 더 청구됐어요. 지난달 말일 사용분이 이번에 같이 청구됐거나, 연회비·해외 결제·할부 이자일 수 있어요.'));
  list(mmOf(prevYm(pm))+'월 말일 무렵 내역 중 이번 결제에 들어간 것을 체크하세요'+(subsetHit(L,df).length?' (금액이 딱 맞는 내역을 미리 체크했어요)':''),L,'체크한 내역 이번 결제로 가져오기',i=>setBm(i,pm),subsetHit(L,df))}
 if(moved.length)list('다른 달에서 이번 결제로 옮겨 온 내역',moved,'체크한 내역 원래 달로 되돌리기',i=>setBm(i,''));
 if(out.length)list('다음 달 결제로 넘긴 내역',out,'체크한 내역 되돌리기',i=>setBm(i,''));
 if(b&&billOff(df)){const cl=clOf(e,ym),aj=cl&&cl.k==='b'?(cl.a!=null?cl.a:df):0;W.appendChild(mk('div','nth','차이 맞추기'+(cl?' · '+(cl.k==='t'?'내역 합계로':(aj?"사용에 '"+clWhy(aj,cl)+"' "+(aj<0?'−':'+')+won(Math.abs(aj)):'보정 없이')+(cl.auto?' (지난달과 같아 자동)':'')):' · 아직 안 함')));
  if(cl&&cl.k==='b'&&cl.a!=null&&cl.a!==df)W.appendChild(mk('div','tag sinf','보정하고 남은 차이 '+dfTxt(df-cl.a)));
  W.appendChild(clPick(edId,ym,b,df,()=>cbFill(D[edId],ym)));
  if(!b.wd){const sb=mk('div','sbt'),pt=mk('button',cl&&cl.k==='t'?'pri':'','명세서 대신 내역 합계 '+won(ex)+'로 결제');pt.classList.add('wide');pt.onclick=()=>{setCl(edId,ym,'t');cbFill(D[edId],ym)};sb.append(pt);W.appendChild(sb)}
  if(cl){const sb=mk('div','sbt'),un=mk('button','wide','마감 취소');un.onclick=()=>{const c=D[edId],o={...(c.cl||{})};delete o[ym];persist(edId,{...c,cl:o});cbFill(D[edId],ym)};sb.appendChild(un);W.appendChild(sb)}
  if(b.wd){const s2=mk('div','sbt'),rm=mk('button','wide','통장 출금 기록 지우기');rm.onclick=()=>{const c=D[edId],o={...(c.wd||{})};delete o[ym];persist(edId,{...c,wd:o});cbFill(D[edId],ym)};s2.appendChild(rm);W.appendChild(s2)}
  if(b.src==='결제예정 문자'){const s2=mk('div','sbt'),rm=mk('button','wide','문자 청구액 지우기');rm.onclick=()=>{const c=D[edId],bl={...(c.bl||{})};delete bl[ym];persist(edId,{...c,bl});cbFill(D[edId],ym)};s2.appendChild(rm);W.appendChild(s2)}}}
// v11.4 카드 결제 마감: 결제월 19일(카드 대금이 다 빠진 뒤)부터, 명세서와 내역 합계가 1,000원 넘게 다르면 얼마로 마감할지 고름 (사용자 2026-12-18)
// f.cl[결제월]={k:'b'(명세서)|'t'(내역 합계), df:명세서-내역, at} — 사용 내역은 안 고침. 'b'면 차이는 청구할인(df<0)·연회비/이자 등(df>0)
// 11.22 cl에 이유(w:'dc' 청구할인 | 'etc' 다른 이유)와 직접 넣은 보정 금액(a, 사용에 더할 ±금액)이 붙을 수 있음
const clOf=(it,ym)=>(it.cl||{})[ym],clWhy=(df,o)=>o&&o.w==='dc'?'카드할인':o&&o.w==='etc'?(df>0?'연회비·이자 등':'카드 보정'):df<0?'카드할인':df<=BILLTOL?'알림서비스':'연회비·이자 등';
const clNm=(it,m,j)=>clWhy(j,clOf(it,ymAdd(m,1)));
// 명세서로 마감한 달: 사용월(결제월 전달)에 '카드할인'(−)·'연회비·이자 등'(+) 줄 → 사용 합계 = 결제금액 (화면 계산만, 저장 안 함. 사용자 2026-12-18)
// 11.9 명세서가 1,000원 이하로 더 많으면(카드 문자 알림서비스 300원 등, 사용 내역엔 없음) 마감 질문 없이 사용월에 '알림서비스' 줄을 자동으로(사용자 2026-12-18)
function clAdj(it,m){if(!billCmp(ymAdd(m,1)))return 0;const py=ymAdd(m,1),b=billOf(it,py);if(!b)return 0;const df=b.a-expOf(it,py),o=clOf(it,py);if(o&&o.k==='b'&&o.a!=null)return o.a;if(df>0&&billNear(df))return df;if(!o||o.k!=='b')return 0;return billOff(df)?df:0}
function setCl(id,ym,k,x){const c=D[id],b=billOf({id,...c},ym);if(!b)return;const df=b.a-expOf({id,...c},ym),o=clOf(c,ym),n={k,df,at:TD(),...(x||{})};if(o&&o.k===n.k&&o.w===n.w&&o.a===n.a)return;persist(id,{...c,cl:{...(c.cl||{}),[ym]:n}})}
// 11.22 지난달 같은 카드에 '청구할인'으로 마감한 금액과 이번 차이가 거의 같으면(±1,000원) 알아서 청구할인으로 마감 (새 청구액을 저장할 때 같이, 쓰기 추가 없음)
function clAuto(c,id,ym){if(!billCmp(ym)||clOf(c,ym))return c;const b=billOf({id,...c},ym);if(!b||b.src==='직접 입력')return c;const df=b.a-expOf({id,...c},ym);if(!billOff(df)||df>0)return c;
 const o=clOf(c,prevYm(ym));if(!o||o.k!=='b'||o.w==='etc')return c;const pa=o.a!=null?o.a:o.df;if(!(pa<0)||Math.abs(pa-df)>BILLTOL)return c;return{...c,cl:{...(c.cl||{}),[ym]:{k:'b',w:'dc',df,at:TD(),auto:1}}}}
// 마감할 카드: 통장 출금(wd)이 있으면 바로, 결제예정 문자만 있으면 결제월 19일부터(now=false면 문자도)
function clRows(ym,wdOnly){const L=[];if(!billCmp(ym))return L;by('f').forEach(i=>{const c=D[i];if(c.g!=='card'||!cPayS(c,ym)||clOf(c,ym))return;const b=billOf({id:i,...c},ym);if(!b||b.src==='직접 입력'||b.ok||(wdOnly&&!b.wd))return;const df=b.a-expOf({id:i,...c},ym);if(billOff(df))L.push({i,c,b,df})});return L}
// 마감 고르기: 청구할인(차액 전부 '카드할인') / 다른 이유(보정 금액 직접, 사용에 더할 ±금액) — 알림·입력창 같이 씀
function clPick(i,ym,b,df,done){const W=mk('div','clp'),pk=mk('div','pk'),o=clOf(D[i],ym);
 const bb=mk('button',!o||o.w!=='etc'&&o.k!=='t'?'rec':''),be=mk('button',o&&o.w==='etc'?'rec':'');
 bb.append(df<0?'청구할인':'연회비·이자 등',mk('small','',"사용에 '"+(df<0?'카드할인':'연회비·이자 등')+"' "+(df<0?'−':'+')+won(Math.abs(df))));be.append('다른 이유',mk('small','','보정 금액 직접 입력'));
 const ir=mk('div','sinp clin hide'),inp=document.createElement('input');inp.type='text';inp.inputMode='numeric';inp.placeholder='예: -12000 (할인은 −)';inp.value=o&&o.a!=null?String(o.a):String(df);const sv=mk('button','','저장');ir.append(inp,sv);
 const note=mk('div','tag sinf','사용 합계에 더할 금액이에요. 결제금액은 '+(b.wd?'통장에서 빠진':'명세서')+' '+won(b.a)+' 그대로이고, 보정하고 남는 차이는 그대로 보여요. 0이면 보정 없이 마감.');note.classList.add('hide');
 bb.onclick=()=>{setCl(i,ym,'b',{w:df<0?'dc':'etc'});toast(D[i].nm+' '+(df<0?'청구할인':'연회비·이자 등')+'으로 마감했어요.');done()};
 be.onclick=()=>{ir.classList.toggle('hide');note.classList.toggle('hide');if(!ir.classList.contains('hide'))inp.focus()};
 sv.onclick=()=>{const v=String(inp.value).replace(/[,\s원]/g,'').replace(/[−–]/g,'-');if(!/^[+-]?\d+$/.test(v)){toast('숫자로 넣어 주세요 (할인은 -12000처럼).');return}const a=+v;setCl(i,ym,'b',{w:'etc',a});toast(D[i].nm+' '+(a?'보정 '+(a<0?'−':'+')+won(Math.abs(a))+'으로':'보정 없이')+' 마감했어요.');done()};
 pk.append(bb,be);W.append(pk,ir,note);return W}
function rBillAl(){if(!loaded||(view!=='led'&&view!=='sch'))return;const td=TD(),cur=td.slice(0,7),M=[[prevYm(cur),0],[cur,+td.slice(8)<CLDAY]];
 M.forEach(([ym,wdOnly])=>{const L=clRows(ym,wdOnly);if(!L.length)return;const w=mk('div','alert clk');w.appendChild(mk('b','','💳 '+mmOf(prevYm(ym))+'월 사용분 카드 결제, 차이를 맞춰 주세요'));
  w.appendChild(mk('div','nt','실제 결제금액과 세부내역 합계가 다른 카드만 보여요. 왜 다른지 고르면 사용 합계를 맞춰요.'));
  L.forEach(({i,c,b,df})=>{const ex=b.a-df,r=mk('div','arow'),s=mk('span','',c.nm+' '),go=mk('button','slnk','자세히 ›');
   go.onclick=()=>{lvw='s';lmo=prs(ym+'-01');setView('led');openSheet('fx',i)};s.appendChild(go);
   s.appendChild(mk('small','',(b.wd?'통장 출금 ':'명세서 ')+won(b.a)+' · 내역 '+won(ex)+' → '+won(Math.abs(df))+(df<0?' 적게':' 더')+' 나감'));
   r.append(s,clPick(i,ym,b,df,render));w.appendChild(r)});$('#alerts').appendChild(w)})}
/* 11.22 카드값 통장 출금: KB스타뱅킹 출금 알림에 'OO카드'가 있으면(예: 현대카드·KB카드·삼성카드) 그 카드의 그 달 실제 결제금액으로 저장 f.wd[YYYY-MM]={a:합계,d:출금일,at,L:[{d,a}]}.
   결제예정 문자를 못 받아도 이걸로 비교. 실제 알림 글자는 아직 못 봄(카드사 이름 + '카드' 기준). 체크카드 결제 출금은 뺌 */
const coCard=s=>{s=String(s||'');let best='',bi=1e9;CARDCO.forEach(c=>{const m=s.match(new RegExp('(?:'+c.re.source+')\\s*카드'));if(m&&m.index<bi){bi=m.index;best=c.k}});return best||(/현대백화/.test(s)?'hdp':'')};
function parseCdW(t,day){const s=String(t||'');if(/체크|승인|취소|입금/.test(s.replace(/입출금/g,'')))return null;const co=coCard(s);if(!co)return null;const w=parseWdr(s);if(!w)return null;return{amt:w.amt,date:w.date||day||TD(),co,...wdBH(s)}}
// 출금 뒤 잔액(b)·시각(h) — 같은 날 같은 금액 2건 구분용
function wdBH(s){const b=cnorm(s).match(/잔액\s*[:：\-]?\s*(-?[\d,]+)/),h=cnorm(s).match(/(?<!\d)(\d{1,2}:\d{2})/);return{...(b?{b:b[1].replace(/,/g,'')}:{}),...(h?{h:h[1]}:{})}}
/* 11.76 같은 날 같은 금액이 두 번 빠진 것(300원+300원)과 같은 알림이 두 번 온 것 구분: 출금 뒤 잔액이 다르면(없으면 시각이 다르면) 다른 출금 */
const wdSame=(x,r)=>x.b!=null&&r.b!=null?x.b===r.b:x.h&&r.h?x.h===r.h:true;
function applyWd(r){const ym=r.date.slice(0,7),L=by('f').filter(i=>D[i].g==='card'&&cPayS(D[i],ym)).sort(cByM(ym)),id=L.find(i=>itCo(D[i])===r.co);
 if(!id)return{why:'카드값 출금('+coNm(r.co)+' '+won(r.amt)+')인데 가계부에 '+coNm(r.co)+' 카드 항목이 없어요 (설정 → 카드 결제일)'};
 const c=D[id],o=(c.wd||{})[ym]||{a:0,L:[]},d=+r.date.slice(8),L2=(o.L||[]).slice();if(L2.some(x=>x.d===d&&x.a===r.amt&&wdSame(x,r)))return{id,nm:c.nm,dup:true};
 L2.push({d,a:r.amt,...(r.b!=null?{b:r.b}:{}),...(r.h?{h:r.h}:{})});const c2=clAuto({...c,wd:{...(c.wd||{}),[ym]:{a:L2.reduce((s,x)=>s+x.a,0),d,at:TD(),L:L2}}},id,ym);persist(id,c2);
 const it={id,...c2},df=billOf(it,ym).a-expOf(it,ym);return{id,nm:c.nm,df,ym,auto:!clOf(c,ym)&&!!clOf(c2,ym)}}
const wdMsg=o=>o.why?o.why:o.dup?'이미 받은 카드값 출금이에요.':'🏦 '+o.nm+' '+mmOf(o.ym)+'월 카드값 통장 출금 반영'+(!billCmp(o.ym)?'':o.auto?' · 지난달과 같은 청구할인 '+won(Math.abs(o.df))+'으로 마감':billOff(o.df)?' · 내역 합계와 '+won(Math.abs(o.df))+' 차이 (위쪽 알림에서 맞추기)':o.df?' · 내역과 거의 같아요':' · 내역과 같아요');

/* 달력: 카드사별 출금 (결제금액 = 카드 사용분 + 이 카드로 자동납부된 고정비) */
function cardPays(ym){const R={},pm=prevYm(ym);fxList(ym).forEach(({it,v})=>{if(it.g!=='card')return;const a=payOf(it,v,ym)+pcSum(it.id,pm);if(!(a>0))return;const b=cDay(it,ym,v.d);(R[b.d]||(R[b.d]=[])).push({id:it.id,nm:it.nm,a,bt:bdTx(b),wd:b.wd,bill:!!billOf(it,ym)})});return R}
const cpShort=nm=>String(nm||'').replace(/\s*카드$/,'').replace(/^NH\s*/,'').replace(/^현대백화점$/,'현대백')||nm;

/* 설정 → 카드 결제일 */
function rCco(){const B=$('#ccol');if(!B)return;B.innerHTML='';const ym=TD().slice(0,7),act=by('f').filter(i=>D[i].g==='card'&&cActS(D[i],ym));
 const row=c=>{const has=act.find(i=>itCo(D[i])===c.k),v=has?(curV(D[has],ym)||D[has].h[0]):null,r=mk('div','ssw cco'),lb=mk('label'),ck=document.createElement('input');ck.type='checkbox';ck.dataset.k=c.k;ck.checked=!!has;
  lb.append(ck,mk('span','',c.nm));if(has&&D[has].nm!==c.nm)lb.appendChild(mk('small','',' ('+D[has].nm+')'));const sl=mk('select');sl.dataset.k=c.k;
  for(let d=1;d<=31;d++){const o=mk('option','',(d===31?'말일':d+'일')+(d===c.d?' (기본)':''));o.value=d;sl.appendChild(o)}sl.value=String(v?Math.min(31,v.d):c.d);r.append(lb,sl);return r};
 CARDCO.filter(isMy).forEach(c=>B.appendChild(row(c)));
 const dt=mk('details','sdt'),sm=mk('summary','','다른 카드사');dt.appendChild(sm);CARDCO.filter(c=>!isMy(c)).forEach(c=>dt.appendChild(row(c)));if(CARDCO.some(c=>!isMy(c)&&act.some(i=>itCo(D[i])===c.k)))dt.open=true;B.appendChild(dt);
 const n=act.filter(i=>!itCo(D[i])).length;$('#ccoi').textContent=n?'카드사를 알 수 없는 카드 항목 '+n+'개는 카드사를 모르는 내역을 받아요. (가계부 카드 항목에서 카드사를 고를 수 있어요)':'';
 if(document.activeElement!==$('#kbn'))$('#kbn').value=bnumOf().kb||'';$('#ccst').textContent=act.length?'카드 '+act.length+'개':'등록하기'}
$('#ccosv').onclick=()=>{const ym=TD().slice(0,7);let nw=0,ch=0,off='';
 $$('#ccol input[type=checkbox]').forEach((ck,j)=>{const k=ck.dataset.k,d=+$('#ccol select[data-k="'+k+'"]').value||coDef(k),has=by('f').find(i=>D[i].g==='card'&&cActS(D[i],ym)&&itCo(D[i])===k);
  if(has){const c=JSON.parse(JSON.stringify(D[has])),cv=curV(c,ym)||c.h[0];if(!ck.checked){off=off||has;return}if(cv.d!==d||c.co!==k){if(cv.d!==d){c.h=c.h.filter(x=>x.f!==ym);c.h.push({f:ym,d,a:cv.a||0});c.h.sort((x,y)=>x.f<y.f?-1:1)}c.co=k;persist(has,c);ch++}return}
  if(!ck.checked)return;persist('f'+Date.now().toString(36)+j+k,{nm:coNm(k),st:ym,en:'',h:[{f:ym,d,a:0}],g:'card',co:k,u:{},p:{}});nw++});
 if(off){/* 11.91 전엔 '바뀐 게 없어요'만 나왔음 */rCco();openSheet('fx',off);fkM=true;fkVis();toast(D[off].nm+'를 그만 쓰면 종료월을 넣고 저장해 주세요. 지난 기록은 그대로예요.');return}
 toast(nw||ch?(nw?'카드 '+nw+'개를 가계부에 등록':'')+(nw&&ch?', ':'')+(ch?ch+'개 결제일 변경':'')+'했어요. 일정 달력 결제일에 출금이 보여요.':'바뀐 게 없어요.')};
$('#kbnsv').onclick=()=>{const v=$('#kbn').value.trim();const c=D['zCfg']||{},bn={...(c.bnum||{})};if(v)bn.kb=v;else delete bn.kb;persist('zCfg',{...c,bnum:bn});toast(v?'저장했어요.':'지웠어요.')};
$('#fco').onchange=()=>{const k=$('#fco').value;if(!k||edId)return;if(!$('#fn').value.trim())$('#fn').value=coNm(k);if(!$('#fd').value)$('#fd').value=coDef(k)};

/* 11.70 입력창 카드사 목록도 위 표에서 채움(전엔 8곳만 있어 다른 카드사 항목을 열면 '모름'으로 보였음) */
function fcoFill(){const S=$('#fco');CARDCO.forEach(c=>{if([...S.options].some(o=>o.value===c.k))return;const o=mk('option','',c.nm);o.value=c.k;S.appendChild(o)})}
/* 11.70 가계부에 없는 카드로 결제한 내역(현대백화점카드 등): 카드 항목이 없으면 첫 카드 줄에 합쳐져 다음 달 결제금액이 틀림 → 결제일만 고르면 카드 줄을 만듦. '안 넣기'는 zCfg.nco에 기억 */
function coMiss(){const cur=TD().slice(0,7),no=(D['zCfg']||{}).nco||[],G={};[prevYm(cur),cur].forEach(m=>{if(isTest(m))return;const have=cardsIn(m).map(i=>itCo(D[i]));by('t').forEach(i=>{const x=D[i];if(x.type==='out'&&x.card&&x.cn&&String(x.date).startsWith(m)&&coNm(x.cn)&&!have.includes(x.cn)&&!no.includes(x.cn))(G[x.cn]=G[x.cn]||[]).push(i)})});return Object.entries(G)}
function rCoAl(){if(!loaded||(view!=='led'&&view!=='sch')||verOld())return;const L=coMiss();if(!L.length)return;const w=mk('div','alert twa');w.appendChild(mk('b','','💳 가계부에 없는 카드로 결제했어요'));
 L.forEach(([k,ids])=>{const r=mk('div','arow'),s=mk('span','',coNm(k)+' '+ids.length+'건 '+won(ids.reduce((a,i)=>a+(D[i].amt||0),0))),sel=mk('select'),b=mk('button','pri','카드 넣기'),n=mk('button','','안 넣기');
  s.appendChild(mk('small','','결제일을 고르고 넣으면 가계부에 이 카드 줄이 따로 생기고, 다음 달 결제금액도 따로 계산해요.'));sel.style.width='auto';
  for(let d=1;d<=31;d++){const o=mk('option','','결제일 '+(d===31?'말일':d+'일'));o.value=d;sel.appendChild(o)}sel.value=String(coDef(k));
  b.onclick=()=>{const f=ids.map(i=>D[i].date.slice(0,7)).sort()[0];persist('f'+Date.now().toString(36)+k,{nm:coNm(k),st:f,en:'',h:[{f,d:+sel.value,a:0}],g:'card',co:k,u:{},p:{}});toast(coNm(k)+'를 가계부에 넣었어요 · 매달 '+sel.value+'일 결제')};
  n.onclick=()=>{const c=D['zCfg']||{};persist('zCfg',{...c,nco:[...(c.nco||[]),k]})};r.append(s,sel,b,n);w.appendChild(r)});$('#alerts').appendChild(w)}

/* 11.96 앱을 쓰기 시작한 첫 달(LIVE0) 결제금액이 카드사 없는 옛 '카드 합계' 항목에 남아 있으면 어느 카드 것인지 골라 옮김(사용자 2026-12-30).
   옛 항목은 지난달 '사용액'(u)으로 적혀 있어 사용에도 잡혔음 → 카드의 '결제액'(p)으로만 넣음: 지난달에 쓴 돈이라 결제에만. 옛 값은 u0·p0에 남김 */
const unkPay=()=>{const pm=prevYm(LIVE0);return by('f').map(i=>({i,c:D[i]})).filter(({c})=>c.g==='card'&&!itCo(c)).map(({i,c})=>({i,c,a:(c.p||{})[LIVE0]??(c.u||{})[pm]??0})).filter(x=>x.a>0)};
// 옛 항목 c에서 첫 달 결제금액을 빼고 그 금액을 돌려줌(c를 고침)
function unkCut(c){const pm=prevYm(LIVE0),a=(c.p||{})[LIVE0]??(c.u||{})[pm]??0,cut=(k,m)=>{const v=(c[k]||{})[m];if(v==null)return;c[k+'0']={...(c[k+'0']||{}),[m]:v};c[k]={...c[k]};delete c[k][m]};
 if(!(a>0))return 0;cut('p',LIVE0);cut('u',pm);if((c.u||{})[LIVE0]===a)cut('u',LIVE0);/* 같은 금액을 이번 달 사용액에도 적어 둔 것 */return a}
function unkMove(i,to,amt){const c={...D[i]};unkCut(c);persist(i,c);if(to)persist(to,{...D[to],p:{...(D[to].p||{}),[LIVE0]:amt}})}
/* '카드사 모름' 항목 입력창에서 카드사를 골라 저장하면: 그 카드 줄이 이미 있으면 같은 카드가 두 줄이 되지 않게 금액·내역만 그 카드로 옮김(doc은 카드사 모름인 채로 남음) */
function unkMerge(doc,id){const o=D[id],k=doc.co;if(!o||!k||itCo(o))return'';const to=by('f').find(j=>j!==id&&D[j].g==='card'&&itCo(D[j])===k&&cardLive(j));if(!to)return'';
 delete doc.co;const t={...D[to],p:{...(D[to].p||{})},u:{...(D[to].u||{})}},had=!!billOf({id:to,...t},LIVE0);let left='';
 if(!had){const a=unkCut(doc);if(a)t.p[LIVE0]=a}else if((doc.p||{})[LIVE0]??(doc.u||{})[prevYm(LIVE0)])left=' '+mmOf(LIVE0)+'월 결제금액은 이미 있어서 그대로 뒀어요. 위쪽 알림에서 확인해 주세요.';
 const a0=(doc.p||{})[LIVE0]??(doc.u||{})[prevYm(LIVE0)];if(a0&&(doc.u||{})[LIVE0]===a0){doc.u={...doc.u};delete doc.u[LIVE0]}
 [['u',(a,b)=>(a||0)+b],['p',(a,b)=>a??b]].forEach(([f,add])=>{const F={...(doc[f]||{})};Object.keys(F).forEach(m=>{if(m<LIVE0||(f==='p'&&(m===LIVE0||t.p[m]!=null)))return;t[f][m]=add(t[f][m],F[m]);delete F[m]});doc[f]=F});
 const T=by('t').filter(i=>{const x=D[i];return x.type==='out'&&x.card&&x.date>=LIVE0&&!txCo(x)&&txItem(x,cardsIn(x.date.slice(0,7)))===id});
 persist(to,t);T.forEach(i=>persist(i,{...D[i],cn:k}));return D[to].nm+'로 옮겼어요.'+(T.length?' 내역 '+T.length+'건도 같이요.':'')+left}
function unkPayRow({i,a}){const M=mmOf(LIVE0),L=cardsIn(LIVE0).filter(j=>itCo(D[j])&&cPayS(D[j],LIVE0)),r=mk('div','arow'),s=mk('span','','카드사 모름 '+won(a)),n=mk('small',''),sel=mk('select'),inp=mk('input'),b=mk('button','pri','옮기기'),x=mk('button','','겹친 금액이라 빼기');
 const has=j=>{const v=billOf({id:j,...D[j]},LIVE0);return v?v.a:0};
 L.forEach(j=>{const o=mk('option','',D[j].nm);o.value=j;sel.appendChild(o)});sel.value=L.find(j=>!has(j)&&itCo(D[j])==='kb')||L.find(j=>!has(j))||L[0];sel.style.width='auto';
 inp.type='text';inp.inputMode='numeric';inp.value=fm(a);inp.style.width='120px';inp.setAttribute('aria-label',M+'월 결제금액');
 const note=()=>{const h=has(sel.value),O=L.filter(j=>j!==sel.value&&has(j));n.textContent='지난달에 쓴 돈이라 '+M+'월 결제에만 넣고 사용에서는 빼요.'+(h?' '+D[sel.value].nm+'에 지금 있는 '+won(h)+'은 이 금액으로 바뀌어요.':'')+(O.length?' '+O.map(j=>D[j].nm+' '+won(has(j))).join(', ')+'은 이미 따로 있으니, 이 금액에 섞여 있으면 빼고 적어 주세요.':'')};
 note();sel.onchange=note;s.appendChild(n);
 b.onclick=()=>{const v=Math.round(+inp.value.replace(/[,\s원]/g,''));if(!(v>0)){toast('금액을 숫자로 넣어 주세요.');return}const nm=D[sel.value].nm;unkMove(i,sel.value,v);toast(nm+' '+M+'월 결제 '+won(v)+'으로 옮겼어요.');render()};
 x.onclick=()=>{unkMove(i);toast('카드사 모름 금액을 뺐어요.');render()};r.append(s,sel,inp,b,x);return r}
function rUnkAl(){if(!loaded||(view!=='led'&&view!=='sch')||verOld()||!bkInit)return;const L=cardsIn(LIVE0).some(j=>itCo(D[j])&&cPayS(D[j],LIVE0))?unkPay():[];if(!L.length)return;const w=mk('div','alert twa');w.appendChild(mk('b','','💳 '+mmOf(LIVE0)+'월 결제금액, 어느 카드인지 골라 주세요'));L.forEach(o=>w.appendChild(unkPayRow(o)));$('#alerts').appendChild(w)}

/* KB스타뱅킹 입금 알림 → 가계부 수입 (v10.32~). 정한 보낸 사람(zCfg.inc=[{w,c}])이 들어간 입금만 넣고, 나머지 입금·출금 알림은 넣지 않음 */
function parseDep(t){const s0=String(t||'').replace(/\r/g,''),s=(BKRE?s0.replace(BKRE,'\n'):s0).replace(/입출금/g,'');if(!/입금/.test(s)||/입금\s*(예정|하세요|해\s*주)/.test(s))return null;
 const s3=s.replace(/잔액\s*[:：\-]?\s*-?[\d,]+\s*원?/g,' ');
 const am=s3.match(/입금\s*[:：]?\s*(\d[\d,]*)\s*원?/)||s3.match(/([\d,]{3,})\s*원/)||s3.match(/(\d{1,3}(?:,\d{3})+)/);if(!am)return null;const amt=Math.round(+am[1].replace(/,/g,''));if(!(amt>0))return null;
 let date='';{const m=s3.match(/(\d{1,2})\s*월\s*(\d{1,2})\s*일/)||s3.match(/(?:^|[^\d])(\d{1,2})[\/.](\d{1,2})(?![\d\/.])/);if(m)date=mdDt(m[1],m[2])}
 // 11.47 '예시2팀 수당'처럼 이름 속 숫자는 금액으로 지우지 않게 잠깐 바꿔 둠(DGH) → 아래에서 되돌림
 const DGH=n=>n.replace(/\d/g,c=>String.fromCharCode(0xE000+ +c));
 const rest=s3.replace(/([가-힣A-Za-z])(\d{1,2})(?=[가-힣A-Za-z])(?!원|월|일)/g,(m,a,n)=>a+DGH(n)).replace(/(^|\s)(\d{1,2})(?=\s?팀)/g,(m,a,n)=>a+DGH(n)).replace(/\[[^\]]*\]/g,'\n').replace(/KB\s*국민은행|국민은행|KB\s*스타뱅킹|스타뱅킹|Web발신|알림|[가-힣A-Za-z]*입금/g,'\n').replace(/\d{1,2}\s*월\s*\d{1,2}\s*일|\d{1,2}[\/.]\d{1,2}(\s+\d{1,2}:\d{2}(:\d{2})?)?|\d{1,2}:\d{2}/g,'\n')
  .replace(/[\d*][\d*\-]{4,}/g,'\n').replace(/[\d,]+\s*원?/g,'\n').replace(/[가-힣]{1,2}\*[가-힣*]{0,3}\s*(님|회원님)?/g,'\n').replace(/[:：▶·|]/g,' ');
 const from=(rest.split(/\n/).map(x=>x.replace(/\s+/g,' ').trim()).filter(x=>/[가-힣A-Za-z]{2,}/.test(x)&&!/^(KB|님|원)$/.test(x))[0]||'').slice(0,40).replace(/[\uE000-\uE009]/g,c=>c.charCodeAt(0)-0xE000);
 return{amt,date,from}}
const isWdr=t=>{const s=String(t||'').replace(/입출금/g,'');return /출금|이체/.test(s)&&!/입금/.test(s)};
const incList=()=>{const a=(D['zCfg']||{}).inc;return Array.isArray(a)?a:[]};
const incRule=(dp,t)=>{const s=String((dp&&dp.from)||'')+' '+String(t||'');return incList().filter(r=>r.w&&s.toUpperCase().includes(String(r.w).toUpperCase())).sort((a,b)=>(a.c==='급여'&&!a.fix)-(b.c==='급여'&&!b.fix)||String(b.w).length-String(a.w).length)[0]};// 여러 개가 맞으면 급여가 아닌 규칙 우선(예: 회사명→급여 + '출장비'→부수입이면 출장비 입금은 부수입), 그다음 긴 이름
// v10.89 아동수당 입금(사용자 2026-12-18): 정한 보낸 사람이 아니어도 수입 '아동수당'으로, 생활비(기타수입, hh:true)로 넣음
// 11.92 아동수당은 받은 사람이 늘 '가족'(사용자 2026-12-30), 나머지는 설정의 기본(BTO). 등록한 곳에 받은 사람을 따로 정했으면 그쪽이 먼저
const toDef=c=>c==='아동수당'?'가족':BTO;
const KIDALW=/아동\s*수당/,isKidAlw=(dp,t)=>KIDALW.test(String((dp&&dp.from)||'')+' '+String(t||''));
/* 11.98 '복지카드대금' 입금(사용자 2026-12-30): 복지카드로 쓴 돈이 나중에 돌아오는 것 → 등록 안 했어도 분류 '기타'·기타수입(hh:true)으로 바로 넣고 묻지 않음.
   설정에 '복지…'로 따로 등록한 곳이 있으면 그쪽이 먼저. 글에 '카드대금'이 있어 결제예정 문자로 읽히지 않게 isBkMsg에서도 봄 */
const WELF=/복지\s*카드/,isWelf=(dp,t)=>WELF.test(String((dp&&dp.from)||'')+' '+String(t||''));
/* 11.47 보낸 사람 이름이 바뀌는 회사 입금(사용자 2026-12-22: '예시2팀 수당'=초과근무수당, 연말엔 1월분이 12월에 사전정산으로 들어옴)
   이름에 '수당'이 있으면 등록 안 했어도·날짜와 상관없이 초과근무수당. 회사 느낌만 나는 이름(WORKNM)은 '기타'+ic+ask → 위쪽 '애매한 입금'에서 확인. 사람 이름 입금은 예전처럼 넣지 않음 */
const OTHALW=/(육아|양육|부모|가족|출산|구직|실업|연차|장애|참전|퇴직)[가-힣]*\s*수당/,WORKNM=/수당|급여|급료|상여|성과급|평가급|시간외|초과근무|여비|출장|팀(?![가-힣])|본부|사업소|부서|공사|공단|재단|법인|주식회사|\(주\)|㈜|(^|\s)주\)|협회|체육회|체육센터|스포츠센터|[시구군도]청(?![가-힣])/;
function incNm(dp){const s=String((dp&&dp.from)||'');if(OTHALW.test(s))return '';if(/출장\s*(비|여비|수당)|여비/.test(s))return '출장비';if(/명절|설\s*(상여|보너스|수당)|추석/.test(s)&&/수당|상여|보너스|휴가비/.test(s))return '명절보너스';if(/평가급|성과급/.test(s))return '평가급';if(/소급/.test(s))return '소급분';return /수당|초과\s*근무|시간외/.test(s)?'초과근무수당':''}
// 입금 하나의 분류 → {c:분류, ask:등록 안 한 회사 느낌 이름} 또는 null(넣지 않음). 순서: 아동수당 → 복지카드대금 → 급여가 아닌 등록 규칙 → 이름 → 등록한 회사(금액·날짜) → 회사 느낌 이름
/* 11.88 등록한 곳은 받은 사람(r.to)과 '늘 급여'(r.fix, 금액·날짜로 안 나눔)도 정할 수 있음 */
function incPick(dp,t){const p=incPickC(dp,t),r=p&&incRule(dp,t);return p&&r&&WHO.includes(r.to)?{...p,to:r.to}:p}
function incPickC(dp,t){if(isKidAlw(dp,t))return{c:'아동수당'};const r=incRule(dp,t);if(isWelf(dp,t)&&!(r&&/복지/.test(r.w)))return{c:'기타'};if(r&&(r.c!=='급여'||r.fix))return{c:r.c};const n=incNm(dp);if(n)return{c:n};if(r)return{c:incCat(r,dp)};return WORKNM.test(String((dp&&dp.from)||''))?{c:'기타',ask:true}:null}
const incSave=a=>persist('zCfg',{...(D['zCfg']||{}),inc:a});
const depDup=(dp,date)=>by('t').some(k=>{const x=D[k];return x.type==='in'&&x.amt===dp.amt&&x.date===date&&(x.shop||'')===(dp.from||'')});
// 급여로 등록한 곳(회사) 입금 나누기(사용자 규칙 2026-12-13). 기준 월급 = 같은 곳에서 들어온 최근 '급여' 3건의 가운데 값(분류를 고치면 그대로 배움)
// 작은 금액=출장비 → 월급과 ±5%(기준 없으면 15~25일)=급여 → 설·추석 25일 전~당일 큰 금액=명절보너스 → 10~11월 큰 금액=평가급 → 월초·월말=초과근무수당 → 12월·1월 큰 금액=소급분 → 그 외 '기타'(직접 확인)
/* 11.84 금액 기준은 비공개인 앱 자료 zCfg.ir에(저장소가 공개라서): t 출장비 최대, o 초과근무수당 최소, b 소급분 최소, g 월급을 아직 모를 때 '큰 금액'.
   IR0은 앱 자료로 옮기는 동안만 쓰는 값 — irKeep이 한 번 저장함. 두 폰에서 옮겨진 것(설정 화면 '✓')을 확인한 뒤 IR0을 지우고 값은 어디에도 적지 말 것 */
const IR0={t:60000,o:200000,b:300000,g:1000000},IR=()=>({...IR0,...((D['zCfg']||{}).ir||{})});
function irKeep(){if(!verOld()&&!(D['zCfg']||{}).ir)persist('zCfg',{...(D['zCfg']||{}),ir:{...IR0}})}
function holiNear(ds){const t=prs(ds),y=+ds.slice(0,4);return[[y,1,1],[y,8,15],[y+1,1,1]].some(a=>{const h=lun2sol(...a);if(!h)return false;const g=(prs(h)-t)/864e5;return g>=0&&g<=IW.h})}// 11.89 설·추석은 음력 표로 계산(2070년까지)
/* 그곳에서 들어온 그 분류의 최근 3건 가운데 값: 급여=기준 월급, 초과근무수당=12·1월 월초/월말에 그보다 2배 넘게 큰 입금은 소급분으로 봄(v10.67) */
function incMid(w,cat){const L=by('t').map(i=>D[i]).filter(x=>x.type==='in'&&x.cat===cat&&(!w||String(x.shop||'').toUpperCase().includes(String(w).toUpperCase()))).sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,3).map(x=>x.amt||0).sort((a,b)=>a-b);return L.length?L[Math.floor(L.length/2)]:0}
function incCat(r,dp){const c=(r&&r.c)||'급여';if(c!=='급여'||!dp)return c;const a=dp.amt||0,ds=String(dp.date||TD()),d=+ds.slice(8,10),mo=+ds.slice(5,7),S=incMid(r&&r.w,'급여'),R=IR(),big=S?a>=S*0.3:a>=R.g,W=IW,edge=d<=W.ob||d>=W.oa;
 if(a<=R.t)return '출장비';if(S&&Math.abs(a-S)<=S*0.05)return '급여';if(!S&&d>=W.a&&d<=W.b)return '급여';
 if(big&&holiNear(ds))return '명절보너스';if(big&&W.p.includes(mo))return '평가급';
 if(a>=R.b&&W.s.includes(mo)&&edge){const O=incMid(r&&r.w,'초과근무수당');if(O&&a>O*2)return '소급분'}if(a>=R.o&&edge)return '초과근무수당';if(a>=R.b&&W.s.includes(mo)){const O=incMid(r&&r.w,'초과근무수당');if(mo===W.s[0]&&O&&a<=O*2)return '기타';return '소급분'}return '기타'}// 11.47 12월 중순에 평소 초과수당만 한 돈은 사전정산일 수 있어 물어봄
function depDoc(dp,c,ask,to){const o={type:'in',amt:dp.amt,cat:c||'급여',date:dp.date||TD(),memo:'',shop:dp.from||'',auto:true,src:'bank',pv:APP_VERSION,to:to||toDef(c)};if(o.cat==='기타'){if(!ask&&isWelf(dp))o.hh=true;else o.ic=true}if(ask)o.hh=false;/* 확인 전엔 수입 합계에 안 넣음(별도수입) */if(o.cat==='아동수당'){o.hh=true;if(!o.shop)o.shop='아동수당'}return o}
/* v10.53 자동 수리: 원문(raw)이 있는데 사용처가 카드 이름인 자동 입력 → 원문을 다시 읽어 사용처를 고침(한 번만). 분류는 잘못 배운 '의료'·'미분류'일 때만 다시 고름 — 사람이 고른 분류는 그대로(v10.55), 서버 내용 기준(v10.57) */
const TXFIX=new Set();
/* 잘못 들어간 사용처: 카드 이름만, 또는 11.41 '- 승인일시: …' 같은 항목 줄(신한카드 새 문자 형식) */
const badShop=v=>{const s=unInv(v).trim();return CARDNM.test(s)||CLBL.test(s)};
function fixCardTx(){if(!loaded||verOld())return;by('t').forEach(i=>{const x=D[i];if(!x||TXFIX.has(i)||!x.auto||x.type!=='out'||!x.raw||!badShop(x.shop))return;TXFIX.add(i);
 const r=parseCard(x.raw);if(!r||!r.shop||badShop(r.shop))return;
 // v10.57: 휴대폰에 저장된 옛 내용(캐시)으로 덮어쓰면 다른 기기에서 고른 분류가 지워짐 → 서버의 지금 내용을 읽고 사용처(+잘못 배운 분류)만 고침
 fdb.runTransaction(async tx=>{const ref=ITEMS().doc(i),sn=await tx.get(ref);if(!sn.exists)return false;const y=sn.data();if(!badShop(y.shop))return false;
  const ok0=y.cat&&y.cat!=='의료'&&y.cat!=='미분류',u={shop:r.shop,fx2:APP_VERSION};if(!ok0)u.cat=guessCat(r.shop)||'미분류';else if(CLBL.test(unInv(y.shop))){const g=guessCat(r.shop);if(g)u.cat=g}// 11.41 항목 줄 사용처로 잡힌 분류는 새 사용처로 다시(못 고르면 그대로)
 tx.update(ref,u);return true})
 .then(ok=>{if(ok)toast('📩 '+r.shop+' '+won(x.amt)+' · 사용처를 원문대로 고쳤어요')}).catch(()=>{})})}
// 옛 버전 앱이 처리해서 사용처가 카드사 이름으로 들어간 카드 내역(최근 60일, pv 없음) → 고치기 안내(v10.43)
function rOldTxAl(){fixCardTx();if(!loaded||(view!=='led'&&view!=='sch'))return;const lim=ymd(new Date(Date.now()-60*864e5));const L=by('t').filter(i=>{const x=D[i];return x.auto&&x.type==='out'&&x.date>=lim&&badShop(x.shop)&&!(x.raw&&!TXFIX.has(i))});if(!L.length)return;
 const w=mk('div','alert');w.appendChild(mk('b','','⚠️ 사용처가 카드 이름으로 들어간 내역 '+L.length+'건 · 사용처를 고쳐 주세요'));w.appendChild(mk('div','tag','알림 원문이 남아 있지 않아 자동으로 고치지 못했어요. 눌러서 사용처를 바꿔 주세요.'));
 L.forEach(i=>{const x=D[i],r=mk('div','arow'),s=mk('span','',won(x.amt));s.appendChild(mk('small','',String(x.date).slice(5).replace('-','/')+' · '+(x.shop||'')+' · '+catX(x)));const bt=mk('button','','고치기');bt.onclick=()=>openSheet('led',i);r.append(s,bt);w.appendChild(r)});$('#alerts').appendChild(w)}
/* 11.75 날짜가 없는 내역(망가진 자료): 어느 달 합계에도 안 들어가므로 알려 주고 고치게 함 */
function rNoDtAl(){if(!loaded||(view!=='led'&&view!=='sch'))return;const L=by('t').filter(i=>!D[i].date);if(!L.length)return;const w=mk('div','alert');w.appendChild(mk('b','','📅 날짜가 없는 내역 '+L.length+'건 · 날짜를 넣어 주세요'));
 L.forEach(i=>{const x=D[i],r=mk('div','arow'),s=mk('span','',(x.shop||catX(x)||'내역')+' '+won(x.amt)),b=mk('button','','고치기');s.appendChild(mk('small','','날짜를 넣기 전에는 합계에 안 들어가요'));b.onclick=()=>openSheet('led',i);r.append(s,b);w.appendChild(r)});$('#alerts').appendChild(w)}
// 분류가 애매해 '기타'로 들어간 입금(ic) → 위쪽 '확인할 것'에 알림, 분류를 고르면 ic를 지움(쓰기 1번). 입력창에서 저장해도 ic는 빠짐
function rIncAl(){if(!loaded||(view!=='led'&&view!=='sch'))return;const L=by('t').filter(i=>D[i].type==='in'&&D[i].ic).sort((a,b)=>String(D[b].date).localeCompare(String(D[a].date)));if(!L.length)return;
 const w=mk('div','alert');w.appendChild(mk('b','','💰 애매한 입금 '+L.length+'건 · 분류를 골라 주세요'));
 L.forEach(i=>{const x=D[i],r=mk('div','arow'),s=mk('span','',(x.shop||'입금')+' '+won(x.amt));s.appendChild(mk('small','',String(x.date).slice(5).replace('-','/')));const sel=mk('select');sel.style.width='auto';
  [['','분류 고르기'],...LCV.in.map(c=>[c,catNm(c,'in')]),['-','수입 아님 (지우기)']].forEach(([v,t])=>{const o=mk('option','',t);o.value=v;sel.appendChild(o)});sel.onchange=()=>{if(!sel.value)return;if(sel.value==='-'){trash(i,()=>persist(i,null));toast('지웠어요');render();return}const d={...D[i],cat:sel.value};delete d.ic;if(d.hh===false)delete d.hh;if(d.cat==='아동수당'){d.hh=true;if(whoTo(d)===BTO)d.to=toDef(d.cat)}persist(i,d);toast('💰 '+catNm(sel.value,'in')+'(으)로 바꿨어요');render()};r.append(s,sel);w.appendChild(r)});$('#alerts').appendChild(w)}

function rInc(){const L=$('#incl');if(!L)return;L.innerHTML='';const a=incList();
 if(!a.length)L.appendChild(mk('span','tag','아직 없어요 — 회사 이름 등을 넣어 주세요. 그 전까지 입금은 넣지 않아요.'));
 a.forEach(r=>{const b=mk('button','',r.w+' → '+(r.c==='급여'?(r.fix?'늘 ':'')+catNm('급여','in')+(r.fix?'':'(나눔)'):catNm(r.c,'in'))+((r.to||toDef(r.c))!==BTO?' · '+whoNm(r.to||toDef(r.c)):'')+' ✕');b.title='목록에서 빼기';b.onclick=()=>{incSave(incList().filter(x=>x!==r));toast(r.w+' → 이제 넣지 않아요.')};L.appendChild(b)});
 {const K=$('#incc'),v=K.value||'급여',W=WHOV.map(k=>[k,whoNm(k)]),T=$('#incw'),tv=T.value,B=$('#incb');const put=(S,A,v)=>{S.replaceChildren(...A.map(([k,t])=>{const o=mk('option','',t);o.value=k;return o}));S.value=v};
  put(K,[['급여',catNm('급여','in')+' (나눔)'],['=급여','늘 '+catNm('급여','in')],...LCV.in.filter(c=>c!=='급여').map(c=>[c,catNm(c,'in')])],v);if(!K.value)K.value='급여';K.onchange=rInc;const dt=toDef(K.value);put(T,[['',whoNm(dt)+' 수입'],...W.filter(([k])=>k!==dt).map(([k,t])=>[k,t+' 수입'])],tv);if(T.selectedIndex<0)T.value='';put(B,W,BTO);B.onchange=()=>cfgSet({bto:B.value},'앞으로 은행 입금은 '+whoNm(B.value)+' 수입으로 넣어요.')}
 {const n=$('#inir');if(n)n.textContent=(D['zCfg']||{}).ir?'✓ 금액 기준이 우리 집 앱 자료에 저장돼 있어요.':'금액 기준을 앱 자료로 옮기는 중이에요.'}}
$('#inca').onclick=()=>{const w=$('#incn').value.trim(),cv=$('#incc').value||'급여',fix=cv==='=급여',c=fix?'급여':cv,to=$('#incw').value;if(!w){$('#incn').focus();return}if(incList().some(r=>r.w.toUpperCase()===w.toUpperCase())){toast('이미 있어요.');return}incSave([...incList(),{w,c,...(fix?{fix:1}:{}),...(to?{to}:{})}]);$('#incn').value='';toast(w+' 입금은 '+catNm(c,'in')+'(으)로 넣어요.')};
/* 11.20 보험료 통장 자동이체(KB스타뱅킹 출금 알림) → 가계부 보험 고정비에 '✓ 결제 확인'(cf[YYYY-MM], b:1=통장). 새 지출로는 안 넣음.
   알림엔 'OO화재 1101'처럼 보험사 + 매달 바뀌는 숫자가 붙음(사용자 2026-12-20) → 숫자는 무시하고 보험사 이름 + 금액으로 짝을 찾음.
   비갱신형=금액이 같아야, 갱신형(실비 등)=±10%(갱신 달이면 ±30%) 안이면 그 보험으로 넣고 금액이 다르면 q:1 → 위쪽 알림에서 한 번 물어봄.
   실제 출금 알림 형식은 아직 못 봄(입금 형식 기준 추측) — '📩 붙여넣어 채우기'에 실제 알림을 넣어 확인 */
const INSCO0=[['메리츠',/메리츠/],['현대해상',/현대\s*해상|현대해|현대hi|하이카/i],['우체국',/우체국|우정사업|우체\s*\d|(?:^|[^가-힣\d])(?:\d\s*){2,4}우(?:\s*\d){1,2}(?![\d가-힣])/],['삼성화재',/삼성\s*화재/],['삼성생명',/삼성\s*생명/],['DB손해',/db\s*손|디비\s*손|동부\s*화재/i],['DB생명',/db\s*생명|동부\s*생명/i],
 ['KB손해',/kb\s*손|케이비\s*손|lig\s*손/i],['KB라이프',/kb\s*(라이프|생명)/i],['한화손해',/한화\s*(손|화재)/],['한화생명',/한화\s*생명/],['흥국',/흥국/],['교보',/교보/],['롯데손해',/롯데\s*손/],['라이나',/라이나|chubb|처브/i],['AIA',/aia/i],['농협',/농협\s*(생명|손|화재)|nh\s*(생명|손|화재)/i],
 ['신한라이프',/신한\s*(라이프|생명)|오렌지\s*라이프/],['동양생명',/동양\s*생명/],['미래에셋',/미래에셋\s*생명/],['메트라이프',/메트\s*라이프|metlife/i],['ABL',/abl\s*생명|에이비엘/i],['하나',/하나\s*(손|생명)/],['MG손해',/mg\s*손/i],['푸본',/푸본/],['KDB생명',/kdb/i],['DGB생명',/dgb|하이\s*라이프/i],['카디프',/카디프/],['공제',/공제/]];
cfgVar('INSCO',()=>{const X=NMX.ins;if(!X.length)return INSCO0;const A=k=>X.filter(x=>(x.to||x.w)===k).map(x=>reE(x.w));
 return[...INSCO0.map(([k,re])=>A(k).length?[k,new RegExp([re.source,...A(k)].join('|'),'i')]:[k,re]),...[...new Set(X.filter(x=>!x.to).map(x=>x.w))].map(k=>[k,new RegExp(A(k).join('|'),'i')])]});// 11.88 설정에서 더한 보험사
// 11.85 KB 지로출금은 '１２３우０１'처럼 넓은 숫자 + '우' + 월로만 찍힘 → 넓은 숫자·넓은 띄어쓰기를 보통 글자로
const wN=t=>String(t||'').replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xFEE0)).replace(/\u3000/g,' ');
const UWOO=/(?:^|[^가-힣\d])((?:\d\s*){2,4})우(?:\s*\d){1,2}(?![\d가-힣])/;
const insCos=t=>INSCO.filter(([,re])=>re.test(String(t||''))).map(([k])=>k);
// 이 고정비가 어느 보험사인지: 가입현황 '업체' > 이름(고정비·가입현황)
const fxCoK=f=>{const g=f.gs&&D[f.gs]||{};return insCos([g.co,f.nm,g.nm].filter(Boolean).join(' '))};
const fxRen=f=>{const g=f.gs&&D[f.gs],I=(g&&g.ins)||f.ins||{};return I.r==='갱신'||I.r==='mix'||(!I.r&&/실손|실비/.test((I.k||'')+(f.nm||'')))};
const fxInsI=f=>{const g=f.gs&&D[f.gs];return (g&&g.ins)||f.ins||{}};
// 갱신 기준 달: 마지막으로 갱신을 확인한 달(ins.rm) > 가입월
const renBase=f=>{const g=f.gs&&D[f.gs],I=fxInsI(f);return I.rm||String((g&&g.st)||'').slice(0,7)};
const ymDiff=(a,b)=>{const[x,y]=a.split('-').map(Number),[p,q]=b.split('-').map(Number);return (p*12+q)-(x*12+y)};
function renIs(f,ym){const ry=+fxInsI(f).ry||0,b=renBase(f);if(!ry||!b)return false;const d=ymDiff(b,ym);if(d<=0)return false;const r=d%(ry*12);return r===0||r===1||r===ry*12-1}// 출금이 한 달 앞뒤로 밀려도 갱신 달로 봄
function renNext(f,ym){const ry=+fxInsI(f).ry||0,b=renBase(f);if(!ry||!b)return '';let n=b;while(n<=ym)n=ymAdd(n,ry*12);return n}
function parseWdr(t){const s=wN(t).replace(/\r/g,'').replace(/입출금/g,'');if(/입금/.test(s)||!/출금|이체|자동납부|cms/i.test(s))return null;
 const s3=s.replace(/잔액\s*[:：\-]?\s*-?[\d,]+\s*원?/g,' ');
 const am=s3.match(/(?:출금|이체|납부)\s*[:：]?\s*(\d[\d,]*)\s*원?/)||s3.match(/([\d,]{3,})\s*원/)||s3.match(/(\d{1,3}(?:,\d{3})+)/);if(!am)return null;const amt=Math.round(+am[1].replace(/,/g,''));if(!(amt>0))return null;
 let date='';{const m=s3.match(/(\d{1,2})\s*월\s*(\d{1,2})\s*일/)||s3.match(/(?:^|[^\d])(\d{1,2})[\/.](\d{1,2})(?![\d\/.])/);if(m)date=mdDt(m[1],m[2])}
 const co=insCos(s);
 // 11.21 거래 이름(KB 화면: 'OO해11064'·'OO통합001'·'OO 0 0 2건' 모양) — 금액·날짜·잔액·가린 이름·계좌번호를 뺀 그 줄
 const ln=s.split('\n').find(l=>insCos(l).length)||'',lb=ln.replace(/잔액.*$/,'').replace(/-?\d{1,3}(,\d{3})+\s*원?|\d+\s*원/g,' ').replace(/\d{1,2}[\/.]\d{1,2}(\s+\d{1,2}:\d{2}(:\d{2})?)?|\d{1,2}:\d{2}(:\d{2})?/g,' ').replace(/[\d*]+-[\d*\-]+/g,' ').replace(/[가-힣]{1,2}\*[가-힣*]{0,3}\s*(님|회원님)?/g,' ').replace(/\[[^\]]*\]|KB\s*스타뱅킹|국민은행|(자동|지로|CMS)?\s*출금|자동이체/gi,' ').replace(/\s+/g,' ').trim().slice(0,20);
 const um=s.match(UWOO);// 11.85 '123우01' → 뒤 숫자(월)는 매달 바뀌니 앞 번호만 이름표로
 return{amt,date,co,...wdBH(s),to:co[0]||'',lb:um?um[1].replace(/\s/g,'')+'우':lb}}
// 지난달까지 이 보험에 들어온 거래 이름('보험사통합001'처럼 매달 같은 번호면 금액이 같은 보험끼리 구분에 씀)
const insLastN=id=>{const c=(D[id]||{}).cf||{},k=Object.keys(c).filter(m=>c[m]&&c[m].n).sort().pop();return k?c[k].n:''};
// 짝 찾기: 앞뒤 달의 보험 고정비 중 납부일 ±10일, 아직 확인 안 된 것
function insHitW(w,date){if(!w||!(w.amt>0)||!w.co.length)return null;const ym0=date.slice(0,7),C=[];
 [prevYm(ym0),ym0,ymAdd(ym0,1)].forEach(ym=>fxList(ym).forEach(({it,v})=>{if(it.g!=='ins'||it.ls||pcOf(it,ym)||lpOf(it,ym))return;const g=Math.abs(dd(date,dueOf(ym,v.d)));if(g<=10)C.push({id:it.id,x:D[it.id],a:v.a,d:v.d,ym,gap:g})}));
 const K=C.filter(o=>fxCoK(o.x).some(k=>w.co.includes(k))),U=C.filter(o=>!fxCoK(o.x).length&&(k=>k==='ins'||k==='etc'&&!o.x.kd)(fkOf(o.x)));// 보험사를 모르는 항목은 금액이 같을 때만(11.91 학원비·용돈처럼 보험이 아닌 것은 빼고 → bkHit이 물어봄)
 const dup=[...K,...U].find(o=>{const c=cfV(o.id,o.ym);return c&&c.d===date&&(c.mt||c.a)===w.amt&&wdSame({b:c.bl,h:c.h},w)});if(dup)return{dup:true,o:dup};/* 11.86 잔액·시각이 다르면 같은 금액의 다른 보험 */
 const free=o=>!cfV(o.id,o.ym),sn=o=>w.lb&&insLastN(o.id)===w.lb?0:1,ex=[...K,...U].filter(o=>free(o)&&o.a===w.amt).sort((a,b)=>sn(a)-sn(b)||(U.includes(a)-U.includes(b))||a.gap-b.gap)[0];if(ex)return{o:ex,ym:ex.ym};
 /* 11.87 거래 이름으로 기억(사용자 2026-12-29: 실비는 갱신 때 크게 오를 수 있음): 지난달에 확인한 이름(cf.n, '123우'·'OO통합001')이나 '결제 알림 사용처'에 적은 이름이 이 보험 하나와만 맞으면 금액이 크게 달라도(3배까지) 그 보험.
    이름이 다른 보험 것으로 알려져 있으면(oth) 금액이 비슷해도 바로 넣지 않고 물어봄 */
 const lbOf=o=>!!w.lb&&(insLastN(o.id)===w.lb||kwOf({id:o.id,...o.x},false).includes(kwN(w.lb))),LB=new Set(K.filter(lbOf).map(o=>o.id)),lo=LB.size===1?K.filter(o=>LB.has(o.id)&&free(o)&&o.a>0&&w.amt<=o.a*3&&w.amt>=o.a/3).sort((a,b)=>a.gap-b.gap)[0]:null;if(lo)return{o:lo,ym:lo.ym,q:true};
 const oth=o=>/우$/.test(w.lb||'')&&/우$/.test(insLastN(o.id))&&!lbOf(o);
 // 11.85 보험사가 같고 1,000원 이하로 다르면(갱신형·비갱신형 모두) 그 보험으로 넣고 한 번 물어봄(갱신으로 보지는 않음)
 const sm=K.filter(o=>free(o)&&o.a>0&&Math.abs(w.amt-o.a)<=Math.min(INSSM,o.a*0.1)).sort((a,b)=>sn(a)-sn(b)||Math.abs(a.a-w.amt)-Math.abs(b.a-w.amt)||a.gap-b.gap)[0];if(sm)return{o:sm,ym:sm.ym,q:true};
 const fz=K.filter(o=>free(o)&&!oth(o)&&fxRen(o.x)&&o.a>0&&Math.abs(w.amt-o.a)<=o.a*(renIs(o.x,o.ym)?0.3:0.1)).sort((a,b)=>Math.abs(a.a-w.amt)-Math.abs(b.a-w.amt)||a.gap-b.gap)[0];
 if(fz)return{o:fz,ym:fz.ym,q:true};
 // 11.21 합산 출금(여러 건 통합·'보험 0 0 N건'): 같은 보험사 몇 건의 합계와 같으면 모두 확인
 const F=K.filter(free).slice(0,12),sub=[];for(let m=1;m<(1<<F.length);m++){const S=F.filter((o,i)=>m>>i&1);if(S.length>1&&new Set(S.map(o=>o.ym)).size===1){const x=Math.abs(S.reduce((t,o)=>t+o.a,0)-w.amt);if(!x)return{o:S[0],ym:S[0].ym,multi:S};if(x<=INSSM)sub.push([x,S])}}
 if(sub.length){sub.sort((a,b)=>a[0]-b[0]);if(sub.length===1||sub[0][0]<sub[1][0]){const S=sub[0][1];return{o:S[0],ym:S[0].ym,multi:S,dx:w.amt-S.reduce((t,o)=>t+o.a,0)}}}// 11.85 합계가 1,000원 이하로 다르면(가장 가까운 묶음이 하나일 때만)
 // 11.87 갱신으로 크게 올랐을 수 있는 것: '못 찾았어요' 대신 같은 보험사 중 어느 보험인지 물어봄(갱신형 5배까지, 비갱신형은 뺌)
 const A=K.filter(o=>free(o)&&fxRen(o.x)&&o.a>0&&w.amt<=o.a*5&&w.amt>=o.a/3).sort((a,b)=>oth(a)-oth(b)||Math.abs(a.a-w.amt)-Math.abs(b.a-w.amt)||a.gap-b.gap),A1=A.filter((o,i)=>A.findIndex(p=>p.id===o.id)===i);
 return{none:true,n:K.length,...(A1.length?{ask:A1}:{})}}
// 저장할 결제 확인 목록 [[고정비 id, 달, 값]]
const insUpd=(w,date,h)=>(h.multi||[h.o]).map(o=>[o.id,o.ym,insCfV(h.multi?{...w,amt:o.a,mt:w.amt}:w,date,h,!!h.multi)]);
const INSSM=1000,cfBH=w=>({...(w.b!=null?{bl:w.b}:{}),...(w.h?{h:w.h}:{}),...(w.mt?{mt:w.mt}:{})});
const insCfV=(w,date,h,mt)=>({d:date,a:w.amt,s:(w.lb||w.to||'통장')+' 자동이체'+(mt?' (합산 출금'+(h.dx?' · 합계 '+(h.dx>0?'+':'')+won(h.dx).replace(/^-/,'−')+' 차이':'')+')':''),b:1,...(w.lb?{n:w.lb}:{}),...cfBH(w),...(h.q?{q:1}:{})});
const insWMsg=(w,h)=>h.multi?'✓ '+h.multi.map(o=>fxNm(o.id)).join(' · ')+' 합산 '+won(w.amt)+' 통장 출금 확인'+(h.dx?' · 정해 둔 합계와 '+won(Math.abs(h.dx))+' 달라요':''):'✓ '+fxNm(h.o.id)+' '+won(w.amt)+' 통장 출금 확인'+(h.q?' · 정해 둔 '+won(h.o.a)+'과 달라요':'');
/* 11.86 통장 출금 → 고정비 전체(사용자 2026-12-29: 고정비를 추가·삭제하면 인식도 저절로, 학원비처럼 금액이 올라도). 그때그때 fxList에서 찾으므로 정해 둔 목록이 없음.
   ① 이름: '결제 알림 사용처'·항목 이름·통신사, 또는 지난달에 확인한 거래 이름(cf.n) → 금액이 ±30% 안이면 바로 확인(다르면 q → 위쪽 '금액이 바뀌었어요'), 더 다르면 물어봄
   ② 이름을 모르면 금액이 같고 납부일 ±5일일 때: 업종이 같으면 확인, 모르면 물어봄. 업종만 같고 금액이 비슷하면(값이 오른 첫 달) 물어봄
   카드·청주페이로 내는 것, 관리비처럼 직접 확정하는 것(va)은 뺌. 보험은 insHitW가 먼저, 여기선 이름이 맞을 때만. 안 맞는 출금은 지출로 넣지 않고 버림 */
const WDASK='통장 출금이 어느 고정비인지 골라 주세요',bkKey=n=>kwN(n).replace(/\d+/g,'');
function wdNm(t,amt){const n=wN(unInv(t)).replace(/입출금/g,'').split('\n').map(l=>l.replace(/잔액.*$/,'').replace(/\[[^\]]*\]|KB\s*스타뱅킹|KB\s*국민은행|국민은행/gi,' ').replace(/\d{1,2}[\/.]\d{1,2}(?=\s|$)|\d{1,2}월\s*\d{1,2}일|\d{1,2}:\d{2}(:\d{2})?/g,' ').replace(/[\d*]+-[\d*\-]+/g,' ')
  .replace(/-?\d{1,3}(,\d{3})+\s*원?|\d+\s*원/g,' ').replace(new RegExp('(?<!\\d)'+amt+'(?!\\d)','g'),' ').replace(/[가-힣]+\*[가-힣*]*\s*(고객)?(님|회원님)?|[가-힣]{2,4}\s*(고객)?님/g,' ')
  .replace(/(?:스마트폰|(?<![가-힣A-Za-z])인터넷|자동|지로|CMS|대체|타행|당행|전자금융|폰뱅킹|오픈뱅킹|오픈|공동망|펌뱅킹|펌|FBS|\s)*(?:출금|이체|납부)(?:되었습니다|됐습니다|완료)?/gi,' ').replace(/(?<![A-Za-z가-힣])(CMS|FBS|지로)(?![A-Za-z가-힣])/gi,' ').replace(/[:：|·,]/g,' ').replace(/\s+/g,' ').trim()).filter(l=>/[A-Za-z가-힣]/.test(l));return(n.pop()||'').slice(0,30)}
function bkHit(t,date){const w=parseWdr(t);if(!w||/체크|승인|취소|예정|이벤트|광고|한도/.test(t))return null;const nm=wdNm(t,w.amt),key=bkKey(nm),ok=key.length>=2,ym0=date.slice(0,7),C=[];w.nm=nm;
 [prevYm(ym0),ym0,ymAdd(ym0,1)].forEach(ym=>fxList(ym).forEach(({it,v})=>{const x=D[it.id];if(!x||x.g==='card'||x.va||pcOf(it,ym)||lpOf(it,ym))return;const gap=Math.abs(dd(date,dueOf(ym,v.d)));if(gap>10)return;
  const kn=ok&&Object.values(x.cf||{}).some(c=>c&&c.b&&c.n&&bkKey(c.n)===key);C.push({id:it.id,x:it,a:v.a,d:v.d,ym,gap,nm:kn||(ok&&nmHit(it,nm,false)),no:ok&&(x.kx||[]).includes(key),ins:fkOf(x)==='ins',kin:fxKin({id:it.id,x:it},nm)})}));
 const dup=C.find(o=>{const c=cfV(o.id,o.ym);return c&&!cfHand(c)&&c.a===w.amt&&Math.abs(dd(c.d,date))<=(c.b?0:1)&&(c.b?bkKey(c.n||'')===key&&wdSame({b:c.bl,h:c.h},w):o.nm||o.gap<=5)});if(dup)return{dup:true,o:dup,w};
 const free=o=>{const c=cfV(o.id,o.ym);return!c||cfHand(c)&&amtNear(c.a,w.amt)},near=(a,b)=>(a.a!==w.amt)-(b.a!==w.amt)||Math.abs(a.a-w.amt)-Math.abs(b.a-w.amt)||a.gap-b.gap,F=C.filter(o=>free(o)&&o.a>0),hit=o=>({o,ym:o.ym,q:o.a!==w.amt&&!o.x.ls,w});
 const N=F.filter(o=>o.nm).sort(near);if(N[0]&&amtNear(N[0].a,w.amt))return hit(N[0]);
 const E=F.filter(o=>!o.nm&&!o.ins&&!o.no&&o.gap<=5&&o.kin!=='n'),X=E.filter(o=>o.a===w.amt).sort(near),y=X.find(o=>o.kin==='y');if(y)return hit(y);
 const A=[...N.filter(o=>!o.no&&w.amt<=o.a*3&&w.amt>=o.a/3),...X,...E.filter(o=>o.kin==='y'&&o.a!==w.amt&&amtNear(o.a,w.amt)).sort(near)];return A.length?{ask:A,w}:null}
const bkCf=(h,o,date,ck)=>({d:date,a:h.w.amt,s:h.w.nm||'통장 출금',b:1,...(bkKey(h.w.nm).length>=2?{n:h.w.nm}:{}),...cfBH(h.w),...(o.a!==h.w.amt&&!o.x.ls?{q:1}:{}),...(ck?{ck:1}:{})});
const bkMsg=(h,o)=>'✓ '+fxNm(o.id)+' '+won(h.w.amt)+' 통장 출금 확인'+(o.a!==h.w.amt?' · 정해 둔 '+won(o.a)+'과 달라요':'');
const cfPut=(id,ym,v)=>{const o=D[id];if(o)D[id]={...o,cf:{...(o.cf||{}),[ym]:v}}};// 서버에서 돌아오기 전에 다음 알림이 비교할 수 있게(같은 금액 2건이 이어서 올 때)
/* 11.90 통장 출금 알림을 어떻게 할지(자동 수신·붙여넣기가 같이 씀): card 카드값 / ins 보험 확인 / bk 고정비 확인 / ask 어느 고정비인지 물어봄 / dup 이미 확인 / why 보류 이유 / drop 고정비 아님(넣지 않음) */
function wdPlan(t,day){const cw=parseCdW(t,day);if(cw)return{k:'card',cw};const w=parseWdr(t),date=(w&&w.date)||day,i=w&&w.co.length?insHitW(w,date):null;
 if(i&&i.dup)return{k:'dup',date};if(i&&!i.none)return{k:'ins',w,h:i,date};
 const b=w&&bkHit(t,date);if(b)return b.ask?{k:'ask',date}:b.dup?{k:'dup',date}:{k:'bk',h:b,date};
 if(w&&w.co.length)return i&&i.ask?{k:'ask',date}:{k:'why',date,why:'보험 출금('+w.co[0]+' '+won(w.amt)+')인데 맞는 보험 고정비를 못 찾았어요'};
 return w&&/보험|생명|라이프|화재|손해|손보|해상|공제/.test(wN(t))?{k:'why',date,why:'보험료 출금 같은데 어느 보험사인지 못 읽었어요'}:{k:'drop',date}}
// 보류한 출금 다시 보기: 보험사가 있으면 보험부터
function wdLook(t,date){const w=parseWdr(t);if(w&&w.co.length){const i=insHitW(w,date),iw={...w,nm:w.lb||w.to};if(i&&i.dup)return{dup:true,w:iw};const A=i&&(i.ask||(i.o&&!i.multi?[i.o]:null));if(A)return{ask:A,w:iw,ins:true}}return bkHit(t,date)}
function bkSave(h,o,date){if(h.ins){const x=D[o.id];persist(o.id,{...x,cf:{...(x.cf||{}),[o.ym]:{...insCfV(h.w,date,{q:o.a!==h.w.amt}),ck:1}}});toast(bkMsg(h,o)+(h.w.lb?' · 거래 이름을 기억했어요':''));return}const x=D[o.id],key=bkKey(h.w.nm),y={...x,cf:{...(x.cf||{}),[o.ym]:bkCf(h,o,date,1)}};if((x.kx||[]).includes(key))y.kx=x.kx.filter(k=>k!==key);persist(o.id,y);toast(bkMsg(h,o)+(key.length>=2?' · 다음 달부터 알아서 확인해요':''))}
// 통장 출금 한 줄: 어느 고정비인지 고르기(위쪽 알림·붙여넣기가 같이 씀, done=고른 뒤 할 일). '아니에요'면 그 이름은 다시 묻지 않음(f.kx)
function wdRow(text,date,done){const p=parseWdr(text)||{},h=wdLook(text,date),A=h&&!h.dup?h.ask||[h.o]:[],nm=h?h.w.nm:wdNm(text,p.amt),r=mk('div','arow'),s=mk('span','',date.slice(5).replace('-','/')+' '+(nm||'통장 출금')+' '+won(p.amt||0));
  s.appendChild(mk('small','',A.length===1?fxNm(A[0].id)+' '+won(A[0].a)+' 결제인가요?':A.length?'어느 고정비인가요?':'이미 확인했거나 맞는 고정비가 없어요'));r.appendChild(s);
  const btn=(t,f)=>{const b=mk('button','',t);b.onclick=f;r.appendChild(b)},no=()=>{const k=bkKey(nm);if(!h.ins&&k.length>=2)new Set(A.map(o=>o.id)).forEach(i=>persist(i,{...D[i],kx:[...(D[i].kx||[]).filter(v=>v!==k),k].slice(-10)}));done();toast('고정비가 아닌 출금이라 넣지 않았어요.')},yes=o=>{bkSave(h,o,date);done()};
  if(!A.length)btn('지우기',done);else if(A.length===1){btn('맞아요',()=>yes(A[0]));btn('아니에요',no)}
  else{const e=mk('select');e.style.width='auto';e.style.maxWidth='55%';[['','고정비 고르기'],...A.map((o,i)=>[String(i),fxNm(o.id)+' '+won(o.a)]),['-','고정비 아님']].forEach(([v,t])=>{const o=mk('option','',t);o.value=v;e.appendChild(o)});e.onchange=()=>{if(e.value==='-')no();else if(e.value)yes(A[+e.value])};r.appendChild(e)}
  return r}
// 위쪽 알림: 어느 고정비인지 모르는 출금
function rWdrAl(){if(!loaded||(view!=='led'&&view!=='sch')||verOld())return;const G={};revDocs.forEach(d=>{const m=d.data();if(m.why!==WDASK)return;const k=kwN(m.text);(G[k]=G[k]||{m,refs:[]}).refs.push(d.ref)});const L=Object.values(G);if(!L.length)return;
 const w=mk('div','alert');w.appendChild(mk('b','','🏦 통장에서 빠진 돈이 고정비인지 봐 주세요 '+L.length+'건'));
 L.forEach(({m,refs})=>w.appendChild(wdRow(m.text,(parseWdr(m.text)||{}).date||inbDay(m),()=>refs.forEach(f=>f.delete().catch(e=>toast('지우지 못했어요: '+(e.code||e.message)))))));$('#alerts').appendChild(w)}
// 금액이 달랐던 고정비 → 새 금액을 기준으로(그 달부터 가격 이력 추가, 이전 달 금액은 그대로). ry=몇 년 주기(처음 물어볼 때)
// 11.85 rn=갱신으로 확인함 → 그때만 그 달을 갱신 시점(ins.rm)으로. 작은 차이·'새 금액만'은 금액만 고침
function insNewAmt(fid,ym,a,ry,rn){const f=D[fid];if(!f)return;const o=JSON.parse(JSON.stringify(f)),v=curV(o,ym)||o.h[0];o.h=(o.h||[]).filter(x=>x.f!==ym);o.h.push({f:ym,d:v?v.d:1,a});o.h.sort((x,y)=>x.f<y.f?-1:1);
 if(o.cf&&o.cf[ym]&&typeof o.cf[ym]==='object')delete o.cf[ym].q;const g=o.gs&&D[o.gs],ren=o.g==='ins'&&fxRen(o)&&!!rn,I={...((g&&g.ins)||o.ins||{})};if(ren){if(ry)I.ry=ry;if(!I.r)I.r='갱신';I.rm=ym;o.ins=I}persist(fid,o);
 if(g){const g2={...g};if(ren)g2.ins=I;if(ym<=TD().slice(0,7))g2.amt=a;if(ren&&rvWant(g2)&&g2.rv)subRv(g2,g2.rv);persist(o.gs,g2)}}// 11.37 갱신형이 아니면(통신비·구독·비갱신 보험 등) 금액만 고침
function insKeep(fid,ym){const f=D[fid];if(!f||!f.cf||!f.cf[ym])return;const o={...f,cf:{...f.cf,[ym]:{...f.cf[ym],ok:1}}};delete o.cf[ym].q;persist(fid,o)}
/* 11.37 고정비 금액 바뀜 확인(사용자 2026-12-20: 고정비가 제대로 빠졌는지·가격이 올랐는지 보는 게 목적) — 통장 자동이체·카드·청주페이로 낸 고정비 모두.
   결제 확인(cf[ym])의 실제 금액이 그 달 고정비 금액과 다르면 '새 금액으로 바꿀까요?' → 확인하면 그 달부터 새 금액(지난 달은 그대로), '이번 달만'은 ok:1. 카드 항목·대출 연동·직접 확인(m)은 뺌 */
function rInsChgAl(){if(!loaded)return;const t=TD().slice(0,7),L=[];by('f').forEach(i=>{const f=D[i];if(!f||f.g==='card'||f.ls||f.va||!f.cf)return;[prevYm(t),t,ymAdd(t,1)].forEach(ym=>{const c=f.cf[ym],v=curV(f,ym);if(c&&typeof c==='object'&&c.a>0&&!c.ok&&!c.m&&v&&c.a!==v.a&&ym>=f.st&&(!f.en||ym<=f.en))L.push({i,ym,c})})});if(!L.length)return;
 const w=mk('div','alert icg');w.appendChild(mk('b','','🔁 고정비 금액이 바뀌었어요 '+L.length+'건'));
 L.forEach(({i,ym,c})=>{const f=D[i],v=curV(f,ym)||{a:0},isR=f.g==='ins'&&fxRen(f),ry=isR?+fxInsI(f).ry||0:1,ren=isR&&renIs(f,ym),r=mk('div','arow');
  // 11.85 1,000원 이하 차이는 갱신으로 보지 않음(갱신 시점을 잘못 저장하지 않게) · 갱신 시점을 모르면 짐작하지 않고 물어봄
  const sml=Math.abs(c.a-v.a)<=INSSM,R=isR&&!sml,nx=R&&ry?renNext(f,ym):'';
  const s=mk('span','',fxNm(i)+' '+won(v.a)+' → '+won(c.a));s.appendChild(mk('small','',' '+mmOf(ym)+'월 · '+(!R?(sml?won(Math.abs(c.a-v.a))+' '+(c.a>v.a?'많이':'적게')+' 빠졌어요':(c.a>v.a?'가격이 올랐어요':'가격이 내렸어요'))+' · 새 금액으로 바꿀까요?':!ry?'갱신이면 몇 년 주기인가요?':ren?ry+'년 갱신 달이에요':nx?'갱신 달('+nx.replace('-','.')+')이 아닌데 바뀌었어요':ry+'년 갱신형이에요 · 이번에 갱신됐나요?')));r.appendChild(s);
  const btn=(tx,fn)=>{const b=mk('button','',tx);b.onclick=fn;r.appendChild(b)};
  const nw=rn=>()=>{insNewAmt(i,ym,c.a,0,rn);toast('새 금액 '+won(c.a)+'으로 바꿨어요('+mmOf(ym)+'월부터).'+(rn&&ry?' 다음 갱신 '+ymAdd(ym,ry*12).replace('-','.'):''))};
  if(!R)btn('새 금액으로',nw(false));
  else if(!ry)[1,3,5,10].forEach(y=>btn(y+'년',()=>{insNewAmt(i,ym,c.a,y,true);toast(y+'년마다 갱신으로 저장했어요. '+ymAdd(ym,y*12).replace('-','.')+'에 다시 확인할게요.')}));
  else if(ren)btn('새 금액으로',nw(true));
  else{btn('갱신됐어요',nw(true));btn('새 금액만',nw(false))}
  if(!isR&&c.a<v.a&&ptYm(i,ym)===ym)btn('나머지는 포인트',()=>ptSet(i,ym,v.a-c.a));/* 11.63 */
  btn('이번 달만',()=>{insKeep(i,ym);toast('이번 달만 '+won(c.a)+'으로 두고 기준 금액은 그대로예요.')});w.appendChild(r)});$('#alerts').appendChild(w)}
