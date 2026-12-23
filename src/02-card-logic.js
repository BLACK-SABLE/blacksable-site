/* ===== Кнопка «Добавить в заказ» / «Оформить предзаказ», скрытие лишних характеристик ===== */
(function () {
  if (window.__cardLogicInit) return;
  window.__cardLogicInit = true;
  window.__keepOnlySizeInit = true; // блокирует старый скрипт «только размер», если он остался

  var DEBUG = /[?&]colordebug=1/.test(location.search);

  // ===== НАСТРОЙКИ =====
  var BTN_TEXT = 'Добавить в заказ';
  var SUBSCRIBE_TEXT = 'Оформить предзаказ';     // выбранного размера нет в наличии (другие размеры есть)
  var PREORDER_TEXT = 'Оформить предзаказ';         // нет в наличии вообще ни одного размера
  var PREORDER_WHEN_ALL_SOLD_OUT = true;            // false: везде показывать SUBSCRIBE_TEXT
  var POPUP_HASH = '#popup:myform';

  // 23.12.2026: вещи, которые шьем под заказ, продаются обычной кнопкой «Добавить в заказ» и кладутся в корзину
  // со строкой о сроке. Исключения (кнопка «Оформить предзаказ», как раньше): мужская одежда и вязаные вещи.
  // Выключить: ORDER_SEWN = false.
  var ORDER_SEWN = true;
  var SEWN_TERM = '3–5 недель';
  var SEWN_NOTE = '';   // строка под кнопкой; пусто — не показываем (решение 23.12.2026), срок виден в корзине
  var NOT_SEWN_PATH = /^\/item_m_|vyaz|pompon|cashemira_\w*_?bs_fhk|angliyskaya_rezinka|boyark/i;
  var NOT_SEWN_NAME = /вязан|помпон|боярк|пайетк|люрекс|бриошь|английская резинка|star[\s\S]*silver shine/i;
  var NOT_SEWN_SKU = /^BS-(FHK|FHB-|FHST-SS|47CC|005CV|2401[67])/i;
  var OLD_TEXTS = ['отправить заказ', 'отправить']; // тексты, которые заменяем на BTN_TEXT
  var FIELD_SEL = 'input[name="product_preorder"], input[name="Предзаказ"]';

  var KEEP = ['размер', 'размеры', 'size'];         // видимые характеристики
  var COLOR_NAMES = ['цвет', 'цвета', 'color'];

  var FONT_DESKTOP = '14px';
  var FONT_MOBILE = '11px';
  var MOBILE_MAX_WIDTH = '640px';
  var TEXT_COLOR = '#1a1a1a';
  var BORDER = '1px solid #1a1a1a';                 // рамка кнопки подписки и предзаказа
  var RADIUS = '2px';                               // скругление кнопки подписки и предзаказа

  var CONTAINER_SEL = '.js-store-product_single, .js-product-single'; // страница одного товара (ST200 / ST210)
  var OPTION_SEL = '.js-product-edition-option, .t-product__option';
  var TITLE_SEL = '.js-product-edition-option-name, .t-product__option-title, .js-product-option-name';
  var SKIP_SEL = '.t706, .t-cart-win, .t-minicart'; // корзину и оформление заказа не трогаем

  var SOLD_CLASS_RE = /disabled|unavailable|sold-?out|out-?of-?stock|nostock/i;
  var SOLD_TEXT_RE = /нет в наличии|распродан|закончил|sold\s*out|out of stock/i;

  // ===== СТИЛИ =====
  var common =
    'opacity: 1 !important; pointer-events: auto !important; cursor: pointer;' +
    'font-family: "Avenir", "Avenir Next", sans-serif !important;' +
    'font-size: ' + FONT_DESKTOP + ' !important; font-weight: normal !important;' +
    'color: ' + TEXT_COLOR + ' !important;' +
    'background-image: none !important; box-shadow: none !important;' +
    'box-sizing: border-box !important;' +
    'border: ' + BORDER + ' !important; border-radius: ' + RADIUS + ' !important;' +
    'transition: background-color .2s ease;';

  var styleEl = document.createElement('style');
  styleEl.textContent =
    // линия из «_» в мобильной карточке (блок 744) длиннее экрана и сдвигала страницу вбок — обрезаем по краю
    '@media screen and (max-width: 640px) { [data-record-type="744"] .t744__title { overflow-x: clip; } }' +
    '.js-option-hidden { display: none !important; }' +
    // цвет заливки через переменную, чтобы работал ховер
    '.js-cl-subscribe { --cl-bg: #ffffff; }' +
    '.js-cl-subscribe:hover { --cl-bg: #f4f4f4; }' +
    '.js-cl-preorder { --cl-bg: transparent; }' +
    '.js-cl-preorder:hover { --cl-bg: rgba(26,26,26,.05); }' +
    'a.t-btn.js-cl-subscribe, .t-btn.js-cl-subscribe, .js-cl-subscribe {' +
      'background-color: var(--cl-bg, #ffffff) !important; ' + common +
    '}' +
    'a.t-btn.js-cl-preorder, .t-btn.js-cl-preorder, .js-cl-preorder {' +
      'background-color: var(--cl-bg, transparent) !important; ' + common +
    '}' +
    '.bs-sewn-note { flex: 0 0 100%; width: 100%; margin-top: 10px; font-family: "Avenir", "Avenir Next", sans-serif; font-size: 14px; line-height: 1.4; font-weight: 400; color: #1a1a1a; }' +
    'html.bsd .bs-sewn-note { color: #e6e4e0; }' +
    '@media screen and (max-width: ' + MOBILE_MAX_WIDTH + ') { .bs-sewn-note { font-size: 11px; } }' +
    // размеры, которые шьем, выглядят так же, как размеры в наличии
    '.bs-sewn .t-product__option-item { opacity: 1 !important; }' +
    // размеры: в наличии — яркая рамка и цифра, под заказ — тихие, выбранный — залит целиком.
    // text-fill нужен, потому что тёмная тема ставит color инлайном. js-cs-size-out ставит 04-colors.js, а на карточках, которые он не ведёт, — markSizes ниже
    'html { --bs-ink: #1a1a1a; --bs-paper: #ffffff; --bs-line: #dcdcdc; --bs-mute: #8c8c8c; }' +
    'html.bsd { --bs-ink: #ffffff; --bs-paper: #1a1a1a; --bs-line: #3a3a3a; --bs-mute: #8c8c8c; }' +
    'html .bs-size .t-product__option-item_buttons { opacity: 1 !important; border-color: var(--bs-ink) !important; }' +
    'html .bs-size .t-product__option-item_buttons .t-product__option-title { opacity: 1 !important; -webkit-text-fill-color: var(--bs-ink) !important; }' +
    'html .bs-size .t-product__option-item_buttons.js-cs-size-out { border-color: var(--bs-line) !important; }' +
    'html .bs-size .t-product__option-item_buttons.js-cs-size-out .t-product__option-title { -webkit-text-fill-color: var(--bs-mute) !important; }' +
    'html.bsd .bs-size .t-product__option-item_buttons.t-product__option-item_active, html .bs-size .t-product__option-item_buttons.t-product__option-item_active { background-color: var(--bs-ink) !important; border-color: var(--bs-ink) !important; }' +
    'html .bs-size .t-product__option-item_buttons.t-product__option-item_active .t-product__option-title { -webkit-text-fill-color: var(--bs-paper) !important; }' +
    // словами о выбранном размере, в той же строке
    '.bs-size .t-product__option-variants_buttons::after { display: block !important; position: static !important; width: auto !important; height: 30px !important; border: 0 !important; background: none !important; transform: none !important; margin-top: 0 !important; padding: 0 !important; align-self: flex-start; margin-left: 6px; font-family: "Avenir", "Avenir Next", sans-serif; font-size: 12px; line-height: 30px; white-space: nowrap; color: var(--bs-ink); }' +
    '.bs-size .t-product__option-variants_buttons:has(.t-product__option-item_active:not(.js-cs-size-out))::after { content: "в наличии"; }' +
    '.bs-size .t-product__option-variants_buttons:has(.t-product__option-item_active.js-cs-size-out)::after { content: "предзаказ"; }' +
    '.bs-sewn .bs-size .t-product__option-variants_buttons:has(.t-product__option-item_active.js-cs-size-out)::after { content: "под заказ"; }' +
    // если свойство «Размер» снова станет списком (сбой каталога) — значение остаётся читаемым
    'html.bsd .t-product__option-select { -webkit-text-fill-color: #1a1a1a !important; }' +
    '.js-cl-subscribe *, .js-cl-preorder * { color: ' + TEXT_COLOR + ' !important; font-size: inherit !important; }' +
    '@media screen and (max-width: ' + MOBILE_MAX_WIDTH + ') {' +
      // те же селекторы, что у правила 14px выше, иначе оно перебивает мобильный размер
      'a.t-btn.js-cl-subscribe, .t-btn.js-cl-subscribe, .js-cl-subscribe,' +
      'a.t-btn.js-cl-preorder, .t-btn.js-cl-preorder, .js-cl-preorder { font-size: ' + FONT_MOBILE + ' !important; }' +
    '}';
  document.head.appendChild(styleEl);

  // ===== ВСПОМОГАТЕЛЬНОЕ =====
  function log() {
    if (DEBUG && window.console) console.log.apply(console, ['[card]'].concat([].slice.call(arguments)));
  }
  function norm(s) { return (s || '').replace(/[\s\u00a0:]+/g, ' ').trim().toLowerCase(); }
  function normText(s) { return (s || '').replace(/ё/gi, 'е').replace(/[\s\u00a0]+/g, ' ').trim().toLowerCase(); }
  function fire(el, type) {
    var ev;
    try { ev = new Event(type, { bubbles: true, cancelable: true }); }
    catch (e) { ev = document.createEvent('Event'); ev.initEvent(type, true, true); }
    el.dispatchEvent(ev);
  }
  function addClass(el, c) { if (!el.classList.contains(c)) el.classList.add(c); }
  function removeClass(el, c) { if (el.classList.contains(c)) el.classList.remove(c); }
  function setText(el, text) { if (el.textContent.trim() !== text) el.textContent = text; }

  // стили кнопки прямо на элементе (с !important), чтобы Тильда не могла их перебить
  var PAINT_PROPS = ['background-color', 'border', 'border-radius', 'color', 'background-image', 'box-shadow', 'box-sizing', 'opacity', 'pointer-events'];
  function paint(btn, mode) {
    if (!mode) {
      PAINT_PROPS.forEach(function (p) { btn.style.removeProperty(p); });
      return;
    }
    var bg = mode === 'subscribe' ? 'var(--cl-bg, #ffffff)' : 'var(--cl-bg, transparent)';
    btn.style.setProperty('background-color', bg, 'important');
    btn.style.setProperty('border', BORDER, 'important');
    btn.style.setProperty('border-radius', RADIUS, 'important');
    btn.style.setProperty('color', TEXT_COLOR, 'important');
    btn.style.setProperty('background-image', 'none', 'important');
    btn.style.setProperty('box-shadow', 'none', 'important');
    btn.style.setProperty('box-sizing', 'border-box', 'important');
    btn.style.setProperty('opacity', '1', 'important');
    btn.style.setProperty('pointer-events', 'auto', 'important');
  }

  // ===== ХАРАКТЕРИСТИКИ =====
  function optionName(opt) {
    var id = opt.getAttribute('data-edition-option-id');
    if (id) return norm(id);
    var t = opt.matches(TITLE_SEL) ? opt : opt.querySelector(TITLE_SEL);
    return t ? norm(t.textContent) : '';
  }

  function radioOut(r) {
    if (r.disabled) return true;
    var n = r;
    for (var i = 0; i < 4 && n && n.nodeType === 1; i++, n = n.parentElement) {
      if (typeof n.className === 'string' && SOLD_CLASS_RE.test(n.className)) return true;
      if (n.getAttribute && n.getAttribute('aria-disabled') === 'true') return true;
    }
    return false;
  }

  function readValues(opt) {
    var vals = [];
    var sel = opt.querySelector('select');
    if (sel) {
      for (var i = 0; i < sel.options.length; i++) {
        var o = sel.options[i];
        vals.push({ value: o.value, text: o.textContent, disabled: o.disabled || SOLD_CLASS_RE.test(o.className || '') });
      }
    } else {
      opt.querySelectorAll('input[type="radio"]').forEach(function (r) {
        vals.push({ value: r.value, text: r.value, disabled: radioOut(r) });
      });
    }
    return vals.filter(function (v) { return v.value; });
  }

  function currentValue(opt) {
    var sel = opt.querySelector('select');
    if (sel) return sel.value;
    var r = opt.querySelector('input[type="radio"]:checked');
    return r ? r.value : '';
  }

  // точное совпадение, затем «начинается с» (Бежевый -> Бежевый (Taupe))
  function pickValue(vals, target) {
    var t = normText(target), i;
    for (i = 0; i < vals.length; i++) {
      if (normText(vals[i].value) === t || normText(vals[i].text) === t) return vals[i];
    }
    for (i = 0; i < vals.length; i++) {
      if (normText(vals[i].text).indexOf(t) === 0 || normText(vals[i].value).indexOf(t) === 0) return vals[i];
    }
    return null;
  }

  function applyValue(opt, pick) {
    var sel = opt.querySelector('select');
    if (sel) {
      for (var i = 0; i < sel.options.length; i++) sel.options[i].selected = (sel.options[i].value === pick.value);
      sel.value = pick.value;
      fire(sel, 'input');
      fire(sel, 'change');
      if (window.jQuery) { try { window.jQuery(sel).trigger('change'); } catch (e) {} }
      return;
    }
    var radios = opt.querySelectorAll('input[type="radio"]');
    for (var j = 0; j < radios.length; j++) {
      if (radios[j].value === pick.value) {
        radios[j].click();
        if (!radios[j].checked) { radios[j].checked = true; fire(radios[j], 'change'); }
        if (window.jQuery) { try { window.jQuery(radios[j]).trigger('change'); } catch (e) {} }
        return;
      }
    }
  }

  // ограничитель: скрипт и Тильда не должны бесконечно переключать значения друг за другом
  var budget = { n: 0, t: 0 };
  function setWithBudget(opt, pick) {
    var now = Date.now();
    if (now - budget.t > 3000) { budget.t = now; budget.n = 0; }
    if (++budget.n > 8) { log('слишком частые переключения, остановлено'); return; }
    log('выставлено:', optionName(opt), '=', pick.text);
    applyValue(opt, pick);
  }

  // цвет текущей страницы: из строки цветов (скрипт цвета) или из window.__pageColor
  function pageColor() {
    var cur = document.querySelector('.js-color-links .js-color-current');
    if (cur) return cur.textContent.trim();
    return window.__pageColor || '';
  }

  // вид размеров одинаков на всех карточках. Простые карточки (один вариант) 04-colors.js не ведёт:
  // там сами отмечаем, чего нет в наличии, и если Тильда при нуле не выделила размер, выделяем тот, что стоит в списке
  function markSizes(opt) {
    addClass(opt, 'bs-size');
    if (opt.classList.contains('cs-managed')) return;
    var items = opt.querySelectorAll('.t-product__option-item_buttons');
    items.forEach(function (l) {
      (l.classList.contains('t-product__option-item_disabled') ? addClass : removeClass)(l, 'js-cs-size-out');
    });
    if (opt.querySelector('.t-product__option-item_active')) return;
    var cur = currentValue(opt);
    items.forEach(function (l) {
      var inp = l.querySelector('input');
      if (items.length === 1 || (inp && cur && inp.value === cur)) addClass(l, 't-product__option-item_active');
    });
  }

  // видна только «Размер»; скрытые характеристики выставляются так, чтобы в корзину попала верная комбинация
  function processOptions() {
    var color = pageColor();

    document.querySelectorAll(OPTION_SEL).forEach(function (opt) {
      if (opt.closest(SKIP_SEL)) return;
      var name = optionName(opt);
      if (!name) return; // название не нашли: оставляем как есть

      var keep = KEEP.indexOf(name) > -1;
      if (keep) { removeClass(opt, 'js-option-hidden'); markSizes(opt); return; } // размеры не трогаем: кликабельны все
      addClass(opt, 'js-option-hidden');

      var vals = readValues(opt);
      if (!vals.length) return;
      var cur = currentValue(opt);
      var pick = null;

      if (COLOR_NAMES.indexOf(name) > -1) {
        if (color) pick = pickValue(vals, color);
      } else {
        var sel = vals.filter(function (v) { return v.value === cur; })[0];
        if (sel && sel.disabled) pick = vals.filter(function (v) { return !v.disabled; })[0] || null;
      }
      if (pick && pick.value !== cur) setWithBudget(opt, pick);
    });
  }

  // ===== НАЛИЧИЕ РАЗМЕРОВ (по каждому размеру отдельно) =====
  function sizeInfo(box) {
    var info = { total: 0, out: 0, selectedOut: false, size: '' };
    box.querySelectorAll(OPTION_SEL).forEach(function (opt) {
      if (opt.closest(SKIP_SEL) || KEEP.indexOf(optionName(opt)) === -1) return;
      var cur = currentValue(opt);
      if (cur) info.size = cur;
      readValues(opt).forEach(function (v) {
        info.total++;
        if (v.disabled) info.out++;
        if (v.value === cur && v.disabled) info.selectedOut = true;
      });
    });
    return info;
  }

  // есть ли у товара выбор характеристик (тогда остаток data-product-inv ненадёжен: это остаток одной вариации)
  function hasEditionOptions(box) {
    var found = false;
    box.querySelectorAll(OPTION_SEL).forEach(function (opt) {
      if (!opt.closest(SKIP_SEL)) found = true;
    });
    return found;
  }

  // ===== ПОПАП =====
  function getPopupEl() { return document.querySelector('[data-tooltip-hook="' + POPUP_HASH + '"]'); }

  function isPopupVisible() {
    var el = getPopupEl();
    if (!el) return false;
    var cs = window.getComputedStyle(el);
    return el.classList.contains('t-popup_show') ||
      (cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0);
  }

  function forceOpenPopup() {
    var el = getPopupEl();
    if (el) {
      var rec = el.closest('.r');
      var recid = rec ? rec.id.replace('rec', '') : '';
      if (recid && typeof window.t390_showPopup === 'function') {
        try { window.t390_showPopup(recid); return; } catch (e) {}
      }
    }
    var a = document.createElement('a');
    a.href = POPUP_HASH;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { a.remove(); }, 100);
  }

  function fillField(value) {
    if (!value) return;
    var tries = 0;
    var timer = setInterval(function () {
      var input = document.querySelector(FIELD_SEL);
      if (input) { input.value = value; clearInterval(timer); }
      else if (++tries > 15) clearInterval(timer);
    }, 200);
  }

  function nameFromHref(href) {
    if (!href || href.indexOf('#order:') !== 0) return '';
    try {
      var raw = decodeURIComponent(href.replace(/^#order:/, ''));
      var i = raw.lastIndexOf('=');
      return (i > -1 ? raw.slice(0, i) : raw).trim();
    } catch (e) { return ''; }
  }

  function productInfo(box, btn) {
    var name = nameFromHref(btn.getAttribute('href') || '');
    if (!name) {
      var t = box.querySelector('.js-product-name, .js-store-prod-name, .t-store__prod-page__title, .js-store-prod-title');
      name = t ? t.textContent.replace(/\s+/g, ' ').trim().slice(0, 200) : 'Товар';
    }
    var size = sizeInfo(box).size;
    return size ? name + ', размер: ' + size : name;
  }

  function openForm(btn) {
    var box = btn.closest(CONTAINER_SEL) || document;
    var info = productInfo(box, btn);
    if (window.location.hash === POPUP_HASH) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    window.location.hash = POPUP_HASH;
    fillField(info);
    setTimeout(function () { if (!isPopupVisible()) forceOpenPopup(); }, 400);
  }

  // ===== КНОПКА =====
  function findBuyBtn(box) {
    var list = box.querySelectorAll(
      '.t-store__prod-page__btn, .js-store-prod-page-buy-btn, ' +
      '[class*="btn-wrapper"] .t-btn, [class*="btns-wrapper"] .t-btn'
    );
    for (var i = 0; i < list.length; i++) {
      if (!list[i].closest(SKIP_SEL) && !list[i].closest('.js-color-links') && !list[i].closest('.js-cs-line')) return list[i];
    }
    return null;
  }

  function processButton(box) {
    if (box.closest(SKIP_SEL)) return;
    var btn = findBuyBtn(box);
    if (!btn) return;

    var textEl = btn.querySelector('.t-btnflex__text') || btn;
    var text = norm(textEl.textContent);

    // текст кнопки: если Тильда его переписала, пересчитываем признак, иначе берём запомненный
    var ours = [norm(BTN_TEXT), norm(SUBSCRIBE_TEXT), norm(PREORDER_TEXT)].indexOf(text) > -1;
    if (!ours) btn.setAttribute('data-cl-text-sold', SOLD_TEXT_RE.test(text) ? '1' : '0');
    var textSold = btn.getAttribute('data-cl-text-sold') === '1';

    var ownCls = (btn.className || '').replace(/js-cl-\w+/g, '');
    var clsSold = /disabled/i.test(ownCls);
    var boxSold = box.classList.contains('js-store-prod-sold-out');

    var info = sizeInfo(box);

    // data-product-inv у товаров с выбором размера хранит остаток одной вариации, а не всего товара:
    // учитываем его у товаров без характеристик и у товаров, где нет выбора размера (только скрытые характеристики)
    var invSold = (!hasEditionOptions(box) || info.total === 0) && parseInt(box.getAttribute('data-product-inv'), 10) === 0;

    var soldOut = info.selectedOut || boxSold || clsSold || textSold || invSold;

    var sewn = soldOut && canSew(box);
    sewnNote(box, sewn);
    if (sewn) {
      addClass(btn, 'js-cl-sewn');
      removeClass(btn, 'js-cl-subscribe');
      removeClass(btn, 'js-cl-preorder');
      removeClass(btn, 't-btn_disabled');
      paint(btn, null);
      btn.style.setProperty('opacity', '1', 'important');
      btn.style.setProperty('pointer-events', 'auto', 'important');
      setText(textEl, BTN_TEXT);
      return;
    }
    if (btn.classList.contains('js-cl-sewn')) { removeClass(btn, 'js-cl-sewn'); paint(btn, null); }

    if (soldOut) {
      // «предзаказ» только если недоступны все размеры (или у товара нет размеров вообще)
      var allOut = info.total > 0 ? info.out === info.total : true;
      var preorder = PREORDER_WHEN_ALL_SOLD_OUT && allOut;
      var mode = preorder ? 'preorder' : 'subscribe';
      addClass(btn, preorder ? 'js-cl-preorder' : 'js-cl-subscribe');
      removeClass(btn, preorder ? 'js-cl-subscribe' : 'js-cl-preorder');
      removeClass(btn, 't-btn_disabled');
      paint(btn, mode);
      setText(textEl, preorder ? PREORDER_TEXT : SUBSCRIBE_TEXT);
    } else if (btn.classList.contains('js-cl-subscribe') || btn.classList.contains('js-cl-preorder')) {
      removeClass(btn, 'js-cl-subscribe');
      removeClass(btn, 'js-cl-preorder');
      btn.setAttribute('data-cl-text-sold', '0');
      paint(btn, null);
      setText(textEl, BTN_TEXT);
    } else if (OLD_TEXTS.indexOf(text) > -1) {
      setText(textEl, BTN_TEXT);
    }
  }

  // ===== ВЕЩИ ПОД ЗАКАЗ: ОБЫЧНАЯ КНОПКА И КОРЗИНА =====
  function clean(s) { return (s || '').replace(/[\s\u00a0]+/g, ' ').trim(); }
  function textOf(box, sel) { var e = box.querySelector(sel); return e ? clean(e.textContent) : ''; }
  function rowOf(box, label) {
    var e = box.querySelector('.js-product-name');
    var m = e && (e.innerText || '').replace(/\u00a0/g, ' ').match(new RegExp(label + ':\\s*([^\\n]+(?:\\n(?!\\s*\\n)[^\\n:]+)?)', 'i'));
    return m ? clean(m[1]) : '';
  }
  function sewnPrice(box) {
    var e = box.querySelector('.js-product-price');
    return e ? parseFloat(e.textContent.replace(/[^\d.,]/g, '').replace(',', '.')) || 0 : 0;
  }
  function canSew(box) {
    if (!ORDER_SEWN || !/^\/item_/i.test(location.pathname) || NOT_SEWN_PATH.test(location.pathname)) return false;
    if (!(sewnPrice(box) > 0) || typeof window.tcart__addProduct !== 'function') return false;
    var btn = findBuyBtn(box);
    var d = (window.__tildaProductsData || {})[box.getAttribute('data-product-gen-uid')] || {};
    var name = [textOf(box, '.js-product-name'), nameFromHref(btn ? btn.getAttribute('href') : ''), d.title || '', document.title].join(' ');
    return !NOT_SEWN_NAME.test(name) && !NOT_SEWN_SKU.test(textOf(box, '.js-product-sku') || d.sku || '');
  }
  function sewnNote(box, on) {
    var note = box.querySelector('.bs-sewn-note');
    if (box.classList.contains('bs-sewn') !== on) box.classList.toggle('bs-sewn', on);
    if (!on) { if (note) note.remove(); return; }
    if (note || !SEWN_NOTE) return;
    var btn = findBuyBtn(box);
    var wrap = btn && (btn.closest('[class*="btns-wrapper"], [class*="btn-wrapper"]') || btn.parentNode);
    if (!wrap) return;
    note = document.createElement('div');
    note.className = 'bs-sewn-note';
    note.textContent = SEWN_NOTE;
    wrap.appendChild(note);
  }
  function addSewn(btn) {
    var box = btn.closest(CONTAINER_SEL);
    if (!box) return;
    var name = nameFromHref(btn.getAttribute('href') || '') || rowOf(box, 'Наименование') || clean(document.title);
    var cur = document.querySelector('.js-color-links .js-color-current');
    var color = cur ? clean(cur.textContent) : rowOf(box, 'Цвет');
    var size = sizeInfo(box).size;
    var opts = [];
    if (size) opts.push({ option: 'Размер', variant: size, price: 0 });
    if (color) opts.push({ option: 'Цвет', variant: color, price: 0 });
    opts.push({ option: 'Изготовление', variant: SEWN_TERM, price: 0 });
    var img = box.querySelector('[data-original]') || document.querySelector('meta[property="og:image"]');
    var rec = box.closest('.r');
    // без uid: остатка у вещи нет, а с uid Тильда не дала бы положить ее в корзину
    window.tcart__addProduct({
      name: name, price: sewnPrice(box), quantity: 1, options: opts,
      sku: textOf(box, '.js-product-sku'),
      img: img ? (img.getAttribute('data-original') || img.getAttribute('content') || '') : '',
      url: location.origin + location.pathname,
      recid: rec ? rec.id.replace('rec', '') : ''
    });
  }

  // ===== ОСНОВНОЙ ЦИКЛ =====
  function run() {
    try {
      processOptions();
      document.querySelectorAll(CONTAINER_SEL).forEach(processButton);
    } catch (e) { log('error', e); }
  }

  var timer = null;
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(run, 80);
  }

  // клик по кнопке «Подписаться» / «Предзаказ» открывает форму (capture: раньше обработчиков Тильды)
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var b = t.closest('.js-cl-subscribe, .js-cl-preorder, .js-cl-sewn');
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    if (b.classList.contains('js-cl-sewn')) {
      if (b.getAttribute('data-bs-wait')) return;   // двойной клик не кладет вещь дважды
      b.setAttribute('data-bs-wait', '1');
      setTimeout(function () { b.removeAttribute('data-bs-wait'); }, 1000);
      addSewn(b);
      return;
    }
    openForm(b);
  }, true);

  // после выбора размера пересчитываем кнопку и скрытые характеристики
  function afterOptionAction(e) {
    if (!e.target.closest || !e.target.closest(OPTION_SEL)) return;
    setTimeout(run, 30);
    setTimeout(run, 250);
    setTimeout(run, 600);
  }
  document.addEventListener('change', afterOptionAction, false);
  document.addEventListener('click', afterOptionAction, false);

  function init() {
    run();

    // Тильда рисует характеристики и кнопки после загрузки данных товара
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });

    setTimeout(run, 1000);
    setTimeout(run, 3000);

    if (DEBUG) {
      setTimeout(function () {
        document.querySelectorAll(CONTAINER_SEL).forEach(function (box) {
          var i = sizeInfo(box);
          log('data-product-inv:', box.getAttribute('data-product-inv'),
              '| класс sold-out:', box.classList.contains('js-store-prod-sold-out'),
              '| размеров:', i.total, ', недоступных:', i.out, ', выбран:', i.size, i.selectedOut ? '(недоступен)' : '(доступен)');
          var b = findBuyBtn(box);
          if (b) log('кнопка:', b.className, '| текст:', b.textContent.trim(), '| style:', b.getAttribute('style'));
        });
        document.querySelectorAll(OPTION_SEL).forEach(function (opt) {
          if (opt.closest(SKIP_SEL)) return;
          log('характеристика «' + optionName(opt) + '»: выбрано «' + currentValue(opt) + '»',
            readValues(opt).map(function (v) { return v.text + (v.disabled ? ' (нет)' : ''); }));
        });
      }, 2000);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
