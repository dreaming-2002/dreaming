/* 11.51 고정비 '항목' 고르기(사용자 2026-12-22): 관리비면 관리비 칸만, 보험이면 보험 칸만.
   f.kd = 항목 종류. 없는 옛 항목은 fkOf가 연결된 곳·이름으로 짐작(화면만, 그 항목을 저장할 때 kd도 저장).
   칸 규칙(fkVis): m=바로 보임, r='더 보기'를 눌러야 보임, 나머지는 숨김. 단 이미 적힌 값이 있는 칸은 늘 보여 줌 */
const FK={
 va:{t:'관리비 · 공과금',nm:'관리비',m:['va'],r:['pc','fz','who','kw','cat','fo']},
 ins:{t:'보험',ph:'예: 실비보험, 암보험',m:['who','pc'],r:['kw','cat','fo']},
 ln:{t:'대출',ph:'예: 주택담보대출',m:['fz'],r:['pc','who','cat','fo'],z:'완납 월 (선택)'},
 sv:{t:'적금',ph:'예: 청년적금',m:['fz'],r:['pc','who','cat','fo'],z:'만기 월 (선택)'},
 tel:{t:'통신비 · 인터넷',nm:'통신비',m:['who','pc'],r:['va','fz','kw','cat','fo']},
 sub:{t:'구독 · 렌탈 · 멤버십',ph:'예: 넷플릭스, 정수기 렌탈',m:['pc'],r:['fz','who','kw','cat','fo']},
 edu:{t:'학원비 · 교육비',nm:'학원비',m:['who','pc','kw'],r:['fz','cat','fo']},
 card:{t:'카드 (전월 사용분이 이번 달 결제)',ph:'예: KB국민카드',m:['fo'],r:['fz']},
 etc:{t:'직접 입력',ph:'예: 부모님 용돈, 모임 회비',m:['va','fz','pc','who','kw','cat','fo','nm0'],r:[]}};
const FKLK={ins:'보험',tel:'통신·구독',sub:'통신·구독',ln:'대출·예금',sv:'대출·예금'};// 가입현황과 잇는 항목
const FKCAT={ins:'보험',ln:'대출',edu:'교육'};
const FKW={va:'#fvw',fz:'#fzw',pc:'#pcw',who:'#fww',kw:'#fkww',cat:'#fcatw',fo:'#fow',nm0:'#frw'};
const gKd=g=>g.cat==='보험'?'ins':g.cat==='통신·인터넷'?'tel':'sub';
const fkCat=(k,nm)=>k==='ins'?'보험':k==='tel'?'통신·인터넷':k==='sub'?(/렌탈|정수기|비데|공기청정|멤버/.test(nm||'')?'렌탈·멤버십':'구독'):'';
const insNm=f=>f.kd?f.kd==='ins':INS_RX.test(f.nm||'');
/* 이름이 학원·특활비 등이면 '어린이' 글자 때문에 보험으로 자동 등록된 것이라도 교육비로 봄 */
const EDUX=/학원|특활|학습|밀크\s*T|유치원|어린이집|방과후|교육|과외|교재|급식|레슨/i,fkEdu=f=>EDUX.test(f.nm||'')&&!/보험/.test(f.nm||'');
function fkOf(f){if(f.g==='card')return'card';if(f.ls&&D[f.ls])return D[f.ls].k==='save'?'sv':'ln';if(!f.kd&&fkEdu(f)&&(!f.gs||!D[f.gs]||D[f.gs].memo==='가계부에서 자동 연동'))return'edu';if(f.gs&&D[f.gs])return gKd(D[f.gs]);if(FK[f.kd])return f.kd;if(f.va)return'va';if(f.ins)return'ins';const n=f.nm||'';
 if(!/보험/.test(n)){if(/대출|상환|이자/.test(n))return'ln';if(/적금|청약/.test(n))return'sv';if(/관리비|공과금|전기|가스|수도|난방/.test(n))return'va'}
 if(INS_RX.test(n))return'ins';if(/통신|휴대폰|핸드폰|인터넷|선택약정|요금제|알뜰폰|유플러스|SKT|SK텔레콤|KT|LG\s*U/i.test(n))return'tel';if(/구독|멤버|렌탈|정수기|비데|넷플|유튜브|멜론|티빙|웨이브|디즈니|쿠팡\s*와우/i.test(n))return'sub';return'etc'}
const fkLinked=e=>!!((e.ls&&D[e.ls])||(e.gs&&D[e.gs])||(fkOf(e)==='ins'&&!e.nl));
let fkM=false;
$('#fkd').innerHTML='<option value="">골라 주세요</option>'+Object.keys(FK).map(k=>'<option value="'+k+'">'+FK[k].t+'</option>').join('');
/* 입력창을 열 때(모든 종류의 입력창에서 부름) */
function fkOpen(e){const on=mod==='fx',k=on&&e?fkOf(e):'';fkM=false;$('#fkdw').classList.toggle('hide',!on);$('#fkd').value=k;$('#fkd').disabled=!!(on&&e&&e.ls&&D[e.ls]);$('#fba').value='';const s=e&&((e.gs&&D[e.gs])||(e.ls&&D[e.ls]));$('#fcm').value=on&&s&&s.co||'';if(on)fkUse(k);else $('#fn').placeholder=mod==='cd'?'예: KB국민카드':mod==='vx'?'예: 현금 사용, 경조사비':''}
function fkUse(k){$('#fg').value=k==='card'?'card':'ins';$('#fn').placeholder=FK[k]&&(FK[k].ph||'예: '+FK[k].nm)||'';fgc()}
/* 항목을 직접 고르거나 바꿀 때 */
function fkPick(k){const o=$('#fn').value.trim();if(!o||Object.values(FK).some(x=>x.nm===o))$('#fn').value=FK[k]&&FK[k].nm||(edId?o:'');
 $('#lkx').checked=!!FKLK[k];const va=k==='va'||(k==='etc'&&$('#fva').checked);if($('#fva').checked!==va){$('#fva').checked=va;if(!va&&!edId&&$('#fd').value==='31')$('#fd').value='';$('#fva').onchange()}
 fkUse(k);fcatFill({...(edId&&D[edId]||{}),nm:$('#fn').value,kd:k,cat:$('#fcat').value})}
function fkVis(){fdHint();const fx=mod==='fx',k=fx?$('#fkd').value:'';$('#sheet .box').classList.toggle('nk',fx&&!k);
 if(!fx){['va','who','kw','cat','fo','nm0'].forEach(x=>$(FKW[x]).classList.remove('hide'));['#fmr','#fcmw','#fbaw','#fkh'].forEach(q=>$(q).classList.add('hide'));return}if(!k)return;
 const F=FK[k],pe=$('#ipe').value,has={va:$('#fva').checked,fz:!!$('#fz').value&&!(k==='ins'&&$('#fz').value===pe),pc:!!$('#fpc').value,who:!!fwv,kw:!!$('#fkw').value.trim(),cat:!!$('#fcat').value,fo:!!$('#fo').value.trim(),nm0:$('#fr').checked&&k!=='ins'&&k!=='card'};let more=0;
 Object.keys(FKW).forEach(x=>{const no=k==='card'&&!['fz','fo'].includes(x),r=F.r.includes(x)&&!has[x]&&!no;if(r)more++;$(FKW[x]).classList.toggle('hide',no||!(F.m.includes(x)||has[x]||(r&&fkM)))});
 $('#kww').classList.remove('hide');$('#fmr').classList.toggle('hide',!more);$('#fmr').textContent=fkM?'접기 ▴':'더 보기 ▾';if(k==='card')$('#cfi').classList.add('hide');
 $('#fzl').textContent=F.z||'종료월 (선택)';
 const e=edId&&D[edId],lk=!!FKLK[k]&&$('#lkx').checked,L=e&&e.ls&&D[e.ls];$('#fcmw').classList.toggle('hide',!lk||!!L);$('#fcml').textContent=(k==='ins'?'보험사':k==='tel'?'통신사':k==='ln'||k==='sv'?'금융사':'업체')+' (선택)';$('#fcm').placeholder=k==='ins'?'예: 현대해상, 메리츠':k==='tel'?'예: SK텔레콤, KT':k==='ln'||k==='sv'?'예: 국민은행':'예: 넷플릭스, 코웨이';
 $('#fbaw').classList.toggle('hide',!(lk&&k==='ln'&&!L));const h=!lk?'':L?'이율·잔액은 가입현황에서 고쳐요.':k==='sub'?'1년에 한 번 내면 저장한 뒤 가입현황에서 \'연간\'으로 바꿔 주세요.':'';$('#fkh').textContent=h;$('#fkh').classList.toggle('hide',!h)}
/* 저장 전 확인: 대출 잔액, 같은 항목을 두 번 넣는 것(한 번 더 누르면 저장) */
function fkCheck(k,nm){const m=lnMatch(nm,k),lk=$('#lkx').checked,ed=edId&&D[edId]||{};
 if(k==='ln'&&lk&&!m&&!ed.ls&&!(+$('#fba').value>0)){$('#fba').focus();toast('남은 대출 잔액을 넣어 주세요. 대략 적어도 돼요.');return false}
 if(edId||dupOk)return true;const t=TD().slice(0,7),nn=s=>(s||'').replace(/\s+/g,'').toLowerCase(),live=i=>D[i]&&!(D[i].en&&D[i].en<t);
 if((m&&D[m].fx&&live(D[m].fx))||by('f').some(i=>live(i)&&nn(D[i].nm)===nn(nm)&&fxWho(i)===fwv)){dupOk=true;toast('같은 이름의 고정비가 이미 있어요. 두 번 더해질 수 있으니 확인해 주세요. 그래도 넣으려면 저장을 한 번 더 누르세요.');return false}return true}
