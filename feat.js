(()=>{
const $=i=>document.getElementById(i),el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e};
const btn=(t,f)=>el('button',{type:'button',textContent:t,onclick:f}),row=(...c)=>el('div',{className:'fx'},...c);
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){toast('الرسم ما اتحفظش، المساحة اتملت.')}};

/* قلم وتظليل على PDF */
let mode='';
const bar=row(...[['تمرير',''],['قلم','pen'],['تظليل','hi']].map(([t,m])=>btn(t,function(){mode=m;[...this.parentElement.children].forEach(b=>b.setAttribute('aria-pressed',b===this));document.querySelectorAll('.ink').forEach(c=>c.style.pointerEvents=m?'auto':'none')})),
 btn('تراجع',()=>{if(last){const s=get(last.k,[]);s.pop();put(last.k,s);last.draw()}}));
let last;$('fbody').before(bar);
new MutationObserver(()=>$('fdoc').querySelectorAll('canvas[data-n]:not([data-ink])').forEach(pg=>{
 pg.dataset.ink=1;const k='ink:'+$('fname').textContent+':'+pg.dataset.n,c=el('canvas',{className:'ink',width:1000}),w=el('div',{className:'pgw'});
 c.height=1000*parseFloat(pg.style.height)/parseFloat(pg.style.width);c.style.pointerEvents=mode?'auto':'none';pg.before(w);w.append(pg,c);
 const x=c.getContext('2d');let cur;
 const line=s=>{x.globalAlpha=s.m==='hi'?.35:1;x.strokeStyle=s.m==='hi'?'#ffd400':'#d92d20';x.lineWidth=s.m==='hi'?24:3;x.lineCap=x.lineJoin='round';x.beginPath();s.p.forEach(([a,b])=>x.lineTo(a,b));x.stroke()};
 const draw=()=>{x.clearRect(0,0,c.width,c.height);get(k,[]).forEach(line);if(cur)line(cur)};
 const at=e=>{const r=c.getBoundingClientRect();return[Math.round((e.clientX-r.left)*c.width/r.width),Math.round((e.clientY-r.top)*c.height/r.height)]};
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);cur={m:mode,p:[at(e)]}};
 c.onpointermove=e=>{if(cur){cur.p.push(at(e));draw()}};
 c.onpointerup=c.onpointercancel=()=>{if(cur){put(k,[...get(k,[]),cur]);cur=null;last={k,draw};draw()}};
 draw()})).observe($('fdoc'),{childList:true,subtree:true});
})();
