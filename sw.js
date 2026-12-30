// 캐시 이름은 앱 버전(APP_VERSION)을 따라감: index.html이 'sw.js?v=버전'으로 등록 → 버전이 바뀌면 새 서비스워커가 설치되고 옛 캐시는 삭제됨
const V=new URL(location.href).searchParams.get('v')||'0';
const C='home-'+V;
// 인터넷 없이 켜기(v10.15): Firebase 코드·글꼴(다른 주소)도 휴대폰에 저장. 주소에 버전이 들어 있어 내용이 안 바뀌므로 버전이 올라가도 지우지 않음
const X='home-ext-1',EXT=/^https:\/\/(www\.gstatic\.com\/firebasejs\/|fonts\.googleapis\.com\/|fonts\.gstatic\.com\/|cdn\.jsdelivr\.net\/gh\/orioncactus\/pretendard)/;
const FB=['app','auth','firestore','messaging'].map(n=>'https://www.gstatic.com/firebasejs/10.12.2/firebase-'+n+'-compat.js');
const preExt=()=>caches.open(X).then(c=>Promise.all(FB.map(u=>c.match(u).then(m=>m||fetch(u,{mode:'no-cors'}).then(res=>c.put(u,res)))))).catch(()=>{});
// v10.73: 서버(GitHub Pages) 앞단 캐시는 배포 뒤 최대 10분 옛 파일을 줄 수 있음 → 주소 뒤에 매번 다른 글자(?_=시각)를 붙여 항상 원본에서 받음(저장은 원래 주소로)
const fresh=u=>{const x=new URL(u,location.href);x.searchParams.set('_',Date.now());return fetch(x.href,{cache:'no-store',credentials:'same-origin'})};
const SLOW=new Set();// 저장본으로 연 화면(11.91)
self.addEventListener('install',e=>{e.waitUntil(Promise.all([preExt(),caches.open(C).then(c=>Promise.all(['./','index.html','manifest.json','icon-192-v2.png','icon-512-v2.png','css/base.css','css/theme.css','css/report.css','css/misc.css','css/sheet.css','css/monthpicker.css','css/pc.css','css/gloss.css','js/config.js','js/core.js','js/custom.js','js/schedule.js','js/ledger.js','js/car.js','js/sub.js','js/fxkind.js','js/sheet.js','js/settings.js','js/trash.js','js/cards.js','js/notify.js','js/report.js','js/main.js'].map(u=>fresh(u).then(res=>{if(res.ok)return c.put(u,res)})))).catch(()=>{})]));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==X).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
 // 다른 주소의 Firebase 코드·글꼴: 저장된 게 있으면 바로 쓰고(빠름·인터넷 없어도 됨), 없으면 받아서 저장
 if(EXT.test(r.url)){const css=r.url.startsWith('https://fonts.googleapis.com/');
  e.respondWith(caches.open(X).then(c=>c.match(r).then(m=>{const get=()=>fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res});
   if(m){if(css)get().catch(()=>{});return m}return get()})));return}
 if(new URL(r.url).origin!==location.origin)return;
 // 버전 확인 요청(v10.58, ?vc=): 저장하지 않고 항상 서버에서
 if(new URL(r.url).searchParams.has('vc')){e.respondWith(fetch(r.url,{cache:'no-store',credentials:'same-origin'}));return}
 // 네트워크 우선 + 앞단 캐시도 건너뜀(fresh) → 온라인이면 항상 최신 파일, 오프라인이면 저장된 캐시
 // 11.91 인터넷이 아주 약해 첫 화면이 5초 안에 안 오면 저장된 화면으로 열고(전엔 끝없이 기다렸음), 그 화면이 부르는 파일도 저장본에서(버전이 섞이지 않게, SLOW). 서버가 오류를 줘도 저장본
 const nav=r.mode==='navigate',old=()=>caches.match(r).then(m=>m||(nav?caches.match('index.html'):undefined));
 if(!nav&&SLOW.has(e.clientId)){e.respondWith(old().then(m=>m||fresh(r.url)));return}
 let late=false;const net=fresh(r.url).then(res=>{if(!res.ok)return old().then(m=>m||res);if(!late){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res});
 if(!nav){e.respondWith(net.catch(()=>old().then(m=>m||Response.error())));return}
 e.respondWith(Promise.race([net.catch(()=>null),new Promise(k=>setTimeout(k,5000))]).then(res=>res||old().then(m=>{if(!m)return net;late=true;if(e.resultingClientId)SLOW.add(e.resultingClientId);return m})))});
// 주요 일정 알림(v9.6): Apps Script가 FCM으로 보낸 알림을 표시(앱이 꺼져 있어도 동작)
self.addEventListener('push',e=>{let p={};try{p=e.data?e.data.json():{}}catch(x){p={data:{body:e.data&&e.data.text()}}}
 const d={...(p.notification||{}),...(p.data||{})};
 e.waitUntil(self.registration.showNotification(d.title||'우리집 관리',{body:d.body||'',icon:'icon-192-v2.png',badge:'icon-192-v2.png',tag:d.tag||undefined,data:{url:d.url||'./'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=new URL((e.notification.data&&e.notification.data.url)||'./',self.registration.scope).href;
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{const rp=new URL(u).searchParams.get('rp');for(const c of L){if(c.url.startsWith(self.registration.scope)&&'focus' in c){if(rp)c.postMessage({t:'rp',ym:rp});return c.focus()}}return clients.openWindow(u)}))});
// 알림 진단(v10.1): 앱의 "알림 진단" 버튼이 보내는 요청 → 서비스워커 안에서 직접 알림(실제 푸시와 같은 경로)
self.addEventListener('message',e=>{const d=e.data||{};if(d.t!=='ntdiag')return;const port=e.ports&&e.ports[0];
 e.waitUntil(self.registration.showNotification('진단 C · 서비스워커',{body:'이 알림이 보이면 C 성공',tag:d.tag})
  .then(()=>new Promise(r=>setTimeout(r,700))).then(()=>self.registration.getNotifications({tag:d.tag}))
  .then(n=>port&&port.postMessage('요청 성공 · '+(n.length?'브라우저에 생김':'브라우저에 없음')))
  .catch(x=>port&&port.postMessage('실패 '+(x.name||'')+' '+x.message)))});
