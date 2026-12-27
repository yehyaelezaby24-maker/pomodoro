/* مزامنة اختيارية. localStorage هو الأصل، والدمج ثلاثي: آخر نسخة اتزامنت + الجهاز + السحابة */
(()=>{
const el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e};
const V='https://www.gstatic.com/firebasejs/13.5.1/firebase-',CH=200000,MD_KEY='mudawen_notion_v3',UI=['activeView','mode','activePageId'];
const obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v),canon=v=>JSON.stringify(v,(k,x)=>obj(x)?Object.fromEntries(Object.entries(x).sort()):x),same=(a,b)=>canon(a)===canon(b);
const parse=s=>{if(s==null)return undefined;try{return JSON.parse(s)}catch(e){return s}};
const merge=(b,l,r,add,first)=>{
 if(same(l,r)||same(r,b))return l;if(same(l,b))return r;if(l===undefined)return r;if(r===undefined)return l;
 if(add&&typeof l==='number'&&typeof r==='number')return first?Math.max(l,r):Math.max(0,l+r-(b||0));
 if(Array.isArray(l)&&Array.isArray(r)){const all=[...l,...r];
  if(all.every(x=>obj(x)&&x.id!=null)){const map=a=>new Map((a||[]).map(x=>[x.id,x])),B=map(b),L=map(l),R=map(r);
   return[...new Set([...L.keys(),...R.keys()])].map(i=>merge(B.get(i),L.get(i),R.get(i),add,first)).filter(x=>x!==undefined)}
  if(all.every(x=>obj(x)||typeof x==='string'||typeof x==='number')){const set=a=>new Set((a||[]).map(canon)),B=set(b),L=set(l),R=set(r);
   return[...l.filter(x=>!B.has(canon(x))||R.has(canon(x))),...r.filter(x=>!L.has(canon(x))&&!B.has(canon(x)))]}
  return Array.from({length:Math.max(l.length,r.length)},(_,i)=>merge(b?.[i],l[i],r[i],add,first)??null)}
 if(obj(l)&&obj(r)){const o={};for(const k of new Set([...Object.keys(l),...Object.keys(r)])){const v=merge(b?.[k],l[k],r[k],add,first);if(v!==undefined)o[k]=v}return o}
 return l};
const reconcile=(k,base,L,R)=>{if(R==null||L===R)return L;if(L==null)return R;
 const b=parse(base),l=parse(L),r=parse(R),first=base===undefined,m=merge(b,l,r,k==='tasbih',first);
 if(k==='pomo3'&&l?.days&&r?.days)m.days=merge(b?.days,l.days,r.days,true,first);
 return same(m,l)?L:same(m,r)?R:JSON.stringify(m)};
/* حالة الشاشة في مدوّن بتاعة الجهاز نفسه، مش بتتزامن */
const local=k=>{const s=localStorage.getItem(k);if(k!==MD_KEY||s==null)return s;const o=parse(s);if(!obj(o))return s;UI.forEach(x=>delete o[x]);return JSON.stringify(o)};
const apply=(k,v)=>{if(k===MD_KEY){const now=parse(localStorage.getItem(k))||{},o=parse(v);UI.forEach(x=>{if(now[x]!==undefined)o[x]=now[x]});v=JSON.stringify(o)}localStorage.setItem(k,v)};
const idb=(mode,run)=>new Promise((ok,no)=>{const o=indexedDB.open('mzSync',1);o.onupgradeneeded=()=>o.result.createObjectStore('s');o.onerror=no;
 o.onsuccess=()=>{const t=o.result.transaction('s',mode),r=run(t.objectStore('s'));t.oncomplete=()=>{o.result.close();ok(r.result)};t.onerror=t.onabort=no}});
const allowed=k=>KEYS.includes(k)||/^(ink|aiChat):/.test(k);
let F,A,auth,db,user,busy=false,loading;
const note=el('p',{id:'syncnote'}),say=t=>note.textContent=t;
const chunks=s=>{const out=[];for(let i=0;i<s.length;){let e=Math.min(i+CH,s.length);const c=s.charCodeAt(e-1);if(e<s.length&&c>=0xD800&&c<0xDC00)e--;out.push(s.slice(i,e));i=e}return out};
async function sync(){
 if(!user||busy)return;
 if(end||document.querySelector('dialog[open]'))return say('المزامنة مستنية: وقّف المؤقت واقفل أي نافذة.');
 if(!navigator.onLine)return say('من غير نت: هتتزامن لما النت يرجع.');
 busy=true;say('بتتزامن…');let changed=false;const uid=user.uid;
 try{const list=await A.getDocs(A.collection(db,'users',uid,'kv'));
  for(const k of new Set([...allKeys(),...list.docs.map(d=>d.data().k)].filter(allowed))){
   const id=uid+':'+k,base=await idb('readonly',s=>s.get(id)),head=A.doc(db,'users',uid,'kv',encodeURIComponent(k)),part=i=>A.doc(head,'c',String(i));let L,out;
   await A.runTransaction(db,async t=>{const h=(await t.get(head)).data();let R=null;
    if(h){R='';for(let i=0;i<h.n;i++)R+=(await t.get(part(i))).data().s}
    L=local(k);out=reconcile(k,base,L,R);
    if(out!=null&&out!==R){const c=chunks(out);c.forEach((s,i)=>t.set(part(i),{s}));for(let i=c.length;i<(h?.n||0);i++)t.delete(part(i));t.set(head,{k,n:c.length})}});
   if(out==null)continue;let seen=out;
   if(out!==L){if(local(k)!==L)seen=L;else{if(!changed){const old=await idb('readonly',s=>s.get('bak'))||[];await idb('readwrite',s=>s.put([backup(),...old].slice(0,3),'bak'))}apply(k,out);changed=true}}
   if(seen!=null)await idb('readwrite',s=>s.put(seen,id))}
  say('اتزامنت '+new Date().toLocaleTimeString('ar-EG'))}
 catch(e){say('المزامنة ما تمّتش، بياناتك على الجهاز زي ما هي. '+(e.code||e.message))}
 busy=false;if(changed)location.reload()}
const load=()=>loading||=Promise.all(['app','auth','firestore'].map(n=>import(V+n+'.js'))).then(([app,a,f])=>{F=a;A=f;const x=app.initializeApp(FB_CONFIG);auth=F.getAuth(x);db=A.getFirestore(x);
 F.onAuthStateChanged(auth,u=>{if(u){const owner=localStorage.getItem('mz_owner');
   if(owner&&owner!==u.uid&&!confirm('بيانات الجهاز ده مربوطة بحساب تاني. تدمجها مع الحساب ده؟'))return F.signOut(auth);
   localStorage.setItem('mz_owner',u.uid);localStorage.setItem('mz_sync_on','1')}
  user=u;login.hidden=!!u;now.hidden=out.hidden=!u;say(u?'داخل بحساب '+(u.email||''):'مش مسجّل دخول.');if(u)sync()});
 login.disabled=false}).catch(e=>{loading=null;say('ما عرفتش أحمّل Firebase، جرّب لما يكون فيه نت.')});
const btn=(t,f,p={})=>el('button',{type:'button',textContent:t,onclick:f,...p});
const login=btn('سجّل دخول بـ Google',()=>F.signInWithPopup(auth,new F.GoogleAuthProvider()).catch(e=>say('الدخول ما تمّش: '+e.code)),{disabled:true});
const now=btn('زامن دلوقتي',sync,{hidden:true}),out=btn('خروج',()=>{localStorage.removeItem('mz_sync_on');F.signOut(auth)},{hidden:true});
const bak=btn('نزّل آخر نسخة قبل المزامنة',async()=>{const b=(await idb('readonly',s=>s.get('bak')))?.[0];if(!b)return toast('مفيش نسخة لسه');el('a',{href:URL.createObjectURL(new Blob([b],{type:'application/json'})),download:'before-sync.json'}).click()});
document.getElementById('vset').append(el('div',{className:'sblock'},el('h2',{textContent:'المزامنة بين الأجهزة (اختيارية)'}),note,...(window.FB_CONFIG?[login,now,out,bak,el('small',{textContent:'الملفات والصور المرفقة ومفاتيح الذكاء مش بتتزامن.'})]:[])));
if(!window.FB_CONFIG)return say('مش متفعّلة. التطبيق شغال على الجهاز ده عادي.');
say('مش مسجّل دخول.');
const maybe=()=>{if(localStorage.getItem('mz_sync_on')||location.hash==='#look')load()};
addEventListener('hashchange',maybe);maybe();
addEventListener('online',()=>{maybe();sync()});let last=0;document.addEventListener('visibilitychange',()=>{if(Date.now()-last>6e5){last=Date.now();sync()}});
})();
