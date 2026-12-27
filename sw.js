const C='app-v10',F=['./','feat.js','plus.js','adhkar.js','settings.js','adhkar.json','index.html','ext.js','ext.css','up.js','up.css','lib.json','manifest.webmanifest','icon-192.png'];
self.oninstall=e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>skipWaiting()));
self.onactivate=e=>e.waitUntil(clients.claim());
self.onfetch=e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||!(u.origin===location.origin||/jsdelivr|cdnjs|fonts\./.test(u.host)))return;
e.respondWith(fetch(e.request).then(r=>{const k=r.clone();caches.open(C).then(c=>c.put(e.request,k));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))};
self.onnotificationclick=e=>{e.notification.close();e.waitUntil(clients.openWindow('./'))};
