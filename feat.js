(()=>{
const $=i=>document.getElementById(i),el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e};
const btn=(t,f)=>el('button',{type:'button',textContent:t,onclick:f}),row=(...c)=>el('div',{className:'fx'},...c);
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){alert('المساحة اتملت، خد نسخة احتياطية')}};
const dl=(name,text)=>el('a',{href:URL.createObjectURL(new Blob([text])),download:name}).click();
const modal=(...c)=>{const d=el('dialog',{className:'fdlg'},btn('✕ اقفل',()=>d.close()),...c);d.onclose=()=>d.remove();document.body.append(d);d.showModal()};

/* 1-2: قلم وتظليل على PDF */
let mode='';
const bar=row(...[['تمرير',''],['✏️ قلم','pen'],['🖍 تظليل','hi']].map(([t,m])=>btn(t,()=>{mode=m;document.querySelectorAll('.ink').forEach(c=>c.style.pointerEvents=m?'auto':'none')})),
 btn('↶ تراجع',()=>{if(last){const s=get(last.k,[]);s.pop();put(last.k,s);last.draw()}}));
let last;$('fbody').before(bar);
new MutationObserver(()=>$('fdoc').querySelectorAll('canvas[data-n]:not([data-ink])').forEach(pg=>{
 pg.dataset.ink=1;const k='ink:'+$('fname').textContent+':'+pg.dataset.n,c=el('canvas',{className:'ink',width:1000}),w=el('div',{className:'pgw'});
 c.height=1000*parseFloat(pg.style.height)/parseFloat(pg.style.width);c.style.pointerEvents=mode?'auto':'none';pg.before(w);w.append(pg,c);
 const x=c.getContext('2d');let cur;
 const line=s=>{x.globalAlpha=s.m==='hi'?.35:1;x.strokeStyle=s.m==='hi'?'#ffd400':'#d92d20';x.lineWidth=s.m==='hi'?24:3;x.lineCap=x.lineJoin='round';x.beginPath();s.p.forEach(([a,b])=>x.lineTo(a,b));x.stroke()};
 const draw=()=>{x.clearRect(0,0,c.width,c.height);get(k,[]).forEach(line);if(cur)line(cur)};
 const at=e=>{const r=c.getBoundingClientRect();return[Math.round((e.clientX-r.left)*c.width/r.width),Math.round((e.clientY-r.top)*c.height/r.height)]};
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);cur={m:mode,p:[at(e)]}};
 c.onpointermove=e=>{if(cur){cur.p.push(at(e));draw()}};
 c.onpointerup=c.onpointercancel=()=>{if(cur){put(k,[...get(k,[]),cur]);cur=null;last={k,draw};draw()}};
 draw()})).observe($('fdoc'),{childList:true,subtree:true});

/* 3-10: أدوات النوت */
const extra=el('div'),body=()=>$('nbody'),add=t=>{body().value=(body().value?body().value+'\n':'')+t;body().dispatchEvent(new Event('input'))};
const name=()=>{if(!openNote.title){openNote.title=$('ntitle').value='صفحة'}};
const table=()=>{const t=openNote.table;if(!t)return'';const tb=el('table');t.forEach((r,i)=>tb.append(el('tr',{},...r.map((v,j)=>el('td',{contentEditable:'true',textContent:v,oninput(){t[i][j]=this.textContent;touch()}})))));
 return el('div',{className:'tw'},tb,row(btn('＋ صف',()=>{t.push(t[0].map(()=>''));touch();show()}),btn('＋ عمود',()=>{t.forEach(r=>r.push(''));touch();show()}),btn('مسح الجدول',()=>{if(confirm('تمسح الجدول؟')){delete openNote.table;touch();show()}})))};
const T={'ملخص محاضرة':'# الملخص\n## أهم النقط\n- \n## أسئلة\n[ ] ','خطة مذاكرة':'# الخطة\n[ ] المادة الأولى\n[ ] مراجعة\n[ ] حل أسئلة','مراجعة أخطاء':'# الغلطة\n- \n## الصح\n- '};
const show=()=>{const n=openNote;if(!n)return;const up=notes.find(x=>x.id&&x.id===n.parent),go=x=>{keep();openEditor(x)};
 const tpl=el('select',{onchange(){add(T[this.value]);this.value=''}},new Option('قالب…',''),...Object.keys(T).map(k=>new Option(k)));
 extra.replaceChildren(table(),...(up?[btn('↑ '+up.title,()=>go(up))]:[]),...notes.filter(x=>n.id&&x.parent===n.id).map(x=>btn('📄 '+(x.title||'صفحة فرعية'),()=>go(x))),
 row(btn('＋ صفحة فرعية',()=>{name();n.id=n.id||'n'+Date.now();const c={title:'',body:'',items:[],pin:false,at:Date.now(),parent:n.id};notes.push(c);go(c)}),
  btn('＋ جدول',()=>{name();n.table=n.table||[['',''],['','']];touch();show()}),tpl,
  btn('⬇ تصدير',()=>dl((n.title||'note')+'.md','# '+n.title+'\n\n'+body().value+(n.table?'\n\n'+n.table.map((r,i)=>'| '+r.join(' | ')+' |'+(i?'':'\n'+'|---'.repeat(r.length)+'|')).join('\n'):''))),
  btn('🎤 إملاء',()=>{const S=window.SpeechRecognition||window.webkitSpeechRecognition;if(!S)return alert('المتصفح مش بيدعم الإملاء');const r=new S();r.lang='ar-EG';r.onresult=e=>add(e.results[0][0].transcript);r.start()}),
  btn('🔊 اقرا',()=>{if(speechSynthesis.speaking)return speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(body().value);u.lang='ar';speechSynthesis.speak(u)}),
  btn('🃏 كروت',()=>{const c=body().value.split('\n').filter(l=>l.includes('::'));if(!c.length)return alert('اكتب كل كارت في سطر: السؤال :: الإجابة');modal(...c.map(l=>{const[a,...b]=l.split('::');return el('details',{},el('summary',{textContent:a}),el('p',{textContent:b.join('::')}))}))})))};
$('editor').append(extra);const open0=openEditor;openEditor=n=>{open0(n);show()};

/* أزرار جاهزة للمساعد */
const q=$('aidlg').querySelector('textarea');q.before(row(...['لخّص في نقط','اعمل 5 أسئلة مع الإجابات','اشرح ببساطة','حوّل لكروت بصيغة سؤال :: إجابة'].map(t=>btn(t,()=>q.value=t))));

/* 11-20: الأدوات */
let lock,rest;
const tools=()=>{
 const h=get('habits',{n:[],d:{}}),today=new Date().toDateString(),done=h.d[today]||[],kh=get('khatma',[]);
 const c=cities[$('city').value],R=Math.PI/180,a=c[1]*R,dl2=(39.8262-c[2])*R,qib=Math.round((Math.atan2(Math.sin(dl2),Math.cos(a)*Math.tan(21.4225*R)-Math.sin(a)*Math.cos(dl2))/R+360)%360);
 let count=get('tasbih',0);const tas=btn('📿 '+count,()=>{put('tasbih',++count);tas.textContent='📿 '+count;navigator.vibrate?.(count%33?20:200)});tas.className='big';
 const hb=el('div'),hi=el('input',{placeholder:'عادة جديدة'}),habits=()=>hb.replaceChildren(...h.n.map((t,i)=>el('label',{},el('input',{type:'checkbox',checked:done.includes(i),onchange(){this.checked?done.push(i):done.splice(done.indexOf(i),1);h.d[today]=done;put('habits',h)}}),' '+t)));habits();
 const g=el('input',{type:'number',placeholder:'درجتك'}),m=el('input',{type:'number',placeholder:'من'}),res=el('b'),calc=()=>res.textContent=+m.value?(g.value/m.value*100).toFixed(1)+'%':'';g.oninput=m.oninput=calc;
 const file=el('input',{type:'file',accept:'.json',onchange:async()=>{try{const d=JSON.parse(await file.files[0].text());if(!confirm('النسخة هتستبدل بياناتك الحالية. تكمل؟'))return;Object.entries(d).forEach(([k,v])=>localStorage.setItem(k,v));location.reload()}catch(e){alert('الملف مش نسخة صالحة')}}});
 modal(el('p',{textContent:new Intl.DateTimeFormat('ar-EG-u-ca-islamic-umalqura',{dateStyle:'full'}).format(new Date())}),
  el('p',{textContent:`🕋 القبلة من ${c[0]}: ${qib}° من الشمال مع عقارب الساعة`}),
  row(tas,btn('صفّر',()=>{count=0;put('tasbih',0);tas.textContent='📿 0'})),
  el('h3',{textContent:'ختمتي (بالأجزاء)'}),row(...Array.from({length:30},(_,i)=>{const b=btn(i+1,()=>{kh[i]=!kh[i];put('khatma',kh);b.classList.toggle('on')});if(kh[i])b.className='on';return b})),
  el('h3',{textContent:'عاداتي النهارده'}),hb,row(hi,btn('ضيف',()=>{if(hi.value.trim()){h.n.push(hi.value.trim());put('habits',h);hi.value='';habits()}})),
  el('h3',{textContent:'حاسبة النسبة'}),row(g,m,res),
  row(btn(rest?'وقّف راحة العين':'👀 راحة عين كل 20 دقيقة',function(){if(rest){clearInterval(rest);rest=0}else rest=setInterval(()=>ring('ريّح عينك: بص بعيد 20 ثانية'),12e5);this.textContent=rest?'وقّف راحة العين':'👀 راحة عين كل 20 دقيقة'}),
   btn('☀️ خلي الشاشة منوّرة',async function(){try{if(lock&&!lock.released){await lock.release();this.textContent='☀️ خلي الشاشة منوّرة'}else{lock=await navigator.wakeLock.request('screen');this.textContent='وقّف إبقاء الشاشة'}}catch(e){alert('مش مدعوم هنا')}})),
  el('h3',{textContent:'النسخ الاحتياطي'}),btn('⬇ احفظ نسخة',()=>dl('backup.json',JSON.stringify(Object.fromEntries(Object.entries(localStorage).filter(([k])=>k!=='aiKey'))))),el('label',{},'استرجع نسخة ',file))};
document.body.append(el('button',{id:'toolfab',textContent:'🧰 أدوات',onclick:tools}));
})();
/* صفحاتي: تشغيل مواقع GitHub Pages جوه التطبيق */
(()=>{
const el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e},btn=(t,f)=>el('button',{type:'button',textContent:t,onclick:f});
let L;try{L=JSON.parse(localStorage.getItem('sites'))}catch(e){}
L=L||['https://yehyaelezaby24-maker.github.io/critcal/#lec-cs-1'];
const keep=()=>{try{localStorage.setItem('sites',JSON.stringify(L))}catch(e){}};
const fix=t=>{try{const u=new URL(/^https?:/.test(t)?t:'https://'+t);
 if(u.hostname==='github.com'){const[,user,repo,kind,,...path]=u.pathname.split('/');if(!repo)return;return`https://${user}.github.io/${repo}/${kind==='blob'?path.join('/'):''}${u.hash}`}
 return u.protocol==='https:'?u.href:undefined}catch(e){}};
const frame=el('iframe',{title:'الصفحة المفتوحة',allow:'fullscreen; clipboard-write'});frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-downloads');
const list=el('div',{className:'fx'}),input=el('input',{type:'url',placeholder:'حط لينك GitHub هنا',dir:'ltr'}),out=el('a',{target:'_blank',rel:'noopener',textContent:'افتح برّه ↗'});
let cur='';
const open=u=>{cur=u;frame.src=u;out.href=u;draw()};
const draw=()=>list.replaceChildren(...L.map(u=>{const x=new URL(u),b=btn(x.pathname.split('/').filter(Boolean)[0]||x.hostname,()=>open(u));if(u===cur)b.className='on';return b}));
const dlg=el('dialog',{id:'sitedlg'},el('div',{className:'fx'},btn('✕',()=>dlg.close()),input,btn('افتح واحفظ',()=>{const u=fix(input.value.trim());if(!u)return alert('اللينك مش صحيح');if(!L.includes(u))L.push(u);keep();input.value='';open(u)}),btn('مسح المفتوحة',()=>{L=L.filter(u=>u!==cur);keep();cur='';frame.src='about:blank';draw()}),out),list,frame);
document.body.append(dlg,el('button',{id:'sitefab',textContent:'🌐 صفحاتي',onclick:()=>{dlg.showModal();if(!cur&&L[0])open(L[0]);else draw()}}));
})();
/* أزرار الاختصارات في الهيدر عشان ما تغطيش المحتوى */
{const d=document.createElement('div');d.id='fabs';d.append(...['aifab','sitefab','toolfab'].map(i=>document.getElementById(i)));document.querySelector('header').append(d)}
