import Swiper from 'swiper';
import { A11y, Autoplay, Navigation, Scrollbar } from 'swiper/modules';

const defaults = {
  slidesPerView: 'auto',
  speed: 350,
  threshold: 20,
  watchSlidesProgress: true,
  a11y: {
    prevSlideMessage: 'Předchozí',
    nextSlideMessage: 'Další',
    slideLabelMessage: '{{index}} z {{slidesLength}}',
  },
};

export function initSliders(signal) {
  for (const el of document.querySelectorAll('.js-swiper-cards')) {
    const box = el.closest('.swiper-outer-paging');
    new Swiper(el, {
      ...defaults,
      modules: [Navigation, A11y],
      navigation: {
        addIcons: false,
        nextEl: box?.querySelector('.swiper-button-next'),
        prevEl: box?.querySelector('.swiper-button-prev'),
      },
    });
  }

  // On desktop all service links fit next to each other.
  const tablet = matchMedia('(max-width: 991.98px)');
  for (const el of document.querySelectorAll('.js-swiper-services')) {
    function update() {
      if (tablet.matches) {
        new Swiper(el, {
          ...defaults,
          modules: [Scrollbar, A11y],
          scrollbar: { el: el.querySelector('.swiper-scrollbar'), draggable: true },
        });
      } else {
        el.swiper?.destroy(true, true);
      }
    }
    update();
    tablet.addEventListener('change', update, { signal });
  }

  for (const el of document.querySelectorAll('.js-swiper-marquee')) {
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // The two original strips have only five or six cards. Repeat them so
    // the centered loop fills wide screens without empty space at either end.
    const strip = document.createDocumentFragment();
    for (const slide of el.querySelectorAll('.swiper-slide')) {
      const copy = slide.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      strip.append(copy);
    }
    el.querySelector('.swiper-wrapper').append(strip, strip.cloneNode(true));
    new Swiper(el, {
      modules: [Autoplay],
      slidesPerView: 'auto',
      centeredSlides: !reduceMotion,
      speed: Number(el.dataset.swiperSpeed),
      autoplay: reduceMotion ? false : { delay: 1 },
      allowTouchMove: reduceMotion,
      loop: true,
    });
  }

  const sliders = document.querySelectorAll('.swiper');
  signal.addEventListener(
    'abort',
    () => {
      for (const el of sliders) el.swiper?.destroy(true, false);
    },
    { once: true },
  );
}
