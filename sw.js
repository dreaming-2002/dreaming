// 캐시 이름은 앱 버전(APP_VERSION)을 따라감: index.html이 'sw.js?v=버전'으로 등록 → 버전이 바뀌면 새 서비스워커가 설치되고 옛 캐시는 삭제됨
const V=new URL(location.href).searchParams.get('v')||'0';
const C='home-'+V;
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','manifest.json','icon-192-v2.png','icon-512-v2.png','css/base.css','css/theme.css','css/report.css','css/misc.css','css/sheet.css','css/monthpicker.css','js/config.js','js/core.js','js/schedule.js','js/ledger.js','js/car.js','js/sub.js','js/sheet.js','js/settings.js','js/notify.js','js/report.js','js/main.js'].map(u=>new Request(u,{cache:'reload'})))).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 // 네트워크 우선 + 브라우저 HTTP 캐시 무시(no-cache) → 온라인이면 항상 최신 파일, 오프라인이면 저장된 캐시
 e.respondWith(fetch(r.url,{cache:'no-cache',credentials:'same-origin'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))))});
// 주요 일정 알림(v9.6): Apps Script가 FCM으로 보낸 알림을 표시(앱이 꺼져 있어도 동작)
self.addEventListener('push',e=>{let p={};try{p=e.data?e.data.json():{}}catch(x){p={data:{body:e.data&&e.data.text()}}}
 const d={...(p.notification||{}),...(p.data||{})};
 e.waitUntil(self.registration.showNotification(d.title||'우리집 관리',{body:d.body||'',icon:'icon-192-v2.png',badge:'icon-192-v2.png',tag:d.tag||undefined,data:{url:d.url||'./'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=new URL((e.notification.data&&e.notification.data.url)||'./',self.registration.scope).href;
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{for(const c of L){if(c.url.startsWith(self.registration.scope)&&'focus' in c)return c.focus()}return clients.openWindow(u)}))});
