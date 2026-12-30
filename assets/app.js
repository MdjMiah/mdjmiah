// MdjMiah Developer Hub — shared script
// Theme toggle, mobile nav, active-nav fallback, header shadow, reveal-on-scroll.
// Everything degrades gracefully: no-JS pages remain fully visible and usable.
(function () {
  var saved = null;
  try { saved = localStorage.getItem('mdjmiah-theme'); } catch (e) {}
  if (saved) {
    document.documentElement.setAttribute('data-theme', saved);
  } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }

  document.addEventListener('DOMContentLoaded', function () {
    /* Theme toggle */
    var btn = document.querySelector('.theme-btn');
    var ICON_MOON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" style="display:block;margin:auto"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>';
    var ICON_SUN = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" style="display:block;margin:auto"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
    function paint() {
      if (btn) btn.innerHTML =
        document.documentElement.getAttribute('data-theme') === 'dark' ? ICON_SUN : ICON_MOON;
    }
    paint();
    if (btn) btn.addEventListener('click', function () {
      var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('mdjmiah-theme', next); } catch (e) {}
      paint();
    });

    /* Mobile nav: toggle, close on link click / Escape */
    var menu = document.querySelector('.menu-btn');
    var links = document.querySelector('.nav-links');
    function closeMenu() {
      if (links) links.classList.remove('open');
      if (menu) menu.setAttribute('aria-expanded', 'false');
    }
    if (menu && links) {
      menu.addEventListener('click', function () {
        var open = links.classList.toggle('open');
        menu.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      links.addEventListener('click', function (e) {
        if (e.target.closest('a')) closeMenu();
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeMenu();
      });
    }

    /* Active nav fallback (only if the page did not mark one) */
    if (links && !links.querySelector('a.active')) {
      var path = location.pathname.replace(/index\.html$/, '');
      links.querySelectorAll('a').forEach(function (a) {
        try {
          var href = new URL(a.getAttribute('href'), location.href).pathname
            .replace(/index\.html$/, '');
          if (href === path) a.classList.add('active');
        } catch (e) {}
      });
    }

    /* Header shadow after scroll */
    var header = document.querySelector('.site-header');
    if (header) {
      var onScroll = function () {
        header.classList.toggle('scrolled', window.scrollY > 8);
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    /* Reveal on scroll (skipped for reduced-motion; content visible without JS) */
    var reduce = window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduce && 'IntersectionObserver' in window) {
      var targets = document.querySelectorAll('.card, .app-card, .section-head, .stat');
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add('in');
            io.unobserve(en.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
      targets.forEach(function (el, i) {
        el.classList.add('reveal');
        el.style.transitionDelay = (i % 4) * 60 + 'ms';
        io.observe(el);
      });
      /* Safety: never leave anything hidden */
      setTimeout(function () {
        document.querySelectorAll('.reveal:not(.in)').forEach(function (el) {
          var r = el.getBoundingClientRect();
          if (r.top < window.innerHeight) el.classList.add('in');
        });
      }, 1600);
    }

    var year = document.querySelector('[data-year]');
    if (year) year.textContent = new Date().getFullYear();
  });
})();
