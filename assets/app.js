// MdjMiah Developer Hub — shared script (theme toggle + mobile nav)
(function () {
  var saved = null;
  try { saved = localStorage.getItem('mdjmiah-theme'); } catch (e) {}
  if (saved === 'dark' || saved === 'light') {
    document.documentElement.setAttribute('data-theme', saved);
  } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }

  document.addEventListener('DOMContentLoaded', function () {
    var btn = document.querySelector('.theme-btn');
    function paint() {
      if (!btn) return;
      var dark = document.documentElement.getAttribute('data-theme') === 'dark';
      // Homepage button holds SVG sun/moon icons — never overwrite them with text.
      if (!btn.querySelector('svg')) btn.textContent = dark ? '☀️' : '🌙';
      btn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    }
    paint();
    if (btn) btn.addEventListener('click', function () {
      var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('mdjmiah-theme', next); } catch (e) {}
      paint();
    });

    var menu = document.querySelector('.menu-btn');
    var links = document.querySelector('.nav-links');
    if (menu && links) menu.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      menu.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    var year = document.querySelector('[data-year]');
    if (year) year.textContent = new Date().getFullYear();
  });
})();
