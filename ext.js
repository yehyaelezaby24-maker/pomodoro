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
/* المساعد: Gemini المجاني بمفتاحك */
const key=el('input',{type:'password',placeholder:'مفتاح Gemini المجاني',value:localStorage.getItem('aiKey')||''}),
q=el('textarea',{rows:3,placeholder:'اسأل، أو قول: لخّص النوت / اعمل أسئلة على الملف'}),
use=el('input',{type:'checkbox',checked:true}),f=el('input',{type:'file',accept:'application/pdf,image/*,text/plain'}),
out=el('div',{id:'aiout'}),send=el('button',{textContent:'ابعت'}),add=el('button',{textContent:'ضيف الرد في نوت',hidden:true}),
dlg=el('dialog',{id:'aidlg'},el('button',{textContent:'✕ اقفل',onclick:()=>dlg.close()}),key,
 el('a',{href:'https://aistudio.google.com/apikey',target:'_blank',textContent:'هات مفتاح مجاني من هنا'}),out,q,
 el('label',{},use,' ابعت النوت المفتوحة مع السؤال'),f,send,add);
document.body.append(dlg,el('button',{id:'aifab',textContent:'✨ المساعد',onclick:()=>dlg.showModal()}));
/* المفتاح مرة واحدة */
const help=key.nextElementSibling,save=el('button',{textContent:'احفظ المفتاح'}),change=el('button',{textContent:'غيّر المفتاح'});
const saved=on=>{key.hidden=help.hidden=save.hidden=on;change.hidden=!on};
save.onclick=async()=>{const k=key.value.trim();if(!k)return out.textContent='الصق المفتاح الأول.';out.textContent='بتأكد من المفتاح…';
 try{const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models',{headers:{'x-goog-api-key':k}});if([400,401,403].includes(r.status))return out.textContent='المفتاح مش شغال، انسخه تاني.'}catch(e){}
 try{localStorage.setItem('aiKey',k)}catch(e){return out.textContent='المتصفح مش راضي يحفظ المفتاح.'}
 key.value=k;navigator.storage?.persist?.();saved(true);out.textContent='اتحفظ. مش هتحتاج تكتبه تاني على الجهاز ده.'};
change.onclick=()=>{saved(false);key.value='';key.focus()};
help.after(save,change);saved(!!key.value);
const note=()=>!$('editor').hidden?$('nbody'):!$('lone').hidden?$('lnotes'):null;
send.onclick=async()=>{
 if(!key.value||!q.value.trim())return out.textContent=key.value?'اكتب السؤال الأول.':'احفظ المفتاح الأول.';
 send.disabled=true;out.textContent='بيفكر…';
 try{const parts=[{text:q.value}],n=use.checked&&note();if(n&&n.value)parts.push({text:'النوت:\n'+n.value});
  const file=f.files[0];if(file){if(file.size>14e6)throw Error('الملف أكبر من ١٤ ميجا');
   const url=await new Promise(r=>{const x=new FileReader();x.onload=()=>r(x.result);x.readAsDataURL(file)});
   parts.push({inline_data:{mime_type:file.type||'text/plain',data:url.split(',')[1]}})}
  const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key.value.trim()},body:JSON.stringify({contents:[{parts}]})}),j=await r.json();
  if(!r.ok)throw Error(j.error?.message||r.status);
  out.textContent=j.candidates[0].content.parts.map(p=>p.text||'').join('');add.hidden=false}
 catch(e){out.textContent='ما نفعش: '+e.message}
 send.disabled=false};
add.onclick=()=>{let n=note();if(!n){location.hash='notes';$('new').click();n=$('nbody')}n.value=(n.value?n.value+'\n':'')+out.textContent;n.dispatchEvent(new Event('input'));dlg.close()};
})();
