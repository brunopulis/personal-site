(function () {
  'use strict';

  const filter = document.querySelector('[data-bookshelf-filter]');
  if (!filter) return;

  const radios = Array.from(filter.querySelectorAll('input[type="radio"]'));
  const books = Array.from(document.querySelectorAll('[data-bookshelf-book]'));
  const years = Array.from(document.querySelectorAll('[data-year]'));
  const status = document.querySelector('[data-bookshelf-status]');
  if (!radios.length || !books.length) return;

  function applyFilter(value) {
    const showAll = value === 'todos';
    const selected = radios.find(radio => radio.value === value);
    const label = selected && selected.dataset.label ? selected.dataset.label : value;

    books.forEach(book => {
      const categories = book.dataset.category ? book.dataset.category.split(/\s+/).filter(Boolean) : [];
      book.hidden = !showAll && !categories.includes(value);
    });

    years.forEach(year => {
      const visibleBooks = Array.from(year.querySelectorAll('[data-bookshelf-book]')).filter(
        book => !book.hidden
      );
      year.hidden = visibleBooks.length === 0;

      const count = year.querySelector('[data-bookshelf-year-count]');
      if (count) {
        count.textContent = `${visibleBooks.length} ${visibleBooks.length === 1 ? 'livro' : 'livros'}`;
      }
    });

    const visible = books.filter(book => !book.hidden).length;
    if (status) {
      if (visible === 0) {
        status.textContent = 'Nenhum livro neste assunto';
      } else if (showAll) {
        status.textContent = `${books.length} ${books.length === 1 ? 'livro' : 'livros'} no acervo`;
      } else {
        status.textContent = `${visible} ${visible === 1 ? 'livro' : 'livros'} em ${label}`;
      }
    }

    const url = showAll
      ? window.location.pathname
      : window.location.pathname + '?categoria=' + encodeURIComponent(value);
    history.replaceState(null, '', url);
  }

  radios.forEach(radio => {
    radio.addEventListener('change', () => applyFilter(radio.value));
  });

  const params = new URLSearchParams(window.location.search);
  const requested = params.get('categoria');
  const initial = requested && radios.some(radio => radio.value === requested) ? requested : 'todos';
  const initialRadio = radios.find(radio => radio.value === initial);

  if (initialRadio) {
    initialRadio.checked = true;
  }

  applyFilter(initial);
})();
