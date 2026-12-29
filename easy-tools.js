/* الشكل الجديد (8): أدوات المذاكرة، عاداتي وعبادتي، وصفحاتي. كل واحدة شاشة عادية بدل النوافذ الفوق بعضها */
(()=>{
const{$,el,btn,ico,ar,today,isDate,many,flat,load,edit,real,lecs,label,filesOf,setUndo,to,hash,screen,paint,openPage}=E;
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){toast('ما اتحفظش، المساحة اتملت.');return false}};
const card=(t,...c)=>el('div',{className:'lecture'},t?el('h3',{textContent:t}):null,...c),p=(t,cls='note')=>el('p',{textContent:t,className:cls});
const needKey=()=>{if(!localStorage.getItem('aiKey'))throw Error('فعّل المساعد الأول بمفتاح مجاني من «المساعد»، وارجع جرّب.')};
const OKF=/\.(pdf|docx|pptx|txt|md|png|jpe?g|webp)$/i,readable=x=>filesOf(x).filter(f=>OKF.test(f.name)&&(f.blob?.size||0)<14e6);

/* ---------- أدوات المذاكرة ---------- */
let rest=0,lock=null,breath=0;
const T={
exam:['امتحان سريع','٥ أسئلة من نوت المحاضرة وملفاتها',s=>{const l=s.pages.filter(x=>MD.text(x).trim()||readable(x).length),sel=el('select',{ariaLabel:'المحاضرة'},l.map(x=>new Option(label(x),x.id))),out=el('div',{className:'e'});
 if(!l.length)return card('',p('اكتب نوت في أي محاضرة أو ارفع ملفها، وبعدها امتحن نفسك فيها.'),btn('افتح موادي',()=>to('courses'),'go'));
 return[card('',sel,btn('اعمل امتحان',async()=>{const x=load().pages.find(x=>x.id===sel.value);if(!x)return;out.replaceChildren(p('بيحضّر الأسئلة…'));
  try{needKey();const body=MD.text(x).trim(),parts=[{text:'اعمل 5 أسئلة اختيار من متعدد من النص ده. رد JSON فقط: [{"q":"","o":["","","",""],"a":0}] و a هو رقم الاختيار الصح من 0.\n'+body.slice(0,200000)}];for(const f of readable(x))parts.push(await aiPart([f.blob,f.name]));
   const got=await aiJSON(parts),Q=(Array.isArray(got)?got:got?.questions||[]).map(x=>({...x,o:(x?.o||[]).map(String)})).map(x=>({...x,a:/^\d+$/.test(x.a)?+x.a:/^[a-d]$/i.test(x.a)?'abcd'.indexOf(String(x.a).toLowerCase()):x.o.indexOf(String(x.a))})).filter(x=>x.q&&x.o.length>1&&x.o[x.a]!=null);if(!Q.length)throw Error('الرد ما طلعش أسئلة. جرّب تاني.');
   let score=0,n=0;const res=el('b',{role:'status'});out.replaceChildren(...Q.map((x,k)=>{let done;const d=card(ar(k+1)+'. '+x.q,...x.o.map((o,i)=>btn(o,function(){if(done)return;done=1;n++;const all=d.querySelectorAll('button');all[x.a].classList.add('right');if(i===x.a)score++;else this.classList.add('wrong');res.textContent=(n<Q.length?'لحد دلوقتي ':'النتيجة ')+ar(score)+' من '+ar(n)},'opt')));return d}),res)}catch(e){out.replaceChildren(p(aiWhy(e),'soon'))}},'go')),out]}],
explain:['اشرح وأنا أقيّمك','اشرح الموضوع بكلامك، والمساعد يقولك الصح والناقص',()=>{const top=el('input',{placeholder:'الموضوع',ariaLabel:'الموضوع'}),a=el('textarea',{rows:6,className:'boxy',placeholder:'اشرحه كأنك بتعلّم حد',ariaLabel:'شرحك'}),out=el('div',{className:'ai'});
 return[card('',top,a,btn('قيّم شرحي',async()=>{if(!a.value.trim())return a.focus();out.textContent='بيقرا شرحك…';try{needKey();out.textContent=await aiText(`قيّم شرح طالب لموضوع "${top.value}" من 10، وقول الصح والناقص والغلط باختصار بالعربي:\n${a.value}`)}catch(e){out.textContent=aiWhy(e)}},'go')),out]}],
topics:['وزّع مواضيع على الأيام','لو بتذاكر حاجة مش متقسمة محاضرات',()=>{const a=el('textarea',{rows:6,className:'boxy',placeholder:'كل موضوع في سطر',ariaLabel:'المواضيع'}),d=el('input',{type:'date',ariaLabel:'ميعاد الامتحان'}),out=p('');
 return card('',a,el('label',{className:'numf'},'ميعاد الامتحان',d),btn('وزّعهم',()=>{const L=a.value.split('\n').filter(x=>x.trim()),days=isDate(d.value)?E.daysTo(d.value):0;if(!L.length||days<1){out.className='soon';return out.textContent='اكتب المواضيع واختار تاريخ جاي.'}
  const use=Math.min(days,L.length),plan=Array.from({length:use},(_,i)=>'## '+new Date(Date.now()+i*864e5).toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'})+'\n'+L.filter((_,j)=>j%use===i).map(x=>'[ ] '+x.trim()).join('\n'));const id=MD.add('خطة مذاكرة',plan.join('\n'));if(id)openPage(id)},'go'),out)}],
sessions:['كام جلسة قبل الصلاة','هتلحق تذاكر قد إيه قبل الأذان',()=>{const c=place();if(!c||!window.adhan)return card('',p('اختار مدينتك الأول عشان أعرف ميعاد الصلاة.'),btn('افتح الصلاة',()=>to('prayer'),'go'));const now=new Date();let P=timesOn(c,now),k=Object.keys(names).find(k=>P[k]>now);if(!k){P=timesOn(c,new Date(+now+864e5));k='fajr'}const m=Math.floor((P[k]-now)/6e4),n=Math.floor(m/30);
 return card('',el('div',{className:'t',textContent:n?'تلحق '+many(n,'جلسة واحدة','جلستين','جلسات','جلسة')+' قبل '+names[k]:'الباقي على '+names[k]+' أقل من جلسة'}),p('فاضل '+many(m,'دقيقة','دقيقتين','دقايق','دقيقة')+'. الجلسة ٢٥ دقيقة وبعدها ٥ راحة.'),btn('ابدأ جلسة',()=>to('timer'),'go'))}],
percent:['حاسبة النسبة','درجتك من كام تساوي كام في المية',()=>{const g=el('input',{type:'number',inputMode:'decimal',ariaLabel:'درجتك'}),m=el('input',{type:'number',inputMode:'decimal',ariaLabel:'الدرجة النهائية'}),res=el('div',{className:'t',role:'status'}),calc=()=>res.textContent=+m.value>0&&g.value!==''?ar((g.value/m.value*100).toFixed(1))+'٪':'';g.oninput=m.oninput=calc;
 return card('',el('div',{className:'two'},el('label',{className:'numf'},'درجتك',g),el('label',{className:'numf'},'من',m)),res)}],
ref:['مرجع كتاب للبحث','بيتكتب بطريقة APA جاهز للنسخ',()=>{const r={},out=el('p',{dir:'auto',className:'cite'}),say=()=>out.textContent=r.t?`${r.a||''} (${r.y||'n.d.'}). ${r.t}. ${r.p||''}`.trim()+(r.p?'.':''):'',f=(t,k)=>el('label',{className:'numf'},t,el('input',{dir:'auto',oninput(){r[k]=this.value.trim();say()}}));
 return card('',f('المؤلف','a'),el('div',{className:'two'},f('السنة','y'),f('الناشر','p')),f('عنوان الكتاب','t'),out,btn('انسخ',()=>out.textContent?navigator.clipboard.writeText(out.textContent).then(()=>toast('اتنسخ'),()=>toast('المتصفح منع النسخ.')):toast('اكتب عنوان الكتاب الأول.'),'go'))}],
find:['بحث في كل حاجة','النوت والمحاضرات والأدعية والأحاديث',s=>{const out=el('div',{className:'e'}),i=el('input',{type:'search',placeholder:'اكتب كلمة',ariaLabel:'بحث',className:'find'}),L=fetch('lib.json').then(r=>r.json()).then(D=>Object.values(D).flat()).catch(()=>[]);
 i.oninput=async()=>{const q=flat(i.value),D=await L;if(flat(i.value)!==q)return;const pg=q.length<2?[]:s.pages.filter(x=>flat(x.title+' '+MD.text(x)).includes(q)).slice(0,30),du=q.length<2?[]:D.filter(x=>flat(x[0]).includes(q)).slice(0,10);
  out.replaceChildren(...[pg.length?el('div',{className:'list'},pg.map(x=>el('a',{className:'line',href:'#course/'+encodeURIComponent(real(s).some(c=>c.id===x.courseId)?x.courseId:'loose')+'/'+encodeURIComponent(x.id)},el('span',{className:'b',textContent:label(x),dir:'auto'})))):null,...du.map(x=>el('article',{className:'lecture'},el('p',{textContent:x[0]}),el('small',{textContent:x[1]}))),q.length>1&&!pg.length&&!du.length?el('div',{className:'empty',textContent:'مفيش نتايج. جرّب كلمة تانية.'}):null].filter(Boolean))};return[i,out]}],
card:['كارت آية أو حديث','صورة جاهزة تبعتها',()=>{const cv=el('canvas',{width:1080,height:1080,className:'card-img'}),box=card('',cv);let all=[],n=Math.floor(Date.now()/864e5);
 const draw=()=>{const[s,src]=all[n%all.length],x=cv.getContext('2d');x.fillStyle='#002451';x.fillRect(0,0,1080,1080);x.fillStyle='#fff';x.textAlign='center';x.direction='rtl';let size=58,L;
  do{size-=2;x.font=size+'px "Amiri Quran",serif';L=[''];s.split(/\s+/).forEach(w=>{const l=(L.at(-1)+' '+w).trim();x.measureText(l).width>940?L.push(w):L[L.length-1]=l})}while(L.length*size*1.9>860&&size>22);
  L.forEach((l,i)=>x.fillText(l,540,540-(L.length-1)*size*.95+i*size*1.9));x.font='30px sans-serif';x.fillStyle='#bbdaff';x.fillText(src,540,1030)};
 fetch('lib.json').then(r=>r.json()).then(D=>{all=Object.values(D).flat().filter(x=>x[0].length<500);draw();box.append(el('div',{className:'acts'},btn('ابعتها',()=>cv.toBlob(b=>{const f=new File([b],'card.png',{type:'image/png'});navigator.canShare?.({files:[f]})?navigator.share({files:[f]}).catch(()=>{}):el('a',{href:URL.createObjectURL(b),download:'card.png'}).click()}),'go'),btn('غيّرها',()=>{n++;draw()})))}).catch(()=>box.replaceChildren(p('الأدعية ما اتحملتش. جرّب تاني.')));return box}],
breathe:['تنفّس قبل الامتحان','دقيقة واحدة تهدّيك',()=>{const t=el('div',{className:'breath',textContent:'اقعد مرتاح',role:'status'});clearInterval(breath);return card('',t,btn('ابدأ دقيقة',()=>{clearInterval(breath);let s=0;const go=()=>{if(!t.isConnected||s>=60){clearInterval(breath);t.textContent='خلصت';return}const c=s++%12;t.textContent=c<4?'شهيق':c<6?'استنى':'زفير'};go();breath=setInterval(go,1000)},'go'))}],
park:['اركن فكرة شغلاك','اكتبها هنا وارجع لمذاكرتك',()=>{const a=el('textarea',{rows:3,className:'boxy',placeholder:'اكتبها وانساها دلوقتي',ariaLabel:'الفكرة'});return card('',a,btn('اركنها',()=>{if(!a.value.trim())return a.focus();if(MD.append(null,'أفكار مركونة','[ ] '+a.value.trim().replace(/\n/g,' '))){a.value='';toast('اتركنت في نوت «أفكار مركونة»')}},'go'))}]
};
const IC={exam:'M9 11l2 2 4-4M5 3h14v18H5z',explain:'M4 5h16v11H9l-5 4z',topics:'M4 6h3M4 12h3M4 18h3M11 6h9M11 12h9M11 18h6',sessions:'M12 8v5l3 2M12 21a8 8 0 100-16 8 8 0 000 16',percent:'M19 5L5 19M7.5 9a1.5 1.5 0 100-3 1.5 1.5 0 000 3M16.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3',ref:'M4 5a2 2 0 012-2h14v16H6a2 2 0 00-2 2zM8 7h8M8 11h5',find:'M11 18a7 7 0 100-14 7 7 0 000 14M16 16l5 5',card:'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4',breathe:'M3 9h10a3 3 0 10-3-3M3 14h14a3 3 0 11-3 3',park:'M6 3h12v18l-6-4-6 4z'};
screen('tools','أدوات المذاكرة',(s,k)=>{if(T[k])return[el('div',{className:'crumbs'},el('a',{className:'crumb',href:'#tools',textContent:'‹ كل الأدوات'})),el('h2',{textContent:T[k][0]}),T[k][2](s)].flat();
 return[el('div',{className:'list'},Object.entries(T).map(([k,[t,sub]])=>el('a',{className:'line',href:'#tools/'+k,innerHTML:ico(IC[k])},el('span',{className:'b'},el('b',{textContent:t}),el('small',{textContent:sub}))))),
  card('وإنت بتذاكر',el('div',{className:'tools'},btn(rest?'وقّف تذكير راحة العين':'فكّرني أريّح عيني كل ٢٠ دقيقة',()=>{if(rest){clearInterval(rest);rest=0}else rest=setInterval(()=>ring('ريّح عينك: بص بعيد ٢٠ ثانية'),12e5);paint()},'',{ariaPressed:String(!!rest)}),
   btn(lock&&!lock.released?'رجّع الشاشة تنام عادي':'خلي الشاشة منوّرة',async()=>{try{if(lock&&!lock.released)await lock.release();else lock=await navigator.wakeLock.request('screen')}catch(e){return toast('المتصفح ده مش بيسمح بيها.')}paint()},'',{ariaPressed:String(!!lock&&!lock.released)})),p('الاتنين بيشتغلوا طول ما التطبيق مفتوح.'))]},'more',k=>!!T[k]&&!['find','sessions'].includes(k));

/* ---------- عاداتي وعبادتي: نفس مفاتيح التخزين القديمة ---------- */
const dayN=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
const check=(t,on,f,...more)=>el('div',{className:'line'+(on?' done':'')},el('label',{className:'b ck'},el('input',{type:'checkbox',className:'tick',checked:on,onchange(){f(this.checked)}}),el('b',{textContent:t,dir:'auto'})),...more);
screen('habits','عاداتي وختمتي',()=>{const h={n:[],d:{},...get('habits',{})},key=new Date().toDateString(),done=h.d[key]||[],kh=get('khatma',[]),H=get('salah',{}),d=dayN(),mine=H[d]||{};
 /* اليوم اللي لسه ما خلصش مش بيقطع السلسلة */
 const full=i=>Object.keys(names).every(k=>H[i]?.[k]);let s=0;for(let i=full(d)?d:d-1;full(i);i--)s++;
 const add=el('input',{placeholder:'مثلًا: أشرب مية',ariaLabel:'عادة جديدة',data:{f:'newhabit'},onkeydown(e){if(e.key==='Enter')save()}}),save=()=>{const v=add.value.trim();if(!v)return add.focus();h.n.push(v);if(put('habits',h)){E.focus('newhabit');paint()}};
 const drop=i=>{const old=localStorage.getItem('habits');setUndo('اتمسحت «'+h.n[i]+'».',()=>localStorage.setItem('habits',old));h.n.splice(i,1);for(const k in h.d)h.d[k]=h.d[k].filter(x=>x!==i).map(x=>x>i?x-1:x);put('habits',h);paint()};
 let count=+get('tasbih',0)||0;const tas=btn(ar(count),()=>{put('tasbih',++count);tas.textContent=ar(count);navigator.vibrate?.(count%33?20:200)},'bead',{ariaLabel:'سبّح'});
 const c=place(),qibla=c&&(()=>{const R=Math.PI/180,a=c[1]*R,x=(39.8262-c[2])*R;return Math.round((Math.atan2(Math.sin(x),Math.cos(a)*Math.tan(21.4225*R)-Math.sin(a)*Math.cos(x))/R+360)%360)})(),nk=kh.filter(Boolean).length;
 return[el('div',{},el('h2',{textContent:'صلواتي النهارده'}),el('div',{className:'list'},Object.entries(names).map(([k,v])=>check(v,!!mine[k],on=>{H[d]={...mine,[k]:on};put('salah',H);paint()}))),p(s?'صليت الخمسة '+many(s,'يوم واحد','يومين','أيام','يوم')+' ورا بعض.':'لما تعلّم الخمسة في يوم، هيتحسبلك هنا كام يوم ورا بعض.')),
  el('div',{},el('h2',{textContent:'عاداتي النهارده'}),h.n.length?el('div',{className:'list'},h.n.map((t,i)=>check(t,done.includes(i),on=>{h.d[key]=on?[...new Set([...done,i])]:done.filter(x=>x!==i);put('habits',h);paint()},btn('✕',()=>drop(i),'x',{ariaLabel:'امسح '+t})))):null,el('div',{className:'addrow'},add,btn('ضيف',save,'go'))),
  card('ختمتي: '+ar(nk)+' من ٣٠ جزء',el('div',{className:'juz'},Array.from({length:30},(_,i)=>btn(ar(i+1),()=>{kh[i]=!kh[i];put('khatma',Array.from({length:30},(_,j)=>!!kh[j]));paint()},'',{ariaPressed:String(!!kh[i]),ariaLabel:'الجزء '+ar(i+1)}))),nk===30?btn('ابدأ ختمة جديدة',()=>{const old=localStorage.getItem('khatma');setUndo('بدأت ختمة جديدة.',()=>localStorage.setItem('khatma',old));put('khatma',[]);paint()},'go'):null),
  card('السبحة',tas,btn('صفّرها',()=>{put('tasbih',0);paint()},'quiet')),
  card('القبلة',p(c?'من '+c[0]+': '+ar(qibla)+' درجة من الشمال، مع اتجاه عقارب الساعة.':'اختار مدينتك عشان أحسبلك اتجاهها.'),c?null:btn('اختار المدينة',()=>to('prayer')))]},'more');
addEventListener('newday',()=>{if(hash()[0]==='habits')paint()});

/* ---------- صفحاتي: صفحات تانية بتتفتح جوه التطبيق ---------- */
let L=get('sites',[]);if(!Array.isArray(L))L=[];let cur='';
const fix=t=>{try{const u=new URL(/^https?:/.test(t)?t:'https://'+t);
 if(u.hostname==='github.com'){const[,user,repo,kind,,...path]=u.pathname.split('/');if(!repo)return;return`https://${user}.github.io/${repo}/${kind==='blob'?path.join('/'):''}${u.hash}`}
 return u.protocol==='https:'&&u.hostname.includes('.')?u.href:undefined}catch(e){}};
const siteName=u=>{const x=new URL(u);return decodeURIComponent(x.pathname.split('/').filter(Boolean)[0]||x.hostname)};
/* الإطار بيفضل مكانه عشان الصفحة المفتوحة ما تعيدش التحميل مع كل رسمة */
let frame=el('iframe',{title:'الصفحة المفتوحة',allow:'fullscreen; clipboard-write'});frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-downloads');
const site=el('dialog',{id:'sitedlg'},el('div',{className:'fbar'},btn('إغلاق',()=>site.close()),el('b',{id:'sname2',dir:'auto'}),el('a',{target:'_blank',rel:'noopener',textContent:'افتح بره',className:'quietlink'})),frame);document.body.append(site);
/* إطار جديد لكل صفحة: من غير كده زرار الرجوع بتاع الموبايل بيرجع جوه الإطار */
const load_=u=>{cur=u;const f=frame.cloneNode();u?f.src=u:f.removeAttribute('src');frame.replaceWith(f);frame=f};
const openSite=u=>{if(cur!==u)load_(u);$('sname2').textContent=siteName(u);site.querySelector('a').href=u;site.showModal()};
screen('pages','صفحاتي',()=>{const i=el('input',{type:'url',dir:'ltr',placeholder:'https://',ariaLabel:'لينك الصفحة',onkeydown(e){if(e.key==='Enter')add()}}),add=()=>{const u=fix(i.value.trim());if(!u)return toast('اللينك مش صحيح.');if(!L.includes(u))L.push(u);put('sites',L);paint();openSite(u)};
 return[L.length?el('div',{className:'list'},L.map(u=>el('div',{className:'line'},el('button',{type:'button',className:'b plainb',onclick(){openSite(u)}},el('b',{textContent:siteName(u),dir:'auto'}),el('small',{textContent:new URL(u).hostname,dir:'ltr'})),btn('✕',()=>{const old=[...L];setUndo('اتشالت «'+siteName(u)+'».',()=>{L=old;put('sites',L)});L=L.filter(x=>x!==u);put('sites',L);if(cur===u)load_('');paint()},'x',{ariaLabel:'شيل '+siteName(u)})))):null,
  card('ضيف صفحة',p('أي صفحة مذاكرة على النت تتفتح من هنا، زي موقع ملخصات أو صفحة على GitHub.'),el('div',{className:'addrow'},i,btn('ضيفها',add,'go')))]},'more');

/* مشاركة من أي تطبيق للنوت */
const u=new URLSearchParams(location.search),shared=['title','text','url'].map(k=>u.get(k)).filter(Boolean);
if(shared.length){const id=MD.add(u.get('title')||'مشاركة',shared.join('\n'));if(id){history.replaceState(history.state,'','./');MD.open('page',id)}}
})();
