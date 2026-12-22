// An HTML prefetch alone does not download the next page's opening photograph.
// Let the browser select the right resolution and decode it before the DOM swap.
function preparePhoto(img) {
  const photo = new Image();
  if (img.sizes) photo.sizes = img.sizes;
  if (img.srcset) photo.srcset = img.srcset;
  photo.src = img.src;
  return photo.decode();
}

// Prepare just the hovered destination alongside Astro's HTML prefetch.
// Do not download pictures for a passing pointer or on a metered connection.
const hints = JSON.parse(document.getElementById('menu-images')?.textContent || '{}');
const warmed = new Set();
let hoverTimer;
document.addEventListener('pointerover', (event) => {
  if (event.pointerType !== 'mouse') return;
  const a = event.target.closest('#navbar-container a[href]');
  if (!a || !hints[a.pathname] || a.pathname === location.pathname || warmed.has(a.pathname)) return;
  const connection = navigator.connection;
  if (connection?.saveData || /2g/.test(connection?.effectiveType)) return;
  clearTimeout(hoverTimer);
  hoverTimer = setTimeout(() => {
    if (!a.matches(':hover')) return;
    warmed.add(a.pathname);
    Promise.allSettled(hints[a.pathname].map(preparePhoto));
  }, 100);
});

document.addEventListener('astro:before-preparation', (event) => {
  const choice = event.sourceElement?.closest('#mobileMenu a[href]');
  if (choice) {
    choice.setAttribute('aria-busy', 'true');
    event.signal.addEventListener('abort', () => choice.removeAttribute('aria-busy'), { once: true });
  }
  const load = event.loader;
  event.loader = async () => {
    await load();
    if (event.defaultPrevented || event.signal.aborted || event.newDocument === document) return;

    const images = event.newDocument.querySelectorAll('.content img[loading="eager"]');
    if (!images.length) return;
    // Keep navigation responsive even if a photo fails or the network stalls.
    const decoded = Promise.allSettled(Array.from(images, preparePhoto));
    await Promise.race([decoded, new Promise((resolve) => setTimeout(resolve, 350))]);
  };
});

// Only animate a new destination. Keep the header, anchored links and the
// restored scroll position on Back/Forward completely still.
document.addEventListener('astro:before-swap', (event) => {
  // The menu itself is the outgoing layer. Reveal a stationary destination
  // beneath it, including when a submenu is expanded or scrolled.
  if (document.querySelector('#mobileMenu:is(.show, .showing):not(.hiding)')) {
    event.newDocument.querySelector('.js-mobileMenu')?.classList.add('menu-return');
    return;
  }
  if (event.navigationType !== 'push' || event.to.hash || event.to.pathname === event.from.pathname) return;
  event.newDocument.querySelector('.content.com')?.classList.add('page-enter');
});
