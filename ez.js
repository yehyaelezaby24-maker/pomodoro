/* العرض البسيط لمدوّن: شاشات واضحة فوق نفس البيانات. العرض المتقدم بزرار */
(()=>{
const el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e},$=i=>document.getElementById(i);
let simple=!localStorage.getItem('mz_adv'),openC='';
if(simple)try{localStorage.setItem('mudawen-tour-seen','1')}catch(e){}
document.head.append(el('style',{textContent:`
body.ez #qnav>button:not(.ezb),body:not(.ez) #qnav>.ezb,body.ez #modeSwitcher,body.ez #fontSizeBtn,body.ez #exportBtn,body.ez #addTagBtn,body.ez #changeCoverBtn{display:none!important}
#qnav>.ezb{flex:1 1 0!important;min-width:0;padding:6px 2px!important;font-size:13px!important;line-height:1.5;white-space:pre-line}
.ezv{max-width:34rem;margin:auto;display:grid;gap:12px;color:var(--text-primary)}.ezv h1{font-size:22px;font-weight:700}
.ezv button,.ezv input{min-height:52px;border-radius:14px;border:1px solid var(--border);background:var(--bg-sidebar);color:var(--text-primary);font-size:16px;padding:10px 14px;min-width:0}
.ezv button{text-align:start;cursor:pointer}.ezv small{display:block;opacity:.7;font-size:13px}.ezv .main{background:var(--accent);color:#fff;text-align:center;font-weight:700}
.ezg{display:grid;grid-template-columns:1fr 1fr;gap:10px}.ezg button{min-height:112px;font-weight:700}.ezg i{display:block;font-size:28px;font-style:normal}.ezv>*{min-width:0}.ezr{display:flex;gap:8px;align-items:center}.ezr>input{width:0}.ezr>button:last-child{flex:0 0 auto}.ezr>:first-child{flex:1}`}));
const go=v=>{state.activeView=v;state.mode='editor';openC='';saveState(true);render()};
const openPage=id=>{state.activePageId=id;go('page')};
const btn=(t,f,sub,cls='')=>el('button',{type:'button',className:cls,onclick:f},t,...(sub?[el('small',{textContent:sub})]:[]));
const mode=v=>{simple=v;v?localStorage.removeItem('mz_adv'):localStorage.setItem('mz_adv','1');go(v?'welcome':'dashboard')};
const qnav=$('qnav'),old=[...qnav.children],newNote=()=>old[4].click();
const tabs=[['🏠\nالرئيسية','welcome'],['📚\nموادي','courses'],['✅\nمهامي','dashboard'],['🃏\nمراجعة','flashcardsHub'],['🔍\nبحث','']].map(([t,v])=>{const b=btn(t,()=>v?go(v):old[3].click(),'','ezb');b.dataset.v=v;return b});
qnav.append(...tabs,btn('🙂 العرض البسيط',()=>mode(true),'','ezb-back'));
const lecture=p=>btn((p.icon||'📄')+' '+(p.title||'بدون عنوان'),()=>openPage(p.id),[getCourse(p.courseId)?.name,p.status].filter(Boolean).join(' • '));
const adder=(placeholder,label,add)=>{const i=el('input',{placeholder,ariaLabel:placeholder}),f=()=>{const v=i.value.trim();if(v){add(v);saveState(true);render()}};i.onkeydown=e=>{if(e.key==='Enter')f()};return el('div',{className:'ezr'},i,btn(label,f))};
const home=()=>{const n=state.tasks?.filter(t=>!t.done).length||0,due=window.srsDue(),tile=(i,t,sub,f)=>{const b=btn(t,f,sub);b.prepend(el('i',{textContent:i}));return b};
 return[el('h1',{textContent:'هتعمل إيه دلوقتي؟'}),el('div',{className:'ezg'},tile('📚','موادي','محاضراتك بالمادة',()=>go('courses')),tile('✅','مهامي',n?n+' لسه ما خلصتش':'اللي عليك تعمله',()=>go('dashboard')),tile('🃏','أراجع',due?due+' بطاقة مستنياك':'مفيش حاجة النهارده',()=>go('flashcardsHub')),tile('✏️','ملاحظة جديدة','اكتب أي حاجة',newNote)),
  ...(state.pages.length?[el('h2',{textContent:'آخر المحاضرات والملاحظات'}),...state.pages.slice(-3).reverse().map(lecture)]:[]),
  btn('⚙️ كل الأدوات',()=>mode(false),'المعدل والجدول والملفات')]};
const courses=()=>{const c=state.courses.find(c=>c.id===openC);
 if(c){const list=state.pages.filter(p=>p.courseId===c.id);return[btn('→ كل المواد',()=>{openC='';render()}),el('h1',{textContent:c.name}),btn('＋ محاضرة جديدة',()=>createNewPageFromTemplate(c.id,'blank'),'','main'),...(list.length?list.map(lecture):[el('p',{textContent:'لسه مفيش محاضرات. دوس الزرار اللي فوق.'})]),btn('تعديل أو مسح المادة',()=>mode(false),'من العرض المتقدم ثم «موادي»')]}
 return[el('h1',{textContent:'موادي'}),...state.courses.map(c=>btn('📚 '+c.name,()=>{openC=c.id;render()},state.pages.filter(p=>p.courseId===c.id).length+' محاضرة وملاحظة')),adder('اسم مادة جديدة','＋ ضيف',name=>state.courses.push({id:'c-'+Date.now().toString(36),code:name,name,instructor:'',credits:0,grade:'A / A+',color:'#4f56e8',examDate:'',attended:0,absent:0,maxAbsent:3}))]};
const tasks=()=>{state.tasks=state.tasks||[];const change=f=>{f();saveState(true);render()};
 return[el('h1',{textContent:'مهامي'}),adder('اكتب مهمة','＋ ضيف',title=>state.tasks.push({id:'t-'+Date.now().toString(36),title,courseId:'',due:'',done:false})),
  ...[...state.tasks].sort((a,b)=>a.done-b.done).map(t=>el('div',{className:'ezr'},btn((t.done?'☑️ ':'⬜ ')+t.title,()=>change(()=>t.done=!t.done),getCourse(t.courseId)?.name),btn('✕',()=>{if(confirm('تمسح المهمة؟'))change(()=>state.tasks.splice(state.tasks.indexOf(t),1))})))]};
const screens={welcome:home,courses,dashboard:tasks},render0=render;
render=()=>{render0();document.body.classList.toggle('ez',simple);if(!simple)return;
 tabs.forEach(b=>b.classList.toggle('on',b.dataset.v===state.activeView));
 const view=$('viewContainer'),make=screens[state.activeView];
 if(make){$('breadcrumb').textContent='مدوّن';view.replaceChildren(el('div',{className:'ezv'},...make()))}
 else if(state.activeView==='page'&&state.mode!=='study'){const p=getActivePage();const add=[...view.querySelectorAll('button')].find(b=>b.textContent.includes('كتلة جديدة'));if(add)add.textContent='＋ أضف سطر أو قايمة';
  if(p)view.append(el('div',{className:'ezv',style:'margin-top:16px'},el('small',{textContent:'💡 علشان تعمل بطاقة مراجعة اكتب سطر كده: سؤال::إجابة'}),...(p.blocks.some(b=>b.type==='toggle')?[btn('🃏 راجع بطاقات المحاضرة',()=>{state.mode='study';saveState(true);render()},'','main')]:[])))}};
if(simple&&state.activeView==='courses')state.activeView='welcome';
render();
})();
