/* تعريف بالتطبيق، وجولة على الأقسام بتظهر مرة واحدة لكل طالب أول ما يدخل. الصفحة بتتفتح من «المزيد»، والجولة من «الدليل» */
(()=>{
const{$,el,btn,ar,load,real,hash,to,screen}=E,KEY='mzWelcome1',TOUR='mzTour1',COL=['#2d5fa8','#8e2740','#1f6b78','#a4531f','#5c4a9c'];
const STEPS=[['ضيف مادتك','اكتب اسمها، وميعاد محاضرتها وامتحانها.'],['ضيف محاضراتها','كل محاضرة معاها ملفاتها ونوتها.'],['افتح «النهارده»','هتلاقي محاضرات اليوم وأقرب امتحان.'],['دوس «ذاكر»','اختار المادة، والوقت بيتحسب لها.'],['اسأل المساعد','يشرحلك محاضرتك أو يسألك فيها. أول مرة هيطلب منك مفتاح مجاني من جوجل.']];
const WHAT='كل محاضراتك وملفاتك ونوتك في مكان واحد، وكل يوم تعرف عليك إيه.';
const steps=()=>el('ol',{className:'wsteps'},STEPS.map(([t,d],i)=>el('li',{style:'--c:'+COL[i]},el('span',{className:'n',textContent:ar(i+1)}),el('span',{},el('b',{textContent:t}),el('small',{textContent:d})))));
/* الآيفون بيفصل بين سفاري والأيقونة: اللي يتحفظ في واحد مش بيظهر في التاني */
const phone=old=>/iphone|ipad|ipod/i.test(navigator.userAgent)&&!navigator.standalone?el('p',{className:'ios'},el('b',{textContent:'معاك آيفون؟ '}),'من سفاري دوس «مشاركة»، وبعدها «إضافة إلى الشاشة الرئيسية»، وابدأ من الأيقونة. اللي تكتبه هنا مش بيظهر جواها'+(old?'، فانقل اللي عندك بـ«نسخة احتياطية».':'.')):null;
screen('intro','تعريف بالتطبيق',()=>[el('p',{className:'note',textContent:WHAT}),phone(has()),steps(),el('div',{className:'tools'},btn('جولة على الأقسام',()=>tour(1,true))),el('a',{className:'quietlink',href:'#guide',textContent:'عايز شرح كل حاجة بالصور؟ افتح الدليل'})],'more');
/* لو التخزين مقفول ما نظهرهاش، عشان ما تطلعش كل مرة */
const seen=()=>{try{return!!localStorage.getItem(TOUR)}catch(e){return true}};
/* بتفرّق بين طالب جديد وطالب عنده شغل قديم، ومش بتلمس بيانات حد */
const has=()=>{const s=load();let p=null;try{p=JSON.parse(localStorage.getItem('pomo3'))}catch(e){}return!!(s&&(real(s).length||s.pages?.length)||p?.days&&Object.keys(p.days).length)};

/* ---------- جولة على الأقسام: ترحيب، وكارت لكل قسم، وفي الآخر الخطوات الخمسة ----------
   الأقسام والصور في GUIDE_TEXT.tour، والكلام نفسه جاي من سطور الدليل، فمفيش حاجة مكتوبة مرتين */
const cards=()=>{const X=window.GUIDE_TEXT;return(X?.tour||[]).map(c=>{const m='«'+c.t+'»: ',li=X.body.tabs.find(x=>x[0]==='li'&&x[1].startsWith(m));return{...c,x:li?li[1].slice(m.length):X.body[c.g].find(x=>x[0]==='p')[1]}})};
const side=matchMedia('(min-width:860px)'),BASE='guide/img/';
let open=null;
/* i: من فين تبدأ. ٠ الترحيب، وبعده الأقسام. again: الطالب فتحها بنفسه من الدليل */
const tour=(i=0,again)=>{if(open)return open;const C=cards(),N=()=>C.length+(has()?0:1),box=el('div',{className:'tbody',ariaLive:'polite'}),bar=el('div',{className:'tbar'}),
  skip=btn(again?'اقفل':'تخطّي',()=>d.close(),'tskip'),back=btn('السابق',()=>move(-1)),next=btn('',()=>i>=N()?end_():move(1),'go'),foot=el('div',{className:'tfoot'},back,next),d=el('dialog',{className:'welcome tour'},el('div',{className:'tin'},el('div',{className:'ttop'},bar,skip),box,foot));let start=false;
 const move=n=>{const k=Math.min(N(),Math.max(again?1:0,i+n));if(k===i)return;i=k;draw();d.scrollTop=0},end_=()=>{start=!has();d.close()};
 const hello=()=>{const old=has();return[el('img',{src:$('mark').src,alt:'',className:'wmark',width:84,height:84}),el('h1',{id:'welh',textContent:'أهلًا بيك في «'+APP.name+'»'}),el('p',{className:'wline',textContent:APP.line}),el('p',{textContent:old?'موادك ونوتك زي ما هي. تعالى نعدّي على الأقسام بسرعة: كل قسم بيعمل إيه، وتستخدمه إمتى.':WHAT+' تعالى نعدّي على الأقسام بسرعة.'}),phone(old)]};
 const card=c=>{const more=c.k==='more',pic=c.l?el('div',{className:'tgrid'},c.l.map(k=>el('span',{innerHTML:E.ico(E.icons[k],24)},el('small',{textContent:E.names[k]})))):el('div',{className:'tpic'},el('img',{src:BASE+c.i+'.webp',alt:'',onerror(){pic.remove()}}));
  return[pic,el('div',{className:'ttxt'},el('div',{className:'thead'},el('span',{className:'tico',innerHTML:E.ico(E.icons[c.k],26)}),el('span',{},el('h1',{id:'welh',textContent:side.matches&&more?'باقي الأقسام':c.t}),el('small',{textContent:side.matches?'في القايمة على الجنب':c.in?'جوه «المزيد»':'في الشريط اللي تحت'}))),
   el('p',{textContent:c.x}),el('a',{className:'quietlink',href:'#guide/'+c.g,textContent:'اقرا عنه في الدليل',onclick(){left=i;d.close()}}),i===N()?note():null)]};
 const note=()=>el('small',{className:'note',textContent:'الجولة دي هتلاقيها في أي وقت في «الدليل».'});
 /* الخطوات الخمسة للي لسه ما ضافش حاجة. اللي عنده مواد جولته بتخلص عند آخر قسم */
 const last=()=>[el('h1',{id:'welh',textContent:'تبدأ منين؟'}),steps(),note()];
 const draw=()=>{const c=C[i-1];box.className='tbody '+(i===0?'thello':c?'tcard':'tlast');box.replaceChildren(...(i===0?hello():c?card(c):last()).filter(Boolean));
  bar.replaceChildren(...(c?[el('span',{className:'tnum',textContent:ar(i)+' من '+ar(C.length)}),el('span',{className:'tdots',ariaHidden:'true'},C.map((_,k)=>el('i',{className:k<i?'on':''})))]:[]));
  back.hidden=i<=(again?1:0);skip.hidden=i===N();next.textContent=i===0?'ابدأ الجولة':i<N()?'التالي':has()?(again?'تمام':'ادخل التطبيق'):'ابدأ بأول مادة';if(C[i]?.i)new Image().src=BASE+C[i].i+'.webp'};
 let left=null,x0=null,y0=0;
 /* من اليمين للشمال: السهم الشمال والسحب لليمين بيودّوك للي بعده */
 d.onkeydown=e=>{if(e.key==='ArrowLeft'&&i<N())move(1);else if(e.key==='ArrowRight')move(-1)};
 d.addEventListener('touchstart',e=>{const t=e.touches;x0=t.length===1?t[0].clientX:null;y0=t[0].clientY},{passive:true});
 d.addEventListener('touchend',e=>{if(x0==null)return;const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;x0=null;if(Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(dy)){if(dx<0)move(-1);else if(i<N())move(1)}},{passive:true});
 d.setAttribute('aria-labelledby','welh');d.onclose=()=>{try{localStorage.setItem(TOUR,'1');localStorage.setItem(KEY,'1')}catch(e){}E.tourAt=left;open=null;d.remove();if(start){const go=()=>document.querySelector('#vuniE .addrow input')?.focus();if(hash()[0]==='uni')go();else{to('uni');setTimeout(go,120)}}};
 draw();document.body.append(d);d.showModal();next.focus({preventScroll:true});return open={draw:()=>i===0&&draw()}};
E.tour=tour;E.tourAt=null;
/* أول دخول، مرة واحدة لكل طالب، القديم والجديد. لو الوقت شغال أو فيه امتحان مفتوح أو حاجة جاية من تطبيق تاني، بتستنى المرة الجاية.
   بترجع دالة بتظبط الكلام بعد ما البيانات القديمة تتحمّل */
E.welcome=()=>{if(seen()||end||location.search||E.quiz?.D.run)return()=>{};return tour().draw};
})();
