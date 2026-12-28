/* 18-tablet-fit.js — 29.12.2026. Планшет (641–1199 px): Zero-блоки сверстаны под 1200 px и не помещались.
   1) Текстовые страницы — текст на ширину экрана (CSS, список TEXT).   2) Шоу-рум — карта и адрес (CSS).
   3) Подвал — ссылки в четыре колонки, подписка видна целиком (CSS).
   4) Остальные Zero-блоки (архив, лукбуки, подарки): если что-то обрезано справа, блок целиком уменьшается под экран;
      «Главная - Архив - …» выстраивается в одну строку (JS, функция fit).
   Телефон (до 640) и компьютер (от 1200) не затрагиваются.
   Отключить: убрать этот файл и выпустить версию (sh tools/release.sh). */
(function () {
  if (window.__bsTabletFitInit) return;
  window.__bsTabletFitInit = true;

  // блок → [группа с крошками, группа с текстом]
  var TEXT = {
    rec943902176:  ['943902176174360070856757190', '943902176174488835608993920'],      // О бренде
    rec947630096:  ['947630096174360070856757190', '9476300961788188878290000001'],     // Политика и реквизиты
    rec947668036:  ['', '9476680361788188413519000002'],                                // Индивидуальный пошив (крошки внутри группы)
    rec947729891:  ['947729891174360070856757190', '9477298911788186881165000001'],     // Подарочная карта
    rec1097506681: ['1097506681174360070856757190', '10975066811788185112924000001']    // Как оформить заказ
  };
  var FOOT = '#rec916325683', ROOM = '#rec943772766';
  var I = '!important;';
  function g(rec, id) { return '#' + rec + ' .tn-group__' + id; }

  var portrait = Object.keys(TEXT).map(function (r) {
    var t = g(r, TEXT[r][1]);
    return '#' + r + ' .t396__artboard{height:auto' + I + 'padding-bottom:60px}' +
      (TEXT[r][0] ? g(r, TEXT[r][0]) + '{left:40px' + I + '}' : '') +
      t + '{position:relative' + I + 'left:40px' + I + 'width:calc(100% - 80px)' + I + 'height:auto' + I + '}' +
      t + '>.tn-molecule{width:100%' + I + 'height:auto' + I + '}' +
      [' .tn-atom', ' .tn-atom__img', ''].map(function (x) { return t + '>.tn-molecule>.tn-elem' + x; }).join() + '{width:100%' + I + 'max-width:100%' + I + 'height:auto' + I + '}';
  }).join('');

  var map = ROOM + ' .tn-elem__9437727661788190059892000002', room = g('rec943772766', '943772766174489124569363980'),
      roomCrumbs = g('rec943772766', '943772766174360070856757190') + '{left:40px' + I + '}';
  portrait += roomCrumbs +
    map + '{left:40px' + I + 'width:calc(100% - 80px)' + I + 'height:auto' + I + '}' +
    map + ' .tn-atom__img{width:100%' + I + 'height:auto' + I + '}' +
    room + '{left:40px' + I + 'top:calc(114px + (100vw - 80px)*.646)' + I + '}' +
    ROOM + ' .t396__artboard{height:calc(500px + (100vw - 80px)*.646)' + I + '}';
  var landscape = roomCrumbs +
    map + '{left:40px' + I + 'width:calc(100% - 347px)' + I + 'height:auto' + I + '}' +
    map + ' .tn-atom__img{width:100%' + I + 'height:auto' + I + '}' +
    room + '{left:calc(100% - 283px)' + I + '}';

  // подвал: [элемент, колонка 0–3, отступ сверху]
  var foot = [
    ['1744883993516', 0, 37], ['1744883993409', 1, 37], ['1744883993453', 2, 37], ['1744883993472', 3, 37],
    ['1744883993444', 0, 80], ['1744883993464', 1, 80], ['1744883993483', 2, 80], ['176260351893731710', 3, 80],
    ['1744883993492', 0, 123], ['1744883993503', 1, 123]
  ].map(function (e) {
    return FOOT + ' .tn-elem[data-elem-id="' + e[0] + '"]{left:calc(40px + (100% - 80px)*' + [0, 0.26, 0.5, 0.8][e[1]] + ')' + I + 'top:' + e[2] + 'px' + I + '}';
  }).join('') +
    FOOT + ' .tn-elem[data-elem-id="1744199617141"]{left:40px' + I + 'width:calc(100% - 80px)' + I + '}' +
    FOOT + ' .tn-group__9163256831791327028058000007{left:calc(40px + (100% - 80px)*.5)' + I + 'top:123px' + I + '}' +
    FOOT + ' .tn-elem[data-elem-id="1771585071457000015"]{left:calc(50% - 62px)' + I + 'top:230px' + I + '}';

  // подвал Тильда увеличивает по ширине экрана (от 640 и от 960) и сама пишет ему высоту с !important,
  // поэтому высота считается так же, а селектор сильнее (html body)
  function footHeight(base) {
    return ['artboard', 'carrier', 'filter'].map(function (n) { return 'html body ' + FOOT + ' .t396__' + n; }).join() +
      '{height:calc(270 / ' + base + ' * 100vw)' + I + '}';
  }

  var s = document.createElement('style');
  s.textContent = '@media screen and (min-width:641px) and (max-width:959px){' + portrait + footHeight(640) + '}' +
    '@media screen and (min-width:960px) and (max-width:1199px){' + landscape + footHeight(960) + '}' +
    '@media screen and (min-width:641px) and (max-width:1199px){' + foot +
      '.t760__title-wrapper{overflow:hidden}}';   // карточка товара: линия под ценой выходила за край и качала страницу вбок
  document.head.appendChild(s);

  // ---------- 4) остальные Zero-блоки
  var M = 24, touched = [];
  function tablet() { return window.matchMedia('(min-width:641px) and (max-width:1199px)').matches; }
  function set(el, k, v) { touched.push([el, k, el.style.getPropertyValue(k)]); el.style.setProperty(k, v); }
  function undo(to) { while (touched.length > to) { var t = touched.pop(); if (t[2]) t[0].style.setProperty(t[1], t[2]); else t[0].style.removeProperty(t[1]); } }
  function reset() { undo(0); }

  function fit() {
    reset();
    if (!tablet() || (window.tn && window.tn.isEditMode)) return;
    var V = document.documentElement.clientWidth;
    [].forEach.call(document.querySelectorAll('#allrecords .t396__artboard'), function (ab) {
      var rec = ab.closest('.r');
      if (!rec || ('#' + rec.id) === FOOT) return;
      var q = ab.getBoundingClientRect();
      if (!q.height) return;
      var items = [];
      [].forEach.call(ab.querySelectorAll('.tn-elem'), function (e) {
        var r = e.getBoundingClientRect(), y = r.top - q.top;
        // запасные варианты для телефона Тильда уводит за край блока — их не считаем
        if (!r.width || y < -5 || y > q.height || r.right < 0 || r.left > V / 2 + 640) return;
        // у подписей смотрим на сами буквы, а не на рамку: рамка бывает шире экрана
        var t = r;
        if (!e.querySelector('img,video,form,svg') && (e.textContent || '').trim()) {
          var walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), n, box = null;
          while ((n = walk.nextNode())) {
            if (!n.textContent.trim()) continue;
            var range = document.createRange(); range.selectNodeContents(n);
            var c = range.getBoundingClientRect();
            if (c.width) box = box ? { left: Math.min(box.left, c.left), right: Math.max(box.right, c.right) } : c;
          }
          t = box || r;
        }
        items.push({ e: e, tl: t.left, tr: t.right, x: r.left, y: y, w: r.width, h: r.height, r: r.right, t: (e.textContent || '').replace(/\s+/g, ' ').trim() });
      });
      if (!items.length) return;

      // крошки: «Главная», тире, «Архив», тире, название
      var crumbs = items.filter(function (i) { return i.y < 60 && i.h < 40 && i.t; });
      var home = crumbs.filter(function (i) { return i.t === 'Главная'; })[0], line = [];
      if (home) {
        var dash = crumbs.filter(function (i) { return /^[-–—]$/.test(i.t); });
        var arch = crumbs.filter(function (i) { return i.t === 'Архив'; })[0];
        var rest = crumbs.filter(function (i) { return i !== home && i !== arch && dash.indexOf(i) < 0; });
        [home, arch].concat(rest).forEach(function (i, n) { if (!i) return; if (line.length && dash.length) line.push(dash.shift()); line.push(i); });
      }
      var overlap = line.some(function (a, n) { return line.some(function (b, k) { return k > n && Math.min(a.r, b.r) - Math.max(a.x, b.x) > 6 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 6; }); });

      var L = Math.min.apply(null, items.map(function (i) { return i.tl; })), R = Math.max.apply(null, items.map(function (i) { return i.tr; }));
      var body = items.filter(function (i) { return line.indexOf(i) < 0; });
      var cut = body.some(function (i) { return i.tr > V + 2; });
      var k = 1, shift = 0;
      if (cut) {
        k = Math.min(1, (V - 2 * M) / (R - L)); shift = M - k * L;
        set(rec, 'overflow', 'hidden');
        set(ab, 'overflow', 'visible');
        set(ab, 'transform-origin', '0 0');
        set(ab, 'transform', 'translateX(' + shift.toFixed(1) + 'px) scale(' + k.toFixed(4) + ')');
        set(ab, 'margin-bottom', (-(1 - k) * q.height).toFixed(0) + 'px');
        // короткие подписи оставляем обычного размера
        body.forEach(function (i) {
          if (!i.t || i.t.length > 40 || i.h > 30) return;
          set(i.e, 'transform-origin', '0 0'); set(i.e, 'transform', 'scale(' + (1 / k).toFixed(4) + ')');
        });
        // абзацы — тоже обычного размера: та же ширина, больше строк; если под абзацем не хватает места, не трогаем
        body.forEach(function (i) {
          if (!i.t || (i.t.length <= 40 && i.h <= 30) || i.e.querySelector('img,video,form,.tn-elem')) return;
          var top = i.e.getBoundingClientRect().top, mark = touched.length;
          set(i.e, 'width', (i.e.offsetWidth * k).toFixed(0) + 'px'); set(i.e, 'height', 'auto');
          set(i.e, 'transform-origin', '0 0'); set(i.e, 'transform', 'scale(' + (1 / k).toFixed(4) + ')');
          var b = i.e.getBoundingClientRect(), end = ab.getBoundingClientRect().bottom;
          var tight = b.bottom > end || body.some(function (o) {
            if (o === i) return false;
            var c = o.e.getBoundingClientRect();
            return c.top > top && c.top < b.bottom + 8 && Math.min(c.right, b.right) - Math.max(c.left, b.left) > 2;
          });
          if (tight) undo(mark);
        });
      }
      if (home && (cut || overlap)) {
        var x = Math.max(cut ? M : 0, k * home.x + shift);
        line.forEach(function (i) {
          set(i.e, 'transform-origin', '0 0');
          set(i.e, 'transform', 'translate(' + ((x - shift) / k - i.x).toFixed(1) + 'px,' + (home.y / k - i.y).toFixed(1) + 'px) scale(' + (1 / k).toFixed(4) + ')');
          x += i.w + 4;
        });
      }
    });
  }

  var timer = null;
  function later(ms) { clearTimeout(timer); timer = setTimeout(fit, ms); }
  function start() { later(300); setTimeout(fit, 1500); setTimeout(fit, 4000); }
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
  window.addEventListener('resize', function () { later(900); });   // после пересчёта Тильды
})();
