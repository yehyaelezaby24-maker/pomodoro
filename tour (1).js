/* جولة تعريفية تظهر أول مرة بس. للتجربة تاني: افتح الرابط وفي آخره ?tour=1 */
(function () {
  var KEY = 'pomodoro-tour-seen';
  var steps = [
    [null, 'أهلًا بيك في مذاكرتي', 'جولة سريعة تعرّفك كل جزء بيعمل إيه، وبعدها ابدأ على طول.'],
    ['#timer', 'المؤقت', 'ظبّط وقت المذاكرة، بمدة جاهزة أو على مزاجك. وممكن تشغّل صوت هادي زي المطر أو الموج، أو تدخل وضع التركيز.'],
    ['#lectures', 'محاضراتي', 'ضيف محاضراتك بالمادة والدكتور وميعاد الامتحان وصور المحاضرة، وعلّم عليها: لسه، بذاكرها، أو خلصت.'],
    ['#adhkar', 'الأذكار', 'أذكارك في مكان واحد، اقراها في وقت الراحة.'],
    ['#stats', 'متابعتي', 'شوف ذاكرت كام دقيقة النهارده، وكام يوم ورا بعض، وهدف اليوم، والتزامك الأيام اللي فاتت.'],
    ['#notes', 'النوتس', 'اكتب ملاحظاتك واعمل قايمة بالمهام اللي عليك.'],
    ['#quran', 'المصحف', 'اقرا، ودوس على أي آية تسمع من عندها، وكرر واختار القارئ. أصوات المذاكرة بتقف وإنت هنا.'],
    ['#prayer', 'الصلاة', 'مواقيت الصلاة، وتقدر تفعّل التنبيهات. التنبيه بيشتغل طول ما الصفحة مفتوحة.'],
    ['#look', 'الإعدادات', 'غيّر لون البرنامج والمظهر، واعمل نسخة احتياطية عشان بياناتك ما تضيعش.']
  ];
  /* الستايل جوه Shadow DOM: لا بيأثر على الموقع ولا بيتأثر بيه */
  var css = `
  *{box-sizing:border-box;margin:0;padding:0}
  #wrap{position:fixed;inset:0;z-index:2147483647;direction:rtl;overflow:hidden}
  #ring{position:fixed;border:3px solid #fff;border-radius:14px;box-shadow:0 0 0 200vmax rgba(12,14,40,.72)}
  #card{position:fixed;left:50%;transform:translateX(-50%);width:calc(100% - 24px);max-width:380px;
    overflow:auto;background:#fff;color:#1c1e33;border-radius:18px;padding:16px;text-align:right;line-height:1.7}
  h2{font-size:18px;color:#4f56e8;margin-bottom:4px}
  p{font-size:15px;margin-bottom:12px}
  #row{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
  #count{margin-inline-end:auto;font-size:13px;color:#666a80}
  button{font:inherit;font-size:14px;border:0;border-radius:10px;padding:0 14px;min-height:44px;
    cursor:pointer;background:#eef0fb;color:#1c1e33}
  #next{background:#4f56e8;color:#fff}
  button[hidden]{display:none}
  button:focus-visible{outline:3px solid #f5a623;outline-offset:2px}`;

  function find(hash) {
    if (!hash) return null;
    /* آخر لينك ظاهر = بتاع شريط الأقسام، مش أي لينك تاني فوق */
    return [].filter.call(document.querySelectorAll('a[href="' + hash + '"]'), function (a) {
      var r = a.getBoundingClientRect();
      return r.width && r.height;
    }).pop() || null;
  }

  function start() {
    try {
      if (localStorage.getItem(KEY) === '1' && !/[?&]tour=1/.test(location.search)) return;
      localStorage.setItem(KEY, '1');
    } catch (e) {}

    var host = document.createElement('study-tour');
    var root = host.attachShadow({ mode: 'open' });
    root.innerHTML = '<style>' + css + '</style>' +
      '<div id="wrap" role="dialog" aria-modal="true" aria-labelledby="title"><div id="ring"></div>' +
      '<div id="card"><h2 id="title"></h2><p id="text" aria-live="polite"></p><div id="row"><span id="count"></span>' +
      '<button type="button" id="skip">تخطي</button><button type="button" id="prev">السابق</button>' +
      '<button type="button" id="next"></button></div></div></div>';
    document.body.appendChild(host);

    var i = 0;
    var $ = function (id) { return root.getElementById(id); };
    var ring = $('ring'), card = $('card');
    $('wrap').style.fontFamily = getComputedStyle(document.body).fontFamily;

    function place() {
      var vw = document.documentElement.clientWidth, vh = window.innerHeight;
      var t = find(steps[i][0]), r = t && t.getBoundingClientRect();
      var shown = r && r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw;
      ring.style.cssText = shown
        ? 'left:' + (r.left - 3) + 'px;top:' + (r.top - 3) + 'px;width:' + (r.width + 6) + 'px;height:' + (r.height + 6) + 'px'
        : 'left:50%;top:50%;width:0;height:0;border:0';
      card.style.top = '0';
      card.style.maxHeight = (vh - 24) + 'px';
      var above = shown ? r.top - 28 : 0, below = shown ? vh - r.bottom - 28 : 0;
      if (Math.max(above, below) >= 180) {
        card.style.maxHeight = Math.max(above, below) + 'px';
        card.style.top = (above > below ? r.top - 16 - card.offsetHeight : r.bottom + 16) + 'px';
      } else {
        card.style.top = Math.max(12, (vh - card.offsetHeight) / 2) + 'px';
      }
    }

    function show() {
      $('title').textContent = steps[i][1];
      $('text').textContent = steps[i][2];
      $('count').textContent = i ? i + ' من ' + (steps.length - 1) : '';
      $('prev').hidden = i === 0;
      $('next').textContent = i === 0 ? 'يلا نبدأ' : i === steps.length - 1 ? 'ابدأ المذاكرة' : 'التالي';
      var t = find(steps[i][0]);
      if (t) t.scrollIntoView({ block: 'nearest', inline: 'center' });
      place();
      $('next').focus({ preventScroll: true });
    }

    function close() {
      host.remove();
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
      document.removeEventListener('keydown', onKey, true);
    }

    function onKey(e) {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') {
        var b = [].filter.call(root.querySelectorAll('button'), function (x) { return !x.hidden; });
        e.preventDefault();
        b[(b.indexOf(root.activeElement) + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus();
      }
      e.stopPropagation();
    }

    $('next').onclick = function () { if (i === steps.length - 1) close(); else { i++; show(); } };
    $('prev').onclick = function () { i--; show(); };
    $('skip').onclick = close;
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    document.addEventListener('keydown', onKey, true);
    show();
  }

  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start);
})();
