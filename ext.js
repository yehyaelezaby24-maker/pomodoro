(()=>{
const $=i=>document.getElementById(i),el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e};
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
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
const URLS='https://generativelanguage.googleapis.com/v1beta/models',load=()=>{try{return JSON.parse(localStorage.getItem('aiChat'))||[]}catch(e){return[]}};
let H=load(),busy=false;const store=()=>{try{localStorage.setItem('aiChat',JSON.stringify(H=H.slice(-20)))}catch(e){}};
const key=el('input',{type:'password',placeholder:'الصق مفتاح Gemini هنا',dir:'ltr'}),note=el('p');
const setup=el('div',{className:'aisetup'},el('h2',{textContent:'المساعد الذكي'}),note,el('a',{href:'https://aistudio.google.com/apikey',target:'_blank',textContent:'هات مفتاح مجاني من هنا'}),key,btn('احفظ المفتاح',async()=>{
 const k=key.value.trim();if(!k)return note.textContent='الصق المفتاح الأول.';note.textContent='بتأكد من المفتاح…';
 try{const r=await fetch(URLS,{headers:{'x-goog-api-key':k}});if([400,401,403].includes(r.status))return note.textContent='المفتاح مش شغال، انسخه تاني.'}catch(e){}
 try{localStorage.setItem('aiKey',k)}catch(e){return note.textContent='المتصفح مش راضي يحفظ. افتح التطبيق من لينك GitHub Pages مش من الملفات.'}
 key.value=note.textContent='';navigator.storage?.persist?.();screen()},'go'),btn('امسح المفتاح',()=>{localStorage.removeItem('aiKey');screen()}));
const gate=el('div',{className:'aisetup'},el('p',{textContent:'المساعد محتاج مفتاح مجاني، بتكتبه مرة واحدة في الإعدادات.'}),btn('افتح الإعدادات',()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());location.hash='look';setup.scrollIntoView()},'go'));
const log=el('div',{id:'aiout'}),q=el('textarea',{rows:1,placeholder:'اسأل أي حاجة…',onkeydown(e){if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();ask()}}});
const f=el('input',{type:'file',accept:'application/pdf,image/*,text/plain',hidden:true,onchange(){clip.textContent=f.files[0]?'📎✓':'📎'}}),clip=btn('📎',()=>f.click()),use=el('input',{type:'checkbox',checked:true}),what=el('span'),ctx=el('label',{className:'aictx'},use,what);
const viewer=()=>$('fbody').closest('dialog');
/* الحاجة المفتوحة قدامك دلوقتي */
const context=()=>{
 if(viewer().open){const top=$('fbody').getBoundingClientRect().top,pg=[...$('fdoc').querySelectorAll('canvas[data-n]')].find(c=>c.getBoundingClientRect().bottom>top+80);
  if(pg)return['صفحة '+pg.dataset.n+' من الملف',()=>({inline_data:{mime_type:'image/jpeg',data:pg.toDataURL('image/jpeg',.8).split(',')[1]}})];
  const t=$('fdoc').innerText;return t.trim()?['الملف المفتوح',()=>({text:t.slice(0,30000)})]:null}
 const v=location.hash.slice(1),m={notes:['النوت المفتوحة',!$('editor').hidden&&$('nbody').value],lectures:['نوتس المحاضرة',!$('lone').hidden&&$('lnotes').value],quran:['السورة المفتوحة',$('ayat').offsetParent&&$('ayat').innerText],adhkar:['الأذكار المفتوحة',$('apage')?.offsetParent&&$('apage').innerText]}[v];
 return m&&m[1]?[m[0],()=>({text:m[0]+':\n'+m[1].slice(0,30000)})]:null};
const toNote=t=>{let n=!$('editor').hidden?$('nbody'):!$('lone').hidden?$('lnotes'):null;if(!n){location.hash='notes';$('new').click();n=$('nbody')}n.value=(n.value?n.value+'\n':'')+t;n.dispatchEvent(new Event('input'));dlg.close();if(viewer().open)viewer().close()};
const draw=()=>{log.replaceChildren(...(H.length?H.map(m=>{const b=el('div',{className:'msg '+m.r},el('div',{textContent:m.t}));if(m.r==='model')b.append(btn('ضيف الرد في نوت',()=>toNote(m.t)));return b}):[el('p',{className:'aihint',textContent:'اسأل عن المحاضرة أو النوت المفتوحة، أو ارفق ملف.'})]));log.scrollTop=log.scrollHeight};
const ask=async()=>{const k=localStorage.getItem('aiKey'),text=q.value.trim();if(!text||busy)return;busy=true;
 const c=use.checked&&context(),file=f.files[0];H.push({r:'user',t:text});q.value='';draw();const wait=el('div',{className:'msg model',textContent:'بيكتب…'});log.append(wait);
 try{const contents=H.slice(-10).map(m=>({role:m.r,parts:[{text:m.t}]}));while(contents[0].role!=='user')contents.shift();const parts=contents.at(-1).parts;if(c)parts.push(c[1]());
  if(file){if(file.size>14e6)throw Error('الملف أكبر من ١٤ ميجا');const url=await new Promise(r=>{const x=new FileReader();x.onload=()=>r(x.result);x.readAsDataURL(file)});parts.push({inline_data:{mime_type:file.type||'text/plain',data:url.split(',')[1]}})}
  const r=await fetch(URLS+'/gemini-3.5-flash-lite:generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':k},body:JSON.stringify({contents})}),j=await r.json();
  if(!r.ok)throw Error(r.status===429?'خلصت الحصة المجانية دلوقتي، جرّب بعد شوية.':j.error?.message||r.status);
  H.push({r:'model',t:j.candidates[0].content.parts.map(p=>p.text||'').join('')});store();f.value='';clip.textContent='📎';draw()}
 catch(e){H.pop();draw();q.value=text;log.append(el('p',{className:'aihint',textContent:'ما نفعش: '+e.message}))}
 busy=false};
const chips=el('div',{className:'aichips'},...['لخّص في نقط','اعمل 5 أسئلة مع الإجابات','اشرح ببساطة','حوّل لكروت بصيغة سؤال :: إجابة'].map(t=>btn(t,()=>{q.value=t;ask()})));
const chat=el('div',{className:'aichat'},log,chips,ctx,el('div',{className:'aibar'},clip,q,btn('ابعت',ask,'go'),f));
const wipe=btn('محادثة جديدة',()=>{H=[];store();draw()});
const dlg=el('dialog',{id:'aidlg'},el('header',{},btn('✕',()=>dlg.close()),el('b',{textContent:'✨ المساعد'}),wipe),gate,chat);
$('vset').prepend(setup);
const screen=()=>{const on=!!localStorage.getItem('aiKey');gate.hidden=on;chat.hidden=wipe.hidden=!on;note.textContent=on?'✅ المساعد متفعّل على الجهاز ده.':'لسه مش متفعّل.'};
screen();
const openAI=()=>{screen();const c=context();ctx.hidden=!c;if(c)what.textContent=' يقرا '+c[0];dlg.showModal();draw()};
document.body.append(dlg,el('button',{id:'aifab',textContent:'✨ المساعد',onclick:openAI}));
$('fbody').before(btn('✨ اسأل المساعد عن الصفحة دي',openAI,'askfile'));
})();
