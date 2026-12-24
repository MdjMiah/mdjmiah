// MdjMiah Developer Hub — homepage tutorial search + category filter
(function () {
  "use strict";
  /* Tutorial search + category filter */
  var cards = Array.prototype.slice.call(document.querySelectorAll('.tut-card-item'));
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var tutSearch = document.getElementById('tutSearch');
  var heroSearch = document.getElementById('heroSearch');
  var emptyState = document.getElementById('emptyState');
  var emptyTitle = document.getElementById('emptyTitle');
  var emptyText = document.getElementById('emptyText');
  var activeCategory = 'all';

  function applyFilter(){
    var q = tutSearch.value.trim().toLowerCase();
    var visible = 0;
    cards.forEach(function(card){
      var matchCat = activeCategory === 'all' || card.getAttribute('data-category') === activeCategory;
      var matchText = !q || card.getAttribute('data-search').indexOf(q) !== -1 ||
        card.textContent.toLowerCase().indexOf(q) !== -1;
      var show = matchCat && matchText;
      card.hidden = !show;
      if(show) visible++;
    });
    if(visible === 0){
      if(q){
        emptyTitle.textContent = 'No tutorials match \u201C' + tutSearch.value.trim() + '\u201D';
        emptyText.textContent = 'Try a different word — for example \u201CPlay Store\u201D, \u201CFlow\u201D or \u201Cthumbnail\u201D.';
      } else {
        emptyTitle.textContent = 'No ' + activeCategory + ' tutorials yet';
        emptyText.textContent = 'There are no ' + activeCategory + ' tutorials published yet. New guides are added as I build and learn.';
      }
      emptyState.classList.add('show');
    } else {
      emptyState.classList.remove('show');
    }
  }

  chips.forEach(function(chip){
    chip.addEventListener('click', function(){
      chips.forEach(function(c){ c.classList.remove('active'); });
      chip.classList.add('active');
      activeCategory = chip.getAttribute('data-filter');
      applyFilter();
    });
  });

  tutSearch.addEventListener('input', function(){
    heroSearch.value = tutSearch.value;
    applyFilter();
  });
  heroSearch.addEventListener('input', function(){
    tutSearch.value = heroSearch.value;
    applyFilter();
  });

  document.getElementById('heroSearchForm').addEventListener('submit', function(e){
    e.preventDefault();
    applyFilter();
    document.getElementById('tutorials').scrollIntoView({behavior:'smooth', block:'start'});
  });

  document.getElementById('resetFilter').addEventListener('click', function(){
    tutSearch.value = '';
    heroSearch.value = '';
    activeCategory = 'all';
    chips.forEach(function(c){ c.classList.toggle('active', c.getAttribute('data-filter') === 'all'); });
    applyFilter();
  });
})();
