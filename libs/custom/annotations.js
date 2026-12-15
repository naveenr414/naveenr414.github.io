/*
 * Margin notes for annotated documents (see "Annotated documents" in site.css).
 * Each <mark class="anno"> is followed by a <span class="anno-note">; the notes are
 * numbered, copied into the margin column, and placed next to their passages.
 */
(function () {
  var wide = window.matchMedia('(min-width: 1001px)');

  document.querySelectorAll('.annotated').forEach(function (doc) {
    var col = doc.querySelector('.anno-notes');
    var items = [];

    doc.querySelectorAll('mark.anno').forEach(function (mark, i) {
      var n = i + 1;
      var note = mark.nextElementSibling;
      if (!note || !note.classList.contains('anno-note')) return;

      var num = document.createElement('sup');
      num.className = 'anno-num';
      num.textContent = n;
      mark.after(num);

      var badge = '<span class="anno-badge">' + n + '</span>';
      note.insertAdjacentHTML('afterbegin', badge);

      // On phones the note opens below its whole paragraph, so it never splits a sentence.
      var para = mark.closest('p') || mark.parentNode;
      var inline = document.createElement('div');
      inline.className = 'anno-note';
      inline.innerHTML = note.innerHTML;
      var anchor = para;
      while (anchor.nextElementSibling && anchor.nextElementSibling.classList.contains('anno-note')) {
        anchor = anchor.nextElementSibling;
      }
      anchor.after(inline);
      note.remove();
      note = inline;

      var card = document.createElement('div');
      card.className = 'anno-card';
      card.innerHTML = note.innerHTML;
      col.appendChild(card);

      function on() { mark.classList.add('active'); card.classList.add('active'); }
      function off() { mark.classList.remove('active'); card.classList.remove('active'); }
      [mark, num, card].forEach(function (el) {
        el.addEventListener('mouseenter', on);
        el.addEventListener('mouseleave', off);
      });
      [mark, num].forEach(function (el) {
        el.addEventListener('click', function () {
          if (!wide.matches) note.classList.toggle('open');
        });
      });
      items.push({ mark: mark, card: card });
    });

    // Place each note level with its passage, pushing it down if the note above runs long.
    function layout() {
      if (!wide.matches) { col.style.minHeight = ''; return; }
      var top0 = col.getBoundingClientRect().top;
      var y = 0;
      items.forEach(function (it) {
        var t = Math.max(it.mark.getBoundingClientRect().top - top0 - 10, y);
        it.card.style.top = t + 'px';
        y = t + it.card.offsetHeight + 10;
      });
      col.style.minHeight = y + 'px';
    }
    layout();
    window.addEventListener('resize', layout);
    window.addEventListener('load', layout);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  });
})();
