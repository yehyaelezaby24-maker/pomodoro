/* الشكل الجديد (2): النهارده، المهام، كل النوت، البطاقات */
(()=>{
const{$,el,btn,ico,uid,ar,iso,today,isDate,daysTo,when,many,clock,mins,dow,flat,COLORS,read,load,edit,setPage,real,course,lecs,notes,loose,name,sign,label,nextLec,col,newPage,filesOf,setUndo,to,screen,paint,focus,wide}=E;

const study=(c,p)=>{if(end){location.hash='timer';return}window.studyPage(c.id,p?label(p):'');$('go').click()};
const meter=(s,c)=>{const l=lecs(s,c),nx=nextLec(s,c);return l.length?el('div',{className:'meter',role:'img',ariaLabel:'خلصت '+l.filter(p=>p.status==='خلصت').length+' من '+l.length},l.map(p=>el('i',{className:p.status==='خلصت'?'on':p===nx&&p.status==='بذاكرها'?'now':''}))):null};
const courseAdder=()=>{const i=el('input',{placeholder:'مثلًا: فسيولوجي',ariaLabel:'اسم المادة',onkeydown(e){if(e.key==='Enter')E.openForm('',this.value.trim())}});return el('div',{className:'addrow'},i,btn('ضيف',()=>E.openForm('',i.value.trim()),'go'))};

/* ---------- البطاقات: تعريف واحد في كل الشاشات ---------- */
const oldSr=()=>read('srs')||{};
const cardsOf=s=>{const old=oldSr();return s.pages.flatMap(p=>(p.blocks||[]).map(b=>{let q=b.question,a=b.answer;
 if(b.type!=='toggle'){const t=String(b.content||''),i=t.indexOf('::');if(b.type!=='paragraph'||i<1||/\w::\w/.test(t))return null;q=t.slice(0,i).trim();a=t.slice(i+2).trim();if(!a)return null}
 if(!q?.trim())return null;const o=old[b.question+'::'+b.answer]||old[q+'::'+a];
 return{b,p,q,a:a||'',sr:b.sr||(o?{i:[0,1,3,7,14,30][o[0]]||0,due:new Date(o[1]*864e5).toISOString().slice(0,10)}:null)}}).filter(Boolean))};
const isDue=c=>!c.sr||c.sr.due<=today();

/* ---------- المهام ---------- */
const taskRow=(s,t,full)=>{const c=course(s,t.courseId);return el('div',{className:'line'+(t.done?' done':''),...col(c)},
 el('input',{type:'checkbox',className:'tick',checked:!!t.done,ariaLabel:'خلصت '+t.title,onchange(){edit(s=>{const x=s.tasks.find(x=>x.id===t.id);if(x)x.done=this.checked})}}),
 el('span',{className:'b'},el('b',{textContent:t.title,dir:'auto'}),el('small',{className:isDate(t.due)&&!t.done&&daysTo(t.due)<=3?'soon':'',textContent:[isDate(t.due)?(daysTo(t.due)<0&&!t.done?'فات ميعادها':when(t.due)):'من غير ميعاد',c&&!c.general?c.name:''].filter(Boolean).join('، ')})),
 full?el('input',{type:'date',className:'mini',value:isDate(t.due)?t.due.slice(0,10):'',ariaLabel:'ميعاد '+t.title,onchange(){edit(s=>{const x=s.tasks.find(x=>x.id===t.id);if(x)x.due=this.value},false);this.blur();setTimeout(paint)}}):null,
 full?btn('✕',()=>{setUndo('اتمسحت المهمة «'+t.title+'».',()=>edit(s=>s.tasks.push(t),false));edit(s=>{s.tasks=s.tasks.filter(x=>x.id!==t.id)})},'x',{ariaLabel:'امسح '+t.title}):null)};
let adding=false;
const taskAdder=(s,cid='',open=false)=>{if(!open&&!adding)return btn('+ مهمة أو تسليم',()=>{adding=true;focus('newtask');paint()},'addlec',{style:'margin-top:10px'});
 const t=el('input',{placeholder:'مثلًا: تقرير المعمل',ariaLabel:'المهمة',data:{f:'newtask'},onkeydown(e){if(e.key==='Enter')save()}}),d=el('input',{type:'date',ariaLabel:'ميعاد التسليم'}),c=el('select',{ariaLabel:'المادة'},new Option('من غير مادة',''),...real(s).map(x=>new Option(x.name,x.id,false,x.id===cid)));
 const save=()=>{const v=t.value.trim();if(!v){t.focus();return}adding=false;edit(s=>s.tasks.push({id:uid('t'),title:v,courseId:c.value,due:d.value,done:false}));toast('اتضافت المهمة')};
 return el('div',{className:'adder'},t,el('div',{className:'two'},d,c),el('div',{className:'acts'},btn('ضيف المهمة',save,'go'),open?null:btn('إلغاء',()=>{adding=false;paint()})))};

/* ---------- النهارده ---------- */
const exams=s=>{const x=read('pomoExam'),l=real(s).filter(c=>isDate(c.examDate)&&daysTo(c.examDate)>=0).map(c=>({d:c.examDate.slice(0,10),t:(/^امتحان/.test(c.name)?'':'امتحان ')+c.name,c}));
 if(x&&isDate(x.d)&&daysTo(x.d)>=0)l.push({d:x.d,t:(/امتحان/.test(x.n||'')?'':'امتحان ')+(x.n||''),own:true});return l.sort((a,b)=>a.d.localeCompare(b.d))};
const dropExam=()=>{const old=localStorage.getItem('pomoExam');setUndo('اتشال ميعاد الامتحان.',()=>localStorage.setItem('pomoExam',old));localStorage.setItem('pomoExam',JSON.stringify({n:'',d:''}));if($('ename'))$('ename').value=$('edate').value='';paint()};
screen('uni','النهارده',s=>{const cs=real(s);
 if(!cs.length)return[el('div',{className:'wide',style:'--c:'+COLORS[0]},el('span',{className:'tab',textContent:'ابدأ من هنا'}),el('div',{className:'sheet'},el('div',{className:'t',textContent:'أول مادة بتذاكرها اسمها إيه؟'}),el('p',{textContent:'هنحط محاضراتها وملفاتها ونوتسها مع بعض.'}),courseAdder())),E.todayExtra?.(s)];
 const ex=exams(s),soon=ex.filter(x=>x.c).map(x=>x.c),c=soon.find(c=>nextLec(s,c))||cs.find(c=>nextLec(s,c))||soon[0]||cs[0],p=nextLec(s,c),l=lecs(s,c),done=l.filter(x=>x.status==='خلصت').length,up=isDate(c.examDate)&&daysTo(c.examDate)>=0;
 const lect=s.schedule.filter(x=>dow(x.day)===new Date().getDay()&&course(s,x.courseId)).sort((a,b)=>mins(a.time)-mins(b.time));
 const dates=[...ex.map(x=>({...x,k:x.d})),...s.pages.filter(p=>isDate(p.exam)&&daysTo(p.exam)>=0&&p.status!=='خلصت').map(p=>({d:p.exam.slice(0,10),k:p.exam.slice(0,10),t:'امتحان على '+label(p),c:course(s,p.courseId)||undefined})),...s.tasks.filter(t=>!t.done).map(t=>({task:t,k:isDate(t.due)?t.due:'9999'}))].sort((a,b)=>a.k.localeCompare(b.k)),due=cardsOf(s).filter(isDue).length;
 return[E.runCard?.(),E.nightCard?.(s),el('div',{className:'wide',...col(c)},el('span',{className:'tab',textContent:c.name}),el('div',{className:'sheet'},
   el('div',{className:'t',textContent:p?label(p):l.length?'خلصت كل محاضراتها':'ضيف أول محاضرة'}),
   el('p',{textContent:[l.length&&'خلصت '+ar(done)+' من '+many(l.length,'محاضرة واحدة','محاضرتين','محاضرات','محاضرة'),up&&'الامتحان '+when(c.examDate)].filter(Boolean).join('، ')}),meter(s,c)||el('div',{style:'height:14px'}),
   el('div',{className:'acts'},btn(end?'ارجع للجلسة':'ذاكر '+ar(times[0])+' دقيقة',()=>study(c,p),'go'),btn(p?'افتحها':'افتح المادة',()=>to('course',c.id,p?.id))))),
  E.todayExtra?.(s,p?.id),
  el('div',{},el('h2',{textContent:'محاضرات النهارده'}),lect.length?el('div',{className:'list'},lect.map(x=>{const c=course(s,x.courseId);return el('a',{className:'line',href:'#course/'+encodeURIComponent(c.id),...col(c)},el('span',{className:'w',textContent:clock(x.time)}),el('span',{className:'pin'}),el('span',{className:'b'},el('b',{textContent:c.name}),x.room?el('small',{textContent:x.room}):null))})):el('div',{className:'empty',textContent:s.schedule.length?'مفيش محاضرات النهارده.':'ضيف مواعيد محاضراتك من صفحة كل مادة، وهتلاقيها هنا كل يوم.'})),
  el('div',{},el('h2',{textContent:'قرّب ميعاده'}),dates.length?el('div',{className:'list'},dates.slice(0,6).map(x=>x.task?taskRow(s,x.task):el(x.c?'a':'div',{className:'line',...(x.c?{href:'#course/'+encodeURIComponent(x.c.id)}:{}),...col(x.c)},el('span',{className:'w'+(daysTo(x.d)<=3?' soon':''),textContent:when(x.d)}),el('span',{className:'pin'}),el('span',{className:'b'},el('b',{textContent:x.t})),x.own?btn('✕',dropExam,'x',{ariaLabel:'شيل الميعاد'}):null)),dates.length>6?el('a',{className:'line more',href:'#notes/tasks',textContent:'كل المهام ('+ar(s.tasks.filter(t=>!t.done).length)+')'}):null):el('div',{className:'empty',textContent:'مفيش امتحانات ولا تسليمات قريبة.'}),taskAdder(s)),
  due?el('div',{className:'list wide'},el('div',{className:'line'},el('span',{className:'b'},el('b',{textContent:many(due,'بطاقة واحدة مستنية مراجعة','بطاقتين مستنيين مراجعة','بطاقات مستنية مراجعة','بطاقة مستنية مراجعة')})),btn('راجعها',()=>to('notes','cards')))):null,E.todayEnd?.(s)]});

/* ---------- كل النوت والبطاقات والمهام ---------- */
let find='',only='',flip=false,skip=0,all=false,mix=null,ffind='';
/* لمين الملف: محاضرة أو مادة */
const ownerOf=(s,by,f)=>{const l=String(f.lec),p=by.get(l);if(p)return[course(s,p.courseId),p];if(l.startsWith('course:'))return[course(s,l.slice(7)),null];if(l.startsWith('exam:')){const x=s.exams.find(x=>x.id===l.slice(5));return x?[course(s,x.courseId),null,x]:null}return null};
const words=p=>flat([p.title,...(p.tags||[]),...(p.blocks||[]).flatMap(b=>[b.content,b.question,b.answer,b.caption,...(b.rows||[]).flat()])].filter(Boolean).join(' '));
const pageRow=(s,p,c)=>{const cards=(p.blocks||[]).filter(b=>b.question).length,f=filesOf(p).length,t=(p.blocks||[]).find(b=>b.content?.trim())?.content.slice(0,70);
 return el('a',{className:'lec',href:'#course/'+encodeURIComponent(c?.id||'loose')+'/'+encodeURIComponent(p.id),...col(c)},p.kind==='lec'?el('span',{className:'n',textContent:ar(p.n)}):el('span',{className:'n note',innerHTML:ico('M6 3h12v18H6zM9 8h6M9 12h6M9 16h3',24)}),
  el('span',{className:'b'},el('b',{textContent:sign(p)+name(p),dir:'auto'}),t?el('small',{textContent:t,dir:'auto'}):null,f||cards?el('span',{className:'has'},f?el('span',{textContent:many(f,'ملف','ملفين','ملفات','ملف')}):null,cards?el('span',{textContent:many(cards,'بطاقة','بطاقتين','بطاقات','بطاقة')}):null):null))};
const results=s=>{const q=flat(find).split(' ').filter(Boolean),hit=p=>{const w=words(p);return q.every(x=>w.includes(x))};
 const groups=[...real(s).map(c=>[c,[...lecs(s,c),...notes(s,c)]]),[null,loose(s)]].filter(([c])=>!only||(only==='loose'?!c:c?.id===only)).map(([c,l])=>[c,l.filter(hit)]).filter(([,l])=>l.length);
 return groups.length?groups.map(([c,l])=>el('div',{...col(c)},el('span',{className:'tab',textContent:c?.name||'من غير مادة'}),el('div',{className:'list'},l.map(p=>pageRow(s,p,c))))):[el('div',{className:'empty',textContent:find?'مفيش حاجة فيها «'+find+'». جرّب كلمة تانية.':'لسه مفيش نوت. ابدأ بمحاضرة من صفحة المادة، أو نوت من هنا.'})]};
const rate=(c,f)=>{const i=Math.min(f(c.sr?.i||0),365);flip=false;setPage(c.p.id,p=>{const b=p.blocks.find(b=>b.id===c.b.id);if(b)b.sr={i,due:iso(i)}})};
const tabs={
 pages:s=>{const box=el('div',{className:'groups'},results(s)),chip=(v,t)=>btn(t,()=>{only=v;paint()},'chip',{ariaPressed:String(only===v)});
  return[el('input',{type:'search',value:find,placeholder:'دوّر في كل النوت والمحاضرات',ariaLabel:'بحث',className:'find',data:{f:'find'},oninput(){find=this.value;box.replaceChildren(...results(load()).flat())}}),el('div',{className:'quick'},chip('','الكل'),real(s).map(c=>chip(c.id,c.name)),loose(s).length?chip('loose','من غير مادة'):null),box,
   btn('+ نوت جديدة',()=>{let p;const c=only&&only!=='loose'?course(load(),only):null;edit(s=>{p=newPage(s,c,'note')},false);to('course',c?.id||'loose',p.id)},'addlec')]},
 cards:s=>{const every=cardsOf(s),cs=real(s).filter(c=>every.some(x=>x.p.courseId===c.id));if(only&&!cs.some(c=>c.id===only))only='';const cards=every.filter(x=>!only||x.p.courseId===only),l=all?[...cards]:cards.filter(isDue);if(mix)l.sort((a,b)=>(mix.get(a.b.id)??1)-(mix.get(b.b.id)??1));
  const top=cs.length>1?el('div',{className:'quick'},[['','الكل'],...cs.map(c=>[c.id,c.name])].map(([v,t])=>btn(t,()=>{only=v;skip=0;flip=false;paint()},'chip',{ariaPressed:String(only===v)}))):null;
  if(!l.length){const next=cards.map(c=>c.sr?.due).filter(Boolean).sort()[0];return[top,el('div',{className:'empty'},el('b',{textContent:cards.length?'خلصت مراجعة النهارده':'لسه مفيش بطاقات'}),cards.length?(next?'أقرب مراجعة '+when(next)+'.':''):'اعمل بطاقات من جوه أي محاضرة: سؤال وإجابته، أو خلي المساعد يعملهم من ملفاتها.'),cards.length?btn('راجع كل البطاقات',()=>{all=true;skip=0;paint()}):null]}
  const c=l[skip%l.length],k=course(s,c.p.courseId);return[top,el('p',{className:'note',textContent:(all?'كل البطاقات: ':'فاضل ')+many(l.length,'بطاقة واحدة','بطاقتين','بطاقات','بطاقة')}),
   el('div',{className:'flash',...col(k)},el('span',{className:'tab',textContent:k&&!k.general?k.name:'من غير مادة'}),el('button',{type:'button',className:'sheet',onclick(){flip=!flip;paint()},ariaLabel:'اقلب البطاقة'},el('span',{className:'q',textContent:c.q,dir:'auto'}),flip?el('span',{className:'a',textContent:c.a||'مفيش إجابة مكتوبة',dir:'auto'}):el('small',{textContent:'دوس عشان تشوف الإجابة'}))),
   flip?el('div',{className:'three'},btn('صعبة',()=>{all?skip++:0;rate(c,()=>1)},'',{title:'بكرة'}),btn('متوسطة',()=>{all?skip++:0;rate(c,i=>Math.max(3,i*2))}),btn('سهلة',()=>{all?skip++:0;rate(c,i=>Math.max(7,i*3))})):el('div',{className:'acts'},btn('وريني الإجابة',()=>{flip=true;paint()},'go'),l.length>1?btn('عدّيها',()=>{skip++;paint()}):null),
   el('div',{className:'tools'},l.length>1?btn('اخلطهم',()=>{mix=new Map(cards.map(x=>[x.b.id,Math.random()]));skip=0;flip=false;paint()},'quiet'):null,cards.length>l.length||all?btn(all?'المستحقة بس':'راجع الكل',()=>{all=!all;skip=0;flip=false;paint()},'quiet'):null),
   el('a',{className:'quietlink',href:'#course/'+encodeURIComponent(k&&!k.general?k.id:'loose')+'/'+encodeURIComponent(c.p.id),textContent:'من: '+label(c.p)})]},
 files:s=>{const by=new Map(s.pages.filter(p=>p.lecId!=null).map(p=>[String(p.lecId),p])),box=el('div',{className:'groups'}),inp=el('input',{type:'file',multiple:true,hidden:true,async onchange(){for(const x of this.files)await E.putFile('course:'+E.GEN,x);paint()}});
  const draw=()=>{const q=flat(ffind),g=new Map;for(const f of E.files()){if(f.inline)continue;const o=ownerOf(s,by,f);if(!o||(q&&!flat([f.name,f.note,o[0]?.name,o[1]&&label(o[1])].filter(Boolean).join(' ')).includes(q)))continue;const c=o[0]&&!o[0].general?o[0]:null;g.set(c?.id||'',[...(g.get(c?.id||'')||[]),[f,o[1],o[2]]])}
   const sorted=[...real(s).filter(c=>g.has(c.id)),...[...g.keys()].filter(k=>k&&!real(s).some(c=>c.id===k)).map(k=>course(s,k)),...(g.has('')?[null]:[])];
   box.replaceChildren(...(sorted.length?sorted.map(c=>el('div',{...col(c)},el('span',{className:'tab',textContent:c?.name||'من غير مادة'}),el('div',{className:'list flist'},g.get(c?.id||'').map(([f,p,x])=>E.named(E.fcard(f,[p&&label(p),x&&'امتحانات: '+E.papers.title(x),E.size(f.blob),f.note].filter(Boolean).join('، '),'',btn('افتح',()=>E.openFile(f))),f))))):[el('div',{className:'empty',textContent:ffind?'مفيش ملف بالاسم ده.':'لسه مفيش ملفات. ارفع ملف كل محاضرة من جواها، وهتلاقيهم كلهم هنا.'})]))};draw();
  return[el('input',{type:'search',value:ffind,placeholder:'دوّر على ملف',ariaLabel:'بحث في الملفات',className:'find',oninput(){ffind=this.value;draw()}}),box,btn('+ ضيف ملف من غير مادة',()=>inp.click(),'addlec'),inp]},
 tasks:s=>{const t=[...s.tasks].sort((a,b)=>(isDate(a.due)?a.due:'9999').localeCompare(isDate(b.due)?b.due:'9999')),open=t.filter(x=>!x.done),done=t.filter(x=>x.done);
  return[taskAdder(s,'',true),open.length?el('div',{className:'list'},open.map(x=>taskRow(s,x,true))):el('div',{className:'empty',textContent:done.length?'خلصت كل مهامك.':'اكتب أول مهمة من فوق، وهتظهر في «النهارده» لما ميعادها يقرب.'}),done.length?el('details',{className:'fold'},el('summary',{textContent:'خلصت ('+ar(done.length)+')'}),el('div',{className:'list'},done.map(x=>taskRow(s,x,true)))):null]}};
screen('notes','النوت والبطاقات',(s,t='pages')=>{const now=tabs[t]?t:'pages',due=cardsOf(s).filter(isDue).length,n=s.tasks.filter(x=>!x.done).length;
 return[el('div',{className:'seg',role:'group',...col()},[['pages','كل النوت'],['cards','البطاقات'+(due?' '+ar(due):'')],['files','الملفات'],['tasks','المهام'+(n?' '+ar(n):'')]].map(([k,x])=>btn(x,()=>{flip=false;all=false;mix=null;only='';skip=0;to('notes',k==='pages'?'':k)},'',{ariaPressed:String(now===k)}))),tabs[now](s)]});
Object.assign(E,{study,meter,courseAdder,cardsOf,isDue,taskRow,taskAdder,exams});
})();
