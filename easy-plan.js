/* الشكل الجديد (2ب): خطة الامتحانات من محاضرات الطالب نفسها، والتنبيهات اللي في «النهارده» */
(()=>{
const{$,el,btn,ar,today,isDate,daysTo,when,many,load,edit,real,course,lecs,label,col,newPage,mark,setUndo,to,screen,paint}=E;
const DONE='خلصت',dayName=d=>{const x=new Date();x.setDate(x.getDate()+d);return x.toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'})};
/* نصيب كل يوم = الباقي على الأيام اللي قبل الامتحان. اللي خلص النهارده بيفضل ظاهر لآخر اليوم */
const planOf=(s,c)=>{const l=lecs(s,c),days=isDate(c.examDate)?daysTo(c.examDate):-1,left=l.filter(p=>p.status!==DONE),did=l.filter(p=>p.status===DONE&&p.doneAt===today());
 if(days<0)return{c,l,left,days,now:[],next:[]};const open=left.length+did.length,quota=days>0?Math.ceil(open/days):open,first=[...left].sort((a,b)=>(b.status==='بذاكرها')-(a.status==='بذاكرها')||a.n-b.n),take=Math.max(0,quota-did.length),now=[...did,...first.slice(0,take)].sort((a,b)=>a.n-b.n),rest=first.slice(take).sort((a,b)=>a.n-b.n),next=[];
 for(let d=1;rest.length&&d<days;d++)next.push([d,rest.splice(0,Math.ceil(rest.length/(days-d)))]);
 return{c,l,left,days,now,next,quota}};
const plans=s=>real(s).map(c=>planOf(s,c)).filter(p=>p.days>=0).sort((a,b)=>a.days-b.days);
const row=(c,p,sub)=>el('div',{className:'line'+(p.status===DONE?' done':''),...col(c)},el('input',{type:'checkbox',className:'tick',checked:p.status===DONE,ariaLabel:'خلصت '+label(p),onchange(){const on=this.checked;E.setPage(p.id,x=>mark(x,on?DONE:'لسه'))}}),el('span',{className:'pin'}),
 el('a',{className:'b',href:'#course/'+encodeURIComponent(c.id)+'/'+encodeURIComponent(p.id)},el('b',{textContent:label(p),dir:'auto'}),el('small',{textContent:sub})));
/* خطة الأرقام القديمة: بتتحول لمحاضرات بعلاماتها لو الطالب وافق */
const oldPlan=s=>{const c=real(s).find(c=>{const p=c.plan;if(!(p?.n>0)||c.planMoved||(isDate(c.examDate)&&daysTo(c.examDate)<0))return false;const l=new Map(lecs(s,c).map(x=>[x.n,x]));for(let i=1;i<=p.n;i++)if(!l.has(i)||(p.done?.[i]&&l.get(i).status!==DONE))return true;return false});if(!c)return null;
 const was=localStorage.getItem(E.K);
 return el('div',{className:'err calm wide'},el('span',{textContent:'كان عندك خطة لـ«'+c.name+'» على '+many(c.plan.n,'محاضرة واحدة','محاضرتين','محاضرات','محاضرة')+'. نضيف الناقص منهم بأرقامهم، واللي خلصته يفضل متعلّم؟'}),
  btn('ضيفهم',()=>{edit(s=>{const x=course(s,c.id),l=new Map(lecs(s,x).map(p=>[p.n,p]));for(let i=1;i<=Math.min(500,x.plan.n);i++){let p=l.get(i);if(!p){p=newPage(s,x,'lec');p.n=i}const d=x.plan.done?.[i];if(d&&p.status!==DONE)mark(p,DONE,typeof d==='string'?d:today())}x.planMoved=true},false);setUndo('محاضرات الخطة اتضافت.',()=>localStorage.setItem(E.K,was));paint()},'go'),
  btn('مش محتاجهم',()=>edit(s=>{course(s,c.id).planMoved=true})))};
/* لو نصيب النهارده هو المحاضرة اللي في الكارت الكبير بس، مش بيتكرر */
E.todayExtra=(s,shown)=>{let l=plans(s).flatMap(x=>x.now.map(p=>[x,p]));if(l.length===1&&l[0][1].id===shown)l=[];const n=l.filter(([,p])=>p.status===DONE).length;
 return[oldPlan(s),l.length?el('div',{className:'wide'},el('h2',{},'خطة النهارده',el('small',{textContent:n===l.length?' خلصتها كلها':n?' خلصت '+ar(n)+' من '+ar(l.length):''})),
  el('div',{className:'list'},l.slice(0,6).map(([x,p])=>row(x.c,p,x.c.name+(x.days===0?'، امتحانها النهارده':'، الامتحان '+when(x.c.examDate)))),el('a',{className:'line more',href:'#plan',textContent:l.length>6?'الباقي وخطة الأيام الجاية':'خطة الأيام الجاية'}))):null]};
/* أخبار الدفعة، والتذكير بالنسخة الاحتياطية */
E.todayEnd=s=>{const news=E.news?.()||[],b=+localStorage.getItem('uniBak'),d=b?Math.floor((Date.now()-b)/864e5):0;
 return[news.length?el('div',{className:'wide'},el('h2',{textContent:'أخبار الدفعة'}),el('div',{className:'list'},news.slice(0,3).map(t=>el('div',{className:'line'},el('span',{className:'b',textContent:t,dir:'auto'}))),news.length>3?el('a',{className:'line more',href:'#batch',textContent:'كل الأخبار'}):null)):null,
  E.stale?.(s)?el('div',{className:'err calm wide'},el('span',{textContent:(b?'آخر نسخة احتياطية من '+many(d,'يوم','يومين','أيام','يوم'):'لسه ما نزّلتش نسخة احتياطية')+'. موادك محفوظة على الجهاز ده بس.'}),btn('خد نسخة',()=>to('backup'))):null]};
let counts={};
screen('plan','خطة الامتحانات',s=>{const l=plans(s),all=real(s);if(!all.length)return el('div',{className:'empty'},el('b',{textContent:'ضيف مادة الأول.'}),E.courseAdder());
 const byDay=new Map;for(const x of l){if(x.now.length)byDay.set(0,[...(byDay.get(0)||[]),[x.c,x.now]]);for(const[d,p]of x.next)byDay.set(d,[...(byDay.get(d)||[]),[x.c,p]]);byDay.set(x.days,[...(byDay.get(x.days)||[]),[x.c,null]])}
 const days=[...byDay.keys()].sort((a,b)=>a-b),show=d=>el('div',{},el('h2',{textContent:d===0?'النهارده':d===1?'بكرة':dayName(d)}),el('div',{className:'list'},byDay.get(d).flatMap(([c,p])=>p?(d===0?p.map(p=>row(c,p,c.name)):[el('a',{className:'line',href:'#course/'+encodeURIComponent(c.id),...col(c)},el('span',{className:'pin'}),el('span',{className:'b'},el('b',{textContent:c.name}),el('small',{textContent:p.map(label).join('، '),dir:'auto'})))]):[el('div',{className:'line',...col(c)},el('span',{className:'pin'}),el('span',{className:'b'},el('b',{textContent:(/^امتحان/.test(c.name)?'':'امتحان ')+c.name}),el('small',{className:'soon',textContent:'بالتوفيق'})))])));
 const undated=all.filter(c=>!isDate(c.examDate)||daysTo(c.examDate)<0),empty=l.filter(x=>!x.l.length);
 return[oldPlan(s),l.length?el('div',{className:'list'},l.map(x=>el('div',{className:'line',...col(x.c)},el('span',{className:'pin'}),el('span',{className:'b'},el('b',{textContent:x.c.name}),el('small',{textContent:'الامتحان '+when(x.c.examDate)+'، '+(!x.l.length?'لسه مفيهاش محاضرات':x.left.length?'فاضل '+many(x.left.length,'محاضرة واحدة','محاضرتين','محاضرات','محاضرة')+(x.days>0&&x.quota?'، '+ar(x.quota)+' كل يوم':''):'خلصت كل محاضراتها')}))))):el('div',{className:'empty'},el('b',{textContent:'لسه مفيش مواعيد امتحانات'}),'حدد ميعاد امتحان أي مادة، والمحاضرات اللي فاضلة هتتوزع لوحدها على الأيام.'),
  empty.map(({c})=>el('div',{className:'lecture',...col(c)},el('h3',{textContent:c.name+' فيها كام محاضرة؟'}),el('p',{className:'note',textContent:'هيتضافوا بأرقامهم مرة واحدة، وتقدر تسمّي كل واحدة بعدين.'}),el('div',{className:'two'},el('input',{type:'number',min:1,max:100,inputMode:'numeric',value:counts[c.id]||'',placeholder:'مثلًا: 12',ariaLabel:'عدد محاضرات '+c.name,oninput(){counts[c.id]=this.value}}),btn('ضيفهم',()=>{const n=Math.floor(+counts[c.id]);if(!(n>0&&n<=100))return toast('اكتب رقم من ١ لـ ١٠٠.');const was=localStorage.getItem(E.K);edit(s=>{for(let i=0;i<n;i++)newPage(s,course(s,c.id),'lec')},false);delete counts[c.id];setUndo('اتضافت محاضرات '+c.name+'.',()=>localStorage.setItem(E.K,was));paint()},'go')))),
  days.slice(0,7).map(show),days.length>7?el('details',{className:'fold'},el('summary',{textContent:'باقي الأيام ('+ar(days.length-7)+')'}),days.slice(7).map(show)):null,
  undated.length?el('div',{className:'lecture'},el('h3',{textContent:'من غير ميعاد امتحان'}),el('div',{className:'tools'},undated.map(c=>btn(c.name,()=>E.openForm(c.id))))):null]},'more');
Object.assign(E,{planOf,plans});
})();
