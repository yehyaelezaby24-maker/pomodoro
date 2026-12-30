/* الشكل الجديد (6): النسخة الاحتياطية، تقويم الموبايل، الترم الجديد، ودفعتي */
(()=>{
const{K,$,el,btn,uid,ar,iso,today,isDate,daysTo,many,mins,dow,sameName,COLORS,read,load,edit,real,course,lecs,notes,fdb,ldb,readFiles,setUndo,to,paint}=E;
const save_=(name,text,type)=>{const f=new File([text].flat(),name,{type}),u=URL.createObjectURL(f);el('a',{href:u,download:name}).click();setTimeout(()=>URL.revokeObjectURL(u),2e4)};
const box=(mode,run)=>new Promise((ok,no)=>{const o=indexedDB.open('mzBackup',1);o.onupgradeneeded=()=>o.result.createObjectStore('s');o.onerror=no;o.onsuccess=()=>{const t=o.result.transaction('s',mode),r=run(t.objectStore('s'));t.oncomplete=()=>{o.result.close();ok(r?.result)};t.onerror=t.onabort=()=>{o.result.close();no(t.error)}}});

/* ---------- نسخة واحدة فيها كل حاجة، وبتقرا كل الأنواع القديمة ---------- */
const SKIP=/aiKey|^firebase|^mz_backup_v1$|^mz_sync/i;
const asUrl=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(b)});
const pack=async v=>{if(v instanceof Blob)return{__blob:await asUrl(v)};if(Array.isArray(v))return Promise.all(v.map(pack));if(v&&typeof v==='object'){const o={};for(const k in v)o[k]=await pack(v[k]);return o}return v};
const toBlob=u=>{const m=/^data:([^;,]*)[^,]*,(.*)$/s.exec(String(u));if(!m)throw Error('blob');const a=atob(m[2]),n=new Uint8Array(a.length);for(let i=0;i<a.length;i++)n[i]=a.charCodeAt(i);return new Blob([n],{type:m[1]})};
const unpack=v=>{if(v instanceof Blob)return v;if(v?.__blob)return toBlob(v.__blob);if(Array.isArray(v))return v.map(unpack);if(v&&typeof v==='object'){const o={};for(const k in v)o[k]=unpack(v[k]);return o}return v};
const all=()=>Object.fromEntries(Object.keys(localStorage).filter(k=>!SKIP.test(k)).map(k=>[k,localStorage.getItem(k)]));
/* كل ملف في سطر لوحده: امتحانات بصور كتير ما تملاش ذاكرة الموبايل، لا وهي بتنزل ولا وهي بترجع */
const V2='{"app":"pomo-full","v":2,';
const backup=async()=>{E.flush();const F=await fdb('readonly',o=>o.getAll())||[];if(F.length>15)toast('النسخة بتتجهز…');const parts=[JSON.stringify({app:'pomo-full',v:2,at:Date.now(),n:F.length,ls:all(),db:{pomoStudy:await pack(await ldb('readonly',o=>o.getAll())||[])}}).slice(0,-2)+',"pomoFiles":[\n'];
 for(const[i,f]of F.entries())parts.push(new Blob([JSON.stringify(await pack(f))+(i<F.length-1?',\n':'\n')]));parts.push(']}}');
 save_(APP.file+'-'+today()+'.json',parts,'application/json');localStorage.setItem('uniBak',Date.now());toast('النسخة نزلت. احفظها في مكان بره الجهاز ده.');paint()};
const text=v=>typeof v==='string'?v:JSON.stringify(v);
/* أي نسخة بتتحول لنفس الشكل: {ls, db} */
const readBackup=d=>{let ls={},db={pomoStudy:[],pomoFiles:[]};
 if(Array.isArray(d)){db.pomoStudy=d.filter(x=>x&&x.id&&typeof x.name==='string').map(x=>({...x,notes:String(x.notes||''),pics:(x.pics||[]).filter(p=>/^data:image\//.test(p))}));if(!db.pomoStudy.length)return null;return{ls,db,part:true}}
 if(!d||typeof d!=='object')return null;
 if(d.app==='pomo-full'){ls=d.ls||{};db={pomoStudy:unpack(d.db?.pomoStudy||[]),pomoFiles:unpack(d.db?.pomoFiles||[])}}
 else if(d.app==='pomo'&&d.data){for(const k in d.data)ls[k]=text(d.data[k]);if(d.idb)db={pomoStudy:d.idb.lec||[],pomoFiles:(d.idb.files||[]).map(f=>({...f,blob:toBlob(f.blob)}))}}
 else if(Array.isArray(d.pages)&&Array.isArray(d.courses))ls={[K]:JSON.stringify(d)};
 else if(d[K]||d.pomo3)for(const k in d)ls[k]=text(d[k]);
 else return null;
 ls=Object.fromEntries(Object.entries(ls).filter(([k,v])=>!SKIP.test(k)&&v!=null&&v!=='null'));
 const s=ls[K]&&JSON.parse(ls[K]);if(ls[K]&&!(Array.isArray(s?.pages)&&Array.isArray(s?.courses)))return null;if(ls.pomo3&&typeof JSON.parse(ls.pomo3)?.days!=='object')return null;
 if(!Object.keys(ls).length&&!db.pomoStudy.length&&!db.pomoFiles.length)return null;return{ls,db,s}};
let ready=null,busy='';
const openBackup=async f=>{if(!(await f.slice(0,40).text()).startsWith(V2))return readBackup(JSON.parse(await f.text()));
 let head=null,buf=[];const files=[],line=l=>{if(!head)head=JSON.parse(l+']}}');else files.push(unpack(JSON.parse(l.replace(/,$/,''))))},rd=f.stream().getReader(),dec=new TextDecoder();
 for(;;){const{done,value}=await rd.read();let t=done?dec.decode():dec.decode(value,{stream:true}),i;while((i=t.indexOf('\n'))>=0){line(buf.join('')+t.slice(0,i));buf=[];t=t.slice(i+1)}buf.push(t);if(done)break}
 /* نسخة نزلت ناقصة: ما نرجّعش نصها */
 if(buf.join('').trim()!==']}}'||files.length!==head.n)return null;return readBackup({...head,db:{...head.db,pomoFiles:files}})};
const pickBackup=async f=>{let b=null;try{b=await openBackup(f)}catch(e){}if(!b)return toast('الملف ده مش نسخة من التطبيق ده، أو فيه جزء ناقص.');
 const s=b.s,parts=[s&&many(s.courses.filter(c=>!c.general&&c.name!=='ملاحظاتي').length,'مادة','مادتين','مواد','مادة'),s&&many(s.pages.length,'صفحة','صفحتين','صفحات','صفحة'),b.db.pomoStudy.length&&many(b.db.pomoStudy.length,'محاضرة قديمة','محاضرتين قديمتين','محاضرات قديمة','محاضرة قديمة'),b.db.pomoFiles.length&&many(b.db.pomoFiles.length,'ملف','ملفين','ملفات','ملف'),b.ls.pomo3&&'سجل المذاكرة'].filter(Boolean);
 ready={...b,name:f.name,what:parts.join(' و')||'إعداداتك'};paint()};
const doRestore=async()=>{const b=ready;busy='بترجع…';paint();const before=all();
 try{await box('readwrite',o=>o.put(JSON.stringify({at:Date.now(),ls:before}),'beforeRestore'));
  for(const x of b.db.pomoFiles)await fdb('readwrite',o=>o.put(x));for(const x of b.db.pomoStudy){const was=await ldb('readonly',o=>o.get(x.id));if(was?.pics)x.pics=[...new Set([...(x.pics||[]),...was.pics])];await ldb('readwrite',o=>o.put(x))}
  for(const[k,v]of Object.entries(b.ls))localStorage.setItem(k,v)}
 catch(e){for(const k of Object.keys(b.ls))if(k in before)localStorage.setItem(k,before[k]);else localStorage.removeItem(k);busy='';ready=null;toast('ما رجعتش: المساحة مش كفاية. بياناتك زي ما هي.');return paint()}
 E.leaving=true;location.reload()};
const lastRestore=()=>box('readonly',o=>o.get('beforeRestore')).then(x=>x&&JSON.parse(x)).catch(()=>null);
let prev=null;lastRestore().then(x=>{if(x&&Date.now()-x.at<7*864e5){prev=x;if(E.hash()[0]==='backup')paint()}});
const undoRestore=async()=>{const now=all();try{for(const k in prev.ls)localStorage.setItem(k,prev.ls[k]);for(const k in now)if(!(k in prev.ls))localStorage.removeItem(k);await box('readwrite',o=>o.delete('beforeRestore'));location.reload()}catch(e){toast('ما نفعش، المساحة مش كفاية.')}};
const age=()=>{const b=+localStorage.getItem('uniBak');return b?Math.floor((Date.now()-b)/864e5):null};
const stale=s=>(s.pages.length||real(s).length)&&Date.now()-(+localStorage.getItem('uniBak')||+localStorage.getItem('uniFirst')||Date.now())>14*864e5;
if(!localStorage.getItem('uniFirst'))try{localStorage.setItem('uniFirst',Date.now())}catch(e){}
let wipeAsk=false;
E.screen('backup','نسخة احتياطية',s=>{const inp=el('input',{type:'file',accept:'.json,.txt,application/json',hidden:true,onchange(){if(this.files[0])pickBackup(this.files[0]);this.value=''}}),a=age();
 return[el('div',{className:'lecture'},el('p',{textContent:'كل موادك ونوتك وملفاتك محفوظة على الجهاز ده بس. لو المتصفح اتمسح أو غيّرت موبايلك، النسخة هي اللي بترجّعهم.'}),el('p',{className:stale(s)?'soon':'note',textContent:a==null?'لسه ما نزّلتش نسخة.':a===0?'آخر نسخة النهارده.':'آخر نسخة من '+many(a,'يوم','يومين','أيام','يوم')+'.'}),
   btn('نزّل نسخة بكل حاجة',()=>backup().catch(()=>toast('ما قدرتش أعمل النسخة. جرّب تاني.')),'go'),el('p',{className:'note',textContent:'فيها كل حاجة ما عدا مفتاح المساعد.'})),
  el('div',{className:'lecture'},el('h3',{textContent:'رجّع نسخة'}),el('p',{className:'note',textContent:'بتقرا أي نسخة نزّلتها قبل كده من أي مكان في التطبيق.'}),
   busy?el('p',{textContent:busy}):ready?el('div',{className:'err'},el('span',{},el('b',{textContent:'«'+ready.name+'» فيها '+ready.what+'. '}),ready.part?'هتتضاف على اللي عندك.':'هتحل محل اللي على الجهاز ده، وممكن ترجع في كلامك بعدها.'),btn('رجّعها',doRestore,'go'),btn('إلغاء',()=>{ready=null;paint()})):btn('اختار ملف النسخة',()=>inp.click()),inp,
   prev?el('div',{className:'err calm'},el('span',{textContent:'رجّعت نسخة قريب. اللي كان قبلها لسه موجود.'}),btn('ارجع له',undoRestore)):null),
  el('details',{className:'fold'},el('summary',{textContent:'حاجات تانية'}),el('div',{className:'tools'},btn('نزّل بياناتك قبل التحديث الجديد',async()=>{const b=await box('readonly',o=>o.get('phase3')).catch(()=>null)||await MD.getBackup();b?save_('before-update.json',b,'application/json'):toast('مفيش نسخة قديمة على الجهاز ده.')})),
   wipeAsk?el('div',{className:'err'},el('span',{textContent:'هيتمسح كل اللي على الجهاز: المواد والنوت والملفات وسجل المذاكرة والأذكار. نزّل نسخة الأول.'}),btn('امسح كل حاجة',async()=>{for(const n of ['pomoFiles','pomoStudy','mzBackup','mzSync','pomoAdhan'])await new Promise(ok=>{const r=indexedDB.deleteDatabase(n);r.onsuccess=r.onerror=r.onblocked=ok});localStorage.clear();sessionStorage.clear();location.hash='';location.reload()},'danger'),btn('سيبها',()=>{wipeAsk=false;paint()})):btn('امسح كل بياناتي من الجهاز',()=>{wipeAsk=true;paint()},'quiet red'))]},'more');
E.stale=stale;E.backup=backup;

/* ---------- مواعيدك في تقويم الموبايل ---------- */
E.ics=()=>{const s=load(),p=n=>String(n).padStart(2,'0'),L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//mozakrati//AR','CALSCALE:GREGORIAN'],stamp=new Date().toISOString().replace(/[-:]|\.\d+/g,''),esc=t=>String(t).replace(/[\\,;]/g,'\\$&').replace(/\n/g,' ');
 const ev=(id,title,start,more,before)=>L.push('BEGIN:VEVENT','UID:'+id+'@mozakrati','DTSTAMP:'+stamp,start,'SUMMARY:'+esc(title),...more,'BEGIN:VALARM','TRIGGER:-PT'+before,'ACTION:DISPLAY','DESCRIPTION:تذكير','END:VALARM','END:VEVENT');
 const day=d=>'DTSTART;VALUE=DATE:'+d.slice(0,10).replace(/-/g,''),exams=E.exams(s),last=exams.at(-1)?.d;let n=0;
 for(const x of s.schedule){const w=dow(x.day),m=mins(x.time),c=course(s,x.courseId);if(w<0||m===9999||!c||c.old)continue;const add=(w-new Date().getDay()+7)%7,until=last&&daysTo(last)>add?last:iso(16*7);
  ev(x.id,c.name,'DTSTART:'+iso(add).replace(/-/g,'')+'T'+p(Math.floor(m/60))+p(m%60)+'00',['RRULE:FREQ=WEEKLY;UNTIL='+until.replace(/-/g,'')+'T235959','DURATION:PT1H30M',...(x.room?['LOCATION:'+esc(x.room)]:[])],'30M');n++}
 exams.forEach((x,i)=>{ev('exam-'+(x.c?.id||i),x.t,day(x.d),[],'12H');n++});s.tasks.filter(t=>!t.done&&isDate(t.due)).forEach(t=>{ev(t.id,t.title,day(t.due),[],'12H');n++});
 if(!n)return toast('لسه مفيش مواعيد. ضيف مواعيد محاضراتك أو امتحاناتك الأول.');save_(APP.file+'.ics',[...L,'END:VCALENDAR'].join('\r\n'),'text/calendar');toast('افتح الملف اللي نزل، والتقويم هيضيف المواعيد.')};

/* ---------- ترم جديد: المواد بتتنقل للأرشيف بصفحاتها، وتقديراتها للتراكمي ---------- */
let termAsk=false;
E.screen('terms','الترم والأرشيف',s=>{const l=real(s),done=l.filter(E.graded),old=[...(s.archive||[])].reverse();
 return[l.length?el('div',{className:'lecture'},el('div',{className:'t',textContent:'خلصت الترم؟'}),el('p',{textContent:'موادك بتتنقل للأرشيف بمحاضراتها ونوتها وملفاتها، وبتبدأ بصفحة فاضية. وتقديراتها بتتحسب في التراكمي.'}),
   done.length<l.length?el('p',{className:'soon',textContent:'لسه من غير تقدير: '+l.filter(c=>!E.graded(c)).map(c=>c.name).join('، ')+'. مش هيتحسبوا في المعدل.'}):null,
   termAsk?el('div',{className:'err'},el('span',{textContent:'ننقل '+many(l.length,'مادة واحدة','مادتين','مواد','مادة')+' للأرشيف؟'}),btn('انقلهم',()=>{termAsk=false;const was=localStorage.getItem(K);
     edit(s=>{const g=s.gpaConfig=s.gpaConfig||{scale:'standard',prevGpa:0,prevCredits:0,targetGpa:3.5},m=E.gpa(s),cs=real(s);g.prevCredits=m.all;g.prevGpa=Math.round(m.cum*1000)/1000;const ids=new Set(cs.map(c=>c.id));(s.archive=s.archive||[]).push({at:today(),courses:cs,schedule:s.schedule});s.courses=s.courses.filter(c=>!ids.has(c.id));s.schedule=[]},false);
     setUndo('الترم اتنقل للأرشيف.',()=>localStorage.setItem(K,was));to('courses')},'go'),btn('مش دلوقتي',()=>{termAsk=false;paint()})):el('div',{className:'acts'},btn('ابدأ ترم جديد',()=>{termAsk=true;paint()},'go'),btn('راجع التقديرات',()=>to('gpa')))):null,
  old.length?old.map(a=>el('div',{},el('h2',{textContent:'اتأرشف '+new Date(a.at).toLocaleDateString('ar-EG',{day:'numeric',month:'long',year:'numeric'})}),el('div',{className:'list'},(a.courses||[]).filter(c=>c.name!=='ملاحظاتي'&&!c.general).map(c=>el('a',{className:'line',href:'#course/'+encodeURIComponent(c.id),...E.col(c)},el('span',{className:'pin'}),el('span',{className:'b'},el('b',{textContent:c.name}),el('small',{textContent:[many(s.pages.filter(p=>p.courseId===c.id).length,'صفحة واحدة','صفحتين','صفحات','صفحة'),E.graded(c)?'التقدير '+c.grade:''].filter(Boolean).join('، ')}))))))):el('div',{className:'empty',textContent:'لسه مفيش ترم في الأرشيف.'})]},'more');

/* ---------- دفعتي: ملف واحد في الموقع، وكل الطلاب بياخدوا منه المواد والجدول ---------- */
let B=null;const arr=v=>Array.isArray(v)?v:[],has=()=>B&&(arr(B.courses).length||arr(B.schedule).length);
const applyBatch=()=>{if(!edit(s=>{const gone=new Set(s.gone||[]),byName=n=>real(s).find(c=>sameName(c.name)===sameName(n));
  for(const c of arr(B.courses)){if(!c?.name||gone.has(sameName(c.name)))continue;let x=byName(c.name);
   if(!x){x={id:'b-'+[...String(c.name)].map(a=>a.codePointAt(0).toString(36)).join(''),code:'',name:String(c.name),instructor:String(c.instructor||''),credits:c.credits??3,grade:'A / A+',color:COLORS[real(s).length%COLORS.length],examDate:'',attended:0,absent:0,maxAbsent:c.maxAbsent??3};s.courses.push(x)}
   /* اللي الطالب عدّله بإيده بيفضل زي ما كتبه */
   if(isDate(c.examDate)&&!(x.own&&x.examDate)&&(!x.examDate||x.batchExam===x.examDate)){x.examDate=c.examDate;x.batchExam=c.examDate}}
  s.schedule=[...s.schedule.filter(x=>!x.batch),...arr(B.schedule).map((l,i)=>{const c=byName(l?.course||'');return c&&!c.own&&dow(l.day)>=0?{id:'batch-'+i,batch:true,courseId:c.id,day:l.day,time:l.time||'',room:l.room||''}:null}).filter(Boolean)]}))return;
 localStorage.setItem('batchOn',JSON.stringify(B))};
const invite=async()=>{const url=location.origin+location.pathname;try{if(navigator.share)await navigator.share({title:APP.name,url});else{await navigator.clipboard.writeText(url);toast('اللينك اتنسخ، ابعته لزمايلك.')}}catch(e){}};
E.screen('batch','دفعتي',()=>{const on=localStorage.getItem('batchOn');return[arr(B?.news).length?el('div',{},el('h2',{textContent:'أخبار الدفعة'}),el('div',{className:'list'},B.news.map(t=>el('div',{className:'line'},el('span',{className:'b',textContent:t,dir:'auto'}))))):null,
  el('div',{className:'lecture'},el('div',{className:'t',textContent:B?.name||'جدول دفعتك'}),!has()?el('p',{className:'note',textContent:'لسه مفيش جدول متسجل لدفعتك. أول ما ينزل هتلاقي هنا زرار يضيف المواد والمواعيد مرة واحدة.'}):on?[el('p',{textContent:'مواد وجدول الدفعة عندك، وبيتحدثوا لوحدهم. واللي عدّلته بإيدك بيفضل زي ما هو.'}),btn('وقّف التحديث',()=>{localStorage.removeItem('batchOn');paint()})]:[el('p',{textContent:many(arr(B.courses).length,'مادة واحدة','مادتين','مواد','مادة')+' بمواعيدها. اللي عندك منها مش هيتكرر.'}),btn('ضيفهم عندي',()=>{applyBatch();toast('اتضافوا في «موادي»')},'go')]),
  el('div',{className:'lecture'},el('h3',{textContent:'ابعت التطبيق لزمايلك'}),el('p',{className:'note',textContent:'بيتبعت لينك التطبيق بس. بياناتك بتفضل عندك.'}),btn('ابعت اللينك',invite))]},'more');
E.news=()=>arr(B?.news);
E.loadBatch=()=>fetch('batch.json').then(r=>r.json()).then(j=>{B=j;const old=localStorage.getItem('batchOn');if(old&&old!==JSON.stringify(B)&&has())applyBatch();else if(['batch','uni'].includes(E.hash()[0]||'uni')&&!E.typing())paint()}).catch(()=>{});
})();
