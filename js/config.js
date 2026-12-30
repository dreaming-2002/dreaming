/* 앱 버전·Firebase 연결 정보 — 수정할 때마다 APP_VERSION 올리기 */
const APP_VERSION='11.98';
const FBCFG={apiKey:"AIzaSyDiEtlSd7if_8-u-tivQMfUnmYoT4Zltnw",authDomain:"dreaming-2002.firebaseapp.com",projectId:"dreaming-2002",storageBucket:"dreaming-2002.firebasestorage.app",messagingSenderId:"900683581006",appId:"1:900683581006:web:8e311ba712daa04081251f"};
/* 11.78 접속에 걸린 시간(화면 열기부터, 밀리초): ver=버전 확인, auth=로그인 확인, data=자료 도착 → 마지막 접속 것을 기억, 설정 '데이터 점검'에 보임 */
const bootT={};function bootMark(k){if(bootT[k]!=null)return;bootT[k]=Math.round(performance.now());if(k==='data')try{localStorage.setItem('boot',JSON.stringify({...bootT,at:new Date().toISOString(),v:APP_VERSION}))}catch(e){}}
