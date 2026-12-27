/* تبويب مدوّن: التطبيق كامل في إطار، وبياناته زي ما هي */
(()=>{
const box=document.createElement('section'),nav=document.querySelector('nav');
box.id='vmudawen';box.hidden=true;
box.style.cssText='position:fixed;top:0;left:0;z-index:7;background:var(--card)';
const frame=document.createElement('iframe');
frame.title='مدوّن';frame.style.cssText='width:100%;height:100%;border:0;display:block';
box.append(frame);document.body.append(box);
const link=document.createElement('a');link.href='#mudawen';link.innerHTML=icon('note')+'مدوّن';
nav.querySelector('a[href="#stats"]').after(link);
const fit=()=>{const side=nav.offsetWidth<innerWidth;
box.style.right=side?nav.offsetWidth+'px':'0';box.style.bottom=side?'0':nav.offsetHeight+'px'};
new ResizeObserver(fit).observe(nav);addEventListener('resize',fit);
const css=document.createElement('style');
/* على التلفون: التبويبات بتتسحب بدل ما تتزاحم، ومدوّن بياخد الشاشة كلها */
css.textContent='.col{grid-template-columns:minmax(0,1fr)}main>*,.col>*{min-width:0}@media(max-width:859px){body nav{overflow-x:auto;scrollbar-width:none}html body nav[aria-label] a[href]{flex:1 0 64px;font-size:.7rem;white-space:nowrap;min-height:48px}}body[data-view=mudawen]>:not(nav,#vmudawen,dialog,script,style,#toast){visibility:hidden}';
document.head.append(css);
const show=()=>setTimeout(()=>nav.querySelector('[aria-current]')?.scrollIntoView({block:'nearest',inline:'center'}),50);
addEventListener('hashchange',show);show();
views.mudawen=box;titles.mudawen='مدوّن';
const load=()=>{if(location.hash==='#mudawen'&&!frame.src)frame.src='mudawen.html'};
addEventListener('hashchange',load);
const old=()=>{if(location.hash==='#notes'||location.hash==='#lectures')location.replace('#mudawen')};addEventListener('hashchange',old);old();load();route();
})();
