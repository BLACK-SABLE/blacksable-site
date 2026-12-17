/* 14-schema.js — 17.12.2026. Разметка товара для поисковиков (schema.org Product, JSON-LD) на страницах /item_.
   Цена, наличие, фото и артикул берутся из живых данных каталога Тильды при каждом открытии страницы,
   поэтому разметка не расходится с карточкой. Ничего на странице не меняет и не показывает.
   Отключить: убрать этот файл и выпустить версию (sh tools/release.sh). */
(function () {
  if (!/^\/item_/i.test(location.pathname)) return;
  if (document.querySelector('script[data-bs-schema]')) return;

  function norm(s) { return String(s == null ? '' : s).toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim(); }
  function cleanPath(p) {
    var path = p;
    try { path = new URL(p, location.origin).pathname; } catch (e) {}
    try { path = decodeURIComponent(path); } catch (e) {}
    return path.toLowerCase().replace(/\/+$/, '');
  }
  function text(html) {
    var d = document.createElement('div');
    d.innerHTML = String(html || '').replace(/<br\s*\/?>/gi, ' ');
    return (d.textContent || '').replace(/\s+/g, ' ').trim();
  }

  // ID товара: из карточки или из настроек блока в коде страницы
  function productUid() {
    var b = document.querySelector('.js-product[data-product-gen-uid]');
    if (b) return b.getAttribute('data-product-gen-uid');
    var s = document.querySelectorAll('script:not([src])');
    for (var i = 0; i < s.length; i++) {
      var m = s[i].textContent.match(/storeprod\s*:\s*['"](\d+)['"]/);
      if (m) return m[1];
    }
    return '';
  }

  // Цвет этой страницы — из общего списка цветов (04-colors)
  function pageColor() {
    var here = cleanPath(location.pathname), out = '';
    (window.__bsColorGroups || []).forEach(function (g) {
      g.colors.forEach(function (c) { if (cleanPath(c.url) === here) out = c.name; });
    });
    return out;
  }

  function num(v) { var n = parseFloat(String(v == null ? '' : v).replace(/[^\d.,]/g, '').replace(',', '.')); return isNaN(n) ? 0 : n; }
  function inStock(q) {
    if (q === '' || q === null || q === undefined) return true; // пустой остаток = без ограничения
    return parseFloat(q) > 0;
  }

  function build(p) {
    var eds = p.editions;
    if (typeof eds === 'string') { try { eds = JSON.parse(eds); } catch (e) { eds = []; } }
    if (!eds || !eds.length) eds = [{ price: p.price, quantity: p.quantity, sku: p.sku }];

    var color = pageColor();
    if (color && eds[0]) {
      var ck = Object.keys(eds[0]).filter(function (k) { return ['цвет', 'цвета', 'color'].indexOf(norm(k)) > -1; })[0];
      if (ck) {
        var f = eds.filter(function (e) { var c = norm(e[ck]), n = norm(color); return c === n || c.indexOf(n) === 0; });
        if (f.length) eds = f;
      }
    }

    var prices = eds.map(function (e) { return num(e.price) || num(p.price); }).filter(function (v) { return v > 0; });
    if (!prices.length) return null;
    var low = Math.min.apply(null, prices), high = Math.max.apply(null, prices);
    var avail = eds.some(function (e) { return inStock(e.quantity); })
      ? 'https://schema.org/InStock' : 'https://schema.org/PreOrder';

    var imgs = [];
    try {
      var g = typeof p.gallery === 'string' ? JSON.parse(p.gallery) : (p.gallery || []);
      g.forEach(function (x) { if (x && x.img && imgs.length < 5) imgs.push(x.img); });
    } catch (e) {}

    var canon = document.querySelector('link[rel=canonical]');
    var url = canon ? canon.href : location.origin + location.pathname;
    var name = text(p.title);
    if (color && norm(name).indexOf(norm(color)) === -1) name += ', цвет ' + color.toLowerCase();
    var descr = text(p.descr) || text(p.text).slice(0, 500) ||
      ((document.querySelector('meta[name=description]') || {}).content || '');

    var seller = { '@type': 'Organization', name: 'Black Sable', url: location.origin + '/' };
    var offers = low === high
      ? { '@type': 'Offer', price: String(low), priceCurrency: 'RUB', availability: avail, url: url, seller: seller }
      : { '@type': 'AggregateOffer', lowPrice: String(low), highPrice: String(high), offerCount: String(eds.length),
          priceCurrency: 'RUB', availability: avail, url: url, seller: seller };

    var data = { '@context': 'https://schema.org', '@type': 'Product', name: name, url: url,
      brand: { '@type': 'Brand', name: 'Black Sable' }, offers: offers };
    if (descr) data.description = descr;
    if (imgs.length) data.image = imgs;
    if (p.sku) data.sku = String(p.sku);
    if (color) data.color = color;
    return data;
  }

  function put(data) {
    if (!data || document.querySelector('script[data-bs-schema]')) return;
    var s = document.createElement('script');
    s.type = 'application/ld+json';
    s.setAttribute('data-bs-schema', '1');
    s.text = JSON.stringify(data);
    document.head.appendChild(s);
  }

  var tries = 0;
  function go() {
    var uid = productUid();
    if (!uid) { if (++tries < 20) setTimeout(go, 400); return; }
    fetch('https://store.tildaapi.com/api/getproductsbyuid/', { method: 'POST', body: JSON.stringify({ productsuid: [uid], c: Date.now() }) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var list = j && (j.products || j);
        var p = Array.isArray(list) ? list[0] : (list && (list[uid] || list[Object.keys(list)[0]]));
        if (p) put(build(p));
      })
      .catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
