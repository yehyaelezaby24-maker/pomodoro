(()=>{
const $=i=>document.getElementById(i),el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e};
/* التحديث: النسخة الجديدة بتنزل كلها في الخلفية، وبتشتغل لما الطالب يدوس، أو أول ما يفتح التطبيق تاني */
const VER='app-v40',swc=navigator.serviceWorker;let asked=false;
const newBar=()=>{if(!$('newver'))document.body.append(el('button',{type:'button',id:'newver',textContent:'فيه نسخة جديدة. دوس للتحديث',onclick:()=>updateNow()}))};
window.updateNow=async()=>{window.E?.flush?.();const r=await swc?.getRegistration();if(r?.waiting){asked=true;r.waiting.postMessage('go')}else location.reload()};
if(swc){const had=!!swc.controller,watch=(r,w)=>{const hit=()=>{if(w.state==='installed')setTimeout(()=>{if(r.waiting===w&&swc.controller)newBar()},1500)};hit();w.addEventListener('statechange',hit)};
 swc.register('sw.js',{updateViaCache:'none'}).then(r=>{if(r.waiting)watch(r,r.waiting);r.addEventListener('updatefound',()=>r.installing&&watch(r,r.installing));document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})})}).catch(()=>{});
 swc.addEventListener('controllerchange',()=>{if(asked)return location.reload();if(!had||!swc.controller)return;const ch=new MessageChannel;ch.port1.onmessage=e=>{if(e.data!==VER)newBar()};swc.controller.postMessage('v',[ch.port2])})}
/* أدعية وأحاديث */
const box=el('div',{id:'xlist'}),tabs=el('div',{className:'row'});$('vdua').append(el('h2',{textContent:'أدعية وأحاديث'}),tabs,box);
fetch('lib.json').then(r=>r.json()).then(D=>Object.keys(D).forEach(k=>tabs.append(el('button',{textContent:k,onclick:()=>box.replaceChildren(...D[k].map(([t,s])=>el('article',{className:'xc'},el('p',{textContent:t}),el('small',{textContent:s}))))})))).catch(()=>{});
/* تنبيهات الصلاة في تقويم الموبايل */
$('vprayer').append(el('button',{textContent:'ضيف صلوات ٣٠ يوم لتقويم الموبايل',onclick(){
 const c=place();if(!c)return toast('اختار مدينتك الأول.');const z=d=>d.toISOString().replace(/[-:]|\.\d+/g,''),L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//mozakra//AR'];
 for(let i=0;i<30;i++){const d=new Date();d.setDate(d.getDate()+i);const p=timesOn(c,d);
  for(const k in names)L.push('BEGIN:VEVENT','UID:'+k+z(p[k])+'@mozakra','DTSTAMP:'+z(new Date()),'DTSTART:'+z(p[k]),'DURATION:PT10M','SUMMARY:صلاة '+names[k],'BEGIN:VALARM','TRIGGER:PT0S','ACTION:DISPLAY','DESCRIPTION:حان وقت '+names[k],'END:VALARM','END:VEVENT')}
 L.push('END:VCALENDAR');el('a',{href:URL.createObjectURL(new Blob([L.join('\r\n')],{type:'text/calendar'})),download:'prayers.ics'}).click()}}));
/* تجهيز الملفات للمساعد (المحادثة نفسها في easy-ai.js) */
const btn=(t,f,c='')=>el('button',{type:'button',textContent:t,onclick:f,className:c});
const TXT=/\.(txt|md|csv|json|html?|js|py|c|cpp|java|sql)$/i,OFF=/\.(docx|pptx)$/i,BIN={pdf:'application/pdf',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',heic:'image/heic'};
const zipLib=()=>window.JSZip?Promise.resolve():new Promise((ok,no)=>document.head.append(el('script',{src:'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js',onload:ok,onerror:()=>no(Error('محتاج نت أول مرة علشان تقرا ملفات Word وPowerPoint.'))})));
const office=async b=>{await zipLib();const z=await JSZip.loadAsync(b),names=Object.keys(z.files).filter(n=>/^(word\/document|ppt\/slides\/slide\d+)\.xml$/.test(n)).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
 let t='';for(const n of names)t+=(await z.files[n].async('string')).replace(/<\/(w|a):p>/g,'\n').replace(/<[^>]+>/g,'')+'\n';return new DOMParser().parseFromString(t,'text/html').body.textContent};
const part=async([b,name])=>{const ext=name.split('.').pop().toLowerCase();if(OFF.test(name))return{text:'ملف '+name+':\n'+(await office(b)).slice(0,200000)};
 if(TXT.test(name))return{text:'ملف '+name+':\n'+(await b.text()).slice(0,200000)};return{inline_data:{mime_type:BIN[ext]||b.type,data:await b64(b)}}};
window.aiPart=part;
const b64=blob=>new Promise(r=>{const x=new FileReader();x.onload=()=>r(x.result.split(',')[1]);x.readAsDataURL(blob)});
const viewer=()=>$('fbody').closest('dialog');
const openAI=()=>{if(viewer().open){const top=$('fbody').getBoundingClientRect().top,pg=[...$('fdoc').querySelectorAll('canvas[data-n]')].find(c=>c.getBoundingClientRect().bottom>top+80),t=$('fdoc').innerText;
  window.aiShot=pg?['صفحة '+pg.dataset.n+' من الملف',{inline_data:{mime_type:'image/jpeg',data:pg.toDataURL('image/jpeg',.8).split(',')[1]}}]:t.trim()?['الملف المفتوح',{text:t.slice(0,30000)}]:null}
 document.querySelectorAll('dialog[open]').forEach(d=>d.close());location.hash='ai'};
window.openAI=openAI;
$('fbody').before(btn('اسأل المساعد عن الصفحة دي',openAI,'askfile'));
})();
