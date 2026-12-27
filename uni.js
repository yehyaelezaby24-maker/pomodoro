/* جامعتي: النهارده، الدرجات، الغياب، التقويم، الترم، المشاركة، APA، نسخة كاملة */
(()=>{
const K='mudawen_notion_v3',$=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e};
const load=()=>{try{return JSON.parse(localStorage.getItem(K))}catch(e){return null}};
const edit=f=>{const s=load();if(!s)return;f(s);try{localStorage.setItem(K,JSON.stringify(s))}catch(e){alert('المساحة اتملت، الحفظ ماتمش')}draw()};
const day=d=>(d||new Date()).toLocaleDateString('en-CA'),uid=()=>'u'+Math.random().toString(36).slice(2,10);
const DAYS=[['حد','SU'],['ثنين','MO'],['ثلاثاء','TU'],['ربعاء','WE'],['خميس','TH'],['جمعة','FR'],['سبت','SA']];
const dow=n=>DAYS.findIndex(d=>String(n).replace(/[إأ]/g,'').includes(d[0]));
const box=$('section',{id:'vuni',hidden:true,className:'uni'}),mine=$('section',{id:'vcourses',hidden:true,className:'uni'});
const forCourses=c=>{c.dataset.to='c';return c};
document.head.append($('style',{textContent:`.uni{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:14px;align-items:start}.uni[hidden]{display:none}
.uc{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:18px;display:flex;flex-wrap:wrap;gap:10px;align-content:start;min-width:0}.uc h2{flex:1 0 100%;margin:0;font-size:1.05rem}.uc p{flex:1 0 100%;margin:0;color:var(--mute);overflow-wrap:anywhere}
.uc label{display:flex;flex-direction:column;gap:4px;flex:1 1 110px;min-width:0;font-size:.8rem;color:var(--mute)}.uc input{width:100%;min-width:0;box-sizing:border-box}.uc button{flex:1 1 auto}
.uc.hero{order:-1;grid-column:1/-1;background:var(--a);border-color:var(--a);color:var(--on);padding:22px}.uc.hero p{color:var(--on)}.uc.hero button{background:transparent;color:var(--on);border-color:currentColor}.uc.hero button.main{background:var(--on);color:var(--a)}.uc p.big{font-size:1.55rem;font-weight:700}.uc progress{flex:1 0 100%;width:100%;height:10px;accent-color:var(--a)}.hero progress{accent-color:var(--on)}.uc p.res{font-weight:700;color:var(--ink);background:var(--bg);border-radius:10px;padding:10px}`}));
const card=(t,...c)=>$('div',{className:'uc'},$('h2',{textContent:t}),...c);
const line=t=>$('p',{textContent:t,dir:'auto'}),btn=(t,f)=>$('button',{type:'button',textContent:t,onclick:f});
const pickFile=(label,f)=>{const i=$('input',{type:'file',accept:'.json',hidden:true,onchange(){if(this.files[0])f(this.files[0])}});return[btn(label,()=>i.click()),i]};
const timerExam=()=>{try{const e=JSON.parse(localStorage.getItem('pomoExam'));return e&&e.d?[{id:'timer-exam',name:e.n||'الامتحان',examDate:e.d}]:[]}catch(e){return[]}};
if(!localStorage.getItem('uniFirst'))localStorage.setItem('uniFirst',Date.now());
const notes=(t,id='')=>{localStorage.setItem('notesTab',t+'|'+id);location.hash='mudawen'};
const addCourse=()=>{const n=(prompt('اسم المادة')||'').trim();if(!n)return;edit(s=>s.courses.push({id:'c'+Date.now(),code:'',name:n,instructor:'',credits:3,grade:'A / A+',color:'#4f56e8',examDate:'',attended:0,absent:0,maxAbsent:3}));location.hash='courses'};
const lectures_=(s,c)=>{const d=$('select',{ariaLabel:'اليوم'}),t=$('input',{type:'time',ariaLabel:'وقت المحاضرة'}),r=$('input',{placeholder:'القاعة',ariaLabel:'القاعة'});
 'السبت الأحد الاثنين الثلاثاء الأربعاء الخميس الجمعة'.split(' ').forEach(x=>d.append(new Option(x,x)));
 return[line('محاضراتها في الأسبوع:'),...(s.schedule||[]).filter(x=>x.courseId===c.id).map(x=>btn(`${x.day} ${x.time} ${x.room||''} ✕`,()=>{if(confirm('تمسح المحاضرة؟'))edit(n=>n.schedule=n.schedule.filter(y=>y.id!==x.id))})),d,t,r,
  btn('➕ ضيف المحاضرة',()=>{if(!t.value)return alert('اختار الوقت');edit(n=>(n.schedule=n.schedule||[]).push({id:'l'+Date.now(),courseId:c.id,day:d.value,time:t.value,room:r.value.trim()}))}),
  btn('📝 ملاحظاتها',()=>notes('notes',c.id))]};
const field=(label,p,f)=>{const i=$('input',{...p,onchange(){f(this.value,this)}});i.dataset.k=(p.id2||'')+label;return $('label',{},label,i)};
const ref={};
const file=(name,text,type)=>{$('a',{href:URL.createObjectURL(new Blob([text],{type})),download:name}).click()};

/* تقويم */
function ics(s){
 const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//mozakra//AR'],p=n=>String(n).padStart(2,'0');
 const stamp=new Date().toISOString().replace(/[-:]|\.\d+/g,'');
 const ev=(id,title,start,extra=[])=>L.push('BEGIN:VEVENT','UID:'+id+'@mozakra','DTSTAMP:'+stamp,start,'SUMMARY:'+String(title).replace(/[\\,;\n]/g,' '),...extra,'BEGIN:VALARM','TRIGGER:-PT'+(start.includes('DATE:')?'12H':'30M'),'ACTION:DISPLAY','DESCRIPTION:تذكير','END:VALARM','END:VEVENT');
 const name=id=>s.courses.find(c=>c.id===id)?.name||'محاضرة',all=d=>'DTSTART;VALUE=DATE:'+d.slice(0,10).replace(/-/g,'');
 (s.schedule||[]).forEach(x=>{const w=dow(x.day),m=String(x.time).match(/(\d{1,2})(?::(\d\d))?/);if(w<0||!m)return;
  let h=+m[1];if(h<7||(/م|pm/i.test(x.time)&&h<12))h+=12;
  const d=new Date();d.setDate(d.getDate()+(w-d.getDay()+7)%7);
  ev(x.id,name(x.courseId),'DTSTART:'+day(d).replace(/-/g,'')+'T'+p(h%24)+p(+m[2]||0)+'00',['RRULE:FREQ=WEEKLY;COUNT=16','DURATION:PT1H30M'])});
 [...s.courses,...timerExam()].forEach(c=>/^\d{4}-\d\d-\d\d/.test(c.examDate)&&ev(c.id,(/^امتحان/.test(c.name)?'':'امتحان ')+c.name,all(c.examDate)));
 (s.tasks||[]).forEach(t=>!t.done&&/^\d{4}-\d\d-\d\d/.test(t.due)&&ev(t.id,t.title,all(t.due)));
 file('jami3a.ics',[...L,'END:VCALENDAR'].join('\r\n'),'text/calendar');
}

/* نسخة كاملة بالمرفقات */
const STORES=[['pomoStudy','lec'],['pomoFiles','f']];
const idb=(n,st,mode,run)=>new Promise((ok,no)=>{const o=indexedDB.open(n,1);o.onupgradeneeded=()=>o.result.createObjectStore(st,{keyPath:'id'});o.onerror=no;
 o.onsuccess=()=>{const t=o.result.transaction(st,mode),r=run(t.objectStore(st));t.oncomplete=()=>{o.result.close();ok(r&&r.result)};t.onerror=t.onabort=no}});
const toURL=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(b)});
async function pack(v){if(v instanceof Blob)return{__blob:await toURL(v)};if(Array.isArray(v))return Promise.all(v.map(pack));
 if(v&&typeof v==='object'){const o={};for(const k in v)o[k]=await pack(v[k]);return o}return v}
async function unpack(v){if(v?.__blob)return(await fetch(v.__blob)).blob();if(Array.isArray(v))return Promise.all(v.map(unpack));
 if(v&&typeof v==='object'){const o={};for(const k in v)o[k]=await unpack(v[k]);return o}return v}
async function backup(){
 const ls=Object.fromEntries(Object.keys(localStorage).filter(k=>!/aiKey|^firebase/i.test(k)).map(k=>[k,localStorage.getItem(k)])),db={};
 for(const[n,s]of STORES)db[n]=await pack(await idb(n,s,'readonly',o=>o.getAll()));
 file('mozakra-full-'+day()+'.json',JSON.stringify({app:'pomo-full',ls,db}),'application/json');
 localStorage.setItem('uniBak',Date.now());draw();
}
async function restore(f){
 try{const d=JSON.parse(await f.text());if(d.app!=='pomo-full')throw 0;
  if(!confirm('النسخة هتتكتب فوق بيانات الجهاز ده. نكمل؟'))return;
  for(const[n,s]of STORES){const rows=await unpack(d.db[n]||[]);await idb(n,s,'readwrite',o=>{rows.forEach(r=>o.put(r))})}
  Object.entries(d.ls).forEach(([k,v])=>localStorage.setItem(k,v));location.reload();
 }catch(e){alert('الاسترجاع ماتمش: الملف مش صالح أو المساحة مش كفاية')}
}

/* ترم جديد: المواد بتتأرشف ومعدلها بيتضاف للتراكمي */
const PTS={standard:{'A / A+':4,'B+':3.5,B:3,'C+':2.5,C:2,'D+':1.5,D:1,F:0},plusminus:{'A / A+':4,'A+':4,A:4,'A-':3.7,'B+':3.3,B:3,'B-':2.7,'C+':2.3,C:2,'C-':1.7,'D+':1.3,D:1,F:0},five:{'A / A+':5,'A+':5,A:4.75,'B+':4.5,B:4,'C+':3.5,C:3,'D+':2.5,D:2,F:1}};
const newTerm=()=>{if(!confirm('راجعت تقديرات كل المواد؟ هتتأرشف وتتضاف للمعدل التراكمي.'))return;
 try{localStorage.setItem('uniBeforeTerm',localStorage.getItem(K))}catch(e){return alert('مفيش مساحة لنسخة أمان، نزّل نسخة وفضّي مساحة الأول')}
 edit(s=>{const g=s.gpaConfig,t=PTS[g.scale]||PTS.standard;let h=+g.prevCredits||0,sum=h*(+g.prevGpa||0);
  s.courses.forEach(c=>{const n=+c.credits||0;h+=n;sum+=n*(t[c.grade]??0)});
  g.prevCredits=h;g.prevGpa=h?+(sum/h).toFixed(2):0;
  (s.archive=s.archive||[]).push({at:day(),courses:s.courses,schedule:s.schedule});s.courses=s.courses.filter(c=>c.name==='ملاحظاتي');s.schedule=[]})};

/* مشاركة */
const share=c=>{const s=load();file(c.name+'.share.json',JSON.stringify({app:'mozakra-share',pages:s.pages.filter(p=>p.courseId===c.id).map(p=>({...p,blocks:p.blocks.filter(b=>b.type!=='image').map(({sr,...b})=>b)}))}),'application/json')};
const receive=async(f,c)=>{try{const d=JSON.parse(await f.text());if(d.app!=='mozakra-share')throw 0;
 edit(s=>d.pages.forEach(p=>s.pages.push({...p,id:uid(),lecId:undefined,courseId:c.id,blocks:p.blocks.filter(b=>b.type!=='image').map(b=>({...b,id:uid()}))})));alert('اتضافت المحاضرات')}catch(e){alert('الملف مش صالح')}};

function draw(){
  const s=load(),out=[];
 if(!s)out.push(card('ابدأ من هنا',line('افتح مدوّن وضيف موادك، وهتلاقيها هنا.'),btn('افتح مدوّن',()=>location.hash='mudawen')));
 else{
  const left=c=>Math.round((new Date(c.examDate.slice(0,10))-new Date(day()))/864e5);
  const progress=c=>{const l=s.pages.filter(p=>p.courseId===c.id),n=l.filter(p=>p.status==='خلصت').length;return l.length?[$('progress',{max:l.length,value:n,ariaLabel:'المحاضرات اللي خلصت'}),line(`خلصت ${n} من ${l.length} محاضرة`)]:[]};
  const today=new Date().getDay(),cs=s.courses,open=(s.tasks||[]).filter(t=>!t.done);
  const due=s.pages.flatMap(p=>p.blocks||[]).filter(b=>b.question&&(!b.sr||b.sr.due<=day())).length;
  const exams=[...cs,...timerExam()].filter(c=>c.examDate>=day()).sort((a,b)=>a.examDate.localeCompare(b.examDate));
  const lectures=(s.schedule||[]).filter(x=>dow(x.day)===today);
  const next=exams[0];out.push(card('محاضراتك ومهامك',
   ...(next?[Object.assign(line(`${/^امتحان/.test(next.name)?'':'امتحان '}${next.name} بعد ${left(next)} يوم`),{className:'big'}),...(left(next)<=14?progress(next):[])]:[]),
   ...(lectures.length?lectures.map(x=>line(`${x.time} · ${cs.find(c=>c.id===x.courseId)?.name||''} ${x.room||''}`)):[line('مفيش محاضرات النهارده')]),
   btn(`🃏 للمراجعة: ${due}`,()=>notes('cards')),btn(`✅ مهام: ${open.length}`,()=>notes('tasks')),btn('➕ محاضرة',()=>cs.some(c=>c.name!=='ملاحظاتي')?location.hash='courses':addCourse()),
   ...exams.slice(1,3).map(c=>line(`${/^امتحان/.test(c.name)?'':'امتحان '}${c.name}: فاضل ${left(c)} يوم`)),
   Object.assign(btn('ابدأ مذاكرة',()=>location.hash='timer'),{className:'main'}),btn('ضيف المواعيد لتقويم الموبايل',()=>ics(s))));out.at(-1).classList.add('hero');
  if(open.length)out.push(card('مواعيد تسليم مهامك',...open.map(t=>field(t.title+' (سلّمها يوم)',{type:'date',value:t.due,id2:t.id},v=>edit(n=>n.tasks.find(x=>x.id===t.id).due=v)))));
  cs.filter(c=>c.name!=='ملاحظاتي').forEach(c=>{const m=c.marks||{},need=(m.target??85)-(+m.work||0)-(+m.mid||0),max=m.final??60,left=(c.maxAbsent??3)-(c.absent||0);
   const num=(label,key,v)=>field(label,{type:'number',min:0,max:100,value:v??'',id2:c.id},val=>{if(val!=='')val=String(Math.min(100,Math.max(0,+val)));edit(n=>{const x=n.courses.find(y=>y.id===c.id);if(key==='maxAbsent')x.maxAbsent=val===''?3:+val;else x.marks={...x.marks,[key]:val===''?undefined:+val}})});
   out.push(forCourses(card(c.name,...progress(c),num('أعمال السنة','work',m.work),num('ميدتيرم','mid',m.mid),num('الفاينل من','final',max),num('هدفك من 100','target',m.target??85),
    Object.assign(line(m.work==null&&m.mid==null?'اكتب درجاتك عشان أحسب المطلوب':need<=0?'وصلت لهدفك قبل الفاينل (راجع حد النجاح في الفاينل عندكم)':need>max?`الهدف مش ممكن: محتاج ${need} من ${max}`:`محتاج ${need} من ${max} في الفاينل`),{className:'res'}),
    line(left<0?'⚠️ عديت حد الغياب':left<=1?`⚠️ فاضل ${left} غياب قبل الحد`:`الغياب: ${c.absent||0} من ${c.maxAbsent??3}`),
    num('حد الغياب','maxAbsent',c.maxAbsent??3),...[['+ سجّل غياب',1],['شيل غياب',-1]].map(([t,d])=>btn(t,()=>edit(n=>{const x=n.courses.find(y=>y.id===c.id);x.absent=Math.max(0,(x.absent||0)+d)}))),
    ...lectures_(s,c),
    field('ميعاد الامتحان',{type:'date',value:(c.examDate||'').slice(0,10),id2:c.id},v=>edit(n=>n.courses.find(y=>y.id===c.id).examDate=v)),btn('شارك ملخصاتها وبطاقاتها',()=>share(c)),...pickFile('استقبل ملف',x=>receive(x,c)))));
  });
  if(cs.some(c=>c.name!=='ملاحظاتي'))out.push(forCourses(card('خلص الترم؟',btn('أرشف المواد وابدأ ترم جديد',newTerm))));
 }
 const fmt=()=>ref.t?`${ref.a||''} (${ref.y||'n.d.'}). ${ref.t}. ${ref.p||''}.`:'',cite=line(fmt());
 out.push(forCourses(card('مرجع APA لكتاب',...[['a','المؤلف'],['y','السنة'],['t','العنوان'],['p','الناشر']].map(([k,l])=>field(l,{type:'text',value:ref[k]||''},v=>{ref[k]=v.trim();cite.textContent=fmt()})),cite,btn('انسخ',()=>navigator.clipboard.writeText(cite.textContent)))));
 const stale=s&&(s.pages?.length||s.tasks?.length||s.courses.some(c=>c.name!=='ملاحظاتي'))&&Date.now()-(+localStorage.getItem('uniBak')||+localStorage.getItem('uniFirst'))>14*864e5;
 if(s&&!s.courses.some(c=>c.name!=='ملاحظاتي'))out.splice(1,0,card('ابدأ من هنا',line('١. ضيف أول مادة  ٢. ضيف محاضراتها  ٣. حدد ميعاد امتحانها'),btn('ضيف أول مادة',addCourse)));
 const bc=window.batchCard?.();if(bc)out.push(bc);
 out.push(card('نسخة احتياطية (بالصور والمرفقات)',...(stale?[line('⚠️ مفيش نسخة من أسبوعين أو أكتر.')]:[]),btn('نزّل نسخة',backup),...pickFile('رجّع من ملف',restore)));
 const k=document.activeElement?.dataset?.k;const inC=out.filter(c=>c.dataset.to);mine.replaceChildren(...(inC.length>1?[card('مادة جديدة',btn('➕ ضيف مادة',addCourse)),...inC]:[card('موادي',line('لسه مفيش مواد.'),btn('➕ ضيف مادة',addCourse)),...inC]));box.replaceChildren(...out.filter(c=>!c.dataset.to));if(k)document.querySelector(`[data-k="${CSS.escape(k)}"]`)?.focus();
}
document.querySelector('main').append(box,mine);
const link=$('a',{href:'#uni'});link.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 3 9 3 12 0v-5"/></svg>النهارده';const l2=$('a',{href:'#courses'});l2.innerHTML=link.innerHTML.replace('النهارده','موادي').replace(/<path.*<\/svg>/,'<path d="M4 5a2 2 0 012-2h14v16H6a2 2 0 00-2 2z"/></svg>');document.querySelector('nav a[href="#stats"]').before(l2);document.querySelector('nav a[href="#stats"]').before(link);
views.uni=box;titles.uni='النهارده';views.courses=mine;titles.courses='موادي';
['hashchange','storage','mdchange'].forEach(e=>addEventListener(e,draw));draw();route();
})();
