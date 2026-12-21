document.querySelectorAll('[data-filter]').forEach(button => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    let visible = 0;
    document.querySelectorAll('[data-cat]').forEach(card => {
      card.hidden = filter !== 'all' && !card.dataset.cat.split(' ').includes(filter);
      if (!card.hidden) visible++;
    });
    const message = document.querySelector('#empty-note');
    if (message) message.classList.toggle('show', visible === 0);
  });
});
