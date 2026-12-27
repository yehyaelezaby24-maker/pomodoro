/* متابعة المذاكرة لكل مادة */
(()=>{
const el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e},$=i=>document.getElementById(i);
const subjects=()=>(MD.load()?.courses||[]).filter(c=>!c.general);
const pick=v=>{sel.value=v;if(sel.selectedIndex<0)sel.value='';localStorage.setItem('mz_course',JSON.stringify(sel.value))};
const sel=el('select',{id:'tcourse',onchange(){pick(this.value)}});
$('timercard').querySelector('.task').before(el('label',{},'بتذاكر مادة إيه؟ ',sel));
const fill=()=>{sel.replaceChildren(new Option('من غير مادة',''),...subjects().map(c=>new Option(c.name,c.id)));let v='';try{v=JSON.parse(localStorage.getItem('mz_course'))||''}catch(e){}sel.value=v;if(sel.selectedIndex<0)sel.value=''};
const box=el('section',{className:'card',id:'subjects'});$('today').closest('section').after(box);
const num=n=>Math.round(n).toLocaleString('ar-EG');
const report=()=>{const today=Date.parse(key(0)),rows=subjects().map(c=>{let week=0,all=0,last=Infinity;
  for(const[d,v]of Object.entries(data.days)){const m=v.c?.[c.id];if(!m)continue;const age=Math.round((today-Date.parse(d))/864e5);all+=m;if(age<7)week+=m;last=Math.min(last,age)}
  return{name:c.name,week,all,last}});
 const max=Math.max(1,...rows.map(r=>r.week)),old=[...rows].sort((a,b)=>b.last-a.last||a.all-b.all)[0];
 box.replaceChildren(el('h2',{textContent:'دقايق كل مادة'}),
  el('p',{id:'neglect',textContent:!rows.length?'ضيف موادك في مدوّن علشان تتابعها.':old.last===0?'ذاكرت كل موادك النهارده، برافو.':'المادة المهملة: '+old.name+(old.last===Infinity?' (لسه ما ذاكرتهاش)':' (من '+num(old.last)+' يوم)')}),
  ...rows.sort((a,b)=>b.week-a.week).map(r=>el('div',{},el('b',{textContent:r.name}),el('small',{textContent:' • آخر ٧ أيام: '+num(r.week)+' د • الإجمالي: '+num(r.all)+' د'}),el('progress',{max,value:r.week,style:'width:100%;accent-color:var(--a)'}))))};
const next0=next;next=finished=>{const cid=sel.value,mins=total/60,was=phase;next0(finished);
 if(finished&&was==='focus'&&cid){const d=data.days[key(0)];d.c={...d.c,[cid]:(d.c?.[cid]||0)+mins};try{localStorage.setItem('pomo3',JSON.stringify(data))}catch(e){}report()}};
const draw0=draw;draw=()=>{draw0();sel.disabled=!!end&&phase==='focus'};
window.studyPage=(cid,title)=>{fill();if(!sel.disabled)pick(cid);$('task').value=title;$('task').oninput();location.hash='timer'};
const all=()=>{fill();report()};for(const n of ['mdchange','storage','hashchange'])addEventListener(n,all);all();
})();
