/* Vivo's Kitchen: לוגיקה */
(function () {
  'use strict';

  var BOOK = window.BOOK || [], LIST = window.RECIPES || [];
  var app = document.getElementById('app');
  var TITLE = "Vivo's Kitchen";
  var TYPES = ['שלי'];

  // ---------- עזרים ----------
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  // חיפוש: בלי ניקוד, ובלי הבדל בין סוגי גרשיים ומקפים
  function norm(s) {
    return String(s).replace(/[֑-ׇ]/g, '').replace(/[׳'`]/g, "'").replace(/[״"]/g, '"')
      .replace(/[־–—-]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  // טווחי מספרים (2–4, 40×60) יוצגו בסדר הנכון בתוך טקסט עברי
  function tx(s) {
    return esc(s).replace(/(\d+(?:[\/.]\d+)?)\s*([–\-×])\s*(\d+(?:[\/.]\d+)?)/g, '⁦$1$2$3⁩');
  }
  function link(title) { return '#/r/' + encodeURIComponent(title); }
  function store(kind) {
    try { return kind === 'local' ? window.localStorage : window.sessionStorage; } catch (e) { return null; }
  }
  // כמה ספרים באותה כתובת github.io חולקים את הזיכרון בטלפון — לכן כל מפתח מקבל את שם הספר
  var APP = 'vivokitchen:';
  function load(kind, key, dflt) {
    var s = store(kind); if (!s) return dflt;
    try { var v = s.getItem(APP + key); return v == null ? dflt : JSON.parse(v); } catch (e) { return dflt; }
  }
  function save(kind, key, val) {
    var s = store(kind); if (!s) return;
    try { s.setItem(APP + key, JSON.stringify(val)); } catch (e) { /* מצב פרטי וכו׳ */ }
  }

  // ---------- איורים (קו בסגנון ציור יד) ----------
  var HEART = 'M0 4 C-7 -2 -4 -9 0 -5 C4 -9 7 -2 0 4 Z';
  function heart(x, y, s, cls) { return '<path class="' + (cls || '') + '" transform="translate(' + x + ' ' + y + ') scale(' + s + ')" d="' + HEART + '"/>'; }
  function svg(vb, body, cls) { return '<svg class="d' + (cls ? ' ' + cls : '') + '" viewBox="' + vb + '" aria-hidden="true">' + body + '</svg>'; }
  var ART = {
    knives: svg('0 0 200 200',
      '<path d="M18 30 L182 32" style="stroke-width:5"/>' +
      '<g transform="translate(58 40) rotate(-4)"><path class="f" d="M-6 6 L22 6 L22 72 Q20 78 14 78 L-6 78 Z" transform="translate(3 2)"/>' +
      '<path d="M-8 4 L22 4 L22 70 Q21 77 14 77 L-8 77 Z"/><circle cx="14" cy="14" r="4"/><path d="M-8 77 L-8 82 L6 82"/>' +
      '<path d="M-6 82 L-6 128 Q-6 134 0 134 L6 134 Q11 134 11 128 L11 82" style="stroke-width:2"/><circle cx="2.5" cy="96" r="1.6"/><circle cx="2.5" cy="118" r="1.6"/></g>' +
      '<g transform="translate(110 38) rotate(2)"><path class="f" d="M-7 0 L9 0 Q11 50 9 92 L-7 92 Q-9 50 -7 0 Z" transform="translate(3 2)"/>' +
      '<path d="M-8 -2 Q2 -2 9 0 Q13 46 9 90 L-8 90 Q-11 40 -8 -2 Z"/><path d="M-6 10 Q-8 50 -6 86" style="stroke-width:1.2"/><path d="M-9 90 L11 90 L11 96 L-9 96 Z" style="stroke-width:2"/>' +
      '<path d="M-7 96 L-7 146 Q-7 152 1 152 Q9 152 9 146 L9 96" style="stroke-width:2"/><circle cx="1" cy="110" r="1.6"/><circle cx="1" cy="124" r="1.6"/><circle cx="1" cy="138" r="1.6"/></g>' +
      '<g transform="translate(152 40) rotate(5)"><path class="f" d="M-4 0 L6 0 Q8 26 4 52 L-4 52 Z" transform="translate(2 2)"/>' +
      '<path d="M-5 -2 Q3 -2 6 0 Q9 26 4 52 L-5 52 Q-7 24 -5 -2 Z"/><path d="M-6 52 L6 52 L6 56 L-6 56 Z" style="stroke-width:1.8"/>' +
      '<path d="M-5 56 L-5 92 Q-5 97 0 97 Q5 97 5 92 L5 56" style="stroke-width:2"/><circle cx="0" cy="70" r="1.4"/><circle cx="0" cy="84" r="1.4"/></g>' +
      '<path d="M30 168 q8 -6 16 0 q8 6 16 0" style="stroke-width:1.4;opacity:.5"/><path d="M140 170 q8 -6 16 0 q8 6 16 0" style="stroke-width:1.4;opacity:.5"/>', 'knives'),
    cover: svg('0 0 120 110',
      '<path class="f" d="M25 54 L25 90 Q26 99 35 99 L88 99 Q97 98 97 89 L97 54 Z" transform="translate(3 2)"/>' +
      '<path d="M22 52 L22 88 Q22 98 32 98 L88 98 Q98 98 98 88 L98 52"/><path d="M17 52 L103 52"/>' +
      '<path d="M22 60 Q10 59 10 65 Q11 71 22 70"/><path d="M98 60 Q110 59 110 65 Q109 71 98 70"/>' +
      '<g transform="rotate(-12 60 44)"><path d="M22 45 Q60 18 98 45 Z"/><path d="M55 31 Q55 24 60 24 Q65 24 65 31"/></g>' +
      '<path d="M38 20 q-7 -5 -1 -10 q6 -5 -1 -10"/><path d="M50 15 q-6 -5 0 -9 q5 -4 -1 -8"/>' +
      heart(60, 76, 1.9, 'h') + '<path transform="translate(60 76) scale(1.9)" d="' + HEART + '" style="stroke-width:1.1"/>'),
    pan: svg('0 0 100 100', '<circle cx="42" cy="58" r="28"/><path d="M64 40 L92 18" style="stroke-width:5"/>' +
      '<path d="M28 56 q-2 -13 12 -14 q14 -2 16 9 q3 14 -11 16 q-16 3 -17 -11 z" style="stroke-width:1.8"/><circle class="y" cx="42" cy="55" r="6"/><circle cx="42" cy="55" r="6" style="stroke-width:1.6"/>'),
    soup: svg('0 0 100 100', '<path class="f" d="M22 56 L84 56 Q80 86 52 87 Q24 86 22 56 Z"/><path d="M16 52 L84 52 Q82 84 50 86 Q18 84 16 52 Z"/><path d="M40 86 L38 92 L62 92 L60 86"/>' +
      '<path d="M36 42 q-6 -6 0 -11 q6 -5 0 -11"/><path d="M50 40 q-6 -6 0 -11 q6 -5 0 -11"/><path d="M76 54 L90 22"/><ellipse cx="91" cy="18" rx="4" ry="6" transform="rotate(24 91 18)"/>'),
    salad: svg('0 0 100 100', '<path class="f" d="M22 60 L84 60 Q80 88 52 89 Q24 88 22 60 Z"/><path d="M16 56 L84 56 Q82 86 50 88 Q18 86 16 56 Z"/>' +
      '<path d="M24 56 q2 -20 18 -18 q-2 16 -18 18"/><path d="M42 56 q4 -26 20 -24 q-4 20 -20 24"/><path d="M33 52 L39 42"/><path d="M50 52 L58 36"/><circle cx="70" cy="46" r="8"/><path d="M68 38 l2 -3 l2 3"/>'),
    pot: svg('0 0 100 100', '<path class="f" d="M24 48 L24 82 Q25 88 32 88 L74 88 Q81 87 81 80 L81 48 Z" transform="translate(2 1)"/>' +
      '<path d="M20 46 L20 80 Q20 87 28 87 L72 87 Q80 87 80 80 L80 46"/><path d="M14 46 L86 46"/><path d="M20 54 Q9 54 9 59 Q10 63 20 63"/><path d="M80 54 Q91 54 91 59 Q90 63 80 63"/>' +
      '<path d="M18 40 Q50 18 82 40 Z"/><path d="M46 28 Q46 22 50 22 Q54 22 54 28"/>'),
    pasta: svg('0 0 100 100', '<path class="f" d="M20 70 Q44 36 74 70 Z"/><ellipse cx="47" cy="72" rx="36" ry="12"/>' +
      '<path d="M24 68 q5 -16 13 -6 q5 -16 13 -4 q5 -14 13 -2 q5 -8 9 4"/><path d="M30 60 q8 -12 16 -2 q6 -10 14 0" style="stroke-width:1.6"/>' +
      '<path d="M86 14 L74 58"/><path d="M80 12 L77 24 M86 13 L83 25 M92 15 L89 27" style="stroke-width:1.8"/><path d="M77 24 Q83 29 89 27"/>'),
    sides: svg('0 0 100 100', '<path class="f" d="M30 84 L50 34 Q56 28 62 36 L38 88 Z"/><path d="M28 84 L50 32 Q57 26 63 35 L38 88 Q32 90 28 84 Z"/>' +
      '<path d="M54 28 q-4 -12 -12 -14 M57 28 q2 -14 -2 -20 M60 30 q8 -10 16 -10"/><path d="M40 60 l6 3 M36 70 l6 3 M46 48 l5 3" style="stroke-width:1.6"/>' +
      '<ellipse cx="72" cy="70" rx="18" ry="14"/><path d="M66 64 l1 1 M76 66 l1 1 M70 76 l1 1" style="stroke-width:2.6"/>'),
    bread: svg('0 0 100 100', '<path class="f" d="M20 72 Q20 46 52 44 Q84 46 84 72 L84 80 Q84 86 78 86 L26 86 Q20 86 20 80 Z"/>' +
      '<path d="M16 70 Q16 40 50 38 Q84 40 84 70 L84 78 Q84 84 78 84 L22 84 Q16 84 16 78 Z"/><path d="M34 48 L42 60 M48 46 L56 58 M62 48 L70 60"/>'),
    bake: svg('0 0 100 100', '<path d="M24 92 L42 60" style="stroke-width:4.5"/><path d="M42 60 C22 42 28 8 50 10 C72 12 64 46 42 60"/><path d="M42 60 C34 40 40 16 50 14 C60 16 54 42 42 60"/>' +
      '<g transform="rotate(-40 70 62)"><rect x="52" y="54" width="38" height="14" rx="6"/><path d="M52 61 L42 61 M90 61 L100 61" style="stroke-width:4"/></g>' + heart(78, 18, 1.1, 'h')),
    cupcake: svg('0 0 100 100', '<path class="f" d="M26 60 Q24 46 38 44 Q42 30 54 32 Q68 30 68 44 Q82 46 78 60 Z"/>' +
      '<path d="M24 58 Q22 44 36 42 Q40 28 52 30 Q66 28 66 42 Q80 44 76 58 Z"/><path d="M28 58 L72 58 L64 88 L36 88 Z"/><path d="M42 60 L45 86 M50 60 L50 86 M58 60 L55 86" style="stroke-width:1.6"/>' +
      heart(51, 20, 1.2, 'h') + '<path transform="translate(51 20) scale(1.2)" d="' + HEART + '" style="stroke-width:1.4"/>'),
    glass: svg('0 0 100 100', '<path class="f" d="M30 36 L74 36 L68 88 L36 88 Z" transform="translate(3 2)"/>' +
      '<path d="M26 34 L74 34 L67 86 Q66 89 62 89 L38 89 Q34 89 33 86 Z"/><path d="M56 60 L70 8 L82 8"/>' +
      '<path d="M37 52 L48 50 L50 61 L39 63 Z M50 66 L61 65 L61 76 L50 77 Z" style="stroke-width:1.6"/>' +
      '<circle cx="76" cy="34" r="11"/><path d="M76 23 L76 45 M65 34 L87 34 M68 26 L84 42 M84 26 L68 42" style="stroke-width:1.2"/>' +
      '<path d="M30 30 q-8 -14 4 -18 q6 10 -4 18 M32 22 L36 14" style="stroke-width:1.6"/>'),
    jar: svg('0 0 100 100', '<path class="f" d="M28 40 L74 40 L74 82 Q74 88 68 88 L32 88 Q28 88 28 82 Z"/>' +
      '<path d="M32 18 L68 18 L68 28 L32 28 Z"/><path d="M30 28 Q24 34 24 44 L24 80 Q24 88 32 88 L68 88 Q76 88 76 80 L76 44 Q76 34 70 28"/>' +
      '<path d="M34 52 L66 52 L66 70 L34 70 Z" style="stroke-width:1.8"/>' + heart(50, 61, 1, 'h')),
    rail: svg('0 0 220 70', '<path d="M30 8 L190 8"/><path d="M50 8 L50 50"/><path d="M44 50 L56 50 L55 62 Q50 66 45 62 Z"/>' +
      '<path d="M80 8 L80 44"/><path d="M80 44 Q72 54 80 60 Q90 62 90 50 Z"/><path d="M110 8 L110 46"/><path d="M104 46 L116 46 L116 58 Q110 62 104 58 Z"/><path d="M106 50 L106 56 M110 50 L110 56 M114 50 L114 56" style="stroke-width:1.3"/>' +
      '<path d="M145 8 L145 28"/><circle cx="145" cy="45" r="16"/><path d="M175 8 L175 40"/><path d="M170 40 Q175 30 180 40 L180 60 Q175 66 170 60 Z"/>')
  };
  // סמלים לסוג המתכון ולחגים
  var TYPE_ICON = {
    'שלי': heart(0, 0, 1, 'h')
  };
  function typeIcon(t) { return TYPE_ICON[t] ? '<svg class="d ti" viewBox="-8 -9 16 17" aria-hidden="true">' + TYPE_ICON[t] + '</svg>' : ''; }
  // מסגרות "מצוירות" לכפתורים
  function pill(w, h) {
    return '<svg class="d frame" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true"><path class="bg" d="M' + (h / 2) + ' 1.5 L' + (w - h / 2) + ' 2.5 Q' + (w - 1) + ' ' + (h / 2) + ' ' + (w - h / 2) + ' ' + (h - 1.5) + ' L' + (h / 2) + ' ' + (h - 2) + ' Q1.5 ' + (h / 2) + ' ' + (h / 2) + ' 1.5 Z"/></svg>';
  }
  var CIRCLE = '<svg class="d frame" viewBox="0 0 36 36" aria-hidden="true"><path class="bg" d="M18 2 C27 2 34 8 34 18 C34 27 27 34 18 34 C9 34 2 27 2 18 C2 9 8.5 2.2 18 2"/></svg>';
  var WAVE = '<svg class="d wave" viewBox="0 0 300 8" preserveAspectRatio="none" aria-hidden="true"><path d="M2 4 C50 1 90 7 150 4 S250 2 298 5"/></svg>';
  var BOX = '<svg class="d frame" viewBox="0 0 300 80" preserveAspectRatio="none" aria-hidden="true"><path d="M10 3 L290 5 Q297 6 296 14 L295 70 Q294 77 287 77 L12 76 Q4 76 4 68 L5 11 Q5 3 10 3 Z"/></svg>';
  function checkCircle(on) {
    return '<svg class="d ck" viewBox="0 0 24 24" aria-hidden="true"><path class="bg" d="M12 2.5 C18 2 21.5 6 21.5 12 C21.5 18 17.5 21.5 12 21.5 C6 21.5 2.5 17.5 2.5 12 C2.5 6.5 6 2.8 12 2.5"/><path class="v" d="M7 12.5 L10.5 16 L18 7.5"/></svg>';
  }
  var ICON = {
    search: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4.5"/></svg>',
    clear: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    chev: '<svg class="chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 9.5l6 5.5 6-6"/></svg>',
    back: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
  };

  // ---------- בניית הספר מהנתונים ----------
  // כל מתכון יודע לאיזה פרק הוא שייך; הספר נבנה מזה. בתוך כל פרק: לפי א־ב
  var RECIPES = {}, SECS = [], FLAT = [];
  BOOK.forEach(function (b) { SECS.push({ name: b.name, icon: b.icon, items: [] }); });
  function secOf(name) { return SECS.filter(function (s) { return s.name === name; })[0]; }
  LIST.forEach(function (r) {
    if (!r || !r.t || RECIPES[r.t]) { if (r && r.t) console.warn('מתכון כפול:', r.t); return; }
    RECIPES[r.t] = r;
    var s = secOf(r.ch);
    if (!s) {   // פרק שלא קיים — שלא ילך לאיבוד
      console.warn('פרק לא מוכר:', r.ch, r.t);
      s = secOf('שונות') || (SECS.push({ name: 'שונות', icon: 'pot', items: [] }), SECS[SECS.length - 1]);
    }
    s.items.push(r.t);
  });
  SECS.forEach(function (s) {
    s.items.sort(function (a, b) { return a.localeCompare(b, 'he'); });
    s.items.forEach(function (t) { FLAT.push({ t: t, sec: s.name }); });
  });
  var BY_TITLE = {};
  FLAT.forEach(function (it, i) {
    var r = RECIPES[it.t];
    it.i = i; BY_TITLE[it.t] = it;
    it.nTitle = norm(it.t);
    it.nBody = norm([it.sec, r.from || '', r.intro || '', r.story || ''].concat(r.ing || [], r.steps || [], r.tips || [], r.hag || [], JSON.stringify(r.guide || '')).join(' '));
  });
  // חגים שמופיעים בספר, לפי סדר ההופעה

  // ---------- מצב ----------
  var state = {
    q: load('session', 'q', ''),
    open: load('session', 'open', {}),
    homeScroll: 0
  };

  // ---------- מסך הבית ----------
  function renderHome() {
    document.title = TITLE;
    app.innerHTML =
      '<div class="home">' +
        '<header class="cover">' +
          ART.knives +
          '<h1 class="logo">Vivo\'s Kitchen</h1>' +
        '</header>' +
        '<div class="search" role="search">' + ICON.search +
          '<input id="q" type="search" placeholder="חיפוש מתכון" aria-label="חיפוש מתכון או מצרך" autocomplete="off" enterkeyhint="search" value="' + esc(state.q) + '">' +
          '<button id="clear" class="icon-btn" aria-label="ניקוי החיפוש"' + (state.q ? '' : ' hidden') + '>' + ICON.clear + '</button>' +
          WAVE +
        '</div>' +
        '<section id="results" class="results"></section>' +
        '<nav id="toc" class="toc" aria-label="תוכן העניינים"></nav>' +
        '<span class="foot">' + ART.rail + '</span>' +
        ((window.TIPS || []).length ? '<section id="tips" class="tips"><div class="tips-t">tips</div><div class="notes">' +
          window.TIPS.map(function (t) { return '<div class="note"><b>' + esc(t[0]) + '</b>' + esc(t[1]) + '</div>'; }).join('') +
        '</div></section>' : '') +
      '</div>';
    renderToc();

    var toc = document.getElementById('toc');
    toc.addEventListener('click', function (e) {
      if (e.target.closest('#close-all')) {   // סגור הכל
        state.open = {}; save('session', 'open', state.open); renderToc(); return;
      }
      var b = e.target.closest('.sec-head'); if (!b) return;
      var name = b.getAttribute('data-sec');
      var open = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', open);
      b.parentNode.classList.toggle('open', open);
      document.getElementById(b.getAttribute('aria-controls')).hidden = !open;
      state.open[name] = open; save('session', 'open', state.open);
      closeAllBtn();
    });
    var q = document.getElementById('q'), clear = document.getElementById('clear');
    q.addEventListener('input', function () { setQuery(q.value); });
    q.addEventListener('keydown', function (e) { if (e.key === 'Enter') q.blur(); });
    clear.addEventListener('click', function () { q.value = ''; setQuery(''); q.focus(); });
    renderResults();
    window.scrollTo(0, state.homeScroll);
  }

  function row(t) {
    var r = RECIPES[t], who = r.from || r.type;
    return '<a class="row" href="' + link(t) + '"><span class="t"><span class="nm">' + esc(r.name || t) + '</span>' +
      (who ? '<span class="who">' + esc(who) + '</span>' : '') + '</span></a>';
  }
  function renderToc() {
    var toc = document.getElementById('toc');
    // כל הפרקים מוצגים, גם כשעוד אין בהם מתכונים
    var html = '<div class="toc-title">what\'s cooking?</div>' +
      '<div class="close-all-row"><button id="close-all" class="close-all">סגור הכל</button></div>';
    SECS.forEach(function (s, si) {
      var n = s.items.length, isOpen = !!state.open[s.name];
      var rows = n ? s.items.map(row).join('') : '<div class="none">עוד אין מתכונים</div>';
      html += '<div class="sec' + (isOpen ? ' open' : '') + '">' +
        '<button class="sec-head" data-sec="' + esc(s.name) + '" aria-expanded="' + isOpen + '" aria-controls="sec-' + si + '">' +
          '<span class="ic">' + (ART[s.icon] || ART.pot) + '</span>' +
          '<span class="n">' + esc(s.name) + '</span>' +
          '<span class="c">' + (n || '') + '</span>' + ICON.chev +
        '</button>' +
        '<div class="sec-rows" id="sec-' + si + '"' + (isOpen ? '' : ' hidden') + '>' + rows + '</div></div>';
    });
    toc.innerHTML = html;
    closeAllBtn();
  }
  // הכפתור "סגור הכל" מופיע רק כשיש פרק פתוח
  function closeAllBtn() {
    var any = Object.keys(state.open).some(function (k) { return state.open[k]; });
    document.getElementById('close-all').hidden = !any;
  }

  function setQuery(v) {
    state.q = v; save('session', 'q', v);
    document.getElementById('clear').hidden = !v;
    renderResults();
  }

  function renderResults() {
    var box = document.getElementById('results'), toc = document.getElementById('toc');
    var q = norm(state.q);
    var tips = document.getElementById('tips');
    if (tips) tips.hidden = !!q;
    if (!q) { box.innerHTML = ''; box.hidden = true; toc.hidden = false; return; }
    box.hidden = false; toc.hidden = true;
    var hits = FLAT.filter(function (it) { return it.nTitle.indexOf(q) >= 0 || it.nBody.indexOf(q) >= 0; });
    // קודם התאמות בשם המתכון
    hits.sort(function (a, b) {
      var ta = a.nTitle.indexOf(q) >= 0 ? 0 : 1, tb = b.nTitle.indexOf(q) >= 0 ? 0 : 1;
      return ta - tb || a.i - b.i;
    });
    box.innerHTML =
      '<div class="results-label">' + (hits.length ? hits.length + ' תוצאות עבור ״' + esc(state.q.trim()) + '״' : 'לא נמצאו מתכונים עבור ״' + esc(state.q.trim()) + '״') + '</div>' +
      hits.map(function (it) {
        var where = it.sec;
        var why = it.nTitle.indexOf(q) >= 0 ? where : where + ' · מופיע במתכון';
        return '<a class="result" href="' + link(it.t) + '"><span class="t">' + esc(it.t) + '</span><span class="why">' + esc(why) + '</span></a>';
      }).join('');
  }

  // ---------- עזרים למתכונים ----------
  function listItems(arr, render) {
    var n = 0;
    return (arr || []).map(function (s, i) {
      if (s.charAt(0) === '#') { n = 0; return '<div class="sub-head">' + tx(s.slice(1)) + '</div>'; }
      n++; return render(s, i, n);
    }).join('');
  }

  // ---------- הכפלת כמויות ----------
  var UNITS = [
    ['כוס','כוסות'],['כף','כפות'],['כפית','כפיות'],['קופסה','קופסאות'],['ביצה','ביצים'],['בצל','בצלים'],
    ['גזר','גזרים'],['חלמון','חלמונים'],['חלבון','חלבונים'],['עגבניה','עגבניות'],['מצה','מצות'],['חציל','חצילים'],
    ['קישוא','קישואים'],['תפוח','תפוחי'],['שן','שיני'],['עוף','עופות'],['כרשה','כרשות'],['עלה','עלי'],['גמבה','גמבות'],
    ['שקית','שקיות'],['מיכל','מיכלים'],['לימון','לימונים'],['טבליה','טבליות'],['ראש','ראשי'],['שורש','שורשים'],['כרובית','כרוביות'],['חלבון','חלבוני']
  ];
  var SING = {}, PLUR = {};
  UNITS.forEach(function (u) { SING[u[1]] = u[0]; SING[u[0]] = u[0]; PLUR[u[0]] = u[1]; PLUR[u[1]] = u[1]; });
  var ADJ = [['בינוני','בינוניים'],['גדול','גדולים'],['גדושה','גדושות'],['טרופה','טרופות'],['מרוסק','מרוסקים'],['קצוץ','קצוצים'],
    ['מחוקה','מחוקות'],['קשה','קשות'],['שלם','שלמים'],['קטנה','קטנות'],['מקולפת','מקולפות'],['טריה','טריות'],['אדומה','אדומות'],
    ['מופרדת','מופרדות'],['מחולק','מחולקים'],['חלוטה','חלוטות'],['קטן','קטנים'],['ירוק','ירוקים'],['מטוגן','מטוגנים'],['חתוך','חתוכים'],['מבושל','מבושלים'],['מקולף','מקולפים']];
  var ASING = {}, APLUR = {};
  ADJ.forEach(function (u) { ASING[u[1]] = u[0]; ASING[u[0]] = u[0]; APLUR[u[0]] = u[1]; APLUR[u[1]] = u[1]; });
  var WORDQ = { 'חצי': 0.5, 'רבע': 0.25, 'שמינית': 0.125, 'שתי': 2, 'שני': 2 };
  var NUM = '(\\d+(?:\\.\\d+)?|\\d+\\/\\d+)(?:\\s+(וחצי|ורבע))?';
  var RE_NUM = new RegExp('^(כ-)?' + NUM + '(?:\\s*–\\s*' + NUM + ')?(?=\\s|$)');
  function val(n, extra) {
    var v = n.indexOf('/') > 0 ? (+n.split('/')[0]) / (+n.split('/')[1]) : +n;
    return v + (extra === 'וחצי' ? 0.5 : extra === 'ורבע' ? 0.25 : 0);
  }
  function fmt(v) {
    var w = Math.floor(v + 1e-9), f = v - w;
    if (f < 1e-6) return String(w);
    var fr = null;
    [2, 4, 3, 8, 6, 16, 12, 32, 24].some(function (d) {
      var n = f * d; if (Math.abs(n - Math.round(n)) > 1e-6) return false;
      fr = Math.round(n) + '/' + d; return true;
    });
    if (!fr) return String(Math.round(v * 100) / 100);
    if (!w) return fr;
    if (fr === '1/2') return w + ' וחצי';
    if (fr === '1/4') return w + ' ורבע';
    return w + ' ' + fr;
  }
  function unitFix(rest, v) {
    // מתאים יחיד/רבים למילה שאחרי הכמות, ולתואר שאחריה
    var w = rest.split(' '), i = 1; // w[0] ריק (הרווח שלפני המילה)
    function fix(j, S, P) {
      if (!w[j]) return false;
      var bare = w[j].replace(/,$/, ''), tail = w[j].slice(bare.length), map = v > 1 ? P : S;
      if (!map[bare]) return false;
      w[j] = map[bare] + tail; return true;
    }
    if (!fix(i, SING, PLUR)) return rest;
    if (/^(אדמה|ביצה|עץ)$/.test(w[i + 1])) i++;
    while (fix(i + 1, ASING, APLUR)) i++;
    return w.join(' ');
  }
  var A = '\u0001', B = '\u0002'; // סימון החלקים שהשתנו
  // va, vb: הכמות אחרי ההכפלה. מחזיר את המספר המוצג ואת המשך השורה, ומחליף יחידה כשצריך:
  // 1000 גרם ← 1 ק״ג, 3/16 כוס ← 3 כפות, 1/8 כף ← 3/8 כפית, פחות מ-1/8 כפית ← קורט
  function conv(va, vb, rest, pre) {
    var u = (rest.match(/^\s(\S+?)(?=[\s,)]|$)/) || [])[1], top = vb == null ? va : vb;
    function to(f, nu) { va *= f; if (vb != null) vb *= f; rest = rest.replace(/^\s\S+?(?=[\s,)]|$)/, ' ' + nu); }
    function q4(v) { return Math.abs(v * 4 - Math.round(v * 4)) < 1e-6; }
    if (u === 'גרם' && top >= 1000 && q4(va / 1000) && (vb == null || q4(vb / 1000))) to(1 / 1000, 'ק״ג');
    else if (u === 'ק״ג' && !(q4(va) && (vb == null || q4(vb)))) to(1000, 'גרם');
    else if (SING[u] === 'כוס' && vb == null && va > 1 && !q4(va)) {
      // ״1 כוס ו-2 כפות״
      var cw = Math.floor(va * 4) / 4, tb = Math.round((va - cw) * 16 * 2) / 2;
      return { txt: A + (pre || '') + fmt(cw) + B, rest: rest.replace(/^\s\S+?(?=[\s,)]|$)/, ' ' + (cw > 1 ? 'כוסות' : 'כוס') + ' ו-' + A + fmt(tb) + B + ' ' + (tb > 1 ? 'כפות' : 'כף')) };
    }
    else if (SING[u] === 'כוס' && !(q4(va) && (vb == null || q4(vb)))) to(16, 'כפות');
    else if (SING[u] === 'כף' && !(q4(va) && (vb == null || q4(vb)))) to(3, 'כפיות');
    u = (rest.match(/^\s(\S+?)(?=[\s,)]|$)/) || [])[1];
    if (u === 'גרם') {
      var rg = function (v) { return v < 20 ? Math.max(1, Math.round(v)) : Math.round(v / 5) * 5; };
      va = rg(va); if (vb != null) vb = rg(vb);
    }
    if (SING[u] === 'כפית') {
      if (vb == null && va < 1 / 8 - 1e-6) return { txt: A + (pre || '') + 'קורט' + B, rest: rest.replace(/^\s\S+/, ''), pinch: true };
      var r8 = function (v) { return Math.abs(v * 3 - Math.round(v * 3)) < 1e-6 ? v : Math.round(v * 8) / 8; };
      va = r8(va); if (vb != null) vb = r8(vb);
    }
    return { txt: A + (pre || '') + fmt(va) + (vb == null ? '' : '–' + fmt(vb)) + B, rest: unitFix(rest, vb == null ? va : vb) };
  }
  // כמויות נוספות בתוך השורה: ״ב-3 כפות שמן״, ״(300 גרם)״, ״וחצי כוס שמן״, ״או 2 שקיות״
  var RE_IN = new RegExp('(^|[\\s(])(כ-|ב-|ו־|ו-|מ־|מ-)?' + NUM + '(?:\\s*–\\s*' + NUM + ')?(?=[\\s,)])', 'g');
  var RE_W = /(^|\s)(ו|ב|עם\s)?(חצי\s|רבע\s|שמינית\s)?(כוס|כף|כפית)(?=[\s,]|$)/g;
  function inner(t, k) {
    var out = '', last = 0, m;
    RE_IN.lastIndex = 0;
    while ((m = RE_IN.exec(t))) {
      var after = t.slice(m.index + m[0].length);
      if (/^\s*(ס״מ|%|×)/.test(after) || /×$/.test(t.slice(0, m.index + m[1].length)) || /ששוקל\S*\s*$/.test(t.slice(0, m.index + m[1].length))) continue;
      var a = val(m[3], m[4]), b = m[5] ? val(m[5], m[6]) : null;
      var c = conv(a * k, b == null ? null : b * k, after, m[2]);
      out += t.slice(last, m.index) + m[1] + c.txt;
      t = t.slice(0, m.index + m[0].length) + c.rest; // מילה אחרי הכמות מותאמת
      last = m.index + m[0].length;
      RE_IN.lastIndex = last;
    }
    t = out + t.slice(last);
    return t.replace(RE_W, function (all, sp, pfx, part, unit, off, str) {
      if (str.charAt(off - 1) === A || /[\d\u0002]\s*$/.test(str.slice(0, off + sp.length))) return all;
      var v = (part ? WORDQ[part.trim()] : 1) * k;
      var c = conv(v, null, ' ' + unit, '');
      var p = !pfx ? '' : pfx === 'עם ' ? 'עם ' : c.pinch ? pfx : pfx + '-';
      return sp + p + c.txt + c.rest;
    });
  }
  function scaleLine(s, k) {
    if (k === 1 || /^(תבנית|צנצנת)/.test(s) || /(^|\s)לכל(\s|$)/.test(s)) return null;
    var m = s.match(RE_NUM), a, b, rest, pre = '';
    if (m) {
      pre = m[1] || ''; a = val(m[2], m[3]); b = m[4] ? val(m[4], m[5]) : null; rest = s.slice(m[0].length);
    } else {
      var w = s.match(/^(\S+)(.*)$/); if (!w) return null;
      var first = w[1], tail = w[2];
      if (WORDQ[first] != null) { a = WORDQ[first]; rest = tail; }
      else if (SING[first] === first) {
        // ״כוס וחצי מים״, ״ביצה אחת״, ״כפית מלח״
        var x = tail.match(/^\s+(וחצי|ורבע|אחת|אחד)(?=\s|$)/);
        a = 1 + (x && x[1] === 'וחצי' ? 0.5 : x && x[1] === 'ורבע' ? 0.25 : 0);
        rest = ' ' + first + (x ? tail.slice(x[0].length) : tail);
      } else return null;
      b = null;
    }
    rest = ' ' + rest.replace(/^\s+/, '');
    var c = conv(a * k, b == null ? null : b * k, rest, pre);
    var fw = c.pinch ? '' : c.rest.match(/^\s*\S+/)[0];
    return c.txt + fw + inner(c.rest.slice(fw.length), k);
  }
  var KS = [0.25, 0.5, 1, 2, 4];
  // ÷2 ו־×2. הכפתור של הכיוון שבחרנו נשאר צבוע; כשהכמות לא מקורית מופיע כפתור חזרה (בלי מלל)
  var UNDO = '<svg class="undo" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12a7 7 0 1 0 2.2-5.1"/><path d="M5 4v4.5h4.5"/></svg>';
  function qtyBar(k) {
    var i = KS.indexOf(k);
    return '<button class="qty-btn' + (k < 1 ? ' on' : '') + '" data-d="-1" aria-label="חצי מהכמות" aria-pressed="' + (k < 1) + '"' + (i === 0 ? ' disabled' : '') + '>' + pill(60, 36) + '<span dir="ltr">÷2</span></button>' +
      '<button class="qty-btn' + (k > 1 ? ' on' : '') + '" data-d="1" aria-label="כפול מהכמות" aria-pressed="' + (k > 1) + '"' + (i === KS.length - 1 ? ' disabled' : '') + '>' + pill(60, 36) + '<span dir="ltr">×2</span></button>' +
      (k === 1 ? '' : '<button class="qty-reset" aria-label="חזרה לכמות המקורית">' + CIRCLE + UNDO + '</button>');
  }
  function ingLabel(s, k) {
    var r = k === 1 ? null : scaleLine(s, k);
    return r ? tx(r).replace(/\u0001/g, '<b class="scaled">').replace(/\u0002/g, '</b>') : tx(s);
  }

  // ---------- דף מתכון ----------
  function renderRecipe(title) {
    var meta = BY_TITLE[title];
    if (!meta) { location.replace('#/'); return; }
    var r = RECIPES[title];
    var key = 'r:' + title;
    var marks = load('session', key, { chk: {}, cur: null });
    var sec = secOf(meta.sec);
    document.title = (r.name || title) + ' — ' + TITLE;

    var h = '<div class="bar">' +
      '<a class="back" href="#/">' + ICON.back + 'חזרה</a>' +
    '</div>';
    h += '<article class="recipe">';
    h += '<header class="r-head"><div class="r-top"><span class="ic">' + (ART[sec && sec.icon] || ART.pot) + '</span>' +
      '<span class="crumb">' + esc(meta.sec) + '</span></div>' +
      '<h1>' + esc(r.name || title) + '</h1>';
    // שורה קטנה מתחת לשם: מאיפה המתכון, ואם לא כתוב — שלי
    if (r.type || r.from) h += '<div class="src">' + typeIcon(r.type) + '<span>' + esc(r.from || r.type) + '</span></div>';
    if (r.hag && r.hag.length) h += '<div class="hags">' + r.hag.map(function (x) { return '<span class="hag-tag">' + esc(x) + '</span>'; }).join('') + '</div>';
    h += '</header>';
    if (r.intro) h += '<p class="intro">' + tx(r.intro) + '</p>';
    if (r.ing && r.ing.length) {
      var k = marks.k || 1;
      h += '<section class="block"><div class="block-title"><h2>מצרכים' + WAVE + '</h2><button class="reset" id="reset-ing">איפוס</button></div>' +
        '<div class="qty" role="group" aria-label="כמות">' + qtyBar(k) + '</div>' +
        listItems(r.ing, function (s, i) {
          return '<button class="ing" data-i="' + i + '" aria-pressed="' + !!marks.chk[i] + '">' + checkCircle() + '<span class="label">' + ingLabel(s, k) + '</span></button>';
        }) + '</section>';
    }
    if (r.steps && r.steps.length) {
      h += '<section class="block"><div class="block-title"><h2>אופן ההכנה' + WAVE + '</h2><button class="reset" id="reset-step">איפוס</button></div>' +
        listItems(r.steps, function (s, i, n) {
          return '<button class="step" data-i="' + i + '" aria-pressed="' + (marks.cur === i) + '"><span class="n">' + n + '</span><span class="text">' + tx(s) + '</span></button>';
        }) + '</section>';
    }
    // דף הסבר: חלקים עם כותרת, שורות או טבלת תוויות
    (r.guide || []).forEach(function (g) {
      h += '<section class="block guide"><h2 class="small">' + esc(g.h) + WAVE + '</h2>';
      if (g.items) h += '<ul class="g-list">' + g.items.map(function (t) { return '<li>' + tx(t) + '</li>'; }).join('') + '</ul>';
      if (g.rows) h += '<div class="g-rows">' + g.rows.map(function (x) {
        return '<div class="g-row"><span class="g-lab">' + esc(x[0]) + '</span><span class="g-val">' + tx(x[1]) +
          (x[2] ? '<small>' + tx(x[2]) + '</small>' : '') + '</span></div>';
      }).join('') + '</div>';
      h += '</section>';
    });
    if (r.tips && r.tips.length) {
      h += '<aside class="tip">' + BOX + '<div class="tip-in"><b>' + (r.tips.length > 1 ? 'טיפים' : 'טיפ') + '</b>' +
        r.tips.map(function (t) { return '<div class="text">' + tx(t) + '</div>'; }).join('') + '</div></aside>';
    }
    // שאלות והערות של Claude לבעלת הספר, עד שהיא עונה (שדה q)
    if (r.q && r.q.length) {
      h += '<aside class="tip ask">' + BOX + '<div class="tip-in"><b>הערות של Claude</b>' +
        r.q.map(function (t) { return '<div class="text">' + tx(t) + '</div>'; }).join('') + '</div></aside>';
    }
    if (r.story) h += '<section class="tale">' + BOX + '<div class="tip-in"><b>הסיפור מאחורי המתכון</b><div class="text">' + tx(r.story) + '</div></div></section>';
    if (r.rel && r.rel.length) {
      var rel = r.rel.filter(function (t) { return BY_TITLE[t]; });
      if (rel.length) h += '<section class="block"><h2 class="small">קשור למתכון' + WAVE + '</h2><div class="rel">' +
        rel.map(function (t) { return '<a href="' + link(t) + '">' + pill(100, 36) + '<span>' + esc(t) + '</span></a>'; }).join('') + '</div></section>';
    }
    h += '</article>';
    app.innerHTML = h;
    window.scrollTo(0, 0);

    app.querySelector('.recipe').addEventListener('click', function (e) {
      var qb = e.target.closest('.qty-btn, .qty-reset');
      if (qb) {
        var ki = KS.indexOf(marks.k || 1);
        marks.k = qb.classList.contains('qty-reset') ? 1 : KS[Math.max(0, Math.min(KS.length - 1, ki + +qb.getAttribute('data-d')))];
        save('session', key, marks);
        var focusD = qb.getAttribute('data-d');
        app.querySelector('.qty').innerHTML = qtyBar(marks.k);
        var nf = focusD && app.querySelector('.qty-btn[data-d="' + focusD + '"]'); if (nf && !nf.disabled) nf.focus();
        app.querySelectorAll('.ing').forEach(function (x) { x.querySelector('.label').innerHTML = ingLabel(r.ing[+x.getAttribute('data-i')], marks.k); });
        return;
      }
      var rs = e.target.closest('.reset');
      if (rs) {
        if (rs.id === 'reset-ing') marks.chk = {}; else marks.cur = null;
        app.querySelectorAll(rs.id === 'reset-ing' ? '.ing' : '.step').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        save('session', key, marks); resetBtns(); return;
      }
      var b = e.target.closest('.ing, .step'); if (!b) return;
      var i = +b.getAttribute('data-i');
      if (b.classList.contains('ing')) {
        marks.chk[i] = !marks.chk[i];
        b.setAttribute('aria-pressed', !!marks.chk[i]);
      } else {
        marks.cur = marks.cur === i ? null : i;
        app.querySelectorAll('.step').forEach(function (s) { s.setAttribute('aria-pressed', +s.getAttribute('data-i') === marks.cur); });
      }
      save('session', key, marks); resetBtns();
    });
    function resetBtns() {
      var ri = document.getElementById('reset-ing'), rp = document.getElementById('reset-step');
      if (ri) ri.hidden = !Object.keys(marks.chk).some(function (k) { return marks.chk[k]; });
      if (rp) rp.hidden = marks.cur === null;
    }
    resetBtns();
  }

  // ---------- ניווט ----------
  var current = null;
  function route() {
    if (current === 'home') state.homeScroll = window.scrollY;   // לחזור לאותו מקום
    var m = location.hash.match(/^#\/r\/(.+)$/);
    if (m) { current = 'recipe'; renderRecipe(decodeURIComponent(m[1])); }
    else { current = 'home'; renderHome(); }
  }
  window.addEventListener('hashchange', route);

  route();

  // ---------- עבודה בלי אינטרנט ----------
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    // כשגרסה חדשה נכנסת לתוקף — לטעון את הדף פעם אחת כדי להציג אותה מיד
    var hadController = !!navigator.serviceWorker.controller, reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (hadController && !reloaded) { reloaded = true; location.reload(); }
    });
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(function () {}); });
  }
})();
