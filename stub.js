(function(){const S={};const key=(p)=>p;
function snap(path){const pre=path+'/';const docs=Object.keys(S).filter(k=>k.startsWith(pre)&&!k.slice(pre.length).includes('/')).map(k=>{const v=JSON.stringify(S[k]);/* 진짜처럼 받은 때의 내용 그대로 */return{id:k.slice(pre.length),data:()=>JSON.parse(v),exists:true,ref:null}});return{size:docs.length,docs,empty:!docs.length,forEach:f=>docs.forEach(f)}}
const L={};
function Coll(path){const c={doc:id=>Doc(path+'/'+id),limit(){return c},orderBy(){return c},where(){return c},get:async()=>snap(path),onSnapshot(o,f){const cb=typeof o==='function'?o:f;(L[path]=L[path]||[]).push(cb);setTimeout(()=>cb(snap(path)),0);return()=>{}},add:async d=>{S[path+'/x'+Math.random()]=d}};return c}
function fire(path){(L[path]||[]).forEach(cb=>cb(snap(path)))}
function Doc(path){const par=path.slice(0,path.lastIndexOf('/'));return{id:path.split('/').pop(),collection:n=>Coll(path+'/'+n),get:async()=>({exists:path in S,data:()=>S[path]&&JSON.parse(JSON.stringify(S[path])),id:path.split('/').pop()}),set:async(d,o)=>{if(JSON.stringify(d,(k,v)=>v===undefined?'__U':v).includes('"__U"'))throw new Error('UNDEFINED in '+path);S[path]=o&&o.merge?{...(S[path]||{}),...d}:JSON.parse(JSON.stringify(d));fire(par)},delete:async()=>{delete S[path];fire(par)},update:async u=>{if(!S[path])throw new Error('NOT FOUND '+path);const d=JSON.parse(JSON.stringify(S[path]));Object.entries(u).forEach(([n,v])=>{if(v===undefined)throw new Error('UNDEFINED in '+path);const k=n.split('.'),q=k.pop(),t=k.reduce((a,x)=>a[x]=a[x]||{},d);if(v===null)delete t[q];else t[q]=v});S[path]=JSON.parse(JSON.stringify(d));fire(par)},onSnapshot(cb){setTimeout(()=>cb({exists:path in S,data:()=>S[path]}),0);return()=>{}}}}
const db={collection:n=>Coll(n),enablePersistence:async()=>{},runTransaction:async f=>f({get:async r=>r.get(),set:(r,d,o)=>r.set(d,o),update(){},delete(){}}),batch:()=>{const W=[];return{set(r,d,o){W.push(()=>r.set(d,o))},delete(r){W.push(()=>r.delete())},update(r,u){W.push(()=>r.update(u))},commit:async()=>{for(const f of W)await f()}}}};
window.__S=S;window.__fire=fire;
window.firebase={initializeApp(){},auth:Object.assign(()=>({onAuthStateChanged(cb){setTimeout(()=>cb({email:'t@t.t',uid:'u'}),50)},signOut(){},signInWithPopup(){}}),{GoogleAuthProvider:function(){}}),firestore:Object.assign(()=>db,{FieldValue:{delete:()=>null},FieldPath:{documentId:()=>'__name__'}})};
const P='households/main/data/';
S[P+'e1']={title:'선택약정만기',type:'once',start:'2026-12-20',key:true,cat:'통신',done:{}};
S[P+'t1']={type:'out',amt:12000,cat:'식비',date:'2026-12-03',memo:'',shop:'a',card:true};
S[P+'fA']={nm:'삼성 암보험',st:'2024-01',en:'',h:[{f:'2024-01',d:15,a:60000}],g:'ins',nm0:false,ins:{k:'암',pp:'20년납'}};
S[P+'fB']={nm:'실비보험',st:'2022-01',en:'',h:[{f:'2022-01',d:5,a:30000}],g:'ins',nm0:true};
S[P+'fC']={nm:'통신비',st:'2022-01',en:'',h:[{f:'2022-01',d:25,a:90000}],g:''};
S[P+'g1']={nm:'실비보험',cat:'보험',co:'',amt:0,pd:0,st:'',en:'',memo:'',ev:'',evFrom:false};
S[P+'c1']={veh:Object.keys(window.VID||{})[0]||'',date:'2026-10-01',km:10000,items:['엔진오일'],amt:80000,memo:''};
})();
