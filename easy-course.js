/* الشكل الجديد (3): موادي، شاشة المادة الواحدة، المحاضرة بملفاتها ونوتها وبطاقاتها، والمشاركة */
(()=>{
const{$,el,btn,ico,uid,ar,today,isDate,daysTo,when,many,mins,DAYS,dow,flat,digits,sameName,COLORS,GEN,read,load,edit,setPage,type,real,course,lecs,notes,loose,name,label,nextLec,nextN,col,newPage,filesOf,files,ext,putFile,dropFile,backFile,size,fcard,named,sign,openFile,setUndo,to,hash,screen,paint,focus,grow,wide}=E;
const LOOSE={id:'loose',name:'من غير مادة',color:'#5b6280',loose:true};
const libOf=(s,c)=>s.files.filter(f=>f.courseId===c.id);

/* ---------- موادي ---------- */
const twins=s=>{const l=real(s);for(const c of l){const x=l.find(y=>y!==c&&sameName(y.name)===sameName(c.name));if(x)return[c,x]}return null};
/* المادة المتكررة: كل حاجة بتتنقل لواحدة، والتانية بتتشال، وبيرجع بزرار */
const mergeCourses=(a,b)=>{const was=localStorage.getItem(E.K),p3=localStorage.getItem('pomo3');
 edit(s=>{const x=course(s,a.id),y=course(s,b.id);if(!x||!y)return;let n=nextN(s,x);
  const used=new Set(lecs(s,x).map(p=>p.n));for(const p of s.pages.filter(p=>p.courseId===y.id).sort((p,q)=>(p.n||0)-(q.n||0))){p.courseId=x.id;if(p.kind==='lec'){if(used.has(p.n)){while(used.has(n))n++;p.n=n}used.add(p.n)}}
  for(const k of ['schedule','tasks','files','exams'])s[k].forEach(z=>{if(z.courseId===y.id)z.courseId=x.id});
  s.schedule=s.schedule.filter((z,i,l)=>l.findIndex(w=>w.courseId===z.courseId&&dow(w.day)===dow(z.day)&&mins(w.time)===mins(z.time))===i);
  x.marks={...y.marks,...x.marks};x.absent=Math.max(+x.absent||0,+y.absent||0);x.examDate=x.examDate||y.examDate;x.credits=+x.credits||+y.credits||0;x.instructor=x.instructor||y.instructor;x.plan=x.plan||y.plan;if(!x.gradeSet&&y.gradeSet){x.grade=y.grade;x.gradeSet=true}
  s.courses=s.courses.filter(c=>c!==y)},false);
 for(const d of Object.values(data.days))if(d.c?.[b.id]){d.c[a.id]=(d.c[a.id]||0)+d.c[b.id];delete d.c[b.id]}save();
 setUndo('بقت مادة واحدة: '+a.name+'.',()=>{localStorage.setItem(E.K,was);if(p3){localStorage.setItem('pomo3',p3);data=JSON.parse(p3)}});paint()};
screen('courses','موادي',s=>{const t=twins(s),l=real(s),free=loose(s).length;
 return[t?el('div',{className:'err calm'},el('span',{textContent:'«'+t[1].name+'» متسجلة مرتين. نضمّهم في مادة واحدة؟'}),btn('ضمّهم',()=>mergeCourses(...(s.pages.filter(p=>p.courseId===t[0].id).length>=s.pages.filter(p=>p.courseId===t[1].id).length?t:[t[1],t[0]])))):null,
  E.coursesTop?.(s),
  l.length||free?el('div',{className:'courses'},l.map(c=>{const l=lecs(s,c),n=l.filter(p=>p.status==='خلصت').length,p=nextLec(s,c),up=isDate(c.examDate)&&daysTo(c.examDate)>=0;
   return el('a',{className:'course',href:'#course/'+encodeURIComponent(c.id),...col(c)},el('span',{className:'tab',textContent:c.name}),el('div',{className:'sheet'},el('span',{className:'b'},el('b',{textContent:p?'الجاية: '+label(p):l.length?'خلصت كل المحاضرات':'لسه مفيهاش محاضرات'}),el('small',{textContent:up?'الامتحان '+when(c.examDate):'من غير ميعاد امتحان'})),l.length?el('span',{className:'num',textContent:ar(n)+' من '+ar(l.length)}):null))}),
   free?el('a',{className:'course',href:'#course/loose',...col(LOOSE)},el('span',{className:'tab',textContent:'من غير مادة'}),el('div',{className:'sheet'},el('span',{className:'b'},el('b',{textContent:'نوت ومحاضرات مش تبع مادة'}),el('small',{textContent:'ممكن تنقل أي واحدة لمادتها من «خيارات».'})),el('span',{className:'num',textContent:ar(free)}))):null):null,
  l.length?btn('+ مادة جديدة',()=>openForm(''),'addlec'):el('div',{className:'empty'},el('b',{textContent:'أول مادة اسمها إيه؟'}),E.courseAdder()),E.coursesEnd?.(s)]});

/* ---------- إضافة وتعديل المادة: شاشة واحدة، ومكان واحد لكل الأزرار ---------- */
let D=null,asked=false;
const blank=(s,v='')=>({id:'',name:v,color:COLORS[real(s).length%COLORS.length],exam:'',max:3,hours:3,doc:'',code:'',slots:[]});
const openForm=(id,v='')=>{const s=load();if(!s)return;const c=course(s,id);asked=false;
 D=c?{id,name:c.name,color:c.color||COLORS[0],exam:(c.examDate||'').slice(0,10),max:c.maxAbsent??3,hours:c.credits??3,doc:c.instructor||'',code:c.code===c.name?'':c.code||'',slots:s.schedule.filter(x=>x.courseId===id).map(x=>({...x}))}:blank(s,v);to('edit',id)};
const hint=(t,bad=true)=>el('small',{className:'hint'+(bad?' soon':''),textContent:t});
const time24=t=>{const m=mins(t);return m===9999?'':String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
screen('edit','موادي',(s,id='')=>{if(!D||D.id!==id){const c=course(s,id);if(id&&!c)return el('div',{className:'empty',textContent:'المادة دي مش موجودة.'});D=null;if(c){const a=asked;openFormQuiet(s,c);asked=a}else D=blank(s)}
 const f=D,isNew=!f.id,tab=el('span',{className:'tab'}),nameHint=el('div',{className:'hintrow'}),examHint=el('div'),slotsBox=el('div',{style:'display:grid;gap:8px'}),box=el('div',{...col(f)});
 const same=()=>real(s).find(c=>c.id!==f.id&&f.name.trim()&&sameName(c.name)===sameName(f.name)),taken=()=>sameName(f.name)===sameName('ملاحظاتي');
 const field=(t,...c)=>el('div',{className:'field'},el('label',{textContent:t}),...c);
 /* التنبيهات بس اللي بتتغير، والخانات بتفضل مكانها عشان اللي بتكتبه ما يضيعش */
 const tell=()=>{tab.textContent=f.name.trim()||'مادة جديدة';const x=same();nameHint.replaceChildren(...(x?[hint('عندك مادة بالاسم ده.'),btn('افتحها',()=>{D=null;E.swap('course',x.id)},'quiet')]:taken()?[hint('الاسم ده محجوز للنوت العامة، اختار اسم تاني.')]:[]));
  examHint.replaceChildren(f.exam?hint(f.exam<today()?'التاريخ ده فات.':'الامتحان '+when(f.exam)+'.',f.exam<today()):hint('ممكن تسيبه فاضي وتحدده بعدين.',false));
  f.slots.forEach(x=>{if(!x.note)return;const w=x.time&&s.schedule.find(y=>y.courseId!==f.id&&course(s,y.courseId)&&dow(y.day)===dow(x.day)&&mins(y.time)===mins(x.time)),two=x.time&&f.slots.find(y=>y!==x&&dow(y.day)===dow(x.day)&&mins(y.time)===mins(x.time));x.note.replaceChildren(...(w?[hint('نفس ميعاد '+course(s,w.courseId).name+'.')]:two?[hint('الميعاد ده مكتوب مرتين.')]:!x.time&&x.touched?[hint('اختار الوقت عشان الميعاد يتحفظ.')]:[]))})};
 const live=k=>({oninput(){f[k]=this.value;tell()},onchange(){f[k]=this.value;tell()}});
 const drawSlots=()=>{slotsBox.replaceChildren(...f.slots.map(x=>{x.note=el('div');const set=k=>function(){x[k]=this.value;x.touched=true;tell()};
   return el('div',{},el('div',{className:'slot'},el('select',{ariaLabel:'اليوم',onchange:set('day')},DAYS.map(d=>new Option(d,d,false,dow(d)===dow(x.day)))),el('input',{type:'time',value:time24(x.time),ariaLabel:'الوقت',oninput:set('time'),onchange:set('time')}),el('input',{value:x.room||'',placeholder:'المكان',ariaLabel:'المكان',oninput:set('room')}),btn('✕',()=>{f.slots.splice(f.slots.indexOf(x),1);drawSlots()},'x',{ariaLabel:'شيل الميعاد'})),x.note)}),
   btn(f.slots.length?'+ ميعاد تاني':'+ ضيف ميعاد',()=>{f.slots.push({day:DAYS[1],time:'',room:''});drawSlots();slotsBox.querySelector('.slot:last-of-type select')},'addlec',{style:'margin:0'}));tell()};
 const swatch=el('div',{className:'sw',role:'group',ariaLabel:'لون المادة'}),paintSw=()=>swatch.replaceChildren(...[...COLORS,...(COLORS.includes(f.color)?[]:[f.color])].map((c,i)=>el('button',{type:'button',style:'background:'+c,ariaLabel:['نيلي','أخضر','عنابي','بني','بترولي','بنفسجي','لونك الحالي'][i],ariaPressed:String(c===f.color),onclick(){f.color=c;box.style.setProperty('--c',c);paintSw()}})));
 const done=()=>{const v=f.name.trim().replace(/\s+/g,' ');if(!v){nameHint.replaceChildren(hint('اكتب اسم المادة الأول.'));$('ename2')?.focus();return}if(taken()||same()){tell();$('ename2')?.focus();return}
  const id=f.id||uid('c'),slots=f.slots.filter((x,i,l)=>x.time&&l.findIndex(y=>dow(y.day)===dow(x.day)&&mins(y.time)===mins(x.time))===i);
  const ok=edit(n=>{let c=course(n,id);if(!c)n.courses.push(c={id,grade:'A / A+',attended:0,absent:0});
   Object.assign(c,{name:v,code:f.code.trim(),color:f.color,colorSet:true,examDate:f.exam,maxAbsent:Math.max(0,Math.min(60,Math.round(+f.max)||0)),credits:Math.max(0,Math.min(20,f.hours===''?3:+f.hours||0)),instructor:f.doc.trim(),own:true});
   n.schedule=[...n.schedule.filter(x=>x.courseId!==id),...slots.map(x=>({id:x.batch||!x.id?uid('l'):x.id,courseId:id,day:x.day,time:time24(x.time),room:(x.room||'').trim()}))]},false);
  if(ok){D=null;toast(isNew?'اتضافت '+v:'اتحفظت التعديلات');E.leave('course',id)}};
 box.append(tab,el('div',{className:'sheet form'},
  field('اسم المادة',el('input',{id:'ename2',value:f.name,maxLength:80,placeholder:'مثلًا: فسيولوجي',ariaLabel:'اسم المادة',...live('name')}),nameHint),field('لونها',swatch),field('محاضراتها كل أسبوع',slotsBox),
  field('الامتحان',el('input',{type:'date',value:f.exam,ariaLabel:'ميعاد الامتحان',...live('exam')}),examHint),
  el('div',{className:'two'},field('حد الغياب',el('input',{type:'number',min:0,max:60,inputMode:'numeric',value:f.max,ariaLabel:'حد الغياب',...live('max')})),field('الساعات المعتمدة',el('input',{type:'number',min:0,max:20,inputMode:'numeric',value:f.hours,ariaLabel:'الساعات المعتمدة',...live('hours')}))),
  el('details',{className:'fold',open:!!(f.doc||f.code)},el('summary',{textContent:'الدكتور والكود (اختياري)'}),el('div',{className:'two'},field('اسم الدكتور',el('input',{value:f.doc,ariaLabel:'اسم الدكتور',...live('doc')})),field('كود المادة',el('input',{value:f.code,ariaLabel:'كود المادة',dir:'auto',...live('code')})))),
  el('div',{className:'acts'},btn(isNew?'ضيف المادة':'احفظ التعديلات',done,'go'),btn('إلغاء',()=>{const id=f.id;D=null;id?E.leave('course',id):E.goBack()}))));
 drawSlots();paintSw();
 let end_=null;if(f.id){const pg=s.pages.filter(p=>p.courseId===f.id),fl=pg.flatMap(filesOf).length+files().filter(x=>x.lec==='course:'+f.id).length+s.exams.filter(x=>x.courseId===f.id).flatMap(E.papers.filesOf).length+s.files.filter(x=>x.courseId===f.id).length,tk=s.tasks.filter(t=>t.courseId===f.id).length,sl=s.schedule.filter(x=>x.courseId===f.id).length;
  const what=[pg.length&&many(pg.length,'صفحة واحدة','صفحتين','صفحات','صفحة'),fl&&many(fl,'ملف واحد','ملفين','ملفات','ملف'),sl&&many(sl,'ميعاد واحد','ميعادين','مواعيد','ميعاد'),tk&&many(tk,'مهمة واحدة','مهمتين','مهام','مهمة')].filter(Boolean).join('، ').replace(/، ([^،]*)$/,' و$1');
  end_=asked?el('div',{className:'err'},el('span',{},el('b',{textContent:'تمسح '+f.name+'؟ '}),what?'هيتمسح معاها '+what+'.':'مفيهاش حاجة تانية.'),btn('امسحها',()=>wipe(f.id),'danger'),btn('سيبها',()=>{asked=false;paint()})):btn('امسح المادة',()=>{asked=true;paint()},'quiet red')}
 return[box,end_]},'courses');
const openFormQuiet=(s,c)=>{D={id:c.id,name:c.name,color:c.color||COLORS[0],exam:(c.examDate||'').slice(0,10),max:c.maxAbsent??3,hours:c.credits??3,doc:c.instructor||'',code:c.code===c.name?'':c.code||'',slots:s.schedule.filter(x=>x.courseId===c.id).map(x=>({...x}))}};
const wipe=async id=>{const s=load(),c=course(s,id),pages=s.pages.filter(p=>p.courseId===id),fl=[...pages.flatMap(filesOf),...files().filter(x=>x.lec==='course:'+id),...s.exams.filter(x=>x.courseId===id).flatMap(E.papers.filesOf)],by=k=>s[k].filter(x=>x.courseId===id),old={schedule:by('schedule'),tasks:by('tasks'),files:by('files'),exams:by('exams')};
 if(!edit(s=>{s.courses=s.courses.filter(x=>x.id!==id);s.pages=s.pages.filter(p=>p.courseId!==id);for(const k of ['schedule','tasks','files','exams'])s[k]=s[k].filter(x=>x.courseId!==id);s.gone=[...(s.gone||[]),sameName(c.name)]},false))return;
 for(const f of fl)await dropFile(f);D=null;asked=false;
 setUndo('اتمسحت '+c.name+' وكل اللي فيها.',async()=>{edit(s=>{s.courses.push(c);s.pages.push(...pages);for(const k in old)s[k]=[...s[k],...old[k]];s.gone=(s.gone||[]).filter(x=>x!==sameName(c.name))},false);for(const f of fl)await backFile(f)});E.swap('courses')};

/* ---------- صفحة المادة ---------- */
const seg={};
const ST=['لسه','بذاكرها','خلصت'];
const addPage=(c,kind)=>{let p;if(edit(s=>{p=newPage(s,c.loose?null:course(s,c.id),kind)},false)){focus('title');to('course',c.id,p.id)}};
const pinTop=l=>[...l].sort((a,b)=>!!b.pinned-!!a.pinned);
const row=(s,c,p,isOpen,nx)=>{const f=filesOf(p).filter(x=>!x.inline),cards=(p.blocks||[]).filter(b=>b.question).length,txt=(p.blocks||[]).some(b=>(b.content||'').trim());
 return el('div',{className:'lec'+(isOpen?' open':'')+(p===nx?' now':'')},p.kind==='lec'?el('span',{className:'n',textContent:ar(p.n)}):null,
  el('a',{className:'b',href:'#course/'+encodeURIComponent(c.id)+'/'+encodeURIComponent(p.id)},el('b',{textContent:sign(p)+name(p),dir:'auto'}),el('span',{className:'has'},f.length?el('span',{textContent:many(f.length,'ملف','ملفين','ملفات','ملف')}):null,txt?el('span',{textContent:'نوت'}):null,cards?el('span',{textContent:many(cards,'بطاقة','بطاقتين','بطاقات','بطاقة')}):null)),
  p.kind==='lec'?btn(p.status||'لسه',()=>setPage(p.id,x=>E.mark(x)),'st',{data:{s:p.status||'لسه'},title:'دوس عشان تغيّرها',ariaLabel:label(p)+': '+(p.status||'لسه')}):null)};

/* محرر المحاضرة */
const safeImg=u=>/^data:image\/(png|jpe?g|webp|gif|heic|avif);base64,[A-Za-z0-9+/=\s]+$/i.test(u||'')?u:'';
const area=(b,k,ph,put,cls='')=>el('textarea',{value:b[k]||'',placeholder:ph,ariaLabel:ph,dir:'auto',rows:1,className:cls,data:{f:b.id+k},oninput(){put(this.value);grow(this)},onkeydown(e){if(e.key==='Backspace'&&!this.value&&b.type==='paragraph'&&k==='content'){const p=load()?.pages.find(p=>p.blocks?.some(x=>x.id===b.id)),l=p?.blocks.filter(x=>x.type!=='toggle')||[],i=l.findIndex(x=>x.id===b.id);if(i>0){e.preventDefault();focus(l[i-1].id+'content');setPage(p.id,x=>x.blocks=x.blocks.filter(y=>y.id!==b.id))}}}});
const urls={},fileUrl=id=>{const f=files().find(f=>f.id===id);if(!f)return'';return urls[id]=urls[id]||URL.createObjectURL(f.blob)};
const blockEl=(p,b,first)=>E.sorting(p)?el('div',{className:'mv'},el('span',{className:'mvb'},btn('↑',()=>E.shift(p,b,-1),'',{ariaLabel:'طلّعها فوق'}),btn('↓',()=>E.shift(p,b,1),'',{ariaLabel:'نزّلها تحت'})),el('div',{textContent:b.content||b.question||b.caption||(b.rows?'جدول':b.type==='divider'?'خط فاصل':b.file||b.dataUrl?'صورة':'سطر فاضي'),dir:'auto'}),btn('✕',()=>cutBlock(p,b),'x',{ariaLabel:'امسح'})):blockIn(p,b,first);
const cutBlock=(p,b)=>{const at=p.blocks.findIndex(x=>x.id===b.id);setUndo('اتمسح من «'+label(p)+'».',()=>setPage(p.id,x=>x.blocks.splice(at,0,b),false));setPage(p.id,x=>x.blocks=x.blocks.filter(y=>y.id!==b.id))};
const blockIn=(p,b,first)=>{const set=k=>v=>type(p.id,x=>{const y=x.blocks.find(y=>y.id===b.id);if(y)y[k]=v}),drop=btn('✕',()=>cutBlock(p,b),'x',{ariaLabel:'امسح'});
 switch(b.type){
 case'todo':return el('div',{className:'todo'},el('input',{type:'checkbox',className:'tick',checked:!!b.checked,ariaLabel:'خلصت',onchange(){setPage(p.id,x=>x.blocks.find(y=>y.id===b.id).checked=this.checked,false)}}),area(b,'content','مهمة',set('content')),drop);
 case'toggle':return el('div',{className:'qa'},el('div',{},area(b,'question','السؤال',set('question'),'h'),area(b,'answer','الإجابة',set('answer'))),drop);
 case'image':case'drawing':{const u=b.file?fileUrl(b.file):safeImg(b.dataUrl);return el('figure',{},u?el('img',{src:u,alt:b.caption||'صورة'}):el('small',{textContent:'صورة مش بتتقري'}),el('div',{className:'todo'},area(b,'caption','وصف الصورة',set('caption')),drop))}
 case'table':return el('div',{className:'tw'},el('table',{},(b.rows||[]).map((r,i)=>el('tr',{},r.map((v,j)=>el(i?'td':'th',{textContent:v,contentEditable:'true',dir:'auto',oninput(){const t=this.textContent;type(p.id,x=>{const y=x.blocks.find(y=>y.id===b.id);if(y?.rows?.[i])y.rows[i][j]=t})}}))))),el('div',{className:'acts'},btn('+ صف',()=>setPage(p.id,x=>{const y=x.blocks.find(y=>y.id===b.id);y.rows.push(y.rows[0].map(()=>''))}),'quiet'),drop));
 case'divider':return el('div',{className:'todo'},el('hr'),drop);
 case'heading':return area(b,'content','عنوان',set('content'),'h');
 case'code':case'formula':return Object.assign(area(b,'content','كود أو معادلة',set('content'),'mono'),{dir:'ltr'});
 default:return area(b,'content',first?'اكتب هنا، وبيتحفظ لوحده':'سطر جديد',set('content'),(b.type==='callout'?'call':b.type==='quote'?'quote':'')+(E.isMarked(b)?' hasl':''))}};
const addBlock=(p,t,more,k='content')=>{const id=uid('b');focus(id+k);setPage(p.id,x=>x.blocks.push({id,type:t,...more}))};
const status=el('small',{className:'saved',role:'status'});E.saved=ok=>{status.textContent=ok==null?'بيتحفظ…':ok?'اتحفظ ✓':'ما اتحفظش: المساحة اتملت';status.classList.toggle('soon',ok===false)};
const wipePage=async(c,p)=>{const f=filesOf(p),shared=load().pages.some(x=>x.id!==p.id&&x.lecId===p.lecId);if(!edit(s=>{s.pages=s.pages.filter(x=>x.id!==p.id)},false))return;if(!shared)for(const x of f)await dropFile(x);
 setUndo('اتمسحت «'+label(p)+'».',async()=>{edit(s=>s.pages.push(p),false);if(!shared)for(const x of f)await backFile(x)});E.leave('course',c.id)};
const lecture=(s,c,p)=>{const f=filesOf(p).filter(x=>!x.inline),isLec=p.kind==='lec';status.textContent='بيتحفظ لوحده';status.classList.remove('soon');
 if(p.lecId==null){const L=uid('L');p.lecId=L;setPage(p.id,x=>x.lecId=L,false)}
 const add=async list=>{let n=0;for(const x of list)if(await putFile(p.lecId,x))n++;if(n)toast(n===1?'اتضاف الملف':'اتضافت '+ar(n)+' ملفات');paint()};
 const pick=el('input',{type:'file',multiple:true,hidden:true,accept:'.pdf,.docx,.pptx,.doc,.ppt,.txt,.md,image/*',onchange(){add([...this.files])}});
 const num=el('input',{type:'number',min:1,max:200,inputMode:'numeric',value:p.n||1,ariaLabel:'رقم المحاضرة',onchange(){const n=Math.round(+this.value);if(!(n>0))return;setPage(p.id,(x,s)=>{const y=s.pages.find(y=>y.courseId===x.courseId&&y.kind==='lec'&&y.n===n&&y.id!==x.id);if(y)y.n=x.n;x.n=n},false);this.blur();setTimeout(paint)}});
 const move=el('select',{ariaLabel:'المادة',onchange(){const v=this.value;setPage(p.id,(x,s)=>{const k=v?course(s,v):null;x.courseId=k?k.id:GEN;if(!k)x.kind='note';else if(x.kind==='lec'){x.n=0;x.n=nextN(s,k)}},false);E.swap('course',v||'loose',p.id)}},el('option',{value:'',textContent:'من غير مادة',selected:!!c.loose}),c.old?new Option(c.name,c.id,false,true):null,real(s).map(x=>new Option(x.name,x.id,false,x.id===c.id)));
 const v=el('div',{className:'lecture',...col(c),ondragover(e){e.preventDefault()},ondrop(e){e.preventDefault();add([...e.dataTransfer.files])}},
  E.pageHead(p),el('div',{className:'lhead'},el('b',{textContent:sign(p)+(isLec?'محاضرة '+ar(p.n):'نوت')}),status,wide()?btn('اقفل',()=>E.leave('course',c.id),'quiet'):null),
  el('textarea',{className:'t',rows:1,value:name(p)==='من غير عنوان'?'':name(p),placeholder:isLec?'المحاضرة عن إيه؟':'عنوان النوت',ariaLabel:'العنوان',data:{f:'title'},onkeydown(e){if(e.key==='Enter'){e.preventDefault();this.blur()}},oninput(){const t=this.value.replace(/\n/g,' ');type(p.id,x=>x.title=t);grow(this)}}),
  isLec?el('div',{className:'acts'},btn('ذاكرها',()=>E.study(c,p),'go'),btn('اسأل المساعد',()=>E.askAbout(p.id)),btn(p.status||'لسه',()=>setPage(p.id,x=>E.mark(x)),'st',{data:{s:p.status||'لسه'}})):el('div',{className:'acts'},btn('اسأل المساعد',()=>E.askAbout(p.id))),E.reviews(p),
  el('h3',{textContent:'الملفات'}),f.map(x=>named(fcard(x,size(x.blob)+(x.note?'، '+x.note:''),'',btn('افتح',()=>openFile(x)),btn('✕',async()=>{await dropFile(x);setUndo('اتمسح «'+x.name+'».',()=>backFile(x));paint()},'x',{ariaLabel:'امسح '+x.name})),x)),
  btn('+ ضيف ملف أو صورة',()=>pick.click(),'addlec',{style:'margin:0'}),pick,
  el('h3',{textContent:'النوت'}),(p.blocks||[]).filter(b=>b.type!=='toggle').map((b,i)=>blockEl(p,b,!i)),
  el('div',{className:'tools'},btn('+ سطر',()=>addBlock(p,'paragraph',{content:''})),btn('+ عنوان',()=>addBlock(p,'heading',{content:''})),btn('+ مهمة',()=>addBlock(p,'todo',{content:'',checked:false}))),E.noteTools(s,c,p),E.sumTools(s,p),E.quizBox(s,c,p),
  el('h3',{textContent:'بطاقات المراجعة'}),(p.blocks||[]).filter(b=>b.type==='toggle').map(b=>blockEl(p,b)),
  el('div',{className:'tools'},btn('+ سؤال وإجابته',()=>addBlock(p,'toggle',{question:'',answer:'',open:false},'question')),window.genCards?btn('خلي المساعد يعملهم',()=>{E.flush();window.genCards(p.id)}):null),
  el('details',{className:'fold'},el('summary',{textContent:'خيارات'}),el('div',{className:'form'},el('div',{className:'two'},isLec?el('div',{className:'field'},el('label',{textContent:'رقم المحاضرة'}),num):null,el('div',{className:'field'},el('label',{textContent:'المادة'}),move)),
   E.pageOptions(s,c,p),el('div',{className:'tools'},c.loose||c.old?null:btn(isLec?'خليها نوت عامة':'خليها محاضرة',()=>{setPage(p.id,(x,s)=>{if(isLec){x.kind='note';delete x.n}else{x.kind='lec';x.n=0;x.n=nextN(s,course(s,c.id))}},false);delete seg[c.id];paint()}),btn(isLec?'امسح المحاضرة':'امسح النوت',()=>wipePage(c,p),'red')))));
 return v};

/* الدرجات والغياب: الحسبة بتتغير من غير ما الخانات تتعاد */
const need=c=>{const m=c.marks||{},max=m.final??60,left=Math.round(((m.target??85)-(+m.work||0)-(+m.mid||0))*100)/100;
 return m.work==null||m.mid==null?'اكتب أعمال السنة والميدتيرم، وهحسبلك المطلوب في الفاينل.':left<=0?'وصلت لهدفك قبل الفاينل. راجع حد النجاح في الفاينل عندكم.':left>max?'هدفك محتاج '+ar(left)+' والفاينل من '+ar(max)+'، جرّب هدف أقل.':'محتاج '+ar(left)+' من '+ar(max)+' في الفاينل.'};
const grades=(s,c)=>{const out=el('div',{className:'t',textContent:need(c)}),warn=el('small',{className:'hint soon'}),m=c.marks||{};
 const check=c=>{const m=c.marks||{},max=100-(m.final??60);warn.textContent=(+m.work||0)+(+m.mid||0)>max?'أعمال السنة والميدتيرم مع بعض أكبر من '+ar(max)+'. راجع الأرقام.':''};check(c);
 const num=(t,k,v)=>el('label',{className:'numf'},t,el('input',{type:'number',inputMode:'decimal',value:v??'',min:0,max:100,oninput(){const v=this.value===''?undefined:Math.min(100,Math.max(0,+this.value));edit(n=>{const x=course(n,c.id);x.marks={...x.marks,[k]:v}},false);const x=course(load(),c.id);out.textContent=need(x);check(x)},onblur(){if(this.value!=='')this.value=Math.min(100,Math.max(0,+this.value))}}));
 const left=(c.maxAbsent??3)-(c.absent||0),abs=d=>edit(n=>{const x=course(n,c.id);x.absent=Math.max(0,(x.absent||0)+d)}),came=d=>edit(n=>{const x=course(n,c.id);x.attended=Math.max(0,(+x.attended||0)+d)});
 return[el('div',{className:'lecture'},out,el('div',{className:'two'},num('أعمال السنة','work',m.work),num('ميدتيرم','mid',m.mid),num('الفاينل من','final',m.final??60),num('هدفك من ١٠٠','target',m.target??85)),warn),
  el('div',{className:'lecture'},el('h3',{textContent:'الغياب: '+ar(c.absent||0)+' من '+ar(c.maxAbsent??3)}),el('p',{className:left<=1?'soon':'note',textContent:left<0?'عديت حد الغياب.':left===0?'وصلت للحد، ماتغيبش تاني.':left===1?'فاضلك غياب واحد قبل الحد.':'فاضلك '+many(left,'غياب واحد','مرتين','مرات','مرة')+' قبل الحد.'}),c.attended?el('p',{className:'note',textContent:'حضرت '+many(c.attended,'مرة واحدة','مرتين','مرات','مرة')+'، نسبة حضورك '+ar(Math.round(c.attended/(c.attended+(c.absent||0))*100))+'٪.'}):null,el('div',{className:'acts'},btn('سجّل غياب',()=>abs(1)),btn('سجّل حضور',()=>came(1))),el('div',{className:'tools'},c.absent?btn('شيل غياب',()=>abs(-1),'quiet'):null,c.attended?btn('شيل حضور',()=>came(-1),'quiet'):null)),E.gradesExtra?.(s,c)]};

/* مشاركة الملخصات: من غير صور ولا ملفات ولا درجات */
const T={paragraph:1,heading:1,quote:1,callout:1,code:1,formula:1,todo:1,toggle:1,table:1,divider:1};
const cleanBlock=b=>{if(!b||!T[b.type])return null;const o={id:uid('b'),type:b.type},t=v=>String(v??'').slice(0,50000);if(b.type==='toggle'){o.question=t(b.question);o.answer=t(b.answer);o.open=false}else if(b.type==='table')o.rows=(Array.isArray(b.rows)?b.rows:[]).slice(0,200).map(r=>(Array.isArray(r)?r:[]).slice(0,30).map(t));else if(b.type!=='divider')o.content=t(b.content);if(b.type==='todo')o.checked=false;if(b.sub===true)o.sub=true;return o};
const share=c=>{const s=load(),l=[...lecs(s,c),...notes(s,c)];if(!l.length)return toast('لسه مفيش محاضرات تتبعت.');
 const text=JSON.stringify({app:'mozakra-share',course:c.name,pages:l.map(p=>({id:p.from||p.id,title:p.title,kind:p.kind,n:p.n,blocks:(p.blocks||[]).map(cleanBlock).filter(Boolean)}))}),f=new File([text],c.name.replace(/[\\/:*?"<>|]/g,' ')+'.share.json',{type:'application/json'});
 if(navigator.canShare?.({files:[f]}))navigator.share({files:[f],title:'ملخص '+c.name}).catch(()=>{});else el('a',{href:URL.createObjectURL(f),download:f.name}).click()};
const receive=async(f,c)=>{let d;try{if(f.size>2e7)throw 0;d=JSON.parse(await f.text());if(d.app!=='mozakra-share'||!Array.isArray(d.pages))throw 0}catch(e){return toast('الملف ده مش ملخص متشارك من التطبيق.')}
 let n=0,had=0;const ok=edit(s=>{const k=course(s,c.id),seen=new Set(s.pages.filter(p=>p.courseId===k.id).map(p=>p.from||p.id));for(const p of d.pages.slice(0,500)){if(!p||typeof p!=='object')continue;const from=String(p.id??'').slice(0,80);if(from&&seen.has(from)){had++;continue}seen.add(from);
  const kind=p.kind==='note'?'note':p.kind==='lec'?'lec':undefined,x=newPage(s,k,kind||'note',{title:String(p.title??'').slice(0,200),blocks:(Array.isArray(p.blocks)?p.blocks:[]).slice(0,2000).map(cleanBlock).filter(Boolean),from});if(!kind)delete x.kind;if(!x.blocks.length)x.blocks=[{id:uid('b'),type:'paragraph',content:''}];n++}E.organize(s)});
 if(ok)toast(n?'اتضافت '+many(n,'محاضرة واحدة','محاضرتين','محاضرات','محاضرة')+(had?'، و'+ar(had)+' كانوا عندك':''):had?'كل اللي في الملف عندك بالفعل.':'الملف فاضي.')};

const rowsOf=(s,c)=>c.loose?loose(s):null;
screen('course','موادي',(s,id='',pid='')=>{const c=id==='loose'?LOOSE:id?course(s,id):real(s)[0];if(!c)return el('div',{className:'empty'},el('b',{textContent:id?'المادة دي مش موجودة. ممكن تكون اتمسحت.':'ضيف مادة الأول.'}),id?btn('افتح موادي',()=>to('courses')):E.courseAdder());
 const cf=files().filter(x=>c.loose?String(x.lec).startsWith('course:')&&!course(s,x.lec.slice(7))||x.lec==='course:'+E.GEN:x.lec==='course:'+c.id),lib=c.loose?s.files.filter(f=>!course(s,f.courseId)||course(s,f.courseId).general):libOf(s,c),nf=cf.length+lib.length,nx_=s.exams.filter(x=>x.courseId===c.id).length;
 const l=lecs(s,c),n=c.loose?loose(s):notes(s,c),nx=nextLec(s,c),done=l.filter(p=>p.status==='خلصت').length,p=pid?(c.loose?n:[...l,...n]).find(p=>p.id===pid):null,seg_=c.loose&&!nf?'note':c.loose&&!p&&seg.loose==='files'?'files':c.loose?'note':p?(p.kind==='lec'?'lec':'note'):seg[c.id]||'lec';
 if(p&&!wide())return[el('a',{className:'crumb',href:'#course/'+encodeURIComponent(c.id),textContent:'‹ '+c.name}),lecture(s,c,p)];
 const pick=k=>()=>{seg[c.id]=k;pid?E.leave('course',c.id):paint()},up=isDate(c.examDate)&&daysTo(c.examDate)>=0;
 
 const list=rows=>el('div',{},rows.length?el('div',{className:'list'},rows.map(x=>row(s,c,x,x===p,nx))):el('div',{className:'empty',textContent:seg_==='note'?'النوت اللي مش تبع محاضرة معينة بتتحط هنا.':'ضيف أول محاضرة، وهتترقّم لوحدها.'}),seg_==='note'?btn('+ نوت جديدة',()=>addPage(c,'note'),'addlec'):btn('+ محاضرة '+ar(nextN(s,c)),()=>addPage(c,'lec'),'addlec'));
 const fileTab=()=>{const inp=el('input',{type:'file',multiple:true,hidden:true,async onchange(){for(const x of this.files)await putFile('course:'+(c.loose?E.GEN:c.id),x);paint()}});return el('div',{className:'lecture'},el('p',{className:'note',textContent:c.loose?'ملفات مش تبع مادة.':'ملفات المادة كلها: المنهج والكتاب والملازم. ملف المحاضرة مكانه جواها، والامتحانات القديمة مكانها «امتحانات».'}),cf.map(x=>named(fcard(x,size(x.blob)+(x.note?'، '+x.note:''),'',!c.loose&&E.papers.guess(x.name).kind?btn('للامتحانات',()=>E.papers.move(x,c)):null,btn('افتح',()=>openFile(x)),btn('✕',async()=>{await dropFile(x);setUndo('اتمسح «'+x.name+'».',()=>backFile(x));paint()},'x',{ariaLabel:'امسح '+x.name})),x)),lib.map(x=>fcard(x,'من مكتبة الملفات القديمة','',btn('افتح',()=>E.openLib(x)))),btn('+ ضيف ملف',()=>inp.click(),'addlec',{style:'margin:0'}),inp)};
 const body=seg_==='marks'?grades(s,c):seg_==='exams'?E.papers.tab(s,c):seg_==='files'?fileTab():list(seg_==='note'?pinTop(n):l);
 const get=el('input',{type:'file',accept:'.json',hidden:true,onchange(){if(this.files[0])receive(this.files[0],c);this.value=''}});
 return[wide()?null:el('div',{className:'crumbs'},el('a',{className:'crumb',href:'#courses',textContent:'‹ كل المواد'}),c.loose||c.old?null:btn('تعديل المادة',()=>openForm(c.id),'quiet')),
  el('div',{...col(c)},el('span',{className:'tab',textContent:c.name}),el('div',{className:'sheet'},c.loose?el('p',{textContent:'نوت ومحاضرات مش تبع مادة. افتح أي واحدة، ومن «خيارات» انقلها لمادتها.'}):el('div',{className:'facts'},el('div',{},el('b',{textContent:up?when(c.examDate):isDate(c.examDate)?'فات':'مش متحدد'}),el('small',{textContent:'الامتحان'})),el('div',{},el('b',{textContent:ar(done)+' من '+ar(l.length)}),el('small',{textContent:'محاضرات خلصت'})),el('div',{},el('b',{className:(c.absent||0)>=(c.maxAbsent??3)&&c.absent?'soon':'',textContent:ar(c.absent||0)+' من '+ar(c.maxAbsent??3)}),el('small',{textContent:'غياب'})),c.old?el('p',{className:'note',textContent:'من ترم قديم في الأرشيف.'}):wide()?btn('تعديل',()=>openForm(c.id),'edit'):null),c.loose||c.old||!l.length?null:el('div',{className:'tools ctools'},btn('امتحن نفسك فيها',()=>to('quiz','c:'+c.id)),btn('ليلة الامتحان',()=>to('night',c.id))))),
  c.loose&&!nf?null:el('div',{className:'seg',role:'group',...col(c)},[['lec','المحاضرات'],['exams','امتحانات'+(nx_?' '+ar(nx_):'')],['files','ملفات'+(nf?' '+ar(nf):'')],['note',c.loose?'النوت':'نوت عامة'],['marks','الدرجات والغياب']].filter(([k])=>!c.loose||k==='note'||k==='files').map(([k,t])=>btn(t,pick(k),'',{ariaPressed:String(seg_===k)}))),
  el('div',{className:'split'+(p?' two':''),...col(c)},el('div',{className:'e'},body),p?lecture(s,c,p):null),
  c.loose||p?null:el('details',{className:'fold'},el('summary',{textContent:'شارك ملخصاتها مع زمايلك'}),el('p',{className:'note',textContent:'بيتبعت كلام المحاضرات والبطاقات بس، من غير ملفاتك ولا درجاتك.'}),el('div',{className:'tools'},btn('ابعت ملخصاتها',()=>share(c)),btn('ضيف ملف من زميل',()=>get.click())),get)]},'courses');
/* أي حاجة بتفتح صفحة أو بتضيف مادة من أي مكان بتيجي هنا */
E.openPage=id=>{const p=load()?.pages.find(p=>p.id===id);if(p)to('course',real(load()).some(c=>c.id===p.courseId)?p.courseId:'loose',p.id);return!!p};
Object.assign(E,{courseTab:(id,k)=>{seg[id]=k},openForm,cleanBlock,receive,share,need,safeImg,ST});
})();
