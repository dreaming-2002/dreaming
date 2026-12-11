/* 공통 도우미($, mk, persist, render, toast, 날짜 계산, 금액 입력칸) */
/* 금액 입력칸: 쓰는 동안 1,000 처럼 자동으로 쉼표가 들어가요. 읽을 때는 숫자만 나와요. */
(function(){const d=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value'),fm=v=>{v=String(v==null?'':v).replace(/[^\d]/g,'');return v===''?'':v.replace(/\B(?=(\d{3})+(?!\d))/g,',')};
 window.initMoney=()=>document.querySelectorAll('input[data-money]').forEach(el=>{if(el._mn)return;el._mn=1;
  Object.defineProperty(el,'value',{get(){return d.get.call(el).replace(/[^\d]/g,'')},set(v){d.set.call(el,fm(v))},configurable:true});
  el.addEventListener('input',()=>{const cur=d.get.call(el),pos=el.selectionStart==null?cur.length:el.selectionStart,digits=cur.slice(0,pos).replace(/[^\d]/g,'').length,out=fm(cur);d.set.call(el,out);let p=0,c=0;while(p<out.length&&c<digits){if(/\d/.test(out[p]))c++;p++}try{el.setSelectionRange(p,p)}catch(e){}})})})();
const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s),P=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+P(d.getMonth()+1)+'-'+P(d.getDate());
const prs=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const dd=(a,b)=>Math.round((prs(a)-prs(b))/864e5),dim=(y,m)=>new Date(y,m+1,0).getDate();
const fm=n=>Math.round(n).toLocaleString('ko-KR'),won=n=>fm(n)+'원',TD=()=>ymd(new Date());
const UN={day:'일',week:'주',month:'개월',year:'년'},UE={day:'매일',week:'매주',month:'매월',year:'매년'};
const LC={out:['식비','카페·간식','교통','주유·차량','관리비','주거·통신','보험','대출','의료','쇼핑','생활용품','문화·여가','교육','경조사','현금','기타','미분류'],in:['급여','부수입','기타']},KD=['주유','정비·부품','세차','보험·세금','주차·통행','기타'];
const V={sch:'일정',led:'가계부',car:'차계부',fx:'고정 항목',vx:'변동 항목',sub:'가입',set:'설정',cd:'카드 자동결제',ln:'자산·대출'};
let sgv='a',cgo='',dupOk=false,kcat='전체',fview='g',lbasis='pay',kmode='',sf='전체',lvw='s',dper='m',dsel='',hf='전체',cvh='소나타',D={},col=null,cur=new Date(),lmo=new Date(),sel=ymd(new Date()),view='sch',edId=null,mod='sch',type='once',lt='out';
const by=p=>Object.keys(D).filter(i=>i[0]===p);
function persist(id,doc){if(doc)D[id]=doc;else delete D[id];
 if(col){(doc?col.doc(id).set(doc):col.doc(id).delete()).catch(()=>{$('#st').textContent='저장 실패: 다시 시도해 주세요'})}
 else{try{localStorage.setItem('sch',JSON.stringify(D))}catch(e){}}render()}
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
function render(){applyCfg();rAlerts();rCardAl();rUncatAl();rBillAl();rOldAl();rAcadAl();rLinkAl();autoInsLink();rInsAl();if(view==='sch'){rSch();rKey()}else if(view==='led'){rLed();rFx()}else if(view==='car')rCar2();else if(view==='sub')rSubAll();else if(view==='set'){rNtf();rAsk();rCco()}}
const tile=(c,f)=>{const t=mk('div','tile');t.style.setProperty('--c',c);if(f)t.onclick=f;return t};
const prevYm=ym=>{const[y,m]=ym.split('-').map(Number);return ymd(new Date(y,m-2,1)).slice(0,7)};
const ymAdd=(ym,n)=>{const[a,b]=ym.split('-').map(Number),t=a*12+(b-1)+n;return Math.floor(t/12)+'-'+String(t%12+1).padStart(2,'0')};
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)};
window.alert=toast;
function setView(v){view=v;$$('section').forEach(s=>s.classList.toggle('on',s.id===v));$$('#nv [data-v]').forEach(b=>b.classList.toggle('on',b.dataset.v===v));$('#add').textContent='+ '+V[v]+' 추가';$('#add').classList.toggle('hide',v==='set');render()}
