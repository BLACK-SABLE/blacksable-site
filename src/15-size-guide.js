/* 15-size-guide.js — 23.12.2026. «Как выбрать размер»: ссылка рядом с размером на карточке /item_ и окно с подсказкой.
   Текст зависит от вещи: женская одежда с размерами, One Size, мужская одежда, головные уборы, перчатки, мюли.
   Таблица — мерки тела по обычной российской сетке, не размеры изделия. У шарфов и повязок ссылки нет.
   Отключить: убрать этот файл и выпустить версию (sh tools/release.sh). */
(function () {
  if (window.__bsSizeGuideInit || !/^\/item_/i.test(location.pathname) || !window.HTMLDialogElement) return;
  window.__bsSizeGuideInit = true;

  var LINK = 'Как выбрать размер';
  var ASK = 'https://t.me/blacksable_assistant_bot';
  // размер, международный, грудь, талия, бедра (см)
  var WOMEN = [
    ['42', 'XS', '82–86', '64–68', '88–92'],
    ['44', 'S', '86–90', '68–72', '92–96'],
    ['46', 'M', '90–94', '72–76', '96–100'],
    ['48', 'L', '94–98', '76–80', '100–104']
  ];
  var BOX = '.js-store-product_single, .js-product-single';
  var OPT = '.js-product-edition-option';

  var css = document.createElement('style');
  css.textContent =
    '.bs-sg-link { display: inline-block; margin: 0 0 0 16px; padding: 0; border: 0; background: none; cursor: pointer; font: inherit; color: inherit; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 3px; }' +
    '.bs-sg-row { font-family: "Avenir", "Avenir Next", sans-serif; font-size: 14px; line-height: 1.4; margin-bottom: 14px; }' +
    '.bs-sg-row .bs-sg-link { margin-left: 0; }' +
    '.bs-sg-title { display: inline-block !important; }' +
    '.bs-sg { box-sizing: border-box; width: 560px; max-width: calc(100vw - 32px); max-height: calc(100vh - 32px); max-height: calc(100dvh - 32px); margin: auto; padding: 32px; border: 0; border-radius: 0; overflow: auto; overscroll-behavior: contain; background: #ffffff; color: #1a1a1a; font-family: "Avenir", "Avenir Next", sans-serif; font-size: 14px; line-height: 1.5; font-weight: 400; text-align: left; }' +
    '.bs-sg::backdrop { background: rgba(0,0,0,.45); }' +
    '.bs-sg h2, .bs-sg p, .bs-sg th, .bs-sg td, .bs-sg a, .bs-sg button { font: inherit; color: inherit; letter-spacing: 0; text-transform: none; }' +
    '.bs-sg h2 { margin: 0; } .bs-sg p { margin: 20px 0 0; }' +
    '.bs-sg-top { display: flex; justify-content: space-between; gap: 24px; }' +
    '.bs-sg-close { padding: 0; border: 0; background: none; cursor: pointer; }' +
    '.bs-sg a, .bs-sg-close { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 3px; }' +
    '.bs-sg table { width: 100%; margin-top: 24px; border-collapse: collapse; font-variant-numeric: tabular-nums; }' +
    '.bs-sg th, .bs-sg td { padding: 9px 8px 9px 0; border-bottom: 1px solid #dcdcdc; text-align: left; white-space: nowrap; }' +
    '.bs-sg th:first-child { width: 18%; } .bs-sg th:nth-child(2) { width: 14%; } .bs-sg:focus { outline: none; }' +
    '.bs-sg tr.bs-sg-now td { border-bottom-color: #1a1a1a; }' +
    'html.bsd .bs-sg { background: #161616 !important; color: #e6e4e0 !important; }' +
    'html.bsd .bs-sg th, html.bsd .bs-sg td { border-bottom-color: #3a3a3a !important; }' +
    'html.bsd .bs-sg tr.bs-sg-now td { border-bottom-color: #e6e4e0 !important; }' +
    '@media screen and (max-width: 640px) { .bs-sg { padding: 24px 20px; font-size: 13px; } .bs-sg-row { font-size: 11px; } }';
  document.head.appendChild(css);

  function norm(s) { return (s || '').replace(/[\s\u00a0]+/g, ' ').trim(); }
  function card() {
    return [].filter.call(document.querySelectorAll(BOX), function (b) { return b.offsetParent !== null && !b.closest('.t706'); })[0];
  }
  function sizeOption(box) {
    return [].filter.call(box.querySelectorAll(OPT), function (o) {
      var t = o.querySelector('.js-product-edition-option-name');
      return t && /^(размер|размеры|size):?$/i.test(norm(t.textContent).replace(LINK, '').trim());
    })[0];
  }
  function sizes(opt) {
    return opt ? [].map.call(opt.querySelectorAll('option'), function (o) { return norm(o.value); }).filter(Boolean) : [];
  }
  function kind(box, list) {
    var p = location.pathname.toLowerCase();
    var n = ((box.querySelector('.js-product-name') || {}).textContent || '') + ' ' + document.title;
    if (/шарф|горжетк|повязк|платок/i.test(n)) return '';
    if (/мюли|тапоч/i.test(n)) return 'shoes';
    if (/перчатк|варежк/i.test(n)) return 'hands';
    if (/^\/item_acc_/.test(p)) return /шапк|ушанк|капор|чалм|боярк|панам|кубанк|берет/i.test(n) ? 'head' : '';
    if (/^\/item_m_/.test(p)) return 'men';
    if (!list.length || list.every(function (s) { return /one\s*size/i.test(s); })) return 'one';
    return 'women';
  }

  function el(tag, text, cls) {
    var e = document.createElement(tag);
    if (text) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  }
  function table(now) {
    var t = el('table'), h = el('tr');
    ['Размер', '', 'Грудь', 'Талия', 'Бедра'].forEach(function (x) { h.appendChild(el('th', x)); });
    t.appendChild(h);
    WOMEN.forEach(function (r) {
      var on = r[0] === now || (/^XS-S$/i.test(now) && /^XS?$|^S$/.test(r[1])) || (/^M-L$/i.test(now) && /^[ML]$/.test(r[1]));
      var tr = el('tr', '', on ? 'bs-sg-now' : '');
      r.forEach(function (x) { tr.appendChild(el('td', x)); });
      t.appendChild(tr);
    });
    return t;
  }
  var SEW = 'Если размер не подходит, сошьем вещь по вашим меркам за 3–5 недель.';
  var TEXT = {
    women: ['Грудь измерьте по самым выступающим точкам, талию — в самом узком месте, бедра — в самом широком. Лента лежит свободно, без натяжения.',
      'В таблице мерки тела в сантиметрах, а не размеры изделия. Для верхней одежды главное — обхват груди. Между двумя размерами выбирайте больший.'],
    one: ['Эта модель выпускается в одном размере, One Size. Она может подойти и на ваш размер, и на соседние: все зависит от параметров и от того, как вы любите носить вещи.'],
    men: ['Измерьте обхват груди по самым выступающим точкам, лента лежит свободно. Половина этой мерки — ваш российский размер: при обхвате 104 см это 52.',
      'Часть моделей отшита по итальянской размерной сетке. Напишите нам свои мерки, и мы подскажем размер.'],
    head: ['Измерьте обхват головы: лента проходит над бровями и по самой выступающей точке затылка. Напишите нам результат, и мы подскажем размер.'],
    hands: ['Измерьте обхват ладони в самом широком месте, без большого пальца. Напишите нам результат, и мы подскажем размер.'],
    shoes: ['Измерьте длину стопы от пятки до самого длинного пальца. Напишите нам результат, и мы подскажем размер.']
  };

  var dlg = null;
  function open(k, now) {
    if (dlg) dlg.remove();
    dlg = el('dialog', '', 'bs-sg');
    dlg.setAttribute('aria-labelledby', 'bs-sg-h');
    var top = el('div', '', 'bs-sg-top'), h = el('h2', LINK), x = el('button', 'Закрыть', 'bs-sg-close');
    h.id = 'bs-sg-h'; x.type = 'button';
    x.addEventListener('click', function () { dlg.close(); });
    top.appendChild(h); top.appendChild(x); dlg.appendChild(top);
    if (k === 'women') dlg.appendChild(table(now));
    TEXT[k].forEach(function (t) { dlg.appendChild(el('p', t)); });
    var m = document.querySelector('.bs-model');
    if (m && (k === 'women' || k === 'one' || k === 'men')) dlg.appendChild(el('p', norm(m.textContent).replace(/\.?$/, '.')));
    if (k === 'women' || k === 'one') dlg.appendChild(el('p', SEW));
    var p = el('p'), a = el('a', 'Задать вопрос о размере');
    a.href = ASK; a.target = '_blank'; a.rel = 'noopener';
    p.appendChild(a); dlg.appendChild(p);
    dlg.addEventListener('click', function (e) {          // клик мимо окна закрывает его
      if (e.target !== dlg) return;
      var r = dlg.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close();
    });
    document.body.appendChild(dlg);
    dlg.tabIndex = -1;
    dlg.showModal();
    dlg.focus();
  }

  function place() {
    var box = card();
    if (!box || box.querySelector('.bs-sg-link')) return;
    var opt = sizeOption(box), list = sizes(opt), k = kind(box, list);
    if (!k) return;
    var b = el('button', LINK, 'bs-sg-link');
    b.type = 'button';
    b.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      var o = sizeOption(box), s = o && o.querySelector('select');
      open(kind(box, sizes(o)) || k, s ? norm(s.value) : '');   // вид вещи — в момент клика: размеры могли подгрузиться позже
    });
    var visible = opt && opt.offsetParent !== null;
    if (visible) {
      var t = opt.querySelector('.js-product-edition-option-name');
      t.classList.add('bs-sg-title');
      t.parentNode.insertBefore(b, t.nextSibling);
      b.style.fontSize = getComputedStyle(t).fontSize;
      b.style.fontFamily = getComputedStyle(t).fontFamily;
      return;
    }
    var w = box.querySelector('.js-product-controls-wrapper') || box.querySelector('[class*="btns-wrapper"], [class*="btn-wrapper"]');
    if (!w) return;
    var row = el('div', '', 'bs-sg-row');
    row.appendChild(b);
    w.parentNode.insertBefore(row, w);
  }

  var timer = null;
  function later() { clearTimeout(timer); timer = setTimeout(place, 200); }
  function init() {
    setTimeout(place, 1200);
    new MutationObserver(later).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
