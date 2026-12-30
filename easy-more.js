/* الشكل الجديد (7): القايمة، المزيد، الجدول، المعدل، الإعدادات، وزرار الألوان */
(()=>{
const{$,el,btn,ico,ar,isDate,when,many,clock,mins,DAYS,dow,load,edit,real,course,col,uid,size,setUndo,to,hash,screen,paint,openFile}=E;

/* ---------- كل الأقسام في قايمة واحدة: للموبايل تحت وفي «المزيد»، وللماك على الجنب ---------- */
const I={uni:'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5',courses:'M4 5a2 2 0 012-2h14v16H6a2 2 0 00-2 2zM4 21a2 2 0 002 0h14',timer:'M12 8v5l3 2M9 2h6M12 21a8 8 0 100-16 8 8 0 000 16',ai:'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z',more:'M4 6h16M4 12h16M4 18h16',
 notes:'M6 3h12v18H6zM9 8h6M9 12h6M9 16h3',quiz:'M9 11l2 2 4-4M5 3h14v18H5zM9 17h6',night:'M20 14a8 8 0 11-9-11 7 7 0 009 11zM17 3v4M15 5h4',week:'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4',plan:'M4 6h3M4 12h3M4 18h3M11 6h9M11 12h9M11 18h6',gpa:'M4 20V10M10 20V4M16 20v-7M21 20H3',stats:'M3 17l6-6 4 4 8-9M21 6v5M21 6h-5',tools:'M4 20l10-10M14 4l6 6-3 3-6-6z',pages:'M12 3a9 9 0 100 18 9 9 0 000-18M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
 quran:'M12 6C9 4 5 4 3 5v14c2-1 6-1 9 1 3-2 7-2 9-1V5c-2-1-6-1-9 1zM12 6v14',adhkar:'M12 3a9 9 0 109 9 7 7 0 01-9-9z',prayer:'M4 21v-8c0-3 4-4 8-9 4 5 8 6 8 9v8zM10 21v-4a2 2 0 014 0v4',habits:'M5 12l5 5 9-10',
 guide:'M12 21a9 9 0 100-18 9 9 0 000 18M9.5 9.5a2.5 2.5 0 114 2c-1 .7-1.5 1.2-1.5 2.5M12 17h.01',intro:'M12 21a9 9 0 100-18 9 9 0 000 18M12 11v5M12 8h.01',batch:'M9 11a4 4 0 100-8 4 4 0 000 8M2 21c0-4 3-6 7-6s7 2 7 6M17 4a4 4 0 010 7M18 15c3 .5 4 3 4 6',terms:'M3 5h18v4H3zM5 9v11h14V9M10 13h4',backup:'M12 3v12M7 10l5 5 5-5M4 19h16',cal:'M4 5h16v16H4zM4 10h16M12 13v5M9.5 15.5h5',look:'M12 15a3 3 0 100-6 3 3 0 000 6M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2'};
const S={uni:'النهارده',courses:'موادي',timer:'ذاكر',ai:'المساعد',notes:'النوت والبطاقات',quiz:'امتحن نفسك',night:'ليلة الامتحان',week:'جدول الأسبوع',plan:'خطة الامتحانات',gpa:'المعدل',stats:'متابعتي',tools:'أدوات المذاكرة',pages:'صفحاتي',quran:'المصحف',adhkar:'الأذكار',prayer:'الصلاة',habits:'عاداتي وختمتي',batch:'دفعتي',terms:'ترم جديد والأرشيف',backup:'نسخة احتياطية',cal:['مواعيدي في تقويم الموبايل',()=>E.ics()],look:'الإعدادات',guide:'الدليل',intro:'تعريف بالتطبيق'};
const G=[['المذاكرة',['notes','quiz','night','plan','week','gpa','stats','tools','pages']],['عبادتي',['quran','adhkar','prayer','habits']],['التطبيق',['guide','batch','terms','backup','cal','look','intro']]];
const link=(k,cls,main)=>{const x=S[k],f=Array.isArray(x)&&x[1],a=el('a',{href:f?'#more':'#'+k,className:cls,innerHTML:ico(I[k])});if(k==='timer'&&main)a.append(el('b',{id:'tabtime',textContent:'ذاكر'}));else a.append(el('span',{textContent:f?x[0]:x}));if(main)a.dataset.main=1;if(f){a.removeAttribute('href');a.setAttribute('href','#more');a.dataset.act=k;a.onclick=e=>{e.preventDefault();f()}}return a};
E.icons=I;E.names=S;const nav=document.querySelector('nav');$('tabtime').id='';
$('bname').textContent=APP.name;$('bline').textContent=APP.line;nav.replaceChildren(nav.querySelector('.brand'),...['uni','courses','timer','ai'].map(k=>link(k,'',true)),Object.assign(el('a',{id:'more-link',href:'#more',innerHTML:ico(I.more)},el('span',{textContent:'المزيد'}))),...G.flatMap(([t,l])=>[el('div',{className:'grp',textContent:t}),...l.map(k=>link(k,'side'))]));
nav.querySelector('#more-link').dataset.main=1;
screen('more','المزيد',()=>G.map(([t,l])=>el('div',{},el('h2',{textContent:t}),el('div',{className:'list'},l.map(k=>link(k,'line'))))));

/* ---------- جدول الأسبوع ---------- */
screen('week','جدول الأسبوع',s=>{const l=s.schedule.filter(x=>!course(s,x.courseId)?.old),now=new Date().getDay();if(!real(s).length)return el('div',{className:'empty'},el('b',{textContent:'ضيف مادة الأول.'}),E.courseAdder());
 const days=[...DAYS.slice(DAYS.findIndex(d=>dow(d)===now)),...DAYS.slice(0,DAYS.findIndex(d=>dow(d)===now))];
 return[l.length?null:el('div',{className:'empty'},el('b',{textContent:'لسه مفيش مواعيد'}),'ضيف مواعيد كل مادة من صفحتها، وهتلاقيهم هنا مترتبين.'),
  el('div',{className:'week'},days.map(d=>{const day=l.filter(x=>dow(x.day)===dow(d)).sort((a,b)=>mins(a.time)-mins(b.time));return day.length?el('div',{},el('h2',{textContent:d+(dow(d)===now?' (النهارده)':'')}),el('div',{className:'list'},day.map(x=>{const c=course(s,x.courseId);return el(c?'a':'div',{className:'line',...(c?{href:'#course/'+encodeURIComponent(c.id)}:{}),...col(c)},el('span',{className:'w',textContent:clock(x.time)}),el('span',{className:'pin'}),el('span',{className:'b'},el('b',{textContent:c?c.name:'مادة ممسوحة'}),x.room?el('small',{textContent:x.room}):null),c?null:btn('✕',()=>{setUndo('اتشال الميعاد.',()=>edit(s=>s.schedule.push(x),false));edit(s=>{s.schedule=s.schedule.filter(y=>y.id!==x.id)})},'x',{ariaLabel:'شيل الميعاد'}))}))):null})),
  el('div',{className:'lecture'},el('h3',{textContent:'ضيف ميعاد لمادة'}),el('div',{className:'tools'},real(s).map(c=>btn(c.name,()=>E.openForm(c.id))))),l.length?btn('ضيف المواعيد لتقويم الموبايل',E.ics):null]},'more');

/* ---------- المعدل ---------- */
const P={standard:['من ٤ (A, B+, B)',{'A / A+':4,'B+':3.5,B:3,'C+':2.5,C:2,'D+':1.5,D:1,F:0}],plusminus:['من ٤ بالموجب والسالب (A, A-, B+)',{'A+':4,A:4,'A-':3.7,'B+':3.3,B:3,'B-':2.7,'C+':2.3,C:2,'C-':1.7,'D+':1.3,D:1,F:0}],five:['من ٥',{'A+':5,A:4.75,'B+':4.5,B:4,'C+':3.5,C:3,'D+':2.5,D:2,F:1}]};
const graded=c=>!!(c.gradeSet||(c.grade&&c.grade!=='A / A+'));
const gpa=s=>{const g=s.gpaConfig||{},T=(P[g.scale]||P.standard)[1],max=Math.max(...Object.values(T)),clamp=(v,m)=>Math.min(m,Math.max(0,+v||0)),pt=l=>T[l]??T[{'A / A+':'A+','A+':'A / A+',A:'A / A+'}[l]]??({'A-':3.7,'B-':2.7,'C-':1.7}[l]||0)*max/4;
 let h=0,p=0,open=0;for(const c of real(s)){const n=clamp(c.credits,20);if(graded(c)){h+=n;p+=n*pt(c.grade)}else open+=n}const ph=clamp(g.prevCredits,400),pg=clamp(g.prevGpa,max),all=ph+h,cum=all?(pg*ph+p)/all:0,target=clamp(g.targetGpa??3.5,max);
 return{max,T,h,sem:h?p/h:null,all,cum,target,open,need:open?(target*(all+open)-pg*ph-p)/open:null}};
const f2=n=>ar((Math.round(n*100)/100).toFixed(2));
screen('gpa','المعدل',s=>{const l=real(s);if(!l.length)return el('div',{className:'empty'},el('b',{textContent:'ضيف موادك الأول.'}),E.courseAdder());
 const box=el('div',{className:'lecture'}),conf=f=>edit(s=>{s.gpaConfig={scale:'standard',prevGpa:0,prevCredits:0,targetGpa:3.5,...s.gpaConfig};f(s.gpaConfig)},false);
 const tell=()=>{const m=gpa(load());box.replaceChildren(el('div',{className:'facts'},el('div',{},el('b',{textContent:m.sem==null?'لسه':f2(m.sem)}),el('small',{textContent:'معدل الترم'})),el('div',{},el('b',{textContent:m.all?f2(m.cum):'لسه'}),el('small',{textContent:'التراكمي من '+ar(m.max)})),el('div',{},el('b',{textContent:ar(m.all)}),el('small',{textContent:'ساعات محسوبة'}))),
  el('p',{className:'note',textContent:m.need==null?(m.all?(m.cum>=m.target?'وصلت لهدفك '+f2(m.target)+'.':'هدفك '+f2(m.target)+'، والتراكمي أقل منه بـ '+f2(m.target-m.cum)+'.'):'اختار تقدير أي مادة وهحسبلك.'):m.need>m.max?'هدفك '+f2(m.target)+' محتاج أكتر من '+ar(m.max)+' في المواد الباقية. جرّب هدف أقل.':m.need<=0?'هدفك '+f2(m.target)+' مضمون بأي تقدير نجاح.':'عشان توصل لـ '+f2(m.target)+' محتاج متوسط '+f2(m.need)+' في المواد اللي لسه من غير تقدير.'}))};
 const m=gpa(s),num=(t,k,v,max,step)=>el('label',{className:'numf'},t,el('input',{type:'number',inputMode:'decimal',min:0,max,step,value:v||'',oninput(){const v=Math.min(max,Math.max(0,+this.value||0));conf(g=>g[k]=v);tell()}}));tell();
 return[box,el('div',{},el('h2',{textContent:'تقديرات الترم ده'}),el('div',{className:'list'},l.map(c=>el('div',{className:'line',...col(c)},el('span',{className:'pin'}),el('span',{className:'b'},el('b',{textContent:c.name}),el('small',{},'الساعات: ',el('input',{type:'number',className:'mini',min:0,max:20,inputMode:'numeric',value:c.credits??3,ariaLabel:'ساعات '+c.name,oninput(){const v=Math.min(20,Math.max(0,+this.value||0));edit(s=>course(s,c.id).credits=v,false);tell()}}),+c.credits===0?el('span',{className:'soon',textContent:' اكتب ساعاتها عشان تتحسب'}):null)),
   el('select',{className:'mini',ariaLabel:'تقدير '+c.name,onchange(){const v=this.value;edit(s=>{const x=course(s,c.id);x.gradeSet=!!v;x.grade=v||'A / A+'},false);tell()}},new Option('لسه','',false,!graded(c)),...Object.keys(m.T).map(k=>new Option(k,k,false,graded(c)&&(k===c.grade||(k==='A+'&&c.grade==='A / A+'))))))))),
  el('div',{className:'lecture'},el('h3',{textContent:'قبل الترم ده'}),el('div',{className:'two'},num('التراكمي','prevGpa',s.gpaConfig?.prevGpa,m.max,.01),num('عدد الساعات','prevCredits',s.gpaConfig?.prevCredits,400,1),num('هدفك','targetGpa',s.gpaConfig?.targetGpa??3.5,m.max,.1),
   el('label',{className:'numf'},'نظام الكلية',el('select',{onchange(){const v=this.value;conf(g=>g.scale=v);paint()}},Object.entries(P).map(([k,[t]])=>new Option(t,k,false,k===(s.gpaConfig?.scale||'standard')))))),el('p',{className:'note',textContent:'النقط دي الشائعة. لو كليتك بتحسب بطريقة تانية، راجع اللايحة.'}))]},'more');
Object.assign(E,{graded,gpa});

/* ---------- الألوان ---------- */
const swatch=k=>{const[,bg,,b,a]=SKIN.L[k];return el('span',{className:'swt',style:'background:'+bg},...[b,a,'#ffe04a'].map(c=>el('i',{style:'background:'+c})))};
const skins=()=>el('div',{className:'skins',role:'radiogroup',ariaLabel:'ألوان التطبيق'},[...Object.keys(SKIN.L),'auto'].map(k=>{const b=el('button',{type:'button',onclick(){SKIN.set(k)}},k==='auto'?el('span',{className:'swt half'}):swatch(k),el('span',{textContent:k==='auto'?'زي الجهاز':SKIN.L[k][0]}));b.setAttribute('role','radio');b.setAttribute('aria-checked',String(SKIN.pick===k));return b}));
const pop=el('div',{id:'skinP',hidden:true}),skinB=el('button',{type:'button',id:'skinB',ariaLabel:'غيّر الألوان',title:'الألوان',onclick(){pop.hidden=!pop.hidden;pop.hidden||drawPop();this.setAttribute('aria-expanded',String(!pop.hidden))}});
const drawPop=()=>{pop.replaceChildren(skins())};document.querySelector('header').append(skinB,pop);
document.addEventListener('click',e=>{if(!pop.hidden&&!e.target.closest('#skinP,#skinB'))pop.hidden=true});document.addEventListener('keydown',e=>{if(e.key==='Escape')pop.hidden=true});
const skinNow=()=>{skinB.replaceChildren(swatch(SKIN.now()));if(!pop.hidden)drawPop()};skinNow();addEventListener('skin',()=>{skinNow();if(!E.typing())paint()});

/* Ctrl أو ⌘ مع K: البحث من أي شاشة */
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.code==='KeyK'){e.preventDefault();E.focus('find');to('notes')}});

/* التاريخ الميلادي والهجري في الراس، وبيتحدثوا مع اليوم الجديد */
const dates=()=>{const h=$('hijri');if(!h)return;const d=new Date();let hj='';try{hj=new Intl.DateTimeFormat('ar-EG-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric'}).format(d)}catch(e){}h.textContent=[d.toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'}),hj].filter(Boolean).join('، ')};dates();addEventListener('newday',dates);

/* ---------- الإعدادات ---------- */
const get=k=>localStorage.getItem(k),put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const main=document.querySelector('main'),zoom=v=>{main.style.zoom=v;put('zoom',v)};if(get('zoom'))main.style.zoom=get('zoom');
const START={uni:'النهارده',courses:'موادي',timer:'ذاكر',notes:'النوت والبطاقات',adhkar:'الأذكار',quran:'المصحف'};
E.startAt=()=>{const v=get('start');return v==null?'uni':v===''?'timer':['mudawen','lectures'].includes(v)?'notes':START[v]?v:'uni'};
let ask=null,ai=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;if(hash()[0]==='look')paint()});addEventListener('aikey',()=>{if(hash()[0]!=='look')ai=null});
const sel=(o,v,f,label)=>{const s=el('select',{ariaLabel:label,onchange(){f(this.value)}},Object.entries(o).map(([k,t])=>new Option(t,k,false,k===v)));return s};
let space='';const measure=async()=>{const e=await navigator.storage?.estimate?.().catch(()=>null);if(e?.usage)space='التطبيق واخد '+size({size:e.usage})+' على الجهاز.'};measure();
const update=async t=>{if(!navigator.onLine)return toast('محتاج إنترنت عشان تحدّث.');t.disabled=true;t.textContent='بيدوّر على نسخة أحدث…';try{const r=await navigator.serviceWorker.getRegistration();await r.update();const w=r.installing||r.waiting;if(!w){toast('عندك آخر نسخة.');return paint()}const go=()=>w.state==='installed'?updateNow():w.state==='redundant'&&paint();w.addEventListener('statechange',go);go()}catch(e){toast('ما قدرتش أحدّث دلوقتي. جرّب بعد شوية.');paint()}};
const app=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone;
screen('look','الإعدادات',()=>{ai=ai||window.aiSetup();const block=(t,...c)=>el('div',{className:'lecture'},el('h3',{textContent:t}),...c);
 return[block('الألوان',skins(),el('details',{className:'fold',open:!!SKIN.color},el('summary',{textContent:'لون الزراير على ذوقك'}),el('div',{className:'tools'},el('input',{type:'color',value:SKIN.color||SKIN.L[SKIN.now()][3],ariaLabel:'لون الزراير',onchange(){SKIN.setColor(this.value)}}),SKIN.color?btn('رجّع لون الشكل',()=>SKIN.setColor('')):null))),
  block('المساعد',ai),
  block('حجم الكلام',sel({'0.9':'صغير','1':'عادي','1.15':'كبير','1.3':'أكبر'},get('zoom')||'1',zoom,'حجم الكلام')),
  block('مدينتك لمواقيت الصلاة',sel(Object.fromEntries([...$('city').options].map(o=>[o.value,o.text])),$('city').value,v=>{$('city').value=v;$('city').dispatchEvent(new Event('change'))},'المدينة')),
  block('التطبيق يفتح على',sel(START,E.startAt(),v=>put('start',v==='timer'?'':v),'أول شاشة')),
  block('التطبيق على جهازك',app()?null:ask?btn('ثبّت التطبيق',async()=>{ask.prompt();ask=null;paint()},'go'):el('p',{className:'note',textContent:/iphone|ipad/i.test(navigator.userAgent)?'عشان يبقى أيقونة على موبايلك: من سفاري دوس زرار المشاركة، وبعدها «إضافة إلى الشاشة الرئيسية».':'عشان يبقى أيقونة على جهازك: من قايمة المتصفح اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».'}),btn('حدّث لآخر نسخة',function(){update(this)}),space?el('p',{className:'note',textContent:space}):null),
  window.syncCard||null]},'more');

/* ملفات المكتبة القديمة: كل نوع بيفتح جوه التطبيق */
E.openLib=f=>{let b=null;try{b=E.libBlob(f)}catch(e){}if(!b)return toast('الملف ده فاضي أو تالف.');openFile({name:f.name,blob:b})};
})();
