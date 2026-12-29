/* الألوان: ستة أشكال. بيتحمّل الأول عشان الشاشة تفتح بلونها على طول */
window.SKIN=(()=>{
const L={dark:['غامق','#1e1e1e','#252526','#0e639c','#4fc1ff',1,'#181818'],light:['فاتح','#ffffff','#ffffff','#005fb8','#005fb8',0,'#f7f8f9'],monokai:['فحمي ووردي','#272822','#2d2e27','#c2185b','#66d9ef',1,'#1e1f1c'],
 solar:['بترولي','#002b36','#01323e','#1c6ea8','#63b8ee',1,'#00212b'],night:['أزرق ليلي','#002451','#022b5e','#2b68c5','#bbdaff',1,'#001733'],quiet:['بنفسجي هادي','#f7f6f9','#ffffff','#705697','#654a8d',0,'#efebf4']};
const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const sys=matchMedia('(prefers-color-scheme:dark)'),root=document.documentElement;
/* اللي كان مختار فاتح أو غامق أو تلقائي بيفضل على اختياره */
const saved=()=>{const k=get('pomoSkin');if(L[k]||k==='auto')return k;const t=get('pomoTheme');return t==='light'?'light':t===''?'auto':'dark'};
let pick=saved(),color=get('pomoColor')||'';
const now=()=>pick==='auto'?(sys.matches?'dark':'light'):pick;
/* أي لون بيتظبط لحد ما يتقري على الخلفية اللي تحته */
const rgb=h=>{h=String(h).replace('#','');if(h.length===3)h=[...h].map(x=>x+x).join('');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))},hex=a=>'#'+a.map(x=>Math.round(x).toString(16).padStart(2,'0')).join('');
const lum=h=>{const[r,g,b]=rgb(h).map(x=>(x/=255)<=.03928?x/12.92:((x+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b},ratio=(a,b)=>{const[x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return(x+.05)/(y+.05)};
const memo={},fit=(c,bg,min=4.5)=>{if(!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c||''))c='#2d5fa8';const k=c+bg+min;if(memo[k])return memo[k];const to=lum(bg)<.25?255:0;let x=rgb(c),i=0;while(ratio(hex(x),bg)<min&&i++<40)x=x.map(v=>v+(to-v)*.07);return memo[k]=hex(x)};
const fill=c=>fit(c,'#ffffff',4.6),mark=c=>fit(c,L[now()][2],4.6);
const apply=()=>{const k=now(),t=L[k];root.dataset.skin=k;root.dataset.theme=t[5]?'dark':'light';for(const[n,v]of[['--btn',fill(color)],['--a',mark(color)]])color?root.style.setProperty(n,v):root.style.removeProperty(n);
 document.querySelector('meta[name=theme-color]')?.setAttribute('content',t[6]);dispatchEvent(new Event('skin'))};
const set=k=>{pick=k;put('pomoSkin',k);put('pomoTheme',k==='auto'?'':L[k][5]?'dark':'light');apply()},setColor=c=>{color=c;put('pomoColor',c);apply()};
sys.addEventListener?.('change',()=>pick==='auto'&&apply());addEventListener('storage',e=>{if(/^pomo(Skin|Color)$/.test(e.key)){pick=saved();color=get('pomoColor')||'';apply()}});
apply();
return{L,now,fill,mark,fit,ratio,set,setColor,get pick(){return pick},get color(){return color}}})();
