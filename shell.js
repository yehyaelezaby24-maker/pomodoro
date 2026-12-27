/* الشكل الجديد: النهارده، موادي، المؤقت، المزيد */
(()=>{
const el=(t,p={})=>Object.assign(document.createElement(t),p),nav=document.querySelector('nav');
const svg=d=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
document.head.append(el('link',{rel:'stylesheet',href:'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;600;700&display=swap'}),el('style',{textContent:`
body,button,input,select,textarea{font-family:'IBM Plex Sans Arabic',system-ui,sans-serif}
.card{border-radius:18px;box-shadow:none}button,input,select,textarea{border-radius:14px}button{min-height:46px}
#vmore{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:12px}#vmore[hidden]{display:none}
#vmore a{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;min-height:104px;background:var(--card);border:1px solid var(--line);border-radius:18px;color:var(--ink);text-decoration:none;font-weight:700}#vmore a svg{width:28px;height:28px;color:var(--a)}
nav .brand{order:-2}nav a[data-main]{order:-1}#more-link{display:none}
@media(max-width:859px){html body nav[aria-label] a[href]:not([data-main]){display:none}html body nav[aria-label] a[data-main],html body nav #more-link{display:flex}}`}));
const more=el('section',{id:'vmore',hidden:true});document.querySelector('main').append(more);
const ml=el('a',{id:'more-link',href:'#more',innerHTML:svg('M4 6h16M4 12h16M4 18h16')+'المزيد'});ml.dataset.main=1;nav.append(ml);
const nl=nav.querySelector('a[href="#mudawen"]');if(nl)nl.lastChild.textContent='ملاحظاتي';
['#uni','#courses','#timer','#mudawen'].forEach(h=>{const a=nav.querySelector(`a[href="${h}"]`);if(a){a.dataset.main=1;nav.append(a)}});nav.append(ml);
views.more=more;titles.more='كل الأقسام';
const fill=()=>{more.replaceChildren(...[...nav.querySelectorAll('a:not([data-main])')].map(a=>el('a',{href:a.getAttribute('href'),innerHTML:a.innerHTML})));
 const h=location.hash||'#timer';if(!nav.querySelector(`a[data-main][href="${h}"]`))ml.setAttribute('aria-current','page')};
addEventListener('hashchange',()=>setTimeout(fill));
let start=null;try{start=localStorage.getItem('start')}catch(e){}
if(start===null&&!location.hash&&!location.search)location.hash='uni';
route();fill();
})();
