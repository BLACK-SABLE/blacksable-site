/* 16-boutiques.js — 23.12.2026. «Можно приобрести в бутиках»: на карточке остаются только бутики, где бывает такая вещь.
   Вид вещи — по адресу страницы: /item_w_ и /item_m_ — одежда, /item_acc_w_ и /item_acc_m_ — аксессуары,
   остальные /item_acc_ — подарки и вещи для дома. Правила бренда — в RULES. Сам список стоит в карточке Тильды.
   Отключить: убрать этот файл и выпустить версию (sh tools/release.sh). */
(function () {
  if (window.__bsBoutiquesInit) return;
  window.__bsBoutiquesInit = true;

  var ALL = ['TSUM', 'BABOCHKA', 'VIPAVENUE', 'BRONKA FASHION'];
  var RULES = [
    [/^\/item_w_/i,     ['BABOCHKA', 'VIPAVENUE', 'BRONKA FASHION']],
    [/^\/item_m_/i,     ['TSUM', 'BRONKA FASHION']],
    [/^\/item_acc_w_/i, ['TSUM', 'BABOCHKA', 'VIPAVENUE', 'BRONKA FASHION']],
    [/^\/item_acc_m_/i, ['TSUM', 'BABOCHKA', 'BRONKA FASHION']],
    [/^\/item_acc_/i,   ['VIPAVENUE']]
  ];
  var rule = RULES.filter(function (r) { return r[0].test(location.pathname); })[0];
  if (!rule) return;
  var keep = rule[1];

  function norm(s) { return String(s || '').replace(/[\s\u00a0]+/g, ' ').trim().toUpperCase(); }
  // строка бутика — текст (или ссылка) и перенос после него
  function clean(node) {
    [].slice.call(node.childNodes).forEach(function (n) {
      var t = norm(n.textContent);
      if (n.nodeType === 1 && n.tagName !== 'A' && ALL.indexOf(t) < 0) { clean(n); return; }
      if (ALL.indexOf(t) < 0 || keep.indexOf(t) > -1) return;
      var br = n.nextSibling;
      while (br && br.nodeType === 3 && !norm(br.textContent)) br = br.nextSibling;
      if (br && br.nodeName === 'BR') br.remove();
      n.remove();
    });
  }
  function run() {
    [].slice.call(document.querySelectorAll('[field]')).forEach(function (f) {
      if (!f.querySelector('[field]') && /можно\s+приобрести/i.test(f.textContent)) clean(f);
    });
  }
  function init() {
    run();
    [500, 1500, 3500].forEach(function (ms) { setTimeout(run, ms); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
