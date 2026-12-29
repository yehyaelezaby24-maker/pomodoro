/* تعريف بالتطبيق: صفحة بتظهر مرة واحدة لكل طالب أول ما يدخل، وبتتفتح تاني من «المزيد» */
(()=>{
const{el,btn,ar,load,real,hash,screen}=E,KEY='mzWelcome1',COL=['#2d5fa8','#8e2740','#1f6b78','#a4531f','#5c4a9c'];
const STEPS=[['ضيف مادتك','اكتب اسمها، وميعاد محاضرتها وامتحانها.'],['ضيف محاضراتها','كل محاضرة معاها ملفاتها ونوتها.'],['افتح «النهارده»','هتلاقي محاضرات اليوم وأقرب امتحان.'],['دوس «ذاكر»','اختار المادة، والوقت بيتحسب لها.'],['اسأل المساعد','يشرحلك محاضرتك أو يسألك فيها. أول مرة هيطلب منك مفتاح مجاني من جوجل.']];
const WHAT='كل محاضراتك وملفاتك ونوتك في مكان واحد، وكل يوم تعرف عليك إيه.';
const steps=()=>el('ol',{className:'wsteps'},STEPS.map(([t,d],i)=>el('li',{style:'--c:'+COL[i]},el('span',{className:'n',textContent:ar(i+1)}),el('span',{},el('b',{textContent:t}),el('small',{textContent:d})))));
screen('intro','تعريف بالتطبيق',()=>[el('p',{className:'note',textContent:WHAT}),steps()],'more');
/* لو التخزين مقفول ما نظهرهاش، عشان ما تطلعش كل مرة */
const seen=()=>{try{return!!localStorage.getItem(KEY)}catch(e){return true}};
/* بتفرّق بين طالب جديد وطالب عنده شغل قديم، ومش بتلمس بيانات حد */
const has=()=>{const s=load();let p=null;try{p=JSON.parse(localStorage.getItem('pomo3'))}catch(e){}return!!(s&&(real(s).length||s.pages?.length)||p?.days&&Object.keys(p.days).length)};
/* بترجع دالة بتظبط الكلام بعد ما البيانات القديمة تتحمّل */
E.welcome=()=>{if(seen()||end)return()=>{};
 const lead=el('p',{}),go=btn('',()=>d.close(),'go'),d=el('dialog',{className:'welcome'},el('div',{},el('h1',{id:'welh',textContent:'أهلًا بيك في '+APP.name}),lead,go,steps()));let first=false;
 const say=()=>{const old=has();first=!old&&hash()[0]==='uni';lead.textContent=old?'شكل التطبيق اتغيّر، وموادك ونوتك زي ما هي. ده ملخصه في خمس خطوات.':WHAT;go.textContent=first?'ابدأ بأول مادة':'ادخل التطبيق'};
 d.setAttribute('aria-labelledby','welh');d.onclose=()=>{try{localStorage.setItem(KEY,'1')}catch(e){}d.remove();if(first)document.querySelector('#vuniE .addrow input')?.focus()};
 say();document.body.append(d);d.showModal();go.focus({preventScroll:true});return say};
})();
