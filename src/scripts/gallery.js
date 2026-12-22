export function openGallery(link) {
  if (document.querySelector('dialog.lg-container')) return;
  const links = [...document.querySelectorAll('a.lightbox')]
    .filter(item => item.dataset.gallery === link.dataset.gallery);
  const dialog = document.createElement('dialog');
  dialog.tabIndex = -1;
  dialog.className = 'lg-container lg-show lg-show-in';
  dialog.setAttribute('aria-label', 'Fotogalerie');
  dialog.innerHTML = `
    <div class="lg-backdrop in"></div>
    <div class="lg-outer lg-has-thumb lg-grab lg-components-open lg-visible">
      <div class="lg-toolbar lg-group">
        <button type="button" class="lg-close lg-icon" aria-label="Zavřít"></button>
        <div class="lg-counter" role="status" aria-live="polite"></div>
        <button type="button" class="lg-zoom-in lg-icon" aria-label="Změnit přiblížení"></button>
        <button type="button" class="lg-fullscreen lg-icon" aria-label="Celá obrazovka"></button>
        <button type="button" class="lg-rotate-right lg-icon" aria-label="Otočit doprava"></button>
      </div>
      <div class="lg-content">
        <div class="lg-img-wrap">
          <img class="lg-object lg-image" draggable="false" alt="">
        </div>
        <button type="button" class="lg-prev lg-icon" aria-label="Předchozí"></button>
        <button type="button" class="lg-next lg-icon" aria-label="Další"></button>
      </div>
      <div class="lg-components">
        <div class="lg-sub-html"></div>
        <div class="lg-thumb-outer lg-thumb-align-middle">
          <div class="lg-thumb lg-group"></div>
        </div>
      </div>
    </div>`;
  const get = selector => dialog.querySelector(selector);
  const frame = get('.lg-outer');
  const content = get('.lg-content');
  const stage = get('.lg-img-wrap');
  const image = get('.lg-image');
  const thumbs = get('.lg-thumb');
  const zoom = get('.lg-zoom-in');
  const fullscreen = get('.lg-fullscreen');
  let index, angle, scale, x, y, drag;

  frame.classList.toggle('lg-single-item', links.length === 1);
  thumbs.style.width = links.length * 104 + 'px';
  links.forEach((item, i) => {
    const preview = item.querySelector('img');
    const thumb = document.createElement('button');
    thumb.type = 'button';
    thumb.className = 'lg-thumb-item';
    thumb.setAttribute('aria-label', 'Fotografie ' + (i + 1));
    const img = new Image();
    img.src = preview.currentSrc.startsWith('data:') ? preview.src : preview.currentSrc || preview.src;
    img.alt = '';
    thumb.append(img);
    thumb.addEventListener('click', () => show(i));
    thumbs.append(thumb);
  });

  function transform() {
    const rotated = angle % 180 !== 0;
    const width = rotated ? image.height : image.width;
    const height = rotated ? image.width : image.height;
    const fit = Math.min(1, stage.clientWidth / width, stage.clientHeight / height);
    const factor = scale === 1 ? fit : scale;
    const limitX = Math.max(0, (width * factor - stage.clientWidth) / 2);
    const limitY = Math.max(0, (height * factor - stage.clientHeight) / 2);
    x = Math.max(-limitX, Math.min(x, limitX));
    y = Math.max(-limitY, Math.min(y, limitY));
    image.style.transform = `translate(${x}px, ${y}px) rotate(${angle}deg) scale(${factor})`;
    frame.classList.toggle('lg-zoomed', scale !== 1);
    zoom.classList.toggle('lg-zoom-out', scale !== 1);
  }

  function show(next) {
    index = (next + links.length) % links.length;
    const item = links[index];
    angle = x = y = 0;
    scale = 1;
    image.src = item.href;
    image.alt = item.querySelector('img').alt;
    const caption = get('.lg-sub-html');
    caption.textContent = item.title || image.alt;
    caption.classList.toggle('lg-empty-html', !caption.textContent);
    get('.lg-counter').textContent = (index + 1) + ' / ' + links.length;
    thumbs.querySelector('.active')?.classList.remove('active');
    const active = thumbs.children[index];
    active.classList.add('active');
    active.scrollIntoView({ block: 'nearest', inline: 'center' });
    transform();
  }

  function toggleZoom() {
    scale = scale === 1 ? Math.max(2, image.naturalWidth / image.width) : 1;
    transform();
  }
  zoom.onclick = toggleZoom;
  image.ondblclick = toggleZoom;
  image.onload = transform;
  get('.lg-rotate-right').onclick = () => { angle += 90; transform(); };
  get('.lg-close').onclick = () => dialog.close();
  get('.lg-prev').onclick = () => show(index - 1);
  get('.lg-next').onclick = () => show(index + 1);
  dialog.onkeydown = event => {
    if (event.key === 'ArrowLeft') show(index - 1);
    if (event.key === 'ArrowRight') show(index + 1);
  };

  // The dialog stays in the top layer. Fullscreen the document underneath it.
  fullscreen.hidden = !document.fullscreenEnabled;
  const wasFullscreen = document.fullscreenElement;
  fullscreen.onclick = () => document.fullscreenElement
    ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  function markFullscreen() {
    frame.classList.toggle('lg-fullscreen-on', !!document.fullscreenElement);
  }
  document.addEventListener('fullscreenchange', markFullscreen);

  stage.onpointerdown = event => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = { startX: event.clientX, startY: event.clientY, x, y, outside: event.target === stage };
    event.target.setPointerCapture(event.pointerId);
  };
  stage.onpointermove = event => {
    if (!event.isPrimary || !drag || scale === 1) return;
    x = drag.x + event.clientX - drag.startX;
    y = drag.y + event.clientY - drag.startY;
    transform();
  };
  stage.onpointercancel = () => { drag = null; };
  stage.onpointerup = event => {
    if (!event.isPrimary || !drag) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (scale === 1 && Math.abs(dx) > Math.max(40, Math.abs(dy))) show(index + (dx > 0 ? -1 : 1));
    else if (scale === 1 && (Math.abs(dy) > 90 || drag.outside)) dialog.close();
    drag = null;
  };

  const resize = new ResizeObserver(() => {
    content.style.top = get('.lg-toolbar').offsetHeight + 'px';
    content.style.bottom = get('.lg-components').offsetHeight + 'px';
    transform();
  });
  const root = document.documentElement;
  const previousOverflow = root.style.overflow;
  dialog.onclose = () => {
    resize.disconnect();
    document.removeEventListener('fullscreenchange', markFullscreen);
    if (document.fullscreenElement && !wasFullscreen) document.exitFullscreen();
    dialog.remove();
    root.style.removeProperty('--bs-sideOffset');
    root.style.overflow = previousOverflow;
    link.focus({ preventScroll: true });
  };
  root.style.setProperty('--bs-sideOffset', 'var(--bs-scrollbar)');
  root.style.overflow = 'hidden';
  document.body.append(dialog);
  dialog.showModal();
  dialog.focus({ preventScroll: true });
  show(links.indexOf(link));
  resize.observe(get('.lg-components'));
  resize.observe(get('.lg-toolbar'));
  resize.observe(stage);
}
