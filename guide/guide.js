/* الدليل: شاشة عادية من شاشات التطبيق. كل قسم ليه لينك (#guide/key)، فزرار الرجوع بيشتغل لوحده.
   الكلام كله في guide-text.js، والصور في img/. لو صورة ما نزلتش بتختفي والكلام بيفضل. */
(()=>{
const{ar,screen}=E,X=window.GUIDE_TEXT,BASE=(document.currentScript?.src||'').replace(/[^/]*$/,'')+'img/';
const el=(t,p={},...c)=>{const{style,cur,...r}=p,e=Object.assign(document.createElement(t),r);if(style)e.setAttribute('style',style);if(cur)e.setAttribute('aria-current','true');e.append(...c.flat().filter(x=>x!=null&&x!==false));return e};
const plain=t=>String(t).normalize('NFKD').replace(/[\u064b-\u065f\u0670\u0640\u0653-\u0655]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').toLowerCase();
/* قسم من غير كلام مكتوب مش بيظهر للطالب */
const groups=X.groups.map(g=>({...g,s:g.s.filter(s=>X.body[s.id])})).filter(g=>g.s.length),find=i=>{for(const g of groups)for(const s of g.s)if(s.id===i)return[g,s]};
const pic=(n,alt)=>el('img',{className:'gd-pic',src:BASE+n+'.webp',alt,loading:'lazy',onerror(){this.remove()}});
const google=()=>el('div',{className:'gd-goog'},el('small',{textContent:'رسم توضيحي لصفحة جوجل، والمفتاح متغطي'}),el('div',{className:'r'},el('span',{className:'bt',textContent:'Create API key'})),el('div',{className:'r'},el('span',{className:'k',textContent:'••••••••••••'}),el('span',{className:'cp',textContent:'Copy'})));
const article=(g,s)=>{let n=0;const B={p:t=>el('p',{textContent:t}),h:t=>el('h3',{textContent:t}),li:t=>el('div',{className:'gd-li'},el('i'),el('span',{textContent:t})),tip:t=>el('div',{className:'gd-tip',textContent:t}),warn:t=>el('div',{className:'gd-warn',textContent:t}),img:pic,
  ask:(a,b)=>el('div',{className:'gd-ask'},el('b',{textContent:a}),el('p',{textContent:b})),
  step:(a,b,i)=>el('div',{className:'gd-step'+(i?'':' plain')},el('div',{className:'hd'},el('span',{className:'n',textContent:ar(++n)}),el('b',{textContent:a})),el('p',{textContent:b}),i==='google'?google():i?pic(i,a):null),
  go:(t,h)=>el('a',{className:'gd-go',href:h,textContent:t})};
 return el('div',{className:'gd-art',style:'--c:'+g.c},el('a',{className:'crumb gd-back',href:'#guide',textContent:'‹ كل الدليل'}),el('h2',{textContent:s.t}),...X.body[s.id].map(([k,...a])=>B[k](...a)))};
const wide=matchMedia('(min-width:860px)');
screen('guide','الدليل',(_,want='')=>{const f=find(want)||(wide.matches?[groups[0],groups[0].s[0]]:null),id=f?.[1].id,list=el('div',{className:'gd-groups'});
 const menu=q=>{const w=plain(q).split(/\s+/).filter(Boolean),hit=s=>{const t=plain(s.t+' '+s.d+' '+X.body[s.id].flat().join(' '));return w.every(x=>t.includes(x))},out=groups.map(g=>({g,s:g.s.filter(hit)})).filter(x=>x.s.length);
  list.replaceChildren(...(out.length?out.map(({g,s})=>el('div',{style:'--c:'+g.c},el('span',{className:'gd-tab',textContent:g.t}),el('div',{className:'gd-list'},s.map(s=>el('a',{href:'#guide/'+s.id,cur:s.id===id},el('b',{textContent:s.t}),el('small',{textContent:s.d})))))):[el('p',{className:'gd-none',textContent:'مفيش حاجة بالكلمة دي. جرّب كلمة تانية، أو امسحها وشوف القايمة كلها.'})]))};
 menu('');const input=el('input',{type:'search',className:'gd-find',placeholder:'بتدوّر على إيه؟',ariaLabel:'دوّر في الدليل',oninput(){menu(this.value)}});
 const tour=(t,i)=>el('button',{type:'button',className:'gd-tour',textContent:t,onclick(){E.tourAt=null;E.tour(i,true)}}),at=E.tourAt;
 return el('div',{className:'gd'+(find(want)?' open':'')},el('div',{className:'gd-side'},tour('جولة سريعة على الأقسام',1),input,list),el('div',{className:'gd-main'},at&&find(want)?tour('كمّل الجولة',at):null,f?article(...f):null))},'more');
})();
