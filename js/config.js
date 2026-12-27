/* 앱 버전·Firebase 연결 정보 — 수정할 때마다 APP_VERSION 올리기 */
const APP_VERSION='11.79';
const FBCFG={apiKey:"AIzaSyDiEtlSd7if_8-u-tivQMfUnmYoT4Zltnw",authDomain:"dreaming-2002.firebaseapp.com",projectId:"dreaming-2002",storageBucket:"dreaming-2002.firebasestorage.app",messagingSenderId:"900683581006",appId:"1:900683581006:web:8e311ba712daa04081251f"};
/* 11.77 보안 설정(CSP, index.html 맨 위)이 무언가를 막으면 이 기기에 기록(최근 10개) + 한 번 알려 줌 → 설정 '문제가 생겼을 때 → 데이터 점검'에 보임 */
const cspLog=()=>{try{return JSON.parse(localStorage.getItem('cspv')||'[]')}catch(e){return []}};
document.addEventListener('securitypolicyviolation',e=>{if(/extension/.test(String(e.sourceFile||'')+e.blockedURI))return;let u=String(e.blockedURI||'');try{u=new URL(u).host||u}catch(x){}const d=String(e.effectiveDirective||e.violatedDirective||'').split(' ')[0];
 const L=cspLog();if(!L.some(x=>x.u===u&&x.d===d)){L.unshift({u,d,at:new Date().toISOString()});try{localStorage.setItem('cspv',JSON.stringify(L.slice(0,10)))}catch(x){}}
 console.warn('보안 설정이 막음:',d,u);if(!window.__cspT){window.__cspT=1;setTimeout(()=>{if(typeof toast==='function')toast('보안 설정이 막은 것이 있어요 ('+u+'). 이상하면 알려 주세요.')},1500)}});
/* 11.78 접속에 걸린 시간(화면 열기부터, 밀리초): ver=버전 확인, auth=로그인 확인, data=자료 도착 → 마지막 접속 것을 기억, 설정 '데이터 점검'에 보임 */
const bootT={};function bootMark(k){if(bootT[k]!=null)return;bootT[k]=Math.round(performance.now());if(k==='data')try{localStorage.setItem('boot',JSON.stringify({...bootT,at:new Date().toISOString(),v:APP_VERSION}))}catch(e){}}
