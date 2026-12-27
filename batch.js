/* دفعتي: ملف batch.json واحد في الريبو، وكل الطلاب بياخدوا منه المواد والجدول والمواعيد */
(()=>{
const K='mudawen_notion_v3',J='batchOn';
let d=null;
const el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e};
const btn=(t,f)=>el('button',{type:'button',textContent:t,onclick:f});
const arr=v=>Array.isArray(v)?v:[];
const redraw=()=>dispatchEvent(new Event('mdchange'));
function apply(){
 let s;try{s=JSON.parse(localStorage.getItem(K))}catch(e){}
 if(!s)return false;
 for(const c of arr(d.courses)){if(!c.name)continue;
  let x=s.courses.find(y=>y.name===c.name);
  if(!x){x={id:'b-'+[...c.name].map(a=>a.codePointAt(0).toString(36)).join(''),code:'',name:c.name,instructor:c.instructor||'',credits:c.credits||0,grade:'A / A+',color:'#4f56e8',examDate:'',attended:0,absent:0,maxAbsent:c.maxAbsent??3};s.courses.push(x)}
  if(c.examDate)x.examDate=c.examDate}
 s.schedule=[...(s.schedule||[]).filter(x=>!x.batch),...arr(d.schedule).map((l,i)=>({id:'batch-'+i,batch:true,courseId:s.courses.find(c=>c.name===l.course)?.id||'',day:l.day||'',time:l.time||'',room:l.room||''}))];
 try{localStorage.setItem(K,JSON.stringify(s));localStorage.setItem(J,JSON.stringify(d));return true}catch(e){return false}
}
const share=async()=>{const url=location.origin+location.pathname;
 try{if(navigator.share)await navigator.share({title:'مذاكرتي',url});else{await navigator.clipboard.writeText(url);alert('اتنسخ اللينك')}}catch(e){}};
window.batchCard=()=>{
 const has=d&&(arr(d.courses).length||arr(d.schedule).length),on=localStorage.getItem(J);
 return el('div',{className:'uc'},el('h2',{textContent:d?.name?'دفعتي: '+d.name:'دفعتي'}),
  ...arr(d?.news).map(t=>el('p',{textContent:'📢 '+t,dir:'auto'})),
  ...(has&&!on?[btn('ضيف مواد وجدول الدفعة',()=>{if(apply())redraw();else alert('ماتمش، جرّب تاني')})]:[]),
  ...(on?[el('p',{textContent:'✓ جدول الدفعة بيتحدث لوحده'}),btn('وقّف التحديث',()=>{localStorage.removeItem(J);redraw()})]:[]),
  btn('ابعت التطبيق لزمايلك',share));
};
fetch('batch.json').then(r=>r.json()).then(j=>{d=j;const old=localStorage.getItem(J);if(old&&old!==JSON.stringify(d))apply();redraw()}).catch(()=>{});
navigator.storage?.persist?.().catch(()=>{});
})();
