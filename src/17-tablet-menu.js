/* 17-tablet-menu.js — 29.12.2026. Меню на планшете (641–980 px): кнопка-«бургер», как на телефоне.
   В шапке Тильды полное меню включено от 640 px, а до 980 px оно раскрывается столбиком на белом фоне.
   Здесь на этой ширине полное меню скрыто и показано телефонное. Телефон и компьютер не меняются.
   Отключить: убрать этот файл и выпустить версию (sh tools/release.sh). */
(function () {
  if (window.__bsTabletMenuInit) return;
  window.__bsTabletMenuInit = true;

  var FULL = '#rec3704517101', PHONE = '#rec3468386801';
  if (!document.querySelector(FULL) || !document.querySelector(PHONE)) return;   // шапку пересобрали — ничего не трогаем

  var s = document.createElement('style');
  s.textContent = '@media screen and (min-width:641px) and (max-width:980px){' +
    FULL + '{display:none!important}' +
    PHONE + '{display:block!important;height:60px}' +
    PHONE + ' .t-menu-base__imglogo{width:142px!important;max-width:142px!important}}';
  document.head.appendChild(s);

  // Тёмная тема красит элементы один раз. Пока кнопка скрыта, её высота 0, и полоски получают цвет фона.
  function paint() {
    if (!document.documentElement.classList.contains('bsd')) return;
    if (!window.matchMedia('(min-width:641px) and (max-width:980px)').matches) return;
    [].forEach.call(document.querySelectorAll(PHONE + ' .t-menu-burger span'), function (e) {
      if (e.style.backgroundColor === 'rgb(17, 17, 17)') e.style.setProperty('background-color', 'rgb(230, 228, 224)', 'important');
    });
  }
  paint();
  [500, 1500, 4000].forEach(function (t) { setTimeout(paint, t); });
  window.addEventListener('resize', function () { setTimeout(paint, 300); });
})();
