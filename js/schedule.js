/* 일정 탭(달력·반복 일정·주요 일정·연동 알림) */
/* schedule logic */
function step(s,k,u,n){const d=prs(s);if(u==='day'||u==='week'){d.setDate(d.getDate()+k*n*(u==='week'?7:1));return ymd(d)}
 const t=new Date(d.getFullYear(),d.getMonth()+k*n*(u==='year'?12:1),1);t.setDate(Math.min(d.getDate(),dim(t.getFullYear(),t.getMonth())));return ymd(t)}
function occurs(e,d){if(e.type==='once')return e.start===d;if(e.type==='range')return e.start<=d&&d<=(e.end||e.start);
 if(d<e.start)return false;const u=e.unit,n=e.n||1;if(u==='day'||u==='week')return dd(d,e.start)%(n*(u==='week'?7:1))===0;
 const a=prs(e.start),b=prs(d),m=(b.getFullYear()-a.getFullYear())*12+b.getMonth()-a.getMonth();
 return m%(n*(u==='year'?12:1))===0&&b.getDate()===Math.min(a.getDate(),dim(b.getFullYear(),b.getMonth()))}
function overdue(e,t){const dn=e.done||{};
 if(e.type==='once')return e.start<t&&!dn[e.start]?{key:e.start,date:e.start}:null;
 if(e.type==='range'){const x=e.end||e.start;return x<t&&!dn[e.start]?{key:e.start,date:x}:null}
 let last=null;for(let k=0;k<3000;k++){const x=step(e.start,k,e.unit,e.n||1);if(x>=t)break;last=x}return last&&!dn[last]?{key:last,date:last}:null}
const keyOf=(e,d)=>e.type==='range'?e.start:d;
const rtxt=e=>(e.n||1)===1?UE[e.unit]:(e.n+UN[e.unit]+'마다');
const tagOf=e=>[e.cat,e.type==='repeat'?'반복 · '+rtxt(e):e.type==='range'?'기간 · '+e.start.slice(5)+' ~ '+(e.end||e.start).slice(5):''].filter(Boolean).join(' · ');
function mark(id,key){const e=JSON.parse(JSON.stringify(D[id]));e.done=e.done||{};if(e.done[key])delete e.done[key];else e.done[key]=true;persist(id,e)}
function rAlerts(){const t=TD(),od=[];by('e').forEach(id=>{const o=overdue(D[id],t);if(o)od.push({id,e:D[id],o})});od.sort((a,b)=>a.o.date<b.o.date?-1:1);
 const A=$('#alerts');A.innerHTML='';if(!od.length)return;const w=mk('div','alert');w.appendChild(mk('b','','⚠ 기한이 지난 일정 '+od.length+'건 · 확인해 주세요'));
 od.forEach(x=>{const r=mk('div','arow'),s=mk('span','',x.e.title);s.appendChild(mk('small','',x.o.date+' ('+dd(t,x.o.date)+'일 지남)'));const b=mk('button','','확인·완료');b.onclick=()=>mark(x.id,x.o.key);r.append(s,b);w.appendChild(r)});A.appendChild(w)}
function nextOcc(e,t){const dn=e.done||{};
 if(e.type==='once')return e.start>=t&&!dn[e.start]?e.start:null;
 if(e.type==='range'){const z=e.end||e.start;return z>=t&&!dn[e.start]?(e.start>=t?e.start:t):null}
 for(let k=0;k<3000;k++){const x=step(e.start,k,e.unit,e.n||1);if(x>=t)return x}return null}
let kpg=0,ksig='',kps=(()=>{try{return +localStorage.getItem('kps')||10}catch(e){return 10}})();
function kBar(C,n){const pages=Math.max(1,Math.ceil(n/kps));if(kpg>=pages){kpg=pages-1}if(n<=5)return;const w=mk('div','');w.style.cssText='display:flex;align-items:center;justify-content:center;gap:8px;margin-top:10px;flex-wrap:wrap';
 const pv=mk('button','','‹'),nx=mk('button','','›'),sl=mk('select','');pv.style.cssText=nx.style.cssText='padding:5px 12px';pv.disabled=kpg<=0;nx.disabled=kpg>=pages-1;pv.onclick=()=>{kpg--;rKey()};nx.onclick=()=>{kpg++;rKey()};
 [5,10,20,30].forEach(v=>{const o=mk('option','',v+'개씩');o.value=v;if(v===kps)o.selected=true;sl.appendChild(o)});sl.style.cssText='width:auto;padding:5px 8px;font-size:13px';sl.onchange=()=>{kps=+sl.value;kpg=0;try{localStorage.setItem('kps',kps)}catch(e){}rKey()};
 w.append(pv,mk('span','tag',(kpg+1)+' / '+pages+'쪽 · 총 '+n+'건'),nx,sl);C.appendChild(w)}
function rKey(){$$('#km button').forEach(b=>b.classList.toggle('on',b.dataset.k===kmode));{const open=!!kmode;$('#kcf').classList.toggle('hide',!open);$('#key').classList.toggle('hide',!open);if(!open){const nk=by('e').filter(i=>D[i].key).length;$('#kcount').textContent=nk?'★ '+nk+'건 · 버튼을 눌러 펼치기':'버튼을 눌러 펼치기';return}}const kf=$('#kcf');kf.innerHTML='';['전체',...EC.filter(c=>by('e').some(i=>(D[i].cat||'기타')===c))].forEach(c=>{const b=mk('button',c===kcat?'on':'',c);if(c!=='전체')b.style.borderLeft='4px solid '+ECC[c];b.onclick=()=>{kcat=c;rKey()};kf.appendChild(b)});const t=TD(),K=[];by('e').forEach(id=>{const e=D[id];if(!e.key&&kmode==='key')return;if(kcat!=='전체'&&(e.cat||'기타')!==kcat)return;const n=nextOcc(e,t);if(n)K.push({id,e,n,d:dd(n,t)})});K.sort((a,b)=>a.d-b.d);{const sg=kmode+'|'+kcat;if(sg!==ksig){kpg=0;ksig=sg}}const KP=K.slice(kpg*kps,kpg*kps+kps);
 const C=$('#key');C.innerHTML='';$('#kcount').textContent=K.length?K.length+'건':'';
 if(!K.length){C.appendChild(mk('div','empty','일정을 추가할 때 "★ 주요 일정"을 체크하면 여기에 모아서 보여줘요.'));return}
 const g=mk('div','tg1'),W='일월화수목금토',F=s=>{const q=prs(s);return q.getFullYear()+'.'+(q.getMonth()+1)+'.'+q.getDate()+' ('+W[q.getDay()]+')'};
 (kcat==='전체'?[null]:[kcat]).forEach(cn=>{const KK=cn?KP.filter(x=>(x.e.cat||'기타')===cn):KP;if(!KK.length)return;if(cn)C.appendChild(mk('div','dh',cn+' · '+KK.length+'건'));const g=mk('div','tg1');KK.forEach(x=>{const prog=x.e.type==='range'&&x.e.start<t,k=tile(ECC[x.e.cat]||ECC['기타'],()=>openSheet('sch',x.id)),LB=mk('div','rl'),RB=mk('div','rr');k.classList.add('row');k.append(LB,RB);LB.appendChild(mk('div','tn',(x.e.key?'★ ':'')+x.e.title));
  {const bg=mk('div','tbig',prog?'진행 중':x.d===0?'D-day':'D-'+x.d);if(prog||x.d<=7)bg.style.color='var(--warn)';else if(x.d<=30)bg.style.color='#EA580C';RB.appendChild(bg)}RB.appendChild(mk('small','',prog?'~ '+F(x.e.end||x.e.start):F(x.n)));
  const tg=tagOf(x.e);if(tg)LB.appendChild(mk('small','',tg));
  g.appendChild(k)});C.appendChild(g)});kBar(C,K.length)}
const EC=['통신','카드','보험','주요행사','차량','주거·관리','기타'],ECC={'통신':'#16A34A','카드':'#2563EB','보험':'#7C3AED','주요행사':'#DB2777','차량':'#D97706','주거·관리':'#0891B2','기타':'#64748B'};
function rSch(){const t=TD(),ids=by('e'),y=cur.getFullYear(),m=cur.getMonth();$('#ttl').textContent=y+'년 '+(m+1)+'월';
 const C=$('#cal');C.innerHTML='';'일월화수목금토'.split('').forEach(w=>C.appendChild(mk('div','dow',w)));
 const f=new Date(y,m,1);f.setDate(1-f.getDay());
 for(let i=0;i<42;i++){const d=new Date(f);d.setDate(f.getDate()+i);const s=ymd(d);
  const b=mk('button','day'+(d.getMonth()!==m?' out':'')+(s===t?' today':'')+(s===sel?' sel':'')+(d.getDay()===0?' sun':d.getDay()===6?' sat':''));b.appendChild(mk('span','n',d.getDate()));
  const L=ids.filter(id=>occurs(D[id],s));
  L.slice(0,2).forEach(id=>{const e=D[id],dn=(e.done||{})[keyOf(e,s)];{const c=mk('span','chip'+(dn?' dn':s<t?' late':''),e.title);c.style.borderLeft='3px solid '+(ECC[e.cat]||ECC['기타']);b.appendChild(c)}});
  if(L.length>2)b.appendChild(mk('span','more','+'+(L.length-2)));
  b.onclick=()=>{sel=s;if(d.getMonth()!==m)cur=new Date(d.getFullYear(),d.getMonth(),1);render()};C.appendChild(b)}
 const sd=prs(sel);$('#dtt').textContent=(sd.getMonth()+1)+'월 '+sd.getDate()+'일 ('+'일월화수목금토'[sd.getDay()]+')'+(sel===t?' · 오늘':'');
 const Dl=$('#dlist');Dl.innerHTML='';const dl=ids.filter(id=>occurs(D[id],sel));if(!dl.length)Dl.appendChild(mk('div','empty','이 날은 일정이 없어요.'));dl.forEach(id=>Dl.appendChild(item(id,sel)));
 }
function item(id,s,up){const e=D[id],key=keyOf(e,s),dn=(e.done||{})[key],r=mk('div','item'),c=mk('button','ck'+(dn?' on':''),dn?'✓':'');c.setAttribute('aria-label','완료 표시');c.onclick=()=>mark(id,key);
 const w=mk('div','it'+(dn?' dn':''));w.appendChild(mk('b','',(e.key?'★ ':'')+e.title));const tg=[tagOf(e),mShow(e.memo)].filter(Boolean).join(' · ');
 if(tg||up)w.appendChild(mk('div','tag',(up?s.slice(5).replace('-','/')+' · ':'')+tg));w.onclick=()=>openSheet('sch',id);r.append(c,w);
 if(up){const k=dd(s,TD());r.appendChild(mk('div','dd',k===0?'D-day':'D-'+k))}return r}
function skVis(){const x=$('#ecat').value==='주요행사';$('#skw').classList.toggle('hide',x);if(x)$('#sk').checked=false}
function evEn(e){return e.type==='range'?(e.end||e.start):e.type==='repeat'?(nextOcc(e,TD())||e.start):e.start}
function mkSubFromEv(id,e){const gi='g'+Date.now().toString(36)+'e';persist(gi,{nm:subNm(e.title),cat:SCMAP[e.cat]||'기타',co:'',amt:0,pd:0,st:'',en:evEn(e),memo:'일정에서 등록',ev:id,evFrom:true});return gi}
function linkSub(doc,id,oldId){const want=$('#sk').checked&&doc.cat!=='주요행사',old=oldId&&D[oldId]&&D[oldId].sub&&D[D[oldId].sub]?D[oldId].sub:'';
 if(want){if(old){persist(old,{...D[old],en:evEn(doc)||D[old].en,ev:id});doc.sub=old}else{doc.sub=mkSubFromEv(id,doc);toast('가입현황에도 등록했어요. 금액·업체는 가입현황에서 채워 주세요.')}}
 else if(old){persist(old,{...D[old],ev:'',evFrom:false});toast('가입현황에는 그대로 남겨 뒀어요.')}}
function rLinkAl(){if(view!=='sch'||!loaded)return;const L=by('e').filter(i=>{const e=D[i];return ['통신','보험'].includes(e.cat)&&!e.nx&&!(e.sub&&D[e.sub])&&!by('g').some(g=>D[g].ev===i||D[g].rv===i)});if(!L.length)return;
 const w=mk('div','alert');w.appendChild(mk('b','','📋 가입현황에 아직 없는 일정 '+L.length+'건'));
 L.slice(0,4).forEach(i=>{const e=D[i],r=mk('div','arow'),b=mk('button','','가입현황에 추가'),x=mk('button','','제외');r.appendChild(mk('span','',e.title));
  b.onclick=()=>{const gi=mkSubFromEv(i,e);persist(i,{...D[i],sub:gi});toast('가입현황에 추가했어요.')};x.onclick=()=>persist(i,{...D[i],nx:true});r.append(b,x);w.appendChild(r)});
 if(L.length>4)w.appendChild(mk('small','tag','외 '+(L.length-4)+'건은 위 항목을 처리하면 이어서 보여요.'));$('#alerts').appendChild(w)}
