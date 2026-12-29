/* طبقة واحدة لبيانات مدوّن + نقل النوتس والمهام القديمة. المفاتيح القديمة مش بتتمسح. */
window.MD=(()=>{
const K='mudawen_notion_v3',NC='c-notes';
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const uid=p=>p+'-'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const say=m=>window.toast?toast(m):alert(m);
/* null = البيانات موجودة بس تالفة: ممنوع نكتب فوقها */
const load=()=>{if(localStorage.getItem(K)===null)return{pages:[],courses:[],tasks:[]};
 const s=read(K);if(s&&Array.isArray(s.pages)&&Array.isArray(s.courses)){s.tasks=s.tasks||[];return s}return null};
const save=s=>{try{localStorage.setItem(K,JSON.stringify(s));dispatchEvent(new Event('mdchange'));return true}catch(e){say('ما اتحفظش: المساحة اتملت. خد نسخة احتياطية.');return false}};
const course=s=>{if(!s.courses.some(c=>c.id===NC))s.courses.push({id:NC,code:'عام',name:'ملاحظاتي',instructor:'',credits:0,grade:'A / A+',color:'#4f56e8',examDate:'',attended:0,absent:0,maxAbsent:3,general:true})};
const block=l=>{let m;
 if(l==='---')return{type:'divider'};
 if(m=l.match(/^\[([ x])\] (.*)$/))return{type:'todo',content:m[2],checked:m[1]==='x'};
 if(m=l.match(/^(##?|>|!) (.*)$/))return{type:{'#':'heading','##':'heading','>':'quote','!':'callout'}[m[1]],content:m[2],...(m[1]==='##'&&{sub:true})};
 const i=l.indexOf('::');
 if(i>0&&!/\w::\w/.test(l)&&l.slice(0,i).trim()&&l.slice(i+2).trim())return{type:'toggle',question:l.slice(0,i),answer:l.slice(i+2),open:false};
 return{type:'paragraph',content:l}};
const line=b=>{const c=b.content||'';switch(b.type){
 case'divider':return'---';case'todo':return(b.checked?'[x] ':'[ ] ')+c;
 case'toggle':return(b.question||'')+'::'+(b.answer||'');
 case'table':return(b.rows||[]).map(r=>r.join(' | ')).join('\n');
 case'heading':return(b.sub?'## ':'# ')+c;case'quote':return'> '+c;case'callout':return'! '+c;
 default:return c||b.caption||''}};
const text=p=>p.blocks.map(line).join('\n');
/* كلام فيه تنسيق أو جدول (زي رد المساعد) بيتقسم لسطور وجداول نضيفة */
const parse=t=>{const out=[],L=String(t).replace(/\*\*(.+?)\*\*/g,'$1').replace(/^\s*#{2,6} /gm,'## ').replace(/^(\s*)[-*] (?!\[)/gm,'$1• ').split('\n');
 for(let i=0;i<L.length;i++){if(!/^\s*\|.*\|\s*$/.test(L[i])){out.push(block(L[i]));continue}
  const rows=[];for(;i<L.length&&/^\s*\|.*\|\s*$/.test(L[i]);i++)rows.push(L[i].trim().slice(1,-1).split('|').map(x=>x.trim()));i--;out.push({type:'table',rows:rows.filter(r=>!r.every(x=>/^:?-+:?$/.test(x)))})}
 return out};
const blocks=(id,list)=>list.map((b,i)=>({id:id+'-'+i,...b}));
const page=(id,title,list,more={})=>({id,courseId:NC,icon:'📄',title:title||'ملاحظة',updatedAt:new Date(more.created??Date.now()).toLocaleDateString('ar-EG'),pinned:false,tags:[],
 blocks:blocks(id,list.length?list:[{type:'paragraph',content:''}]),...more});
/* إضافة على صفحة (بالـ id أو بالعنوان)، ولو مش موجودة تتعمل. بترجّع id أو null */
const append=(ref,title,body)=>{const s=load();if(!s){say('بيانات المواد فيها مشكلة، ما كتبتش فوقها.');return null}
 let p=s.pages.find(x=>x.id===ref||(!ref&&title&&x.title===title));
 const add=body?parse(body):[];
 if(p){p.blocks.push(...blocks(uid('b'),add));p.updatedAt='الآن'}
 else{course(s);p=page(uid('p'),title,add);s.pages.push(p)}
 return save(s)?p.id:null};
const add=(title,body)=>{const s=load();if(!s){say('بيانات المواد فيها مشكلة، ما كتبتش فوقها.');return null}
 course(s);const p=page(uid('p'),title,body?parse(body):[]);s.pages.push(p);return save(s)?p.id:null};
/* القديم كان بيفتح شاشات «مدوّن». دلوقتي كل اسم بيروح لشاشته الجديدة */
const open=(view,id)=>{if(view==='page'&&E.openPage(id))return;
 location.hash={flashcardsHub:'notes/cards',dashboard:'notes/tasks',courses:'courses'}[view]||'notes'};

const db=(name,store)=>(mode,run)=>new Promise((ok,no)=>{const o=indexedDB.open(name,1);o.onupgradeneeded=()=>o.result.createObjectStore(store,{keyPath:'id'});o.onerror=no;
 o.onsuccess=()=>{const t=o.result.transaction(store,mode),r=run(t.objectStore(store));t.oncomplete=()=>{o.result.close();ok(r.result)};t.onerror=t.onabort=no}});
const lecDB=db('pomoStudy','lec'),fileDB=db('pomoFiles','f');
/* ---------- النقل ---------- */
const hash=t=>{let h=5381;for(let i=0;i<t.length;i++)h=(h*33^t.charCodeAt(i))>>>0;return h.toString(36)};
const oldData=()=>{let notes=read('pomoNotes2');
 if(!Array.isArray(notes)){const o=read('pomoNotes');notes=Array.isArray(o)&&o.length?[{title:'مهامي',body:'',items:o.map(n=>({t:n.text,d:n.done})),pin:false,at:0}]:[]}
 const seen={},idOf=(p,t)=>p+hash(t)+'-'+(seen[p+t]=(seen[p+t]||0)+1),t=read('todos');
 return{notes:notes.filter(n=>n&&typeof n==='object').map(n=>[idOf('old-',JSON.stringify([n.title,n.body,n.items,n.table,n.at])),n]),
  tasks:(Array.isArray(t)?t:[]).filter(x=>x&&x.t).map(x=>[idOf('t-old-',x.t),x]),all:notes}};
const idb=(mode,run)=>new Promise((ok,no)=>{const o=indexedDB.open('mzBackup',1);o.onupgradeneeded=()=>o.result.createObjectStore('s');o.onerror=no;
 o.onsuccess=()=>{const t=o.result.transaction('s',mode),r=run(t.objectStore('s'));t.oncomplete=()=>{o.result.close();ok(r.result)};t.onerror=t.onabort=no}});
const snapshot=()=>JSON.stringify(Object.fromEntries(Object.keys(localStorage).filter(k=>!/^(aiKey|aiKeys|mz_backup_v1)$/.test(k)).map(k=>[k,localStorage.getItem(k)])));
const backupOnce=async k=>{try{if(!await idb('readonly',o=>o.get(k)))await idb('readwrite',o=>o.put(snapshot(),k))}
 catch(e){if(!localStorage.getItem('mz_backup_v1'))localStorage.setItem('mz_backup_v1',snapshot())}};
const getBackup=async()=>{for(const k of ['phase2','phase1']){const b=await idb('readonly',o=>o.get(k)).catch(()=>null);if(b)return b}return localStorage.getItem('mz_backup_v1')};
async function migrate(){
 /* المحاضرات بتتقرا بس: سجلاتها وصورها وملفاتها بتفضل مكانها */
 const lecs=await lecDB('readonly',o=>o.getAll()).catch(()=>[]);
 const todo=s=>{const done=new Set(s.migrated||[]),d=oldData();return{done,d,lecs:lecs.map(x=>['l-'+x.id+'-'+hash(JSON.stringify([x.name,x.notes])),x]).filter(x=>!done.has(x[0])),notes:d.notes.filter(x=>!done.has(x[0])),tasks:d.tasks.filter(x=>!done.has(x[0]))}};
 let s=load();if(!s)return say('بيانات المواد فيها مشكلة، فالنقل اتأجل. النوتس القديمة زي ما هي.');
 let w=todo(s);if(s.migrated&&!w.notes.length&&!w.tasks.length&&!w.lecs.length)return;
 try{await backupOnce(w.lecs.length?'phase2':'phase1')}catch(e){return say('ما عرفتش أعمل نسخة احتياطية، فالنقل اتأجل. بياناتك زي ما هي.')}
 /* قراءة وكتابة من غير await بينهم */
 s=load();if(!s)return;w=todo(s);
 if(!s.migrated||w.notes.length)course(s);
 for(const[id,n]of w.notes.sort((a,b)=>(b[1].at||0)-(a[1].at||0))){
  const up=n.parent&&w.d.all.find(x=>x&&x.id===n.parent);
  const list=[...(n.body?String(n.body).split('\n').map(block):[]),...(n.items||[]).map(i=>({type:'todo',content:i.t||'',checked:!!i.d})),...(n.table?[{type:'table',rows:n.table}]:[])];
  s.pages.push(page(id,n.title,list,{pinned:!!n.pin,created:n.at||Date.now(),aid:n.aid||'n:'+n.at,tags:up?['فرع من: '+(up.title||'ملاحظة')]:[]}));w.done.add(id)}
 for(const[id,t]of w.tasks){s.tasks.push({id,title:t.t,courseId:'',due:'',done:!!t.d});w.done.add(id)}
 for(const[mid,x]of w.lecs){const sub=String(x.sub||'').trim();
  let c=sub?s.courses.find(c=>[c.name,c.code].some(v=>String(v).trim()===sub)):s.courses.find(c=>c.id==='c-lec');
  if(!c)s.courses.push(c={id:sub?'c-'+hash(sub):'c-lec',code:sub||'محاضرات',name:sub||'محاضرات من غير مادة',instructor:x.doc||'',credits:0,grade:'A / A+',color:'#4f56e8',examDate:'',attended:0,absent:0,maxAbsent:3,general:!sub});
  if(sub&&!c.examDate&&x.exam)c.examDate=x.exam;
  s.pages.push(page(s.pages.some(p=>p.id==='lec-'+x.id)?mid:'lec-'+x.id,x.name,x.notes?String(x.notes).split('\n').map(block):[],{courseId:c.id,icon:'🎓',created:+x.id||Date.now(),aid:'l:'+x.id,lecId:x.id,status:x.st||'لسه',revs:x.revs||[],exam:x.exam||'',doctor:x.doc||''}));w.done.add(mid)}
 s.migrated=[...w.done];
 if(save(s)&&(w.notes.length||w.tasks.length||w.lecs.length))say('محاضراتك وملاحظاتك القديمة بقت في «موادي»')}

const ready=migrate().catch(()=>say('النقل ما تمّش. بياناتك القديمة زي ما هي.'));
return{load,save,text,add,append,open,migrate,ready,getBackup}})();
