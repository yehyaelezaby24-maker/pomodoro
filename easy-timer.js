/* الشكل الجديد (5): ذاكر. المؤقت نفسه في index.html، وهنا شكله واسترجاع الجلسة اللي كانت شغالة */
(()=>{
const{$,el,btn,ico,ar,load,course,col,many}=E;
const TC=$('timercard'),sel=$('tcourse'),name=el('span',{className:'tab'});
titles.timer='ذاكر';$('task').placeholder='محاضرة أو درس (اختياري)';
const pickBox=el('div',{className:'epick'},name,el('div',{className:'sheet'},sel.closest('label'),$('task').closest('.task')));TC.prepend(pickBox);
$('go').parentElement.classList.add('emain');const dur=el('p',{className:'edur'});
const snd=el('details',{id:'esnd',className:'fold'},el('summary',{textContent:'صوت هادي وإنت بتذاكر'}),$('sounds'),$('vol').closest('p'),$('try').parentElement);
[...$('presets').children].forEach(b=>{const p=presets[+b.dataset.i];b.textContent=p?ar(p[0])+' د':'غيرها'});
const focusB=$('zen');focusB.textContent='ملا الشاشة وركّز';
TC.append(dur,btn('خلصت بدري؟ احسب اللي ذاكرته',()=>{if(spent()<.5)toast('لسه ما كملتش دقيقة');reset()},'quiet',{id:'eend'}),focusB,snd,$('studying'));
const colorNow=()=>{const c=course(load()||{courses:[]},sel.value),x=col(c);TC.setAttribute('style',x.style);TC.dataset.c=1;name.textContent=c?c.name:'هتذاكر إيه؟'};
let was='';
E.clockPaint=()=>{const k=sel.value+'|'+SKIN.now();if(k!==was){was=k;colorNow()}
 dur.textContent=phase==='focus'?'بعدها راحة '+many(times[1],'دقيقة','دقيقتين','دقايق','دقيقة'):'';
 document.body.classList.toggle('on',!!end);$('eend').hidden=phase!=='focus'||(!end&&left>=total);
 const n=end?ar(Math.ceil(left/60))+' د':'ذاكر';if($('tabtime').textContent!==n)$('tabtime').textContent=n};
addEventListener('mdchange',()=>{was='';E.clockPaint()});addEventListener('skin',()=>{was='';E.clockPaint()});
/* الجلسة اللي كانت شغالة لما الصفحة اتقفلت: بتكمّل، أو بتتحسب على يومها لو خلصت */
E.resume=()=>{let r=null;try{r=JSON.parse(localStorage.getItem('pomoRun'))}catch(e){}
 if(r&&r.total>0&&Array.isArray(r.times)&&r.times.length===3){
  pick=+r.pick||0;times=r.times;phase=['focus','short','long'].includes(r.phase)?r.phase:'focus';done=+r.done||0;total=+r.total;left=Math.min(total,Math.max(0,+r.left||0));end=+r.end||0;
  [...$('presets').children].forEach((x,j)=>x.setAttribute('aria-pressed',j===pick));$('custom').hidden=pick!==5;if(pick===5){$('cf').value=times[0];$('cb').value=times[1]}
  if(end&&end<=Date.now()){const at=end;end=0;
   if(phase==='focus'){done++;const m=once(at)?bank(total/60,true,at-total*1000):0;phase=done%4?'short':'long';setup();const over=at+total*1000;if(over>Date.now())end=over;else{phase='focus';setup()}if(m)setTimeout(()=>toast('جلستك خلصت والبرنامج مقفول، واتحسبتلك '+many(m,'دقيقة','دقيقتين','دقايق','دقيقة')),900)}
   else{phase='focus';setup()}}
  if(end){left=Math.max(0,(end-Date.now())/1000);clearInterval(tick);tick=setInterval(step,250)}}
 runReady=true;sel.disabled=!!end&&phase==='focus';draw()};
const lock=()=>{sel.disabled=!!end&&phase==='focus'};$('go').addEventListener('click',lock);for(const i of ['skip','reset','eend'])$(i).addEventListener('click',lock);
})();
