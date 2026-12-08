const C='home-v3';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','manifest.json','icon-192-v2.png','icon-512-v2.png','css/base.css','css/theme.css','css/report.css','css/misc.css','css/sheet.css','css/monthpicker.css','js/config.js','js/core.js','js/schedule.js','js/ledger.js','js/car.js','js/sub.js','js/sheet.js','js/settings.js','js/report.js','js/main.js'])).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))))});
