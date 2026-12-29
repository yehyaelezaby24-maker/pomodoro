/* متابعة المذاكرة لكل مادة. تسجيل الدقايق نفسه في bank() */
(()=>{
const el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e},$=i=>document.getElementById(i);
const subjects=()=>(MD.load()?.courses||[]).filter(c=>!c.general);
const pick=v=>{sel.value=v;if(sel.selectedIndex<0)sel.value='';localStorage.setItem('mz_course',JSON.stringify(sel.value));window.E?.clockPaint?.()};
const sel=el('select',{id:'tcourse',ariaLabel:'المادة',onchange(){pick(this.value)}});
$('timercard').querySelector('.task').before(el('label',{},sel));
subject=()=>sel.value;
const fill=()=>{sel.replaceChildren(new Option('من غير مادة',''),...subjects().map(c=>new Option(c.name,c.id)));let v='';try{v=JSON.parse(localStorage.getItem('mz_course'))||''}catch(e){}sel.value=v;if(sel.selectedIndex<0)sel.value='';sel.disabled=!!end&&phase==='focus'};
const box=el('section',{className:'card',id:'subjects'});$('today').closest('section').after(box);
const num=n=>Math.round(n).toLocaleString('ar-EG'),mins=n=>n===1?'دقيقة':n===2?'دقيقتين':n>2&&n<11?num(n)+' دقايق':num(n)+' دقيقة',ago=n=>n===1?'من امبارح':n===2?'من يومين':n<11?'من '+num(n)+' أيام':'من '+num(n)+' يوم';
const report=()=>{const today=Date.parse(key(0)),rows=subjects().map(c=>{let week=0,all=0,last=Infinity;
  for(const[d,v]of Object.entries(data.days)){const m=v.c?.[c.id];if(!m)continue;const age=Math.round((today-Date.parse(d))/864e5);all+=m;if(age<7)week+=m;last=Math.min(last,age)}
  return{name:c.name,week,all,last}});
 const max=Math.max(1,...rows.map(r=>r.week)),old=[...rows].sort((a,b)=>b.last-a.last||a.all-b.all)[0];
 box.replaceChildren(el('h2',{textContent:'دقايق كل مادة'}),
  el('p',{id:'neglect',textContent:!rows.length?'ضيف موادك من «موادي» عشان تتابعها.':old.last===0?'ذاكرت كل موادك النهارده، برافو.':old.last===Infinity?'لسه ما ذاكرتش '+old.name+'.':'أكتر مادة بعيدة عنك: '+old.name+'، '+ago(old.last)+'.'}),
  ...rows.sort((a,b)=>b.week-a.week).map(r=>el('div',{},el('b',{textContent:r.name}),el('small',{textContent:'، آخر ٧ أيام: '+mins(r.week)+'، وكلها: '+mins(r.all)}),el('progress',{max,value:r.week,ariaLabel:r.name,style:'width:100%;accent-color:var(--a)'}))))};
window.studyPage=(cid,title)=>{fill();if(!sel.disabled)pick(cid);$('task').value=title;$('task').oninput();location.hash='timer'};
const all=()=>{fill();report()};for(const n of ['mdchange','storage','hashchange','banked'])addEventListener(n,all);all();
})();
