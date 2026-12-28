// Shared by the network views and the international profiles.
(() => {
  'use strict';
  const menu = document.getElementById('main-nav');
  const toggle = document.querySelector('.menu-toggle');
  const more = menu.querySelector('.more-nav');
  const openLabel = toggle.getAttribute('aria-label');
  const closeLabel = {en:'Close main menu', ar:'إغلاق القائمة الرئيسية', fa:'بستن منوی اصلی'}[document.documentElement.lang];

  function toggleMenu(open) {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? closeLabel : openLabel);
    if (!open) more.open = false;
  }
  function syncLinks() {
    toggleMenu(false);
    for (const link of document.querySelectorAll('[data-lang]')) link.hash = location.hash;
  }
  toggle.addEventListener('click', () => toggleMenu(!menu.classList.contains('open')));
  document.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (link || !more.contains(event.target)) more.open = false;
    if (!toggle.contains(event.target) && (link || !menu.contains(event.target))) toggleMenu(false);
  });
  menu.addEventListener('focusout', event => {
    if (!more.contains(event.relatedTarget)) more.open = false;
    if (!menu.contains(event.relatedTarget) && !toggle.contains(event.relatedTarget)) toggleMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (more.open) {
      more.open = false;
      more.querySelector('summary').focus();
    } else if (menu.classList.contains('open')) {
      toggleMenu(false);
      toggle.focus();
    } else return;
    event.preventDefault();
  });
  addEventListener('hashchange', syncLinks);
  syncLinks();
})();
