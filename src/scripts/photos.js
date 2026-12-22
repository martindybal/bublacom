// Hidden panels are close enough to the viewport for loading="lazy" to fetch
// their photos straight away, even on mobile where the desktop menu never opens.
function initPanels(signal) {
  for (const template of document.querySelectorAll('template[data-panel-photo]')) {
    const panel = template.closest('.offcanvas');
    const trigger = document.querySelector(`[data-bs-target="#${panel.id}"]`);
    const load = () => template.replaceWith(template.content);
    panel.addEventListener('show.bs.offcanvas', load, { once: true, signal });
    trigger?.addEventListener('pointerenter', load, { once: true, signal });
    trigger?.addEventListener('focus', load, { once: true, signal });
  }
}

export function initPhotos(signal) {
  initPanels(signal);
  const sources = document.querySelectorAll('source[data-deferred-photo]');
  if (!sources.length) return;
  if (!('IntersectionObserver' in window)) {
    for (const source of sources) source.remove();
    return;
  }

  // Reveal the original src/srcset before the visitor reaches the section.
  // Release a whole slider together. Native lazy loading then handles its
  // horizontal slides and every thumbnail is available to the lightbox.
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      const container = target instanceof HTMLImageElement ? target.parentElement : target;
      container.querySelectorAll('source[data-deferred-photo]').forEach(source => source.remove());
    }
  }, { rootMargin: '640px 0px' });
  for (const source of sources) {
    observer.observe(source.closest('.swiper-cards__gallery') ?? source.nextElementSibling);
  }
  signal.addEventListener('abort', () => observer.disconnect(), { once: true });
}
