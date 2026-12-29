/* 설정에서 바꿀 수 있는 목록(11.88): 가족 구성원·지출/수입 분류·가게별 분류 규칙·알아보는 이름(카드사·보험사·지역화폐)·월급 나누는 기준·카드 마감 기준.
   모두 앱 자료 zCfg에 저장하고, 아무것도 안 바꾸면 예전에 코드에 적혀 있던 것과 똑같음.
   기록에는 늘 k(처음 이름)가 저장되고 화면에는 nm(지금 이름)만 보임 → 이름을 바꿔도 지난 기록은 안 고침 */

/* zCfg에서 만드는 값을 보통 변수처럼 씀: 설정이 바뀔 때(문서가 새 것으로 바뀔 때)만 다시 만듦 */
function cfgVar(name,make){let at,v,ok=false;Object.defineProperty(window,name,{get(){const z=D['zCfg'];if(!ok||at!==z){v=make(z||{});at=z;ok=true}return v}})}
const cfgSet=(o,msg)=>{persist('zCfg',{...cfgGet(),...o});if(msg)toast(msg)};
const cfgArr=a=>(Array.isArray(a)?a:[]).filter(x=>x&&typeof x==='object');
const reE=s=>String(s).trim().replace(/[.*+?^${}()|[\]\\\/]/g,'\\$&').replace(/\s+/g,'\\s*');
/* 저장된 목록(순서·이름·숨김) + 거기 없는 기본 항목 */
function cfgMerge(base,saved){const L=[],seen=new Set();cfgArr(saved).forEach(x=>{if(typeof x.k!=='string'||!x.k||seen.has(x.k))return;seen.add(x.k);L.push({...base.find(b=>b.k===x.k),...x,nm:String(x.nm||x.k)})});
 base.forEach(b=>{if(!seen.has(b.k))L.push({...b})});return L}
/* 받침에 맞는 '이/가' */
const jsI=w=>{const c=String(w).charCodeAt(String(w).length-1);return c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28?'이':'가'};

/* ── 가족: zCfg.fam=[{k,nm,r,h}] r='a' 어른(받은 돈은 기타수입) | 'b' 어른(받은 돈은 별도수입) | 'c' 아이(늘 별도수입 + 통장 누적), h=숨김 ── */
const FAM0=[{k:'아빠',nm:'아빠',r:'a',c:'#2563EB'},{k:'엄마',nm:'엄마',r:'b',c:'#DB2777'},{k:'큰딸',nm:'큰딸',r:'c',c:'#059669'},{k:'작은딸',nm:'작은딸',r:'c',c:'#EA580C'}],
 FAMR=[['a','어른 · 생활비'],['b','어른 · 별도'],['c','아이']],WPAL=['#7C3AED','#0D9488','#CA8A04','#4F46E5','#E11D48','#0284C7'];
cfgVar('FAM',z=>{let n=0;return cfgMerge(FAM0,z.fam).map(x=>({...x,r:/^[abc]$/.test(x.r)?x.r:'a',c:x.c||WPAL[n++%WPAL.length]}))});
cfgVar('WHO',()=>FAM.map(x=>x.k));// 모두(숨긴 사람도 — 지난 기록 묶기·순서용)
cfgVar('WHOV',()=>FAM.filter(x=>!x.h).map(x=>x.k));// 고르는 버튼에 보일 사람
cfgVar('KIDS',()=>FAM.filter(x=>x.r==='c').map(x=>x.k));
cfgVar('OWN_TO',()=>FAM.filter(x=>x.r!=='a').map(x=>x.k));
cfgVar('WHOC',()=>Object.fromEntries(FAM.map(x=>[x.k,x.c])));
cfgVar('BTO',z=>WHOV.includes(z.bto)?z.bto:WHOV.includes('아빠')?'아빠':WHOV[0]||'아빠');// 은행 입금의 받은 사람(기본)
const whoNm=k=>{const x=FAM.find(y=>y.k===k);return x?x.nm:k||''};
const whoKey=v=>{const x=FAM.find(y=>y.nm===v||y.k===v);return x?x.k:v};

/* ── 분류: zCfg.cats={out:[{k,nm,ic,h}],in:[{k,nm,w,h}]} w=임금에 넣음. '미분류'는 늘 맨 끝, '미분류'·'기타'는 숨길 수 없음 ── */
const CATS0={out:[['식비','🍚','#F97316'],['생활·쇼핑','🛒','#DB2777'],['가전·가구','🛋️','#0D9488'],['교통·차량','🚗','#2563EB'],['주거·통신','🏠','#6366F1'],['보험','🛡️','#D97706'],['대출','🏦','#64748B'],['의료','💊','#E11D48'],['교육','📚','#4F46E5'],['여가·여행','✈️','#16A34A'],['경조사','💌','#C026D3'],['기타','📦','#78716C'],['미분류','❔','#9CA3AF']].map(([k,ic,c])=>({k,nm:k,ic,c})),
 in:['급여','초과근무수당','출장비','명절보너스','평가급','소급분','복지포인트','아동수당','용돈','경조사','부수입','기타'].map((k,i)=>({k,nm:k,w:i<7}))};
const CPAL=['#0891B2','#65A30D','#9333EA','#B45309','#BE123C','#047857','#1D4ED8','#A21CAF'],catKeep=k=>k==='미분류'||k==='기타';
cfgVar('CATS',z=>{const c=z.cats||{};let n=0;const fix=L=>L.map(x=>catKeep(x.k)?{...x,h:false}:x),o=fix(cfgMerge(CATS0.out,c.out)).map(x=>({...x,ic:x.ic||'🏷️',c:x.c||CPAL[n++%CPAL.length]}));
 return{out:[...o.filter(x=>x.k!=='미분류'),...o.filter(x=>x.k==='미분류')],in:fix(cfgMerge(CATS0.in,c.in))}});
cfgVar('LC',()=>({out:CATS.out.map(x=>x.k),in:CATS.in.map(x=>x.k)}));// 모두(숨긴 것도)
cfgVar('LCV',()=>({out:CATS.out.filter(x=>!x.h).map(x=>x.k),in:CATS.in.filter(x=>!x.h).map(x=>x.k)}));// 고르는 곳에 보일 것
cfgVar('CATC',()=>Object.fromEntries(CATS.out.map(x=>[x.k,x.c])));
cfgVar('CATI',()=>Object.fromEntries(CATS.out.map(x=>[x.k,x.ic])));
cfgVar('WAGE',()=>CATS.in.filter(x=>x.w).map(x=>x.k));
const catNm=(k,t)=>{const x=CATS[t==='in'?'in':'out'].find(y=>y.k===k);return x?x.nm:k||''};
const catX=x=>catNm(x.cat,x.type);
const catOn=k=>CATS.out.some(x=>x.k===k&&x.h)?'':k;// 저절로 고른 분류가 숨긴 것이면 '' → 미분류
/* 분류 고르는 칸 채우기. 숨겼거나 지운 분류로 저장된 옛 내역을 열어도 값이 안 바뀌게 setC가 그 줄만 더함 */
const optC=(k,t)=>{const o=mk('option','',catNm(k,t));o.value=k;return o};
const fillC=(S,t,skip)=>S.replaceChildren(...LCV[t].filter(k=>!skip||!skip.includes(k)).map(k=>optC(k,t)));
function setC(v,S,t){S=S||$('#c');if(v&&![...S.options].some(o=>o.value===v))S.appendChild(optC(v,t||lt));S.value=v||''}

/* ── 가게별 분류 규칙: zCfg.sr=[{w:가게 이름 글자,c:분류,x:1이면 이름이 똑같을 때만}] — '매번 확인'·지난번 분류보다 먼저 ── */
cfgVar('RULES',z=>cfgArr(z.sr).filter(r=>r.w&&r.c).map(r=>({...r,q:kwN(r.w)})).filter(r=>r.q).sort((a,b)=>(b.x?1:0)-(a.x?1:0)||b.q.length-a.q.length));
const shopRule=shop=>{if(!RULES.length)return'';const s=kwN(unInv(shop)),r=RULES.find(r=>r.x?s===r.q:s.includes(r.q));return r?catOn(r.c):''};

/* ── 알아보는 이름 더하기: zCfg.nmx={card:[{w,k,nm,d}],ins:[{w,to}],lp:[글자],lpn:화면 이름,bk:[KB 말고 쓰는 은행 이름]} ── */
const strs=a=>(Array.isArray(a)?a:[]).filter(x=>typeof x==='string'&&x.trim());
cfgVar('NMX',z=>{const n=z.nmx||{};return{card:cfgArr(n.card).filter(x=>x.w&&x.k),ins:cfgArr(n.ins).filter(x=>x.w),lp:strs(n.lp),bk:strs(n.bk),lpn:String(n.lpn||'')}});
cfgVar('LPS',()=>['청주페이','지역화폐','지역사랑상품권',...NMX.lp.map(reE)].join('|'));
cfgVar('LOCALPAY',()=>new RegExp(LPS));// 10.65 청주페이 같은 지역화폐는 카드 청구에 안 들어가게(현금처럼)
/* 입금 알림에서 은행 이름을 보낸 사람으로 읽지 않게 지울 글자(KB는 parseDep에 이미 있음) */
cfgVar('BKRE',()=>NMX.bk.length?new RegExp('(?:'+NMX.bk.map(reE).join('|')+')(?:\\s*(?:은행|뱅크|뱅킹|알림))*','gi'):null);
cfgVar('LPN',()=>NMX.lpn||'청주페이');

/* ── 월급·수당 나누는 기준: 금액은 zCfg.ir(js/cards.js IR), 날짜·달은 zCfg.iw ── */
const IW0={a:15,b:25,h:25,p:[10,11],s:[12,1],oa:26,ob:7};// 급여일 a~b일, 명절 h일 전부터, 평가급 달 p, 소급분 달 s, 초과근무수당 oa일~다음 달 ob일
cfgVar('IW',z=>({...IW0,...(z.iw||{})}));
/* 카드 마감(11.4): 결제월 며칠부터 물어볼지, 얼마까지는 같은 금액으로 볼지 — zCfg.clo={d,t} */
cfgVar('CLDAY',z=>{const d=+(z.clo||{}).d;return d>=1&&d<=28?d:19});
cfgVar('BILLTOL',z=>{const t=(z.clo||{}).t;return t!=null&&+t>=0?+t:1000});

/* ═══ 설정 화면 ═══ */
const cuSel=(L,v)=>{const s=mk('select');L.forEach(([k,t])=>{const o=mk('option','',t);o.value=k;s.appendChild(o)});s.value=v;return s};
const cuIn=(v,ph,max)=>{const i=mk('input');i.value=v||'';if(ph)i.placeholder=ph;i.maxLength=max||12;return i};
const cuBt=(t,f,c)=>{const b=mk('button',c||'',t);b.type='button';b.onclick=f;return b};
/* 이름 확인: 지금 이름·처음 이름 어느 쪽과도 겹치지 않게 */
function cuName(v,L,me,no){v=v.trim();if(!v)return'';if((no||[]).includes(v)||L.some(x=>x!==me&&(x.nm===v||x.k===v))){toast("'"+v+"'은(는) 이미 쓰는 이름이에요.");return''}return v}
/* 한 줄: 이름 고치기 · 위로 · 숨기기/꺼내기 · (새로 만든 것 중 기록이 없으면) 삭제 */
function cuRow(W,L,i,o){const x=L[i],r=mk('div','carw'+(x.h?' dim':'')),n=cuIn(x.nm,'',12);n.title='이름 (바꿔도 기록은 그대로)';
 n.onchange=()=>{const v=n.value.trim()===x.nm?'':cuName(n.value,L,x,o.no);if(!v){n.value=x.nm;return}x.nm=v;o.save(L,'이름을 바꿨어요. 지난 기록도 새 이름으로 보여요.')};
 r.append(...(o.pre?o.pre(x):[]),n,...(o.mid?o.mid(x):[]));
 const up=cuBt('↑',()=>{[L[i-1],L[i]]=[L[i],L[i-1]];o.save(L)},'cup');up.disabled=i===0;up.title='위로';r.appendChild(up);
 if(!(o.keep&&o.keep(x)))r.appendChild(cuBt(x.h?'꺼내기':'숨기기',()=>{if(!x.h&&o.canHide&&!o.canHide(x))return;x.h=!x.h;o.save(L,x.nm+(x.h?' 숨겼어요. 지난 기록은 그대로 있어요.':' 다시 꺼냈어요.'))}));
 if(!o.base.some(b=>b.k===x.k)&&!o.used(x)){const d=cuBt('삭제',()=>{if(!confirm(x.nm+' — 목록에서 지울까요? (기록 없음)'))return;L.splice(i,1);o.save(L,'지웠어요.')},'cdel');r.appendChild(d)}
 W.appendChild(r)}
const cuKeep=(x,ks)=>Object.fromEntries(ks.filter(k=>x[k]!==undefined&&x[k]!==false&&x[k]!=='').map(k=>[k,x[k]]));
const anyD=(ps,f)=>ps.split('').some(p=>by(p).some(i=>f(D[i])));

function rFam(){const W=$('#faml');if(!W)return;W.innerHTML='';const L=FAM.map(x=>({...x})),save=(A,m)=>cfgSet({fam:A.map(x=>cuKeep(x,['k','nm','r','h','c']))},m),no=['전체','가족','미지정'];
 $('#famst').textContent=WHOV.map(whoNm).join('·');
 L.forEach((x,i)=>cuRow(W,L,i,{save,no,base:FAM0,used:x=>anyD('tfmg',d=>d.to===x.k||d.who===x.k),canHide:()=>WHOV.length>1||(toast('한 명은 있어야 해요.'),false),
  mid:x=>{const s=cuSel(FAMR,x.r);s.title='받은 돈을 어떻게 셀지';s.onchange=()=>{x.r=s.value;save(L,'바꿨어요. 따로 고르지 않은 지난 입금도 이 기준으로 세요.')};return[s]}}));
 const ad=mk('div','carw cadd'),n=cuIn('','새 이름 (예: 막내)'),s=cuSel(FAMR,'c');
 ad.append(n,s,cuBt('추가',()=>{const v=cuName(n.value,L,null,no);if(!v){n.focus();return}save([...L,{k:v,nm:v,r:s.value}],v+' 추가했어요.')}));W.append(mk('div','nth','새 구성원'),ad)}

let catT2='out';
function rCats(){const W=$('#catl');if(!W)return;W.innerHTML='';const t=catT2,o=t==='out';$$('#catt button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));
 $('#catst').textContent='지출 '+(LCV.out.length-1)+' · 수입 '+LCV.in.length;
 const all=CATS[t].map(x=>({...x})),L=all.filter(x=>x.k!=='미분류'),save=(A,m)=>cfgSet({cats:{...((D['zCfg']||{}).cats||{}),[t]:A.map(x=>cuKeep(x,o?['k','nm','ic','c','h']:['k','nm','w','h']))}},m),
  used=x=>anyD('tfm',d=>d.cat===x.k&&(o?d.type!=='in':d.type==='in')||o&&d.sp&&(d.sp.c||[]).includes(x.k))||(o?RULES:incList()).some(r=>r.c===x.k);
 L.forEach((x,i)=>cuRow(W,L,i,{save,no:['미분류','전체'],base:CATS0[t],used,keep:x=>catKeep(x.k),
  pre:x=>{if(!o)return[];const c=cuIn(x.ic,'',8);c.className='cuic';c.title='그림 (이모지)';c.onchange=()=>{const v=c.value.trim();if(!v){c.value=x.ic;return}x.ic=v;save(L)};return[c]},
  mid:x=>o?[]:[mk('small','cuk',x.w?'임금':'기타')]}));
 const ad=mk('div','carw cadd'),n=cuIn('','새 분류 이름'),s=o?cuIn('🏷️','',8):cuSel([['','기타수입'],['w','임금']],'');if(o)s.className='cuic';
 const add=cuBt('추가',()=>{const v=cuName(n.value,L,null,['미분류','전체']);if(!v){n.focus();return}let k=v;while(CATMAP[k]||all.some(x=>x.k===k))k+='·';/* 옛 분류 이름과 같으면 불러올 때 바뀌므로 다른 k로 */
  save([...L,{k,nm:v,...(o?{ic:s.value.trim()||'🏷️'}:{w:s.value==='w'})}],v+' 분류를 추가했어요.')});
 ad.append(...(o?[s,n]:[n,s]),add);W.append(mk('div','nth','새 분류'),ad);rRules()}
$$('#catt button').forEach(b=>b.onclick=()=>{catT2=b.dataset.t;rCats()});

/* 가게별 분류: 위 = 내가 정한 규칙, 아래 = 앱이 기억하는 가게(지난번에 고른 분류). 아래에서 바꾸면 그 가게만의 규칙이 됨 */
const srSave=(L,m)=>{CATFIX.clear();cfgSet({sr:L.map(r=>cuKeep(r,['w','c','x']))},m)};
const catSel=v=>{const s=mk('select');fillC(s,'out',['미분류']);if(v)setC(v,s,'out');return s};
function rRules(){const W=$('#srl');if(!W)return;W.innerHTML='';const L=cfgArr((D['zCfg']||{}).sr).map(x=>({...x}));$('#srs').textContent=L.length?L.length+'개':'';
 if(!L.length)W.appendChild(mk('div','empty','아직 정한 규칙이 없어요.'));
 L.forEach((r,i)=>{const d=mk('div','carw'),s=catSel(r.c);s.onchange=()=>{r.c=s.value;srSave(L,r.w+' → '+catNm(r.c))};d.append(mk('span','cun',r.w+(r.x?'':' (들어간 곳 모두)')),s,cuBt('빼기',()=>{L.splice(i,1);srSave(L,r.w+' 규칙을 뺐어요.')}));W.appendChild(d)});
 rShops()}
function rShops(){const W=$('#shml');if(!W)return;W.innerHTML='';const q=kwN($('#shmq').value),A=Object.entries(shopMap()).filter(([k,v])=>v.type==='out'&&(!q||kwN(k).includes(q))).sort((a,b)=>a[0].localeCompare(b[0]));
 A.slice(0,q?60:20).forEach(([k])=>{const d=mk('div','carw'),c=guessCat(k),s=catSel(c),o=mk('option','',askShop(k)?'매번 확인':'미분류');o.value='';s.prepend(o);s.value=c;
  s.onchange=()=>{const L=cfgArr((D['zCfg']||{}).sr).filter(r=>!(r.x&&kwN(r.w)===kwN(k)));if(s.value)L.push({w:k,c:s.value,x:1});srSave(L,k+' → '+(s.value?catNm(s.value):'규칙 없음'))};d.append(mk('span','cun',k),s);W.appendChild(d)});
 if(!A.length)W.appendChild(mk('div','empty',q?'그 이름의 가게가 없어요.':'아직 기억하는 가게가 없어요.'));else if(A.length>W.children.length)W.appendChild(mk('div','tag','모두 '+A.length+'곳 중 '+W.children.length+'곳. 위에서 이름으로 찾아보세요.'))}
$('#shmq').oninput=()=>rShops();
$('#sra').onclick=()=>{const w=$('#srn').value.trim(),c=$('#src').value;if(kwN(w).length<2){toast('가게 이름을 두 글자 이상 적어 주세요.');$('#srn').focus();return}
 const L=cfgArr((D['zCfg']||{}).sr);if(L.some(r=>!r.x&&kwN(r.w)===kwN(w))){toast('이미 있는 규칙이에요. 위에서 고쳐 주세요.');return}$('#srn').value='';srSave([...L,{w,c}],w+'이(가) 들어간 가게 → '+catNm(c))};

/* 알아보는 이름 */
const nmxSave=(o,m)=>cfgSet({nmx:{...((D['zCfg']||{}).nmx||{}),...o}},m);
function rNames(){const W=$('#nmxl');if(!W)return;W.innerHTML='';
 const sec=(t,L,lb,del)=>{W.appendChild(mk('div','nth',t));const p=mk('div','pre');L.forEach((x,i)=>p.appendChild(cuBt(lb(x)+' ✕',()=>del(i))));if(L.length)W.appendChild(p)};
 const row=(...a)=>{const d=mk('div','carw cadd');d.append(...a);W.appendChild(d)};
 {const L=NMX.card;sec('카드사',L,x=>x.w+'카드'+(x.nm?'':' = '+coNm(x.k)),i=>{const x=L[i];if(x.nm&&(L.some((y,j)=>j!==i&&y.k===x.k)||anyD('tf',d=>d.cn===x.k||d.co===x.k))){toast('이 카드로 쓴 내역이 있어서 뺄 수 없어요.');return}nmxSave({card:L.filter((_,j)=>j!==i)},'뺐어요.')});
  const n=cuIn('','카드 이름',14),s=cuSel([['','새 카드사'],...CARDCO.map(c=>[c.k,'= '+c.nm])],'');row(n,s,cuBt('추가',()=>{const w=n.value.trim().replace(/\s*(체크)?\s*카드$/,'').trim();if(kwN(w).length<2){n.focus();toast('두 글자 이상 적어 주세요.');return}
   if(new RegExp('^(?:'+CNM+')$','i').test(w)){toast('이미 알아보는 카드사예요.');return}nmxSave({card:[...L,s.value?{w,k:s.value}:{w,k:'x'+Date.now().toString(36),nm:w+'카드',d:14}]},w+'카드를 알아봐요.'+(s.value?'':' 결제일은 카드 결제일에서 정해요.'))}))}
 {const L=NMX.ins;sec('보험사 (통장 출금·고정비 짝 찾기)',L,x=>x.w+(x.to?' = '+x.to:''),i=>nmxSave({ins:L.filter((_,j)=>j!==i)},'뺐어요.'));
  const n=cuIn('','찍히는 이름',14),s=cuSel([['','새 보험사'],...INSCO.filter(([k])=>!L.some(x=>x.w===k)).map(([k])=>[k,'= '+k])],'');row(n,s,cuBt('추가',()=>{const w=n.value.trim();if(kwN(w).length<2||/^[\d\s]+$/.test(w)){n.focus();toast('숫자 말고 두 글자 이상 적어 주세요.');return}
   if(insCos(w).length){toast('이미 알아보는 이름이에요.');return}nmxSave({ins:[...L,s.value?{w,to:s.value}:{w}]},w+'을(를) 보험사로 알아봐요.')}))}
 {const L=NMX.bk;sec('KB 말고 입금을 읽을 은행',L,x=>x,i=>nmxSave({bk:L.filter((_,j)=>j!==i)},'뺐어요.'));
  const n=cuIn('','은행 이름 (예: 예시은행)',14);row(n,cuBt('추가',()=>{const w=n.value.trim().replace(/\s*은행$/,'');if(kwN(w).length<2||L.includes(w)){n.focus();toast(L.includes(w)?'이미 있어요.':'두 글자 이상 적어 주세요.');return}nmxSave({bk:[...L,w]},w+' 입금 글도 읽어요. 휴대폰 앱의 \'읽을 은행 앱\'에도 적어 주세요.')}))}
 {const L=NMX.lp;sec('지역화폐',L,x=>x,i=>nmxSave({lp:L.filter((_,j)=>j!==i)},'뺐어요.'));
  const n=cuIn('','알림에 나오는 이름 (예: 예시페이)',14);row(n,cuBt('추가',()=>{const w=n.value.trim();if(kwN(w).length<3){n.focus();toast('세 글자 이상 적어 주세요.');return}if(LOCALPAY.test(w)){toast('이미 알아보는 이름이에요.');return}nmxSave({lp:[...L,w]},w+'은(는) 카드가 아니라 지역화폐로 넣어요.')}));
  const m=cuIn(LPN,'화면에 보일 이름',10);row(m,cuBt('화면 이름 저장',()=>{const v=m.value.trim();nmxSave({lpn:v==='청주페이'?'':v},'앱에서 '+(v||'청주페이')+'(으)로 보여요.')}))}}

/* 월급·수당 기준 */
const IWF=[['월급일',[['w','a','일부터'],['w','b','일까지']]],['출장비',[['r','t','원 이하']]],['초과근무수당',[['r','o','원 이상'],['w','oa','일부터'],['w','ob','일까지 (다음 달)']]],['명절보너스',[['w','h','일 전부터']]],['평가급',[['w','p','월 (쉼표로)']]],['소급분',[['w','s','월 (쉼표로)'],['r','b','원 이상']]],['큰 금액',[['r','g','원 이상 (월급 기록이 없을 때)']]]];
function rWage(){const W=$('#iwl');if(!W||W.contains(document.activeElement))return;W.innerHTML='';const R=IR();
 IWF.forEach(([t,F])=>{const r=mk('div','cuw');r.appendChild(mk('b','',t));const g=mk('div');F.forEach(([k,f,u])=>{const l=mk('label'),i=mk('input'),v=(k==='r'?R:IW)[f];i.dataset.k=k;i.dataset.f=f;i.type='text';i.inputMode=Array.isArray(v)?'text':'numeric';i.value=Array.isArray(v)?v.join(', '):k==='r'?fm(v):v;if(k==='r')i.className='cua';l.append(i,mk('span','',u));g.appendChild(l)});r.appendChild(g);W.appendChild(r)})}
$('#iwsv').onclick=()=>{const ir={...IR()},iw={...IW};let bad='';$$('#iwl input').forEach(i=>{const f=i.dataset.f,N=(i.value.replace(/(\d),(?=\d{3}(?!\d))/g,'$1').match(/\d+/g)||[]).map(Number);
  if(i.dataset.k==='r'){if(N.length!==1)bad='금액을 숫자로 적어 주세요.';ir[f]=N[0]}else if(Array.isArray(IW0[f])){if(N.some(m=>m<1||m>12))bad='달은 1~12로 적어 주세요.';iw[f]=N}
  else{if(N.length!==1||N[0]<1||N[0]>(f==='h'?60:31))bad='날짜를 확인해 주세요.';iw[f]=N[0]}});
 if(!bad&&iw.a>iw.b)bad='월급일은 앞 날짜가 더 빨라야 해요.';if(bad){toast(bad);return}document.activeElement&&document.activeElement.blur();cfgSet({ir,iw},'저장했어요. 다음 입금부터 이 기준으로 나눠요.');rWage()};
$('#iwrs').onclick=()=>{const c=cfgGet();delete c.iw;persist('zCfg',c);rWage();toast('날짜 기준을 처음 값으로 돌렸어요. 금액 기준은 그대로예요.')};

/* 카드 마감 기준 */
function rClo(){const a=$('#clod'),b=$('#clot');if(!a)return;if(!a.options.length)for(let d=1;d<=28;d++){const o=mk('option','',d+'일부터');o.value=d;a.appendChild(o)}
 const T=[0,300,500,1000,2000,3000,5000,10000];if(!T.includes(BILLTOL))T.push(BILLTOL);b.replaceChildren(...T.sort((x,y)=>x-y).map(t=>{const o=mk('option','',t?won(t)+'까지':'1원도 다르면');o.value=t;return o}));a.value=CLDAY;b.value=BILLTOL}
$('#clod').onchange=$('#clot').onchange=()=>cfgSet({clo:{d:+$('#clod').value,t:+$('#clot').value}},'카드 마감 기준을 바꿨어요.');

function rCustom(){rFam();rCats();rNames();rWage();rClo();const S=$('#src'),v=S.value;fillC(S,'out',['미분류']);if(v&&LCV.out.includes(v))S.value=v}
