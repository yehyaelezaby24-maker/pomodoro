/* أذان بصوت، وتركيز أقوى، وأذكار متغيرة، وأدوات مذاكرة للمساعد */
(()=>{
const h=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e};
const get=k=>localStorage.getItem(k),set=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};

/* الأذكار فوق المؤقت */
const Z=['اللَّهُمَّ لَا سَهْلَ إِلَّا مَا جَعَلْتَهُ سَهْلًا، وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلًا','اللَّهُمَّ انْفَعْنِي بِمَا عَلَّمْتَنِي، وَعَلِّمْنِي مَا يَنْفَعُنِي، وَزِدْنِي عِلْمًا','سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ','لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ','أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ','اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ','رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي'];
let n=0;const card=document.getElementById('studying');
const next=()=>{if(card.getAttribute('href')==='#adhkar')card.textContent=Z[n++%Z.length]};
next();setInterval(next,20000);addEventListener('hashchange',next);

/* الأذان */
const V={a9:['مشاري العفاسي','a9'],a1:['أحمد النفيس','a1'],a11:['منصور الزهراني','a11-mansour-al-zahrani']};
const db=(mode,run)=>new Promise((ok,no)=>{const o=indexedDB.open('pomoAdhan',1);o.onupgradeneeded=()=>o.result.createObjectStore('f');o.onerror=no;
o.onsuccess=()=>{const r=run(o.result.transaction('f',mode).objectStore('f'));r.onsuccess=()=>ok(r.result);r.onerror=no}});
const au=new Audio();
const play=async()=>{const v=get('adhanVoice')||'a9';au.pause();if(v==='off')return;
let src=V[v]&&`https://cdn.aladhan.com/audio/adhans/${V[v][1]}.mp3`;
if(v==='file'){const f=await db('readonly',s=>s.get('adhan'));if(!f)return toast('اختار ملف الأذان الأول');src=URL.createObjectURL(f)}
au.src=src;au.play().catch(()=>toast('المتصفح منع الصوت أو مفيش نت. دوس «جرّب الأذان»'))};
const sel=h('select',{},...Object.entries(V).map(([k,x])=>new Option(x[0],k)),new Option('ملف من جهازي','file'),new Option('من غير أذان','off'));
sel.value=get('adhanVoice')||'a9';sel.onchange=()=>set('adhanVoice',sel.value);
const file=h('input',{type:'file',accept:'audio/*'});
file.onchange=async()=>{if(!file.files[0])return;await db('readwrite',s=>s.put(file.files[0],'adhan'));sel.value='file';sel.onchange();toast('اتحفظ صوت الأذان')};
document.getElementById('vprayer').append(h('h2',{textContent:'صوت الأذان'}),sel,
h('div',{className:'chips'},h('button',{textContent:'▶ جرّب الأذان',onclick:play}),h('button',{textContent:'⏹ وقّف',onclick:()=>au.pause()})),
h('label',{},'أو ارفع أذانك: ',file),h('p',{textContent:'فعّل التنبيهات وسيب البرنامج مفتوح علشان الأذان يشتغل.'}));
const oldRing=ring;ring=m=>{oldRing(m);if(m.startsWith('حان الآن'))play()};
document.getElementById('alert').addEventListener('click',e=>{if(e.target.closest('button'))au.pause()});

/* وضع التركيز: الشاشة تفضل منورة ونعدّ مرات الخروج */
let lock,away=0;const oldZen=zen;
const wake=async()=>{try{lock=await navigator.wakeLock.request('screen')}catch(e){}};
zen=on=>{const was=document.body.classList.contains('zen');oldZen(on);if(on&&!was){away=0;wake()}else if(!on&&was){lock?.release();if(away)toast(`خرجت من التركيز ${away} مرة`)}};
document.addEventListener('visibilitychange',()=>{if(!document.body.classList.contains('zen'))return;if(document.hidden)away++;else{wake();toast('ارجع لتركيزك 💪')}});

/* أدوات زي NotebookLM فوق المساعد */
const chips=document.querySelector('.aichips');if(!chips)return;
const chat=chips.parentElement,log=chips.previousElementSibling,go=chat.querySelector('.aibar .go'),q=go.parentElement.querySelector('textarea,input:not([type=file])');
[['📘 دليل مذاكرة','اعمل دليل مذاكرة: أهم المفاهيم والتعريفات وأسئلة متوقعة'],['🗺️ خريطة ذهنية','اعمل خريطة ذهنية نصية متفرعة'],['🎙️ بودكاست','اكتب حوار بودكاست قصير بالعامية المصرية بين اتنين بيشرحوا المحتوى']]
.forEach(([t,p])=>chips.append(h('button',{type:'button',textContent:t,onclick:()=>{q.value=p+'، من الملفات المرفقة فقط ومن غير ما تضيف معلومات من برّه. '+q.value;go.click()}})));
chips.append(h('button',{type:'button',textContent:'🔊 اسمع آخر رد',onclick:()=>{const s=window.speechSynthesis;if(!s)return toast('متصفحك مش بيدعم القراءة');if(s.speaking)return s.cancel();
const t=log.lastElementChild?.textContent;if(!t)return toast('لسه مفيش رد');for(const part of t.match(/[^.!?؟\n]{1,180}[.!?؟\n]?/g)){const u=new SpeechSynthesisUtterance(part);u.lang='ar-EG';s.speak(u)}}}));
})();
