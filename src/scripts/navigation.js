// An HTML prefetch alone does not download the next page's opening photograph.
// Let the browser select the right resolution and decode it before the DOM swap.
function preparePhoto(img) {
  const photo = new Image();
  if (img.sizes) photo.sizes = img.sizes;
  if (img.srcset) photo.srcset = img.srcset;
  photo.src = img.src;
  return photo.decode();
}

document.addEventListener('astro:before-preparation', (event) => {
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
  if (event.navigationType !== 'push' || event.to.hash || event.to.pathname === event.from.pathname) return;
  event.newDocument.querySelector('.content.com')?.classList.add('page-enter');
});
