(()=>{
const $=i=>document.getElementById(i),el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e};
if('serviceWorker' in navigator){const sw=navigator.serviceWorker,had=!!sw.controller;
sw.register('sw.js',{updateViaCache:'none'}).then(r=>document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})})).catch(()=>{});
if(had)sw.addEventListener('controllerchange',()=>{if(performance.now()<8000)location.reload();else document.body.append(el('button',{id:'newver',textContent:'فيه نسخة جديدة، دوس للتحديث',onclick:()=>location.reload()}))},{once:true})}
/* أدعية وأحاديث */
const box=el('div',{id:'xlist'}),tabs=el('div',{className:'row'});$('vdua').append(el('h2',{textContent:'أدعية وأحاديث'}),tabs,box);
fetch('lib.json').then(r=>r.json()).then(D=>Object.keys(D).forEach(k=>tabs.append(el('button',{textContent:k,onclick:()=>box.replaceChildren(...D[k].map(([t,s])=>el('article',{className:'xc'},el('p',{textContent:t}),el('small',{textContent:s}))))}))));
/* تنبيهات الصلاة في تقويم الموبايل */
$('vprayer').append(el('button',{textContent:'ضيف صلوات ٣٠ يوم لتقويم الموبايل',onclick(){
 const c=cities[$('city').value],z=d=>d.toISOString().replace(/[-:]|\.\d+/g,''),L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//mozakra//AR'];
 for(let i=0;i<30;i++){const d=new Date();d.setDate(d.getDate()+i);const p=new adhan.PrayerTimes(new adhan.Coordinates(c[1],c[2]),d,adhan.CalculationMethod.Egyptian());
  for(const k in names)L.push('BEGIN:VEVENT','UID:'+k+z(p[k])+'@mozakra','DTSTAMP:'+z(new Date()),'DTSTART:'+z(p[k]),'DURATION:PT10M','SUMMARY:صلاة '+names[k],'BEGIN:VALARM','TRIGGER:PT0S','ACTION:DISPLAY','DESCRIPTION:حان وقت '+names[k],'END:VALARM','END:VEVENT')}
 L.push('END:VCALENDAR');el('a',{href:URL.createObjectURL(new Blob([L.join('\r\n')],{type:'text/calendar'})),download:'prayers.ics'}).click()}}));
/* المساعد: محادثة، والمفتاح مرة واحدة */
const btn=(t,f,c='')=>el('button',{type:'button',textContent:t,onclick:f,className:c});
const URLS='https://generativelanguage.googleapis.com/v1beta/models';
const key=el('input',{type:'password',placeholder:'الصق مفتاح Gemini هنا',dir:'ltr'}),note=el('p');
const setup=el('div',{className:'aisetup'},el('h2',{textContent:'المساعد الذكي'}),note,el('a',{href:'https://aistudio.google.com/apikey',target:'_blank',textContent:'هات مفتاح مجاني من هنا'}),key,btn('احفظ المفتاح',async()=>{
 const k=key.value.trim();if(!k)return note.textContent='الصق المفتاح الأول.';note.textContent='بتأكد من المفتاح…';
 try{const r=await fetch(URLS,{headers:{'x-goog-api-key':k}});if([400,401,403].includes(r.status))return note.textContent='المفتاح مش شغال، انسخه تاني.'}catch(e){}
 try{localStorage.setItem('aiKey',k)}catch(e){return note.textContent='المتصفح مش راضي يحفظ. افتح التطبيق من لينك GitHub Pages مش من الملفات.'}
 key.value=note.textContent='';navigator.storage?.persist?.();screen()},'go'),btn('امسح المفتاح',()=>{localStorage.removeItem('aiKey');screen()}));
const gate=el('div',{className:'aisetup'},el('p',{textContent:'المساعد محتاج مفتاح مجاني، بتكتبه مرة واحدة في الإعدادات.'}),btn('افتح الإعدادات',()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());location.hash='look';setup.scrollIntoView()},'go'));
/* صفحة المساعد: محادثة لكل نوت أو محاضرة */
let src='',snap=null,busy=false,H=[],files=[];
const get=k=>{try{return JSON.parse(localStorage.getItem(k))||[]}catch(e){return[]}},store=()=>{try{localStorage.setItem('aiChat:'+src,JSON.stringify(H=H.slice(-20)))}catch(e){}};
const viewer=()=>$('fbody').closest('dialog');
const found=()=>src.startsWith('n:')?notes.find(n=>'n:'+n.at===src||n.aid===src):window.lecAPI?.all().find(x=>'l:'+x.id===src);
const nid=n=>n.aid||(n.aid='n:'+n.at,keep(),n.aid);
const filesDB=()=>new Promise(ok=>{const r=indexedDB.open('pomoFiles',1);r.onupgradeneeded=()=>r.result.createObjectStore('f',{keyPath:'id'});r.onsuccess=()=>{const q=r.result.transaction('f').objectStore('f').getAll();q.onsuccess=()=>{ok(q.result);r.result.close()}};r.onerror=()=>ok([])});
const pick=el('select',{className:'aipick',onchange(){choose(this.value)}}),flist=el('div',{className:'aifiles'}),use=el('input',{type:'checkbox'}),what=el('span'),ctx=el('label',{className:'aictx'},use,what);
const log=el('div',{id:'aiout'}),q=el('textarea',{rows:1,placeholder:'اسأل أي حاجة…',onkeydown(e){if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();ask()}}});
const f=el('input',{type:'file',accept:'application/pdf,image/*,text/plain',hidden:true,onchange(){clip.textContent=f.files[0]?'📎✓':'📎'}}),clip=btn('📎',()=>f.click());
const choose=async v=>{src=v;pick.value=v;H=get('aiChat:'+src);files=[];flist.replaceChildren();draw();
 if(!v.startsWith('l:'))return;const all=(await filesDB()).filter(x=>'l:'+x.lec===v&&/\.(pdf|png|jpe?g|webp|txt)$/i.test(x.name));if(src!==v)return;
 flist.replaceChildren(...all.map(x=>el('label',{},el('input',{type:'checkbox',onchange(){files=this.checked?[...files,x]:files.filter(y=>y!==x)}}),el('span',{textContent:x.name}))))};
const fill=()=>{const group=(label,list)=>el('optgroup',{label},...list);
 pick.replaceChildren(new Option('سؤال عام (من غير محاضرة)',''),group('المحاضرات',(window.lecAPI?.all()||[]).map(x=>new Option('🎓 '+x.name,'l:'+x.id))),group('النوتس',notes.map(n=>new Option('📄 '+(n.title||'بدون عنوان'),nid(n)))))};
const toNote=t=>{let n=found();if(src.startsWith('l:')&&n)window.lecAPI.add(n.id,t);else{if(!n){n={title:'من المساعد',body:'',items:[],pin:false,at:Date.now()};notes.push(n)}n.body+=(n.body?'\n':'')+t;n.at=n.at||Date.now();if(typeof openNote!=='undefined'&&openNote===n)$('nbody').value=n.body;keep();listNotes()}};
const draw=()=>{log.replaceChildren(...(H.length?H.map(m=>{const b=el('div',{className:'msg '+m.r},el('div',{textContent:m.t}));if(m.r==='model')b.append(btn(src.startsWith('l:')?'احفظ في المحاضرة':'احفظ في النوت',function(){toNote(m.t);this.textContent='اتحفظ ✓';this.disabled=true}));return b}):[el('p',{className:'aihint',textContent:'اسأل أي سؤال على طول. ولو عايزه يقرا من محاضرة أو نوت، اختارها من فوق.'})]));log.scrollTop=log.scrollHeight};
const b64=blob=>new Promise(r=>{const x=new FileReader();x.onload=()=>r(x.result.split(',')[1]);x.readAsDataURL(blob)});
const ask=async()=>{const k=localStorage.getItem('aiKey'),text=q.value.trim();if(!text||busy)return;busy=true;const at=src;
 const file=f.files[0],item=found();H.push({r:'user',t:text});q.value='';draw();const wait=el('div',{className:'msg model',textContent:'بيكتب…'});log.append(wait);
 try{const contents=H.slice(-10).map(m=>({role:m.r,parts:[{text:m.t}]}));while(contents[0].role!=='user')contents.shift();const parts=contents.at(-1).parts;
  if(item){const body=src.startsWith('l:')?item.notes:item.body+(item.table?'\n'+item.table.map(r=>r.join(' | ')).join('\n'):'');parts.push({text:`عنوان: ${item.name||item.title}\nالنوتس:\n${(body||'').slice(0,30000)}`})}
  if(snap&&use.checked)parts.push(snap[1]);
  const blobs=[...files.map(x=>[x.blob,x.name]),...(file?[[file,file.name]]:[])];if(blobs.reduce((n,[b])=>n+b.size,0)>14e6)throw Error('الملفات أكبر من ١٤ ميجا، اختار أقل.');
  for(const[b,name]of blobs){const ext=name.split('.').pop().toLowerCase();parts.push({inline_data:{mime_type:b.type||{pdf:'application/pdf',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp'}[ext]||'text/plain',data:await b64(b)}})}
  const r=await aiFetch(URLS+'/gemini-3.5-flash-lite:generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':k},body:JSON.stringify({contents})}),j=await r.json();
  if(!r.ok)throw Error(r.status===429?'خلصت الحصة المجانية دلوقتي، جرّب بعد شوية.':j.error?.message||r.status);
  const reply={r:'model',t:j.candidates[0].content.parts.map(p=>p.text||'').join('')};
  if(src===at){H.push(reply);store();draw()}else{try{localStorage.setItem('aiChat:'+at,JSON.stringify([...get('aiChat:'+at),{r:'user',t:text},reply]))}catch(e){}}f.value='';clip.textContent='📎'}
 catch(e){if(src===at){H.pop();draw();q.value=text;log.append(el('p',{className:'aihint',textContent:'ما نفعش: '+e.message}))}}
 busy=false};
const chips=el('div',{className:'aichips'},...['لخّص في نقط','اعمل 5 أسئلة مع الإجابات','اشرح ببساطة','حوّل لكروت بصيغة سؤال :: إجابة'].map(t=>btn(t,()=>{q.value=q.value.trim()?t+': '+q.value.trim():t;ask()})));
const chat=el('div',{className:'aichat'},el('div',{className:'aibar'},pick,btn('محادثة جديدة',()=>{H=[];store();draw()})),flist,log,chips,ctx,el('div',{className:'aibar'},clip,q,btn('ابعت',ask,'go'),f));
const page=el('section',{id:'vai',className:'card',hidden:true},gate,chat);
$('vset').prepend(setup);
const screen=()=>{const on=!!localStorage.getItem('aiKey');gate.hidden=on;chat.hidden=!on;note.textContent=on?'✅ المساعد متفعّل على الجهاز ده.':'لسه مش متفعّل.'};
screen();document.querySelector('main').append(page);views.ai=page;titles.ai='المساعد';
const nav=el('a',{href:'#ai'},el('i',{textContent:'✨'}),'المساعد');document.querySelector('nav a').after(nav);
/* لما تيجي من صفحة تانية، المساعد يعرف انت كنت فين */
const enter=(from,shot)=>{screen();fill();const text=(label,t)=>t&&t.trim()?[label,{text:label+':\n'+t.slice(0,30000)}]:null;
 let want='';snap=shot||null;
 if(from==='notes'&&!$('editor').hidden&&openNote)want=nid(openNote),fill();
 if(from==='lectures'&&window.lecAPI?.current())want='l:'+window.lecAPI.current();
 if(from==='quran')snap=text('السورة المفتوحة',$('ayat').textContent);
 if(from==='adhkar')snap=text('الأذكار المفتوحة',$('apage')?.textContent);
 ctx.hidden=!snap;use.checked=!!snap;if(snap)what.textContent=' يقرا '+snap[0];choose([...pick.options].some(o=>o.value===want)?want:'')};
let shot=null;addEventListener('hashchange',e=>{if(location.hash==='#ai'){enter(new URL(e.oldURL).hash.slice(1),shot);shot=null}});
const openAI=()=>{if(viewer().open){const top=$('fbody').getBoundingClientRect().top,pg=[...$('fdoc').querySelectorAll('canvas[data-n]')].find(c=>c.getBoundingClientRect().bottom>top+80),t=$('fdoc').innerText;
  shot=pg?['صفحة '+pg.dataset.n+' من الملف',{inline_data:{mime_type:'image/jpeg',data:pg.toDataURL('image/jpeg',.8).split(',')[1]}}]:t.trim()?['الملف المفتوح',{text:t.slice(0,30000)}]:null}
 document.querySelectorAll('dialog[open]').forEach(d=>d.close());location.hash='ai'};
document.body.append(el('button',{id:'aifab',textContent:'✨ المساعد',onclick:openAI}));
$('fbody').before(btn('✨ اسأل المساعد عن الصفحة دي',openAI,'askfile'));
if(location.hash==='#ai'){route();setTimeout(()=>enter(''),600)}
})();
