// Quotes page: live search and a "random quote" button.
(function () {
  const input = document.getElementById('quotes-filter');
  const randomBtn = document.getElementById('quotes-random');
  const empty = document.getElementById('quotes-empty');
  const books = [...document.querySelectorAll('.quote-book')];
  const chips = [...document.querySelectorAll('.quotes-index a')];
  if (!input || !books.length) return;

  // Keep each quote's original paragraph text so highlights can be undone.
  const quotes = books.flatMap(book => {
    const head = book.querySelector('.quote-book-head').textContent.toLowerCase();
    return [...book.querySelectorAll('.quote')].map(el => ({
      el, book, head,
      paras: [...el.querySelectorAll('p')].map(p => ({ p, text: p.textContent })),
    }));
  });

  const escapeHtml = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  function filter() {
    const term = input.value.trim().toLowerCase();
    const visibleBooks = new Set();

    for (const q of quotes) {
      const body = q.paras.map(x => x.text).join(' ').toLowerCase();
      const show = !term || q.head.includes(term) || body.includes(term);
      q.el.hidden = !show;
      if (show) visibleBooks.add(q.book);
      for (const { p, text } of q.paras) {
        p.innerHTML = term && body.includes(term)
          ? escapeHtml(text).replace(new RegExp(escapeRe(escapeHtml(term)), 'gi'), m => `<mark>${m}</mark>`)
          : escapeHtml(text);
      }
    }
    for (const b of books) b.hidden = !visibleBooks.has(b);
    for (const c of chips) c.hidden = !visibleBooks.has(document.getElementById(c.dataset.book));
    empty.hidden = visibleBooks.size > 0;
  }

  let timer;
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(filter, 120); });

  randomBtn.addEventListener('click', () => {
    if (input.value) { input.value = ''; filter(); }
    document.querySelectorAll('.quote.is-picked').forEach(el => el.classList.remove('is-picked'));
    const pick = quotes[Math.floor(Math.random() * quotes.length)].el;
    pick.classList.add('is-picked');
    pick.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
})();
