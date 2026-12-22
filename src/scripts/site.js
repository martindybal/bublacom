import 'bootstrap/js/dist/collapse';
import 'bootstrap/js/dist/modal';
import Offcanvas from 'bootstrap/js/dist/offcanvas';
import './sliders';
import './reviews';
import './cookies';

const root = document.documentElement;
const header = document.querySelector('.header.com');
const quickContact = document.querySelector('.js-offcanvas-tab-height');
let previousY = window.scrollY;
let headerHeight = 0;
let openMenu;

function measure() {
  root.style.setProperty('--bs-scrollbar', (window.innerWidth - root.clientWidth) + 'px');
  if (header) {
    headerHeight = header.offsetHeight;
    root.style.setProperty('--bs-headerHeight', headerHeight + 'px');
  }
  if (quickContact) {
    const button = quickContact.querySelector('.tab-btn-inner');
    quickContact.querySelector('.offcanvas-body').style.minHeight = button.offsetWidth + 'px';
  }
}

measure();
// The navbar padding continues to animate after the last resize event.
if (header) new ResizeObserver(measure).observe(header);
window.addEventListener('resize', measure);
document.fonts.ready.then(measure);

document.addEventListener('scroll', () => {
  const y = window.scrollY;
  openMenu?.style.setProperty('--bs-scrollOffsetTop', y + 'px');
  document.body.classList.toggle('scroll-down', y > previousY && y > headerHeight);
  previousY = y;
}, { passive: true });

for (const trigger of document.querySelectorAll('[data-bs-toggle="offcanvas"]')) {
  const panel = document.querySelector(trigger.dataset.bsTarget || trigger.getAttribute('href'));
  const bodyClass = panel.id === 'mobileMenu' ? 'mobile-nav-open' :
    panel.classList.contains('offcanvas-mega-menu') ? 'megamenu-open' : null;
  const active = trigger.classList.contains('active');

  function update(open) {
    trigger.setAttribute('aria-expanded', String(open));
    trigger.classList.toggle('active', open || active);
    if (bodyClass) document.body.classList.toggle(bodyClass, open);
    if (bodyClass === 'megamenu-open') {
      openMenu = open ? panel : null;
      openMenu?.style.setProperty('--bs-scrollOffsetTop', window.scrollY + 'px');
    }
  }
  panel.addEventListener('show.bs.offcanvas', () => update(true));
  panel.addEventListener('hide.bs.offcanvas', () => update(false));
  if (trigger.classList.contains('offcanvas-outerClickClose')) {
    document.addEventListener('click', event => {
      if (!panel.contains(event.target) && !trigger.contains(event.target)) {
        Offcanvas.getInstance(panel)?.hide();
      }
    });
  }
}

// On mobile the contact button remains visible above the menu. Let Bootstrap
// release its focus trap and scroll lock before opening the dialog.
document.addEventListener('show.bs.modal', event => {
  const menu = document.getElementById('mobileMenu');
  if (!menu?.matches('.show, .showing') || !event.relatedTarget) return;
  event.preventDefault();
  menu.addEventListener('hidden.bs.offcanvas', () => event.relatedTarget.click(), { once: true });
  const close = () => Offcanvas.getInstance(menu)?.hide();
  if (menu.classList.contains('showing')) menu.addEventListener('shown.bs.offcanvas', close, { once: true });
  else close();
});

for (const type of ['modal', 'offcanvas']) {
  document.addEventListener('show.bs.' + type, () => {
    root.style.setProperty('--bs-sideOffset', 'var(--bs-scrollbar)');
  });
  document.addEventListener('hidden.bs.' + type, () => {
    if (!document.querySelector('.modal.show, .offcanvas.show, .offcanvas.showing')) {
      root.style.removeProperty('--bs-sideOffset');
    }
  });
}

// The original menu and some calls to action use anchors and spans as buttons.
for (const trigger of document.querySelectorAll('[data-bs-toggle]:not(button, a[href])')) {
  trigger.tabIndex = 0;
  trigger.setAttribute('role', 'button');
  trigger.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      trigger.click();
    }
  });
}

document.addEventListener('click', async event => {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest('[data-scrollto], a.lightbox');
  if (!link) return;

  if (link.dataset.scrollto) {
    const target = document.querySelector(link.dataset.scrollto);
    if (!target) return;
    event.preventDefault();
    window.scrollBy({
      top: target.getBoundingClientRect().top + Number(link.dataset.offsetpx || 0),
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  } else {
    event.preventDefault();
    const { openGallery } = await import('./gallery');
    openGallery(link);
  }
});
