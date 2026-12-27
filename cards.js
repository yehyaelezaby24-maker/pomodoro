/* بطاقات من الذكاء: توليد، مراجعة، وبعدين حفظ. مفيش حاجة بتتحفظ من غير موافقة */
(()=>{
const el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e};
const attached=lec=>new Promise(ok=>{const r=indexedDB.open('pomoFiles',1);r.onupgradeneeded=()=>r.result.createObjectStore('f',{keyPath:'id'});r.onerror=()=>ok([]);
 r.onsuccess=()=>{const q=r.result.transaction('f').objectStore('f').getAll();q.onsuccess=()=>{ok(q.result.filter(f=>f.lec===lec&&/\.(pdf|docx|pptx|txt|md|png|jpe?g|webp)$/i.test(f.name)));r.result.close()}}});
window.genCards=pageId=>{
 const s=MD.load();if(!s)return toast('بيانات مدوّن فيها مشكلة');
 const src=el('select',{ariaLabel:'المصدر',onchange:()=>sync()},new Option('ملف من جهازي',''),...s.pages.map(p=>new Option(p.title||'بدون عنوان',p.id)));
 src.value=pageId||'';
 const sub=el('select',{ariaLabel:'المادة'},...s.courses.map(c=>new Option(c.name,c.id))),file=el('input',{type:'file',accept:'.pdf,.docx,.pptx,.txt,.md,image/*'});
 const num=el('select',{ariaLabel:'عدد البطاقات'},...[5,10,20,30].map(n=>new Option(n+' بطاقة',n)));num.value=10;
 const fileBox=el('div',{},file,el('label',{},'تتحفظ في مادة ',sub)),sync=()=>fileBox.hidden=!!src.value;sync();
 const out=el('div'),note=el('p');
 const go=el('button',{type:'button',textContent:'✨ ولّد',onclick:async()=>{
  const key=localStorage.getItem('aiKey');if(!key){note.textContent='فعّل المساعد من الإعدادات الأول (مفتاح مجاني).';return}
  const page=s.pages.find(p=>p.id===src.value),f=file.files[0];
  if(!page&&!f){note.textContent='اختار ملف أو محاضرة';return}
  if(!page&&!sub.value){note.textContent='ضيف مادة في مدوّن الأول';return}
  go.disabled=true;out.replaceChildren();note.textContent='بيقرا ويجهّز الأسئلة…';
  try{const files=page?(page.lecId?(await attached(page.lecId)).map(x=>[x.blob,x.name]):[]):[[f,f.name]];
   if(files.reduce((n,[b])=>n+b.size,0)>14e6)throw Error('الملفات أكبر من ١٤ ميجا');
   const body=page?MD.text(page).trim():'';if(page&&!body&&!files.length)throw Error('المحاضرة فاضية: مفيهاش كلام ولا ملفات');
   const parts=[{text:`اعمل ${num.value} بطاقة سؤال وإجابة من المحتوى ده بس، من غير أي معلومة من بره، وبنفس لغة المحتوى. رد JSON فقط: [{"q":"","a":""}]\n${body.slice(0,30000)}`}];
   for(const x of files)parts.push(await aiPart(x));
   const r=await aiFetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({contents:[{parts}],generationConfig:{responseMimeType:'application/json'}})}),j=await r.json();
   if(!r.ok)throw Error(r.status===429?'خلصت الحصة المجانية دلوقتي، جرّب بعد شوية.':j.error?.message||r.status);
   const t=j.candidates[0].content.parts.map(p=>p.text||'').join('');let list;
   try{list=JSON.parse(t.slice(t.indexOf('['),t.lastIndexOf(']')+1)).filter(c=>c&&c.q&&c.a)}catch(e){}
   if(!list?.length)throw Error('الرد ما طلعش بطاقات، جرّب تاني.');
   review(list,page,f)}catch(e){note.textContent='ما نفعش: '+e.message}
  go.disabled=false}});
 const review=(list,page,f)=>{note.textContent='راجع وعدّل، وشيل العلامة من اللي مش عايزه. الذكاء ممكن يغلط.';
  const rows=list.map(c=>{const on=el('input',{type:'checkbox',checked:true,style:'width:22px;height:22px;flex:0 0 22px;margin:0'}),q=el('textarea',{rows:2,value:String(c.q),dir:'auto'}),a=el('textarea',{rows:3,value:String(c.a),dir:'auto'});
   for(const t of [q,a])t.style.cssText='width:100%;background:transparent;color:inherit';return{on,q,a,box:el('div',{style:'display:grid;gap:4px;margin:12px 0'},el('label',{style:'display:flex;flex-direction:row;align-items:center;gap:8px;min-height:44px'},on,'احفظها'),q,a)}});
  const save=el('button',{type:'button',textContent:'احفظ المختار',onclick(){
   const chosen=rows.filter(r=>r.on.checked&&r.q.value.trim()&&r.a.value.trim());if(!chosen.length)return toast('مفيش بطاقات مختارة');
   const now=MD.load();if(!now)return toast('بيانات مدوّن فيها مشكلة، ما كتبتش فوقها.');
   const id='ai-'+Date.now().toString(36);let p=page&&now.pages.find(x=>x.id===page.id);
   if(!p){p={id,courseId:page?page.courseId:sub.value,icon:'🃏',title:'بطاقات: '+(page?page.title:f.name),updatedAt:new Date().toLocaleDateString('ar-EG'),pinned:false,tags:[],blocks:[]};now.pages.push(p)}
   p.blocks.push(...chosen.map((r,i)=>({id:id+'-'+i,type:'toggle',question:r.q.value.trim(),answer:r.a.value.trim(),open:false})));
   if(MD.save(now)){dlg.close();toast('اتحفظ '+chosen.length+' بطاقة ✔')}}});
  out.replaceChildren(...rows.map(r=>r.box),save)};
 const dlg=el('dialog',{className:'fdlg',id:'gendlg'},el('button',{type:'button',textContent:'✕ اقفل',onclick:()=>dlg.close()}),el('h3',{textContent:'بطاقات بالذكاء'}),el('div',{style:'display:grid;gap:8px'},el('label',{},'من ',src),fileBox,num,go,note),out);
 dlg.onclose=()=>dlg.remove();document.body.append(dlg);dlg.showModal()};
})();
