/* الشكل الجديد (3ب): باقي أدوات الكتابة: جدول، رسمة، صورة، إملاء، قوالب، طباعة، وترتيب السطور */
(()=>{
const{$,el,btn,ico,uid,ar,load,edit,setPage,type,label,name,filesOf,files,putFile,sheet,setUndo,paint,focus,newPage,course,to}=E;
const add=(p,b,k)=>{const id=uid('b');if(k)focus(id+k);setPage(p.id,x=>{x.blocks.push({id,...b})})};
/* الصورة ملف جنب المحاضرة، والسطر بيشاور عليها، فمساحة المتصفح الصغيرة ما تتمليش */
const addImage=async(p,blob,name_,t='image')=>{const f=await putFile(p.lecId,{name:name_,blob},{inline:true});if(f)add(p,{type:t,file:f.id,caption:''})};
const shrink=async f=>{try{const i=await createImageBitmap(f),k=Math.min(1,1800/Math.max(i.width,i.height));if(k===1&&f.size<9e5)return f;const c=el('canvas',{width:i.width*k,height:i.height*k}),g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);return await new Promise(ok=>c.toBlob(b=>ok(b||f),'image/jpeg',.85))}catch(e){return f}};
const pickImage=p=>{const i=el('input',{type:'file',accept:'image/*',multiple:true,async onchange(){for(const f of this.files)await addImage(p,await shrink(f),f.name.replace(/\.[^.]+$/,'')+'.jpg')}});i.click()};

/* لوحة الرسم */
const draw=p=>{const c=el('canvas',{width:1200,height:900,className:'pad'}),g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,1200,900);g.lineCap=g.lineJoin='round';
 let color='#1f1f1f',w=4,on=false,last=null,steps=[];const at=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*1200/r.width,(e.clientY-r.top)*900/r.height]};
 c.onpointerdown=e=>{e.preventDefault();c.setPointerCapture?.(e.pointerId);if(steps.length>19)steps.shift();steps.push(g.getImageData(0,0,1200,900));on=true;last=at(e);g.beginPath();g.fillStyle=color;g.arc(last[0],last[1],w/2,0,7);g.fill()};
 c.onpointermove=e=>{if(!on)return;const q=at(e);g.beginPath();g.moveTo(...last);g.lineTo(...q);g.strokeStyle=color;g.lineWidth=w;g.stroke();last=q};c.onpointerup=c.onpointercancel=()=>on=false;
 const bar=el('div',{className:'tools'}),paintBar=()=>bar.replaceChildren(...[['#1f1f1f','أسود'],['#c2263a','أحمر'],['#1565c0','أزرق'],['#2e7d32','أخضر'],['#ffffff','ممحاة']].map(([k,t])=>btn(t,()=>{color=k;w=k==='#ffffff'?28:4;paintBar()},'chip',{ariaPressed:String(color===k)})),btn('تراجع',()=>{const s=steps.pop();if(s)g.putImageData(s,0,0)}));paintBar();
 const d=sheet('رسمة جديدة',bar,c,el('div',{className:'acts'},btn('حطها في النوت',()=>c.toBlob(async b=>{d.close();await addImage(p,b,'رسمة '+new Date().toLocaleTimeString('ar-EG',{hour:'numeric',minute:'2-digit'}).replace(/[:]/g,'.')+'.png','drawing')},'image/png'),'go'),btn('إلغاء',()=>d.close())))};

/* الكتابة بالصوت */
let mic=null;const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const dictate=(p,b)=>{if(mic){mic.stop();return}const m=mic=new SR();m.lang='ar-EG';m.continuous=true;m.interimResults=false;b.textContent='بيسمعك… دوس عشان يقف';
 m.onresult=e=>{let t='';for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal)t+=e.results[i][0].transcript;if(t.trim())setPage(p.id,x=>{const l=x.blocks.at(-1);l?.type==='paragraph'?l.content=(l.content?l.content+' ':'')+t.trim():x.blocks.push({id:uid('b'),type:'paragraph',content:t.trim()})})};
 m.onerror=e=>toast(e.error==='not-allowed'?'المتصفح مش سامح بالميكروفون. اسمح بيه من إعدادات الموقع.':'ما سمعتش حاجة. جرّب تاني.');m.onend=()=>{mic=null;paint()};try{m.start()}catch(e){mic=null}};

const TPL={'محاضرة':[['callout','أهم نقطة في المحاضرة: '],['heading','الأفكار الرئيسية'],['paragraph',''],['todo','أراجع الشرح وأحل التمارين']],'معمل':[['heading','الهدف من التجربة'],['paragraph',''],['table',[['المحاولة','القيمة','ملاحظات'],['1','',''],['2','','']]],['quote','الاستنتاج: ']],'مراجعة امتحان':[['callout','هركّز على: '],['todo','أحل امتحان السنة اللي فاتت'],['heading','قوانين وتعريفات لازم أحفظها'],['paragraph','']]};
const empty=p=>!(p.blocks||[]).some(b=>(b.content||'').trim()||b.question||b.rows||b.dataUrl||b.file);
E.noteTools=(s,c,p)=>[empty(p)?el('div',{className:'tools'},el('span',{className:'note',textContent:'ابدأ بقالب:'}),Object.keys(TPL).map(t=>btn(t,()=>setPage(p.id,x=>{x.blocks=TPL[t].map(([type,v])=>({id:uid('b'),type,...(type==='table'?{rows:v.map(r=>[...r])}:{content:v}),...(type==='todo'&&{checked:false})}))}),'chip'))):null,
 el('details',{className:'fold'},el('summary',{textContent:'ضيف صورة أو جدول أو رسمة'}),el('div',{className:'tools'},btn('صورة',()=>pickImage(p)),btn('رسمة',()=>draw(p)),btn('جدول',()=>add(p,{type:'table',rows:[['العمود الأول','العمود التاني'],['',''],['','']]})),btn('ملاحظة مهمة',()=>add(p,{type:'callout',content:''},'content')),btn('اقتباس',()=>add(p,{type:'quote',content:''},'content')),btn('معادلة',()=>add(p,{type:'formula',content:''},'content')),btn('كود',()=>add(p,{type:'code',content:''},'content')),btn('خط فاصل',()=>add(p,{type:'divider'})),SR?btn('اكتب بصوتك',function(){dictate(p,this)}):null))];

/* الغلاف والرمز ومرات المراجعة: نفس الخانات القديمة (coverIdx وicon وrevs) */
const COVERS=['#dbeafe 0%, #ede9fe 50%, #fce7f3 100%','#dcfce7 0%, #dbeafe 100%','#fef3c7 0%, #fed7aa 55%, #fecaca 100%','#1e293b 0%, #334155 100%','#e0f2fe 0%, #f0fdf4 100%'].map(c=>'linear-gradient(120deg, '+c+')');
E.pageHead=p=>p.coverIdx!=null?el('div',{className:'cover',style:'background:'+COVERS[p.coverIdx%COVERS.length]}):null;
E.reviews=p=>{const r=p.revs||[];if(p.kind!=='lec'||(p.status!=='خلصت'&&!r.length))return null;const at=new Date(r.at(-1)),d=r.length?Math.round((Date.parse(E.today())-Date.parse(at.toLocaleDateString('en-CA')))/864e5):0;
 return el('div',{className:'hintrow'},el('small',{className:'hint',style:'flex:1',textContent:r.length?'راجعتها '+E.many(r.length,'مرة واحدة','مرتين','مرات','مرة')+'، آخرها '+(d===0?'النهارده':d===1?'امبارح':'من '+E.many(d,'يوم','يومين','أيام','يوم'))+'.':'لسه ما راجعتهاش.'}),r.length&&d===0?btn('رجّعها',()=>setPage(p.id,x=>x.revs.pop()),'quiet'):btn('راجعتها النهارده',()=>setPage(p.id,x=>(x.revs=x.revs||[]).push(Date.now())),'quiet'))};
/* خيارات الصفحة: ترتيب، نسخة، طباعة، وسوم */
let sort='';
E.sorting=p=>sort===p.id;
E.pageOptions=(s,c,p)=>{const tags=el('input',{value:(p.tags||[]).join('، '),placeholder:'مثلًا: مهم، امتحان',ariaLabel:'كلمات للبحث',oninput(){const l=this.value.split(/[،,]/).map(x=>x.trim()).filter(Boolean).slice(0,12);type(p.id,x=>x.tags=l)}});
 const n=MD.text(p).split(/\s+/).filter(Boolean).length;
 return[el('div',{className:'field'},el('label',{textContent:'كلمات تلاقيها بيها في البحث'}),tags),
 el('div',{className:'two'},p.kind==='lec'?el('div',{className:'field'},el('label',{textContent:'امتحان عليها لوحدها'}),el('input',{type:'date',value:(p.exam||'').slice(0,10),ariaLabel:'ميعاد امتحان المحاضرة',onchange(){const v=this.value;setPage(p.id,x=>x.exam=v,false)}})):null,el('div',{className:'field'},el('label',{textContent:'رمز جنب العنوان'}),el('input',{value:E.sign(p).trim(),maxLength:8,placeholder:'مثلًا: 🧪',ariaLabel:'رمز جنب العنوان',onchange(){const v=this.value.trim();setPage(p.id,x=>x.icon=v||'📄')}}))),
 el('div',{className:'field'},el('label',{textContent:'غلاف'}),el('div',{className:'sw'},[null,...COVERS].map((c,i)=>el('button',{type:'button',ariaLabel:c?'غلاف '+ar(i):'من غير غلاف',ariaPressed:String(c?p.coverIdx!=null&&p.coverIdx%COVERS.length===i-1:p.coverIdx==null),style:c?'background:'+c:'',innerHTML:c?'':ico('M6 6l12 12M18 6L6 18',16),onclick(){setPage(p.id,x=>{if(c)x.coverIdx=i-1;else delete x.coverIdx})}})))),
 el('small',{className:'hint',textContent:[E.many(n,'كلمة واحدة','كلمتين','كلمات','كلمة'),p.doctor?'د. '+p.doctor:''].filter(Boolean).join('، ')}),
 el('div',{className:'tools'},btn(sort===p.id?'خلصت ترتيب':'رتّب السطور',()=>{sort=sort===p.id?'':p.id;paint()}),btn(p.pinned?'شيلها من الأول':'ثبّتها في الأول',()=>setPage(p.id,x=>x.pinned=!x.pinned)),btn('اعمل نسخة',()=>{let q;edit(s=>{const{id,lecId,aid,n,from,...o}=JSON.parse(JSON.stringify(p));q=newPage(s,course(s,p.courseId),p.kind,{...o,title:name(p)+' (نسخة)',pinned:false,blocks:o.blocks.map(b=>{const{sr,...x}=b;return{...x,id:uid('b')}})})},false);if(q){toast('اتعملت نسخة');to('course',c.id,q.id)}}),
  btn('اطبع أو احفظ PDF',()=>{document.body.classList.add('print1');const done=()=>document.body.classList.remove('print1');addEventListener('afterprint',done,{once:true});window.print()}),btn('انسخ الكلام',()=>navigator.clipboard.writeText(label(p)+'\n\n'+MD.text(p)).then(()=>toast('اتنسخ'),()=>toast('المتصفح منع النسخ.'))),window.speechSynthesis?btn('اسمعها',()=>{const q=speechSynthesis;if(q.speaking)return q.cancel();const t=MD.text(p).replace(/::/g,'. ');if(t.trim())q.speak(Object.assign(new SpeechSynthesisUtterance(label(p)+'. '+t),{lang:'ar-EG'}))}):null)]};
E.shift=(p,b,d)=>setPage(p.id,x=>{const i=x.blocks.findIndex(y=>y.id===b.id),L=x.blocks,same=y=>(y.type==='toggle')===(b.type==='toggle');let j=i+d;while(L[j]&&!same(L[j]))j+=d;if(L[j])[L[i],L[j]]=[L[j],L[i]]});
})();
