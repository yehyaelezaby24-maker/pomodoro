(()=>{
const $=i=>document.getElementById(i),el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e};
const root=$('vdua'),home=el('div',{id:'ahome'}),page=el('div',{id:'apage'}),num=n=>n.toLocaleString('ar-EG');
const plain=s=>s.replace(/[\u064b-\u065f\u0670\u0640]/g,'').replace(/[أإآ]/g,'ا');
const day=new Date().toDateString();let C={};try{const x=JSON.parse(localStorage.getItem('hisn'));if(x.day===day)C=x.c}catch(e){}
const show=v=>{root.dataset.v=v;scrollTo(0,0)};
const back=el('button',{className:'aback',textContent:'‹ كل الأقسام',onclick:()=>show('home')});
root.prepend(home,back,page);const rem=document.querySelector('.rem');if(rem)root.append(rem);root.dataset.v='home';
const tile=(icon,title,sub,go)=>el('button',{className:'atile',onclick:go},el('i',{textContent:icon}),el('b',{textContent:title}),el('small',{textContent:sub}));
const section=(title,tiles)=>el('section',{},el('h3',{textContent:title}),el('div',{className:'agrid'},...tiles));
const openCat=([id,name,list])=>{page.replaceChildren(el('h2',{textContent:name}),...list.map(([t,n],i)=>{const k=id+':'+i,b=el('button',{className:'acount'}),card=el('div',{className:'acard'},el('p',{textContent:t}),b);
 const draw=()=>{const v=C[k]||0;b.textContent=num(v)+' / '+num(n);card.classList.toggle('done',v>=n)};
 b.onclick=()=>{if((C[k]||0)>=n)return;C[k]=(C[k]||0)+1;draw();navigator.vibrate?.(C[k]>=n?90:20);try{localStorage.setItem('hisn',JSON.stringify({day,c:C}))}catch(e){}};draw();return card}));show('page')};
const G=[['🕌','الصلاة والمسجد',/مسجد|وضو|اذان|استفتاح|ركوع|سجود|سجدتين|تشهد|السلام من|استخارة|قنوت|الوتر|الصلاة على النبي/],
['🕋','الحج والعمرة',/حج|عمرة|محرم|الركن|الصفا|عرفة|المشعر|الجمار|الحجر الاسود/],
['🍽','الطعام والصيام',/طعام|صائم|افطار|الصيام|شرب|الثمر|الضيف|سقاه/],
['🧳','السفر والطريق',/سفر|مسافر|المركوب|الركوب|القرية|السوق|تعس|المقيم/],
['🤲','الهم والكرب',/هم |الهم|كرب|دين|خوف|خاف|ظلم|العدو|وسوس|استصعب|اذنب|الشيطان|يغلبه|الغضب|فزع|رؤيا|تقلب/],
['🤍','المرض والجنائز',/مريض|ميت|محتضر|مصيبة|تعزية|القبر|القبور|وجع|المصيبة|الفرط/],
['🌧','الطبيعة',/الريح|الرعد|مطر|استسقاء|استصحاء|الهلال/],
['🏠','البيت واليوم',/استيقاظ|النوم|الخلاء|المنزل|ثوب/],
['🌿','أذكار متنوعة',/./]];
fetch('adhkar.json').then(r=>r.json()).then(async A=>{
 const lib=await(await fetch('lib.json')).json();
 const catTile=(icon,c)=>tile(icon,c[1],num(c[2].length)+' ذكر',()=>openCat(c));
 const I={'الصباح':'🌅','المساء':'🌇','النوم':'🌙','بعد الصلاة':'🕌','التسبيح':'📿','من القرآن':'📖','المذاكرة':'📚'},order=Object.keys(I);
 const main=[...$('dtabs').children].sort((a,b)=>order.indexOf(a.textContent)-order.indexOf(b.textContent)).map(b=>tile(I[b.textContent]||'📿',b.textContent,'بالعداد',()=>{b.click();show('main')}));
 const quran=Object.entries(lib).map(([k,v])=>tile('📖',k,num(v.length),()=>{page.replaceChildren(el('h2',{textContent:k}),...v.map(([t,s])=>el('div',{className:'acard'},el('p',{textContent:t}),el('small',{textContent:s}))));show('page')}));
 const left=[...A],groups=G.map(([icon,title,re])=>{const mine=left.filter(c=>re.test(plain(c[1])));mine.forEach(c=>left.splice(left.indexOf(c),1));return{icon,title,mine}});
 const body=el('div'),all=()=>body.replaceChildren(section('أهم الأذكار',main),section('قرآن وحديث',quran),...[7,0,4,2,3,5,1,6,8].map(i=>groups[i]).filter(g=>g.mine.length).map(g=>el('details',{className:'agroup'},el('summary',{textContent:`${g.icon} ${g.title} (${num(g.mine.length)})`}),el('div',{className:'agrid'},...g.mine.map(c=>catTile(g.icon,c))))));
 const search=el('input',{type:'search',ariaLabel:'بحث في الأذكار',placeholder:'دوّر على ذكر أو مناسبة',oninput(){const q=plain(this.value.trim());if(!q)return all();body.replaceChildren(el('div',{className:'agrid'},...A.filter(c=>plain(c[1]).includes(q)).map(c=>catTile('📿',c))))}});
 home.append(search,body,el('small',{textContent:'باقي الأقسام من كتاب حصن المسلم.'}));all()});
})();
