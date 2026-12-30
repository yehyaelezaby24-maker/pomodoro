/* مزوّدين الذكاء: المفتاح، الموديل، وكل طلب بيعدي من هنا */
(()=>{
const el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e};
const ls=localStorage,get=(k,d)=>{try{return JSON.parse(ls.getItem(k))??d}catch(e){return d}},put=(k,v)=>{try{ls.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const G='https://generativelanguage.googleapis.com/v1beta/models',M='gemini-3.5-flash-lite';
const P={
 gemini:['Google Gemini (يقرا PDF وصور)','https://aistudio.google.com/apikey'],
 groq:['Groq (سريع جدًا)','https://console.groq.com/keys','https://api.groq.com/openai/v1'],
 openrouter:['OpenRouter (موديلات مجانية)','https://openrouter.ai/keys','https://openrouter.ai/api/v1'],
 cerebras:['Cerebras','https://cloud.cerebras.ai','https://api.cerebras.ai/v1'],
 mistral:['Mistral','https://console.mistral.ai/api-keys','https://api.mistral.ai/v1']};
let cur=P[get('aiProv','gemini')]?get('aiProv','gemini'):'gemini';const keys=get('aiKeys',{})||{};
if(ls.getItem('aiKey')&&!keys[cur])keys[cur]=ls.getItem('aiKey');
const auth=(p,k)=>p==='gemini'?{'x-goog-api-key':k}:{Authorization:'Bearer '+k};
const fail=(status,msg)=>Object.assign(Error(msg||String(status)),{status});
const models=async(p,k)=>{const r=await fetch(p==='gemini'?G:P[p][2]+(p==='openrouter'?'/key':'/models'),{headers:auth(p,k)});if(!r.ok)throw fail(r.status);
 if(p==='gemini')return[];if(p==='openrouter')return['openrouter/free'];
 return (await r.json()).data.map(m=>m.id).filter(id=>!/whisper|tts|guard|embed|ocr|moderat|orpheus|voxtral/i.test(id))};
/* أي عطل بكلام مفهوم، ومعاه يعمل إيه */
window.aiWhy=e=>{const m=String(e?.message||e),s=e?.status;if(/[ء-ي]/.test(m))return m;
 return e?.name==='AbortError'?'وقّفت الرد.':!navigator.onLine||e instanceof TypeError||/failed to fetch|network|load failed/i.test(m)?'مفيش إنترنت. سؤالك وملفاتك محفوظين هنا.':s===429||/quota|exhausted/i.test(m)?'خلصت الأسئلة المجانية دلوقتي. جرّب بعد شوية.':[400,401,403].includes(s)&&/key|auth|credential|permission|denied/i.test(m)||s===401?'مفتاح المساعد مش شغال. غيّره من الإعدادات وابعت تاني.':s===413||/too large|exceeds/i.test(m)?'الملف كبير على المساعد. قسّمه أو ابعت الصفحات المهمة.':s>=500||/overload|unavailable/i.test(m)?'المساعد عليه ضغط دلوقتي. جرّب بعد دقيقة.':'حصلت مشكلة والرد ما وصلش. جرّب تاني.'};
const toMsgs=contents=>contents.map(c=>{const parts=c.parts.map(x=>{if(x.text!=null)return{type:'text',text:x.text};const d=x.inline_data;if(d.mime_type.startsWith('image/'))return{type:'image_url',image_url:{url:`data:${d.mime_type};base64,${d.data}`}};if(d.mime_type==='text/plain')return{type:'text',text:new TextDecoder().decode(Uint8Array.from(atob(d.data),h=>h.charCodeAt(0)))};throw Error('ملفات PDF بتشتغل مع Gemini بس. غيّر المزوّد من الإعدادات.')});
  return{role:c.role==='model'?'assistant':'user',content:parts.every(x=>x.type==='text')?parts.map(x=>x.text).join('\n\n'):parts}});
const bad=async r=>{const j=await r.json().catch(()=>({}));throw fail(r.status,j.error?.message||j.message)};
/* رد كامل مرة واحدة، والمطلوب بيانات منظمة */
window.aiJSON=async parts=>{if(!ls.getItem('aiKey'))throw Error('فعّل المساعد الأول بمفتاح مجاني من «المساعد».');
 const g=cur==='gemini',contents=[{role:'user',parts}],r=await fetch(g?`${G}/${M}:generateContent`:P[cur][2]+'/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',...auth(cur,g?ls.getItem('aiKey'):keys[cur])},body:JSON.stringify(g?{contents,generationConfig:{responseMimeType:'application/json'}}:{model:get('aiModel:'+cur,''),messages:toMsgs(contents)})});
 if(!r.ok)await bad(r);const j=await r.json(),t=g?(j.candidates?.[0]?.content?.parts||[]).map(p=>p.text||'').join(''):j.choices?.[0]?.message?.content||'';
 const i=t.search(/[[{]/),k=Math.max(t.lastIndexOf(']'),t.lastIndexOf('}'));try{return JSON.parse(t.slice(i,k+1))}catch(e){throw Error('الرد ما طلعش مظبوط. جرّب تاني.')}};
window.aiText=async prompt=>{let t='';await window.aiStream([{role:'user',parts:[{text:prompt}]}],d=>t+=d);if(!t)throw Error('المساعد ما ردش. جرّب تاني.');return t};
/* رد المساعد بيتكتب حتة حتة */
window.aiStream=async(contents,on,signal)=>{const g=cur==='gemini',sys='انت مساعد مذاكرة بتدردش مع الطالب بالعربي المصري. رد طبيعي ومختصر على قد السؤال، وافتكر الكلام اللي فات. لو معاك نوت أو ملف، اعتمد عليهم، ولو الإجابة مش فيهم قول كده.';
 const r=await fetch(g?`${G}/${M}:streamGenerateContent?alt=sse`:P[cur][2]+'/chat/completions',{method:'POST',signal,headers:{'Content-Type':'application/json',...auth(cur,g?ls.getItem('aiKey'):keys[cur])},body:JSON.stringify(g?{systemInstruction:{parts:[{text:sys}]},contents}:{model:get('aiModel:'+cur,''),stream:true,messages:[{role:'system',content:sys},...toMsgs(contents)]})});
 if(!r.ok)await bad(r);
 const rd=r.body.getReader(),dec=new TextDecoder();let buf='';
 for(;;){const{value,done}=await rd.read();buf+=dec.decode(value,{stream:!done});const lines=buf.split('\n');buf=done?'':lines.pop();
  for(const l of lines){if(!l.startsWith('data:'))continue;let j;try{j=JSON.parse(l.slice(5))}catch(e){continue}if(j.error)throw fail(j.error.code,j.error.message);const t=g?j.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join(''):j.choices?.[0]?.delta?.content;if(t)on(t)}
  if(done)break}};
/* خانة المفتاح: في الإعدادات، وفي أول فتحة للمساعد */
window.aiSetup=()=>{const note=el('p',{className:'note'}),link=el('a',{target:'_blank',rel:'noopener',className:'quietlink'}),key=el('input',{type:'password',dir:'ltr',placeholder:'الصق المفتاح',ariaLabel:'مفتاح المساعد',autocomplete:'off'}),model=el('select',{ariaLabel:'الموديل',onchange(){put('aiModel:'+cur,this.value)}});
 const sel=el('select',{ariaLabel:'المزوّد',onchange(){cur=this.value;put('aiProv',cur);const k=keys[cur];k?ls.setItem('aiKey',k):ls.removeItem('aiKey');show()}},...Object.entries(P).map(([v,a])=>new Option(a[0],v))),del=el('button',{type:'button',textContent:'امسح المفتاح',onclick(){delete keys[cur];put('aiKeys',keys);ls.removeItem('aiKey');show();dispatchEvent(new Event('aikey'))}});
 const show=async msg=>{sel.value=cur;link.href=P[cur][1];link.textContent='هات مفتاح مجاني';key.value='';const k=keys[cur];note.textContent=msg||(k?'المساعد شغال ✓':'لسه مش متفعّل.');del.hidden=!k;model.hidden=true;
  if(k&&cur!=='gemini')try{const p=cur,list=await models(p,k);if(p!==cur)return;let m=get('aiModel:'+p);if(!list.includes(m))m=list.find(x=>/70b|gpt-oss-120|small-latest/i.test(x))||list[0];put('aiModel:'+p,m);model.replaceChildren(...list.map(x=>new Option(x,x)));model.value=m;model.hidden=false}catch(e){note.textContent=window.aiWhy(e).replace(' سؤالك وملفاتك محفوظين هنا.','')}};
 const save=async()=>{const k=key.value.trim();if(!k)return note.textContent='الصق المفتاح الأول.';note.textContent='بتأكد من المفتاح…';let msg='';
  try{await models(cur,k)}catch(e){if([400,401,403].includes(e.status))return note.textContent='المفتاح ده مش شغال. انسخه تاني كله وجرّب.';msg='المفتاح اتحفظ، بس ما قدرتش أتأكد منه دلوقتي. جرّب تسأل المساعد لما النت يظبط.'}
  keys[cur]=k;if(!put('aiKeys',keys))return note.textContent='المتصفح مش راضي يحفظ. جرّب من غير وضع التصفح الخفي.';ls.setItem('aiKey',k);navigator.storage?.persist?.();show(msg);dispatchEvent(new Event('aikey'))};
 key.onkeydown=e=>{if(e.key==='Enter')save()};show();
 return el('div',{className:'prov'},sel,link,el('a',{className:'quietlink',href:'#guide/key',textContent:'مش عارف تجيبه؟ شوف الخطوات بالصور'}),key,el('button',{type:'button',className:'go',textContent:'احفظ المفتاح',onclick:save}),model,note,del)};
if(ls.getItem('aiKey')==null&&keys[cur])ls.setItem('aiKey',keys[cur]);
})();
