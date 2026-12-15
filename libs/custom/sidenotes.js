/*
 * Sidenotes for blog posts.
 *
 * Two ways to write a note:
 *   1. In HTML:      ...some claim.<span class="sidenote">The note text.</span> More text...
 *   2. In Markdown:  ...some claim.[^1]     and later     [^1]: The note text.
 *
 * Notes are numbered in order and shown in the right margin on wide screens.
 * On narrower screens, the number is clickable and opens the note inline.
 * <span class="marginnote">…</span> gives an unnumbered margin note.
 */
(function () {
  var body = document.querySelector('.post-body');
  if (!body) return;

  // 1. Convert Markdown (kramdown) footnotes into sidenotes.
  var footnoteBlock = body.querySelector('.footnotes');
  if (footnoteBlock) {
    body.querySelectorAll('sup[role="doc-noteref"], sup[id^="fnref"]').forEach(function (sup) {
      var link = sup.querySelector('a[href^="#fn"]');
      if (!link) return;
      var item = document.getElementById(decodeURIComponent(link.getAttribute('href').slice(1)));
      if (!item) return;
      var clone = item.cloneNode(true);
      clone.querySelectorAll('.reversefootnote, [role="doc-backlink"]').forEach(function (a) { a.remove(); });
      var note = document.createElement('span');
      note.className = 'sidenote';
      // Flatten paragraphs so the note can live inside the surrounding paragraph.
      var parts = [];
      clone.querySelectorAll('p').forEach(function (p) { parts.push(p.innerHTML.trim()); });
      note.innerHTML = parts.length ? parts.join(' ') : clone.innerHTML.trim();
      sup.replaceWith(note);
    });
    footnoteBlock.remove();
  }

  // 2. Number every sidenote and add a clickable reference mark.
  body.querySelectorAll('.sidenote').forEach(function (note, i) {
    var n = i + 1;
    var id = 'sn-' + n;
    note.id = id;

    var num = document.createElement('span');
    num.className = 'sn-num';
    num.textContent = n;
    note.insertBefore(num, note.firstChild);

    var ref = document.createElement('sup');
    ref.className = 'sn-ref';
    ref.textContent = n;
    ref.setAttribute('role', 'button');
    ref.setAttribute('tabindex', '0');
    ref.setAttribute('aria-controls', id);
    ref.setAttribute('aria-label', 'Note ' + n);
    note.parentNode.insertBefore(ref, note);

    function toggle() {
      note.classList.toggle('open');
      // On wide screens the note is already visible; briefly highlight it instead.
      note.classList.add('flash');
      setTimeout(function () { note.classList.remove('flash'); }, 900);
    }
    ref.addEventListener('click', toggle);
    ref.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
  });
})();
