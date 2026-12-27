/* المراجعة المتباعدة: الميعاد متخزن على البطاقة (b.sr) فبيدخل في النسخة الاحتياطية */
(()=>{
const day=(a=0)=>{const d=new Date();d.setDate(d.getDate()+a);return d.toLocaleDateString('en-CA')};
const R=[['صعبة',()=>1],['متوسطة',i=>Math.max(3,i*2)],['سهلة',i=>Math.max(7,i*3)]];
/* تقدم المراجعة القديمة: قراءة بس، والمفتاح بيفضل مكانه */
let old={};try{old=JSON.parse(localStorage.getItem('srs'))||{}}catch(e){}
let all=false,queue=[],order=[],where='';
const card=(b,p)=>{let q=b.question||'',a=b.answer||'';
 if(b.type!=='toggle'){const c=String(b.content||''),[x,...y]=c.split('::');if(b.type!=='paragraph'||/\w::\w/.test(c)||!x.trim()||!y.join('').trim())return;q=x;a=y.join('::')}
 const o=old[q+'::'+a],sr=b.sr||(o&&{i:[0,1,3,7,14,30][o[0]]||0,due:new Date(o[1]*864e5).toISOString().slice(0,10)});
 return{b,q,a,sr,title:p.title}};
const due=c=>!c.sr||c.sr.due<=day();
const btn=(id,t,style='')=>`<button id="${id}" type="button" class="rounded-xl bg-surface border border-theme text-sm" style="min-height:48px;padding:6px 14px;${style}">${t}</button>`;
const view=(pages,study)=>{const at=study?pages[0].id:'hub';if(at!==where){where=at;all=false}
 const cards=pages.flatMap(p=>p.blocks.map(b=>card(b,p)).filter(Boolean));
 queue=cards.filter(c=>all||due(c)).sort((x,y)=>order.indexOf(x.b.id)-order.indexOf(y.b.id));
 const gen=window.parent.genCards?btn('srsGen','✨ ولّد بطاقات'):'';
 const back=study?btn('backToEditorBtn','رجوع للصفحة'):'';
 if(!queue.length){const next=cards.map(c=>c.sr?.due).filter(Boolean).sort()[0];
  return`<div class="text-center py-10 space-y-3"><p class="font-bold text-primary">${cards.length?'خلصت مراجعة النهارده ✔':'لسه مفيش بطاقات. اكتب في أي صفحة: سؤال :: إجابة'}</p>${next?`<p class="text-sm text-muted">أقرب مراجعة: ${next}</p>`:''}${cards.length?btn('srsAll','راجع الكل'):''} ${gen} ${back}</div>`}
 flashcardIndex%=queue.length;const c=queue[flashcardIndex],face=(cls,label,t)=>`<div class="card-face ${cls}"><span class="text-xs text-muted mb-3">${escapeHtml(label)}</span><div dir="auto" class="text-lg font-bold text-primary leading-relaxed">${escapeHtml(t)}</div></div>`;
 const row=x=>`<div style="display:flex;gap:8px;flex-wrap:wrap">${x}</div>`,n=i=>R[i][1](c.sr?.i||0);
 return`<div class="max-w-xl mx-auto space-y-4 py-2"><h2 class="text-lg font-bold text-primary">${all?'كل البطاقات':'مراجعة النهارده'}: ${queue.length}</h2>
 <div class="perspective-1000 cursor-pointer" id="flashcardBox"><div class="card-inner ${flashcardFlipped?'is-flipped':''}">${face('',c.title,c.q)}${face('card-back','الإجابة',c.a)}</div></div>
 ${flashcardFlipped?row(R.map(([t],i)=>btn('rate'+i,`${t}<br><small>${n(i)===1?'بكرة':'بعد '+Math.min(n(i),365)+' يوم'}</small>`,'flex:1')).join('')):'<p class="text-center text-sm text-muted">اقلب البطاقة وبعدين قيّمها</p>'}
 ${row(btn('prevCardBtn','السابق')+btn('nextCardBtn','التالي')+btn('srsShuffle','خلط')+btn('srsAll',all?'المستحقة بس':'راجع الكل')+gen+back)}</div>`};
window.srsDue=()=>state.pages.flatMap(p=>p.blocks.map(b=>card(b,p)).filter(Boolean)).filter(due).length;
renderFlashcardsHubView=()=>view(state.pages);
renderPageStudyView=p=>view([p],true);
bindFlashcardEvents=()=>{const on=(id,f)=>document.getElementById(id)?.addEventListener('click',()=>{f();render()});
 const move=d=>{flashcardIndex=(flashcardIndex+d+queue.length)%queue.length;flashcardFlipped=false};
 on('flashcardBox',()=>flashcardFlipped=!flashcardFlipped);on('prevCardBtn',()=>move(-1));on('nextCardBtn',()=>move(1));
 document.getElementById('srsGen')?.addEventListener('click',()=>window.parent.genCards(state.activeView==='page'?state.activePageId:''));
 on('srsAll',()=>{all=!all;flashcardIndex=0;flashcardFlipped=false});
 on('srsShuffle',()=>{order=queue.map(c=>c.b.id).sort(()=>Math.random()-.5);flashcardIndex=0;flashcardFlipped=false});
 R.forEach(([,f],r)=>on('rate'+r,()=>{const c=queue[flashcardIndex],i=Math.min(f(c.sr?.i||0),365);c.b.sr={i,due:day(i)};saveState(true);flashcardFlipped=false;if(all)flashcardIndex++}))};
})();
