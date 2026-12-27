/* إصلاحات: حفظ المؤقت وترتيب الشاشة */
(()=>{
const K='pomoRun',g=i=>document.getElementById(i);
let r=null,sig='';try{r=JSON.parse(localStorage.getItem(K))}catch(e){}
const run=()=>{end&&(tick=setInterval(()=>{left=Math.max(0,(end-Date.now())/1000);if(!left)next(true);else draw()},250))};
const d0=draw;draw=()=>{d0();const s=JSON.stringify({pick,times,phase,done,total,end,left:end?0:left});if(s!==sig){sig=s;try{localStorage.setItem(K,s)}catch(e){}}};
if(r&&r.total){
 ({pick,times,phase,done,total,left,end}=r);
 [...g('presets').children].forEach(x=>x.setAttribute('aria-pressed',+x.dataset.i===pick));
 g('custom').hidden=pick!==5;if(pick===5){g('cf').value=times[0];g('cb').value=times[1]}
 if(end&&end<=Date.now()){const recent=Date.now()-end<432e5;end=0;left=0;next(recent)}
 else{if(end)left=(end-Date.now())/1000;run();draw()}
}
document.head.append(Object.assign(document.createElement('style'),{textContent:`
.col>#timercard{order:-1}#timercard{display:flex;flex-direction:column}
#timercard>#presets{order:-3}#timercard>.ring{order:-2;width:100%}#timercard>.chips:last-child{order:-1}
#exam .chips{width:100%}#exam input{width:100%;max-width:100%;min-width:0;box-sizing:border-box;margin:0}
body:not([data-view=uni]) #fabs{display:none!important}
html body #fabs>#aifab{background:var(--card)!important;color:var(--ink)!important;border:1px solid var(--line)!important}
#tour-prev[hidden],input[type=file][hidden]{display:none!important}`}));
const name=(id,t)=>{const b=g(id);if(b)b.textContent=t};
name('toolfab','📿 عاداتي');name('plusfab','🎓 أدوات المذاكرة');
})();
