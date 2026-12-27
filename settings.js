(()=>{
const $=i=>document.getElementById(i),el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e};
const get=k=>localStorage.getItem(k),set=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const block=(title,...c)=>el('div',{className:'sblock'},el('h2',{textContent:title}),...c),btn=(t,f)=>el('button',{type:'button',textContent:t,onclick:f});
const select=(opts,value,change)=>{const s=el('select',{},...opts.map(([v,t])=>new Option(t,v)));s.value=value;s.onchange=()=>change(s.value);return s};
const main=document.querySelector('main'),zoom=v=>{main.style.zoom=v;set('zoom',v)};zoom(get('zoom')||1);
const start=['notes','lectures'].includes(get('start'))?'mudawen':get('start');if(!location.hash&&start)location.hash=start;
const city=select([...$('city').options].map(o=>[o.value,o.text]),$('city').value,v=>{$('city').value=v;$('city').dispatchEvent(new Event('change'))});
$('city').addEventListener('change',()=>city.value=$('city').value);
let prompt;const info=el('p'),install=btn('ثبّت التطبيق',async()=>{if(prompt){prompt.prompt();prompt=null}else info.textContent='من قائمة المتصفح اختار "Add to Home Screen" أو "تثبيت التطبيق".'});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e});
const space=el('p');const measure=async()=>{const e=await navigator.storage?.estimate?.();if(e)space.textContent=`المساحة المستخدمة: ${(e.usage/1048576).toFixed(1)} ميجا`};measure();addEventListener('hashchange',measure);
$('vset').append(
 block('حجم العرض',select([['0.9','صغير'],['1','عادي'],['1.15','كبير'],['1.3','أكبر']],get('zoom')||'1',zoom)),
 block('مدينة مواقيت الصلاة',city),
 block('التطبيق يفتح على',select([['','المؤقت'],['adhkar','الأذكار'],['quran','المصحف'],['mudawen','مدوّن'],['uni','النهارده'],['courses','موادي']],start||'',v=>set('start',v))),
 block('التطبيق',install,btn('حدّث لآخر نسخة',async()=>{if(!navigator.onLine)return info.textContent='محتاج إنترنت علشان تحدّث.';for(const k of await caches?.keys?.()||[])await caches.delete(k);await(await navigator.serviceWorker?.getRegistration())?.update();location.reload()}),info,space));
})();
