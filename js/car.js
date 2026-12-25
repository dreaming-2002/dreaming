/* 차계부 탭(정비 기록·소모품 주기·차량 사진) */
let TC={'엔진오일':'#D97706','미션오일':'#DC2626','브레이크오일':'#7C3AED','타이어':'#2563EB','브레이크패드':'#0891B2','구동벨트':'#16A34A','점화플러그·코일':'#DB2777','기타':'#64748B'};
const CAR={'소나타':'<svg viewBox="0 0 220 90"><path d="M12 66V60C12 55 16 52 24 51L52 46C62 37 74 29 94 27H132C150 27 164 38 176 46L200 51C207 53 210 57 210 63V66Z" fill="#F4F7FF"/><path d="M71 44C79 36 89 31 99 31H128C140 31 150 39 158 46Z" fill="#7FA6E6"/><path d="M99 31V45M128 31V45" stroke="#F4F7FF" stroke-width="3"/><path d="M200 53L209 55V60L199 58Z" fill="#FFD65A"/><path d="M12 57L19 55V60L12 61Z" fill="#E5484D"/><circle cx="56" cy="67" r="13" fill="#141B30"/><circle cx="56" cy="67" r="6.5" fill="#C9D3EA"/><circle cx="166" cy="67" r="13" fill="#141B30"/><circle cx="166" cy="67" r="6.5" fill="#C9D3EA"/></svg>','i30':'<svg viewBox="0 0 220 90"><path d="M12 66V58C12 54 16 52 24 51L50 47C58 36 70 28 90 27H138C152 27 160 35 166 46L198 51C206 53 210 57 210 63V66Z" fill="#F4F7FF"/><path d="M62 45C68 36 78 31 91 31H136C146 31 152 37 158 46Z" fill="#7FA6E6"/><path d="M114 31V45" stroke="#F4F7FF" stroke-width="3"/><path d="M198 53L209 55V60L197 58Z" fill="#FFD65A"/><path d="M12 56L19 54V60L12 61Z" fill="#E5484D"/><circle cx="54" cy="67" r="13" fill="#141B30"/><circle cx="54" cy="67" r="6.5" fill="#C9D3EA"/><circle cx="164" cy="67" r="13" fill="#141B30"/><circle cx="164" cy="67" r="6.5" fill="#C9D3EA"/></svg>','투싼':'<svg viewBox="0 0 220 90"><path d="M12 70V52C12 46 16 43 22 42L46 40L58 25C62 21 66 20 72 20H150C158 20 162 23 166 29L174 42L198 47C206 49 210 53 210 59V70Z" fill="#F4F7FF"/><path d="M66 38L73 26H148C152 26 155 28 158 32L164 38Z" fill="#7FA6E6"/><path d="M110 26V38" stroke="#F4F7FF" stroke-width="3"/><path d="M72 17H150" stroke="#C9D3EA" stroke-width="3"/><path d="M199 50L209 52V58L198 56Z" fill="#FFD65A"/><path d="M12 54L19 52V59L12 60Z" fill="#E5484D"/><circle cx="58" cy="71" r="14" fill="#141B30"/><circle cx="58" cy="71" r="7" fill="#C9D3EA"/><circle cx="166" cy="71" r="14" fill="#141B30"/><circle cx="166" cy="71" r="7" fill="#C9D3EA"/></svg>'};
/* 11.56 정비 품목 아이콘(파란 선 그림, 없는 품목은 렌치). 품목마다 다른 색은 쓰지 않음 — 색은 시기 표시에만: 지남 빨강 / 곧(1,000km·30일 이내) 주황 / 여유 파랑 */
const CARI={'엔진오일':'<path d="M12 3s6 7 6 11.5a6 6 0 0 1-12 0C6 10 12 3 12 3z"/><path d="M9 15a3 3 0 0 0 3 3"/>',
'미션오일':'<circle cx="12" cy="12" r="3.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.2 2.2M16.2 16.2l2.2 2.2M18.4 5.6l-2.2 2.2M7.8 16.2l-2.2 2.2"/><circle cx="12" cy="12" r="6.6"/>',
'브레이크오일':'<path d="M7 9h10v9a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z"/><path d="M9.5 9V5h5v4M7 14h10"/>',
'타이어':'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v5M12 16v5M3 12h5M16 12h5"/>',
'브레이크패드':'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.2"/><path d="M15.5 4.5a8.5 8.5 0 0 1 0 15l-2-4a4.2 4.2 0 0 0 0-7z"/>',
'구동벨트':'<circle cx="7" cy="12" r="2"/><circle cx="17" cy="12" r="1.4"/><path d="M7 7.5l10 1a3.5 3.5 0 0 1 0 7l-10 1a4.5 4.5 0 0 1 0-9z"/>',
'점화플러그·코일':'<path d="M13 2.5L5.5 13.5H11l-1 8L18.5 10H13z"/>',
'와이퍼':'<path d="M3 15a12 12 0 0 1 18 0"/><path d="M12 20L6.5 9.5M12 20h.01"/><circle cx="12" cy="20" r="1.2"/>',
'배터리':'<rect x="3" y="7.5" width="18" height="12" rx="2"/><path d="M7 7.5V5M17 7.5V5M6.5 13h4M14 13h4M16 11v4"/>',
'에어컨필터':'<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5"/>',
'엔진 에어필터':'<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M8 5v14M12 5v14M16 5v14"/>',
'냉각수':'<path d="M10 13.5V5a2 2 0 0 1 4 0v8.5a4 4 0 1 1-4 0z"/><path d="M12 9v8M17 6h3M17 9.5h2"/>',
'연료필터':'<path d="M5 20V5a1.5 1.5 0 0 1 1.5-1.500h6A1.5 1.5 0 0 1 14 5v15M3.5 20h12M5 10h9M14 12h2a1.5 1.5 0 0 1 1.5 1.500V16a1.5 1.5 0 0 0 3 0V9L17.5 6"/>'},CARW='<path d="M14.5 6.500a4 4 0 0 1 5-3.500l-2.5 2.5 1.5 1.500L21 4.500a4 4 0 0 1-5.5 5L7 18a2 2 0 0 1-3-3l8.5-8.5"/>';
const carIc=t=>{const i=mk('i','ici');i.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+(CARI[t]||CARW)+'</svg>';return i};
const carSoon=x=>(x.rem!=null&&x.rem<=1000)||(x.dr!=null&&x.dr<=30);
/* car */
function rCar(){const L=by('c').map(i=>({id:i,...D[i]})).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:(a.odo||0)-(b.odo||0)),ym=TD().slice(0,7),yr=TD().slice(0,4);
 const mc=L.filter(x=>x.date.startsWith(ym)).reduce((s,x)=>s+x.amt,0);$('#cm').textContent=won(mc);
 const od=L.filter(x=>x.odo>0).map(x=>x.odo),dist=od.length>1?Math.max(...od)-Math.min(...od):0,tot=L.reduce((s,x)=>s+x.amt,0);
 const fu=L.filter(x=>x.kind==='주유'&&x.odo>0&&x.l>0);let ef='-';
 if(fu.length>1){const km=fu[fu.length-1].odo-fu[0].odo,lt=fu.slice(1).reduce((s,x)=>s+x.l,0);if(km>0&&lt>0)ef=(km/lt).toFixed(1)+' km/L'}
 $('#ce').textContent=ef;$('#cd').textContent=dist?fm(dist)+' km':'-';$('#ck').textContent=dist?won(tot/dist):'-';
 const cs={};L.filter(x=>x.date.startsWith(yr)).forEach(x=>{cs[x.kind]=(cs[x.kind]||0)+x.amt});const mx=Math.max(1,...Object.values(cs)),Cc=$('#cc');Cc.innerHTML='';
 Object.entries(cs).sort((a,b)=>b[1]-a[1]).forEach(([k,v])=>{const b=mk('div','bar'),t=mk('div','tr'),i=mk('i');i.style.width=(v/mx*100)+'%';t.appendChild(i);b.append(mk('span','',k),t,mk('span','',won(v)));Cc.appendChild(b)});
 if(!Object.keys(cs).length)Cc.appendChild(mk('div','empty','올해 기록이 없어요.'));
 const Cl=$('#cl');Cl.innerHTML='';if(!L.length)Cl.appendChild(mk('div','empty','+ 차계부 추가로 주유, 정비 기록을 남겨 보세요.'));
 L.slice().reverse().forEach(x=>{const r=mk('div','item'),w=mk('div','it');w.appendChild(mk('b','',x.kind));
  w.appendChild(mk('div','tag',[x.date.slice(2),x.odo?fm(x.odo)+'km':'',x.l?x.l+'L':'',x.memo].filter(Boolean).join(' · ')));w.onclick=()=>openSheet('car',x.id);r.append(w,mk('div','amt',won(x.amt)));Cl.appendChild(r)})}
let TAGS=['엔진오일','미션오일','브레이크오일','타이어','브레이크패드','구동벨트','점화플러그·코일','기타'];
let REF={'엔진오일':10000,'미션오일':60000,'브레이크오일':50000,'타이어':60000,'브레이크패드':50000,'구동벨트':100000,'점화플러그·코일':100000};
const TAGS0=TAGS.slice(),TC0={...TC},REF0={...REF},MO0={'엔진오일':12,'브레이크오일':24};
let REF2=REF,MO={...MO0},HID=[];
const TPAL=['#0EA5E9','#14B8A6','#F97316','#A855F7','#EC4899','#84CC16','#EAB308','#06B6D4','#F43F5E'];
const TPRE=[{n:'와이퍼',km:0,mo:12},{n:'배터리',km:0,mo:48},{n:'에어컨필터',km:15000,mo:12},{n:'엔진 에어필터',km:20000,mo:12},{n:'냉각수',km:40000,mo:24},{n:'타이어 위치교환',km:10000,mo:6},{n:'휠 얼라인먼트',km:20000,mo:0},{n:'연료필터',km:40000,mo:0}];
const addMo=(d,n)=>{const[a,b,c]=d.split('-').map(Number);return ymd(new Date(a,b-1+n,c))};
function applyCfg(){const c=D['zCfg']||{},it=c.items||[],ov=c.ov||{};
 TAGS=TAGS0.filter(t=>t!=='기타').concat(it.map(x=>x.n).filter(n=>!TAGS0.includes(n)),['기타']);
 TC={...TC0};REF={...REF0};MO={...MO0};it.forEach(x=>{TC[x.n]=x.c;REF[x.n]=x.km||0;MO[x.n]=x.mo||0});
 Object.keys(ov).forEach(t=>{if(ov[t].km!=null)REF[t]=ov[t].km;if(ov[t].mo!=null)MO[t]=ov[t].mo});HID=c.hid||[]}
/* 11.70 직접 정한 km 주기인지: 정했으면 기록 평균보다 먼저 씀(사용자가 고친 값이 안 쓰이던 것). k=km 칸을 직접 고침 표시.
   k가 없는 예전 자료는 개월만 고쳐도 km가 함께 저장됐으므로 기본값·추천값과 다를 때만 직접 정한 것으로 봄 */
function kmOwn(t){const c=D['zCfg']||{},it=(c.items||[]).find(x=>x.n===t),o=it||(c.ov||{})[t];return !!o&&(!!o.k||(it?o.km>0&&o.km!==(TPRE.find(p=>p.n===t)||{}).km:o.km!=null&&o.km!==REF0[t]))}
const cfgGet=()=>{const c=D['zCfg']||{};return{...c,items:(c.items||[]).slice(),ov:{...(c.ov||{})},hid:(c.hid||[]).slice()}};
function tgSave(c){persist('zCfg',c)}
function rTgm(){const L=$('#tgl');if(!L)return;L.innerHTML='';const c=cfgGet(),all=TAGS.filter(t=>t!=='기타');
 L.appendChild(mk('div','tag','km와 개월이 둘 다 있으면 먼저 오는 쪽으로 알려줘요(0이면 안 씀). 직접 고친 주기는 그대로 쓰고, 안 고친 항목은 기록이 2번 쌓이면 평균 주기로 계산해요.'));
 all.forEach(t=>{const hid=c.hid.includes(t),isC=c.items.some(x=>x.n===t),r=mk('div','tgrow'+(hid?' dim':'')),nm=mk('b','',t),k=mk('input'),m=mk('input'),b=mk('button','',isC?'삭제':hid?'다시 사용':'숨기기');
  k.type='text';k.inputMode='numeric';k.value=REF[t]||0;k.title='주기 km';m.type='text';m.inputMode='numeric';m.value=MO[t]||0;m.title='주기 개월';
  const sv=kk=>{const km=Math.max(0,parseInt(String(k.value).replace(/[^\d]/g,''))||0),mo=Math.max(0,parseInt(m.value)||0),cc=cfgGet(),o=isC?cc.items.find(y=>y.n===t):cc.ov[t]={...cc.ov[t]};
   if(o){o.km=km;o.mo=mo;if(kk)o.k=true}k.dataset.e='';tgSave(cc)};
  k.oninput=()=>{k.dataset.e='1'};k.onchange=()=>sv(true);k.onblur=()=>{if(k.dataset.e)sv(true)};m.onchange=()=>sv(kmOwn(t));// 보이는 숫자를 그대로 다시 적어도(change가 안 옴) 직접 정한 것으로
  b.onclick=()=>{const cc=cfgGet();if(isC)cc.items=cc.items.filter(y=>y.n!==t);else if(hid)cc.hid=cc.hid.filter(y=>y!==t);else cc.hid.push(t);tgSave(cc)};
  const ku=mk('span','tgu','km'),mu=mk('span','tgu','개월');r.append(nm,k,ku,m,mu,b);L.appendChild(r)});
 const pr=mk('div','pre');pr.style.marginTop='10px';TPRE.filter(p=>!TAGS.includes(p.n)).forEach(p=>{const b=mk('button','','+ '+p.n);b.onclick=()=>{const cc=cfgGet();cc.items.push({n:p.n,km:p.km,mo:p.mo,c:TPAL[cc.items.length%TPAL.length]});tgSave(cc)};pr.appendChild(b)});
 if(pr.children.length){L.appendChild(mk('div','tag','추천 항목 (누르면 바로 추가)'));L.appendChild(pr)}
 const ad=mk('div','tgrow'),n=mk('input'),k=mk('input'),m=mk('input'),b=mk('button','','추가');n.placeholder='새 항목 이름';n.maxLength=20;k.type='text';k.inputMode='numeric';k.placeholder='km';m.type='text';m.inputMode='numeric';m.placeholder='개월';
 b.onclick=()=>{const nm=n.value.trim();if(!nm){n.focus();return}if(TAGS.includes(nm)){toast('이미 있는 항목이에요.');return}const cc=cfgGet();cc.items.push({n:nm,km:parseInt(k.value.replace(/[^\d]/g,''))||0,mo:parseInt(m.value)||0,c:TPAL[cc.items.length%TPAL.length]});tgSave(cc);toast(nm+' 항목을 추가했어요.')};
 n.style.flex='2';ad.append(n,k,mk('span','tgu','km'),m,mk('span','tgu','개월'),b);L.appendChild(mk('div','tag','직접 추가'));L.appendChild(ad)}
const VID={'소나타':'vS','i30':'vI','투싼':'vT'};
/* 차량 관리 (v11.2): zCfg.cars=[{k,nm,s,h}] — k=기록(c.veh)에 저장되는 값(옛 차 3대는 이름 그대로, 새 차는 'n…'), nm=보이는 이름(바꿔도 기록은 안 고침), s=그림(CAR 키), h=보관(차 선택에서만 숨김). 주행거리 문서 vidOf, 사진 photoId */
const CARS0=[{k:'소나타',nm:'소나타',s:'소나타'},{k:'i30',nm:'i30',s:'i30'},{k:'투싼',nm:'투싼',s:'투싼'}],CSHAPE=[['소나타','세단'],['i30','해치백'],['투싼','SUV']];
const carList=()=>{const c=(D['zCfg']||{}).cars;return Array.isArray(c)&&c.length?c:CARS0},carAct=()=>carList().filter(x=>!x.h);
const carNm=k=>{const x=carList().find(y=>y.k===k);return x?(x.nm||k):k};
const vidOf=k=>VID[k]||('v'+k),photoId=k=>'p'+vidOf(k).slice(1);
const carSvg=k=>{const x=carList().find(y=>y.k===k);return CAR[x&&x.s||k]||CAR['소나타']};
function carFix(){const A=carAct();if(A.length&&!A.some(x=>x.k===cvh))cvh=A[0].k}
function carOpts(cur){const L=carList().filter(x=>!x.h||x.k===cur);$('#v').replaceChildren(...L.map(x=>{const o=mk('option','',(x.nm||x.k)+(x.h?' (보관)':''));o.value=x.k;return o}))}
function carSave(L,msg){persist('zCfg',{...cfgGet(),cars:L.map(x=>({...x}))});if(msg)toast(msg)}
function rCarm(){const W=$('#carl');if(!W)return;const L=carList().map(x=>({...x})),A=L.filter(x=>!x.h),cnt=k=>by('c').filter(i=>D[i].veh===k).length,nmOf=x=>x.nm||x.k;
 $('#carst').textContent='차 '+A.length+'대'+(L.length>A.length?' · 보관 '+(L.length-A.length):'');W.innerHTML='';
 const shSel=v=>{const s=mk('select');CSHAPE.forEach(([k,t])=>{const o=mk('option','',t);o.value=k;s.appendChild(o)});s.value=v;s.title='그림 모양';return s};
 L.forEach((x,i)=>{const r=mk('div','carw'+(x.h?' dim':'')),n=mk('input'),sh=shSel(x.s||x.k),up=mk('button','cup','↑'),hb=mk('button','',x.h?'꺼내기':'보관'),c=cnt(x.k);
  n.value=nmOf(x);n.maxLength=12;n.title='이름 (바꿔도 기록은 그대로)';
  n.onchange=()=>{const v=n.value.trim();if(!v||v===nmOf(x)){n.value=nmOf(x);return}if(L.some((y,j)=>j!==i&&nmOf(y)===v)){toast('같은 이름의 차가 있어요.');n.value=nmOf(x);return}L[i].nm=v;carSave(L,'이름을 바꿨어요.')};
  sh.onchange=()=>{L[i].s=sh.value;carSave(L)};
  up.disabled=i===0;up.title='위로';up.onclick=()=>{[L[i-1],L[i]]=[L[i],L[i-1]];carSave(L)};
  hb.onclick=()=>{if(!x.h&&A.length<2){toast('차가 1대는 있어야 해요.');return}L[i].h=!x.h;carSave(L,nmOf(x)+(x.h?' 다시 꺼냈어요.':' 보관했어요. 기록은 그대로 있어요.'))};
  r.append(n,sh,up,hb);
  if(x.h&&!c){const d=mk('button','cdel','삭제');d.title='정비 기록이 없는 차만 지울 수 있어요';d.onclick=()=>{if(!confirm(nmOf(x)+' — 목록에서 지울까요? (정비 기록 없음)'))return;L.splice(i,1);carSave(L,'지웠어요.')};r.appendChild(d)}
  W.appendChild(r);W.appendChild(mk('div','tag cars',(x.h?'보관 중 · ':'')+'정비 기록 '+c+'건'))});
 const ad=mk('div','carw cadd'),n=mk('input'),k=mk('input'),sh=shSel('소나타'),b=mk('button','','추가');n.placeholder='새 차 이름';n.maxLength=12;k.type='text';k.inputMode='numeric';k.placeholder='지금 km';k.title='지금 주행거리 (선택)';
 b.onclick=()=>{const nm=n.value.trim();if(!nm){n.focus();return}if(L.some(y=>nmOf(y)===nm)){toast('같은 이름의 차가 있어요.');return}
  const key='n'+Date.now().toString(36),km=parseInt(k.value.replace(/[^\d]/g,''))||0;L.push({k:key,nm,s:sh.value});if(km>0)persist(vidOf(key),{veh:key,km,date:TD()});cvh=key;carSave(L,nm+' 추가했어요. 차계부에서 볼 수 있어요.')};
 W.appendChild(mk('div','nth','새 차 추가'));ad.append(n,k,sh,b);W.appendChild(ad)}

/* 타이어 제조번호(DOT 끝 4자리 '주주연연') → 제조 연월·지난 기간 (v10.47) */
function dotInfo(s){const m=/^(\d\d)(\d\d)$/.exec(String(s||'').trim());if(!m)return null;const w=+m[1],y=2000+ +m[2];if(w<1||w>53)return null;
 const d=new Date(y,0,1+(w-1)*7+3),now=new Date();if(d>now)return null;let mo=(now.getFullYear()-d.getFullYear())*12+now.getMonth()-d.getMonth();if(now.getDate()<d.getDate())mo--;mo=Math.max(0,mo);
 const yy=Math.floor(mo/12),mm=mo%12;return{ym:d.getFullYear()+'년 '+(d.getMonth()+1)+'월',age:(yy?yy+'년 ':'')+(yy&&!mm?'':mm+'개월'),mo}}
function kmVis(){const ko=!!$('#tg .kmb.on');$('#sheet .box').classList.toggle('ko',ko);$('#cw label').textContent=ko?'현재 주행거리 (km)':'주행거리 (km, 선택)';$('#tgh').textContent=ko?'항목':'정비 항목 (여러 개 선택)';hintify();dotVis()}
function dotVis(){const on=[...$$('#tg .on')].some(b=>b.textContent==='타이어');$('#dotw').classList.toggle('hide',!on);const v=$('#dot').value.trim(),i=v?dotInfo(v):null;$('#doti').textContent=i?i.ym+' 제조 · '+i.age+' 지남':v.length===4?'4자리를 확인해 주세요 (앞 2자리 주, 뒤 2자리 연도)':''}
const sd2=d=>d.slice(2).replace(/-/g,'.');
function rCar2(){carFix();$('#vs').replaceChildren(...carAct().map(x=>{const b=mk('button',x.k===cvh?'on':'',x.nm||x.k);b.onclick=()=>{cvh=x.k;hf='전체';render()};return b}));
 const L=by('c').map(i=>({id:i,...D[i]})).filter(x=>x.veh===cvh).sort((a,b)=>(a.km||0)-(b.km||0)||(a.date<b.date?-1:1));
 const ov=D[vidOf(cvh)],hv=ov&&ov.km>0,kd=L.filter(x=>x.date&&x.km>0).map(x=>({date:x.date,km:x.km}));if(hv)kd.push({date:ov.date,km:ov.km});kd.sort((a,b)=>a.date<b.date?-1:1);let pd=0,est=0;
 const mxk=Math.max(0,...L.map(x=>x.km||0));est=hv?Math.max(ov.km,mxk):mxk;
 const dl=L.filter(x=>x.date).sort((a,b)=>a.date<b.date?-1:1),ld=dl[dl.length-1];
 $('#cm').innerHTML=est?fm(est)+'<i>km</i>':'-';$('#cvl').textContent=hv?'현재 주행거리 · 직접 입력':est?'마지막 정비 기록 기준 · 지금 주행거리는 ＋추가에서':'지금 주행거리는 ＋추가 → 🚗 주행거리';
 $('#ce').textContent=ld?sd2(ld.date):'-';$('#cd').textContent=hv?' · 입력 '+sd2(ov.date)+' ('+dd(TD(),ov.date)+'일 전)':'';$('#ck').textContent=L.length+'건';
 const im=$('#cimg');im.className='';im.innerHTML=carSvg(cvh)
 const R=[];TAGS.filter(t=>t!=='기타'&&!HID.includes(t)).forEach(t=>{const H=L.filter(x=>(x.items||[]).includes(t)&&(x.km>0||x.date));if(!H.length)return;
  const HK=H.filter(x=>x.km>0),lk=HK.length?HK[HK.length-1]:null,set=kmOwn(t),avg=!set&&HK.length>1,own=set||avg,iv=avg?(lk.km-HK[0].km)/(HK.length-1):(REF[t]||0),nk=lk&&iv>0?lk.km+iv:null,rem=nk!=null&&est?nk-est:null;
  const HD=H.filter(x=>x.date).sort((a,b)=>a.date<b.date?-1:1),ld=HD.length?HD[HD.length-1]:null,mo=MO[t]||0,nd=mo>0&&ld?addMo(ld.date,mo):null,dr=nd?dd(nd,TD()):null;
  if(nk==null&&nd==null)return;const kd=rem!=null?rem/(pd>0?pd:40):null,sc=Math.min(kd==null?1e9:kd,dr==null?1e9:dr);
  R.push({t,last:lk||ld,ld,lk,own,avg,iv,nk,rem,mo,nd,dr,sc})});
 R.sort((a,b)=>a.sc-b.sc);
 const TD2=L.filter(x=>x.dot&&dotInfo(x.dot)).sort((a,b)=>(a.date||'')<(b.date||'')?-1:1).pop();
 const C=$('#cc');C.innerHTML='';if(!R.length&&!TD2)C.appendChild(mk('div','empty','주행거리나 날짜가 있는 기록이 쌓이면 예상 시기가 나와요.'));const cg=mk('div','tg1');
 const tR=R.some(x=>x.t==='타이어');
 if(TD2&&!tR){const i=dotInfo(TD2.dot),old=i.mo>=60,k=tile('var(--acc)',()=>openSheet('car',TD2.id)),LB=mk('div','rl'),RB=mk('div','rr');k.classList.add('row','nost','cpt');if(old)k.classList.add('late');k.append(carIc('타이어'),LB,RB);LB.appendChild(mk('div','tn','타이어 연식'));LB.appendChild(mk('small','','DOT '+TD2.dot+' · '+i.ym+' 제조'));RB.appendChild(mk('div','tbig'+(old?' late':''),i.age+' 지남'));if(old)RB.appendChild(mk('small','late','5년 넘음 · 점검 권장'));cg.appendChild(k)}
 R.forEach(x=>{const kmTxt=x.rem==null?null:x.rem<=0?fm(-x.rem)+'km 지남':fm(x.rem)+'km 남음',dTxt=x.dr==null?null:x.dr<=0?(x.dr===0?'오늘까지':(-x.dr)+'일 지남'):x.dr>=60?'약 '+Math.round(x.dr/30)+'개월 남음':x.dr+'일 남음';
  const kd=x.rem!=null?x.rem/(pd>0?pd:40):1e9,useD=dTxt!=null&&(kmTxt==null||x.dr<kd),late=(x.rem!=null&&x.rem<=0)||(x.dr!=null&&x.dr<=0),k=tile('var(--acc)'),LB=mk('div','rl'),RB=mk('div','rr');k.classList.add('row','nost','cpt');if(late||carSoon(x))k.classList.add(late?'late':'soon');k.append(carIc(x.t),LB,RB);LB.appendChild(mk('div','tn',x.t));
  RB.appendChild(mk('div','tbig'+(late?' late':''),useD?dTxt:(kmTxt||('다음 '+fm(x.nk)+'km'))));
  const sub=useD?kmTxt:dTxt;if(sub)RB.appendChild(mk('small','',sub));
  if(!useD&&x.rem!=null&&x.rem>0&&pd>0){const d=new Date();d.setDate(d.getDate()+Math.round(x.rem/pd));RB.appendChild(mk('small','','예상 '+d.getFullYear()+'.'+(d.getMonth()+1)))}
  LB.appendChild(mk('small','','마지막 '+(x.lk?fm(x.lk.km)+'km':'')+(x.ld?(x.lk?' ':'')+'('+sd2(x.ld.date)+')':'')));
  LB.appendChild(mk('small','','주기 '+(x.iv>0?(x.avg?'평균 ':'')+fm(x.iv)+'km':'')+(x.iv>0&&x.mo>0?' · ':'')+(x.mo>0?x.mo+'개월':'')+(x.own?'':' (참고값)')));
  if(x.t==='타이어'&&TD2){const i=dotInfo(TD2.dot),old=i.mo>=60;LB.appendChild(mk('small',old?'late':'','타이어 제조 '+i.age+(old?' · 점검 권장':' 지남')))}cg.appendChild(k)});C.appendChild(cg);rTgm();
 const Cl=$('#cl');Cl.innerHTML='';if(!L.length)Cl.appendChild(mk('div','empty','+ 차계부 추가로 정비 내역을 남겨 보세요.'));
 const cf=$('#cf');cf.innerHTML='';['전체',...TAGS.filter(t=>L.some(x=>(x.items||[]).includes(t)))].forEach(t=>{const b=mk('button',t===hf?'on':'',t);b.onclick=()=>{hf=t;rCar2()};cf.appendChild(b)});
 const gp=x=>{if(!x.km)return 0;const Q=L.filter(y=>y.km>0&&y.km<x.km&&(y.items||[]).includes(hf));return Q.length?x.km-Q[Q.length-1].km:0};
 let py='',gr=null;L.slice().reverse().filter(x=>hf==='전체'||(x.items||[]).includes(hf)).forEach(x=>{const yy=x.date?x.date.slice(0,4)+'년':'날짜 미기재';if(yy!==py){py=yy;Cl.appendChild(mk('div','dh',yy));gr=mk('div','tg1');Cl.appendChild(gr)}
  const k=tile('var(--acc)',()=>openSheet('car',x.id)),LB=mk('div','rl'),RB=mk('div','rr');k.classList.add('row','nost');k.append(LB,RB);LB.appendChild(mk('div','tdate',x.date?sd2(x.date):'날짜 미기재'));
  if((x.items||[]).length)LB.appendChild(mk('div','cit',x.items.join(' · ')));
  if(x.dot){const i=dotInfo(x.dot);LB.appendChild(mk('small','','타이어 DOT '+x.dot+(i?' ('+i.ym+' 제조)':'')))}if(x.memo)LB.appendChild(mk('small','',x.memo));if(x.km)RB.appendChild(mk('div','tn',fm(x.km)+'km'));if(hf!=='전체'&&gp(x))RB.appendChild(mk('small','','+'+fm(gp(x))+'km'));if(x.amt)RB.appendChild(mk('small','',won(x.amt)));gr.appendChild(k)})}
function rCar2Old(){$$('#vs button').forEach(b=>b.classList.toggle('on',b.dataset.w===cvh));
 const L=by('c').map(i=>({id:i,...D[i]})).filter(x=>x.veh===cvh).sort((a,b)=>(a.km||0)-(b.km||0)||(a.date<b.date?-1:1));
 const ov=D[VID[cvh]],hv=ov&&ov.km>0,kd=L.filter(x=>x.date&&x.km>0).map(x=>({date:x.date,km:x.km}));if(hv)kd.push({date:ov.date,km:ov.km});kd.sort((a,b)=>a.date<b.date?-1:1);let pd=0,est=0;
 if(kd.length>1){const d=dd(kd[kd.length-1].date,kd[0].date);if(d>0)pd=Math.max(0,(kd[kd.length-1].km-kd[0].km)/d)}
 if(kd.length){const l=kd[kd.length-1];est=l.km+pd*Math.max(0,dd(TD(),l.date))}
 est=Math.max(est,...L.map(x=>x.km||0));
 const dl=L.filter(x=>x.date).sort((a,b)=>a.date<b.date?-1:1),ld=dl[dl.length-1];
 $('#cm').textContent=est?((hv&&dd(TD(),ov.date)<=0?'':'약 ')+fm(est)+' km'):'-';$('#cvl').textContent=hv?'현재 주행거리 (입력 '+sd2(ov.date)+')':'현재 예상 주행거리';$('#ce').textContent=ld?sd2(ld.date):'-';$('#cd').textContent=pd?Math.round(pd)+' km':'-';$('#ck').textContent=L.length+'건';const im=$('#cimg');im.className='';im.innerHTML=CAR[cvh]||''
 const R=[];TAGS.slice(0,7).forEach(t=>{const H=L.filter(x=>(x.items||[]).includes(t)&&x.km>0);if(!H.length)return;
  const last=H[H.length-1],own=H.length>1,iv=own?(last.km-H[0].km)/(H.length-1):REF[t],nk=last.km+iv;R.push({t,last,own,iv,nk,rem:est?nk-est:null})});
 R.sort((a,b)=>(a.rem==null?1e9:a.rem)-(b.rem==null?1e9:b.rem));
 const C=$('#cc');C.innerHTML='';if(!R.length)C.appendChild(mk('div','empty','주행거리가 있는 기록이 쌓이면 예상 주기가 나와요.'));
 R.forEach(x=>{const r=mk('div','item'),w=mk('div','it');w.appendChild(mk('b','',x.t));
  w.appendChild(mk('div','tag','마지막 '+fm(x.last.km)+'km'+(x.last.date?' ('+sd2(x.last.date)+')':'')+' · 주기 '+fm(x.iv)+'km'+(x.own?'':' (참고값)')));
  let s='다음 '+fm(x.nk)+'km',late=false;
  if(x.rem!=null){if(x.rem>0){s=fm(x.rem)+'km 남음';if(pd>0){const d=new Date();d.setDate(d.getDate()+Math.round(x.rem/pd));s+=' · 약 '+d.getFullYear()+'.'+(d.getMonth()+1)}}else{s=fm(-x.rem)+'km 지남';late=true}}
  const a=mk('div','amt',s);if(late)a.style.color='var(--warn)';r.append(w,a);C.appendChild(r)});
 const Cl=$('#cl');Cl.innerHTML='';if(!L.length)Cl.appendChild(mk('div','empty','+ 차계부 추가로 정비 내역을 남겨 보세요.'));
 const cf=$('#cf');cf.innerHTML='';['전체',...TAGS.filter(t=>L.some(x=>(x.items||[]).includes(t)))].forEach(t=>{const b=mk('button',t===hf?'on':'',t);b.onclick=()=>{hf=t;rCar2()};cf.appendChild(b)});
 const gp=x=>{if(!x.km)return 0;const Q=L.filter(y=>y.km>0&&y.km<x.km&&(y.items||[]).includes(hf));return Q.length?x.km-Q[Q.length-1].km:0};
 let py='';L.slice().reverse().filter(x=>hf==='전체'||(x.items||[]).includes(hf)).forEach(x=>{const yy=x.date?x.date.slice(0,4)+'년':'날짜 미기재';if(hf==='전체'&&yy!==py){py=yy;Cl.appendChild(mk('div','dh',yy))}const r=mk('div','item'),w=mk('div','it');w.appendChild(mk('b','',(x.items||[]).join(' · ')));
  w.appendChild(mk('div','tag',[x.date?sd2(x.date):'날짜 미기재',x.km?fm(x.km)+'km':'',hf!=='전체'&&gp(x)?'+'+fm(gp(x))+'km':'',x.memo].filter(Boolean).join(' · ')));w.onclick=()=>openSheet('car',x.id);r.append(w);if(x.amt)r.appendChild(mk('div','amt',won(x.amt)));Cl.appendChild(r)})}
function carPhoto(file){if(!file)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const W=720,sc=Math.min(1,W/im.width),c=document.createElement('canvas');c.width=Math.round(im.width*sc);c.height=Math.round(im.height*sc);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
  let q=.8,u=c.toDataURL('image/jpeg',q);while(u.length>420000&&q>.4){q-=.1;u=c.toDataURL('image/jpeg',q)}
  persist(photoId(cvh),{img:u,veh:cvh});toast(carNm(cvh)+' 사진을 저장했어요.')};im.onerror=()=>toast('사진을 읽지 못했어요.');im.src=r.result};r.readAsDataURL(file)}
