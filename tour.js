/* جولة تعريفية تظهر أول مرة بس + ضبط المقاسات. للتجربة تاني: افتح الرابط وفي آخره ?tour=1 */
(function () {
  var KEY = 'pomodoro-tour-seen';

  var css = `
  *,*::before,*::after{box-sizing:border-box}
  html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
  body{overflow-wrap:break-word}
  img,video,canvas,svg,input,select,textarea,button{max-width:100%}
  @media (max-width:600px){input,select,textarea{font-size:16px!important}}
  @media (max-width:420px){
    :has(>a[href="#timer"]):has(>a[href="#quran"])>a{
      flex:1 1 0;min-width:0;padding-inline:2px;font-size:clamp(10px,2.8vw,13px);text-align:center}
  }
  #tour{position:fixed;inset:0;z-index:2147483647;direction:rtl}
  #tour-ring{position:fixed;border-radius:14px;border:3px solid #fff;pointer-events:none;
    box-shadow:0 0 0 200vmax rgba(12,14,40,.72);transition:all .3s ease}
  #tour-card{position:fixed;left:50%;transform:translateX(-50%);width:min(360px,calc(100vw - 24px));
    max-height:70vh;max-height:70dvh;overflow:auto;background:#fff;color:#1c1e33;border-radius:18px;
    padding:18px;font-family:inherit;text-align:right;line-height:1.8}
  #tour-card h2{margin:0 0 6px;font-size:19px;color:#4f56e8}
  #tour-card p{margin:0 0 14px;font-size:15px}
  #tour-row{display:flex;align-items:center;gap:8px}
  #tour-count{margin-inline-end:auto;font-size:13px;color:#666a80}
  #tour-row button{font:inherit;font-size:15px;border:0;border-radius:10px;padding:8px 14px;
    min-height:44px;cursor:pointer;background:#eef0fb;color:#1c1e33}
  #tour-row #tour-next{background:#4f56e8;color:#fff}
  #tour-row button:focus-visible{outline:3px solid #f5a623;outline-offset:2px}
  @media (prefers-reduced-motion:reduce){#tour-ring{transition:none}}
  `;

  var steps = [
    [null, 'أهلًا بيك في مذاكرتي', 'جولة سريعة تعرّفك كل جزء بيعمل إيه، وبعدها ابدأ على طول.'],
    ['#timer', 'المؤقت', 'ظبّط وقت المذاكرة، بمدة جاهزة أو على مزاجك. وممكن تشغّل صوت هادي زي المطر أو الموج، أو تدخل وضع التركيز.'],
    ['#adhkar', 'الأذكار', 'أذكارك في مكان واحد، اقراها في وقت الراحة.'],
    ['#stats', 'متابعتي', 'شوف ذاكرت كام دقيقة النهارده، وكام يوم ورا بعض، وهدف اليوم، والتزامك الأيام اللي فاتت.'],
    ['#mudawen', 'مدوّن', 'ملاحظاتك ومهامك ودفتر المواد: محاضرات وبطاقات مذاكرة وحاسبة معدل وجدول. أول ما تفتحه هيشرحلك نفسه.'],
    ['#quran', 'المصحف', 'اقرا، ودوس على أي آية تسمع من عندها، وكرر واختار القارئ. أصوات المذاكرة بتقف وإنت هنا.'],
    ['#prayer', 'الصلاة', 'مواقيت الصلاة، وتقدر تفعّل التنبيهات. التنبيه بيشتغل طول ما الصفحة مفتوحة.'],
    ['#look', 'الإعدادات', 'غيّر لون البرنامج والمظهر، واعمل نسخة احتياطية عشان بياناتك ما تضيعش.']
  ];

  function seen() {
    try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; }
  }

  function start() {
    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    if (seen() && !/[?&]tour=1/.test(location.search)) return;
    try { localStorage.setItem(KEY, '1'); } catch (e) {}

    var box = document.createElement('div');
    box.id = 'tour';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-labelledby', 'tour-title');
    box.innerHTML =
      '<div id="tour-ring"></div><div id="tour-card">' +
      '<h2 id="tour-title"></h2><p id="tour-text" aria-live="polite"></p>' +
      '<div id="tour-row"><span id="tour-count"></span>' +
      '<button type="button" id="tour-skip">تخطي</button>' +
      '<button type="button" id="tour-prev">السابق</button>' +
      '<button type="button" id="tour-next"></button></div></div>';
    document.body.appendChild(box);

    var i = 0;
    var $ = function (id) { return document.getElementById(id); };
    var ring = $('tour-ring'), card = $('tour-card');

    function find() {
      var a = steps[i][0] && document.querySelector('a[href="' + steps[i][0] + '"]');
      return a && !a.getBoundingClientRect().width ? document.getElementById('more-link') || a : a;
    }

    function place() {
      var target = find();
      var r = target && target.getBoundingClientRect();
      var h = window.innerHeight;
      card.style.top = card.style.bottom = 'auto';
      if (r && r.width && r.bottom > 0 && r.top < h) {
        ring.style.cssText = 'left:' + (r.left - 4) + 'px;top:' + (r.top - 4) + 'px;width:' +
          (r.width + 8) + 'px;height:' + (r.height + 8) + 'px';
        if (r.top > h / 2) card.style.bottom = (h - r.top + 16) + 'px';
        else card.style.top = Math.min(r.bottom + 16, h * 0.4) + 'px';
      } else {
        ring.style.cssText = 'left:50%;top:50%;width:0;height:0;border:0';
        card.style.top = Math.max(12, (h - card.offsetHeight) / 2) + 'px';
      }
    }

    function show() {
      $('tour-title').textContent = steps[i][1];
      $('tour-text').textContent = steps[i][2];
      var t = find();
      if (t && t.id === 'more-link') $('tour-text').textContent += ' (هتلاقيه في «المزيد»)';
      $('tour-count').textContent = i ? i + ' من ' + (steps.length - 1) : '';
      $('tour-prev').hidden = i === 0;
      $('tour-next').textContent = i === 0 ? 'يلا نبدأ الجولة' : i === steps.length - 1 ? 'ابدأ المذاكرة' : 'التالي';
      var target = find();
      if (target) target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      place();
      $('tour-next').focus({ preventScroll: true });
    }

    function close() {
      box.remove();
      window.removeEventListener('resize', place);
      document.removeEventListener('keydown', onKey, true);
    }

    function onKey(e) {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') {
        var b = [].filter.call(box.querySelectorAll('button'), function (x) { return !x.hidden; });
        var n = (b.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1) + b.length) % b.length;
        e.preventDefault();
        b[n].focus();
      }
      e.stopPropagation();
    }

    $('tour-next').onclick = function () { if (i === steps.length - 1) close(); else { i++; show(); } };
    $('tour-prev').onclick = function () { i--; show(); };
    $('tour-skip').onclick = close;
    window.addEventListener('resize', place);
    document.addEventListener('keydown', onKey, true);
    show();
  }

  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start);
})();
