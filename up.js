(()=>{
const $=i=>document.getElementById(i),el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e};
const ls=localStorage,get=(k,d)=>{try{return JSON.parse(ls.getItem(k))??d}catch(e){return d}},put=(k,v)=>{try{ls.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const P={
 gemini:['Google Gemini (يقرا PDF وصور)','https://aistudio.google.com/apikey'],
 groq:['Groq (سريع جدًا)','https://console.groq.com/keys','https://api.groq.com/openai/v1'],
 openrouter:['OpenRouter (موديلات مجانية)','https://openrouter.ai/keys','https://openrouter.ai/api/v1'],
 cerebras:['Cerebras','https://cloud.cerebras.ai','https://api.cerebras.ai/v1'],
 mistral:['Mistral','https://console.mistral.ai/api-keys','https://api.mistral.ai/v1']};
let cur=get('aiProv','gemini');const keys=get('aiKeys',{});
if(ls.getItem('aiKey')&&!keys[cur])keys[cur]=ls.getItem('aiKey');
const auth=(p,k)=>p==='gemini'?{'x-goog-api-key':k}:{Authorization:'Bearer '+k};
const models=async(p,k)=>{const r=await fetch(p==='gemini'?'https://generativelanguage.googleapis.com/v1beta/models':P[p][2]+(p==='openrouter'?'/key':'/models'),{headers:auth(p,k)});if(!r.ok)throw Error('المفتاح مش شغال ('+r.status+')');
 if(p==='gemini')return[];if(p==='openrouter')return['openrouter/free'];
 return (await r.json()).data.map(m=>m.id).filter(id=>!/whisper|tts|guard|embed|ocr|moderat|orpheus|voxtral/i.test(id))};
/* كل طلبات الذكاء بتعدي من هنا */
const toMsgs=contents=>contents.map(c=>{const parts=c.parts.map(x=>{if(x.text!=null)return{type:'text',text:x.text};const d=x.inline_data;if(d.mime_type.startsWith('image/'))return{type:'image_url',image_url:{url:`data:${d.mime_type};base64,${d.data}`}};if(d.mime_type==='text/plain')return{type:'text',text:new TextDecoder().decode(Uint8Array.from(atob(d.data),h=>h.charCodeAt(0)))};throw Error('ملفات PDF بتشتغل مع Gemini بس، غيّر المزوّد.')});
  return{role:c.role==='model'?'assistant':'user',content:parts.every(x=>x.type==='text')?parts.map(x=>x.text).join('\n\n'):parts}});
 window.aiFetch=async(url,o)=>{if(cur==='gemini')return fetch(url,o);
 const messages=toMsgs(JSON.parse(o.body).contents);
 const r=await fetch(P[cur][2]+'/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',...auth(cur,keys[cur])},body:JSON.stringify({model:get('aiModel:'+cur,''),messages})}),j=await r.json();
 return{ok:r.ok,status:r.status,json:async()=>r.ok?{candidates:[{content:{parts:[{text:j.choices[0].message.content||''}]}}]}:{error:{message:j.error?.message||j.message||String(r.status)}}}};
/* رد المساعد بيتكتب حتة حتة */
window.aiStream=async(contents,on)=>{const g=cur==='gemini',sys='انت مساعد مذاكرة بتدردش مع الطالب بالعربي المصري. رد طبيعي ومختصر على قد السؤال، وافتكر الكلام اللي فات.';
 const r=await fetch(g?'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:streamGenerateContent?alt=sse':P[cur][2]+'/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',...auth(cur,g?ls.getItem('aiKey'):keys[cur])},body:JSON.stringify(g?{systemInstruction:{parts:[{text:sys}]},contents}:{model:get('aiModel:'+cur,''),stream:true,messages:[{role:'system',content:sys},...toMsgs(contents)]})});
 if(!r.ok){if(r.status===429)throw Error('خلصت الحصة المجانية دلوقتي، جرّب بعد شوية.');const j=await r.json().catch(()=>({}));throw Error(j.error?.message||r.status)}
 const rd=r.body.getReader(),dec=new TextDecoder();let buf='';
 for(;;){const{value,done}=await rd.read();buf+=dec.decode(value,{stream:!done});const lines=buf.split('\n');buf=done?'':lines.pop();
  for(const l of lines){if(!l.startsWith('data:'))continue;try{const j=JSON.parse(l.slice(5));const t=g?j.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join(''):j.choices?.[0]?.delta?.content;if(t)on(t)}catch(e){}}
  if(done)break}};
/* إعدادات المزوّدين */
const box=document.querySelector('#vset .aisetup'),note=el('p'),link=el('a',{target:'_blank',rel:'noopener'}),key=el('input',{type:'password',dir:'ltr',placeholder:'الصق المفتاح'}),model=el('select',{onchange(){put('aiModel:'+cur,this.value)}});
const sel=el('select',{onchange(){cur=this.value;put('aiProv',cur);show()}},...Object.entries(P).map(([v,a])=>new Option(a[0],v)));
const show=async()=>{sel.value=cur;link.href=P[cur][1];link.textContent='هات مفتاح مجاني ↗';key.value='';const k=keys[cur];k?ls.setItem('aiKey',k):ls.removeItem('aiKey');note.textContent=k?'✅ متفعّل':'لسه مش متفعّل';model.hidden=true;
 if($('vai')){const c=$('vai').children;c[0].hidden=!!k;c[1].hidden=!k}
 if(k&&cur!=='gemini')try{const p=cur,list=await models(p,k);if(p!==cur)return;let m=get('aiModel:'+p);if(!list.includes(m))m=list.find(x=>/70b|gpt-oss-120|small-latest/i.test(x))||list[0];put('aiModel:'+p,m);model.replaceChildren(...list.map(x=>new Option(x,x)));model.value=m;model.hidden=false}catch(e){note.textContent=e.message}};
const save=async()=>{const k=key.value.trim();if(!k)return note.textContent='الصق المفتاح الأول';note.textContent='بتأكد…';try{await models(cur,k)}catch(e){return note.textContent=e.message}keys[cur]=k;if(!put('aiKeys',keys))return note.textContent='المتصفح مش راضي يحفظ';show()};
box?.classList.add('prov');box?.replaceChildren(el('h2',{textContent:'المساعد الذكي'}),sel,link,key,el('button',{textContent:'احفظ المفتاح',onclick:save}),model,el('button',{textContent:'امسح المفتاح',onclick(){delete keys[cur];put('aiKeys',keys);show()}}),note);
show();
/* شكل الردود: تنسيق ونسخ وقراءة */
const md=t=>t.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c])).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/`([^`\n]+)`/g,'<code>$1</code>').split('\n').map(l=>/^#+ /.test(l)?`<h4>${l.replace(/^#+ /,'')}</h4>`:/^\s*[-*•] /.test(l)?`<ul><li>${l.replace(/^\s*[-*•] /,'')}</li></ul>`:l.trim()?`<p>${l}</p>`:'').join('').replace(/<\/ul><ul>/g,'');
const out=$('aiout'),dress=()=>out.querySelectorAll('.msg.model>div:first-child:not(.md)').forEach(d=>{const raw=d.textContent;d.className='md';d.dir='auto';d.innerHTML=md(raw);
 d.parentNode.append(el('button',{textContent:'انسخ',onclick(){navigator.clipboard.writeText(raw);this.textContent='اتنسخ ✓'}}),el('button',{textContent:'🔊 اسمع',onclick(){const s=speechSynthesis;if(s.speaking)return s.cancel();s.speak(Object.assign(new SpeechSynthesisUtterance(raw.replace(/[*#`]/g,'')),{lang:'ar-EG'}))}}))});
if(out){new MutationObserver(dress).observe(out,{childList:true});dress()}
const chips=document.querySelector('.aichips');
[['امتحنّي','اسألني سؤال واحد في المرة، واستنى إجابتي وصححها قبل اللي بعده.'],['خطة مذاكرة','اعمل خطة مذاكرة على جلسات ٢٥ دقيقة للمحتوى ده.'],['أهم الأسئلة','إيه أهم الأسئلة المتوقعة في الامتحان من المحتوى ده؟']].forEach(([n,p])=>chips?.append(el('button',{type:'button',textContent:n,onclick(){const q=chips.parentNode.querySelector('textarea');q.value=q.value.trim()?p+' الموضوع: '+q.value.trim():p;q.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}))}})));
})();
