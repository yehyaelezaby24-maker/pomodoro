/* تحسينات مدوّن: تنقّل سريع، خط أوضح على التلفون، وأدوات المحاضرة ومرفقاتها */
(()=>{
const el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e};
const btn=(t,f,c='lpb')=>el('button',{type:'button',textContent:t,onclick:f,className:c});
const app=window.parent!==window?window.parent:null;
document.head.append(el('style',{textContent:`
#qnav{margin:-24px -16px 12px;position:sticky;top:-24px;z-index:20;display:flex;gap:6px;padding:8px;background:var(--bg-app);border-bottom:1px solid var(--border)}
#qnav button,.lpb,#lp select,#lp input[type=date]{min-height:44px;padding:6px 10px;border-radius:12px;border:1px solid var(--border);background:var(--bg-sidebar);color:var(--text-primary);font-size:14px;cursor:pointer}
#qnav button{flex:1 0 auto}#qnav .on{background:var(--accent);color:#fff}
#lp{display:grid;gap:8px;margin-bottom:16px}.lpr{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.lpr img{width:88px;height:88px;object-fit:cover;border-radius:10px}
.lpst{font-size:12px;color:var(--accent)}
@media(max-width:767px){.text-xs{font-size:14px!important;line-height:1.7!important}.text-\\[10px\\],.text-\\[11px\\]{font-size:12px!important}input,select,textarea{font-size:16px!important}}`}));
const db=(name,store)=>(mode,run)=>new Promise((ok,no)=>{const o=indexedDB.open(name,1);o.onupgradeneeded=()=>o.result.createObjectStore(store,{keyPath:'id'});o.onerror=no;
 o.onsuccess=()=>{const t=o.result.transaction(store,mode),r=run(t.objectStore(store));t.oncomplete=()=>{o.result.close();ok(r.result)};t.onerror=t.onabort=no}});
const lecs=db('pomoStudy','lec'),files=db('pomoFiles','f');
const full=src=>{const d=el('dialog',{onclick:()=>d.remove()},el('img',{src,style:'max-width:90vw;max-height:85vh'}));document.body.append(d);d.showModal()};
const thumb=(src,del)=>el('span',{},el('img',{src,alt:'صورة مرفقة',onclick:()=>full(src)}),btn('✕',()=>{if(confirm('تمسح الصورة؟'))del()}));
async function attachments(page,list){
 const rec=await lecs('readonly',o=>o.get(page.lecId)),mine=(await files('readonly',o=>o.getAll())).filter(f=>f.lec===page.lecId);
 (rec?.pics||[]).forEach((src,i)=>list.append(thumb(src,async()=>{rec.pics.splice(i,1);await lecs('readwrite',o=>o.put(rec));render()})));
 for(const f of mine){const del=async()=>{await files('readwrite',o=>o.delete(f.id));render()},url=()=>URL.createObjectURL(f.blob);
  if(/\.(png|jpe?g|webp|gif)$/i.test(f.name)){list.append(thumb(url(),del));continue}
  list.append(el('span',{},btn('📄 '+f.name,()=>{if(app?.viewFile&&/\.(pdf|docx|pptx)$/i.test(f.name))app.viewFile(f);else el('a',{href:url(),download:f.name}).click()}),btn('✕',()=>{if(confirm('تمسح الملف؟'))del()})))}}
function panel(){
 const blocks=document.getElementById('blocksContainer'),page=getActivePage();
 if(!blocks||!page||document.getElementById('lp'))return;
 const status=el('select',{ariaLabel:'الحالة',onchange(){page.status=this.value;saveState()}},...['لسه','بذاكرها','خلصت'].map(t=>new Option(t,t)));status.value=page.status||'لسه';
 const n=(page.revs||[]).length,list=el('div',{className:'lpr'});
 const input=el('input',{type:'file',multiple:true,hidden:true,onchange:async()=>{page.lecId=page.lecId||Date.now();
  try{for(const f of input.files)await files('readwrite',o=>o.put({id:Date.now()+Math.random(),lec:page.lecId,name:f.name,blob:f}))}catch(e){showToast('الملف ما اتحفظش، ممكن المساحة خلصت')}saveState();render()}});
 blocks.before(el('div',{id:'lp'},el('div',{className:'lpr'},status,
  btn('✓ راجعتها'+(n?' ('+n+')':''),()=>{(page.revs=page.revs||[]).push(Date.now());saveState();render()}),
  ...(app?.genCards?[btn('✨ بطاقات',()=>app.genCards(page.id))]:[]),
  ...(app?[btn('▶ ذاكرها',()=>app.studyPage(page.courseId,page.title))]:[]),el('label',{className:'lpb'},'📎 مرفق',input)),
  el('label',{className:'lpr text-xs'},'امتحانها',el('input',{type:'date',value:page.exam||'',onchange(){page.exam=this.value;saveState()}}),page.doctor?'د. '+page.doctor:''),
  list));
 if(page.lecId)attachments(page,list);
}
const view=document.getElementById('viewContainer'),go=v=>{state.activeView=v;saveState(true);render()};
const tabs=[['موادي','courses'],['مهامي','dashboard'],['البطاقات','flashcardsHub']].map(([t,v])=>{const b=btn(t,()=>go(v),'');b.dataset.v=v;return b});
view.before(el('nav',{id:'qnav'},...tabs,btn('بحث',()=>document.getElementById('openSearchBtn').click(),''),
 btn('＋ ملاحظة',()=>{if(!getCourse('c-notes'))state.courses.push({id:'c-notes',code:'عام',name:'ملاحظاتي',instructor:'',credits:0,grade:'A / A+',color:'#4f56e8',examDate:'',attended:0,absent:0,maxAbsent:3,general:true});createNewPageFromTemplate('c-notes','blank')},'')));
const decorate=()=>{tabs.forEach(b=>b.classList.toggle('on',b.dataset.v===state.activeView));
 if(state.activeView==='page'&&state.mode!=='study')panel();
 let form=document.getElementById('courseForm');
 if(form&&!editingCourseId){const root=view.firstElementChild;while(form.parentElement&&form.parentElement!==root)form=form.parentElement;if(form.parentElement===root)root.append(form)}
 document.querySelectorAll('[data-course-open-lec]').forEach(c=>{const p=state.pages.find(x=>x.id===c.dataset.courseOpenLec);if(p)c.append(el('span',{className:'lpst',textContent:p.status||'لسه'}))})};
const render0=render;render=()=>{render0();decorate()};
if(state.activeView==='welcome'&&state.courses.length)state.activeView='courses';
render();
})();
