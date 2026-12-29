/* الشكل الجديد (4): المساعد. الملف بيبان جوه الرسالة، والسؤال مربوط بمحاضرته، والمحادثة بملفاتها بتفضل محفوظة */
(()=>{
const{$,el,btn,ico,uid,ar,many,load,edit,real,lecs,notes,loose,name,label,filesOf,files,ext,putFile,dropFile,size,fcard,openFile,to,hash,screen,paint,grow,wide}=E;
const BIG=14e6,OK=/\.(pdf|docx|pptx|txt|md|csv|json|html?|js|py|c|cpp|java|sql|png|jpe?g|webp|heic)$/i;
let ctx='',H=[],att=[],busy=0,runs=0,running={k:'',H:null},stopper=null,old=null,more=false,snap=null;
const aid=p=>p?.aid||(p?'n:'+p.id:''),key=p=>'aiChat:'+aid(p),page=()=>load()?.pages.find(p=>p.id===ctx);
const readChat=p=>{try{const h=JSON.parse(localStorage.getItem(key(p)));return Array.isArray(h)?h:[]}catch(e){return[]}};
const pack=h=>JSON.stringify(h.slice(-60).filter(m=>m.t||m.f?.length).map(({r,t,f,e,l,g})=>({r,t,...(f?.length&&{f}),...(e&&{e}),...(l&&{l}),...(g&&{g})})));
const keep=(k,h)=>{try{h.length?localStorage.setItem(k,pack(h)):localStorage.removeItem(k)}catch(e){toast('المحادثة ما اتحفظتش، المساحة اتملت.')}};
const store=()=>keep(key(page()),H),here_=()=>!!busy&&running.k===key(page());

/* ---------- الشاشة ---------- */
const pick=el('select',{ariaLabel:'السؤال عن إيه',onchange(){to('ai',this.value||'all')}}),log=el('div',{className:'log',role:'log',ariaLive:'polite'}),quick=el('div',{className:'quick'}),shelf=el('div',{className:'shelf'});
const q=el('textarea',{rows:1,placeholder:'اسأل أي حاجة',ariaLabel:'سؤالك',enterKeyHint:'send',oninput(){grow(this)},onkeydown(e){if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&wide()){e.preventDefault();send()}},onpaste(e){if(e.clipboardData?.files.length){e.preventDefault();add([...e.clipboardData.files])}}});
const inp=el('input',{type:'file',multiple:true,hidden:true,accept:'.pdf,.docx,.pptx,.txt,.md,.csv,image/*',onchange(){add([...this.files]);this.value=''}});
const go=btn('ابعت',()=>here_()?stop():send(),'go'),fresh=btn('محادثة جديدة',()=>{old={k:key(page()),H};H=[];store();draw()},'fresh');
const ask=el('div',{className:'ask',ondragover(e){e.preventDefault()},ondrop(e){e.preventDefault();add([...e.dataTransfer.files])}},el('label',{className:'ctx'},el('span',{textContent:'السؤال عن'}),pick),fresh,log,
 el('div',{className:'dock2'},quick,shelf,el('div',{className:'bar2'},btn('',()=>inp.click(),'ic',{ariaLabel:'ضيف ملف',innerHTML:ico('M21 12l-8.5 8.5a5 5 0 01-7-7L14 5a3.5 3.5 0 015 5l-8.5 8.5a2 2 0 01-3-3L15 8')}),q,go)),inp);
const add=list=>{for(const x of list){const n=OK.test(x.name)?x.name:/^image\//.test(x.type)?x.name+'.jpg':x.name,why=!OK.test(n)?(/\.(doc|ppt)$/i.test(n)?'نوع قديم: احفظه PDF وضيفه تاني':'النوع ده المساعد مش بيقراه'):x.size>BIG?'أكبر من ١٤ ميجا: قسّمه أو ابعت الصفحات المهمة':'';att.push({id:uid('f'),name:n,blob:x,why})}draw()};
const lecFiles=()=>filesOf(page()).filter(f=>OK.test(f.name));

/* تنسيق الرد: من غير HTML من بره */
const line=(l,to)=>{l.split(/(\*\*.+?\*\*|`[^`\n]+`)/).forEach(x=>x&&to.append(/^\*\*/.test(x)?el('b',{textContent:x.slice(2,-2)}):/^`/.test(x)?el('code',{textContent:x.slice(1,-1)}):x));return to};
const md=t=>{const d=el('div',{dir:'auto'}),L=t.split('\n');let box=null;for(let i=0;i<L.length;i++){const l=L[i],b=l.match(/^\s*([-*•]|\d+[.)])\s+(.*)$/);
  if(b){const k=/\d/.test(b[1])?'ol':'ul';if(box?.tagName.toLowerCase()!==k){box=el(k);if(k==='ol')box.start=parseInt(b[1]);d.append(box)}box.append(line(b[2],el('li')));continue}
  if(/^\s*\|.*\|\s*$/.test(l)){const rows=[];for(;i<L.length&&/^\s*\|.*\|\s*$/.test(L[i]);i++)rows.push(L[i].trim().slice(1,-1).split('|').map(x=>x.trim()));i--;const body=rows.filter(r=>!r.every(x=>/^:?-+:?$/.test(x)));d.append(el('div',{className:'tw'},el('table',{},body.map((r,j)=>el('tr',{},r.map(x=>line(x,el(j?'td':'th'))))))));box=null;continue}
  if(!l.trim()){if(!/^\s*([-*•]|\d+[.)])\s/.test(L[i+1]||''))box=null;continue}box=null;
  if(/^\s*(---+|\*\*\*+)\s*$/.test(l)){d.append(el('hr'));continue}d.append(line(l.replace(/^\s*#+ /,'').replace(/^\s*> /,''),el(/^\s*#+ /.test(l)?'h4':/^\s*> /.test(l)?'blockquote':'p')))}return d};

const Q1=[['لخّصها','لخّص في نقط واضحة'],['اسألني فيها','اسألني سؤال واحد في المرة، واستنى إجابتي وصححها قبل اللي بعده.'],['بطاقات مراجعة','حوّل أهم المعلومات لبطاقات، كل بطاقة في سطر بالشكل: سؤال :: إجابة'],['اشرحها ببساطة','اشرح ببساطة وبمثال']];
const Q2=[['أسئلة بإجاباتها','اعمل 5 أسئلة مع الإجابات'],['أهم الأسئلة','إيه أهم الأسئلة المتوقعة في الامتحان من المحتوى ده؟'],['خطة مذاكرة','اعمل خطة مذاكرة على جلسات ٢٥ دقيقة للمحتوى ده.'],['دليل مذاكرة','اعمل دليل مذاكرة: أهم المفاهيم والتعريفات وأسئلة متوقعة'],['خريطة ذهنية','اعمل خريطة ذهنية نصية متفرعة'],['بودكاست','اكتب حوار بودكاست قصير بالعامية المصرية بين اتنين بيشرحوا المحتوى']];
const save=(p,m,i,b)=>{if(p?MD.append(p.id,'',m.t):MD.add((H[i-1]?.l||H[i-1]?.t||'من المساعد').slice(0,60),m.t)){b.textContent='اتحفظ ✓';b.disabled=true}};
const draw=()=>{const s=load();if(!s)return;const p=page(),opt=(l,t)=>l.length?el('optgroup',{label:t},l.map(p=>new Option(t+'، '+label(p),p.id))):null;
 pick.replaceChildren(new Option('أي حاجة',''),...[...real(s).map(c=>opt([...lecs(s,c),...notes(s,c)],c.name)),opt(loose(s),'من غير مادة')].filter(Boolean));pick.value=p?ctx:'';
 const on=here_();fresh.hidden=!H.length||on;if(H.length||old?.k!==key(p))old=null;
 const last=H.at(-1);
 log.replaceChildren(...[old?el('div',{className:'err calm'},el('span',{textContent:'المحادثة القديمة اتشالت.'}),btn('رجّعها',()=>{H=old.H;old=null;store();draw()})):null,
  ...(H.length?H.map((m,i)=>m.r==='user'?el('div',{className:'me'},(m.f||[]).map(f=>{const x=files().find(x=>x.id===f.id);return fcard(f,f.size+(m.s==='wait'?'، بيتبعت…':m.e?'، ما اتبعتش':'، اتبعت ✓'),m.s==='wait'?'':m.e?'bad':'ok',x?btn('افتح',()=>openFile(x),'x2'):null)}),m.g?el('small',{textContent:m.g}):null,el('div',{textContent:m.l||m.t,dir:'auto'})):
   el('div',{className:'ai'},m.s==='wait'&&!m.t?el('p',{className:'note',textContent:'المساعد بيقرا ويكتب…'}):md(m.t),m.cut?el('p',{className:'soon',textContent:'الرد اتقطع قبل ما يكمل.'}):null,m.read?el('small',{className:'note',textContent:m.read}):null,m.s==='wait'?null:el('div',{className:'acts'},btn(p?'احفظ في '+(p.kind==='lec'?'محاضرة '+ar(p.n):name(p).slice(0,24)):'احفظ في النوت',function(){save(p,m,i,this)}),btn('انسخ',function(){navigator.clipboard?.writeText(m.t);this.textContent='اتنسخ ✓'}),window.speechSynthesis?btn('اسمع',()=>{const s=speechSynthesis;if(s.speaking)return s.cancel();s.speak(Object.assign(new SpeechSynthesisUtterance(m.t.replace(/[*#`|]/g,' ')),{lang:'ar-EG'}))}):null))):
  [el('div',{className:'empty'},el('b',{textContent:p?'هيقرا نوت '+(p.kind==='lec'?'المحاضرة':'الصفحة')+(lecFiles().length?' و'+many(lecFiles().length,'ملفها','ملفينها','ملفاتها','ملفاتها'):'')+' قبل ما يرد':'اسأل، أو ضيف ملف وقول عايز منه إيه'}),p?'':'ولو السؤال على محاضرة معينة، اختارها من فوق.')]),
  last?.e?el('div',{className:'err'},el('span',{textContent:last.e}),btn('ابعت تاني',retry,'go')):null].filter(Boolean));
 quick.hidden=on;const ready=p||att.length||H.length||snap;quick.replaceChildren(...[...Q1,...(more?Q2:[])].map(([t,x])=>btn(t,()=>{if(!ready)return toast('اختار محاضرة أو ضيف ملف الأول');const v=q.value.trim();send(v?x+' الموضوع: '+v:x,v?t+': '+v:t)})),...(more?[]:[btn('أفكار أكتر',()=>{more=true;draw()})]));
 shelf.replaceChildren(...[snap?fcard({name:snap[0]+'.txt'},'هيقراه مع سؤالك','',btn('✕',()=>{snap=null;draw()},'x',{ariaLabel:'شيله'})):null,...att.map(f=>fcard({name:f.name},f.why||size(f.blob)+'، جاهز يتبعت',f.why?'bad':'',btn('✕',()=>{att=att.filter(x=>x!==f);draw()},'x',{ariaLabel:'شيل '+f.name})))].filter(Boolean));
 go.textContent=on?'وقّف':'ابعت'};
const down=()=>{const b=log.lastElementChild;b?.scrollIntoView?.({block:'end'})};

/* ---------- الإرسال ---------- */
const stop=()=>{busy=0;stopper?.abort();const a=H.at(-1),u=H.findLast(m=>m.r==='user');if(u)delete u.s;if(a?.s==='wait'){delete a.s;if(a.t)a.cut=true;else{H.pop();if(u)u.e='وقّفت الرد.'}}else if(a&&a.r==='model')a.cut=true;store();draw()};
const retry=()=>{const u=H.at(-1);if(busy)return toast('المساعد لسه بيرد على سؤال تاني.');if(!u||u.r!=='user')return;delete u.e;run(u)};
const send=async(text,l)=>{if(busy)return here_()?0:toast('المساعد بيرد على سؤال في محادثة تانية، استنى ثانية.');const good=att.filter(f=>!f.why),t=typeof text==='string'?text:q.value.trim();if(!t&&!good.length)return;
 const at='chat:'+aid(page()),kept=[];att=att.filter(f=>f.why);q.value='';grow(q);for(const f of good){const x=await putFile(at,f);kept.push({id:x?.id||f.id,name:f.name,size:size(f.blob),blob:f.blob})}
 const u={r:'user',t:t||'لخّص الملف ده',...(l&&{l}),f:kept.map(({blob,...f})=>f),raw:kept};if(snap){u.g='مع السؤال: '+snap[0];u.snap=snap;snap=null}H.push(u);store();run(u)};
const run=async u=>{const me=++runs;busy=me;stopper=new AbortController;const p=page(),home=key(p),mine=H;running={k:home,H:mine};const a={r:'model',t:'',s:'wait'};u.s='wait';mine.push(a);draw();down();
 const live=()=>busy===me,here=()=>H===mine;let slow;
 try{if(!navigator.onLine)throw new TypeError('Failed to fetch');
  const msgs=mine.filter(m=>m!==a&&(!m.e||m===u)).slice(-24),contents=msgs.map(m=>({role:m.r,parts:[{text:m.t}]}));while(contents[0]?.role!=='user')contents.shift();
  const parts=contents.at(-1).parts,did=[],missed=[];
  if(p){const c=load().courses.find(c=>c.id===p.courseId),body=MD.text(p).trim();parts.push({text:`المادة: ${c&&!c.general?c.name:''}\nعنوان: ${label(p)}\nالنوت:\n${body.slice(0,200000)}`});if(body)did.push('النوت');if(body.length>200000)missed.push('آخر جزء من النوت (طويلة جدًا)')}
  if(u.snap)parts.push(u.snap[1]);
  const ids=[...new Set(mine.flatMap(m=>(m.f||[]).map(f=>f.id)))],raw=u.raw||[],sent=ids.map(i=>raw.find(f=>f.id===i)||files().find(f=>f.id===i)).filter(Boolean),all=[...sent.reverse(),...lecFiles()].filter((f,i,l)=>l.findIndex(x=>x.id===f.id)===i);let sum=0,n=0;
  for(const f of all){const own=ids.includes(f.id);if((sum+(f.blob?.size||0))>BIG){missed.push(f.name);continue}
   try{parts.push(await window.aiPart([f.blob,f.name]));sum+=f.blob?.size||0;n++}catch(e){if(raw.some(x=>x.id===f.id))throw/[ء-ي]/.test(e.message)?e:Error('الملف «'+f.name+'» ما اتقراش. افتحه واتأكد إنه سليم، أو ابعته PDF.');missed.push(f.name)}}
  if(n)did.push(many(n,'ملف واحد','ملفين','ملفات','ملف'));
  const wait=new Promise((_,no)=>{slow=setTimeout(()=>!a.t&&no(Error('الرد اتأخر أكتر من دقيقة. جرّب تاني.')),60000)});let next=0;
  await Promise.race([window.aiStream(contents,d=>{if(!live())return;delete u.s;a.t+=d;if(here()&&!next)next=setTimeout(()=>{next=0;if(here()&&live()){draw()}},120)},stopper.signal),wait]);clearTimeout(next);
  if(!live())return;if(!a.t)throw Error('المساعد ما ردش. جرّب تكتب السؤال بطريقة تانية.');delete u.s;delete a.s;
  if(p||sent.length)a.read=[did.length?'قرا: '+did.join(' و'):'',missed.length?'ما قراش: '+missed.join('، '):''].filter(Boolean).join('. ')}
 catch(e){if(!live())return;delete u.s;delete a.s;if(a.t)a.cut=true;else{mine.splice(mine.indexOf(a),1);u.e=window.aiWhy(e)}}
 finally{clearTimeout(slow)}
 busy=0;delete u.raw;keep(home,mine);const used=new Set(mine.flatMap(m=>(m.f||[]).map(f=>f.id)));for(const f of files().filter(f=>f.lec==='chat:'+home.slice(7)&&!used.has(f.id)))dropFile(f);
 if(here()){draw();down()}else if(hash()[0]!=='ai')toast('المساعد رد على سؤالك')};

/* ---------- الدخول: من محاضرة، أو من ملف مفتوح، أو من المصحف والأذكار ---------- */
let from=hash(),shown=null;
addEventListener('hashchange',e=>{try{from=new URL(e.oldURL).hash.slice(1).split('/').map(decodeURIComponent)}catch(x){from=[]}},true);
const gate=()=>el('div',{className:'lecture',style:'max-width:620px'},el('div',{className:'t',textContent:'فعّل المساعد مرة واحدة'}),el('ol',{className:'steps'},['افتح «هات مفتاح مجاني» وادخل بحساب Google.','اعمل مفتاح وانسخه.','الصقه هنا ودوس «احفظ المفتاح».'].map(t=>el('li',{textContent:t}))),window.aiSetup(),el('p',{className:'note',textContent:'المفتاح بيفضل على جهازك إنت بس.'}));
screen('ai','المساعد',(s,id)=>{if(!localStorage.getItem('aiKey'))return gate();
 const last=sessionStorage.getItem('eAsk')||'',want=id==='all'?'':id||(from[0]==='course'&&from[2]?from[2]:last),p=s.pages.find(p=>p.id===want);ctx=p?want:'';sessionStorage.setItem('eAsk',ctx);
 if(window.aiShot){snap=window.aiShot;window.aiShot=null}else if(!E.returning&&from[0]==='quran'&&from!==shown){const t=$('ayat').textContent;if(t.trim())snap=['السورة المفتوحة',{text:'السورة المفتوحة:\n'+t.slice(0,30000)}]}else if(!E.returning&&from[0]==='adhkar'&&from!==shown){const t=$('apage')?.textContent;if(t?.trim())snap=['الأذكار المفتوحة',{text:'الأذكار المفتوحة:\n'+t.slice(0,30000)}]}
 shown=from;H=busy&&running.k===key(p)?running.H:readChat(p);const back=E.returning;if(back)draw();else setTimeout(()=>{draw();if(H.length)down()});return ask});
addEventListener('storage',e=>{if(e.key===key(page())&&!busy&&hash()[0]==='ai'){H=readChat(page());draw()}});
addEventListener('aikey',()=>hash()[0]==='ai'&&paint());
E.askAbout=id=>to('ai',id);
})();
