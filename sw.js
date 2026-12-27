/* غيّر الرقم مع كل رفع جديد عشان يظهر للناس إن فيه تحديث */
const C='app-v32',F=['./','index.html','feat.js','plus.js','adhkar.js','settings.js','ext.js','up.js','ext.css','up.css','adhkar.json','lib.json','manifest.webmanifest','icon-192.png','mudawen.html','mudawen.js','md.js','md-plus.js','track.js','plan.js','srs.js','cards.js','firebase-config.js','sync.js','ez.js','extras.js','uni.js','shell.js','fixes.js','batch.js','batch.json','notes.html'];
self.oninstall=e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>skipWaiting()));
self.onactivate=e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('app-v')&&n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim()));
self.onfetch=e=>{const u=new URL(e.request.url),own=u.origin===location.origin;if(e.request.method!=='GET'||!(own||/jsdelivr|cdnjs|unpkg|tailwindcss|fonts\.|gstatic/.test(u.host)))return;
e.respondWith(fetch(e.request,own?{cache:'no-cache'}:{}).then(r=>{if(r.ok||r.type==='opaque'){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))};
self.onnotificationclick=e=>{e.notification.close();e.waitUntil(clients.openWindow('./'))};
