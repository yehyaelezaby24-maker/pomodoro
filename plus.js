(()=>{
const $=i=>document.getElementById(i),el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e};
const btn=(t,f)=>el('button',{type:'button',textContent:t,onclick:f}),row=(...c)=>el('div',{className:'fx'},...c),txt=(t,tag='p')=>el(tag,{textContent:t});
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let box,dlg;const view=(title,...c)=>box.replaceChildren(btn('‹ رجوع',menu),txt(title,'h3'),...c);
const day=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
const newNote=(title,body)=>{const n={title,body,items:[],pin:false,at:Date.now()};notes.push(n);keep();listNotes();return n};
const goNote=n=>{dlg.close();location.hash='notes';setTimeout(()=>openEditor(n),100)};
const source=()=>notes.map(n=>el('option',{value:n.at,textContent:n.title||'بدون عنوان'}));
const ai=async(prompt,json)=>{const k=localStorage.getItem('aiKey');if(!k){$('aifab').click();throw Error('فعّل المساعد مرة واحدة وارجع جرّب.')}
 const r=await aiFetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':k},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],...(json&&{generationConfig:{responseMimeType:'application/json'}})})}),j=await r.json();
 if(!r.ok)throw Error(j.error?.message||r.status);return j.candidates[0].content.parts.map(p=>p.text||'').join('')};
const F={
'🧠 مراجعة متباعدة'(t){const S=get('srs',{}),due=notes.flatMap(n=>n.body.split('\n')).filter(l=>l.includes('::')&&!(S[l]?.[1]>day()));
 const next=()=>{const l=due.shift();if(!l)return view(t,txt('خلصت مراجعة النهارده. الكروت بتتعمل من أي سطر: سؤال :: إجابة'));
  const[q,...a]=l.split('::'),mark=ok=>{const b=ok?Math.min((S[l]?.[0]||0)+1,5):0;S[l]=[b,day()+[0,1,3,7,14,30][b]];put('srs',S);next()};
  view(t,txt(q),el('details',{},txt('الإجابة','summary'),txt(a.join('::'))),row(btn('عرفتها',()=>mark(true)),btn('نسيتها',()=>mark(false))))};next()},
'📝 امتحنّي من النوت'(t){const s=el('select',{},...source()),out=el('div');view(t,s,btn('اعمل امتحان',async()=>{const n=notes.find(x=>x.at==s.value);if(!n)return;out.replaceChildren(txt('بيحضّر الأسئلة…'));
 try{const Q=JSON.parse(await ai('اعمل 5 أسئلة اختيار من متعدد من النص ده. رد JSON فقط: [{"q":"","o":["","","",""],"a":0}]\n'+n.body,true));let score=0;const res=txt('','b');
  out.replaceChildren(...Q.map(x=>{const d=el('div',{},txt(x.q));let done;x.o.forEach((o,i)=>d.append(btn(o,function(){if(done)return;done=1;this.textContent+=i===x.a?' ✅':' ❌';if(i===x.a)score++;else d.querySelectorAll('button')[x.a].textContent+=' ✅';res.textContent=`النتيجة ${score} من ${Q.length}`})));return d}),res)}catch(e){out.replaceChildren(txt(e.message))}}),out)},
'🧑‍🏫 اشرحلي وأنا أقيّمك'(t){const top=el('input',{placeholder:'الموضوع'}),a=el('textarea',{rows:5,placeholder:'اشرحه بكلامك كأنك بتعلّم حد'}),out=txt('');view(t,top,a,btn('قيّم شرحي',async()=>{out.textContent='بيقرا…';try{out.textContent=await ai(`قيّم شرح طالب لموضوع "${top.value}" من 10، وقول الصح والناقص والغلط باختصار بالعربي:\n${a.value}`)}catch(e){out.textContent=e.message}}),out)},
'🗓 خطة لحد الامتحان'(t){const a=el('textarea',{rows:5,placeholder:'كل موضوع في سطر'}),d=el('input',{type:'date',value:$('edate').value}),out=txt('');view(t,a,d,btn('وزّع المواضيع',()=>{const L=a.value.split('\n').filter(x=>x.trim()),days=Math.ceil((new Date(d.value)-Date.now())/864e5);if(!L.length||!(days>0))return out.textContent='اكتب المواضيع واختار تاريخ جاي.';
 const use=Math.min(days,L.length),plan=Array.from({length:use},(_,i)=>{const date=new Date(Date.now()+i*864e5).toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'});return`## ${date}\n`+L.filter((_,j)=>j%use===i).map(x=>'[ ] '+x).join('\n')});goNote(newNote('خطة الامتحان',plan.join('\n')))}),out)},
'🕌 فاضل كام جلسة على الصلاة'(t){const c=cities[$('city').value],now=new Date(),at=d=>new adhan.PrayerTimes(new adhan.Coordinates(c[1],c[2]),d,adhan.CalculationMethod.Egyptian());
 let P=at(now),k=Object.keys(names).find(k=>P[k]>now);if(!k){P=at(new Date(+now+864e5));k='fajr'}const m=Math.floor((P[k]-now)/6e4);view(t,txt(`فاضل ${m} دقيقة على ${names[k]}، يعني ${Math.floor(m/30)} جلسة (25 + 5).`))},
'✅ صلواتي'(t){const H=get('salah',{}),d=day(),today=H[d]=H[d]||{};let s=0;for(let i=d;Object.values(H[i]||{}).filter(Boolean).length===5;i--)s++;
 view(t,...Object.entries(names).map(([k,v])=>el('label',{},el('input',{type:'checkbox',checked:!!today[k],onchange(){today[k]=this.checked;put('salah',H);F[t](t)}}),' '+v)),txt(`أيام كاملة ورا بعض: ${s}`))},
async '🖼 كارت آية أو حديث'(t){const D=await(await fetch('lib.json')).json(),all=Object.values(D).flat().filter(x=>x[0].length<500),cv=el('canvas',{width:1080,height:1080,className:'card-img'});
 const draw=n=>{const[s,src]=all[n%all.length],x=cv.getContext('2d');x.fillStyle='#151a2d';x.fillRect(0,0,1080,1080);x.fillStyle='#fff';x.textAlign='center';x.direction='rtl';let size=58,L;
  do{size-=2;x.font=size+'px "Amiri Quran",serif';L=[''];s.split(/\s+/).forEach(w=>{const l=(L.at(-1)+' '+w).trim();x.measureText(l).width>940?L.push(w):L[L.length-1]=l})}while(L.length*size*1.9>860&&size>22);
  L.forEach((l,i)=>x.fillText(l,540,540-(L.length-1)*size*.95+i*size*1.9));x.font='30px sans-serif';x.fillStyle='#aab0ff';x.fillText(src,540,1030)};
 let n=day();draw(n);view(t,cv,row(btn('غيره',()=>draw(++n)),btn('شارك',()=>cv.toBlob(b=>{const f=new File([b],'card.png',{type:'image/png'});navigator.canShare?.({files:[f]})?navigator.share({files:[f]}).catch(()=>{}):el('a',{href:URL.createObjectURL(b),download:'card.png'}).click()}))))},
async '🔎 بحث في كل حاجة'(t){const D=await(await fetch('lib.json')).json(),i=el('input',{type:'search',placeholder:'اكتب كلمة'}),out=el('div'),plain=s=>s.replace(/[\u064b-\u065f\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا');
 i.oninput=()=>{const q=plain(i.value.trim());out.replaceChildren(...(q.length<2?[]:[...notes.filter(n=>plain(n.title+' '+n.body).includes(q)).map(n=>btn('📄 '+(n.title||'نوت'),()=>goNote(n))),...Object.values(D).flat().filter(x=>plain(x[0]).includes(q)).slice(0,10).map(x=>el('article',{className:'xc'},txt(x[0]),txt(x[1],'small')))]))};view(t,i,out)},
'🌬 تنفّس قبل الامتحان'(t){const p=txt('ابدأ لما تكون قاعد مرتاح');p.className='breath';let h;view(t,p,btn('ابدأ دقيقة',()=>{clearInterval(h);let s=0;h=setInterval(()=>{if(!p.isConnected||s>=60){clearInterval(h);p.textContent='خلصت';return}const c=s++%12;p.textContent=c<4?'شهيق':c<6?'استنى':'زفير'},1000)}))},
'💭 فكرة شغلاك'(t){const a=el('textarea',{rows:3,placeholder:'اكتبها وارجع لمذاكرتك'});view(t,a,btn('اركنها',()=>{if(!a.value.trim())return;let n=notes.find(x=>x.title==='أفكار مركونة')||newNote('أفكار مركونة','');n.body+=(n.body?'\n':'')+'[ ] '+a.value.trim().replace(/\n/g,' ');n.at=Date.now();keep();listNotes();dlg.close()}))}
};
const menu=()=>box.replaceChildren(...Object.keys(F).map(k=>btn(k,()=>F[k](k))));
const open=()=>{box=el('div',{className:'menu'});dlg=el('dialog',{className:'fdlg'},btn('✕ اقفل',()=>dlg.close()),box);dlg.onclose=function(){this.remove()};document.body.append(dlg);menu();dlg.showModal()};
$('fabs').append(el('button',{id:'plusfab',textContent:'⭐ مميزاتنا',onclick:open}));
/* مشاركة من أي تطبيق للنوتس */
const u=new URLSearchParams(location.search),shared=['title','text','url'].map(k=>u.get(k)).filter(Boolean);
if(shared.length){newNote(u.get('title')||'مشاركة',shared.join('\n'));history.replaceState(null,'','./#notes');dispatchEvent(new HashChangeEvent('hashchange'))}
})();
