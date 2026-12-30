/*
 * Automatic Table of Contents for MdjMiah guide/blog posts.
 *
 * HOW TO USE IN A FUTURE POST (no hand-built TOC needed):
 *   1. Write the post with the usual structure:
 *        <div class="post-layout">
 *          <article class="prose" data-auto-toc="article">
 *            <h2>First section</h2> ...
 *            <h2>Second section</h2> ...
 *          </article>
 *        </div>
 *      (The sidebar + mobile TOC containers are created automatically
 *       if they are missing; existing manual TOC markup is reused and
 *       its list is replaced, so it also works as a no-JS fallback.)
 *   2. Add this one line before </body>:
 *        <script src="../assets/toc.js?v=1" defer></script>
 *   3. Done. Every <h2> inside the article becomes a TOC entry.
 *      - Headings without an id get one automatically (Bengali-safe slug).
 *      - To keep a heading OUT of the TOC, add data-toc-ignore to it,
 *        e.g. <h2 data-toc-ignore>আরও tutorial</h2>
 *      - Optional: data-toc-title="..." on the article changes the
 *        TOC heading (default: "এই গাইডে যা যা আছে").
 */
(function () {
  'use strict';

  var DEFAULT_TITLE = 'এই গাইডে যা যা আছে';
  var LIST_ICON =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" ' +
    'stroke="currentColor" stroke-width="2" stroke-linecap="round" ' +
    'aria-hidden="true"><path d="M8 6h13M8 12h13M8 18h13' +
    'M3.5 6h.01M3.5 12h.01M3.5 18h.01"/></svg>';

  function slugify(text, index) {
    var slug = text
      .toLowerCase()
      .trim()
      .replace(/[^\p{L}\p{M}\p{N}\s-]/gu, '')
      .replace(/[\s_]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '');
    return slug || 'section-' + (index + 1);
  }

  function uniqueId(base) {
    var id = base;
    var n = 2;
    while (document.getElementById(id)) {
      id = base + '-' + n;
      n += 1;
    }
    return id;
  }

  function headingText(h) {
    return h.textContent.replace(/\s+/g, ' ').trim();
  }

  function buildList(items) {
    var ol = document.createElement('ol');
    items.forEach(function (item) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = '#' + item.id;
      a.textContent = item.text;
      li.appendChild(a);
      ol.appendChild(li);
    });
    return ol;
  }

  function fillContainer(container, items, title, isMobile) {
    // Reuse existing manual markup (progressive enhancement): keep the
    // heading/summary, replace only the list so nothing is duplicated.
    var oldList = container.querySelector('ol, ul');
    var list = buildList(items);
    if (oldList) {
      oldList.replaceWith(list);
    } else {
      container.appendChild(list);
    }
    if (isMobile) {
      if (!container.querySelector('summary')) {
        var summary = document.createElement('summary');
        summary.innerHTML = LIST_ICON;
        summary.appendChild(document.createTextNode(title));
        container.insertBefore(summary, container.firstChild);
      }
    } else if (!container.querySelector('h2')) {
      var h2 = document.createElement('h2');
      h2.textContent = title;
      container.insertBefore(h2, container.firstChild);
    }
  }

  function init() {
    var article =
      document.querySelector('[data-auto-toc="article"]') ||
      document.querySelector('.post-layout article.prose') ||
      document.querySelector('article.prose') ||
      document.querySelector('article');
    if (!article) return;

    var headings = Array.prototype.slice
      .call(article.querySelectorAll('h2'))
      .filter(function (h) {
        if (h.hasAttribute('data-toc-ignore')) return false;
        if (h.closest('.toc, .toc-sidebar, .toc-mobile, details, aside')) return false;
        if (h.closest('.related-grid')) return false;
        return headingText(h).length > 0;
      });
    if (!headings.length) return;

    var items = headings.map(function (h, i) {
      if (!h.id) h.id = uniqueId(slugify(headingText(h), i));
      if (!h.style.scrollMarginTop) h.style.scrollMarginTop = '96px';
      return { id: h.id, text: headingText(h), el: h };
    });

    var title = article.getAttribute('data-toc-title') || DEFAULT_TITLE;
    var layout = article.closest('.post-layout') || article.parentElement;

    // Desktop sidebar (create if the post does not have one yet).
    var sidebar =
      document.querySelector('[data-auto-toc="sidebar"]') ||
      document.querySelector('.toc-sidebar');
    if (!sidebar) {
      sidebar = document.createElement('aside');
      sidebar.className = 'toc-sidebar';
      sidebar.setAttribute('data-auto-toc', 'sidebar');
      layout.insertBefore(sidebar, article);
    }
    var nav = sidebar.querySelector('nav.toc, .toc');
    if (!nav) {
      nav = document.createElement('nav');
      nav.className = 'toc';
      nav.setAttribute('aria-label', 'সূচিপত্র');
      sidebar.appendChild(nav);
    }
    fillContainer(nav, items, title, false);

    // Mobile collapsible TOC (create at top of article if missing).
    var mobile =
      document.querySelector('[data-auto-toc="mobile"]') ||
      article.querySelector('.toc-mobile');
    if (!mobile) {
      mobile = document.createElement('details');
      mobile.className = 'toc toc-mobile';
      mobile.setAttribute('data-auto-toc', 'mobile');
      article.insertBefore(mobile, article.firstChild);
    }
    fillContainer(mobile, items, title, true);

    // Scroll-spy: highlight the section currently being read.
    var links = Array.prototype.slice.call(
      sidebar.querySelectorAll('.toc a[href^="#"]')
    );
    if (!links.length || !('IntersectionObserver' in window)) return;
    var map = {};
    links.forEach(function (a) {
      map[a.getAttribute('href').slice(1)] = a;
    });
    function setActive(id) {
      links.forEach(function (a) {
        a.classList.toggle('active', a === map[id]);
      });
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: '-15% 0px -70% 0px', threshold: 0 }
    );
    items.forEach(function (item) {
      io.observe(item.el);
    });
    setActive(items[0].id);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
