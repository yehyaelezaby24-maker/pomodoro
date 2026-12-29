/* البداية: العناوين القديمة، النقل، وبعدين أول شاشة */
(async()=>{
const OLD={lectures:'notes',mudawen:'notes'};
const fix=()=>{const h=location.hash.slice(1);if(OLD[h])E.swap(OLD[h])};addEventListener('hashchange',fix);fix();
/* اللي كان مختار يفتح على «مدوّن» كان بيسيب التبويب ده */
try{const t=(localStorage.getItem('notesTab')||'').split('|')[0];if(t){localStorage.removeItem('notesTab')}}catch(e){}
if(!location.hash&&!location.search)history.replaceState(history.state,'','#'+E.startAt());
E.resume();
const say=E.welcome();
await MD.ready;
await E.start();say();
E.loadBatch();
/* اليوم اتغيّر والتطبيق مفتوح: الأرقام والشاشات تبقى على اليوم الجديد */
let day=E.today();const roll=()=>{const d=E.today();if(d===day)return;day=d;stats();countdown();dispatchEvent(new Event('newday'));if(!E.typing())E.paint()};setInterval(roll,20000);document.addEventListener('visibilitychange',()=>document.hidden||roll());
navigator.storage?.persist?.().catch(()=>{});
})();
