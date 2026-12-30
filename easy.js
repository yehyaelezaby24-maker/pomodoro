/* الشكل الجديد (1): الأساس المشترك.
   نفس مفاتيح التخزين القديمة، ومفيش مفتاح بيتمسح ولا بيتغير اسمه.
   الجديد على كل صفحة في mudawen_notion_v3: kind ('lec' أو 'note') و n (رقم المحاضرة). */
window.E={};
(()=>{
const K='mudawen_notion_v3';
const $=i=>document.getElementById(i);
const el=(t,p={},...c)=>{const{style,data,...r}=p,e=Object.assign(document.createElement(t),r);if(style)e.setAttribute('style',style);if(data)Object.assign(e.dataset,data);e.append(...c.flat(3).filter(x=>x!=null&&x!==false));return e};
const ico=(d,n=22)=>`<svg viewBox="0 0 24 24" width="${n}" height="${n}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const btn=(t,f,c='',p={})=>{const b=el('button',{type:'button',textContent:t==='✕'?'':t,onclick:f,className:c,...p});if(t==='✕')b.innerHTML=ico('M6 6l12 12M18 6L6 18',18);return b};
const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);

/* ---------- كلام وأرقام وتواريخ ---------- */
const ar=n=>Number(n).toLocaleString('ar-EG',{useGrouping:false,maximumFractionDigits:2});
const iso=(a=0)=>{const d=new Date();d.setDate(d.getDate()+a);return d.toLocaleDateString('en-CA')},today=()=>iso(0);
const isDate=d=>/^\d{4}-\d\d-\d\d/.test(d||'');
const daysTo=d=>Math.round((Date.parse(String(d).slice(0,10))-Date.parse(today()))/864e5);
const when=d=>{const n=daysTo(d);return n<0?'فات':n===0?'النهارده':n===1?'بكرة':n===2?'بعد يومين':n<=10?'بعد '+ar(n)+' أيام':'بعد '+ar(n)+' يوم'};
const many=(n,one,two,few,lots)=>n===1?one:n===2?two:n>=3&&n<=10?ar(n)+' '+few:ar(n)+' '+lots;
const clock=t=>{const n=mins(t);if(n===9999)return t||'';const h=Math.floor(n/60),m=[,,n%60];return ar(h%12||12)+':'+ar(m[2]).padStart(2,'٠')+(h<12?' ص':' م')};
const mins=t=>{const m=String(t).match(/(\d{1,2})(?::(\d\d))?/);if(!m)return 9999;let h=+m[1];/* وقت مكتوب بالإيد من غير ص ولا م: قبل ٧ يبقى بعد الضهر */if(h<12&&(/م|pm/i.test(t)||(h<7&&h>0&&!/^\d\d:/.test(String(t).trim())&&!/ص|am/i.test(t))))h+=12;return h*60+(+m[2]||0)};
const DAYS='السبت الأحد الاثنين الثلاثاء الأربعاء الخميس الجمعة'.split(' ');
const DW=['حد','ثنين','ثلاثاء','ربعاء','خميس','جمعة','سبت'],dow=n=>DW.findIndex(d=>String(n).replace(/[إأ]/g,'').includes(d));
const digits=t=>String(t).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
/* كلام من غير تشكيل ولا فرق همزات، للبحث والمقارنة */
const flat=t=>digits(t??'').normalize('NFKD').replace(/[\u064b-\u065f\u0670\u0640\u0653-\u0655\u0300-\u036f]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/\s+/g,' ').trim().toLowerCase();
const sameName=t=>flat(t).replace(/^ال(?=..)/,'');

/* ---------- البيانات ---------- */
const COLORS=['#2d5fa8','#3d7043','#8e2740','#a4531f','#1f6b78','#5c4a9c'],GEN='c-notes';
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
let wait=[],timer=0;
/* الكتابة بتتجمع وتتحفظ مرة واحدة، وبتتحفظ فورًا قبل أي خروج */
const flush=()=>{clearTimeout(timer);if(!wait.length||E.leaving)return true;const jobs=wait;wait=[];const s=MD.load();if(!s)return false;jobs.forEach(f=>f(s));const ok=MD.save(s);E.saved?.(ok);return ok};
const later=f=>{wait.push(f);E.saved?.(null);clearTimeout(timer);timer=setTimeout(flush,350)};
for(const n of ['pagehide','hashchange'])addEventListener(n,flush,true);document.addEventListener('visibilitychange',()=>document.hidden&&flush());
const load=()=>{flush();const s=MD.load();if(s){s.schedule=s.schedule||[];s.tasks=s.tasks||[];s.files=s.files||[];s.exams=s.exams||[]}return s};
const edit=(f,draw=true)=>{const s=load();if(!s)return false;f(s);const ok=MD.save(s);if(draw)paint();return ok};
const setPage=(id,f,draw=true)=>edit(s=>{const p=s.pages.find(p=>p.id===id);if(p){f(p,s);p.updatedAt=today()}},draw);
const type=(id,f)=>later(s=>{const p=s.pages.find(p=>p.id===id);if(p){f(p,s);p.updatedAt=today()}});

const RX=/^\s*(?:ال)?(?:محاضر[ةه]|lecture|lec\.?)\s*(?:رقم)?\s*[:#-]?\s*(\d+)?\s*[:.\-–—،]?\s*(.*)$/i;
/* مادة من ترم قديم: بتتفتح عادي بس مش بتظهر مع مواد الترم */
const archived=(s,id)=>{for(const a of s.archive||[]){const c=(a.courses||[]).find(c=>c.id===id&&!c.general);if(c){if(!c.old)Object.defineProperty(c,'old',{value:true});return c}}};
const real=s=>s.courses.filter(c=>!c.general),course=(s,id)=>s.courses.find(c=>c.id===id)||archived(s,id);
const lecs=(s,c)=>s.pages.filter(p=>p.courseId===c.id&&p.kind==='lec').sort((a,b)=>a.n-b.n),notes=(s,c)=>s.pages.filter(p=>p.courseId===c.id&&p.kind!=='lec');
const loose=s=>{const ids=new Set([...real(s),...(s.archive||[]).flatMap(a=>a.courses||[]).filter(c=>!c.general&&c.id!==GEN)].map(c=>c.id));return s.pages.filter(p=>!ids.has(p.courseId))};
const name=p=>{if(p.kind!=='lec')return p.title||'من غير عنوان';return(RX.test(digits(p.title||''))?String(p.title).replace(/^\s*(?:ال)?(?:محاضر[ةه]|lecture|lec\.?)\s*(?:رقم)?\s*[:#-]?\s*[\d٠-٩]*\s*[:.\-–—،]?\s*/i,''):p.title)||'من غير عنوان'};
const label=p=>p.kind==='lec'?'محاضرة '+ar(p.n)+(name(p)==='من غير عنوان'?'':': '+name(p)):name(p);
/* الرمز اللي الطالب اختاره بيظهر قبل العنوان، والرموز التلقائية القديمة لأ */
const sign=p=>p.icon&&!['📄','🎓'].includes(p.icon)?p.icon+' ':'';
const nextLec=(s,c)=>{const l=lecs(s,c);return l.find(p=>p.status==='بذاكرها')||l.find(p=>p.status!=='خلصت')};
/* كل تغيير لحالة المحاضرة من هنا، عشان الخطة تعرف خلصت إمتى */
const ST=['لسه','بذاكرها','خلصت'],mark=(p,v=ST[(ST.indexOf(p.status)+1)%3],at=today())=>{p.status=v;if(v==='خلصت')p.doneAt=at};
const nextN=(s,c)=>Math.max(0,...lecs(s,c).map(p=>p.n))+1;
/* لون المادة: غامق كفاية تحت الكلام الأبيض (--c)، ومقروء على الكارت في كل الأشكال (--c2) */
const col=c=>{const x=c?.color||COLORS[0];return{style:'--c:'+SKIN.fill(x)+';--c2:'+SKIN.mark(x),data:{c:1}}};
const newPage=(s,c,kind,more={})=>{const p={id:uid('p'),lecId:uid('L'),kind,courseId:c?.id||GEN,title:'',icon:'📄',status:'لسه',updatedAt:today(),tags:[],blocks:[{id:uid('b'),type:'paragraph',content:''}],...more};if(kind==='lec')p.n=nextN(s,c);
 if(p.courseId===GEN&&!course(s,GEN))s.courses.push({id:GEN,code:'عام',name:'ملاحظاتي',instructor:'',credits:0,grade:'A / A+',color:COLORS[0],examDate:'',attended:0,absent:0,maxAbsent:3,general:true});s.pages.push(p);return p};

/* ترتيب البيانات القديمة: إضافة بس */
const organize=s=>{let hit=false;
 real(s).forEach((c,i)=>{if(!c.color||(/^#4f56e8$/i.test(c.color)&&!c.colorSet)){c.color=COLORS[i%COLORS.length];hit=true}});
 for(const c of s.courses){const mine=s.pages.filter(p=>p.courseId===c.id),fresh=mine.filter(p=>!p.kind);
  for(const p of fresh)p.kind=!c.general&&(RX.test(digits(p.title||''))||/^l(ec)?-/.test(p.id))?'lec':'note';
  if(fresh.length)hit=true;
  const used=new Set,open=[];for(const p of mine.filter(p=>p.kind==='lec'))if(p.n>0&&!used.has(p.n))used.add(p.n);else open.push(p);
  for(const p of open){const n=+(digits(p.title||'').match(RX)||[])[1];p.n=0;if(n&&!used.has(n)){p.n=n;used.add(n)}hit=true}
  /* الجديد كان بيتحط فوق، فالأقدم هو الأخير */
  let k=1;for(const p of open.filter(p=>!p.n).reverse()){while(used.has(k))k++;p.n=k;used.add(k)}}
 for(const p of s.pages){if(!p.kind){p.kind='note';hit=true}if(!Array.isArray(p.blocks)){p.blocks=[];hit=true}}
 /* «المسودة السريعة» القديمة بتبقى نوت */
 if(s.scratchpad?.trim()&&!s.scratchMoved){s.scratchMoved=true;hit=true;newPage(s,null,'note',{id:'p-scratch',title:'المسودة السريعة',blocks:s.scratchpad.split('\n').map((t,i)=>({id:'scr'+i,type:'paragraph',content:t}))})}
 /* ميعاد امتحان المؤقت: لو باسم مادة، يتنقل للمادة ويبقى ميعاد واحد */
 const x=read('pomoExam');if(x?.n&&isDate(x.d)&&daysTo(x.d)>=0){const c=real(s).find(c=>sameName(c.name)===sameName(x.n.replace(/^\s*امتحان\s*/,'')));if(c&&(!isDate(c.examDate)||daysTo(c.examDate)<0||c.examDate.slice(0,10)===x.d)){c.examDate=x.d;E.examMoved=true;hit=true}}
 return hit};
const examDone=()=>{if(E.examMoved){E.examMoved=false;try{localStorage.setItem('pomoExam',JSON.stringify({n:'',d:''}))}catch(e){}if($('ename'))$('ename').value=$('edate').value=''}};
/* نسخة كاملة من القديم قبل أول تغيير، مرة واحدة */
const keep=async()=>{const db=await new Promise((ok,no)=>{const o=indexedDB.open('mzBackup',1);o.onupgradeneeded=()=>o.result.createObjectStore('s');o.onsuccess=()=>ok(o.result);o.onerror=no});
 await new Promise((ok,no)=>{const t=db.transaction('s','readwrite'),o=t.objectStore('s'),r=o.get('phase3');r.onsuccess=()=>{if(!r.result)o.put(JSON.stringify(Object.fromEntries(Object.keys(localStorage).filter(k=>!/^aiKeys?$/.test(k)).map(k=>[k,localStorage.getItem(k)]))),'phase3')};t.oncomplete=ok;t.onerror=t.onabort=no});db.close()};
let ready=false;
const settle=()=>{if(!ready)return false;const s=load();if(!s||!organize(s))return false;try{localStorage.setItem(K,JSON.stringify(s))}catch(e){E.examMoved=false;return false}examDone();dispatchEvent(new Event('mdchange'));return true};
const migrate=async()=>{const s=MD.load();if(s&&organize(s)){E.examMoved=false;await keep()}ready=true;settle()};

/* ---------- الملفات: نفس مخازن pomoFiles و pomoStudy ---------- */
const store=(n,st)=>(mode,run)=>new Promise((ok,no)=>{const o=indexedDB.open(n,1);o.onupgradeneeded=()=>o.result.createObjectStore(st,{keyPath:'id'});o.onerror=no;o.onsuccess=()=>{const t=o.result.transaction(st,mode),r=run(t.objectStore(st));t.oncomplete=()=>{o.result.close();ok(r?.result)};t.onerror=t.onabort=()=>{o.result.close();no(t.error)}}});
const fdb=store('pomoFiles','f'),ldb=store('pomoStudy','lec');
let FILES=[];
const toBlob=u=>{const[h,b]=u.split(','),a=atob(b||''),n=new Uint8Array(a.length);for(let i=0;i<a.length;i++)n[i]=a.charCodeAt(i);return new Blob([n],{type:(h.match(/data:([^;]+)/)||[,'image/jpeg'])[1]})};
/* ملفات «المكتبة» القديمة والصور اللي كانت جوه الكلام بتتنقل لمخزن الملفات الكبير. كل واحدة بتتشال من مكانها القديم بعد ما تتحفظ */
const libBlob=f=>{if(f.content!=null)return new Blob([f.content],{type:'text/plain'});const m=/^data:([^;,]*)(;[^,]*)?,(.*)$/s.exec(f.dataUrl||'');if(!m)return null;const a=/base64/.test(m[2]||'')?atob(m[3]):unescape(m[3]),n=new Uint8Array(a.length);for(let i=0;i<a.length;i++)n[i]=a.charCodeAt(i);return new Blob([n],{type:m[1]})};
const moveBig=async()=>{const s=load();if(!s)return;const pics=s.pages.flatMap(p=>(p.blocks||[]).filter(b=>b.dataUrl&&/^data:image\//.test(b.dataUrl)).map(b=>[p,b]));if(!s.files.length&&!pics.length)return;await keep();const done=new Map;
 for(const f of s.files)try{const b=libBlob(f),c=course(s,f.courseId);if(!b)continue;await fdb('readwrite',o=>o.put({id:f.id,lec:'course:'+(c&&!c.general?c.id:GEN),name:f.name||'ملف',blob:b,...(f.note&&{note:f.note})}));done.set(f.id,1)}catch(e){}
 for(const[p,b]of pics)try{const id='im-'+p.id+'-'+b.id,L=p.lecId??(p.lecId=uid('L'));await fdb('readwrite',o=>o.put({id,lec:L,name:(b.caption||'صورة').slice(0,40)+(/png/.test(b.dataUrl.slice(0,20))?'.png':'.jpg'),blob:libBlob(b),inline:true}));done.set(p.id+'|'+b.id,[id,L])}catch(e){}
 if(done.size)edit(n=>{n.files=n.files.filter(f=>!done.has(f.id));for(const p of n.pages)for(const b of p.blocks||[]){const d=done.get(p.id+'|'+b.id);if(d&&b.dataUrl){b.file=d[0];p.lecId=p.lecId??d[1];delete b.dataUrl}}},false)};
const readFiles=async()=>{const f=await fdb('readonly',o=>o.getAll()).catch(()=>[])||[],l=await ldb('readonly',o=>o.getAll()).catch(()=>[])||[];
 /* صور المحاضرات القديمة بتظهر مع الملفات */
 const pics=l.flatMap(x=>(x.pics||[]).map((u,i)=>{try{return{id:'pic:'+x.id+':'+i,lec:x.id,name:'صورة '+(i+1)+'.jpg',blob:toBlob(u),pic:u}}catch(e){return null}})).filter(Boolean);FILES=[...f,...pics]};
const filesOf=p=>p?.lecId!=null?FILES.filter(f=>f.lec===p.lecId):[],ext=n=>(/\.([a-z0-9]+)$/i.exec(n)||[,''])[1].toLowerCase();
const putFile=async(lec,x,more)=>{const f={id:uid('f'),lec,name:x.name,blob:x.blob||x,...more};try{await fdb('readwrite',o=>o.put(f))}catch(e){toast('«'+x.name+'» ما اتحفظش، المساحة خلصت.');return null}FILES.push(f);return f};
const dropFile=async f=>{if(f.pic)await ldb('readwrite',o=>{const r=o.get(f.lec);r.onsuccess=()=>{const x=r.result;if(x){x.pics=(x.pics||[]).filter(u=>u!==f.pic);o.put(x)}};return r});else await fdb('readwrite',o=>o.delete(f.id));FILES=FILES.filter(x=>x!==f)};
const backFile=async f=>{if(f.pic)await ldb('readwrite',o=>{const r=o.get(f.lec);r.onsuccess=()=>{const x=r.result||{id:f.lec,name:'',notes:'',pics:[]};x.pics=[...(x.pics||[]),f.pic];o.put(x)};return r});else await fdb('readwrite',o=>o.put(f));FILES.push(f)};
const size=b=>{const m=(b?.size||0)/1048576;return m>=1?ar(m.toFixed(1))+' ميجا':ar(Math.max(1,Math.round(m*1024)))+' كيلو'};
const fcard=(f,sub,cls='',...more)=>el('div',{className:'fcard '+cls},el('span',{className:'ext '+ext(f.name),textContent:(ext(f.name)||'ملف').toUpperCase().slice(0,4)}),el('span',{className:'b'},el('b',{textContent:f.name.replace(/\.[^.]+$/,''),dir:'auto'}),el('small',{textContent:sub})),...more);
/* اسم الملف وملاحظته */
const fileInfo=f=>{const x=ext(f.name),n=el('input',{value:f.name.replace(/\.[^.]+$/,''),ariaLabel:'اسم الملف',dir:'auto'}),t=el('textarea',{className:'boxy',rows:3,value:f.note||'',placeholder:'مثلًا: الأسئلة من صفحة ١٢',ariaLabel:'ملاحظة على الملف'});
 const d=sheet('الملف',el('label',{className:'numf'},'الاسم',n),el('label',{className:'numf'},'ملاحظة',t),el('div',{className:'acts'},btn('احفظ',async()=>{const v=n.value.trim();if(!v)return n.focus();const y={...f,name:v+(x?'.'+x:''),note:t.value.trim()};try{await fdb('readwrite',o=>o.put(y))}catch(e){return toast('ما اتحفظش، المساحة خلصت.')}Object.assign(f,y);d.close();paint()},'go'),E.fileMore?.(f,()=>d.close()),btn('نزّله',()=>el('a',{href:URL.createObjectURL(f.blob),download:f.name}).click())))};
const named=(c,f)=>{if(f.pic)return c;const b=c.querySelector('.b');b.classList.add('tapme');b.setAttribute('role','button');b.tabIndex=0;b.title='الاسم والملاحظة';b.onclick=()=>fileInfo(f);b.onkeydown=e=>{if(e.key==='Enter')fileInfo(f)};return c};
const sheet=(title,...c)=>{const d=el('dialog',{className:'edlg'},el('div',{className:'dhead2'},el('b',{textContent:title,dir:'auto'}),btn('✕',()=>d.close(),'x',{ariaLabel:'اقفل'})),...c);d.onclose=()=>d.remove();document.body.append(d);d.showModal();return d};
const openFile=async f=>{const x=ext(f.name);if(/^(pdf|docx|pptx)$/.test(x))return window.viewFile(f);const url=URL.createObjectURL(f.blob);
 if(/^(png|jpe?g|webp|gif|heic)$/.test(x)||/^image\//.test(f.blob?.type||''))return sheet(f.name.replace(/\.[^.]+$/,''),el('img',{src:url,alt:f.name}));
 if(/^(txt|md|csv|json|js|py|c|cpp|java|sql|html?|css)$/.test(x)){const t=await f.blob.text(),d=sheet(f.name,el('pre',{textContent:t,dir:'auto'}),btn('اعمله نوت تقدر تعدّل فيها',()=>{const id=MD.add(f.name.replace(/\.[^.]+$/,''),t);if(id){d.close();E.openPage(id)}}));return d}
 if(/^(audio|video)\//.test(f.blob?.type||''))return sheet(f.name,el(f.blob.type.split('/')[0],{src:url,controls:true,style:'width:100%'}));
 el('a',{href:url,download:f.name}).click()};

/* ---------- التراجع: أي مسح بيرجع ---------- */
let undo=null;
const setUndo=(text,back)=>{undo={text,back,at:Date.now()}};
const undoBar=()=>undo&&Date.now()-undo.at<3e5?el('div',{className:'err calm wide',role:'status'},el('span',{textContent:undo.text}),btn('رجّعها',async()=>{const u=undo;undo=null;await u.back();paint()}),btn('✕',()=>{undo=null;paint()},'x',{ariaLabel:'اقفل'})):null;

/* ---------- الشاشات والتنقل ---------- */
const main=document.querySelector('main'),nav=document.querySelector('nav'),screens={};
const hash=()=>location.hash.slice(1).split('/').map(decodeURIComponent);
const to=(...a)=>{const h=a.filter(x=>x!=null&&x!=='').map(encodeURIComponent).join('/');location.hash.slice(1)===h?paint():location.hash=h};
const screen=(n,title,fn,parent,stay)=>{const v=el('section',{id:'v'+n+'E',className:'e',hidden:true});main.append(v);if(views[n])views[n].hidden=true;views[n]=v;titles[n]=title;screens[n]={v,fn,parent,stay};return v};
const broken=()=>[el('div',{className:'err'},el('span',{},el('b',{textContent:'بيانات المواد مش بتتقري. '}),'مش هنكتب فوقها. نزّلها زي ما هي، أو رجّع نسخة احتياطية من الإعدادات.'),btn('نزّلها',()=>el('a',{href:URL.createObjectURL(new Blob([localStorage.getItem(K)||''])),download:'mozakra-data.json'}).click()))];
const typing=()=>/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||'')||document.activeElement?.isContentEditable;
let focusOn='',moved=false;const drawn={};
/* الخانات اللي الطالب كتب فيها ولسه ما ضافهاش: لو خرج ورجع لنفس الصفحة يلاقيها زي ما سابها. الأول = القيمة وقت الرسم */
const born=new WeakMap(),val=f=>f.tagName==='DETAILS'?f.open:f.value,fields=v=>{const n={};return[...v.querySelectorAll('input:not([type=checkbox],[type=radio],[type=file],[type=color],[type=range]),textarea,select,details')].map(f=>{const k=[f.tagName,f.type,f.getAttribute('aria-label')||f.ariaLabel,f.placeholder,f.dataset.f,f.querySelector?.('summary')?.textContent].join('|');n[k]=(n[k]||0)+1;return[k+n[k],f]})};
const half=v=>new Map(fields(v).filter(([,f])=>born.has(f)&&val(f)!==born.get(f)).map(([k,f])=>[k,{f,was:born.get(f),now:val(f)}]));
const refill=(v,m)=>fields(v).forEach(([k,f])=>{const h=m.get(k);if(!h||h.f===f||val(f)!==h.was)return;if(f.tagName==='DETAILS')return f.open=h.now;f.value=h.now;f.dispatchEvent(new Event('input',{bubbles:true}));if(f.type==='date'||f.tagName==='SELECT')f.dispatchEvent(new Event('change',{bubbles:true}))});
function paint(){const[h,...a]=hash(),x=screens[h||'uni'];
 document.querySelectorAll('nav a').forEach(l=>{const t=l.dataset.act?'':l.getAttribute('href')?.slice(1),on=[h||'uni',x?.parent!=='more'&&x?.parent];t&&on.includes(t)?l.setAttribute('aria-current','page'):l.removeAttribute('aria-current')});
 if(!nav.querySelector('a[data-main][aria-current]'))$('more-link')?.setAttribute('aria-current','page');
 if(!x)return backNow();const s=load(),here=location.hash,same=moved&&drawn[h||'uni']===here;if(!s)return x.v.replaceChildren(...broken());organize(s);E.examMoved=false;
 /* الأدوات نتيجتها على الشاشة بس (أسئلة أو تقييم)، فالرجوع ليها بيلاقيها زي ما هي */
 if(same&&E.returning&&x.stay?.(...a))return backNow();
 const typed=same&&half(x.v);drawn[h||'uni']=here;
 x.v.replaceChildren(...[undoBar(),x.fn(s,...a)].flat(3).filter(Boolean));fields(x.v).forEach(([,f])=>born.set(f,val(f)));if(typed?.size)refill(x.v,typed);x.v.querySelectorAll('textarea').forEach(grow);backNow();
 if(focusOn){const f=x.v.querySelector('[data-f="'+CSS.escape(focusOn)+'"]');focusOn='';if(f){f.focus();f.scrollIntoView?.({block:'center'})}}}
const focus=k=>{focusOn=k};
const grow=t=>{t.style.height='auto';t.style.height=(t.scrollHeight||28)+'px'};
const wide=()=>matchMedia('(min-width:860px)').matches;

/* ---------- رجوع: للمكان اللي كنت فيه بالظبط. كل صفحة بتتفتح ليها رقم ومكان جت منه، وزرار الموبايل وزرار المتصفح بيمشوا على نفس الترتيب ---------- */
const MAIN=['uni','courses','timer','ai','more'],scrolls={},plain=h=>{try{return decodeURIComponent(h||'uni')}catch(e){return h}};
let spot=Number.isInteger(history.state?.i)?{i:history.state.i,from:history.state.from}:{i:0,from:''},swapping=false,moves=0;
try{history.scrollRestoration='manual';history.replaceState(spot,'')}catch(e){}
addEventListener('hashchange',e=>{moves++;const st=history.state,known=Number.isInteger(st?.i);if(swapping){swapping=false;E.returning=false;delete scrolls[spot.i];return}
 scrolls[spot.i]=scrollY;let from='';try{from=new URL(e.oldURL).hash.slice(1)}catch(x){}
 E.returning=known;if(known)spot={i:st.i,from:st.from};else{spot={i:spot.i+1,from};delete scrolls[spot.i];history.replaceState(spot,'')}},true);
/* بدّل الصفحة دي بصفحة تانية من غير ما تتحسب خطوة */
const swap=(...a)=>{const oldURL=location.href;history.replaceState(spot,'','#'+a.filter(x=>x!=null&&x!=='').map(encodeURIComponent).join('/'));swapping=true;dispatchEvent(new HashChangeEvent('hashchange',{oldURL,newURL:location.href}))};
const goBack=()=>{if(spot.i<1)return swap('uni');const n=moves,to_=spot.from;history.back();
 /* لو المتصفح ما رجعش (صفحة تانية كانت مفتوحة جوه التطبيق مثلًا) نروح للمكان بالاسم */
 setTimeout(()=>{if(moves!==n)return;spot={i:0,from:''};swap(...(to_||'uni').split('/').map(plain))},450)};
/* خلصت من شاشة مؤقتة زي «تعديل المادة»: لو جاي من نفس المكان ارجع له، ولو لأ حط المكان الجديد بدلها */
const leave=(...a)=>spot.i>0&&plain(spot.from)===a.join('/')?goBack():swap(...a);
const backB=el('button',{type:'button',id:'backB',hidden:true,innerHTML:ico('M5 12h14M13 6l6 6-6 6',20),onclick:goBack},'رجوع'),head=document.querySelector('header');head.prepend(backB);
const backNow=()=>{const h=hash()[0]||'uni',from=plain(spot.from),c=screens[h]?.v.querySelector('.crumb');
 backB.hidden=spot.i>0?MAIN.includes(h)&&MAIN.includes(from.split('/')[0])||!!c&&plain(c.getAttribute('href').slice(1))===from:MAIN.includes(h)||!!c;head.classList.toggle('hb',!backB.hidden)};
/* «كل المواد» واسم المادة فوق المحاضرة: لو جاي منهم، يبقى رجوع عادي لنفس المكان في القايمة */
document.addEventListener('click',e=>{const c=e.target.closest?.('.crumb');if(c&&spot.i>0&&!e.metaKey&&!e.ctrlKey&&plain(c.getAttribute('href').slice(1))===plain(spot.from)){e.preventDefault();goBack()}});
addEventListener('hashchange',()=>{settle();moved=true;paint();moved=false;const y=E.returning?scrolls[spot.i]||0:0;E.returning=false;if(y){scrollTo(0,y);const i=spot.i;requestAnimationFrame(()=>i===spot.i&&scrollTo(0,y))}});
addEventListener('mdchange',()=>{if(!wait.length&&settle()&&!typing())paint()});
addEventListener('storage',e=>{if(e.key===K&&!typing()){settle();paint()}});

Object.assign(E,{libBlob,K,$,el,btn,ico,uid,ar,iso,today,isDate,daysTo,when,many,clock,mins,DAYS,dow,digits,flat,sameName,COLORS,GEN,read,load,edit,setPage,type,flush,real,course,lecs,notes,loose,name,sign,label,nextLec,nextN,mark,col,newPage,organize,settle,
 fdb,ldb,readFiles,filesOf,files:()=>FILES,ext,putFile,dropFile,backFile,size,fcard,named,sheet,openFile,setUndo,hash,to,swap,goBack,leave,screen,paint,focus,grow,wide,typing,views:screens});
/* آخر ملف بينده البداية بعد ما كل الشاشات تتسجل */
E.start=async()=>{try{await migrate()}catch(e){ready=true;toast('الترتيب اتأجل، بياناتك زي ما هي.')}try{await moveBig()}catch(e){}await readFiles();try{E.papers.heal()}catch(e){}route();paint()};
})();
