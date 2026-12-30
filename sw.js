/* غيّر الرقم مع كل رفع جديد: التطبيق بينزل كله مرة واحدة، والطالب بياخد النسخة الجديدة كاملة، مش خليط من القديم والجديد */
const C='app-v44',LIB='lib-v1',F=['./','index.html','easy.css','ext.css','up.css','app-name.js','easy-skin.js','adhan.umd.min.js','md.js','track.js','ext.js','cards.js','firebase-config.js','easy.js','easy-today.js','easy-plan.js','easy-course.js','easy-exams.js','easy-pad.js','easy-ai.js','easy-timer.js','easy-keep.js','easy-more.js','sync.js','feat.js','easy-quiz.js','easy-sum.js','easy-tools.js','adhkar.js','extras.js','up.js','easy-intro.js','guide/guide.css','guide/guide-text.js','guide/guide.js','easy-start.js','adhkar.json','lib.json','batch.json','manifest.webmanifest','icon-192.png','icon-512.png','icon-mask.png','mudawen.html','notes.html'];
const OUT=/jsdelivr|cdnjs|unpkg|fonts\.|gstatic/,BASE=new URL('./',location).pathname;
self.oninstall=e=>e.waitUntil((async()=>{
 await(await caches.open(C)).addAll(F.map(u=>new Request(u,{cache:'reload'})));
 /* النسخ القديمة (لحد ٣٧) كانت بتاخد كل ملف لوحده من النت: نستلم منها على طول، ونحتفظ بالمكتبات اللي نزلت قبل كده */
 const old=(await caches.keys()).filter(k=>/^app-v([12]?\d|3[0-7])$/.test(k));if(!old.length)return;
 const lib=await caches.open(LIB);for(const k of old){const c=await caches.open(k);for(const r of await c.keys())if(new URL(r.url).origin!==location.origin&&OUT.test(new URL(r.url).host))await lib.put(r,await c.match(r)).catch(()=>{})}
 await skipWaiting()})());
self.onactivate=e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('app-v')&&k!==C)await caches.delete(k);await clients.claim()})());
/* الصفحة هي اللي بتقول امتى نبدّل، بعد ما الطالب يدوس «حدّث» */
self.onmessage=e=>{if(e.data==='go')skipWaiting();if(e.data==='v')e.ports[0]?.postMessage(C)};
const mine=async(k,r)=>(await(await caches.open(C)).match(k,{ignoreSearch:true}))||fetch(r);
const fresh=async r=>{const c=await caches.open(C);try{const x=await Promise.race([fetch(r,{cache:'no-cache'}),new Promise((_,no)=>setTimeout(no,4000))]);if(!x.ok)throw 0;await c.put(r,x.clone());return x}catch(e){return(await c.match(r,{ignoreSearch:true}))||Response.error()}};
const lib=async r=>{const c=await caches.open(LIB),hit=await c.match(r);if(hit)return hit;const x=await fetch(r);if(x.ok||x.type==='opaque')c.put(r,x.clone()).catch(()=>{});return x};
self.onfetch=e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||r.headers.has('range'))return;
 if(u.origin!==location.origin){if(OUT.test(u.host))e.respondWith(lib(r));return}
 if(!u.pathname.startsWith(BASE))return;
 if(r.mode==='navigate'&&(u.pathname===BASE||u.pathname===BASE+'index.html'))return e.respondWith(mine('index.html',r));
 e.respondWith(/\/batch\.json$/.test(u.pathname)?fresh(r):mine(r,r))};
self.onnotificationclick=e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(l=>l[0]?l[0].focus():clients.openWindow('./')))};
