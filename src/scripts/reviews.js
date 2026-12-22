export function initReviews(signal) {
  const grid = document.querySelector('.masonry-grid');

  if (grid) {
    // Keep the original row order. The width comes from the responsive
    // col-sm-6 / col-lg-4 classes and includes the gutters between cards.
    const cards = [...grid.querySelectorAll('.masonry-item')];
    const more = document.querySelector('[data-more-reviews]');
    const extra = document.getElementById('more-reviews');

    function layout() {
      if (!cards.length) return;
      const width = parseFloat(getComputedStyle(cards[0]).width);
      const gridWidth = parseFloat(getComputedStyle(grid).width);
      if (!width || !gridWidth) return;
      const columns = Math.max(1, Math.round(gridWidth / width));
      const bottom = Array(columns).fill(0);
      const gap = parseFloat(getComputedStyle(cards[0]).marginTop);
      const heights = cards.map((card) => card.getBoundingClientRect().height + gap);
      cards.forEach((card, index) => {
        const col = index % columns;
        card.style.left = ((col * width) / gridWidth) * 100 + '%';
        card.style.top = bottom[col] + 'px';
        card.classList.add('rendered');
        bottom[col] += heights[index];
      });
      grid.style.height = Math.max(...bottom) + 'px';
      grid.classList.add('positioned');
    }

    const observer = new ResizeObserver(layout);
    signal.addEventListener('abort', () => observer.disconnect(), { once: true });
    cards.forEach((card) => observer.observe(card));

    function expand() {
      const added = [...extra.content.querySelectorAll('.masonry-item')];
      cards.push(...added);
      grid.append(extra.content);
      added.forEach((card) => observer.observe(card));
      more.closest('.d-flex').remove();
      layout();
    }

    const expanded = history.state?.reviewsExpanded || new URLSearchParams(location.search).get('loadRest') === '1';
    if (more && extra && expanded) {
      expand();
    } else {
      layout();
      more?.addEventListener(
        'click',
        (event) => {
          event.preventDefault();
          const position = window.scrollY;
          expand();
          history.replaceState({ ...history.state, reviewsExpanded: true }, '');
          // Compensate for scroll anchoring if the browser followed a later section.
          if (window.scrollY !== position) window.scrollTo({ top: position, behavior: 'instant' });
        },
        { once: true },
      );
    }
  }

  for (const field of document.querySelectorAll('.js-review-stars')) {
    const input = field.querySelector('.js-review-stars-input');
    const stars = field.querySelectorAll('[data-value]');
    for (const star of stars) {
      star.setAttribute('role', 'button');
      star.setAttribute('aria-label', star.dataset.value + ' z 5');
      star.setAttribute('tabindex', '0');
      function select() {
        input.value = star.dataset.value;
        for (const icon of stars) {
          icon.classList.toggle('active', Number(icon.dataset.value) <= Number(input.value));
          icon.setAttribute('aria-pressed', String(icon === star));
        }
        input.dispatchEvent(new Event('change', { bubbles: true }));
      }
      star.addEventListener('click', select);
      star.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          select();
        }
      });
    }
  }
}
