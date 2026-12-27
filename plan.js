/* خطة المذاكرة: متخزنة جوه المادة (c.plan) فبتدخل في النسخة الاحتياطية */
(()=>{
const el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e};
const num=n=>n.toLocaleString('ar-EG'),subjects=()=>(MD.load()?.courses||[]).filter(c=>!c.general);
const change=(id,fn)=>{const s=MD.load(),c=s?.courses.find(c=>c.id===id);if(c){fn(c);MD.save(s);draw()}};
const sel=el('select',{ariaLabel:'المادة',onchange:()=>prefill()}),date=el('input',{type:'date',ariaLabel:'ميعاد الامتحان'}),count=el('input',{type:'number',min:1,max:500,placeholder:'عدد المحاضرات',ariaLabel:'عدد المحاضرات'});
const prefill=()=>{const c=subjects().find(c=>c.id===sel.value);date.value=c?.examDate||'';count.value=c?.plan?.n||(MD.load()?.pages||[]).filter(p=>c&&p.courseId===c.id).length||''};
const save=()=>{const n=Math.floor(+count.value);if(!sel.value)return toast('ضيف مادة في مدوّن الأول');if(!(date.value>key(0))||!(n>0&&n<=500))return toast('اختار ميعاد امتحان جاي واكتب عدد المحاضرات');
 change(sel.value,c=>{c.examDate=date.value;c.plan={n,done:c.plan?.done||{}}});form.open=false};
const form=el('details',{},el('summary',{textContent:'＋ اعمل أو عدّل خطة'}),el('div',{style:'display:grid;gap:8px;margin-top:8px'},el('label',{},'المادة ',sel),el('label',{},'الامتحان ',date),count,el('button',{type:'button',textContent:'وزّع المحاضرات',onclick:save}),el('button',{type:'button',textContent:'افتح مدوّن (لإضافة مادة)',onclick:()=>location.hash='mudawen'})));
const list=el('div'),box=el('section',{className:'card',id:'plan'},el('h2',{textContent:'المطلوب النهارده'}),list,form);
document.getElementById('timercard').after(box);
const view=c=>{const{n,done}=c.plan,today=key(0),days=Math.round((Date.parse(c.examDate)-Date.parse(today))/864e5);
 const open=[...Array(n)].map((_,i)=>i+1).filter(i=>!done[i]||done[i]===today),quota=days>0?Math.ceil(open.length/days):open.length;
 const now=open.slice(0,quota),rest=open.slice(quota).filter(i=>!done[i]),next=[];
 for(let d=1,l=[...rest];l.length&&d<days;d++)next.push([d,l.splice(0,Math.ceil(l.length/(days-d)))]);
 const total=Object.keys(done).filter(i=>+i<=n).length;
 return el('div',{},el('h3',{textContent:c.name}),
  el('small',{textContent:(days>0?'فاضل '+num(days)+' يوم':days===0?'الامتحان النهارده':'ميعاد الامتحان فات')+' • خلصت '+num(total)+' من '+num(n)}),
  ...(now.length?now.map(i=>el('div',{style:'display:flex;gap:8px;align-items:center;min-height:44px'},
    el('label',{style:'flex:1;display:flex;flex-direction:row;align-items:center;gap:8px;margin:0'},el('input',{style:'width:22px;height:22px;flex:0 0 22px;margin:0',type:'checkbox',checked:!!done[i],onchange(){change(c.id,x=>{this.checked?x.plan.done[i]=today:delete x.plan.done[i]})}}),' محاضرة '+num(i)),
    el('button',{type:'button',textContent:'▶ ذاكرها',onclick:()=>window.studyPage(c.id,c.name+' - محاضرة '+num(i))}))):[el('p',{textContent:'خلصت كل المحاضرات ✔'})]),
  ...(next.length?[el('details',{},el('summary',{textContent:'الأيام الجاية'}),...next.map(([d,l])=>el('p',{textContent:new Date(Date.now()+d*864e5).toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'})+': محاضرة '+l.map(num).join('، ')})))]:[]),
  el('button',{type:'button',textContent:'امسح خطة المادة',onclick(){if(confirm('تمسح خطة '+c.name+'؟'))change(c.id,x=>delete x.plan)}}))};
function draw(){const s=subjects(),v=sel.value;
 sel.replaceChildren(...s.map(c=>new Option(c.name,c.id)));if(s.some(c=>c.id===v))sel.value=v;
 if(!form.open)prefill();
 const planned=s.filter(c=>c.plan&&c.examDate);
 list.replaceChildren(...(planned.length?planned.map(view):[el('p',{textContent:'لسه مفيش خطة. اعمل واحدة من تحت.'})]))}
for(const e of ['mdchange','storage','hashchange','visibilitychange'])addEventListener(e,draw);draw();
})();
