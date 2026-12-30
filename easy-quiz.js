/* امتحن نفسك: أسئلة من محاضرات الطالب، تدريب أو امتحان بوقت، غلطاتي، ومستواي.
   كل حاجة في mzQuiz: q الأسئلة، st صح وغلط لكل سؤال، wr الغلطات، dl كل يوم، h النتايج، run الامتحان المفتوح، res آخر نتيجة */
(()=>{
const{$,el,btn,ico,uid,ar,iso,today,many,flat,read,load,real,course,lecs,notes,name,label,filesOf,ext,size,sheet,setUndo,focus,to,hash,screen,paint,col,wide}=E;
const KEY='mzQuiz',blank=()=>({q:[],st:{},wr:{},dl:{},h:[],run:null,res:null});let raw=localStorage.getItem(KEY),D={...blank(),...read(KEY)};
/* لو اتغيّرت من شاشة تانية مفتوحة، بناخد الجديد قبل ما نكتب فوقه */
const pull=()=>{const r=localStorage.getItem(KEY);if(r!==raw){raw=r;D={...blank(),...read(KEY)}}};
const save=()=>{try{const r=JSON.stringify(D);localStorage.setItem(KEY,r);raw=r;return true}catch(e){toast('ما اتحفظش: المساحة اتملت. خد نسخة احتياطية.');return false}};
addEventListener('storage',e=>{if(e.key===KEY){pull();if(hash()[0]==='quiz')paint()}});
const HARD='h',OLD='e',qs=n=>many(n,'سؤال واحد','سؤالين','أسئلة','سؤال'),pc=(a,b)=>b?Math.round(a/b*100):0,pct=n=>ar(n)+'٪',mmss=t=>{t=Math.max(0,Math.round(t));const h=Math.floor(t/3600),p=n=>ar(n).padStart(2,'٠');return(h?p(h)+':':'')+p(Math.floor(t%3600/60))+':'+p(t%60)};
const grade=p=>p>=85?'ممتاز':p>=75?'جيد جدًا':p>=65?'جيد':p>=60?'مقبول':'محتاجة تتذاكر تاني';
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const TF=['صح','غلط'],KEEP=/كل ما سبق|جميع|ما سبق|all of|none of|both |^(أ|ب|ج) و/i;

/* ---------- الأسئلة ومكانها: السؤال تبع محاضرته، ولو المحاضرة اتنقلت بيتنقل معاها ---------- */
const NONE={id:'loose',name:'من غير مادة',loose:true},home=(s,id)=>{const c=course(s,id);return c&&!c.general?c:null};
/* أسئلة مواد الترم اللي فات بتظهر جوه مادتها بس، مش في «غلطاتي» ولا «مستواي» */
const bank=(s,o={})=>{pull();const by=new Map(s.pages.map(p=>[p.id,p])),ex=new Map(s.exams.map(x=>[x.id,x.courseId])),C=new Map,at=id=>{if(!C.has(id))C.set(id,home(s,id));return C.get(id)};
 return D.q.filter(q=>{const p=by.get(q.p);if(q.p&&!p)return false;const c=at(p?p.courseId:ex.get(q.x)||q.c);if(!p&&!c)return false;const id=c?.id||'loose';Object.defineProperty(q,'C',{value:id,configurable:true});return(o.c?id===o.c:o.p||!c?.old)&&(!o.p||q.p===o.p)&&(!o.k||o.k==='all'||q.k===o.k)})};
const seen=q=>{const t=D.st[q.id];return t?t[0]+t[1]:0};
/* اللي ما شفتوش الأول، وبعده اللي غلطت فيه، وبعده الأقدم */
const pick=(l,n)=>{const w=q=>!seen(q)?0:q.id in D.wr?1:1+seen(q);return shuf(shuf(l).sort((a,b)=>w(a)-w(b)).slice(0,n))};
const mark=(q,good)=>{const t=D.st[q.id]=D.st[q.id]||[0,0];t[good?0:1]++;const d=D.dl[today()]=D.dl[today()]||{},k=q.p||'c:'+(q.C||q.c),y=d[k]=d[k]||[0,0];y[good?0:1]++;if(!good)D.wr[q.id]=0;else if(q.id in D.wr&&++D.wr[q.id]>=2)delete D.wr[q.id]};
const wrongs=(s,c)=>bank(s,{c}).filter(q=>q.id in D.wr);
const whereOf=(s,q)=>{const p=s.pages.find(p=>p.id===q.p),c=home(s,p?p.courseId:s.exams.find(x=>x.id===q.x)?.courseId||q.c)||NONE;return{p,c,t:p?label(p):c.name}},linkTo=(s,q,t='افتح المحاضرة')=>{const{p,c}=whereOf(s,q);return p?el('a',{className:'quietlink',href:'#course/'+encodeURIComponent(c.id)+'/'+encodeURIComponent(p.id),textContent:t}):null};

/* ---------- فحص شكل الأسئلة قبل ما تتحفظ ---------- */
const clean=raw=>{const L=Array.isArray(raw)?raw:raw?.questions||raw?.data||raw?.items||[];return(Array.isArray(L)?L:[]).map(x=>{if(!x||typeof x!=='object')return null;let o=(Array.isArray(x.o)?x.o:Array.isArray(x.options)?x.options:[]).map(v=>String(v??'').trim()).filter(Boolean);
 /* «أ) … ب) …» قدام كل الاختيارات بتتشال، بس لو موجودة قدامهم كلهم */
 if(o.length>1&&o.every((v,i)=>new RegExp('^('+['a','b','c','d','e','f'][i]+'|'+['أ|ا','ب','ج|ت','د|ث','ه|هـ','و'][i]+'|'+(i+1)+')\\s*[).:-]','i').test(v)))o=o.map(v=>v.replace(/^\S{1,2}?\s*[).:-]\s*/,'').trim());
 let a=x.a??x.answer;a=/^\d+$/.test(a)?+a:/^[a-f]$/i.test(a)?'abcdef'.indexOf(String(a).toLowerCase()):o.indexOf(String(a??'').trim());
 return{q:String(x.q||x.question||'').trim(),o,a,w:String(x.w||x.why||x.explanation||'').trim(),h:x.h===true||x.hard===true,l:x.l??x.lecture,m:x.m===true}}).filter(x=>x&&x.q&&x.o.length>=2&&x.o.length<=6&&Number.isInteger(x.a)&&x.o[x.a]&&x.o.every(Boolean)&&new Set(x.o).size===x.o.length)};
const mix=x=>{if(x.o.some(v=>KEEP.test(v))||x.o.length<3)return x;const right=x.o[x.a],o=shuf(x.o);return{...x,o,a:o.indexOf(right)}};
const same=q=>flat(q).replace(/[^\p{L}\p{N}]+/gu,' ').trim();
/* بيرجّع كام سؤال اتضاف، والأسئلة نفسها زي ما هي متخزنة عشان الحل يبدأ عليها. اللي عنده قبل كده بيرجع بنسخته القديمة */
const putQs=list=>{pull();const by=new Map(D.q.map(q=>[(q.p||q.c)+'|'+same(q.q),q])),all=[],fresh=[];for(const q of list){const k=(q.p||q.c)+'|'+same(q.q);let x=by.get(k);if(!x){x={id:uid('q'),...q};by.set(k,x);fresh.push(x)}if(!all.includes(x))all.push(x)}const was=D.q;D.q=[...D.q,...fresh];if(!save()){D.q=was;return null}return{n:fresh.length,all}};
const addQs=list=>{const r=putQs(list);return r?r.n:-1};

/* ---------- المساعد بيعمل الأسئلة، والطالب بيبدأ يحلها على طول ---------- */
const readable=p=>filesOf(p).filter(f=>!f.inline&&/^(pdf|docx|pptx|txt|md|png|jpe?g|webp)$/.test(ext(f.name)));
const MAX=14e6,fit=l=>{let n=0;const out=[];for(const f of l)if((n+=f.blob.size)<=MAX)out.push(f);return[out,l.length-out.length]};
const noKey=()=>!localStorage.getItem('aiKey');
const keyHint=d=>el('div',{className:'err calm'},el('span',{textContent:'المساعد محتاج مفتاح مجاني من جوجل، مرة واحدة. ومن غيره تقدر تضيف أسئلتك بإيدك.'}),btn('هات المفتاح',()=>{d?.close();to('ai')}));
/* الأسئلة بعد ما تتعمل: زرار الحل قدام الطالب، والإجابات مستخبية. والمراجعة مقفولة، يفتحها اللي عايزها */
const ltr=t=>/[A-Za-z\u00c0-\u024f\u0590-\u08ff]/.exec(t)?.[0]<'\u0590';
const readyBox=(list,skipped,keep,more='')=>{const off=new Set;let ans=false;const n=el('b',{className:'rdyn'}),rows=el('div',{className:'qlist'}),show=btn('',()=>{ans=!ans;draw()},'quiet'),left=()=>list.filter(x=>!off.has(x)),done=go=>{const l=left();if(!l.length)return toast('شلت كل الأسئلة. رجّع سؤال واحد على الأقل.');keep(l,go)};
 const draw=()=>{const k=left().length;n.textContent=k?'جاهزين: '+qs(k):'شلت كل الأسئلة';show.textContent=ans?'خبّي الإجابات':'ورّيني الإجابات';
  rows.replaceChildren(...list.map((x,i)=>{const no=off.has(x);return el('div',{className:'lecture qrev'+(no?' off':''),dir:ltr(x.q)?'ltr':'rtl'},el('div',{className:'qh'},el('b',{textContent:x.q}),btn(no?'رجّعه':'شيله',()=>{no?off.delete(x):off.add(x);draw();rows.children[i].querySelector('button').focus()},'quiet',{ariaLabel:(no?'رجّع':'شيل')+' السؤال: '+x.q})),
   el('ul',{},x.o.map((o,j)=>el('li',{className:ans&&j===x.a?'yes':''},el('span',{textContent:o,dir:'auto'}),ans&&j===x.a?' ✓':null))),ans&&x.w?el('p',{className:'note',textContent:x.w}):null)}))};draw();
 return[n,el('p',{className:'note',textContent:'الإجابات مستخبية لحد ما تحل. والمساعد ممكن يغلط.'+more+(skipped?' '+many(skipped,'سؤال واحد اتشال','سؤالين اتشالوا','أسئلة اتشالوا','سؤال اتشالوا')+' لأن شكلهم مش مظبوط.':'')}),
  el('details',{className:'fold'},el('summary',{textContent:'عايز تراجعهم الأول؟'}),el('div',{className:'tools'},show),rows),
  el('div',{className:'acts stick'},btn('احفظ وابدأ الحل',()=>done(true),'go'),btn('احفظهم وأحلهم بعدين',()=>done(false)))]};
/* بعد ما الأسئلة تطلع، الاختيارات والزرار بينزلوا تحت في «عايز غيرهم؟»، والأسئلة الموجودة بتفضل لحد ما الجديدة تيجي */
const ready=(d,out,gen,go,box)=>{if(!d.open)return;const bar=box.pop();go.textContent='اعمل غيرهم';go.classList.remove('go');d.classList.add('withgo');out.replaceChildren(...box,el('details',{className:'fold'},el('summary',{textContent:'عايز غيرهم؟'}),gen),bar);d.scrollTop=0;bar.firstChild.focus({preventScroll:true})};
/* إجابة ما كانتش متعلّمة في ورقة الامتحان: الطالب لازم يعرف إنها من حل المساعد. أسئلة قبل النسخة دي مش متسجّل فيها، فبنقول «ممكن» */
const byAI=q=>q.x&&!q.own&&q.g!==0?el('p',{className:'note byai',textContent:q.g?'الإجابة دي من حل المساعد، مش متعلّمة في الورقة. اتأكد منها من محاضرتك.':'الإجابة دي ممكن تكون من حل المساعد، مش من الورقة. اتأكد منها من محاضرتك.'}):null;
const askAI=async(parts,want)=>{const raw=await window.aiJSON(parts),got=clean(raw),all=(Array.isArray(raw)?raw:raw?.questions||[]).length;if(!got.length)throw Error(want);return[got.map(mix),Math.max(0,all-got.length)]};
const make=p=>{const s=load(),pg=s.pages.find(x=>x.id===p.id);let n=10,lv='n';const out=el('div',{className:'qlist'}),gen=el('div',{className:'qlist gen'}),say=el('p',{className:'note',role:'status'}),chips=(v,o,f)=>{const b=el('div',{className:'pickk',role:'radiogroup'}),dr=()=>b.replaceChildren(...o.map(([k,t])=>{const x=btn(t,()=>{f(k);v=k;dr()});x.setAttribute('role','radio');x.setAttribute('aria-checked',String(k===v));return x}));dr();return b};
 const go=btn('اعمل الأسئلة',async()=>{const body=MD.text(pg).trim(),[fl,big]=fit(readable(pg));if(!body&&!fl.length)return say.textContent=big?'الملفات أكبر من ١٤ ميجا، والمساعد مش بيقراها. قسّمها أو اكتب نوت.':'المحاضرة فاضية: اكتب نوت أو ضيف ملفها الأول.';
  go.disabled=true;say.className='note';say.textContent='بيقرا المحاضرة ويكتب الأسئلة…';
  try{const old=bank(load(),{p:p.id}).slice(-40).map(q=>'- '+q.q).join('\n'),lvl=lv==='h'?'الأسئلة صعبة: تطبيق وحالات وربط بين أكتر من معلومة، مش حفظ مباشر.':'الأسئلة على أهم المعلومات، من السهل للمتوسط.';
   const parts=[{text:`اعمل ${n} سؤال اختيار من متعدد من المحتوى ده بس، من غير أي معلومة من بره، وبنفس لغة المحتوى. ${lvl} كل سؤال ليه ٤ اختيارات وإجابة صح واحدة، والغلط قريب من الصح. رد JSON فقط بالشكل ده: [{"q":"السؤال","o":["","","",""],"a":0,"w":"ليه دي الصح، في جملة"}] و a رقم الاختيار الصح من 0.${old?'\nما تكررش الأسئلة دي:\n'+old:''}\n\n${label(pg)}\n${body.slice(0,200000)}`}];for(const f of fl)parts.push(await window.aiPart([f.blob,f.name]));
   const[got,bad]=await askAI(parts,'الرد ما طلعش أسئلة مظبوطة. جرّب تاني.');say.textContent='';
   ready(d,out,gen,go,readyBox(got,bad,(l,on)=>{const r=putQs(l.map(({h,l,m,...x})=>({...x,k:lv,p:p.id,c:pg.courseId})));if(!r)return;d.close();if(on){paint();return start(r.all,{t:label(pg)})}toast(r.n?'اتحفظت '+qs(r.n):'الأسئلة دي عندك قبل كده');paint()},big?' وفي ملف كبير ما اتقراش.':''))}catch(e){say.className='soon';say.textContent=window.aiWhy(e)}go.disabled=false},'go');
 gen.append(el('div',{className:'numf'},'كام سؤال؟',chips(10,[[5,'٥'],[10,'١٠'],[20,'٢٠']],k=>n=k)),el('div',{className:'numf'},'مستواهم',chips('n',[['n','عادية'],['h','صعبة']],k=>lv=k)),el('div',{className:'acts'},go),say);
 const d=sheet('أسئلة على '+label(pg),...(noKey()?[keyHint({close:()=>d.close()})]:[gen,out]))};
/* من البطاقات: من غير مساعد. الاختيارات الغلط إجابات بطاقات تانية في نفس المادة */
const cardQs=(s,p)=>{const all=E.cardsOf(s).filter(c=>c.a&&c.a.length<=140),mine=all.filter(c=>c.p.id===p.id),near=[...mine,...all.filter(c=>c.p.id!==p.id&&c.p.courseId===p.courseId)];return mine.map(c=>{const wrong=[...new Set(near.map(x=>x.a.trim()))].filter(a=>same(a)!==same(c.a)).slice(0,30);if(wrong.length<3)return null;const o=shuf([c.a.trim(),...shuf(wrong).slice(0,3)]);return{q:c.q.trim(),o,a:o.indexOf(c.a.trim()),w:'',k:'n',p:p.id,c:p.courseId}}).filter(Boolean)};
const fromCards=(s,p)=>{const l=cardQs(s,p);if(!l.length)return toast('محتاج ٤ بطاقات أو أكتر في المادة.');const k=addQs(l);if(k<0)return;toast(k?'اتعملت '+qs(k)+' من بطاقاتك':'أسئلة البطاقات دي عندك قبل كده');paint()};

/* ---------- سؤال بإيدك ---------- */
const editQ=(q,pid)=>{const s=load(),v=q?{...q,o:[...q.o]}:{q:'',o:['','','',''],a:-1,w:'',k:'n',p:pid||'',c:''},box=el('div',{className:'qlist'}),say=el('p',{className:'soon',role:'status'});let tf=v.o.length===2&&v.o[0]===TF[0]&&v.o[1]===TF[1];const nm=uid('r');
 const lost=v.p&&!home(s,s.pages.find(p=>p.id===v.p)?.courseId)&&s.pages.find(p=>p.id===v.p),where=el('select',{ariaLabel:'المحاضرة',onchange(){v.p=this.value}},...(q&&!q.p?[new Option('من غير محاضرة','')]:[]),...(lost?[new Option(label(lost),lost.id,false,true)]:[]),...real(s).map(c=>{const l=[...lecs(s,c),...notes(s,c)];return l.length?el('optgroup',{label:c.name},l.map(p=>new Option(label(p),p.id,false,p.id===v.p))):null}).filter(Boolean));if(where.value!==(v.p||'')){where.value=v.p||'';if(!where.value&&!q){where.selectedIndex=0;v.p=where.value}}
 const draw=()=>box.replaceChildren(el('div',{className:'pickk',role:'radiogroup',ariaLabel:'نوع السؤال'},[[false,'اختيارات'],[true,'صح وغلط']].map(([k,t])=>{const b=btn(t,()=>{if(tf===k)return;tf=k;v.o=k?[...TF]:['','','',''];v.a=-1;draw()});b.setAttribute('role','radio');b.setAttribute('aria-checked',String(tf===k));return b})),
  el('p',{className:'note',textContent:'علّم على الإجابة الصح.'}),...v.o.map((o,i)=>el('div',{className:'qopt'},el('input',{type:'radio',name:nm,checked:v.a===i,ariaLabel:'الإجابة الصح: '+(tf?o:'الاختيار '+ar(i+1)),onchange(){v.a=i}}),tf?el('span',{textContent:o}):el('input',{value:o,dir:'auto',maxLength:400,placeholder:'اختيار '+ar(i+1),ariaLabel:'اختيار '+ar(i+1),oninput(){v.o[i]=this.value}}))),
  !tf&&v.o.length<6?btn('+ اختيار تاني',()=>{v.o.push('');draw()},'quiet'):null);draw();
 const d=sheet(q?'تعديل السؤال':'سؤال جديد',el('label',{className:'numf'},'السؤال',el('textarea',{className:'boxy',rows:3,value:v.q,dir:'auto',ariaLabel:'السؤال',oninput(){v.q=this.value}})),box,el('label',{className:'numf'},'ليه دي الصح؟ (اختياري)',el('textarea',{className:'boxy',rows:2,value:v.w,dir:'auto',ariaLabel:'السبب',oninput(){v.w=this.value}})),el('label',{className:'numf'},'المحاضرة',where),
  el('label',{className:'ck'},el('input',{type:'checkbox',className:'tick',checked:v.k===HARD,onchange(){v.k=this.checked?HARD:q?.k===OLD?OLD:'n'}}),'سؤال صعب'),say,
  el('div',{className:'acts'},btn('احفظ السؤال',()=>{const full=v.o.map((o,i)=>[o.trim(),i]).filter(x=>x[0]),a=full.findIndex(x=>x[1]===v.a),o=full.map(x=>x[0]);const why=!v.q.trim()?'اكتب السؤال.':o.length<2?'اكتب اختيارين على الأقل.':new Set(o).size!==o.length?'فيه اختيارين زي بعض.':a<0?'علّم على الإجابة الصح.':!v.p&&!q?'ضيف محاضرة الأول عشان السؤال يتحط فيها.':'';if(why)return say.textContent=why;
   const y={q:v.q.trim(),o,a,w:v.w.trim(),k:v.k,...(v.p&&{p:v.p}),c:s.pages.find(p=>p.id===v.p)?.courseId||v.c};if(q){const z=D.q.find(x=>x.id===q.id);if(z.x&&z.o[z.a]!==o[a])y.g=0;Object.assign(z,y);if(!save())return;d.close();toast('اتحفظ ✓');paint()}else{const k=addQs([{...y,own:1}]);if(k<0)return;if(!k)return say.textContent='السؤال ده عندك قبل كده.';toast('اتضاف السؤال');paint();v.q=v.w='';v.o=tf?[...TF]:['','','',''];v.a=-1;d.close();editQ(null,v.p)}},'go'),q?btn('امسحه',()=>{d.close();dropQ(q)},'red'):null));d.querySelector('textarea').focus()};
const dropQ=q=>{pull();const i=D.q.findIndex(x=>x.id===q.id),wr=D.wr[q.id];D.q=D.q.filter(x=>x.id!==q.id);delete D.wr[q.id];save();setUndo('اتمسح السؤال.',()=>{D.q.splice(i,0,q);if(wr!=null)D.wr[q.id]=wr;save()});paint()};

/* ---------- الامتحان نفسه ---------- */
const start=(l,o)=>{if(!l.length)return;pull();
 if(D.run&&!o.go&&Object.keys(D.run.a).length){const ex=D.run.m==='exam',d=sheet('عندك '+(ex?'امتحان بوقت':'تدريب')+' لسه مفتوح',el('p',{textContent:D.run.t+': حليت '+ar(Object.keys(D.run.a).length)+' من '+ar(D.run.ids.length)+'.'}),el('p',{className:'note',textContent:ex?'لو بدأت غيره، الامتحان ده هيتلغي ونتيجته مش هتتسجل.':'لو بدأت غيره، اللي حليته متسجّل خلاص.'}),el('div',{className:'acts'},btn('كمّل المفتوح',()=>{d.close();to('quiz')},'go'),btn('ابدأ الجديد',()=>{d.close();start(l,{...o,go:1})})));return}
 D.res=null;D.run={ids:l.map(q=>q.id),a:{},i:0,m:o.m||'train',t:o.t||'',t0:Date.now(),end:o.m==='exam'?Date.now()+(o.min||l.length)*6e4:0};save();hash()[0]!=='quiz'?to('quiz'):hash()[1]?E.swap('quiz'):paint();scrollTo(0,0)};
const runQs=()=>D.run.ids.map(i=>D.q.find(q=>q.id===i));
const finish=late=>{pull();const R=D.run;if(!R)return;const ex=R.m==='exam',L=runQs().map((q,i)=>[q,R.a[i]]).filter(x=>x[0]&&(ex||x[1]!=null));if(ex)L.forEach(([q,v])=>mark(q,v===q.a));D.run=null;
 if(L.length){const good=L.filter(([q,v])=>v===q.a).length,sec=Math.round((Math.min(Date.now(),R.end||Infinity)-R.t0)/1000);D.res={t:R.t,m:R.m,ok:good,n:L.length,sec,late:!!late,ids:L.map(x=>x[0].id),a:L.map(x=>x[1]??null)};D.h=[{d:Date.now(),t:R.t,m:R.m,ok:good,n:L.length,sec},...D.h].slice(0,120)}save();ask='';if(hash()[0]==='quiz'){paint();scrollTo(0,0)}else if(late)toast('وقت الامتحان خلص، والنتيجة في «امتحن نفسك»')};
let ask='';
const answer=(i,e)=>{pull();const R=D.run;if(!R)return paint();const q=runQs()[R.i];if(!q)return;if(R.m==='train'){if(R.a[R.i]!=null)return;R.a[R.i]=i;mark(q,i===q.a)}else R.a[R.i]=i;save();if(e?.detail===0)focus('qnext');paint()};
const runView=s=>{const R=D.run,Q=runQs(),q=Q[R.i],N=Q.length,tr=R.m==='train',v=R.a[R.i],has=v!=null,shown=tr&&has,cnt=Object.keys(R.a).length,good=Q.filter((q,i)=>q&&R.a[i]===q.a).length,last=R.i===N-1,step=d=>{R.i=Math.min(N-1,Math.max(0,R.i+d));ask='';save();paint();scrollTo(0,0)};
 if(!q){R.ids.splice(R.i,1);R.i=Math.min(R.i,R.ids.length-1);R.a={};if(!R.ids.length)D.run=null;save();return D.run?runView(s):setup(s)}
 const w=whereOf(s,q);
 return el('div',{className:'lecture run',...col(w.c)},el('div',{className:'rtop'},el('span',{},el('b',{textContent:'سؤال '+ar(R.i+1)+' من '+ar(N)}),el('small',{textContent:R.t})),tr?el('span',{className:'pill',textContent:ar(good)+' صح'}):el('b',{id:'qclk',className:'clk',role:'timer',textContent:mmss((R.end-Date.now())/1000)}),btn('✕',()=>{ask=cnt?'quit':'';if(!cnt){D.run=null;save()}paint()},'x',{ariaLabel:'اخرج'})),
  el('div',{className:'trk',role:'progressbar',ariaValueNow:String(cnt),ariaValueMax:String(N),ariaLabel:'اتحل '+cnt+' من '+N},el('i',{style:'width:'+cnt/N*100+'%'})),
  el('p',{className:'qq',textContent:q.q,dir:'auto'}),el('div',{className:'qopts'},q.o.map((o,i)=>btn(o,e=>answer(i,e),'opt'+(shown?i===q.a?' right':i===v?' wrong':'':i===v?' sel':''),{dir:'auto',disabled:shown,ariaPressed:String(i===v)}))),
  shown?el('div',{className:'fb'+(v===q.a?'':' bad'),role:'status'},el('b',{textContent:v===q.a?'صح ✓':'غلط. الصح: '+q.o[q.a],dir:'auto'}),q.w?el('p',{textContent:q.w,dir:'auto'}):null,byAI(q),linkTo(s,q,'راجعها في: '+w.t)):null,
  ask?el('div',{className:'err',role:'alert'},el('span',{textContent:ask==='quit'?tr?'تخرج؟ اللي حليته اتحسب خلاص.':'تخرج من الامتحان؟ نتيجته مش هتتسجل.':'فاضل '+many(N-cnt,'سؤال','سؤالين','أسئلة','سؤال')+' من غير إجابة، وهيتحسبوا غلط.'}),btn(ask==='quit'?'اخرج':'سلّم كده',()=>{if(ask==='quit'){if(tr)return finish();D.run=null;ask='';save();paint()}else finish()},'danger'),btn('كمّل',()=>{ask='';paint()})):null,
  el('div',{className:'acts'},R.i?btn('السابق',()=>step(-1)):null,last?btn(tr?'شوف النتيجة':'سلّم الامتحان',()=>{if(!tr&&cnt<N){ask='end';return paint()}finish()},'go',{data:{f:'qnext'}}):btn(has?'اللي بعده':'عدّيه',()=>step(1),has?'go':'',{data:{f:'qnext'}})),
  tr?null:el('details',{className:'fold'},el('summary',{textContent:'كل الأسئلة'}),el('div',{className:'pal'},Q.map((_,i)=>btn(ar(i+1),()=>{R.i=i;save();paint()},R.a[i]!=null?'on':'',{ariaPressed:String(i===R.i),ariaLabel:'سؤال '+ar(i+1)+(R.a[i]!=null?'، اتحل':'')})))))};
setInterval(()=>{const R=D.run;if(!R||R.m!=='exam')return;const t=(R.end-Date.now())/1000;if(t<=0)return finish(true);const c=$('qclk');if(c){c.textContent=mmss(t);c.classList.toggle('low',t<60)}},1000);
const wrongRow=(s,q,v)=>el('details',{className:'fold qd'},el('summary',{},el('span',{textContent:q.q,dir:'auto'})),el('div',{className:'qin'},v!==undefined?el('p',{},v==null?'سبته من غير إجابة.':'إجابتك: ',v==null?null:el('span',{className:'soon',textContent:q.o[v],dir:'auto'})):null,el('p',{},'الصح: ',el('b',{className:'good',textContent:q.o[q.a],dir:'auto'})),q.w?el('p',{className:'note',textContent:q.w,dir:'auto'}):null,byAI(q),linkTo(s,q)));
const result=s=>{const r=D.res,Q=r.ids.map((i,k)=>[D.q.find(q=>q.id===i),r.a[k]]).filter(x=>x[0]),bad=Q.filter(([q,v])=>v!==q.a),p=pc(r.ok,r.n),by=new Map;for(const[q,v]of Q){const t=whereOf(s,q).t,x=by.get(t)||[0,0];x[1]++;if(v===q.a)x[0]++;by.set(t,x)}
 return[el('div',{className:'lecture'},el('div',{className:'score'},el('b',{textContent:ar(r.ok)}),el('span',{textContent:'من '+ar(r.n)}),el('span',{className:'sp'},el('b',{textContent:pct(p)+'، '+grade(p)}),el('small',{textContent:[r.t,'في '+mmss(r.sec),r.late&&'الوقت خلص'].filter(Boolean).join('، ')}))),
   el('div',{className:'acts'},bad.length?btn('أعد الغلطات ('+ar(bad.length)+')',()=>start(shuf(bad.map(x=>x[0])),{t:'إعادة الغلطات'}),'go'):null,btn('امتحان تاني',()=>{D.res=null;save();paint()},bad.length?'':'go'),btn('مستواي',()=>to('quiz','report')))),
  by.size>1?el('div',{},el('h2',{textContent:'درجتك في كل محاضرة'}),bars([...by].map(([t,x])=>({t,ok:x[0],n:x[1]})).sort((a,b)=>a.ok/a.n-b.ok/b.n))):null,
  bad.length?el('div',{},el('h2',{textContent:'اللي غلطت فيه'}),el('div',{className:'list'},bad.map(([q,v])=>wrongRow(s,q,v)))):el('div',{className:'empty'},el('b',{textContent:'ولا غلطة'}),'جرّب الأسئلة الصعبة أو امتحان بوقت.')]};

/* ---------- الاختيار قبل ما تبدأ ---------- */
let last='';const O={c:'',p:'',k:'all',n:10,m:'train',min:0};
const maker=(s,p)=>el('div',{className:'tools'},btn('خلي المساعد يعمل أسئلة',()=>make(p),'go'),btn('+ سؤال بإيدك',()=>editQ(null,p.id)),cardQs(s,p).length?btn('من بطاقاتها',()=>fromCards(s,p)):null);
const radio=(v,o,f,label_)=>el('div',{className:'pickk',role:'radiogroup',ariaLabel:label_},o.map(([k,t])=>{const b=btn(t,()=>{f(k);paint()});b.setAttribute('role','radio');b.setAttribute('aria-checked',String(k===v));return b}));
/* لو الصفحة مفتوحة على محاضرة معينة وغيّرتها، العنوان بيتغيّر معاها */
const again=()=>hash()[1]?E.swap('quiz'):paint();
const setup=(s,pid)=>{const free=E.loose(s),cs=[...real(s),...(free.some(p=>p.id===pid||bank(s,{p:p.id}).length)?[NONE]:[])];if(!cs.length)return el('div',{className:'empty'},el('b',{textContent:'ضيف مادة ومحاضرة الأول.'}),E.courseAdder());
 if(pid?.startsWith('c:')){if(O.c!==pid.slice(2)||last!==pid)O.p='';O.c=pid.slice(2)}else if(pid){const p=s.pages.find(p=>p.id===pid);if(p){O.c=home(s,p.courseId)?.id||'loose';O.p=pid}}last=pid;if(!cs.some(c=>c.id===O.c)){O.c=(cs.find(c=>bank(s,{c:c.id}).length)||cs[0]).id;O.p=''}
 const c=cs.find(c=>c.id===O.c),L=c.loose?free:[...lecs(s,c),...notes(s,c)];if(O.p&&!L.some(p=>p.id===O.p))O.p='';const cnt=k=>bank(s,{c:O.c,p:O.p,k}).length,all=cnt('all');if(O.k!=='all'&&!cnt(O.k))O.k='all';const pool=bank(s,{c:O.c,p:O.p,k:O.k}),ns=[5,10,20,40].filter(n=>n<pool.length),n=Math.min(ns.includes(O.n)?O.n:pool.length,pool.length),p=L.find(p=>p.id===O.p);
 const go=()=>start(pick(pool,n),{m:O.m,min:O.min||n,t:p?label(p):c.name});
 const kinds=[['all','الكل '+ar(all)],['h','صعبة '+ar(cnt('h'))],['e','من امتحانات قديمة '+ar(cnt('e'))]].filter(([k])=>k==='all'||cnt(k));
 const none=()=>[el('div',{className:'empty'},el('b',{textContent:p?'لسه مفيش أسئلة على المحاضرة دي':'لسه مفيش أسئلة في المادة دي'}),p?'الأسئلة بتتعمل من نوتها وملفها، أو بتكتبها إنت.':L.length?'اختار محاضرة من فوق، والمساعد يعمل أسئلة منها أو تكتبها إنت.':'ضيف أول محاضرة في المادة.'),p?maker(s,p):null];
 const ready=()=>[kinds.length>1?radio(O.k,kinds,k=>O.k=k,'نوع الأسئلة'):null,
  ns.length?radio(n,[...ns.map(n=>[n,qs(n)]),[pool.length,'كلهم '+ar(pool.length)]],k=>O.n=k,'عدد الأسئلة'):null,
  el('div',{className:'modes',role:'radiogroup',ariaLabel:'الطريقة'},[['train','تدريب','الإجابة والسبب بعد كل سؤال، من غير وقت.'],['exam','امتحان بوقت','زي امتحان الكلية: الدرجة في الآخر.']].map(([k,t,d])=>{const b=el('button',{type:'button',onclick(){O.m=k;paint()}},el('b',{textContent:t}),el('small',{textContent:d}));b.setAttribute('role','radio');b.setAttribute('aria-checked',String(O.m===k));return b})),
  O.m==='exam'?el('label',{className:'numf half'},'الوقت بالدقيقة',el('input',{type:'number',min:1,max:300,inputMode:'numeric',value:O.min||n,ariaLabel:'الوقت بالدقيقة',oninput(){O.min=Math.min(300,Math.max(0,Math.round(+this.value)||0))}})):null,
  el('div',{className:'acts'},btn('ابدأ '+qs(n),go,'go'))];
 const pickL=el('div',{className:'two'},el('label',{className:'numf'},'المادة',el('select',{ariaLabel:'المادة',onchange(){O.c=this.value;O.p='';O.k='all';again()}},cs.map(x=>new Option(x.name,x.id,false,x.id===O.c)))),el('label',{className:'numf'},'المحاضرة',el('select',{ariaLabel:'المحاضرة',onchange(){O.p=this.value;again()}},new Option('كل المحاضرات','',false,!O.p),...L.map(p=>{const n=bank(s,{p:p.id}).length;return new Option(label(p)+(n?' ('+ar(n)+')':''),p.id,false,p.id===O.p)}))));
 return[el('div',{className:'lecture form',...col(c)},pickL,all?ready():none()),
  all?el('details',{className:'fold'},el('summary',{textContent:'زوّد أسئلة أو عدّلها'}),p?[maker(s,p),qlist(s,pool)]:el('p',{className:'note',textContent:'اختار محاضرة من فوق عشان تزوّد أسئلتها.'})):null,
  D.h.length?el('div',{},el('h2',{textContent:'آخر النتايج'}),el('div',{className:'list'},D.h.slice(0,4).map(hrow))):null]};
const hrow=h=>el('div',{className:'line'},el('span',{className:'b'},el('b',{textContent:h.t||'امتحان',dir:'auto'}),el('small',{textContent:[new Date(h.d).toLocaleDateString('ar-EG',{day:'numeric',month:'long'}),h.m==='exam'?'امتحان بوقت':'تدريب'].join('، ')})),el('span',{className:'num',textContent:ar(h.ok)+' من '+ar(h.n)}));
const qlist=(s,l)=>el('div',{className:'list'},l.slice(0,60).map(q=>el('div',{className:'line'},el('button',{type:'button',className:'b plainb',onclick(){editQ(q)}},el('b',{textContent:q.q,dir:'auto'}),el('small',{textContent:[q.k===HARD?'صعب':q.k===OLD?'من امتحان قديم':'',D.st[q.id]?'صح '+ar(D.st[q.id][0])+' وغلط '+ar(D.st[q.id][1]):'لسه ما اتحلش'].filter(Boolean).join('، ')})),btn('✕',()=>dropQ(q),'x',{ariaLabel:'امسح السؤال'}))));

/* ---------- غلطاتي ---------- */
const wrongView=s=>{const l=wrongs(s);if(!l.length)return el('div',{className:'empty'},el('b',{textContent:D.h.length?'مفيش غلطات مستنياك':'لسه ما حليتش أسئلة'}),D.h.length?'أي سؤال تغلط فيه هيتجمع هنا لوحده.':'حل كام سؤال، واللي تغلط فيه هيتجمع هنا لوحده.',el('div',{className:'acts'},btn('امتحن نفسك',()=>to('quiz'),'go')));
 const by=new Map;for(const q of l){const w=whereOf(s,q),k=(w.p?.id||w.c.id);by.set(k,[...(by.get(k)||[]),q]);Object.assign(by.get(k),{c:w.c,t:w.t})}
 return[el('div',{className:'lecture'},el('p',{className:'note',textContent:'كل سؤال غلطت فيه بيستنى هنا لحد ما تحله صح مرتين.'}),el('div',{className:'acts'},btn('امتحان على الغلطات ('+ar(Math.min(20,l.length))+')',()=>start(pick(l,20),{t:'غلطاتي'}),'go'))),
  ...[...by].sort((a,b)=>b[1].length-a[1].length).map(([,q])=>el('div',{...col(q.c)},el('h2',{textContent:q.t+' ('+ar(q.length)+')',dir:'auto'}),el('div',{className:'list'},q.map(x=>{const r=wrongRow(s,x);if(D.wr[x.id])r.querySelector('.qin').append(el('small',{className:'note',textContent:'حليته صح مرة، فاضل مرة.'}));return r}))))]};

/* ---------- مستواي ---------- */
let per=0,rc='';
/* شريط لكل محاضرة، والخط هو درجة النجاح */
const bars=l=>el('div',{className:'bars'},l.map(x=>{const p=pc(x.ok,x.n),b=el(x.go?'button':'div',{className:'bar1',title:x.t+': '+ar(x.ok)+' صح من '+ar(x.n)},el('span',{className:'bt',textContent:x.t,dir:'auto'}),el('span',{className:'bv',textContent:pct(p)}),el('span',{className:'bg'},el('i',{style:'width:'+p+'%'}),el('u')),el('small',{textContent:ar(x.ok)+' صح من '+ar(x.n)+(x.few?'، إجابات قليلة':p<60?'، تحت النجاح':'')}));if(x.go){b.type='button';b.onclick=x.go}return b}),el('p',{className:'note',textContent:'الخط الواقف هو درجة النجاح ٦٠٪.'}));
/* الوقت ماشي من اليمين للشمال، زي ما بنقرا */
const trend=l=>{const h=[...l].reverse(),W=340,H=150,x=i=>W-48-i*(W-64)/Math.max(1,h.length-1),y=p=>14+(100-p)*(H-44)/100,P=h.map((r,i)=>[x(i),y(pc(r.ok,r.n)),r]),d=document.createElement('div'),end=i=>{const[a,b,r]=P[i],p=pc(r.ok,r.n);return`<text class="v" x="${a.toFixed(1)}" y="${(b+(b<34?20:-10)).toFixed(1)}" text-anchor="middle">${pct(p)}</text>`};d.className='trend';
 d.innerHTML=`<svg viewBox="0 0 ${W} ${H}" direction="ltr" style="direction:ltr" role="img" aria-label="درجات آخر ${ar(h.length)} امتحانات من الأقدم للأحدث: ${h.map(r=>pct(pc(r.ok,r.n))).join('، ')}">${[0,60,100].map(p=>`<path d="M4 ${y(p)}H${W-38}" class="g${p===60?' ps':''}"/><text x="${W-2}" y="${y(p)+4}" text-anchor="end">${pct(p)}</text>`).join('')}<path d="${P.map(([a,b],i)=>(i?'L':'M')+a.toFixed(1)+' '+b.toFixed(1)).join('')}" class="ln"/>${P.map(([a,b,r])=>`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="4.5"><title>${new Date(r.d).toLocaleDateString('ar-EG',{day:'numeric',month:'long'})}: ${ar(r.ok)} من ${ar(r.n)}</title></circle>`).join('')}${end(0)}${end(P.length-1)}<text x="${W-38}" y="${H-4}" text-anchor="end">الأقدم</text><text x="4" y="${H-4}" text-anchor="start">الأحدث</text></svg>`;return d};
const report=s=>{const from=per?iso(1-per):'',B=bank(s),byId=new Map(s.pages.map(p=>[p.id,p])),sum={};
 if(!per)for(const q of B){const t=D.st[q.id];if(t){const x=sum[q.p||'c:'+(q.C||q.c)]=sum[q.p||'c:'+(q.C||q.c)]||[0,0];x[0]+=t[0];x[1]+=t[1]}}else for(const[d,o]of Object.entries(D.dl))if(d>=from)for(const[k,t]of Object.entries(o)){const x=sum[k]=sum[k]||[0,0];x[0]+=t[0];x[1]+=t[1]}
 const rows=Object.entries(sum).map(([k,[a,b]])=>{const p=byId.get(k),c=p?home(s,p.courseId)||NONE:home(s,k.slice(2));return c&&!c.old?{p,c,t:p?label(p):c.name,ok:a,n:a+b,few:a+b<5}:null}).filter(Boolean);
 if(!Object.keys(D.st).length)return el('div',{className:'empty'},el('b',{textContent:'التقرير بيتبني من إجاباتك'}),'حل خمس أسئلة، وهتلاقي هنا نسبة الصح في كل محاضرة، والأضعف الأول، ودرجاتك بتزيد ولا لأ.',el('div',{className:'acts'},btn('امتحن نفسك',()=>to('quiz'),'go')));
 const T=rows.reduce((a,x)=>[a[0]+x.ok,a[1]+x.n],[0,0]),mins=Object.entries(data.days).reduce((n,[d,x])=>n+(!from||d>=from?x.m||0:0),0),L=real(s).flatMap(c=>lecs(s,c)),fin=L.filter(p=>p.status==='خلصت').length,H=D.h.filter(h=>h.n>=3&&(!per||h.d>Date.now()-per*864e5));
 const cs=[...new Map(rows.map(x=>[x.c.id,x.c])).values()];if(rc&&!cs.some(c=>c.id===rc))rc='';const V=rows.filter(x=>!rc||x.c.id===rc).sort((a,b)=>a.few-b.few||a.ok/a.n-b.ok/b.n),sure=V.filter(x=>!x.few),low=sure[0],wr=wrongs(s,rc||undefined).length,ex=E.exams(s).find(x=>x.c),un=ex&&lecs(s,ex.c).find(p=>bank(s,{p:p.id}).length&&!sum[p.id]);
 const quiz=x=>()=>{const l=bank(s,x.p?{p:x.p.id}:{c:x.c.id});l.length?start(pick(l,10),{t:x.t}):to('quiz')};
 const todo=[low&&low.ok/low.n<.85&&['راجع '+low.t,'صح '+pct(pc(low.ok,low.n))+' من '+ar(low.n)+' إجابة، ودي أضعف محاضرة عندك.','امتحان عليها',quiz(low)],wr&&['حل غلطاتك',many(wr,'سؤال واحد مستنيك','سؤالين مستنيينك','أسئلة مستنياك','سؤال مستنيك')+' تحلهم صح.','ابدأ',()=>start(pick(wrongs(s,rc||undefined),20),{t:'غلطاتي'})],un&&['جرّب '+label(un),'امتحان '+ex.c.name+' '+E.when(ex.d)+'، ولسه ما حليتش عليها.','ابدأ',quiz({p:un,t:label(un)})]].filter(Boolean);
 return[radio(per,[[7,'آخر ٧ أيام'],[28,'آخر ٢٨ يوم'],[0,'من الأول']],k=>per=k,'الفترة'),
  el('div',{className:'kpis'},[[T[1]?pct(pc(T[0],T[1])):'لسه','نسبة الصح'],[ar(T[1]),'إجابة'],[mins>=60?ar(Math.floor(mins/60))+' س'+(mins%60?' '+ar(Math.round(mins%60))+' د':''):ar(Math.round(mins))+' د','وقت المذاكرة'],[ar(fin)+' من '+ar(L.length),'محاضرات خلصت']].map(([b,t])=>el('div',{},el('b',{textContent:b}),el('small',{textContent:t})))),
  todo.length?el('div',{},el('h2',{textContent:'تعمل إيه دلوقتي'}),el('div',{className:'list'},todo.map(([t,d,b,f])=>el('div',{className:'line'},el('span',{className:'b'},el('b',{textContent:t,dir:'auto'}),el('small',{textContent:d})),btn(b,f))))):null,
  el('div',{},el('h2',{textContent:'نسبة الصح في كل محاضرة'}),cs.length>1?radio(rc,[['','الكل'],...cs.map(c=>[c.id,c.name])],k=>rc=k,'المادة'):null,V.length?bars(V.map(x=>({...x,go:x.p?()=>to('course',x.c.id,x.p.id):null}))):el('div',{className:'empty',textContent:'مفيش إجابات في الفترة دي.'})),
  H.length>1?el('div',{},el('h2',{textContent:'درجاتك من امتحان للتاني'}),trend(H.slice(0,12))):null,
  H.length?el('details',{className:'fold'},el('summary',{textContent:'كل النتايج ('+ar(H.length)+')'}),el('div',{className:'list'},H.slice(0,40).map(hrow))):null,
  el('a',{className:'quietlink',href:'#stats',textContent:'وقت المذاكرة يوم بيوم'})]};

screen('quiz','امتحن نفسك',(s,t='')=>{const tabs=el('div',{className:'seg',role:'group'},[['','امتحن نفسك'],['wrong','غلطاتي'+(wrongs(s).length?' '+ar(wrongs(s).length):'')],['report','مستواي']].map(([k,x])=>btn(x,()=>to('quiz',k),'',{ariaPressed:String((['wrong','report'].includes(t)?t:'')===k)})));
 if(t==='wrong')return[tabs,wrongView(s)].flat();if(t==='report')return[tabs,report(s)].flat();
 if(D.run){if(D.run.m==='exam'&&D.run.end<=Date.now()){setTimeout(()=>finish(true));return null}return runView(s)}
 return[tabs,D.res&&!t?result(s):setup(s,t)].flat()},'more');

/* ---------- جوه المحاضرة ---------- */
E.quizBox=(s,c,p)=>{const l=bank(s,{p:p.id}),h=l.filter(q=>q.k===HARD),w=l.filter(q=>q.id in D.wr);
 return[el('h3',{textContent:'الأسئلة'}),l.length?el('p',{className:'note',textContent:[qs(l.length),h.length&&'منهم '+many(h.length,'سؤال صعب','سؤالين صعبين','أسئلة صعبة','سؤال صعب'),w.length&&many(w.length,'غلطة مستنياك','غلطتين مستنيينك','غلطات مستنياك','غلطة مستنياك')].filter(Boolean).join('، ')+'.'}):null,
  l.length?el('div',{className:'tools'},btn('امتحان سريع',()=>start(pick(l,Math.min(5,l.length)),{t:label(p)}),'go'),h.length?btn('الصعبة بس',()=>start(pick(h,10),{t:label(p)+': الصعبة'})):null,btn('امتحان بوقت',()=>{O.m='exam';O.n=l.length;to('quiz',p.id)})):null,
  l.length?el('details',{className:'fold'},el('summary',{textContent:'زوّد أسئلة أو عدّلها'}),maker(s,p),qlist(s,l)):maker(s,p)]};
/* امتحان مفتوح: بيبان في «النهارده» عشان ما يتنساش */
E.runCard=()=>D.run?el('div',{className:'err calm wide'},el('span',{textContent:(D.run.m==='exam'?'امتحان بوقت شغال: ':'تدريب مفتوح: ')+D.run.t+'، سؤال '+ar(D.run.i+1)+' من '+ar(D.run.ids.length)+'.'}),btn('كمّله',()=>to('quiz'),'go')):null;

/* ---------- من امتحان قديم مرفوع: الأسئلة الاختيارية، وكل سؤال بيتربط بمحاضرته ---------- */
const fromPaper=x=>{const s=load(),c=course(s,x.courseId),fl=E.papers.filesOf(x),L=lecs(s,c),out=el('div',{className:'qlist'}),gen=el('div',{className:'qlist gen'}),say=el('p',{className:'note',role:'status'});
 const go=btn('طلّع الأسئلة',async()=>{const[ok,big]=fit(fl);if(!ok.length)return say.textContent='الملف أكبر من ١٤ ميجا، والمساعد مش بيقراه.';go.disabled=true;say.className='note';say.textContent='بيقرا الامتحان…';
  try{const parts=[{text:`طلّع أسئلة الاختيار من متعدد والصح والغلط من الامتحان ده زي ما هي مكتوبة، بنفس لغتها. لو الإجابة متعلّمة في الورقة خدها، ولو لأ حلها إنت. سيب المقالي. رد JSON فقط: [{"q":"","o":["",""],"a":0,"w":"السبب في جملة","l":رقم المحاضرة أو null,"m":true لو الإجابة متعلّمة في الورقة و false لو إنت اللي حليتها}] و a رقم الاختيار الصح من 0. المحاضرات:\n${L.map(p=>p.n+': '+name(p)).join('\n')}`}];for(const f of ok)parts.push(await window.aiPart([f.blob,f.name]));
   const[got,bad]=await askAI(parts,'ما لقاش أسئلة اختيارية واضحة. جرّب صورة أوضح.');say.textContent='';const mine=got.filter(x=>!x.m).length;
   ready(d,out,gen,go,readyBox(got,bad,(l,on)=>{const r=putQs(l.map(({h,l:n,m,...y})=>{const p=L.find(p=>p.n===+n);return{...y,k:OLD,x:x.id,g:m?0:1,...(p&&{p:p.id}),c:c.id}}));if(!r)return;d.close();if(on){paint();return start(r.all,{t:E.papers.title(x)})}toast(r.n?'اتحفظت '+qs(r.n):'الأسئلة دي عندك قبل كده');O.c=c.id;O.p='';O.k=OLD;to('quiz')},(mine?' '+(mine===got.length?'الإجابات مش متعلّمة في الورقة، فالمساعد حلّها.':many(mine,'سؤال واحد إجابته مش متعلّمة في الورقة، فالمساعد حلّه.','سؤالين إجابتهم مش متعلّمة في الورقة، فالمساعد حلّهم.','أسئلة إجابتهم مش متعلّمة في الورقة، فالمساعد حلّهم.','سؤال إجابتهم مش متعلّمة في الورقة، فالمساعد حلّهم.')):'')+(big?' وفي صفحة كبيرة ما اتقرتش.':'')))}catch(e){say.className='soon';say.textContent=window.aiWhy(e)}go.disabled=false},'go');
 gen.append(el('div',{className:'acts'},go),say);
 const d=sheet('أسئلة من '+E.papers.title(x),...(noKey()?[keyHint({close:()=>d.close()})]:[el('p',{className:'note',textContent:'المساعد بيقرا الورقة، ويطلّع الأسئلة الاختيارية عشان تحلها هنا، ويربط كل سؤال بمحاضرته.'}),gen,out]))};
E.quiz={bank,wrongs,start,pick,make,clean,fromPaper,cardQs,get D(){return D},pc,pct,bars,same,noKey,keyHint,fit,readable};
})();
