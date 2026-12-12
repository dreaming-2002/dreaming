/* 입력창(열기·저장·삭제, 월 선택 달력, 연동 타일 이동) */
/* sheet */
function setType(x){type=x;$$('#types button').forEach(b=>b.classList.toggle('on',b.dataset.t===x));$('#ew').classList.toggle('hide',x!=='range');$('#rw').classList.toggle('hide',x!=='repeat');$('#sdl').textContent=x==='range'?'시작일':x==='repeat'?'기준일(첫 날짜)':'날짜'}
function setLt(x){lt=x;$$('#lt button').forEach(b=>b.classList.toggle('on',b.dataset.lt===x));$('#c').innerHTML=LC[x].map(c=>'<option>'+c+'</option>').join('');hbVis()}
$('#cdk').onchange=hbVis;$('#hbn').onchange=hbInfo;$('#a').addEventListener('input',()=>{if(mod==='led')hbInfo()});
function markPre(){$$('#pre button').forEach(b=>b.classList.toggle('on',b.dataset.n===$('#n').value&&b.dataset.u===$('#u').value))}
function hintify(){$$('#sheet label').forEach(l=>{if(l.children.length||l.childNodes.length!==1||l.firstChild.nodeType!==3)return;const t=l.textContent,i=t.search(/[(（]/);if(i>0){l.textContent='';l.append(t.slice(0,i));const h=document.createElement('span');h.className='hint';h.textContent=t.slice(i);l.appendChild(h)}})}
function openSheet(m,id){dupOk=false;mod=m;edId=id||null;$('#sheet .box').dataset.m=m;const e=id?D[id]:null;$('#sh').textContent=V[m]+(e?' 수정':' 추가');
 $('#g-sch').classList.toggle('hide',m!=='sch');$('#g-led').classList.toggle('hide',m!=='led');$('#g-car').classList.toggle('hide',m!=='car');const fv=m==='fx'||m==='vx'||m==='sub';$('#g-fx').classList.toggle('hide',!fv);$('#g-fx2').classList.toggle('hide',!fv);$('#few').classList.toggle('hide',m!=='fx');$('#fzw').classList.toggle('hide',m!=='fx');$('#dr').classList.toggle('hide',m==='fx'||m==='vx');$('#g-sub').classList.toggle('hide',m!=='sub');$('#g-sub2').classList.toggle('hide',m!=='sub');$('#g-fx3').classList.toggle('hide',m!=='fx');$('#ew').classList.toggle('hide',m!=='sub');$('#ew label').textContent=m==='sub'?'만기일 (선택)':'종료일';$('#g-fx label').textContent=m==='sub'?'상품명 · 서비스명':'항목명';
 if(m==='led')$('#awled').appendChild($('#aw'));else $('#g-fx3').before($('#aw'));$('#ptd').open=false;$('#aw').classList.toggle('hide',m==='sch');$('#aw label').textContent=m==='car'?'비용(원, 선택)':m==='sub'?'월 납부액(원, 없으면 0)':'금액(원)';$('#cw').classList.toggle('hide',m!=='car');
 const dv=m==='led'?ymd(lmo).slice(0,7)===TD().slice(0,7)?TD():ymd(lmo):m==='car'?TD():sel;
 $('#s').value=e?(e.start||e.date):dv;memoKeep=e&&AUTOM.includes(e.memo)?e.memo:'';$('#m').value=mShow(e&&e.memo);$('#sdl').textContent='날짜';lkRender(m,id);
 if(m==='sch'){$('#ecat').innerHTML=EC.map(c=>'<option>'+c+'</option>').join('');$('#ecat').value=e&&e.cat||'기타';$('#kc').checked=!!(e&&e.key);$('#sk').checked=!!(e&&e.sub&&D[e.sub])||(!e&&['통신','보험'].includes($('#ecat').value));skVis();$('#t').value=e?e.title:'';$('#e').value=e&&e.end||'';$('#n').value=e&&e.n||1;$('#u').value=e&&e.unit||'year';setType(e?e.type:'once');markPre()}
 if(m==='led'){setLt(e?e.type:'out');$('#c').value=e?e.cat:LC[lt][0];$('#a').value=e?e.amt:'';$('#pt').value='';$('#sp').value=e&&e.shop||'';$('#cdk').checked=!!(e&&e.card);tcnFill(e&&e.cn||'');$('#hbn').value='1';hbVis();const dl=$('#shl');dl.innerHTML='';Object.keys(shopMap()).forEach(s=>{const o=document.createElement('option');o.value=s;dl.appendChild(o)})}
 if(m==='car'){$('#v').value=e?e.veh:cvh;$('#tg').replaceChildren(...TAGS.filter(t=>!HID.includes(t)||(e&&(e.items||[]).includes(t))).map(t=>mk('button','',t)));$$('#tg button').forEach(b=>{if(e&&(e.items||[]).includes(b.textContent))b.classList.add('on');b.onclick=()=>b.classList.toggle('on')});$('#a').value=e&&e.amt||'';$('#o').value=e&&e.km||''}
  if(m==='fx'){const ym=ymd(lmo).slice(0,7),v=e?(curV(e,ym)||e.h[0]):null;$('#fn').value=e?e.nm:'';$('#a').value=v?v.a:'';$('#fd').value=v?v.d:'';$('#fe').value=ym;$('#fz').value=e&&e.en||'';$('#fl').textContent=e?'변경 적용 시작월 (이 달부터 적용)':'시작월';$('#fg').value=e&&e.g||'';$('#fo').value=e?(e.g==='card'?(e.mn||{})[ym]||'':e.nt||''):'';$('#fu').value=e&&e.u&&e.u[ym]!=null?e.u[ym]:'';$('#fp').value=e&&e.p&&e.p[ym]!=null?e.p[ym]:'';$('#fr').checked=!!(e&&e.nm0);pcFill(e,ym);$('#fco').value=e&&e.g==='card'?itCo(e):'';cbFill(e,ym);fgc()}
  $('#fdl').textContent=m==='vx'?'날짜(일, 말일은 31)':'납부일(매월)';
 if(m==='vx'){$('#fn').value=e?e.nm:'';$('#a').value=e?e.a:'';$('#fd').value=e?e.d:'';const nl=$('#fnl');nl.innerHTML='';[...new Set(['관리비','현금 사용','청주페이',...by('m').map(i=>D[i].nm)])].forEach(s=>{const o=document.createElement('option');o.value=s;nl.appendChild(o)})}
  if(m==='sub'){$('#sc').innerHTML=SC.map(c=>'<option>'+c+'</option>').join('');$('#sc').value=e?e.cat:SC[0];$('#sw').value=e&&e.co||'';$('#fn').value=e?e.nm:'';$('#a').value=e?gAmt(e):'';$('#fd').value=e&&e.pd||'';$('#s').value=e?e.st||'':'';$('#e').value=e&&e.en||'';$('#sdl').textContent='가입일 (선택)';$('#lk').checked=e?!!e.ev:true}
 $('#g-cd').classList.toggle('hide',m!=='cd');
 if(m==='cd'){$('#g-fx').classList.remove('hide');$('#g-fx label').textContent='카드 이름 (예: 가족카드, 생활비카드)';$('#aw').classList.add('hide');$('#dr').classList.add('hide');$('#g-sub2').classList.remove('hide');$('#fn').value=e?e.nm:'';$('#cdx').value=e?e.exp:'';$('#cdi').value=e?(e.items||[]).join('\n'):'';$('#lk').checked=e?!!e.ev:true}
 {const I=(e&&e.ins)||{};$('#ik').value=I.k||'';$('#ir').value=I.r||'';$('#iy').value=I.ry||'';$('#ipe').value=peFb(e,m);$('#iage').value=I.age||'';$('#ipd').checked=!!I.done;$('#gfm').value=TD().slice(0,7)}lkxT=false;$('#lkx').checked=e?(m==='fx'?(!e.ls&&!!((e.gs&&D[e.gs])||e.ins||(!e.nl&&INS_RX.test(e.nm||'')))):!!(e.fx&&D[e.fx])):m==='sub';insVis();$('#pbl').innerHTML='';
 $('#g-ln').classList.toggle('hide',m!=='ln');if(m==='ln'){$('#aw').classList.add('hide');$('#dr').classList.add('hide');lnOpen(e)}
 $('#del').classList.toggle('hide',!e);$('#del2').classList.toggle('hide',!e);hintify();$('#sheet .box').scrollTop=0;$('#sheet').classList.add('open')}
const kc=()=>$('#lw').classList.toggle('hide',$('#k').value!=='주유');
const closeSheet=()=>{$('#sheet').classList.remove('open');rstDel()};
$$('#types button').forEach(b=>b.onclick=()=>setType(b.dataset.t));
$$('#lt button').forEach(b=>b.onclick=()=>setLt(b.dataset.lt));
$$('#pre button').forEach(b=>b.onclick=()=>{$('#n').value=b.dataset.n;$('#u').value=b.dataset.u;markPre()});
$('#n').oninput=markPre;
$('#u').onchange=markPre;
$('#cx').onclick=closeSheet;
$('#sheet').onclick=e=>{if(e.target.id==='sheet')closeSheet()};
$('#add').onclick=()=>openSheet(view==='led'&&lvw==='s'?'fx':view==='sub'&&sgv==='c'?'cd':view==='sub'&&sgv==='l'?'ln':view);
$('#sv').onclick=()=>{const s=$('#s').value,m=$('#m').value.trim()||memoKeep;if(!s&&mod!=='car'&&mod!=='fx'&&mod!=='vx'&&mod!=='sub'&&mod!=='cd'&&mod!=='ln'){$('#s').focus();return}let id=edId,doc;
 if(mod==='sch'){const title=$('#t').value.trim();if(!title){$('#t').focus();return}doc={title,type,start:s,memo:m,key:$('#kc').checked,cat:$('#ecat').value,done:edId&&D[edId].done||{}};
  if(type==='range'){const x=$('#e').value;if(x&&x<s){alert('종료일이 시작일보다 빠를 수 없어요.');return}doc.end=x||s}
  if(type==='repeat'){doc.n=Math.max(1,parseInt($('#n').value)||1);doc.unit=$('#u').value}id=id||'e'+Date.now().toString(36);sel=s;cur=prs(s);if(edId&&D[edId]&&D[edId].nx)doc.nx=true;linkSub(doc,id,edId)}
 else if(mod==='ln'){const k=lnK,nm=$('#lnn').value.trim();if(!nm){$('#lnn').focus();return}const nv=q=>{const v=$(q).value;return v===''?null:Math.round(+v*100)/100};
  const p=nv('#lnp'),b=nv('#lnb'),r=nv('#lnr'),pay=nv('#lnpay'),st=$('#lns').value,en=$('#lne').value;
  if(k==='loan'&&p==null&&b==null){$('#lnp').focus();toast('대출 원금이나 현재 잔액을 입력해 주세요.');return}if(k==='save'&&pay==null){$('#lnpay').focus();toast('월 납입액을 입력해 주세요.');return}if(k==='dep'&&p==null){$('#lnp').focus();toast('예치금을 입력해 주세요.');return}if(k==='asset'&&b==null){$('#lnb').focus();toast('현재 가치를 입력해 주세요.');return}
  if(st&&en&&en<st){toast('만기일이 시작일보다 빠를 수 없어요.');return}
  doc={k,nm,memo:m,ev:edId&&D[edId].ev||''};const co=$('#lnc').value.trim();if(co)doc.co=co;if(k!=='save'&&k!=='asset'&&p!=null)doc.p=p;if((k==='loan'||k==='asset')&&b!=null)doc.b=b;if(k!=='asset'&&r!=null)doc.r=r;if(k==='loan')doc.mt=$('#lnm').value;if(k!=='asset'){if(st)doc.s=st;if(en)doc.e=en}if((k==='loan'||k==='save')&&pay!=null)doc.pay=pay;if(k==='save'||k==='dep')doc.tx=$('#lntx').value;
  id=id||'l'+Date.now().toString(36);
  if($('#lnev').checked&&doc.e&&k!=='asset'){const ei=doc.ev||'e'+Date.now().toString(36)+'l',o=D[ei]||{done:{}};persist(ei,{...o,title:nm+(k==='loan'?' 대출 만기':' 만기'),type:'once',start:doc.e,key:true,cat:'기타',memo:'자산·대출 연동'});doc.ev=ei}else if(doc.ev){persist(doc.ev,null);doc.ev=''}
  {const pd0=parseInt($('#lnpd').value)||0;if(pd0&&(k==='loan'||k==='save'))doc.pd=Math.min(31,Math.max(1,pd0));doc.fx=edId&&D[edId]&&D[edId].fx||'';const old=doc.fx&&D[doc.fx]?D[doc.fx]:null;
   if($('#lnfx').checked&&(k==='loan'||k==='save')){const amt=doc.pay||lnCalc(doc).pay||0;if(!(amt>0)){doc.fx=old?doc.fx:'';toast('월 상환·납입액을 입력하면 가계부에도 반영돼요.')}else{const nid=old?doc.fx:'f'+Date.now().toString(36)+'l';persist(nid,lnToF(doc,id,old,amt));doc.fx=nid;if(!old)toast('가계부 확정 고정비에도 함께 올렸어요.')}}
   else if(old){endFxL(doc.fx);doc.fx='';toast('가계부 고정비는 지난달까지만 남기고 연동을 풀었어요.')}}}
 else if(mod==='cd'){const nm=$('#fn').value.trim(),exp=$('#cdx').value;if(!nm){$('#fn').focus();return}if(!exp){$('#cdx').focus();return}
  const items=$('#cdi').value.split('\n').map(x=>x.trim()).filter(Boolean);doc={nm,exp,items,ok:edId&&D[edId].ok||{},memo:m,ev:edId&&D[edId].ev||''};id=id||'k'+Date.now().toString(36);
  if($('#lk').checked){const ds=ymd(new Date(+exp.slice(0,4),+exp.slice(5,7),0)),ei=doc.ev||'e'+Date.now().toString(36)+'k',o=D[ei]||{done:{}};persist(ei,{...o,title:nm+' 유효기간 만료',type:'once',start:ds,key:true,cat:'카드',memo:'카드 자동결제 연동'});doc.ev=ei}
  else if(doc.ev){persist(doc.ev,null);doc.ev=''}}
 else if(mod==='sub'){const nm=$('#fn').value.trim(),en=$('#e').value,amt=Math.round(+$('#a').value)||0,pd=Math.min(31,Math.max(0,parseInt($('#fd').value)||0));if(!nm){$('#fn').focus();return}
  doc={nm,cat:$('#sc').value,co:$('#sw').value.trim(),amt,pd,st:s,en,memo:m,ev:edId&&D[edId].ev||'',evFrom:!!(edId&&D[edId].evFrom)};id=id||'g'+Date.now().toString(36);if(doc.cat==='보험'){const I=readIns();if(Object.keys(I).length)doc.ins=I}
  if(doc.evFrom){const o=D[doc.ev];if(!o){doc.ev='';doc.evFrom=false}else if($('#lk').checked){if(o.type==='once'&&en)persist(doc.ev,{...o,start:en,sub:id})}else{const o2={...o};delete o2.sub;persist(doc.ev,o2);doc.ev='';doc.evFrom=false;toast('일정은 그대로 두고 연결만 풀었어요.')}}
  else if($('#lk').checked&&en){const ei=doc.ev||'e'+Date.now().toString(36)+'g',o=D[ei]||{done:{}};persist(ei,{...o,title:nm+' 만기',type:'once',start:en,key:true,cat:$('#sc').value==='보험'?'보험':$('#sc').value==='통신·인터넷'?'통신':'기타',memo:'가입현황 연동',sub:id});doc.ev=ei}
  else if(doc.ev){persist(doc.ev,null);doc.ev=''}
  {const rv=edId&&D[edId]&&D[edId].rv||'';if(rvWant(doc)&&$('#lk').checked)doc.rv=subRv(doc,rv);else{if(rv&&D[rv])persist(rv,null);delete doc.rv}}
  doc.fx=edId&&D[edId]&&D[edId].fx||'';gFm=$('#gfmw').classList.contains('hide')?'':($('#gfm').value||'');gSyncF(doc,id);gFm=''}
 else if(mod==='vx'){const nm=$('#fn').value.trim(),a=Math.round(+$('#a').value),d=Math.min(31,Math.max(1,parseInt($('#fd').value)||1));if(!nm){$('#fn').focus();return}if($('#a').value===''||!(a>=0)){$('#a').focus();return}doc={nm,a,d,ym:edId?D[edId].ym:ymd(lmo).slice(0,7),memo:m};id=id||'m'+Date.now().toString(36)}
 else if(mod==='fx'){const nm=$('#fn').value.trim(),a=Math.round(+$('#a').value),d=Math.min(31,Math.max(1,parseInt($('#fd').value)||1)),f=$('#fe').value,z=$('#fz').value;
  if(!nm){$('#fn').focus();return}const gc=$('#fg').value==='card';if(!gc&&($('#a').value===''||!(a>=0))){$('#a').focus();return}if(!f){$('#fe').focus();return}if(z&&z<f){alert('종료월이 시작월보다 빠를 수 없어요.');return}
  if(edId){doc=JSON.parse(JSON.stringify(D[edId]));doc.nm=nm;doc.en=z;const h=doc.h.filter(x=>x.f!==f);doc.h=h;const cv=curV(doc,f);if(!cv||cv.d!==d||cv.a!==a)h.push({f,d,a});doc.h=h.sort((x,y)=>x.f<y.f?-1:1)}
  else{doc={nm,st:f,en:z,h:[{f,d,a}]};id='f'+Date.now().toString(36)}
  const ym0=ymd(lmo).slice(0,7);doc.g=$('#fg').value;doc.nm0=$('#fr').checked;if(doc.g==='ins'&&$('#lkx').checked){const I=readIns();if(Object.keys(I).length){doc.ins=I;if(I.r)doc.nm0=I.r==='갱신'||I.r==='mix'}else delete doc.ins}else delete doc.ins;const fo=$('#fo').value.trim();if(gc){doc.mn={...(doc.mn||{})};if(fo)doc.mn[ym0]=fo;else delete doc.mn[ym0]}else doc.nt=fo;{const pc=$('#fpc').value;if(!gc&&pc)doc.pc=pc;else delete doc.pc}if(gc){const co=$('#fco').value;if(co)doc.co=co;else delete doc.co}if(gc){doc.u={...(doc.u||{})};doc.p={...(doc.p||{})};const fu=$('#fu').value,fp=$('#fp').value;if(fu==='')delete doc.u[ym0];else doc.u[ym0]=Math.round(+fu);if(fp==='')delete doc.p[ym0];else doc.p[ym0]=Math.round(+fp)}
  fSyncG(doc,id)}
 else if(mod==='car'){const it=[...$$('#tg .on')].map(b=>b.textContent),km=Math.round(+$('#o').value)||0;if(!it.length){alert('정비 항목을 선택해 주세요.');return}doc={veh:$('#v').value,date:s,km,items:it,amt:Math.round(+$('#a').value)||0,memo:m};cvh=doc.veh;id=id||'c'+Date.now().toString(36)}
 else{const amt=Math.round(+$('#a').value);if(!(amt>0)){$('#a').focus();return}
  if(mod==='led'){if(!edId&&!dupOk&&by('t').some(i=>{const x=D[i];return x.amt===amt&&x.date===s&&(x.shop||'')===$('#sp').value.trim()})){dupOk=true;toast('같은 날짜·금액·사용처의 내역이 이미 있어요. 그래도 저장하려면 한 번 더 누르세요.');return}doc={type:lt,amt,cat:$('#c').value,date:s,memo:m,shop:$('#sp').value.trim(),card:lt==='out'&&$('#cdk').checked};{const o=edId&&D[edId]||{};['src','auto','bm'].forEach(k=>{if(o[k]!=null)doc[k]=o[k]});const cn=$('#tcn').value;if(doc.card&&cn)doc.cn=cn;if(doc.bm&&(!doc.card||doc.date.slice(0,7)!==o.date.slice(0,7)))delete doc.bm}id=id||'t'+Date.now().toString(36);lmo=prs(s)
   if(edId&&D[edId]&&D[edId].hb){doc.hb=D[edId].hb;hbOf(edId).forEach(k=>{if(k!==edId&&D[k].cat!==doc.cat)persist(k,{...D[k],cat:doc.cat})})}
   {const n=+$('#hbn').value||1;if(!edId&&doc.card&&n>1){hbSplit(doc,n,id).forEach(([k,v])=>persist(k,v));toast(n+'개월 할부로 나눠 '+n+'건을 넣었어요. (월 약 '+won(Math.floor(amt/n))+')');closeSheet();return}}}
  }
 persist(id,doc);closeSheet()};
let tt=0,dt=0;
function rstDel(){['#del','#del2'].forEach(q=>{const x=$(q);delete x.dataset.arm;x.textContent='삭제';x.style.color=q==='#del2'?'var(--warn)':'';x.style.borderColor=''})}
const doDel=()=>{if(!$('#del').dataset.arm){['#del','#del2'].forEach(q=>{const x=$(q);x.dataset.arm='1';x.textContent=mod==='fx'?'모든 달에서 삭제?':mod==='led'&&hbOf(edId).length>1?'할부 '+hbOf(edId).length+'건 모두 삭제?':mod==='sub'&&D[edId]&&D[edId].rv&&D[D[edId].rv]?'정말 삭제? (갱신 일정도 삭제)':'정말 삭제?';x.style.color='var(--warn)';x.style.borderColor='var(--warn)'});clearTimeout(dt);dt=setTimeout(rstDel,3500);return}
 clearTimeout(dt);rstDel();{const g0=D[edId];if(mod==='sub'&&g0&&g0.fx&&D[g0.fx]){const f0=D[g0.fx];if(f0.ins||INS_RX.test(f0.nm||'')){endFx(g0.fx);toast('가계부 고정비는 지난달까지만 남기고 종료했어요.')}else{const o={...f0,nl:true};delete o.gs;persist(g0.fx,o);toast('가계부 고정비는 그대로 두고 연결만 풀었어요.')}}if(mod==='fx'&&g0&&g0.gs&&D[g0.gs]){persist(g0.gs,{...D[g0.gs],fx:''});toast('가입현황의 보험은 그대로 두고 연결만 풀었어요.')}if(mod==='fx'&&g0&&g0.ls&&D[g0.ls]){persist(g0.ls,{...D[g0.ls],fx:''});toast('자산·대출은 그대로 두고 연결만 풀었어요.')}if(mod==='ln'&&g0&&g0.fx&&D[g0.fx]){endFxL(g0.fx);toast('가계부 고정비는 지난달까지만 남기고 종료했어요.')}if(mod==='sub'&&g0&&g0.evFrom&&D[g0.ev]){const o2={...D[g0.ev]};delete o2.sub;persist(g0.ev,o2)}else if((mod==='sub'||mod==='cd'||mod==='ln')&&g0&&g0.ev)persist(g0.ev,null);if(mod==='sch'&&g0&&g0.sub&&D[g0.sub])persist(g0.sub,{...D[g0.sub],ev:'',evFrom:false});if(mod==='sub'&&g0&&g0.rv&&D[g0.rv])persist(g0.rv,null);if(mod==='sch'&&g0){const gr=by('g').find(i=>D[i].rv===edId);if(gr)persist(gr,{...D[gr],rv:''})}if(mod==='led'){const H=hbOf(edId);if(H.length>1){H.forEach(k=>persist(k,null));toast('할부 '+H.length+'건을 모두 지웠어요.');closeSheet();return}}}persist(edId,null);closeSheet()};
$('#del').onclick=doDel;
$('#del2').onclick=doDel;
let mpEl=null,mpY=0;
function mpOpen(el){mpEl=el;const v=el.value||(TD().slice(0,7));mpY=parseInt(v.slice(0,4));mpDraw();$('#mpw').classList.add('open')}
function mpDraw(){const cur=mpEl.value,t=TD().slice(0,7);$('#mpy').textContent=mpY+'년';const g=$('#mpg');g.innerHTML='';for(let i=1;i<=12;i++){const v=mpY+'-'+String(i).padStart(2,'0'),b=mk('button',(v===cur?'on ':'')+(v===t?'td':''),i+'월');b.onclick=()=>{mpEl.value=v;mpEl.dispatchEvent(new Event('input',{bubbles:true}));mpEl.dispatchEvent(new Event('change',{bubbles:true}));$('#mpw').classList.remove('open')};g.appendChild(b)}}
function goTo(m,id){const o=D[id];if(!o)return;let nm=o.nm||o.title||'';
 if(m==='sub'){sgv='a';sf='전체';setView('sub')}else if(m==='ln'){sgv='l';setView('sub')}else if(m==='fx'){lvw='s';setView('led')}else if(m==='sch'){sel=o.start||sel;cur=prs(sel);setView('sch')}
 setTimeout(()=>{const sec=document.querySelector('section.on');if(!sec)return;let best=null;sec.querySelectorAll('.tile,.tli,.item,.it,.trow,.row').forEach(el=>{const t=el.textContent||'';if(t.includes(nm)&&(!best||t.length<best.textContent.length))best=el});
  if(best){best.scrollIntoView({block:'center',behavior:'smooth'});best.classList.remove('flash');void best.offsetWidth;best.classList.add('flash');setTimeout(()=>best.classList.remove('flash'),2200)}else toast('"'+nm+'" 항목을 이 화면에서 찾지 못했어요.')},180)}
