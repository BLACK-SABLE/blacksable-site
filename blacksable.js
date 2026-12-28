/*! Black Sable — скрипты сайта. Собрано из файлов в папке src/. Не редактируйте этот файл вручную. */

if (window.__bsSiteLoaded) { throw new Error("blacksable.js уже загружен"); }
window.__bsSiteLoaded = true;

try {
/* ===== Цена в заголовке карточки ===== */
(function () {
  var s = document.createElement('style');
  s.setAttribute('data-bs', '01-price');
  s.textContent = ".custom-live-title-price {\n    font-size: 14px !important;\n}\n@media screen and (max-width: 768px) {\n    .custom-live-title-price {\n        font-size: 11px !important;\n    }\n}\n[class*=\"prod-page__price\"], [class*=\"price-wrapper\"], .js-store-prod-price-box {\n    display: none !important;\n    opacity: 0 !important;\n    height: 0 !important;\n    margin: 0 !important;\n    padding: 0 !important;\n}";
  (document.head || document.documentElement).appendChild(s);
})();
(function() {
    function formatDigits(num) {
        let clean = String(num).replace(/[^0-9]/g, '');
        if (!clean) return '';
        return Number(clean).toLocaleString('ru-RU') + ' p.';
    }

    function injectAndPurgePriceAutomated() {
        const products = document.querySelectorAll('.js-store-product, .js-product, .t-store__prod-page');
        
        products.forEach(function(product) {
            const tildaPriceEl = product.querySelector('.js-store-prod-price, .js-product-price, .t-store__prod-page__price-value');
            const titleBlock = product.querySelector('.t-store__prod-page__title, .js-store-prod-title, [field="title"], h1');

            if (tildaPriceEl && titleBlock) {
                let rawPrice = tildaPriceEl.innerText.replace(/[^0-9]/g, '');
                
                if (rawPrice) {
                    // 1. ПОИСК СТРОКИ «ЦВЕТ» (ИЛИ «АРТИКУЛ») И ВНЕДРЕНИЕ ЖИВОЙ ЦЕНЫ С ОТСТУПОМ
                    // Проверяем: если мы уже внедрили нашу кастомную цену, этот блок ИГНОРИРУЕМ намертво.
                    // Больше никакого циклического переписывания innerHTML! Корзина спасена.
                    if (!titleBlock.querySelector('.custom-live-title-price') && !titleBlock.classList.contains('price-injected-done')) {
                        
                        // строку цветов, которую рисует блок цветов из футера, не учитываем: он вставит её заново сам
                        let currentHTML = titleBlock.innerHTML.replace(/<div class="js-cs-line"[\s\S]*?<\/div>/g, '');
                        
                        // ЗАЧИСТКА СТАРОГО РУЧНОГО ТЕКСТА (выполняется строго 1 раз перед вставкой новой цены)
                        let oldPriceRegex = /(<br>)?\s*Цена:\s*[0-9\s ]+р(ублей|уб\.|\.)?/gi;
                        if (oldPriceRegex.test(currentHTML)) {
                            currentHTML = currentHTML.replace(oldPriceRegex, '');
                        }

                        // место для цены: после строки «Цвет:», а если её нет — после «Артикул:» или «Наименование:»
                        let lowerHTML = currentHTML.toLowerCase();
                        let colorIndex = -1;
                        ['цвет:', 'артикул:', 'наименование:'].some(function(key) {
                            colorIndex = lowerHTML.indexOf(key);
                            return colorIndex !== -1;
                        });
                        
                        if (colorIndex !== -1) {
                            let restOfHTML = currentHTML.substring(colorIndex);
                            let brIndex = restOfHTML.indexOf('<br>');
                            let insertPosition = colorIndex + (brIndex !== -1 ? brIndex : restOfHTML.length);
                            
                            let formatted = formatDigits(rawPrice);
                            
                            // Создаем двойной перенос <br><br> для идеального отступа сверху
                            let priceHTML = '<br><br>Цена: <span class="custom-live-title-price" style="font-family:\'Avenir\', \'Avenir Next\', -apple-system, sans-serif !important; color:#1a1a1a !important; font-weight:normal !important;">' + formatted + '</span>';
                            
                            // Ровно один раз обновляем innerHTML заголовка
                            titleBlock.innerHTML = currentHTML.substring(0, insertPosition) + priceHTML + currentHTML.substring(insertPosition);
                            
                            // Вешаем техническую метку, чтобы скрипт больше никогда не перезаписывал этот тег
                            titleBlock.classList.add('price-injected-done');
                        }
                    }

                    // 2. ДИНАМИЧЕСКОЕ ОБНОВЛЕНИЕ ЦЕНЫ В КНОПКЕ ДЛЯ КОРЗИНЫ
                    const buyBtnLink = product.querySelector('a[href^="#order:"]');
                    if (buyBtnLink) {
                        let currentHref = buyBtnLink.getAttribute('href');
                        if (currentHref.includes('=')) {
                            let baseOrderUrl = currentHref.split('=');
                            buyBtnLink.setAttribute('href', baseOrderUrl[0] + '=' + rawPrice);
                        } else {
                            buyBtnLink.setAttribute('href', currentHref + '=' + rawPrice);
                        }
                    }
                }
            }

            // ЖЕСТКАЯ ЗАЧИСТКА НИЗА: Скрываем дублирующие стандартные ценники Tilda
            const allPossiblePrices = product.querySelectorAll('.t-store__prod-page__price-wrapper, .js-store-prod-price-box, .t-store__prod-page__price, .t-store__prod-page__price-wrapper--current');
            allPossiblePrices.forEach(function(el) {
                el.style.setProperty('display', 'none', 'important');
                el.style.setProperty('opacity', '0', 'important');
                el.style.setProperty('height', '0', 'important');
                el.style.setProperty('margin', '0', 'important');
                el.style.setProperty('padding', '0', 'important');
            });
        });
    }

    // Спокойный интервал для контроля кнопок и скрытия нижних ценников
    setInterval(function() {
        try {
            injectAndPurgePriceAutomated();
        } catch(e) {}
    }, 80);

    // Логика изменения цифр в тексте и в ссылке кнопки при клике на размеры (42, 44, 46)
    document.addEventListener('click', function(e) {
        if (e.target.closest('.js-store-prod-option-val, .t-product__option-item, .t-store__prod-page__option-val')) {
            setTimeout(function() {
                const livePrices = document.querySelectorAll('.custom-live-title-price');
                const tildaPriceEl = document.querySelector('.js-store-prod-price, .js-product-price, .t-store__prod-page__price-value');
                const buyBtnLink = document.querySelector('a[href^="#order:"]');
                
                if (tildaPriceEl) {
                    let newRaw = tildaPriceEl.innerText.replace(/[^0-9]/g, '');
                    if (newRaw) {
                        // Меняем только текстовое значение внутри span, не трогая структуру заголовка
                        if (livePrices.length > 0) {
                            livePrices.forEach(function(span) {
                                span.innerHTML = formatDigits(newRaw);
                            });
                        }
                        // Меняем цену в кнопке
                        if (buyBtnLink) {
                            let currentHref = buyBtnLink.getAttribute('href');
                            let baseOrderUrl = currentHref.includes('=') ? currentHref.split('=') : [currentHref];
                            buyBtnLink.setAttribute('href', baseOrderUrl[0] + '=' + newRaw);
                        }
                    }
                }
            }, 120);
        }
    });
})();
} catch (e) { if (window.console) console.warn('[blacksable] 01-price:', e); }

try {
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
} catch (e) { if (window.console) console.warn('[blacksable] 02-card-logic:', e); }

try {
/* ===== Мелкие правки витрины: переименование кнопок, кликабельные размеры, скрытие «нет в наличии» в каталоге ===== */
(function () {
  var s = document.createElement('style');
  s.setAttribute('data-bs', '03-store-helpers');
  s.textContent = "/* карточки с нулевым остатком: не показываем надпись «нет в наличии» */\n[data-product-inv=\"0\"] .t-store__card__text,\n[data-product-inv=\"0\"] .t-store__card__mark,\n[data-product-inv=\"0\"] [class*=\"sold\"]:not(.cs-sold-out):not(.js-cs-size-out):not(.js-store-product):not(.js-product) {\n  display: none !important;\n  opacity: 0 !important;\n  visibility: hidden !important;\n}\n\n/* на телефоне кнопки размеров тем же кеглем, что и остальной текст карточки (11px) */\n@media screen and (max-width: 640px) {\n  .js-store-product_single .t-product__option-item .t-product__option-title { font-size: 11px !important; }\n}\n\n/* размеры без наличия остаются кликабельными (по клику предлагается предзаказ) */\n.t-product__option-item_disabled,\n.js-store-prod-option-val_disabled,\n.t-product__option-item_disabled * {\n  pointer-events: auto !important;\n  cursor: pointer !important;\n}";
  (document.head || document.documentElement).appendChild(s);
})();
(function () {
  if (window.__storeHelpersInit) return;
  window.__storeHelpersInit = true;

  // кнопки «Добавить в корзину» / «Отправить заказ» / «Отправить» во всём магазине называем «Добавить в заказ»
  // (корзину и оформление заказа не трогаем)
  var NEW_TEXT = 'Добавить в заказ';
  var OLD_TEXTS = ['добавить в корзину', 'в корзину', 'отправить заказ', 'отправить'];
  var SKIP_SEL = '.t706, .t-cart-win, .t-products-nav, .t-minicart';

  // текст кнопки: внутри .t-btnflex__text, а у старых кнопок — прямо в ссылке
  function textHolder(btn) {
    var span = btn.querySelector('.t-btnflex__text, .t-btn__text, .js-store-prod-popup-buy-btn-txt');
    if (span) return span;
    for (var n = btn.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3 && n.nodeValue.trim()) return n;
    }
    return null;
  }

  function rename() {
    document.querySelectorAll('.t-btnflex__text, .t-btn, .t-btnflex, .t-store__prod-popup__btn, .js-store-prod-page-buy-btn, a[href^="#order"]').forEach(function (el) {
      if (el.closest(SKIP_SEL)) return;
      var h = el.classList && el.classList.contains('t-btnflex__text') ? el : textHolder(el);
      if (!h) return;
      var txt = (h.nodeType === 3 ? h.nodeValue : h.textContent).replace(/ /g, ' ').trim().toLowerCase();
      if (OLD_TEXTS.indexOf(txt) === -1) return;
      if (h.nodeType === 3) h.nodeValue = NEW_TEXT; else h.textContent = NEW_TEXT;
    });
  }

  var timer = null;
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(rename, 60);
  }

  function init() {
    rename();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* ===== Исправление старых ссылок: технический домен Тильды, сломанные адреса /http/, удалённый каталог ===== */
(function () {
  if (window.__bsLinkFixInit) return;
  window.__bsLinkFixInit = true;

  var OLD_HOST = /(^|\.)tilda\.ws$|^(www\.)?blacksable\.ru$/i;   // ссылки, которые ведут на сайт (в т. ч. через технический домен)

  // старый адрес -> новый (без домена)
  var PATHS = {
    '/page66667483.html': '/o_brende',
    '/page70679605.html': '/kak_sdelat_zakaz'
  };
  // ссылка по подписи (подвал): куда она должна вести на самом деле
  var BY_TEXT = {
    'аксессуары': '/catalog_woman_accessories',
    'одежда': '/catalog_woman_collection'
  };
  // «Вся коллекция» ведёт на удалённый каталог — ведём в каталог того же раздела, что и товар
  function collectionFor(path) {
    var p = location.pathname.toLowerCase();
    if (/^\/item_acc_m_/.test(p)) return '/catalog_man_accessories';
    if (/^\/item_acc_/.test(p)) return '/catalog_woman_accessories';
    if (/^\/item_m_/.test(p)) return '/catalog_man_collection';
    return '/catalog_woman_collection';
  }
  var OLD_CATALOGS = { '/catalog_women': 1, '/catalog_men': 1, '/catalog_accessories_women': 1, '/catalog_accessories_men': 1 };

  function fix(a) {
    var raw = a.getAttribute('href');
    if (!raw || raw.charAt(0) === '#' || /^(mailto|tel|javascript):/i.test(raw)) return;
    var u;
    try { u = new URL(raw, location.href); } catch (e) { return; }
    if (!OLD_HOST.test(u.hostname)) return;
    var path = u.pathname;
    var fixedPath = path.replace(/^\/http\/blacksableru\/?/i, '/');               // адрес, вставленный целиком в поле адреса страницы
    if (fixedPath !== path && !/^\/item_/i.test(fixedPath)) fixedPath = '/item_' + fixedPath.replace(/^\/(item_)?/i, '');
    var low = fixedPath.toLowerCase().replace(/\/+$/, '');
    var text = a.textContent.replace(/\s+/g, ' ').trim().toLowerCase();
    if (PATHS[low]) fixedPath = (BY_TEXT[text] && low === '/page66667483.html') ? BY_TEXT[text] : PATHS[low];
    else if (OLD_CATALOGS[low]) fixedPath = collectionFor(low);
    var want = fixedPath + u.search + u.hash;
    var sameSite = u.hostname.toLowerCase() === location.hostname.toLowerCase();
    if (sameSite && want === u.pathname + u.search + u.hash) return;               // ссылка и так правильная
    a.setAttribute('href', want);
    if (a.getAttribute('target') === '_blank' && /tilda\.ws$/i.test(u.hostname)) a.removeAttribute('target');
  }
  function run() { document.querySelectorAll('a[href]').forEach(fix); }

  var timer = null;
  function init() {
    run();
    new MutationObserver(function () { clearTimeout(timer); timer = setTimeout(run, 150); })
      .observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
} catch (e) { if (window.console) console.warn('[blacksable] 03-store-helpers:', e); }

try {
/* ===== Цвета товаров: строка цветов, наличие по цвету и размеру, верная модификация в корзине ===== */
(function () {
  // если в самой карточке ещё стоит свой скрипт цвета (старый способ), он главнее: футер ничего не делает.
  // Удаляйте коды из карточек постепенно — после удаления карточку подхватит этот блок
  if (window.__cardColorEngineInit || window.__colorPagesInit) return;

  // =====================================================================
  //  ТОВАРЫ С ЦВЕТАМИ. Новый товар = новая группа в этом списке.
  //  name: как цвет называется в Тильде (характеристика «Цвет»), ё и е не различаются
  //  url:  адрес страницы этого цвета, без домена, начинается с /
  //  hidden: true — не показывать цвет в строке (например, страницы пока нет)
  // =====================================================================
  var GROUPS = [
    { product: 'Шапка-ушанка из кашемира BS-FHK-EB', colors: [
      { name: 'Темно-серый', url: '/item_acc_w_shapka_ushanka_iz_cashemira_dark_grey_bs_fhk_eb' },
      { name: 'Бежевый',     url: '/item_acc_w_shapka_ushanka_iz_cashemira_biege_bs_fhk_eb' },
      { name: 'Купрум',      url: '/item_acc_w_shapka_ushanka_iz_cashemira_cuprum_bs_fhk_eb' },
      { name: 'Бордо',       url: '/item_acc_w_shapka_ushanka_iz_cashemira_bordo_bs_fhk_eb' },
      { name: 'Мокко',       url: '/item_acc_w_shapka_ushanka_iz_cashemira_mocco_bs_fhk_eb' },
      { name: 'Трюфель',     url: '/item_acc_w_shapka_ushanka_iz_cashemira_truffle_bs_fhk_eb' },
      { name: 'Орех',        url: '/item_acc_w_shapka_ushanka_iz_cashemira_nut_bs_fhk_eb' },
      { name: 'Лиловый', url: '/item_acc_w_shapka_ushanka_iz_cashemira_lilac_bs_fhk_eb' },
      { name: 'Черный', url: '/item_acc_w_shapka_ushanka_iz_cashemira_black_bs_fhk_eb' }
    ]},
    { product: 'Шапка-ушанка Modern BS-MHMP-EB', colors: [
      { name: 'Бежевый', url: '/item_acc_m_beige_shapka_ushanka_modern_iz_mexa_sobolya_enigma_black_bs_mhmp_eb' },
      { name: 'Серый',   url: '/item_acc_m_grey_shapka_ushanka_modern_iz_mexa_sobolya_enigma_black_bs_mhmp_eb' },
      { name: 'Синий',   url: '/item_acc_m_blue_shapka_ushanka_modern_iz_mexa_sobolya_enigma_black_bs_mhmp_eb' },
      { name: 'Черный',  url: '/item_acc_m_black_shapka_ushanka_modern_iz_mexa_sobolya_enigma_black_bs_mhmp_eb' }
    ]},
    { product: 'Шапка-ушанка Antistorm BS-MHASP-EB', colors: [
      { name: 'Бежевый', url: '/item_acc_m_beige_shapka_ushanka_antistorm_iz_mexa_sobolya_eb_bs_mhasp_eb' },
      { name: 'Серый',   url: '/item_acc_m_grey_shapka_ushanka_antistorm_iz_mexa_sobolya_eb_bs_mhasp_eb' },
      { name: 'Синий',   url: '/item_acc_m_blue_shapka_ushanka_antistorm_iz_mexa_sobolya_eb_bs_mhasp_eb' },
      { name: 'Черный',  url: '/item_acc_m_black_shapka_ushanka_antistorm_iz_mexa_sobolya_eb_bs_mhasp_eb' }
    ]},
    { product: 'Шапка «Английская резинка»', colors: [
      { name: 'Бордо',       url: '/item_acc_w__shapka_angliyskaya_rezinka_bordo' },
      { name: 'Орех',        url: '/item_acc_w__shapka_angliyskaya_rezinka_nut' },
      { name: 'Пудра',       url: '/item_acc_w__shapka_angliyskaya_rezinka_pudra' },
      { name: 'Тёмно-синий', url: '/item_acc_w__shapka_angliyskaya_rezinka_temno_siniy' },
      { name: 'Шоколад',     url: '/item_acc_w__shapka_angliyskaya_rezinka_chocolate' },
      { name: 'Сливочный', url: '/item_acc_w__shapka_angliyskaya_rezinka_slivochniy' },
      { name: 'Тауп', url: '/item_acc_w__shapka_angliyskaya_rezinka_taup' }
    ]},
    { product: 'Шапка Stormy BS-FHSM', colors: [
      { name: 'Оливковый', url: '/item_acc_w_olive_shapka_stormy_s_mexom_sobolya_bs_fhsm' },
      { name: 'Титан',     url: '/item_acc_w_blue_shapka_stormy_s_mexom_sobolya_bs_fhsm' },
      { name: 'Трюфель',   url: '/item_acc_w_brown_shapka_stormy_s_mexom_sobolya_bs_fhsm' }
    ]},
    { product: 'Варежки Stormy BS-ACSSM', colors: [
      { name: 'Оливковый', url: '/item_acc_w_olive_varezhki_stormy_s_mexom_sobolya_bs_acssm' },
      { name: 'Титан',     url: '/item_acc_w_blue_varezhki_stormy_s_mexom_sobolya_bs_acssm' },
      { name: 'Трюфель',   url: '/item_acc_w_brown_varezhki_stormy_s_mexom_sobolya_bs_acssm' }
    ]},
    { product: 'Шапка «Мона» со съёмным помпоном BS-24016', colors: [
      { name: 'Антрацит',        url: '/item_acc_w__shapka_mona_s_pomponom_bs_24016' },
      { name: 'Горький шоколад', url: '/item_acc_w__shapka_mona_s_pomponom_bs_24016_gorky_shokolad' },
      { name: 'Каштан',          url: '/item_acc_w__shapka_mona_s_pomponom_bs_24016_cashtan' },
      { name: 'Персиковый',      url: '/item_acc_w__shapka_mona_s_pomponom_bs_24016_persik' },
      { name: 'Серый',           url: '/item_acc_w__shapka_mona_s_pomponom_bs_24016_seriy' },
      { name: 'Тёмно-синий',     url: '/item_acc_w__shapka_mona_s_pomponom_bs_24016_temno_siniy' },
      { name: 'Черный',          url: '/item_acc_w__shapka_mona_s_pomponom_bs_24016_chorny' },
      { name: 'Шоколад',         url: '/item_acc_w__shapka_mona_s_pomponom_bs_24016_shokolad' },
      { name: 'Сливочный', url: '/item_acc_w__shapka_mona_s_pomponom_bs_24016_slivochniy' },
      { name: 'Тауп', url: '/item_acc_w__shapka_mona_s_pomponom_bs_24016_taup' }
    ]},
    { product: 'Шапка «Коса» со съёмным помпоном BS-24017', colors: [
      { name: 'Молочный шоколад', url: '/item_acc_w__shapka_kosa_s_pomponom_bs_24017_milk_chocolate' },
      { name: 'Перламутровый',    url: '/item_acc_w__shapka_kosa_s_pomponom_bs_24017_perl' }
    ]},
    { product: 'Шапка «Бриошь» со съёмным помпоном BS-47CC11', colors: [
      { name: 'Бежевый', url: '/item_acc_w__shapka_briosh_s_pomponom_bs_47cc11' },
      { name: 'Какао',   url: '/item_acc_w__shapka_briosh_s_pomponom_bs_47cc11_cacao' },
      { name: 'Серый',   url: '/item_acc_w__shapka_briosh_s_pomponom_bs_47cc11_grey' }
    ]},
    { product: 'Шапка с пайетками со съёмным помпоном BS-47CC15', colors: [
      { name: 'Айвори',  url: '/item_acc_w__shapka_payetki_s_pomponom_bs_47cc15' },
      { name: 'Бежевый', url: '/item_acc_w__shapka_payetki_s_pomponom_bs_47cc15_biege' },
      { name: 'Какао',   url: '/item_acc_w__shapka_payetki_s_pomponom_bs_47cc15_cacao' },
      { name: 'Мокко',   url: '/item_acc_w__shapka_payetki_s_pomponom_bs_47cc15_mocco' },
      { name: 'Черный',  url: '/item_acc_w__shapka_payetki_s_pomponom_bs_47cc15_black' }
    ]},
    { product: 'Куртка двусторонняя Rain BS-FWRN-EB', colors: [
      // каждый цвет — отдельный товар в Тильде. «Титан» — серо-голубая куртка (подтвердил владелец 23.12.2026)
      { name: 'Титан',   url: '/item_w_reversible_jacket_rain_s_mexom_sobolya_enigma_black_blue_bs_fwrn-eb' },
      { name: 'Бежевый', url: '/item_w_reversible_jacket_rain_s_mexom_sobolya_enigma_black__grey_bs_fwrn-eb' },
      { name: 'Трюфель', url: '/item_w_reversible_jacket_rain_s_mehom_sobolya_brown_bs_fwrn-eb' }
    ]},
    // ---- модели, у которых каждый цвет — отдельный товар в Тильде ----
    { product: 'Бомбер мужской BS-MWB-EB', colors: [
      { name: 'Коричневый', url: '/item_m_brown_bomber_s_mexom_sobolya_enigma_black_bs_mwb-eb' },
      { name: 'Синий',      url: '/item_m_siniy_bomber_s_mexom_sobolya_enigma_black_bs_mwb-eb' },
      { name: 'Зеленый',    url: '/item_m_zeleniy_bomber_s_mexom_sobolya_enigma_black_bs_mwb-eb' }
    ]},
    { product: 'Бомбер мужской с капюшоном BS-MWHB-EB', colors: [
      { name: 'Бежевый', url: '/item_m_beige_bomber_s_kapyshonom_i_mexom_sobolya_enigma_black_bs_mwhb-eb' },
      { name: 'Серый',   url: '/item_m_seriy_bomber_s_kapyshonom_i_mexom_sobolya_enigma_black_bs_mwhb-eb' },
      { name: 'Синий',   url: '/item_m_siniy_bomber_s_kapyshonom_i_mexom_sobolya_enigma_black_bs_mwhb-eb' }
    ]},
    { product: 'Бомбер женский BS-FWHB-EB', colors: [
      { name: 'Кэмэл', url: '/item_w_bomber_iz_cashemire_i_mexa_sobolya_enigma_black_bs_fwhb_eb' },
      { name: 'Серый', url: '/item_w_bomber_iz_cashemire_i_mexa_sobolya_enigma_black_grey_bs_fwhb_eb' }
    ]},
    { product: 'Парка Nicole BS-FWHP', colors: [
      { name: 'Бежевый',    url: '/item_w_parka_nicole_s_mexom_sobolya_enigma_black_bs_fwhp_eb' },
      { name: 'Коричневый', url: '/item_w_parka_nicole_iz_cashemire_i_mexa_sobolya_enigma_black_bs_fwhpc_eb' },
      { name: 'Серый', url: '/item_w_parka_nicole_s_mexom_sobolya_enigma_black_grey_bs_fwhp_eb' }
    ]},
    { product: 'Куртка двусторонняя BS-FWDSJ', colors: [
      { name: 'Тёмно-синий', url: '/item_w_reversible_jacket_iz_cashemire_i_mexa_sobolya_enigma_black_bs_fwdsj_eb' },
      { name: 'Коричневый',  url: '/item_w_reversible_jacket_iz_cashemire_i_mexa_sobolya_eb_brown_bs_fwdsj_eb' },
      { name: 'Голубой',     url: '/item_w_reversible_jacket_iz_cashemire_i_mexa_sobolya_eb_blue_bs_fwdsj_eb' },
      { name: 'Тауп',        url: '/item_w_reversible_jacket_iz_cashemire_i_mexa_sobolya_desert_rose_bs_fwdsj_dr' }
    ]},
    { product: 'Чалма BS-FHCH', colors: [
      { name: 'Розовый',    url: '/item_acc_w_chalma_iz_mexa_sobolya_bs_fhch' },
      { name: 'Коричневый', url: '/item_acc_w_chalma_iz_mexa_dikogo_sobolya_bs_fhch' }
    ]},
    { product: 'Повязка BS-ACSP', colors: [
      { name: 'Коричневый', url: '/item_acc_w_povayzka_s_mexom_sobolya_bs_acsp' },
      { name: 'Розовый',    url: '/item_acc_w_povayzka_s_mexom_sobolya_bs_acsp_pink' }
    ]},
    { product: 'Горжетка BS-ACSS', colors: [
      { name: 'Коричневый', url: '/item_acc_w_gorzhetka_s_mexom_sobolya_bs_acss' },
      { name: 'Песочный',   url: '/item_acc_w_gorzhetka_s_mexom_dikogo_sobolya_bs_acss' }
    ]},
    { product: 'Шапка с люрексом BS-005CV', colors: [
      { name: 'Бежевый', url: '/item_acc_w__shapka_s_lurexom_bs-005cv2' },
      { name: 'Серый',   url: '/item_acc_w__shapka_s_lurexom_bs-005cv3' },
      { name: 'Черный',  url: '/item_acc_w__shapka_s_lurexom_bs-005cv1' }
    ]},
    { product: 'Домашние тапочки', colors: [
      { name: 'Коричневый', url: '/item_acc_w_domashnie_tapochki_iz_mexa_sobolya_enigma_black_bs_001m_eb' },
      { name: 'Серебряный', url: '/item_acc_w_domashnie_tapochki_iz_mexa_sobolya_silver_shine_bs_24m_eb' },
      { name: 'Розовый',    url: '/item_acc_w_domashnie_tapochki_iz_mexa_sobolya_bs_24m' }
    ]},
    { product: 'Домашние мюли', colors: [
      { name: 'Коричневый', url: '/item_acc_domashnie_muli_iz_mexa_sobolya_enigma_black_bs_001m_eb' },
      { name: 'Бежевый',    url: '/item_acc_m_domashnie_muli_iz_mexa_dikogo_sobolya_bs_001_mw' }
    ]},
    { product: 'Шапка-ушанка Star BS-FHST', colors: [
      { name: 'Букле', url: '/item_acc_w_beige_shapka_ushanka_s_mexom_sobolya_bs_fhst' },
      { name: 'Синий', url: '/item_acc_w_blue_shapka_ushanka_s_mexom_sobolya_bs_fhst' }
    ]},
    { product: 'Шапка-ушанка Star Desert Rose BS-FHST-DR', colors: [
      { name: 'Молочный', url: '/item_acc_w_shapka_ushanka_star_desert_rose_bs_fhst_dr' }
    ]},
    { product: 'Шапка-ушанка из кашемира Desert Rose BS-FHK-DR', colors: [
      { name: 'Золотистый',    url: '/item_acc_w_shapka_ushanka_iz_cashemira_gold_bs-fhk-dr' },
      { name: 'Перламутровый', url: '/item_acc_w_shapka_ushanka_iz_cashemira_perl_bs-fhk-dr' }
    ]},
    { product: 'Шапка-ушанка из кашемира Graphite BS-FHK-G', colors: [
      { name: 'Бежевый', url: '/item_acc_w_shapka_ushanka_iz_cashemira_biege_bs-fhk-g' },
      { name: 'Каштан',  url: '/item_acc_w_shapka_ushanka_iz_cashemira_kashtan_bs-fhk-g' },
      { name: 'Кэмэл',   url: '/item_acc_w_shapka_ushanka_iz_cashemira_camel_bs-fhk-g' }
    ]},
    { product: 'Пальто Monica BS-FWCC-EB', colors: [
      { name: 'Синий',      url: '/item_w_palto_monica_iz_cashmere_i_mexa_sobolya_enigma_black_blue_bs_fwcc-eb' },
      { name: 'Коричневый', url: '/item_w_palto_monica_iz_cashmere_i_mexa_sobolya_enigma_black_brown_bs_fwcc-eb' }
    ]},
    { product: 'Шапка-ушанка вязаная Polar Bloom BS-FHK-PB', colors: [
      { name: 'Тауп', url: '/item_acc_w_shapka_ushanka_iz_cashemira_bs-fhk-pb' },
      { name: 'Мокко', url: '/item_acc_w_shapka_ushanka_iz_cashemira_mocco_bs_fhk_pb' }
    ]},
    { product: 'Шапка-ушанка вязаная Mystery Grey BS-FHK-MG', colors: [
      { name: 'Тауп', url: '/item_acc_w_shapka_ushanka_iz_cashemira_taup_bs_fhk_mg' }
    ]},
    { product: 'Шапка-ушанка вязаная Sand BS-FHK-S', colors: [
      { name: 'Золотистый', url: '/item_acc_w_shapka_ushanka_iz_cashemira_gold_bs_fhk_s' }
    ]},
    { product: 'Варежки вязаные Enigma Black BS-ACSKV-EB', colors: [
      { name: 'Бордо', url: '/item_acc_w_varezhki_vyazanye_bordo_bs_acskv_eb' },
      { name: 'Орех', url: '/item_acc_w_varezhki_vyazanye_nut_bs_acskv_eb' },
      { name: 'Темно-серый', url: '/item_acc_w_varezhki_vyazanye_dark_grey_bs_acskv_eb' },
      { name: 'Лиловый', url: '/item_acc_w_varezhki_vyazanye_lilac_bs_acskv_eb' },
      { name: 'Горький шоколад', url: '/item_acc_w_varezhki_vyazanye_gorky_shokolad_bs_acskv_eb' }
    ]},
    { product: 'Варежки вязаные Graphite BS-ACSKV-G', colors: [
      { name: 'Кэмэл', url: '/item_acc_w_varezhki_vyazanye_camel_bs_acskv_g' },
      { name: 'Карамель', url: '/item_acc_w_varezhki_vyazanye_karamel_bs_acskv_g' }
    ]},
    { product: 'Варежки вязаные Desert Rose BS-ACSKV-DR', colors: [
      { name: 'Золотистый', url: '/item_acc_w_varezhki_vyazanye_gold_bs_acskv_dr' },
      { name: 'Перламутровый', url: '/item_acc_w_varezhki_vyazanye_perl_bs_acskv_dr' }
    ]},
    { product: 'Варежки вязаные Mystery Grey BS-ACSKV-MG', colors: [
      { name: 'Тауп', url: '/item_acc_w_varezhki_vyazanye_taup_bs_acskv_mg' }
    ]},
    { product: 'Варежки вязаные Polar Bloom BS-ACSKV-PB', colors: [
      { name: 'Мокко', url: '/item_acc_w_varezhki_vyazanye_mocco_bs_acskv_pb' }
    ]},
    { product: 'Варежки вязаные Silver Shine BS-ACSKV-SS', colors: [
      { name: 'Черный', url: '/item_acc_w_varezhki_vyazanye_black_bs_acskv_ss' }
    ]}
  ];
  window.__bsColorGroups = GROUPS;   // этим же списком пользуется каталог (карточки каждого цвета)

  // находим группу, в которой есть адрес этой страницы; если её нет — это не товар с цветами
  function cleanPath(p) {
    var path = p;
    try { path = new URL(p, location.origin).pathname; } catch (e) {}
    try { path = decodeURIComponent(path); } catch (e) {}
    return path.toLowerCase().replace(/\/+$/, '');
  }
  var herePath = cleanPath(location.pathname);
  var COLORS = null;
  for (var gi = 0; gi < GROUPS.length && !COLORS; gi++) {
    for (var ci = 0; ci < GROUPS[gi].colors.length; ci++) {
      if (cleanPath(GROUPS[gi].colors[ci].url) === herePath) { COLORS = GROUPS[gi].colors; break; }
    }
  }
  // карточка без цветов: движок всё равно ведёт выбор размера и кнопку (режим «один цвет»),
  // если у товара есть выбор размера и все модификации одного цвета. Иначе он сам отключится
  var AUTO = !COLORS;
  if (AUTO) {
    if (!/^\/item/i.test(herePath)) return;
    COLORS = [];
  }

  window.__cardColorEngineInit = true;
  window.__colorPagesInit = true;
  window.__colorSelectInit = true;
  window.__colorLinksInit = true;
  window.__colorListInit = true;

  var DEBUG = /[?&]colordebug=1/.test(location.search);



  // ===== НАСТРОЙКИ =====
  var LABEL = 'Цвет';
  var DIM_SOLD_OUT_COLORS = true;   // приглушать цвета, у которых нет ни одного размера в наличии
  var COLOR_OUT_OPACITY = '0.45';
  var DIM_SIZES = true;             // приглушать размеры, которых нет в наличии
  var SIZE_OUT_OPACITY = '0.4';
  var CARRY_SIZE = true;            // переносить выбранный размер на страницу другого цвета
  var REMOVE_OLD_COLOR_TEXT = true; // убрать вручную вписанную строку «Цвет: ...» в заголовке
  var ANCHOR_RE = /артикул/i;       // после какой строки вставлять список цветов
  var POPUP_HASH = '#popup:myform';
  var FIELD_SEL = 'input[name="product_preorder"], input[name="Предзаказ"]';

  var FONT_DESKTOP = '14px';
  var FONT_MOBILE = '11px';
  var MOBILE_MAX_WIDTH = '640px';
  var TEXT_COLOR = '#1a1a1a';
  var UNDERLINE_COLOR = '#1a1a1a';
  var UNDERLINE_THICKNESS = '0.5px';
  var UNDERLINE_OFFSET = '3px';
  var MARGIN_TOP = '16px';
  var MARGIN_BOTTOM = '0px';

  var DATA_URLS = [
    'https://store.tildaapi.com/api/getproductsbyuid/',
    'https://store.tildacdn.com/api/getproductsbyuid/'
  ];

  var COLOR_NAMES = ['цвет', 'цвета', 'color'];
  var SIZE_NAMES = ['размер', 'размеры', 'size'];
  var BOX_SEL = '.js-store-product_single, .js-product-single';
  var OPTION_SEL = '.js-product-edition-option';
  var SKIP_SEL = '.t706, .t-cart-win, .t-minicart';
  var BLOCK_RE = /^(P|DIV|LI|UL|OL|H[1-6]|BLOCKQUOTE|HR)$/;

  var SIZE_KEY = 'colorPagesSize:v1';
  var SIZE_TTL = 2 * 60 * 1000;

  // ===== СТИЛИ =====
  var underline =
    'text-decoration-line: underline; text-decoration-style: solid;' +
    'text-decoration-color: ' + UNDERLINE_COLOR + ';' +
    'text-decoration-thickness: ' + UNDERLINE_THICKNESS + ';' +
    'text-underline-offset: ' + UNDERLINE_OFFSET + ';';
  var styleEl = document.createElement('style');
  styleEl.textContent =
    '.js-cs-line { display: block; font-family: "Avenir", "Avenir Next", sans-serif; font-size: ' + FONT_DESKTOP + ';' +
      'font-weight: normal; color: ' + TEXT_COLOR + '; line-height: 1.55; margin: ' + MARGIN_TOP + ' 0 ' + MARGIN_BOTTOM + '; }' +
    '.js-cs-item { color: inherit; font: inherit; letter-spacing: inherit; cursor: pointer; text-decoration-line: none; }' +
    '.js-cs-item:hover, .js-cs-item:focus-visible { ' + underline + ' }' +
    '.js-cs-item.is-active { ' + underline + ' cursor: default; }' +
    '.js-cs-item.is-out { opacity: ' + COLOR_OUT_OPACITY + '; }' +
    (DIM_SIZES ? '.js-cs-size-out { opacity: ' + SIZE_OUT_OPACITY + ' !important; }' : '') +
    // наличие размеров ведёт этот скрипт: «серость» Тильды (из-за скрытых характеристик) снимаем, серыми остаются только размеры без наличия
    '.cs-managed .t-product__option-item_disabled:not(.js-cs-size-out) { opacity: 1 !important; }' +
    '@media screen and (max-width: ' + MOBILE_MAX_WIDTH + ') { .js-cs-line { font-size: ' + FONT_MOBILE + '; } }';
  document.head.appendChild(styleEl);

  // ===== ВСПОМОГАТЕЛЬНОЕ =====
  function log() {
    if (DEBUG && window.console) console.log.apply(console, ['[cp]'].concat([].slice.call(arguments)));
  }
  function norm(s) { return String(s == null ? '' : s).replace(/ё/gi, 'е').replace(/[\s :]+/g, ' ').trim().toLowerCase(); }
  function sameVal(a, b) { return norm(a) === norm(b); }
  function setClass(el, c, on) {
    if (el && el.classList.contains(c) !== !!on) el.classList[on ? 'add' : 'remove'](c);
  }
  function normPath(p) {
    var path = p;
    try { path = new URL(p, location.origin).pathname; } catch (e) {}
    try { path = decodeURIComponent(path); } catch (e) {}
    return path.toLowerCase().replace(/\/+$/, '');
  }
  var curPath = normPath(location.pathname);
  function pageColorName() {
    for (var i = 0; i < COLORS.length; i++) if (normPath(COLORS[i].url) === curPath) return COLORS[i].name;
    return '';
  }
  var PAGE_COLOR = pageColorName();
  window.__bsPageColor = PAGE_COLOR; // им пользуется блок остатков у партнёров

  function boxes() {
    return [].slice.call(document.querySelectorAll(BOX_SEL)).filter(function (b) { return !b.closest(SKIP_SEL); });
  }
  function optName(opt) { return opt.getAttribute('data-edition-option-id') || ''; }
  function optionsOf(box) { return [].slice.call(box.querySelectorAll(OPTION_SEL)); }
  function sizeOpt(box) {
    return optionsOf(box).filter(function (o) { return SIZE_NAMES.indexOf(norm(optName(o))) > -1; })[0] || null;
  }

  // ===== ДАННЫЕ ТОВАРА ТИЛЬДЫ (все модификации с остатками) =====
  var P = null;          // { editions, sizeKey, colorKey, names }
  var loading = false;
  var disabled = false;  // движок решил, что этой карточке он не нужен

  // ID товара: из карточки, а если Тильда её ещё не нарисовала — из настроек блока в коде страницы
  function genUid() {
    var b = boxes()[0];
    var uid = b ? (b.getAttribute('data-product-gen-uid') || '') : '';
    if (uid) return uid;
    var s = document.querySelectorAll('script:not([src])');
    for (var i = 0; i < s.length; i++) {
      var m = s[i].textContent.match(/storeprod\s*:\s*['"](\d+)['"]/);
      if (m) return m[1];
    }
    return '';
  }

  function useProduct(p, src) {
    if (P || disabled || !p) return false;
    var eds = p.editions;
    if (typeof eds === 'string') { try { eds = JSON.parse(eds); } catch (e) { return false; } }
    if (!eds || !eds.length) return false;
    var keys = Object.keys(eds[0]);
    var sizeKey = keys.filter(function (k) { return SIZE_NAMES.indexOf(norm(k)) > -1; })[0];
    var colorKey = keys.filter(function (k) { return COLOR_NAMES.indexOf(norm(k)) > -1; })[0];
    var opts = [];
    try { opts = JSON.parse(p.json_options || '[]').map(function (o) { return o.title; }); } catch (e) {}
    P = { editions: eds, sizeKey: sizeKey, colorKey: colorKey, names: opts.length ? opts : keys.filter(function (k) {
      return ['uid', 'externalid', 'sku', 'price', 'priceold', 'quantity', 'img'].indexOf(k) === -1;
    }) };
    log('данные товара (' + src + '):', eds.length, 'модификаций, характеристики:', P.names.join(', '));
    if (AUTO) {
      var colors = {};
      if (P.colorKey) eds.forEach(function (ed) { colors[norm(ed[P.colorKey])] = 1; });
      if (!P.sizeKey || eds.length < 2 || Object.keys(colors).length > 1) {
        log('карточка без цветов: движок не нужен (нет выбора размера или у товара несколько цветов без списка)');
        P = null; disabled = true;
        try { document.dispatchEvent(new Event('cs:ready')); } catch (e) {}
        return true;
      }
    }
    if (fromLink()) return true;   // ушли на страницу цвета из ссылки
    if (!colorEds().length) log('ВНИМАНИЕ: в данных нет цвета «' + PAGE_COLOR + '»');
    start();
    return true;
  }

  // 15.12.2026: ссылка с ?editionuid=… (фид Яндекс Товаров, корзина, рассылки) открывает ИМЕННО эту модификацию.
  // Раньше страница цвета показывала свой цвет и «Оформить предзаказ», даже если в ссылке был другой цвет в наличии.
  // Цвет из ссылки со своей страницей → переходим на неё с той же ссылкой; без своей страницы → показываем его здесь.
  var IS_BOT = /bot|crawl|spider|slurp|yandex|google|bing|headless|lighthouse|pagespeed|preview/i.test(navigator.userAgent || '') || navigator.webdriver === true;
  function fromLink() {
    var m = location.search.match(/[?&]editionuid=(\d+)/);
    if (!m || !P) return false;
    var ed = P.editions.filter(function (e) { return String(e.uid) === m[1]; })[0];
    if (!ed) return false;
    if (P.sizeKey && ed[P.sizeKey] != null) savedSize = String(ed[P.sizeKey]);
    if (AUTO || !P.colorKey || !ed[P.colorKey] || colorMatch(ed, PAGE_COLOR)) return false;
    var col = ed[P.colorKey];
    var own = COLORS.filter(function (c) { return sameVal(c.name, col) && normPath(c.url) !== curPath; })[0];
    // 17.12.2026: цвет из ссылки показываем здесь сразу (наличие и кнопка верные с первой секунды).
    // Людей затем переводим на страницу их цвета (там свои фото); роботов (Яндекс Товары и др.) не переводим —
    // они проверяют наличие ровно по ссылке из фида и не должны видеть промежуточную страницу
    PAGE_COLOR = col;
    if (own && !IS_BOT) {
      log('цвет из ссылки «' + col + '» — на его страницу:', own.url);
      location.replace(own.url + location.search + location.hash);
      return true;
    }
    log('цвет из ссылки «' + col + '» — показываем здесь' + (own ? ' (робот, без перехода)' : ''));
    return false;
  }

  // данные, которые Тильда уже скачала для карточки (их перехватывает блок «Ускоритель» в HEAD)
  function fromShared(uid) {
    var d = window.__tildaProductsData;
    return d && uid && d[uid] ? useProduct(d[uid], 'Тильда') : false;
  }
  document.addEventListener('cs:productdata', function () { fromShared(genUid()); });

  // страница привязана к товару, которого нет в каталоге (снят со склада): кнопка — «Оформить предзаказ»
  var missingAnswers = 0;
  var missing = false;
  function markMissing() {
    if (P || missingAnswers === 0) return;   // ответа не было вовсе (сеть) — ничего не решаем
    missing = true;
    log('товара этой страницы нет в каталоге: показываем «Оформить предзаказ»');
    boxes().forEach(function (b) { setClass(b, 'js-store-prod-sold-out', true); nudgeFooter(b); });
    try { document.dispatchEvent(new Event('cs:ready')); } catch (e) {}
  }
  function loadData() {
    if (P || loading || disabled) return;
    var uid = genUid();
    if (!uid) return;
    if (fromShared(uid)) return;
    loading = true;
    var i = 0;
    function next() {
      if (P) return;
      if (i >= DATA_URLS.length) { log('данные товара не получены'); loading = false; markMissing(); return; }
      var url = DATA_URLS[i++];
      fetch(url, { method: 'POST', cache: 'no-store', body: JSON.stringify({ productsuid: [uid], c: Date.now() }) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          var p = j && j.products && j.products[0];
          if (!p && j && j.products) { missingAnswers++; }
          if (!P && !useProduct(p, 'запрос')) throw new Error('нет модификаций');
        })
        .catch(function (e) { log('данные не подошли (' + url + '):', e && e.message); next(); });
    }
    next();
  }

  function inStock(ed) {
    if (!ed) return false;
    var q = ed.quantity;
    if (q === '' || q === null || q === undefined) return true; // пустой остаток = без ограничения
    return parseFloat(q) > 0;
  }
  function colorMatch(ed, name) {
    if (!P.colorKey) return true;
    var c = norm(ed[P.colorKey]), n = norm(name);
    return c === n || c.indexOf(n) === 0;
  }
  function colorEds() {
    if (!P) return [];
    if (!P.colorKey || AUTO) return P.editions;
    if (!PAGE_COLOR) return [];
    var f = P.editions.filter(function (ed) { return colorMatch(ed, PAGE_COLOR); });
    if (f.length) return f;
    // у этой страницы свой товар, где цвет назван иначе (например «Песочный» на сайте и «Бежевый» в Тильде):
    // берём все его модификации. Для общего товара на много цветов так не делаем — там цвет обязан совпасть
    var distinct = {};
    P.editions.forEach(function (ed) { distinct[norm(ed[P.colorKey])] = 1; });
    return Object.keys(distinct).length <= 2 ? P.editions : [];
  }
  function edFor(size) {
    if (!P || !P.sizeKey) return colorEds()[0] || null;
    var list = colorEds().filter(function (ed) { return sameVal(ed[P.sizeKey], size); });
    return list.filter(inStock)[0] || list[0] || null;   // если модификаций размера несколько — берём ту, что в наличии
  }
  function sizeIn(size) { return inStock(edFor(size)); }
  function sizesOfColor() {
    if (!P || !P.sizeKey) return [];
    return colorEds().map(function (ed) { return String(ed[P.sizeKey]); });
  }
  // модификация, которую держит Тильда: выбранный размер, а если его нет в наличии — любой доступный размер этого цвета
  function holdEd() {
    var e = edFor(want.size);
    if (inStock(e)) return e;
    return colorEds().filter(inStock)[0] || null;
  }

  // ===== ВЫБОР РАЗМЕРА =====
  var want = { size: null };

  function takeSavedSize() {
    if (!CARRY_SIZE) return '';
    try {
      var o = JSON.parse(sessionStorage.getItem(SIZE_KEY) || 'null');
      sessionStorage.removeItem(SIZE_KEY);
      if (o && o.v && Date.now() - o.t < SIZE_TTL) return o.v;
    } catch (e) {}
    return '';
  }
  var savedSize = takeSavedSize();
  function saveSize() {
    if (!CARRY_SIZE || !want.size) return;
    try { sessionStorage.setItem(SIZE_KEY, JSON.stringify({ v: want.size, t: Date.now() })); } catch (e) {}
  }

  function initWant() {
    var sizes = sizesOfColor();
    if (!sizes.length) return;
    if (savedSize && sizes.some(function (s) { return sameVal(s, savedSize); })) { want.size = savedSize; return; }
    var firstIn = colorEds().filter(inStock)[0];
    want.size = firstIn ? String(firstIn[P.sizeKey]) : sizes[0];
  }

  // ===== РАБОТА С ХАРАКТЕРИСТИКАМИ ТИЛЬДЫ =====
  function selValue(opt) { var s = opt.querySelector('select'); return s ? s.value : ''; }

  function syncButtons(opt, value) {
    opt.querySelectorAll('.t-product__option-item').forEach(function (l) {
      var inp = l.querySelector('input');
      var on = !!inp && sameVal(inp.value, value);
      if (inp && inp.checked !== on) inp.checked = on;
      setClass(l, 't-product__option-item_active', on);
    });
  }

  // совпадает ли то, что выбрано у Тильды, с модификацией ed (skipSize: размер не сравниваем)
  function boxMatches(box, ed, skipSize) {
    return optionsOf(box).every(function (opt) {
      var n = optName(opt);
      if (skipSize && SIZE_NAMES.indexOf(norm(n)) > -1) return true;
      return !(n in ed) || sameVal(selValue(opt), ed[n]);
    });
  }

  // выставляем все характеристики разом и один раз сообщаем Тильде:
  // она находит ровно эту модификацию и не перескакивает на другую
  var internal = 0;
  function applyEdition(box, ed) {
    internal++;
    try {
      var trigger = null;
      optionsOf(box).forEach(function (opt) {
        var n = optName(opt);
        if (!(n in ed)) return;
        var s = opt.querySelector('select');
        if (s) {
          if (ed[n] === '' || ed[n] == null) {
            s.selectedIndex = -1; // у модификации эта характеристика пустая (например, без года выпуска)
          } else {
            for (var i = 0; i < s.options.length; i++) {
              if (sameVal(s.options[i].value, ed[n])) { s.options[i].disabled = false; s.value = s.options[i].value; }
            }
          }
        }
        syncButtons(opt, ed[n]);
        if (!trigger || SIZE_NAMES.indexOf(norm(n)) > -1) trigger = opt;
      });
      if (trigger) trigger.dispatchEvent(new Event('change'));
    } finally { internal--; }
    log('модификация выставлена:', P.names.map(function (n) { return ed[n]; }).join(' / '), '| остаток:', ed.quantity);
  }

  // показываем выбранный размер (и на кнопках, и в скрытом списке, откуда его читает футер),
  // даже если Тильда держит другую модификацию, потому что выбранной нет в наличии.
  // Событий не шлём: внутреннее состояние Тильды не меняется
  function showSize(box) {
    var so = sizeOpt(box);
    if (!so || !want.size) return;
    syncButtons(so, want.size);
    var s = so.querySelector('select');
    if (s && !sameVal(s.value, want.size)) {
      for (var i = 0; i < s.options.length; i++) if (sameVal(s.options[i].value, want.size)) s.value = s.options[i].value;
    }
  }

  // пометки «нет в наличии» на размерах (по ним футер меняет кнопку на «Оформить предзаказ»)
  function applyFlags(box) {
    var so = sizeOpt(box);
    if (!so) return;
    setClass(so, 'cs-managed', true);
    so.querySelectorAll('.t-product__option-item').forEach(function (l) {
      var inp = l.querySelector('input');
      if (!inp) return;
      var out = !sizeIn(inp.value);
      setClass(inp, 'cs-sold-out', out);
      setClass(l, 'cs-sold-out', out);
      setClass(l, 'js-cs-size-out', out && DIM_SIZES);
    });
    var s = so.querySelector('select');
    if (s) for (var i = 0; i < s.options.length; i++) setClass(s.options[i], 'cs-sold-out', !sizeIn(s.options[i].value));
  }

  // ===== СИНХРОНИЗАЦИЯ =====
  var budget = { n: 0, t: 0 };
  function spend() {
    var now = Date.now();
    if (now - budget.t > 4000) { budget.t = now; budget.n = 0; }
    return ++budget.n <= 10;
  }

  function reconcile(box) {
    if (!P || !box) return;
    if (!want.size) initWant();
    var ed = holdEd();
    // если выбранного размера нет в наличии, в списке размеров стоит он, а цвет и год — от доступной модификации
    var skipSize = !sizeIn(want.size);
    if (ed && !boxMatches(box, ed, skipSize)) {
      if (spend()) applyEdition(box, ed);
      else log('Тильда не принимает модификацию, повторы остановлены');
    }
    showSize(box);
    applyFlags(box);
  }
  function reconcileAll() {
    if (missing) boxes().forEach(function (b) { setClass(b, 'js-store-prod-sold-out', true); });
    window.__pageColor = ''; // скрытый цвет ведёт этот скрипт, футер его не трогает
    boxes().forEach(reconcile);
  }

  // футер пересчитывает кнопку по клику внутри характеристики: даём ему знать
  function nudgeFooter(box) {
    var so = sizeOpt(box);
    var t = so && so.querySelector('.js-product-edition-option-name');
    if (!t) return;
    internal++;
    try { t.dispatchEvent(new MouseEvent('click', { bubbles: true })); } finally { internal--; }
  }

  function chooseSize(box, value) {
    want.size = value;
    budget.n = 0;
    log('выбран размер:', value, sizeIn(value) ? '(в наличии)' : '(нет в наличии)');
    boxes().forEach(function (b) { reconcile(b); });
    nudgeFooter(box);
    [80, 300].forEach(function (ms) { setTimeout(function () { reconcileAll(); nudgeFooter(box); }, ms); });
  }

  // клик по размеру перехватываем, пока его не обработала Тильда
  document.addEventListener('click', function (e) {
    if (!P || !e.isTrusted || internal) return;
    var item = e.target.closest && e.target.closest('.t-product__option-item');
    if (!item) return;
    var opt = item.closest(OPTION_SEL);
    var box = opt && opt.closest(BOX_SEL);
    if (!box || box.closest(SKIP_SEL) || SIZE_NAMES.indexOf(norm(optName(opt))) === -1) return;
    var inp = item.querySelector('input');
    if (!inp) return;
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    chooseSize(box, inp.value);
  }, true);

  // размер выбран через выпадающий список (если где-то он показан списком)
  document.addEventListener('change', function (e) {
    if (!P || !e.isTrusted || internal) return;
    var s = e.target;
    if (!s || s.tagName !== 'SELECT') return;
    var opt = s.closest(OPTION_SEL);
    var box = opt && opt.closest(BOX_SEL);
    if (!box || SIZE_NAMES.indexOf(norm(optName(opt))) === -1) return;
    e.stopPropagation();
    e.stopImmediatePropagation();
    chooseSize(box, s.value);
  }, true);

  // ===== ФОРМА ПРЕДЗАКАЗА =====
  function popupEl() { return document.querySelector('[data-tooltip-hook="' + POPUP_HASH + '"]'); }
  function popupVisible() {
    var el = popupEl();
    if (!el) return false;
    var cs = window.getComputedStyle(el);
    return el.classList.contains('t-popup_show') || (cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0);
  }
  function forceOpen() {
    var el = popupEl();
    if (el) {
      var rec = el.closest('.r');
      var recid = rec ? rec.id.replace('rec', '') : '';
      if (recid && typeof window.t390_showPopup === 'function') { try { window.t390_showPopup(recid); return; } catch (e) {} }
    }
    var a = document.createElement('a');
    a.href = POPUP_HASH; a.style.display = 'none';
    document.body.appendChild(a); a.click();
    setTimeout(function () { a.remove(); }, 100);
  }
  function fillField(value) {
    var tries = 0;
    var t = setInterval(function () {
      var input = document.querySelector(FIELD_SEL);
      if (input) { input.value = value; clearInterval(t); }
      else if (++tries > 15) clearInterval(t);
    }, 200);
  }
  function openForm(box) {
    var t = box.querySelector('.js-product-name, .js-store-prod-name');
    var name = t ? t.textContent.replace(/\s+/g, ' ').trim().slice(0, 200) : 'Товар';
    var info = name + (want.size ? ', размер: ' + want.size : '') + (PAGE_COLOR ? ', цвет: ' + PAGE_COLOR : '');
    if (location.hash === POPUP_HASH) history.replaceState(null, '', location.pathname + location.search);
    location.hash = POPUP_HASH;
    fillField(info);
    setTimeout(function () { if (!popupVisible()) forceOpen(); }, 400);
  }

  // ===== КНОПКА «ДОБАВИТЬ В ЗАКАЗ»: в корзину только верная модификация =====
  function isBuyBtn(btn, box) {
    return btn && box && !btn.closest('.js-cs-line') && !!btn.closest('[class*="btn-wrapper"], [class*="btns-wrapper"], .t-store__prod-page__btn, .js-store-prod-page-buy-btn');
  }
  var retryPass = false;
  document.addEventListener('click', function (e) {
    if (!P || retryPass) return;
    var btn = e.target.closest && e.target.closest('.t-btn, .t-btnflex, .js-store-prod-page-buy-btn');
    var box = btn && btn.closest(BOX_SEL);
    if (!isBuyBtn(btn, box) || box.closest(SKIP_SEL)) return;
    if (/js-cl-(subscribe|preorder)/.test(btn.className)) return; // кнопку предзаказа ведёт футер

    var ed = edFor(want.size);
    if (!inStock(ed)) {
      // такой комбинации нет в наличии: в корзину не кладём, открываем форму
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      openForm(box);
      return;
    }
    if (boxMatches(box, ed)) return; // всё верно, пропускаем клик к Тильде

    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    log('перед добавлением в корзину выбор не совпал, исправляем');
    budget.n = 0;
    applyEdition(box, ed);
    setTimeout(function () {
      if (boxMatches(box, ed)) {
        retryPass = true;
        try { btn.click(); } finally { retryPass = false; }
      } else {
        log('Тильда не приняла модификацию, открываем форму');
        openForm(box);
      }
    }, 200);
  }, true);

  // в форму, открытую кнопкой предзаказа из футера, дописываем цвет
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.js-cl-subscribe, .js-cl-preorder');
    if (!b || !PAGE_COLOR) return;
    [450, 900, 1600].forEach(function (ms) {
      setTimeout(function () {
        var inp = document.querySelector(FIELD_SEL);
        if (!inp || !inp.value) return;
        inp.value = inp.value.replace(/,\s*цвет:.*$/i, '') + ', цвет: ' + PAGE_COLOR;
      }, ms);
    });
  }, true);

  // ===== СТРОКА С ЦВЕТАМИ =====
  // наличие другого цвета: если он есть в товаре этой страницы — смотрим там,
  // иначе (у цвета свой товар) берём остатки товара его страницы
  var OTHER = {};          // url цвета -> true (нет в наличии) / false
  var otherAsked = {};
  var OTHER_KEY = 'csOther:v1:';
  var OTHER_TTL = 5 * 60 * 1000;
  function colorOut(c) {
    if (!P) return false;
    if (P.colorKey) {
      var eds = P.editions.filter(function (ed) { return colorMatch(ed, c.name); });
      if (eds.length) return !eds.some(inStock);
    }
    if (OTHER[c.url] !== undefined) return OTHER[c.url];
    askOther(c);
    return false;
  }
  function askOther(c) {
    if (otherAsked[c.url]) return;
    otherAsked[c.url] = true;
    try {
      var hit = JSON.parse(sessionStorage.getItem(OTHER_KEY + c.url) || 'null');
      if (hit && Date.now() - hit.t < OTHER_TTL) { OTHER[c.url] = !!hit.out; return; }
    } catch (e) {}
    fetch(c.url, { credentials: 'omit' })
      .then(function (r) { return r.ok ? r.text() : ''; })
      .then(function (html) {
        var ids = [], m, re = /storeprod\s*:\s*['"](\d+)['"]/g;
        while ((m = re.exec(html))) if (ids.indexOf(m[1]) === -1) ids.push(m[1]);
        if (!ids.length) return;
        function remember(out) {
          OTHER[c.url] = out;
          try { sessionStorage.setItem(OTHER_KEY + c.url, JSON.stringify({ t: Date.now(), out: out })); } catch (e) {}
          renderAll();
        }
        return fetch(DATA_URLS[0], { method: 'POST', cache: 'no-store', body: JSON.stringify({ productsuid: ids, c: Date.now() }) })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            var p = j && j.products && j.products[0];
            if (!p) { if (j && j.products) remember(true); return; }   // товара цвета нет в каталоге — приглушаем
            var eds = p.editions;
            if (typeof eds === 'string') eds = JSON.parse(eds);
            if (!eds || !eds.length) return;
            var ck = Object.keys(eds[0]).filter(function (k) { return COLOR_NAMES.indexOf(norm(k)) > -1; })[0];
            var mine = ck ? eds.filter(function (ed) { var v = norm(ed[ck]), n = norm(c.name); return v === n || v.indexOf(n) === 0; }) : [];
            if (!mine.length) mine = eds;
            remember(!mine.some(inStock));
          });
      })
      .catch(function () {});
  }
  function isField(el) { return el.nodeType === 1 && (el.hasAttribute('field') || el.classList.contains('js-product-name')); }
  function inLine(node) {
    var el = node.nodeType === 1 ? node : node.parentElement;
    return !!(el && el.closest && el.closest('.js-cs-line'));
  }
  function findAnchorNode(wrap) {
    var w = document.createTreeWalker(wrap, NodeFilter.SHOW_TEXT, null, false);
    var n;
    while ((n = w.nextNode())) {
      if (!ANCHOR_RE.test(n.nodeValue) || inLine(n)) continue;
      var p = n;
      while (p.parentNode && p.parentNode !== wrap && !isField(p.parentNode)) p = p.parentNode;
      return p;
    }
    return null;
  }
  function placeAfterAnchor(wrap, line) {
    var node = findAnchorNode(wrap);
    if (!node) return false;
    var parent = node.parentNode, after = node;
    if (!(node.nodeType === 1 && BLOCK_RE.test(node.tagName))) {
      var last = node, found = null, s = node.nextSibling;
      while (s) {
        if (s === line) return true;   // строка цветов уже стоит сразу после строки «Артикул» — не двигаем
        if (s.nodeType === 1 && s.tagName === 'BR') { found = s; break; }
        if (s.nodeType === 1 && BLOCK_RE.test(s.tagName)) { found = last; break; }
        last = s; s = s.nextSibling;
      }
      after = found || last;
    }
    if (after.nextSibling !== line) parent.insertBefore(line, after.nextSibling);
    return true;
  }
  function removeOldColorText(wrap) {
    var w = document.createTreeWalker(wrap, NodeFilter.SHOW_TEXT, null, false);
    var n, remove = [];
    while ((n = w.nextNode())) {
      if (inLine(n)) continue;
      if (/^\s*цвет\s*:/i.test(n.nodeValue) && n.nodeValue.length < 200) remove.push(n);
    }
    // убираем всю строку: «Цвет:» и всё, что за ним до переноса строки (текст, ссылки на цвета, выделение)
    remove.forEach(function (node) {
      if (!node.parentNode) return;
      var start = node;
      while (start.parentNode && start.parentNode !== wrap && !isField(start.parentNode)) start = start.parentNode;
      if (start.nodeType === 1 && BLOCK_RE.test(start.tagName)) { start.remove(); return; }
      var cur = start;
      while (cur) {
        var next = cur.nextSibling;
        if (cur !== start) {
          if (cur.nodeType === 1 && cur.tagName === 'BR') { cur.remove(); break; }          // конец строки
          if (cur.nodeType === 1 && (BLOCK_RE.test(cur.tagName) || cur.classList.contains('js-cs-line') ||
              cur.classList.contains('custom-live-title-price'))) break;                     // дальше уже другое
          if (cur.nodeType === 3 && /цена\s*:/i.test(cur.nodeValue)) break;                  // строку цены не трогаем
        }
        cur.remove();
        cur = next;
      }
    });
  }
  function renderColors(box) {
    var shown = COLORS.filter(function (c) { return !c.hidden; }).map(function (c) {
      var cur = normPath(c.url) === curPath;
      return { c: c, cur: cur, out: !cur && DIM_SOLD_OUT_COLORS && colorOut(c) };
    });
    var lines = box.querySelectorAll('.js-cs-line');
    var line = lines[0];
    for (var k = 1; k < lines.length; k++) lines[k].remove();
    if (shown.length < 2) { if (line) line.remove(); return; }
    if (!line) { line = document.createElement('div'); line.className = 'js-cs-line'; }

    var sig = shown.map(function (s) { return s.c.name + '|' + s.c.url + '|' + s.cur + '|' + s.out; }).join('~');
    if (line.getAttribute('data-sig') !== sig) {
      line.textContent = '';
      line.setAttribute('role', 'group');
      line.appendChild(document.createTextNode(LABEL + ': '));
      shown.forEach(function (s, i) {
        var el;
        if (s.cur) { el = document.createElement('span'); el.setAttribute('aria-current', 'page'); }
        else { el = document.createElement('a'); el.href = s.c.url; }
        el.className = 'js-cs-item' + (s.cur ? ' is-active' : '') + (s.out ? ' is-out' : '');
        el.textContent = s.c.name;
        line.appendChild(el);
        if (i < shown.length - 1) line.appendChild(document.createTextNode(', '));
      });
      line.setAttribute('data-sig', sig);
    }
    var wrap = box.querySelector('[class*="title-wrapper"]');
    var placed = wrap && placeAfterAnchor(wrap, line);
    if (!placed) {
      var so = sizeOpt(box);
      if (so && so.parentNode) { if (so.previousElementSibling !== line) so.parentNode.insertBefore(line, so); }
      else if (wrap) { if (line.parentNode !== wrap) wrap.appendChild(line); }
      else return;
    }
    if (wrap && REMOVE_OLD_COLOR_TEXT) removeOldColorText(wrap);
    tidySpacing(line);
  }

  // ровные отступы: над строкой цветов и под ней — ровно одна пустая строка, как между остальными строками заголовка.
  // Переносы строк вокруг строки цветов убираем, а отступ задаём сами — по высоте строки текста заголовка
  function isBr(n) { return !!n && n.nodeType === 1 && n.tagName === 'BR'; }
  function isBlank(n) { return !!n && n.nodeType === 3 && !n.nodeValue.replace(/[\s ]/g, ''); }
  var STARTED_AT = Date.now();
  function tidySpacing(line) {
    var field = line.parentNode;
    if (!field || !(isField(field) || (field.closest && field.closest('[field]')))) return;
    // скрипт цены вставляет «Цена: …», ориентируясь на переносы строк — сначала даём ему отработать
    var box = field.closest(BOX_SEL);
    var waitsPrice = box && box.querySelector('.js-store-prod-price, .js-product-price') &&
      !field.querySelector('.custom-live-title-price') && Date.now() - STARTED_AT < 3000;
    if (waitsPrice) {
      if (!line.__tidyWait) {
        line.__tidyWait = setTimeout(function () { line.__tidyWait = null; if (line.isConnected) tidySpacing(line); }, 150);
      }
      return;
    }
    var p = line.previousSibling;
    while (p && (isBr(p) || isBlank(p))) { var pp = p.previousSibling; p.remove(); p = pp; }
    var n = line.nextSibling;
    while (n && (isBr(n) || isBlank(n))) { var nn = n.nextSibling; n.remove(); n = nn; }
    var cs = window.getComputedStyle(field);
    var lh = parseFloat(cs.lineHeight);
    if (isNaN(lh)) lh = parseFloat(cs.fontSize) * 1.55;
    var gap = Math.round(lh * 100) / 100 + 'px';
    var st = line.style;
    if (st.marginTop !== gap) st.marginTop = gap;
    if (st.marginBottom !== (n ? gap : '0px')) st.marginBottom = n ? gap : '0px';
    if (st.fontSize !== cs.fontSize) st.fontSize = cs.fontSize;       // как у остального текста заголовка
    if (st.lineHeight !== cs.lineHeight) st.lineHeight = cs.lineHeight;
  }
  function renderAll() { boxes().forEach(function (b) { try { renderColors(b); } catch (e) { log('error render', e); } }); }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a.js-cs-item');
    if (a) saveSize();
  }, true);

  // ===== ЗАПУСК =====
  // сигнал «карточка готова»: блок «Ускоритель» в HEAD снимает скрытие кнопки и размеров
  var readySent = false;
  function signalReady() {
    if (readySent || !P) return;
    var ok = boxes().some(function (b) { return !!sizeOpt(b); });
    if (!ok) return;
    readySent = true;
    // футер (кнопка «Добавить в заказ» / «Оформить предзаказ») пересчитывается через ~30 мс после сигнала
    setTimeout(function () {
      try { document.dispatchEvent(new Event('cs:ready')); } catch (e) {}
      log('карточка готова');
    }, 120);
  }
  function syncNow() {
    renderAll();
    reconcileAll();
    if (P && !readySent && boxes().some(function (b) { return !!sizeOpt(b); })) {
      boxes().forEach(nudgeFooter);
      signalReady();
    }
  }

  var timer = null;
  function schedule() {
    clearTimeout(timer);
    // пока карточка не готова, реагируем без задержки
    timer = setTimeout(syncNow, readySent ? 80 : 0);
  }
  function start() {
    initWant();
    log('цвет страницы:', PAGE_COLOR || '(адрес не из списка COLORS)', '| размер:', want.size,
      '| наличие:', sizesOfColor().map(function (s) { return s + (sizeIn(s) ? '' : ' (нет)'); }).join(', '));
    syncNow();
    [300, 1000, 2500].forEach(function (ms) { setTimeout(function () { reconcileAll(); boxes().forEach(nudgeFooter); }, ms); });
  }
  function init() {
    renderAll();
    loadData();
    new MutationObserver(function () { if (!P) loadData(); schedule(); })
      .observe(document.body, { childList: true, subtree: true });
    [500, 1500, 4000].forEach(function (ms) { setTimeout(function () { renderAll(); loadData(); }, ms); });
  }
  // запрос остатков отправляем сразу, не дожидаясь отрисовки страницы
  loadData();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
} catch (e) { if (window.console) console.warn('[blacksable] 04-colors:', e); }

try {
/* ===== Типограф: висячие предлоги, союзы и имена брендов ===== */
(function () {
  if (window.__typoInit) return;
  window.__typoInit = true;

  var NBSP = ' ';

  // слова из 1–2 букв и служебные слова: приклеиваются к следующему слову
  var SHORT = '[А-Яа-яЁёA-Za-z]{1,2}|без|для|при|под|над|про|изо|обо|ото|подо|надо|или|что|как|это|все|так|' +
    'через|перед|между|около|после|чтобы|если|либо|когда';
  var RE_SHORT = new RegExp('(^|[\\s\\u00a0(«"„“\'—–-])(' + SHORT + ') (?=[^\\s])', 'gi');
  // частицы «же», «ли», «бы» приклеиваются к предыдущему слову
  var RE_PARTICLE = /([^\s]) (же|ли|ль|бы|б)(?=$|[\s.,!?;:…»")])/gi;
  // тире (и дефис, стоящий вместо тире между пробелами) не начинает строку
  var RE_DASH = /([^\s]) ([—–]|-(?= ))/g;
  // число не отрывается от следующего слова или знака (12 см, 295 000 р., 25 %)
  var RE_NUM = /(\d) (?=[\dА-Яа-яЁёA-Za-z%₽$€№])/g;

  // имена брендов не разрываются между строками
  var RE_NAMES = /(Loro|Black) (?=(?:Piana|Sable)(?![A-Za-z]))/gi;

  // где ничего не трогаем: служебные теги, поля ввода, кнопки (их текст меняют другие скрипты),
  // корзина, выбор характеристик и любой элемент, которому вы дадите класс no-typo
  var SKIP_TAGS = /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|INPUT|SELECT|OPTION|BUTTON|CODE|PRE|SVG|IFRAME|TEMPLATE)$/;
  var SKIP_SEL = '.no-typo, [contenteditable], .t706, .t-cart-win, .t-minicart, ' +
    '.js-product-edition-option, .t-product__option, .t-btn, .t-btnflex, .t-submit, .js-cs-line';

  function fix(text) {
    var out = text, prev;
    // повторяем: «и в лес» — оба коротких слова подряд
    for (var i = 0; i < 3 && out !== prev; i++) {
      prev = out;
      out = out.replace(RE_SHORT, '$1$2' + NBSP);
    }
    return out
      .replace(RE_PARTICLE, '$1' + NBSP + '$2')
      .replace(RE_DASH, '$1' + NBSP + '$2')
      .replace(RE_NUM, '$1' + NBSP)
      .replace(RE_NAMES, '$1' + NBSP);
  }

  function skip(el) {
    for (var n = el; n && n.nodeType === 1; n = n.parentElement) {
      if (SKIP_TAGS.test(n.tagName)) return true;
    }
    return !!(el.closest && el.closest(SKIP_SEL));
  }

  function process(root) {
    if (!root) return;
    if (root.nodeType === 3) { root = root.parentElement; if (!root) return; }
    if (root.nodeType !== 1 || skip(root)) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        if (!node.nodeValue || node.nodeValue.indexOf(' ') === -1) return NodeFilter.FILTER_REJECT;
        return skip(node.parentElement) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    var node, list = [];
    while ((node = walker.nextNode())) list.push(node);
    list.forEach(function (t) {
      var v = fix(t.nodeValue);
      if (v !== t.nodeValue) t.nodeValue = v;
    });
  }

  function init() {
    var all = document.getElementById('allrecords');
    if (all && all.getAttribute('data-tilda-mode') === 'edit') return; // в редакторе Тильды не работаем

    process(document.body);

    // Тильда дорисовывает каталог, карточки и попапы позже: обрабатываем только новое
    var queue = [], timer = null;
    new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        for (var i = 0; i < m.addedNodes.length; i++) queue.push(m.addedNodes[i]);
      });
      clearTimeout(timer);
      timer = setTimeout(function () {
        var q = queue; queue = [];
        q.forEach(function (n) { if (n.isConnected) process(n); });
      }, 100);
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
} catch (e) { if (window.console) console.warn('[blacksable] 05-typograph:', e); }

try {
/* ===== Наличие у магазинов-партнёров: «TSUM — 2 шт.» в списке «Можно приобрести…» на карточке ===== */
(function () {
  if (window.__bsPartnerStockInit) return;
  window.__bsPartnerStockInit = true;
  if (!/^\/(item|test_item)/i.test(location.pathname)) return;

  var DEBUG = /[?&]colordebug=1/.test(location.search);
  // файл с остатками лежит рядом со скриптом в репозитории; обновляется раз в час (как и скрипт)
  // версию (номер) сообщает строка загрузки в подвале; без неё — последняя версия ветки
  function dataFile() { return '/gh/UlyanaNechipor/blacksable-site@' + (window.__bsVersion || 'main') + '/data/partners.json'; }
  var HOSTS = ['https://cdn.jsdelivr.net', 'https://fastly.jsdelivr.net', 'https://gcore.jsdelivr.net'];
  var LIST_RE = /можно приобрести/i;          // по этой фразе находим список магазинов
  var UNIT = 'шт.';
  var SIZE_NAMES = ['размер', 'размеры', 'size'];
  var COLOR_NAMES = ['цвет', 'цвета', 'color'];
  var BOX_SEL = '.js-store-product_single, .js-product-single';
  // одинаковые магазины под разными названиями
  var ALIASES = { 'цум': 'tsum', 'tsum': 'tsum', 'длт': 'длт', 'dlt': 'длт', 'бабочка': 'babochka', 'vipavenue': 'vip avenue' };

  function log() { if (DEBUG && window.console) console.log.apply(console, ['[partners]'].concat([].slice.call(arguments))); }
  function norm(s) { return String(s == null ? '' : s).replace(/ё/gi, 'е').replace(/[\s ]+/g, ' ').trim().toLowerCase(); }
  function shopKey(s) { var n = norm(s); var k = n.replace(/\s+/g, ''); return ALIASES[k] || ALIASES[n] || n; }

  var STYLE = document.createElement('style');
  STYLE.textContent = '.bs-ps-qty { white-space: nowrap; }';
  (document.head || document.documentElement).appendChild(STYLE);

  // ---------- данные ----------
  var ROWS = null, PRODUCT = null;

  function loadRows() {
    var v = Math.floor(Date.now() / 3600000), i = 0;
    function next() {
      if (i >= HOSTS.length) { log('файл остатков не загрузился'); return; }
      fetch(HOSTS[i++] + dataFile() + '?v=' + v)
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (j) { ROWS = (j && j.items) || []; log('строк остатков:', ROWS.length, '| обновлено:', j && j.updated); render(); })
        .catch(next);
    }
    next();
  }

  function genUid() {
    var b = document.querySelector(BOX_SEL);
    var uid = b && b.getAttribute('data-product-gen-uid');
    if (uid) return uid;
    var s = document.querySelectorAll('script:not([src])');
    for (var i = 0; i < s.length; i++) { var m = s[i].textContent.match(/storeprod\s*:\s*['"](\d+)['"]/); if (m) return m[1]; }
    return '';
  }
  function loadProduct() {
    var uid = genUid();
    if (!uid) return setTimeout(loadProduct, 500);
    var shared = window.__tildaProductsData && window.__tildaProductsData[uid];
    if (shared) { useProduct(shared); return; }
    fetch('https://store.tildaapi.com/api/getproductsbyuid/', { method: 'POST', body: JSON.stringify({ productsuid: [uid], c: Date.now() }) })
      .then(function (r) { return r.json(); })
      .then(function (j) { useProduct(j && j.products && j.products[0]); })
      .catch(function () {});
  }
  function useProduct(p) {
    if (!p) return;
    var eds = p.editions;
    if (typeof eds === 'string') { try { eds = JSON.parse(eds); } catch (e) { eds = []; } }
    var skus = [p.sku].concat((eds || []).map(function (e) { return e.sku; })).filter(Boolean).map(norm);
    var ck = eds && eds[0] && Object.keys(eds[0]).filter(function (k) { return COLOR_NAMES.indexOf(norm(k)) > -1; })[0];
    var colors = ck ? eds.map(function (e) { return norm(e[ck]); }).filter(function (c, i, a) { return c && a.indexOf(c) === i; }) : [];
    PRODUCT = { skus: skus, colors: colors };
    log('товар:', skus.join(', '), '| цвета:', colors.join(', ') || '—');
    render();
  }

  // ---------- что выбрано на карточке ----------
  function visibleBox() {
    var list = [].slice.call(document.querySelectorAll(BOX_SEL));
    return list.filter(function (b) { return b.getClientRects().length; })[0] || list[0] || null;
  }
  function selectedSize(box) {
    if (!box) return '';
    var opts = box.querySelectorAll('.js-product-edition-option');
    for (var i = 0; i < opts.length; i++) {
      if (SIZE_NAMES.indexOf(norm(opts[i].getAttribute('data-edition-option-id'))) === -1) continue;
      var act = opts[i].querySelector('.t-product__option-item_active input');
      if (act) return act.value;
      var sel = opts[i].querySelector('select');
      return sel ? sel.value : '';
    }
    return '';
  }
  function pageColor() {
    if (window.__bsPageColor) return norm(window.__bsPageColor);           // цвет страницы из блока цветов
    return PRODUCT && PRODUCT.colors.length === 1 ? PRODUCT.colors[0] : '';  // у товара один цвет
  }

  // остатки по магазинам для этой карточки: по выбранному размеру; если в данных размера нет — общее количество модели
  function countsFor(box) {
    var size = norm(selectedSize(box)), color = pageColor(), res = {};
    ROWS.forEach(function (r) {
      if (PRODUCT.skus.indexOf(norm(r.sku)) === -1) return;
      if (r.color && color && norm(r.color) !== color && norm(r.color).indexOf(color) !== 0) return;
      if (r.size && size && norm(r.size) !== size) return;
      var k = shopKey(r.shop);
      if (!res[k]) res[k] = { name: r.shop, qty: 0 };
      res[k].qty += +r.qty || 0;
    });
    return res;
  }

  // ---------- вывод ----------
  function render() {
    if (!ROWS || !PRODUCT) return;
    var box = visibleBox();
    var counts = countsFor(box);
    [].slice.call(document.querySelectorAll('[field]')).forEach(function (field) {
      if (!LIST_RE.test(field.textContent)) return;
      var seen = {};
      [].slice.call(field.querySelectorAll('a')).forEach(function (a) {
        var k = shopKey(a.textContent);
        seen[k] = true;
        var c = counts[k];
        var tag = a.nextSibling && a.nextSibling.nodeType === 1 && a.nextSibling.classList.contains('bs-ps-qty') ? a.nextSibling : null;
        var text = c && c.qty > 0 ? ' — ' + c.qty + ' ' + UNIT : '';
        if (!text) { if (tag) tag.remove(); return; }
        if (!tag) { tag = document.createElement('span'); tag.className = 'bs-ps-qty'; a.parentNode.insertBefore(tag, a.nextSibling); }
        if (tag.textContent !== text) tag.textContent = text;
      });
      // магазины из данных, которых нет в списке на карточке — дописываем строками после последнего магазина
      var extra = field.querySelector('.bs-ps-extra');
      var html = Object.keys(counts).filter(function (k) { return !seen[k] && counts[k].qty > 0; })
        .map(function (k) { return counts[k].name + ' — ' + counts[k].qty + ' ' + UNIT; });
      if (!html.length) { if (extra) extra.remove(); return; }
      if (!extra) {
        extra = document.createElement('span'); extra.className = 'bs-ps-extra';
        var shops = [].slice.call(field.querySelectorAll('a')).filter(function (a) { return !/коллекц/i.test(a.textContent); });
        var last = shops[shops.length - 1];
        if (last) { var after = last.nextSibling && last.nextSibling.classList && last.nextSibling.classList.contains('bs-ps-qty') ? last.nextSibling : last; after.parentNode.insertBefore(extra, after.nextSibling); }
        else field.appendChild(extra);
      }
      var sig = html.join('|');
      if (extra.getAttribute('data-sig') === sig) return;
      extra.textContent = '';
      html.forEach(function (t) { extra.appendChild(document.createElement('br')); extra.appendChild(document.createTextNode(t)); });
      extra.setAttribute('data-sig', sig);
    });
  }

  // пересчёт при выборе размера (меняется отметка выбранного размера) и при перерисовке карточки Тильдой
  var timer = null;
  function later() { clearTimeout(timer); timer = setTimeout(render, 120); }
  function init() {
    loadRows();
    loadProduct();
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var t = muts[i].target;
        if (muts[i].type === 'childList' || (t.closest && t.closest('.js-product-edition-option'))) { later(); return; }
      }
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', later);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
} catch (e) { if (window.console) console.warn('[blacksable] 06-partner-stock:', e); }

try {
/* ===== Каталог: отдельная карточка для каждого цвета товара =====
   В Тильде товар с несколькими цветами — одна карточка в каталоге. Здесь мы показываем
   рядом копии этой карточки для остальных цветов: со своим фото и ссылкой на страницу цвета.
   Список цветов берётся из GROUPS (src/04-colors.js), фото — из data/catalog-colors.json. */
(function () {
  if (window.__bsCatalogColorsInit) return;
  window.__bsCatalogColorsInit = true;
  if (/^\/(item|test_item)/i.test(location.pathname)) return;

  var DEBUG = /[?&]colordebug=1/.test(location.search);
  function dataFile() { return '/gh/BLACK-SABLE/blacksable-site@' + (window.__bsVersion || 'main') + '/data/catalog-colors.json'; }
  var HOSTS = ['https://cdn.jsdelivr.net', 'https://fastly.jsdelivr.net', 'https://gcore.jsdelivr.net'];
  var CARD_SEL = '.t-store__card';

  // =====================================================================
  //  ДРУГОЕ ФОТО КАРТОЧКИ В ОТДЕЛЬНОМ КАТАЛОГЕ
  //  catalog: адрес каталога (начало), uid: номер товара в Тильде,
  //  photo: какое по счёту фото товара показывать (1 — первое, 2 — второе…)
  // =====================================================================
  var PHOTO_RULES = [
    { catalog: '/catalog_man', uid: '138371138193', photo: 2 },   // Домашние мюли Enigma Black — фото без модели
    { catalog: '/catalog_man', uid: '594148739343', photo: 2 }    // Варежки из меха соболя Enigma Black — фото без модели
  ];

  function log() { if (DEBUG && window.console) console.log.apply(console, ['[catalog-colors]'].concat([].slice.call(arguments))); }
  function cleanPath(p) {
    var path = p || '';
    try { path = new URL(p, location.origin).pathname; } catch (e) {}
    try { path = decodeURIComponent(path); } catch (e) {}
    return path.toLowerCase().replace(/\/+$/, '');
  }

  var PAGES = null, BASE = 'https://static.tildacdn.com/', BY_PATH = null;

  // адрес страницы цвета -> { group, color }
  function indexGroups() {
    var groups = window.__bsColorGroups;
    if (!groups) return false;
    BY_PATH = {};
    groups.forEach(function (g) {
      g.colors.forEach(function (c) { BY_PATH[cleanPath(c.url)] = { group: g, color: c }; });
    });
    return true;
  }

  // фото в том же размере, в каком Тильда показывает карточки (облегчённое webp)
  function imgUrl(rel, sample) {
    rel = String(rel).replace(/^https?:\/\/static\.tildacdn\.com\//, '');
    var m = rel.match(/^([^\/]+)\/([^\/]+)$/);
    if (!m) return /^https?:/.test(rel) ? rel : BASE + rel;
    var size = '400x600';
    var s = sample && sample.match(/\/-\/resize\/(\d+x\d+)\//);
    if (s) size = s[1];
    return 'https://optim.tildacdn.com/' + m[1] + '/-/resize/' + size + '/-/format/webp/' + m[2] + (/\.webp$/i.test(m[2]) ? '' : '.webp');
  }

  function setPhoto(card, info) {
    var el = card.querySelector('.js-product-img');
    if (!el || !info || !info.img) return;
    if (card.hasAttribute('data-bs-photo') && !info.rule) return;   // фото задано правилом каталога
    var full = /^https?:/.test(info.img) ? info.img : BASE + info.img;
    if (el.getAttribute('data-original') === full) return;
    var cur = el.style.backgroundImage || '';
    el.setAttribute('data-original', full);
    el.style.backgroundImage = 'url("' + imgUrl(info.img, cur) + '")';
    el.classList.add('t-bgimg_loaded', 'loaded');
    card.setAttribute('data-product-img', full);
    // второе фото при наведении (если в каталоге включено)
    var second = card.querySelector('.t-store__card__bgimg_second');
    if (second && info.img2) {
      second.setAttribute('data-original', BASE + info.img2);
      second.style.backgroundImage = 'url("' + imgUrl(info.img2, cur) + '")';
    }
  }

  function setLink(card, url) {
    var abs = location.origin + url;
    card.setAttribute('data-product-url', abs);
    [].slice.call(card.querySelectorAll('a[href]')).forEach(function (a) { a.setAttribute('href', abs); });
  }

  // ---------- фото по правилам каталога ----------
  var here = location.pathname.toLowerCase(), GALLERY = {}, asked = {};
  var myRules = PHOTO_RULES.filter(function (r) { return here.indexOf(r.catalog.toLowerCase()) === 0; });
  function applyRules() {
    if (!myRules.length) return;
    myRules.forEach(function (r) {
      var cards = [].slice.call(document.querySelectorAll(CARD_SEL + '[data-product-gen-uid="' + r.uid + '"]'));
      if (!cards.length) return;
      var g = GALLERY[r.uid];
      if (!g) { askGallery(r.uid); return; }
      var img = g[r.photo - 1];
      if (!img) return;
      cards.forEach(function (c) { c.setAttribute('data-bs-photo', r.photo); setPhoto(c, { img: img, rule: true }); });
    });
  }
  function askGallery(uid) {
    if (asked[uid]) return;
    asked[uid] = true;
    fetch('https://store.tildaapi.com/api/getproductsbyuid/', { method: 'POST', body: JSON.stringify({ productsuid: [uid], c: Date.now() }) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var p = j && j.products && j.products[0], g = p && p.gallery;
        if (typeof g === 'string') { try { g = JSON.parse(g); } catch (e) { g = []; } }
        GALLERY[uid] = (g || []).map(function (x) { return x.img; }).filter(Boolean);
        log('фото товара', uid, GALLERY[uid]);
        run();
      })
      .catch(function () {});
  }

  function process() {
    applyRules();
    if (!PAGES || !BY_PATH) return;
    // каждый список карточек обрабатываем отдельно (на странице может быть несколько каталогов)
    var lists = [];
    [].slice.call(document.querySelectorAll(CARD_SEL)).forEach(function (c) {
      if (c.parentNode && lists.indexOf(c.parentNode) === -1) lists.push(c.parentNode);
    });
    lists.forEach(function (list) {
      var cards = [].slice.call(list.children).filter(function (c) { return c.matches && c.matches(CARD_SEL); });
      var present = {};
      cards.forEach(function (c) { present[cleanPath(c.getAttribute('data-product-url'))] = c; });
      cards.forEach(function (card) {
        if (card.classList.contains('bs-color-clone')) return;
        var path = cleanPath(card.getAttribute('data-product-url'));
        var hit = BY_PATH[path];
        if (!hit) return;
        var uid = card.getAttribute('data-product-gen-uid');
        // фото самой карточки — с её страницы цвета
        setPhoto(card, PAGES[hit.color.url]);
        var after = card;
        hit.group.colors.forEach(function (c) {
          if (c.hidden) return;
          var p = cleanPath(c.url);
          if (p === path) return;
          var info = PAGES[c.url];
          // у цвета свой отдельный товар — у него и так есть своя карточка в каталоге
          if (!info || info.uid !== uid) return;
          var clone = present[p];
          if (!clone) {
            clone = card.cloneNode(true);
            clone.classList.remove('js-product');
            clone.classList.add('bs-color-clone');
            clone.removeAttribute('data-product-lid');
            clone.setAttribute('data-bs-color', c.name);
            setLink(clone, c.url);
            setPhoto(clone, info);
            present[p] = clone;
            log('карточка', c.name, c.url);
          }
          if (!clone.classList.contains('bs-color-clone')) return;   // настоящая карточка Тильды — не двигаем
          if (after.nextSibling !== clone) list.insertBefore(clone, after.nextSibling);
          after = clone;
        });
      });
    });
  }

  function loadData() {
    var v = Math.floor(Date.now() / 3600000), i = 0;
    function next() {
      if (i >= HOSTS.length) { log('файл фото не загрузился'); return; }
      fetch(HOSTS[i++] + dataFile() + '?v=' + v)
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (j) { PAGES = (j && j.pages) || {}; if (j && j.base) BASE = j.base; process(); })
        .catch(next);
    }
    next();
  }

  var timer = null, busy = false;
  function later() { if (busy) return; clearTimeout(timer); timer = setTimeout(run, 80); }
  function run() { busy = true; try { process(); } finally { setTimeout(function () { busy = false; }, 0); } }

  function init() {
    if (!indexGroups()) return;
    loadData();
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        if (muts[i].type === 'childList' && muts[i].addedNodes.length) { later(); return; }
      }
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
} catch (e) { if (window.console) console.warn('[blacksable] 07-catalog-colors:', e); }

try {
/* ===== Каталог: при возврате из карточки товара — на то же место, где остановились =====
   Тильда рисует каталог уже после загрузки страницы, поэтому браузер сам место не находит.
   Запоминаем, на какую карточку нажали и где она была на экране, и после возврата
   прокручиваем к ней (дожидаясь, пока каталог и карточки цветов дорисуются). */
(function () {
  if (window.__bsScrollInit) return;
  window.__bsScrollInit = true;
  if (/^\/(item|test_item)/i.test(location.pathname)) return;

  var CARD_SEL = '.t-store__card';
  var KEY = 'bsScroll:' + location.pathname;
  var MAX_AGE = 2 * 3600 * 1000;   // через 2 часа место уже не восстанавливаем

  function cleanPath(p) {
    var path = p || '';
    try { path = new URL(p, location.origin).pathname; } catch (e) {}
    try { path = decodeURIComponent(path); } catch (e) {}
    return path.toLowerCase().replace(/\/+$/, '');
  }
  function read() { try { return JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function write(st) { try { sessionStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function cards() { return document.querySelectorAll(CARD_SEL); }

  // ---------- запоминаем ----------
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    var card = a && a.closest(CARD_SEL);
    if (!card) return;
    write({ y: window.pageYOffset, url: cleanPath(a.getAttribute('href')), off: card.getBoundingClientRect().top, n: cards().length, t: Date.now() });
  }, true);
  // уход со страницы другим способом — просто высота (нажатие на карточку не перетираем)
  window.addEventListener('pagehide', function () {
    if (!cards().length) return;
    var st = read();
    if (st && st.url && Date.now() - st.t < 10000) return;
    write({ y: window.pageYOffset, n: cards().length, t: Date.now() });
  });

  // ---------- возвращаем ----------
  var st = read();
  if (!st || Date.now() - st.t > MAX_AGE) return;
  var nav = '';
  try { nav = (performance.getEntriesByType('navigation')[0] || {}).type || ''; } catch (e) {}
  var ref = '';
  try { ref = cleanPath(document.referrer); } catch (e) {}
  var cameBack = nav === 'back_forward' || (st.url && ref && ref === st.url);
  if (!cameBack) return;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  var stop = false, started = Date.now(), lastTarget = -1, stableTicks = 0, moreClicks = 0;
  function userMoved() { stop = true; }
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (ev) { window.addEventListener(ev, userMoved, { passive: true, once: true }); });

  function anchorCard() {
    if (!st.url) return null;
    var list = cards();
    for (var i = 0; i < list.length; i++) {
      if (cleanPath(list[i].getAttribute('data-product-url')) === st.url) return list[i];
    }
    return null;
  }
  function tick() {
    if (stop || Date.now() - started > 8000) return;
    var list = cards();
    // каталог показывался не целиком («Загрузить ещё») — догружаем столько же карточек
    if (list.length && st.n && list.length < st.n && moreClicks < 10) {
      var more = document.querySelector('.js-store-load-more-btn, .t-store__load-more-btn');
      if (more && more.offsetParent) { more.click(); moreClicks++; }
    }
    var target = -1, card = anchorCard();
    if (card) target = Math.round(card.getBoundingClientRect().top + window.pageYOffset - (st.off || 0));
    else if (list.length && document.documentElement.scrollHeight >= st.y + window.innerHeight) target = st.y;
    if (target >= 0) {
      if (Math.abs(window.pageYOffset - target) > 2) window.scrollTo(0, target);
      stableTicks = target === lastTarget ? stableTicks + 1 : 0;
      lastTarget = target;
      if (stableTicks >= 12) return;   // место не менялось ~1,2 с — готово
    }
    setTimeout(tick, 100);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tick); else tick();
})();
} catch (e) { if (window.console) console.warn('[blacksable] 08-scroll-memory:', e); }

try {
/* ===== Корзина: подпись о лимите онлайн-оплаты, когда сумма заказа больше 1 000 000 ₽ ===== */
(function () {
  if (window.__bsCartLimitInit) return;
  window.__bsCartLimitInit = true;

  var LIMIT = 1000000;
  var TEXT = 'Лимит на покупку онлайн 1 000 000 рублей. Покупки свыше лимита оформляются индивидуально с менеджером.';

  var style = document.createElement('style');
  style.textContent =
    '.bs-cart-limit { margin-top: 12px; font-family: var(--t-text-font, Arial); font-size: 13px; line-height: 1.4; color: #1a1a1a; }\n' +
    '@media (max-width: 640px) { .bs-cart-limit { font-size: 11px; } }';
  (document.head || document.documentElement).appendChild(style);

  // сумма, которую покупатель будет платить (со скидками и доставкой, если они есть)
  function cartSum() {
    var c = window.tcart;
    if (!c) return 0;
    return parseFloat(c.amount) || parseFloat(c.prodamount_withdyndiscount) || parseFloat(c.prodamount) || 0;
  }

  function update() {
    var forms = document.querySelectorAll('.t706 form');
    var over = cartSum() > LIMIT;
    [].slice.call(forms).forEach(function (form) {
      var submit = form.querySelector('.t-form__submit');
      if (!submit) return;
      var note = form.querySelector('.bs-cart-limit');
      if (!over) { if (note) note.remove(); return; }
      if (!note) {
        note = document.createElement('div');
        note.className = 'bs-cart-limit no-typo';
        note.textContent = TEXT;
        submit.parentNode.insertBefore(note, submit.nextSibling);
      }
    });
  }

  var timer = null;
  function later() { clearTimeout(timer); timer = setTimeout(update, 80); }

  function init() {
    update();
    // корзина пересчитывается при добавлении, удалении и смене количества — следим за суммой в корзине
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var t = muts[i].target;
        var el = t.nodeType === 1 ? t : t.parentNode;
        if (el && el.closest && el.closest('.t706') && !(el.closest('.bs-cart-limit'))) { later(); return; }
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
} catch (e) { if (window.console) console.warn('[blacksable] 10-cart-limit:', e); }

try {
/* ===== Корзина: заказ дороже 1 000 000 ₽ — без онлайн-оплаты, через менеджера =====
   Нужно поле «Способ оплаты» в корзине и способ без онлайн-оплаты (наличными в шоу-руме).
   Сумма больше лимита → выбираем оплату не онлайн, онлайн-оплату прячем, в заказ пишем пометку
   для менеджера, после отправки — страница успеха (или сообщение в корзине, если страницы нет). */
(function () {
  if (window.__bsCartManagerInit) return;
  window.__bsCartManagerInit = true;

  var LIMIT = 1000000;
  var SUCCESS_URL = '';   // адрес страницы успеха, например '/zakaz_prinyat'; пусто — сообщение в корзине
  var SUCCESS_TEXT = 'Спасибо! Заказ оформлен. Менеджер свяжется с вами в ближайшее время, чтобы согласовать оплату и доставку.';
  var NOTE_NAME = 'Оплата';
  var ONLINE_RE = /kassa|yookassa|yakassa|cloudpay|tinkoff|sber|robokassa|online|онлайн|карт/i;
  var NONCASH_RE = /безнал|сч[её]т|перевод|banktransfer|invoice|transfer/i;   // безналичная оплата — выбираем первой

  function cartSum() {
    var c = window.tcart;
    if (!c) return 0;
    return parseFloat(c.amount) || parseFloat(c.prodamount_withdyndiscount) || parseFloat(c.prodamount) || 0;
  }
  function fmt(n) { return Math.round(n).toLocaleString('ru-RU') + ' р.'; }

  function payRadios(form) {
    return [].slice.call(form.querySelectorAll('input[type="radio"]')).filter(function (i) {
      return /pay/i.test(i.name) || (i.closest('.t-input-group') && /_pm\b|paym/i.test(i.closest('.t-input-group').className));
    });
  }
  function isOnline(input) {
    var label = input.closest('label');
    return ONLINE_RE.test(input.value) || ONLINE_RE.test(label ? label.textContent : '');
  }

  var overOnSubmit = false, noncashOnSubmit = false;

  function update() {
    var over = cartSum() > LIMIT;
    [].slice.call(document.querySelectorAll('.t706 form')).forEach(function (form) {
      var radios = payRadios(form);
      var offline = radios.filter(function (i) { return !isOnline(i); });
      var note = form.querySelector('input[type="hidden"][data-bs-note]');
      radios.forEach(function (i) {
        var row = i.closest('label') || i.parentNode;
        if (isOnline(i)) { i.disabled = over; if (row) row.style.display = over ? 'none' : ''; }
      });
      if (over && offline.length) {
        if (!offline.some(function (i) { return i.checked; })) {
          var pick = offline.filter(function (i) { var l = i.closest('label'); return NONCASH_RE.test(i.value) || NONCASH_RE.test(l ? l.textContent : ''); })[0] || offline[0];
          pick.checked = true; pick.dispatchEvent(new Event('change', { bubbles: true }));
        }
        if (!note) {
          note = document.createElement('input');
          note.type = 'hidden'; note.name = NOTE_NAME; note.setAttribute('data-bs-note', '1');
          form.appendChild(note);
        }
        note.value = 'Сумма выше лимита онлайн-оплаты (' + fmt(cartSum()) + ') — оформить через менеджера';
      } else if (note) {
        note.remove();
      }
    });
  }

  // запоминаем, что отправили заказ дороже лимита без онлайн-оплаты
  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form.closest || !form.closest('.t706')) return;
    update();
    var radios = payRadios(form);
    var picked = radios.filter(function (i) { return i.checked; })[0];
    overOnSubmit = cartSum() > LIMIT && !!picked && !isOnline(picked);
    var pl = picked && picked.closest('label');
    noncashOnSubmit = !!picked && (NONCASH_RE.test(picked.value) || NONCASH_RE.test(pl ? pl.textContent : ''));
  }, true);

  // после успешной отправки — страница успеха или наше сообщение
  function afterSuccess(form) {
    if (!overOnSubmit) return;
    overOnSubmit = false;
    if (SUCCESS_URL) { location.href = SUCCESS_URL; return; }
    var box = form && form.querySelector('.t-form__successbox');
    // у безналичной оплаты своё сообщение / страница успеха в настройках Тильды — его не трогаем
    if (noncashOnSubmit) return;
    if (box) { box.textContent = SUCCESS_TEXT; box.style.display = 'block'; }
  }
  document.addEventListener('tildaform:aftersuccess', function (e) {
    var form = e.target && e.target.closest ? e.target.closest('form') : null;
    if (form && form.closest('.t706')) afterSuccess(form);
  });
  // запасной путь: Тильда показала своё сообщение об успехе в корзине
  new MutationObserver(function () {
    if (!overOnSubmit) return;
    var box = document.querySelector('.t706 .t-form__successbox');
    if (box && box.style.display !== 'none') afterSuccess(box.closest('form'));
  }).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['style'], childList: true });

  var timer = null;
  function later() { clearTimeout(timer); timer = setTimeout(update, 80); }
  function init() {
    update();
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var t = muts[i].target, el = t.nodeType === 1 ? t : t.parentNode;
        if (el && el.closest && el.closest('.t706') && el.tagName !== 'INPUT') { later(); return; }
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
} catch (e) { if (window.console) console.warn('[blacksable] 11-cart-manager-order:', e); }

try {
/* ===== Zero-блоки: правильный размер текста после изменения ширины окна или масштаба =====
   У Тильды при изменении размера окна (масштаб браузера, поворот, растягивание окна) элементы
   с отключённым масштабированием («no-scale») внутри автолейаута теряют поправку масштаба,
   и текст становится крупнее, чем при загрузке. Возвращаем ту же поправку, что Тильда ставит
   при загрузке страницы: zoom = 1 / коэффициент масштаба артборда. */
(function () {
  if (window.__bsZeroResizeInit) return;
  window.__bsZeroResizeInit = true;

  function fix() {
    if (typeof window.t396__getCurrentScaleFactor !== 'function') return;
    if (window.tn && window.tn.isEditMode) return;
    [].slice.call(document.querySelectorAll('.t396__artboard')).forEach(function (ab) {
      if (ab.getAttribute('data-artboard-upscale') !== 'window') return;
      var rec = ab.closest('.r');
      if (!rec) return;
      var f = parseFloat(window.t396__getCurrentScaleFactor(rec.id.replace('rec', '')));
      if (!f || !isFinite(f)) return;
      var zoom = f === 1 ? '' : String(parseFloat((1 / f).toFixed(6)));
      [].slice.call(ab.querySelectorAll('.t396__elem.no-scale, .t396__group.no-scale')).forEach(function (el) {
        if (el.parentNode === ab) return;            // элементы верхнего уровня Тильда обрабатывает сама
        if (el.style.zoom !== zoom) el.style.zoom = zoom;
      });
    });
  }

  var timer = null;
  function later() { clearTimeout(timer); timer = setTimeout(fix, 700); }   // после пересчёта Тильды (он идёт через 500 мс)
  document.addEventListener('zero:window-width-changed', later);
  window.addEventListener('resize', later);
})();
} catch (e) { if (window.console) console.warn('[blacksable] 12-zero-resize:', e); }

try {
/* ===== Мерчандайзинг: порядок товаров в каталогах =====
   Для каталога задаём группы по названию товара (как в Тильде / МойСклад). Товары идут группами
   в указанном порядке, внутри группы и среди «остальных» — порядок Тильды. Карточки цветов
   (src/07) остаются рядом со своей основной карточкой. */
(function () {
  if (window.__bsMerchInit) return;
  window.__bsMerchInit = true;

  // =====================================================================
  //  ПОРЯДОК ТОВАРОВ. Ключ — адрес каталога, значение — группы по порядку.
  //  match: слова в названии товара (без учёта регистра);
  //  inStock: true — товары, которые есть в наличии (по остаткам Тильды, для карточки цвета — по её цвету).
  //  Всё, что не попало в группы, — в конце.
  // =====================================================================
  var MERCH = {
    '/catalog_woman_accessories': [
      { name: 'Тапочки',            match: /тапоч|мюли/i },
      { name: 'Шапки с помпоном',   match: /помпон/i },
      { name: 'Шапки-ушанки',       match: /ушанк/i },
      { name: 'Варежки',            match: /варежк/i }
    ],
    '/catalog_woman_collection': [
      { name: 'В наличии',          inStock: true }
    ]
  };

  var path = location.pathname.toLowerCase().replace(/\/+$/, '');
  var RULES = MERCH[path];
  if (!RULES) return;

  var CARD_SEL = '.t-store__card';
  var CACHE_KEY = 'bsTitles:v1';
  var TITLES = {};      // названия (запоминаем между визитами)
  var STOCK = {};       // uid -> { total, byColor } — только свежие данные этого визита
  var NEED_STOCK = RULES.some(function (r) { return r.inStock; });
  try { TITLES = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}') || {}; } catch (e) {}
  var DEBUG = /[?&]colordebug=1/.test(location.search);
  function log() { if (DEBUG && window.console) console.log.apply(console, ['[merch]'].concat([].slice.call(arguments))); }

  // пока не расставили — сетку не показываем (не дольше 1,5 с), чтобы карточки не прыгали
  var style = document.createElement('style');
  style.textContent = 'html.bs-merch-wait .t-store__card-list { opacity: 0 !important; }';
  (document.head || document.documentElement).appendChild(style);
  var root = document.documentElement;
  root.classList.add('bs-merch-wait');
  var shown = false;
  function show() { if (shown) return; shown = true; root.classList.remove('bs-merch-wait'); }
  setTimeout(show, 1500);

  var asked = {}, seq = 0;
  function loadTitles(uids) {
    var need = uids.filter(function (u) { return u && !asked[u]; });
    if (!need.length) return;
    need.forEach(function (u) { asked[u] = true; });
    fetch('https://store.tildaapi.com/api/getproductsbyuid/', { method: 'POST', body: JSON.stringify({ productsuid: need, c: Date.now() }) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        ((j && j.products) || []).forEach(function (p) {
          var uid = String(p.uid);
          TITLES[uid] = p.title || '';
          var eds = p.editions;
          if (typeof eds === 'string') { try { eds = JSON.parse(eds); } catch (e) { eds = []; } }
          var st = { total: 0, byColor: {} };
          (eds || []).forEach(function (e) {
            var q = parseFloat(e.quantity) || 0;
            st.total += q;
            var c = norm(e['Цвет'] || e['цвет'] || '');
            if (c) st.byColor[c] = (st.byColor[c] || 0) + q;
          });
          if (!eds || !eds.length) st.total = parseFloat(p.quantity) || 0;
          STOCK[uid] = st;
        });
        try { localStorage.setItem(CACHE_KEY, JSON.stringify(TITLES)); } catch (e) {}
        run(true);
      })
      .catch(function () { show(); });
  }

  function norm(v) { return String(v || '').replace(/ё/gi, 'е').trim().toLowerCase(); }
  function cleanPath(u) { try { return new URL(u, location.origin).pathname.toLowerCase().replace(/\/+$/, ''); } catch (e) { return ''; } }
  // цвет карточки — по списку цветов (src/04): страница цвета -> название цвета
  var COLOR_BY_PATH = null;
  function cardColor(card) {
    if (!COLOR_BY_PATH) {
      COLOR_BY_PATH = {};
      (window.__bsColorGroups || []).forEach(function (g) { g.colors.forEach(function (c) { COLOR_BY_PATH[cleanPath(c.url)] = norm(c.name); }); });
    }
    return COLOR_BY_PATH[cleanPath(card.getAttribute('data-product-url'))] || '';
  }
  function inStock(card) {
    var st = STOCK[card.getAttribute('data-product-gen-uid')];
    if (!st) return null;
    var c = cardColor(card);
    if (c && Object.keys(st.byColor).length > 1 && st.byColor[c] != null) return st.byColor[c] > 0;
    return st.total > 0;
  }
  // место группы карточек (основная + её цвета): номер первого подходящего правила
  function rank(group) {
    var t = TITLES[group.uid];
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i];
      if (r.match) { if (t == null) return -1; if (!r.match.test(t)) continue; }
      if (r.inStock) {
        var any = null;
        for (var k = 0; k < group.cards.length; k++) { var v = inStock(group.cards[k]); if (v === null) return -1; if (v) any = true; }
        if (!any) continue;
      }
      return i;
    }
    return RULES.length;
  }

  function sortList(list) {
    var kids = [].slice.call(list.children);
    var groups = [], cur = null;
    kids.forEach(function (el) {
      if (!el.matches || !el.matches(CARD_SEL)) { if (cur) cur.nodes.push(el); return; }
      var uid = el.getAttribute('data-product-gen-uid');
      if (el.classList.contains('bs-color-clone') && cur && cur.uid === uid) { cur.nodes.push(el); cur.cards.push(el); return; }
      if (!el.hasAttribute('data-bs-midx')) el.setAttribute('data-bs-midx', String(seq++));   // порядок Тильды
      cur = { uid: uid, nodes: [el], cards: [el], idx: +el.getAttribute('data-bs-midx') };
      groups.push(cur);
    });
    groups.forEach(function (g) { g.rank = rank(g); });
    if (groups.length < 2) return true;
    if (groups.some(function (g) { return g.rank < 0; })) return false;   // ждём названия
    var sorted = groups.slice().sort(function (a, b) { return (a.rank - b.rank) || (a.idx - b.idx); });
    var order = [];
    sorted.forEach(function (g) { order = order.concat(g.nodes); });
    var same = order.length === kids.length && order.every(function (n, i) { return n === kids[i]; });
    if (!same) {
      var frag = document.createDocumentFragment();
      order.forEach(function (n) { frag.appendChild(n); });
      list.appendChild(frag);
      log('порядок обновлён', sorted.map(function (g) { return g.rank; }).join(','));
    }
    return true;
  }

  var busy = false, timer = null;
  function later() { if (busy) return; clearTimeout(timer); timer = setTimeout(function () { run(false); }, 40); }
  function run(fromData) {
    busy = true;
    try {
      var cards = [].slice.call(document.querySelectorAll(CARD_SEL));
      if (!cards.length) return;
      var lists = [];
      cards.forEach(function (c) { if (lists.indexOf(c.parentNode) === -1) lists.push(c.parentNode); });
      var unknown = cards.map(function (c) { return c.getAttribute('data-product-gen-uid'); })
        .filter(function (u, i, a) { return u && a.indexOf(u) === i && (TITLES[u] == null || (NEED_STOCK && !STOCK[u])); });
      if (unknown.length) loadTitles(unknown);
      var done = lists.every(sortList);
      if (done) show();
      // названия могли измениться в Тильде — один раз за визит обновляем их в фоне
      if (!fromData && done && !run.refreshed) {
        run.refreshed = true;
        loadTitles(cards.map(function (c) { return c.getAttribute('data-product-gen-uid'); })
          .filter(function (u, i, a) { return u && a.indexOf(u) === i; }));
      }
    } finally { setTimeout(function () { busy = false; }, 0); }
  }

  function init() {
    run(false);
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) if (muts[i].type === 'childList' && muts[i].addedNodes.length) { later(); return; }
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
} catch (e) { if (window.console) console.warn('[blacksable] 13-catalog-merch:', e); }

try {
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

    // цвет страницы берём, только если у товара есть модификации этого цвета
    var color = pageColor(), matched = false;
    if (color && eds[0]) {
      var ck = Object.keys(eds[0]).filter(function (k) { return ['цвет', 'цвета', 'color'].indexOf(norm(k)) > -1; })[0];
      if (ck) {
        var f = eds.filter(function (e) { var c = norm(e[ck]), n = norm(color); return c === n || c.indexOf(n) === 0; });
        if (f.length) { eds = f; matched = true; }
      }
    }
    if (!matched) color = '';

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
    var sku = p.sku || (eds[0] && eds[0].sku);   // у товара с размерами артикул может стоять только у размеров
    if (sku) data.sku = String(sku);
    if (color) data.color = color;
    return data;
  }

  // Наличие в разметке = то, что видит покупатель на кнопке (страница может уточнять остаток по цвету и размеру)
  function buttonState() {
    var box = [].filter.call(document.querySelectorAll('.js-product'), function (b) { return b.offsetParent !== null; })[0];
    if (!box) return '';
    if (box.querySelector('.js-cl-sewn')) return 'https://schema.org/PreOrder';   // шьем под заказ: для поисковиков это не наличие
    var t = [].map.call(box.querySelectorAll('a, .t-btn'), function (a) { return a.textContent; }).join(' ');
    if (/предзаказ/i.test(t)) return 'https://schema.org/PreOrder';
    if (/добавить|в корзину|купить/i.test(t)) return 'https://schema.org/InStock';
    return '';
  }
  function put(data, wait) {
    if (!data || document.querySelector('script[data-bs-schema]')) return;
    wait = wait || 0;
    var st = buttonState();
    if (!st && wait < 15) { setTimeout(function () { put(data, wait + 1); }, 400); return; }
    if (st && data.offers) data.offers.availability = st;
    // кнопка могла переключиться после загрузки данных — сверяем ещё несколько раз
    var s = document.createElement('script');
    s.type = 'application/ld+json';
    s.setAttribute('data-bs-schema', '1');
    s.text = JSON.stringify(data);
    document.head.appendChild(s);
    [700, 2000, 4000, 7000].forEach(function (ms) {
      setTimeout(function () {
        var st2 = buttonState();
        if (st2 && data.offers && st2 !== data.offers.availability) { data.offers.availability = st2; s.text = JSON.stringify(data); }
      }, ms);
    });
  }

  // Страницы со старой карточкой (блоки T760/T744, без товара в каталоге): данные из самой карточки
  function fromDom() {
    var box = [].filter.call(document.querySelectorAll('.js-product'), function (b) { return b.offsetParent !== null; })[0];
    if (!box) return null;
    var price = num((box.querySelector('.js-product-price') || {}).textContent);
    var nameEl = box.querySelector('.js-product-name');
    if (!price || !nameEl) return null;
    var btn = [].map.call(box.querySelectorAll('a, .t-btn'), function (a) { return a.textContent; }).join(' ');
    var avail = /предзаказ/i.test(btn) ? 'https://schema.org/PreOrder'
      : (/добавить|в корзину|купить/i.test(btn) ? 'https://schema.org/InStock' : '');
    var imgs = [];
    [].forEach.call(box.querySelectorAll('[data-original]'), function (i) {
      var u = i.getAttribute('data-original'); if (u && imgs.indexOf(u) < 0 && imgs.length < 5) imgs.push(u);
    });
    var canon = document.querySelector('link[rel=canonical]');
    var url = canon ? canon.href : location.origin + location.pathname;
    var offer = { '@type': 'Offer', price: String(price), priceCurrency: 'RUB', url: url,
      seller: { '@type': 'Organization', name: 'Black Sable', url: location.origin + '/' } };
    if (avail) offer.availability = avail;
    var data = { '@context': 'https://schema.org', '@type': 'Product', name: text(nameEl.innerHTML), url: url,
      brand: { '@type': 'Brand', name: 'Black Sable' }, offers: offer };
    var d = (document.querySelector('meta[name=description]') || {}).content;
    if (d) data.description = d;
    if (imgs.length) data.image = imgs;
    var sku = box.querySelector('.js-product-sku');
    if (sku && text(sku.innerHTML)) data.sku = text(sku.innerHTML).replace(/^артикул:?\s*/i, '');
    return data;
  }

  var tries = 0;
  function go() {
    var uid = productUid();
    if (!uid) {
      if (++tries < 20) { setTimeout(go, 400); return; }
      put(fromDom());
      return;
    }
    fetch('https://store.tildaapi.com/api/getproductsbyuid/', { method: 'POST', body: JSON.stringify({ productsuid: [uid], c: Date.now() }) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var list = j && (j.products || j);
        var p = Array.isArray(list) ? list[0] : (list && (list[uid] || list[Object.keys(list)[0]]));
        put((p && build(p)) || fromDom());   // товара нет в каталоге → данные из карточки
      })
      .catch(function () { put(fromDom()); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
} catch (e) { if (window.console) console.warn('[blacksable] 14-schema:', e); }

try {
/* 15-size-guide.js — 23.12.2026. «Как выбрать размер»: знак вопроса после слова «Размер» на карточке /item_ и окно с подсказкой.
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
    '.bs-sg-link { position: relative; top: -1px; display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box; width: 15px; height: 15px; margin: 0 0 0 7px; padding: 0; border: 1px solid currentColor; border-radius: 50%; background: none; cursor: pointer; font-family: "Avenir", "Avenir Next", sans-serif; font-size: 10px; line-height: 1; font-weight: 400; color: inherit; vertical-align: middle; }' +
    '.bs-sg-link::after { content: ""; position: absolute; inset: -14px -14px -4px; }' +      // удобная зона нажатия на телефоне
    '.bs-sg-title { display: inline-block !important; vertical-align: middle; }' +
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
    '@media screen and (max-width: 640px) { .bs-sg { padding: 24px 20px; font-size: 13px; } }';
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
    // по адресу страницы: в описаниях встречаются названия других вещей
    if (/sharf|gorzhetk|pov[ay]*zk|platok/.test(p)) return '';
    if (/tapochki|muli|myuli/.test(p)) return 'shoes';
    if (/perchatk|varezhk/.test(p)) return 'hands';
    if (/^\/item_acc_/.test(p)) return /shapk|ushank|kapor|chalm|boyark|panam|kubank|beret/.test(p) ? 'head' : '';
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
  var WRITE = 'Напишите нам результат, и мы подскажем размер.';
  var TEXT = {
    women: ['В таблице объемы указаны в сантиметрах.',
      'Грудь и бедра измеряйте по самым выступающим точкам, талию — по самой узкой линии.',
      'Если вы между двумя размерами, выбирайте больший.'],
    one: ['Модель представлена в одном размере — One Size.',
      'Посадка зависит от ваших параметров и от того, как вы любите носить вещи.'],
    men: ['Российский размер равен половине обхвата груди: 104 см — это 52.',
      'Часть моделей представлена в итальянских размерах. Мы поможем подобрать ваш.'],
    head: ['Измерьте обхват головы над бровями и по самой выступающей точке затылка.', WRITE],
    hands: ['Измерьте обхват ладони в самом широком месте, без большого пальца.', WRITE],
    shoes: ['Измерьте длину стопы от пятки до самого длинного пальца.', WRITE]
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
    var p = el('p'), a = el('a', 'Задать вопрос');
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
    var opt = sizeOption(box);
    if (!opt || opt.offsetParent === null) return;
    var k = kind(box, sizes(opt));
    if (!k) return;
    var b = el('button', '?', 'bs-sg-link');
    b.type = 'button';
    b.title = LINK;
    b.setAttribute('aria-label', LINK);
    b.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      var o = sizeOption(box), s = o && o.querySelector('select');
      open(kind(box, sizes(o)) || k, s ? norm(s.value) : '');   // вид вещи — в момент клика: размеры могли подгрузиться позже
    });
    // ставим только когда Тильда уже показала выбор размера; отдельной строки не добавляем (23.12.2026: она двоилась)
    var t = opt.querySelector('.js-product-edition-option-name');
    t.classList.add('bs-sg-title');
    t.parentNode.insertBefore(b, t.nextSibling);
  }

  var timer = null;
  function later() { clearTimeout(timer); timer = setTimeout(place, 200); }
  function init() {
    setTimeout(place, 1200);
    new MutationObserver(later).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
} catch (e) { if (window.console) console.warn('[blacksable] 15-size-guide:', e); }

try {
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
} catch (e) { if (window.console) console.warn('[blacksable] 16-boutiques:', e); }

try {
/* 17-tablet-menu.js — 29.12.2026. Меню на планшете (641–980 px): кнопка-«бургер», как на телефоне.
   В шапке Тильды полное меню включено от 640 px, а до 980 px оно раскрывается столбиком на белом фоне.
   Здесь на этой ширине полное меню скрыто и показано телефонное. Телефон и компьютер не меняются.
   Отключить: убрать этот файл и выпустить версию (sh tools/release.sh). */
(function () {
  if (window.__bsTabletMenuInit) return;
  window.__bsTabletMenuInit = true;

  var FULL = '#rec3704517101', PHONE = '#rec3468386801';
  var phone = document.querySelector(PHONE);
  if (!document.querySelector(FULL) || !phone) return;   // шапку пересобрали — ничего не трогаем
  function tablet() { return window.matchMedia('(min-width:641px) and (max-width:980px)').matches; }

  // Тильда включает подменю «Коллекции» только у блока, видимого на этой ширине: сообщаем ей новую границу.
  phone.setAttribute('data-screen-max', '980px');
  function submenu() {
    if (!tablet() || phone.querySelector('.t-menusub__target-link')) return;          // уже включено
    if (typeof window.t_menusub__init === 'function') window.t_menusub__init(PHONE.replace('#rec', ''));
  }

  var s = document.createElement('style');
  s.textContent = '@media screen and (min-width:641px) and (max-width:980px){' +
    FULL + '{display:none!important}' +
    PHONE + '{display:block!important;height:60px}' +
    PHONE + ' .t-menu-base__imglogo{width:142px!important;max-width:142px!important}}';
  document.head.appendChild(s);

  // Тёмная тема красит элементы один раз. Пока кнопка скрыта, её высота 0, и полоски получают цвет фона.
  function paint() {
    if (!document.documentElement.classList.contains('bsd')) return;
    if (!tablet()) return;
    [].forEach.call(document.querySelectorAll(PHONE + ' .t-menu-burger span'), function (e) {
      if (e.style.backgroundColor === 'rgb(17, 17, 17)') e.style.setProperty('background-color', 'rgb(230, 228, 224)', 'important');
    });
  }
  paint();
  [500, 1500, 4000].forEach(function (t) { setTimeout(paint, t); });
  [1500, 4000].forEach(function (t) { setTimeout(submenu, t); });   // после собственного запуска Тильды (0,5 с)
  window.addEventListener('resize', function () { setTimeout(paint, 300); setTimeout(submenu, 1200); });
})();
} catch (e) { if (window.console) console.warn('[blacksable] 17-tablet-menu:', e); }

try {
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
} catch (e) { if (window.console) console.warn('[blacksable] 18-tablet-fit:', e); }
