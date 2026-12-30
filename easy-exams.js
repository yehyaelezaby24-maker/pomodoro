/* امتحانات كل مادة: صور أو PDF أو Word بيرفعها الطالب، ومحفوظة على جهازه هو بس.
   بيانات الامتحان في s.exams، وملفاته في مخزن الملفات بعنوان exam:رقمه، ومعاها نسخة من بياناته عشان لو اتقطع الحفظ في النص */
(()=>{
const{$,el,btn,ico,uid,ar,today,many,flat,load,edit,real,course,files,fdb,putFile,dropFile,backFile,size,fcard,sheet,openFile,ext,setUndo,to,paint,col}=E;
const KIND={final:'فاينال',mid:'ميد ترم',quiz:'كويز',other:'تاني'},TERM={'':'مش محدد',1:'الترم الأول',2:'الترم التاني',3:'الصيف'};
const kindOf=x=>x.kind==='other'||!KIND[x.kind]?'امتحان':KIND[x.kind],yr=y=>String(y).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]),title=x=>x.name||[kindOf(x),x.year&&yr(x.year)].filter(Boolean).join(' ');
const filesOf=x=>files().filter(f=>f.lec==='exam:'+x.id).sort((a,b)=>(a.pg||0)-(b.pg||0)),isPic=f=>/^(png|jpe?g|webp|gif|heic|heif)$/.test(ext(f.name))||/^image\//.test(f.blob?.type||'');
/* الأحدث الأول: السنة، وبعدها يوم ما اتضاف */
const list=(s,cid)=>s.exams.filter(x=>x.courseId===cid).sort((a,b)=>(+b.year||0)-(+a.year||0)||b.at-a.at);
const guess=n=>{const t=flat(n);return{kind:/final|فاينال|نهايي/.test(t)?'final':/mid|ميد|نصف الترم/.test(t)?'mid':/quiz|كويز/.test(t)?'quiz':/exam|امتحان/.test(t)?'other':'',year:(t.match(/(?:^|\D)(20[0-4]\d)(?!\d)/)||[])[1]||''}};
const setExam=(id,f,draw=true)=>edit(s=>{const x=s.exams.find(x=>x.id===id);if(x)f(x,s)},draw);

/* ---------- المساحة ---------- */
let space=null;
const measure=async()=>{const n=navigator.storage;try{const e=await n?.estimate?.(),p=await n?.persisted?.();space=e?.quota?{free:e.quota-e.usage,full:e.usage/e.quota,safe:p}:{safe:p}}catch(e){space=null}return space};
/* صورة الموبايل بتبقى ٤ ميجا أو أكتر: بتتصغّر لحجم الورقة لسه بيتقري كويس، ولو ما نفعش بتفضل زي ما هي */
const slim=async f=>{if(!/^image\/(jpe?g|png|webp|heic|heif)$/.test(f.type)||f.size<1.5e6)return f;try{const b=await createImageBitmap(f),k=Math.min(1,2400/Math.max(b.width,b.height)),c=el('canvas',{width:Math.round(b.width*k),height:Math.round(b.height*k)});c.getContext('2d').drawImage(b,0,0,c.width,c.height);b.close?.();const o=await new Promise(r=>c.toBlob(r,'image/jpeg',.86));return o&&o.size<f.size*.8?new File([o],f.name.replace(/\.[^.]+$/,'')+'.jpg',{type:'image/jpeg'}):f}catch(e){return f}};
/* «اتحفظ» بتتقال بعد ما الملف يتكتب ويتقري تاني بنفس حجمه، والامتحان نفسه يتسجل */
const saveOne=async(meta,list_,tell)=>{const id=uid('x'),done=[],drop=async()=>{for(const f of done)await dropFile(f).catch(()=>{})};
 for(const[i,f]of list_.entries()){tell?.(i);const r=await putFile('exam:'+id,f,{pg:i,exam:meta}),back=r&&await fdb('readonly',o=>o.get(r.id)).catch(()=>null);if(r)done.push(r);if(!back||back.blob?.size!==f.size){await drop();return null}}
 if(!edit(s=>{s.exams.push({id,...meta,at:Date.now()})},false)){await drop();return null}return id};

/* ---------- الاسم والنوع والسنة ---------- */
const form=(v,named_=true)=>{const now=new Date().getFullYear(),kinds=el('div',{className:'pickk',role:'radiogroup',ariaLabel:'نوع الامتحان'}),draw=()=>kinds.replaceChildren(...Object.entries(KIND).map(([k,t])=>{const b=btn(t,()=>{v.kind=k;draw()});b.setAttribute('role','radio');b.setAttribute('aria-checked',String(v.kind===k));return b}));draw();
 const years=[...Array(12)].map((_,i)=>String(now+1-i));if(v.year&&!years.includes(v.year))years.push(v.year);
 return el('div',{className:'form'},kinds,el('div',{className:'two'},el('label',{className:'numf'},'السنة',el('select',{ariaLabel:'السنة',onchange(){v.year=this.value}},new Option('مش محددة','',false,!v.year),...years.map(y=>new Option(yr(y),y,false,y===v.year)))),el('label',{className:'numf'},'الترم',el('select',{ariaLabel:'الترم',onchange(){v.term=this.value}},Object.entries(TERM).sort((a,b)=>a[0]-b[0]).map(([k,t])=>new Option(t,k,false,k===(v.term||'')))))),
  named_?el('label',{className:'numf'},'اسم ليه (اختياري)',el('input',{value:v.name||'',maxLength:80,dir:'auto',placeholder:'مثلًا: الدور التاني',ariaLabel:'اسم الامتحان',oninput(){v.name=this.value.trim()}})):null)};
const meta=(v,cid)=>({courseId:cid,name:v.name||'',kind:v.kind||'other',year:v.year||'',term:v.term||''});

/* ---------- إضافة ---------- */
const add=async(c,picked)=>{if(!picked.length)return;const all=picked.every(f=>/^image\//.test(f.type)||isPic({name:f.name}));let one=all&&picked.length>1||picked.length===1,busy=false;
 const each=picked.map(f=>({f,...guess(f.name),name:''})),whole={...guess(picked.map(f=>f.name).join(' ')),name:''},body=el('div',{className:'exadd'}),say=el('p',{className:'note',role:'status'}),go=btn('احفظ',()=>run(),'go');
 const line=f=>fcard({name:f.name},size(f));
 const draw=()=>body.replaceChildren(...[picked.length>1?el('div',{className:'pickk two2',role:'radiogroup',ariaLabel:'الملفات'},[[true,'صفحات امتحان واحد'],[false,'كل ملف امتحان لوحده']].map(([k,t])=>{const b=btn(t,()=>{one=k;draw()});b.setAttribute('role','radio');b.setAttribute('aria-checked',String(one===k));return b})):null,
  ...(one?[el('div',{className:'list flist'},picked.map(line)),form(whole)]:each.map(x=>el('div',{className:'lecture'},line(x.f),form(x))))].filter(Boolean));draw();
 const d=sheet('امتحان جديد في '+c.name,body,say,el('div',{className:'acts'},go));d.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
 const run=async()=>{busy=true;go.disabled=true;say.className='note';say.textContent='بيحضّر الملفات…';const slims=[];for(const x of each)slims.push(await slim(x.f));
  const need=slims.reduce((n,f)=>n+f.size,0),sp=await measure(),stop=t=>{busy=false;go.disabled=false;go.textContent='جرّب تاني';say.className='soon';say.textContent=t};
  if(sp?.free!=null&&sp.free<need*1.1+3e6)return stop('المساحة الفاضية مش هتكفي: الملفات دي '+size({size:need})+'، والفاضي للتطبيق '+size({size:Math.max(0,sp.free)})+'. ما اتحفظش حاجة، واللي عندك زي ما هو.');
  const jobs=one?[[meta(whole,c.id),slims]]:each.map((x,i)=>[meta(x,c.id),[slims[i]]]);let n=0;
  for(const[m,l]of jobs){const id=await saveOne(m,l,i=>say.textContent='بيتحفظ '+ar(one?i+1:n+1)+' من '+ar(slims.length)+'…');if(!id){for(let k=0;k<n;k++){each.shift();picked.shift()}if(n){paint();draw()}return stop((n?'اتحفظ '+many(n,'امتحان واحد','امتحانين','امتحانات','امتحان')+' بس. ':'')+'الباقي ما اتحفظش: المساحة خلصت. امسح ملفات مش محتاجها، أو خد نسخة احتياطية الأول، وجرّب تاني.')}n++}
  busy=false;navigator.storage?.persist?.().then(measure).catch(()=>{});d.close();toast(n===1?'اتحفظ الامتحان ✓':'اتحفظوا '+many(n,'','الامتحانين','امتحانات','امتحان')+' ✓');paint()}};

/* ---------- فتح وتعديل ---------- */
const open=x=>{const f=filesOf(x);if(!f.length)return edit_(x);if(f.length===1)return openFile(f[0]);const urls=[];
 const d=sheet(title(x),...f.map((y,i)=>{if(!isPic(y))return fcard(y,size(y.blob),'',btn('افتح',()=>openFile(y)));const u=URL.createObjectURL(y.blob);urls.push(u);return el('figure',{},el('img',{src:u,alt:'صفحة '+ar(i+1),loading:'lazy'}),el('small',{className:'note',textContent:'صفحة '+ar(i+1)+' من '+ar(f.length)}))}));d.addEventListener('close',()=>urls.forEach(u=>URL.revokeObjectURL(u)))};
const wipe=async x=>{const f=filesOf(x);if(!edit(s=>{s.exams=s.exams.filter(y=>y.id!==x.id)},false))return;for(const y of f)await dropFile(y);
 setUndo('اتمسح «'+title(x)+'».',async()=>{for(const y of f)await backFile(y);edit(s=>s.exams.push(x),false)});paint()};
const edit_=x=>{const v={...x},s=load(),mv=el('select',{ariaLabel:'المادة'},...[...real(s),...(real(s).some(c=>c.id===x.courseId)?[]:[course(s,x.courseId)].filter(Boolean))].map(c=>new Option(c.name,c.id,false,c.id===x.courseId))),box=el('div',{className:'list flist'}),inp=el('input',{type:'file',multiple:true,hidden:true,accept:'.pdf,.docx,.doc,image/*',async onchange(){let n=filesOf(x).length;for(const f of this.files)await putFile('exam:'+x.id,await slim(f),{pg:n++,exam:meta(x,x.courseId)});this.value='';draw();paint()}});
 const draw=()=>{const f=filesOf(x);box.replaceChildren(...(f.length?f.map((y,i)=>fcard(y,size(y.blob),'',btn('افتح',()=>openFile(y)),f.length>1?btn('✕',async()=>{await dropFile(y);setUndo('اتمسحت صفحة من «'+title(x)+'».',()=>backFile(y));draw();paint()},'x',{ariaLabel:'امسح صفحة '+ar(i+1)}):null)):[el('div',{className:'empty',textContent:'ملفه مش على الجهاز ده.'})]))};draw();
 const g=el('input',{type:'number',inputMode:'decimal',min:0,value:x.grade??'',ariaLabel:'جبت كام'}),m=el('input',{type:'number',inputMode:'decimal',min:0,value:x.max??'',ariaLabel:'من كام'}),sv=el('input',{type:'checkbox',className:'tick',checked:!!x.solved});g.oninput=()=>{if(g.value)sv.checked=true};
 const d=sheet(title(x),form(v),el('label',{className:'ck'},sv,'حليته'),el('div',{className:'two'},el('label',{className:'numf'},'جبت كام (اختياري)',g),el('label',{className:'numf'},'من كام',m)),el('label',{className:'numf'},'المادة',mv),box,btn('+ ضيف صفحة أو ملف',()=>inp.click(),'addlec',{style:'margin:0'}),inp,
  filesOf(x).length?btn('طلّع أسئلته عشان أحلها هنا',()=>{d.close();E.quiz.fromPaper(x)},'quiet'):null,el('div',{className:'acts'},btn('احفظ',()=>{if(setExam(x.id,y=>{Object.assign(y,meta(v,mv.value),{solved:sv.checked});for(const[k,i]of[['grade',g],['max',m]])if(i.value!=='')y[k]=+i.value;else delete y[k]})){d.close();toast('اتحفظ ✓')}},'go'),btn('امسح الامتحان',()=>{d.close();wipe(x)},'red')))};
/* «حليته»: الدرجة اختيارية */
const solve=x=>{if(x.solved)return setExam(x.id,y=>{y.solved=false});if(!setExam(x.id,y=>{y.solved=true}))return;const g=el('input',{type:'number',inputMode:'decimal',min:0,value:x.grade??'',ariaLabel:'جبت كام'}),m=el('input',{type:'number',inputMode:'decimal',min:0,value:x.max??'',ariaLabel:'من كام'});
 const d=sheet('حليته ✓',el('p',{className:'note',textContent:'لو عايز تفتكر درجتك فيه، اكتبها.'}),el('div',{className:'two'},el('label',{className:'numf'},'جبت كام',g),el('label',{className:'numf'},'من كام',m)),el('div',{className:'acts'},btn('احفظ الدرجة',()=>{if(g.value==='')return g.focus();setExam(x.id,y=>{y.grade=+g.value;if(m.value!=='')y.max=+m.value});d.close()},'go'),btn('من غير درجة',()=>d.close())))};

/* ---------- نقل ملف قديم من «ملفات» ---------- */
const move=(f,c)=>{const v={...guess(f.name),name:''},d=sheet('انقله لامتحانات '+c.name,fcard(f,size(f.blob)),form(v),el('div',{className:'acts'},btn('انقله',async()=>{const id=uid('x'),m=meta(v,c.id),was={...f},y={...f,lec:'exam:'+id,pg:0,exam:m};
  if(!edit(s=>{s.exams.push({id,...m,at:Date.now()})},false))return;try{await fdb('readwrite',o=>o.put(y))}catch(e){edit(s=>{s.exams=s.exams.filter(x=>x.id!==id)},false);return toast('ما اتنقلش، المساحة خلصت. الملف مكانه زي ما هو.')}
  Object.assign(f,y);d.close();setUndo('«'+f.name+'» اتنقل للامتحانات.',async()=>{await fdb('readwrite',o=>o.put(was));f.lec=was.lec;delete f.exam;delete f.pg;edit(s=>{s.exams=s.exams.filter(x=>x.id!==id)},false)});paint()},'go')))};

/* ---------- التبويب ---------- */
let only='';
const iphone=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)&&!navigator.standalone;
const kept=l=>{const b=+localStorage.getItem('uniBak')||0,late=l.filter(x=>x.at>b).length,t=!b?'محفوظين على الجهاز ده بس. خد نسخة احتياطية عشان يرجعوا لو الموبايل ضاع أو اتغيّر.':late?many(late,'امتحان واحد لسه مش','امتحانين لسه مش','امتحانات لسه مش','امتحان لسه مش')+' في آخر نسخة احتياطية.':'كلهم موجودين في آخر نسخة احتياطية.';
 return el('div',{className:'err calm'},el('span',{},t,space?.full>.85?el('b',{className:'soon',textContent:' مساحة التطبيق على الجهاز قربت تخلص.'}):null,iphone()?' وعلى الآيفون استعمل التطبيق من أيقونته على الشاشة الرئيسية، لأن سفاري ممكن يمسح بيانات أي موقع ما فتحتوش أسبوع.':null),!b||late?btn('خد نسخة',()=>to('backup')):null)};
const tab=(s,c)=>{if(!space)measure().then(x=>x?.full>.85&&paint());const all=list(s,c.id),kinds=[...new Set(all.map(x=>x.kind))];if(only&&!kinds.includes(only))only='';const l=all.filter(x=>!only||x.kind===only),inp=el('input',{type:'file',multiple:true,hidden:true,accept:'.pdf,.docx,.doc,image/*',onchange(){add(c,[...this.files]);this.value=''}});
 return el('div',{className:'lecture exams'},el('p',{className:'note',textContent:all.length?'امتحانات السنين اللي فاتت، الأحدث الأول. إنت بس اللي شايفهم.':'ارفع هنا امتحانات السنين اللي فاتت: صور أو PDF أو Word. هتفضل محفوظة على جهازك، وإنت بس اللي شايفها.'}),
  all.length>5&&kinds.length>1?el('div',{className:'pickk',role:'group'},[['','الكل'],...kinds.map(k=>[k,KIND[k]||'تاني'])].map(([k,t])=>btn(t,()=>{only=k;paint()},'',{ariaPressed:String(only===k)}))):null,
  l.map(x=>{const f=filesOf(x),pic=f.length>1&&f.every(isPic),sub=[x.name&&[kindOf(x),x.year&&yr(x.year)].filter(Boolean).join(' '),x.term&&TERM[x.term],f.length?pic?many(f.length,'','صفحتين','صفحات','صفحة'):f.length>1?many(f.length,'','ملفين','ملفات','ملف'):size(f[0].blob):'ملفه مش على الجهاز ده',x.solved&&x.grade!=null?'جبت '+ar(x.grade)+(x.max?' من '+ar(x.max):''):''].filter(Boolean).join('، '),
   k=fcard({name:title(x)+'.'+(f[0]?ext(f[0].name):'')},sub,'',btn(x.solved?'حليته':'لسه',()=>solve(x),'st',{data:{s:x.solved?'خلصت':'لسه'},ariaLabel:title(x)+': '+(x.solved?'حليته':'لسه'),title:'دوس لما تحله'}),btn('',()=>edit_(x),'dots',{ariaLabel:'خيارات '+title(x),title:'خيارات',innerHTML:ico('M5 12h.01M12 12h.01M19 12h.01',26)})),b=k.querySelector('.b');
   b.classList.add('tapme');b.setAttribute('role','button');b.tabIndex=0;b.setAttribute('aria-label','افتح '+title(x));b.onclick=()=>open(x);b.onkeydown=e=>{if(e.key==='Enter')open(x)};return k}),
  btn('+ ضيف امتحان',()=>inp.click(),all.length?'addlec':'go',all.length?{style:'margin:0'}:{}),inp,all.length?kept(all):el('a',{className:'quietlink',href:'#guide/papers',textContent:'بترفعهم وتحلهم إزاي؟'}))};

/* لو التطبيق اتقفل وهو بيحفظ: الملف اللي اتكتب بيرجع بامتحانه بدل ما يضيع */
const heal=()=>{const s=load();if(!s)return;const ids=new Set(s.exams.map(x=>x.id)),lost=new Map;for(const f of files()){const m=/^exam:(.+)$/.exec(f.lec);if(m&&!ids.has(m[1])&&f.exam&&course(s,f.exam.courseId))lost.set(m[1],f.exam)}if(lost.size)edit(s=>{for(const[id,m]of lost)s.exams.push({id,...m,at:Date.now()})},false)};
/* من نافذة أي ملف: «انقله للامتحانات» */
E.fileMore=(f,shut)=>{const s=load();if(!s||f.pic||f.inline||String(f.lec).startsWith('exam:'))return null;const l=String(f.lec),p=s.pages.find(p=>String(p.lecId)===l),c=course(s,l.startsWith('course:')?l.slice(7):p?.courseId);return c&&!c.general?btn('انقله للامتحانات',()=>{shut();move(f,c)}):null};
E.papers={list,tab,add,move,heal,filesOf,title,guess,KIND,setExam,wipe,measure};
})();
