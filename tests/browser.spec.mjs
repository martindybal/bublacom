import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const reviews = JSON.parse(readFileSync('src/data/reviews.json', 'utf8'));

test.beforeEach(async ({ page }) => {
  await page.goto('./');
  // CookieConsent omits the banner in WebDriver sessions.
  const reject = page.getByRole('button', { name: 'Odmítnout vše' });
  if (await reject.isVisible()) await reject.click();
});

test('more reviews appear in place without navigating', async ({ page }) => {
  await page.goto('reference/');
  await page.evaluate(() => document.fonts.ready);
  const cards = page.locator('#reviews .masonry-item');
  await expect(cards).toHaveCount(9);
  const button = page.getByRole('button', { name: 'Načíst další hodnocení' });
  await button.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const before = await page.evaluate(() => [window.scrollY, performance.timeOrigin]);
  await button.click();
  await expect(cards).toHaveCount(reviews.length);
  await expect(button).toHaveCount(0);
  await expect(cards.last()).toContainText(reviews.at(-1).author);
  expect(await page.evaluate(() => [window.scrollY, performance.timeOrigin])).toEqual(before);
  await page.goto('reference/?loadRest=1#hodnoceni-zakazniku');
  await expect(cards).toHaveCount(reviews.length);
  await expect(button).toHaveCount(0);
  await page.evaluate(() => document.fonts.ready);
  const top = await page.locator('#hodnoceni-zakazniku').evaluate(el => el.getBoundingClientRect().top);
  expect(Math.abs(top)).toBeLessThanOrEqual(1);
});

test('service navigation, FAQ, offer context and gallery', async ({ page, isMobile }) => {
  const menu = page.locator(isMobile ? '#mobile-menu-5' : '#megamenu-5');
  if (isMobile) {
    await page.locator('.js-mobileMenu').click();
    await page.locator('[aria-controls="mobile-menu-5"]').click();
  } else {
    await page.locator('[aria-controls="megamenu-5"]').click();
  }
  await menu.getByText('IP Kamerové systémy', { exact: true }).click();
  await expect(page).toHaveURL(/\/kamerove-systemy-firmy\/$/);
  const faq = page.locator('.accordion-button').nth(1);
  await faq.click();
  await expect(faq).toHaveAttribute('aria-expanded', 'true');
  const offer = page.locator('[data-offer]').first();
  await offer.click();
  const modal = page.locator('#typ-realizace-kontaktni-formular');
  await expect(modal).toBeFocused();
  await expect(page.locator('[data-offer-id]')).toHaveValue(await offer.getAttribute('data-offer'));
  await page.keyboard.press('Escape');
  await expect(modal).toBeHidden();
  await page.locator('a.lightbox').first().click();
  await expect(page.locator('dialog.lg-container')).toBeVisible();
  await expect(page.locator('dialog .lg-image')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog.lg-container')).toHaveCount(0);
});

test('preview never submits contact details', async ({ page }) => {
  const requests = [];
  page.on('request', request => {
    if (request.method() !== 'GET' || request.isNavigationRequest()) requests.push(request.url());
  });
  await page.locator('header [data-bs-target="#kontaktni-formular"]').click();
  const modal = page.locator('#kontaktni-formular');
  await modal.getByRole('button', { name: 'Odeslat' }).click();
  await expect(modal.locator('[data-form-notice]')).toBeVisible();
  await expect(modal.locator('input[type=email]')).toHaveAttribute('aria-invalid', 'true');
  expect(requests).toEqual([]);
});

test('internal links keep the document, contacts and controls usable on return', async ({ page }) => {
  const start = await page.evaluate(() => performance.timeOrigin);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const footer = page.locator('footer');
  await footer.locator('a[href$="/kontakt/"]').click();
  await expect(page.locator('.full-page-image img').first()).toBeVisible();
  await expect(page.locator('h1')).toHaveText('Kontaktní údaje');
  await expect(page.locator('a[href="tel:+420608709380"]')).toHaveText('+420 608 709 380');
  await expect(page.locator('.contact-block a[href^="mailto:"]')).toHaveAttribute('href', 'mailto:jarda@bublacom.cz');
  await footer.locator('a[href$="/reference/"]').click();
  await expect(page.locator('#reviews .masonry-item')).toHaveCount(9);
  await page.getByRole('button', { name: 'Načíst další hodnocení' }).click();
  await expect(page.locator('#reviews .masonry-item')).toHaveCount(reviews.length);
  await page.goBack();
  await expect(page.locator('h1')).toHaveText('Kontaktní údaje');
  await page.goForward();
  await expect(page.locator('#reviews .masonry-item')).toHaveCount(reviews.length);
  await page.locator('.js-review-stars [data-value="3"]').click();
  await expect(page.locator('#rating')).toHaveValue('3');
  expect(await page.evaluate(() => performance.timeOrigin)).toBe(start);
  expect(errors).toEqual([]);
});

test('hidden galleries wait until the visitor approaches', async ({ page }) => {
  const preview = page.locator('a.lightbox img').first();
  await expect.poll(() => preview.evaluate(img => img.currentSrc.startsWith('data:') || !img.currentSrc)).toBe(true);
  await preview.scrollIntoViewIfNeeded();
  await expect.poll(() => preview.evaluate(img => img.complete && img.naturalWidth > 0 && img.currentSrc.startsWith('http'))).toBe(true);
});

test('only new page content moves and reduced motion is respected', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.evaluate(() => {
    window.entries = [];
    document.addEventListener('animationstart', e => {
      if (e.animationName === 'page-enter') window.entries.push(e.target.getAttribute('role'));
    });
  });
  await page.locator('footer a[href$="/kontakt/"]').click();
  await expect.poll(() => page.evaluate(() => window.entries)).toEqual(['main']);
  await page.goBack();
  await expect(page.locator('.content.page-enter')).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('footer a[href$="/reference/"]').click();
  await expect(page.locator('.content.page-enter')).toHaveCSS('animation-name', 'none');
  expect(await page.evaluate(() => window.entries)).toEqual(['main']);
});

test('only the hovered menu destination prepares its photos', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Requires a mouse');
  const photos = () => page.evaluate(() => performance.getEntriesByType('resource').map(e => e.name));
  expect((await photos()).some(url => url.includes('/mapa-green-'))).toBe(false);
  await page.locator('#navbar-container a[href$="/kontakt/"]').hover();
  await expect.poll(async () => (await photos()).some(url => url.includes('/mapa-green-'))).toBe(true);
  expect((await photos()).some(url => url.includes('/kariera/bublacom-nahled-'))).toBe(false);
});

test('mobile menu reveals the new page once, even on a quick tap', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Requires the mobile menu');
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const start = await page.evaluate(() => {
    window.menuAnimations = [];
    document.addEventListener('animationstart', event => {
      if (['menu-close', 'page-enter'].includes(event.animationName)) window.menuAnimations.push(event.animationName);
    });
    return performance.timeOrigin;
  });
  const trigger = page.locator('.js-mobileMenu');
  const menu = page.locator('#mobileMenu');
  await trigger.tap();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await menu.locator('a[href$="/kontakt/"]').tap();
  await expect(page.locator('h1')).toHaveText('Kontaktní údaje');
  await expect.poll(() => page.evaluate(() => window.menuAnimations)).toEqual(['menu-close']);
  await expect(menu).toBeHidden();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('body')).not.toHaveCSS('overflow-y', 'hidden');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await trigger.tap();
  await expect(menu).toHaveCSS('transition-duration', '0s');
  await menu.locator('a[href$="/reference/"]').tap();
  await expect(page).toHaveURL(/\/reference\/$/);
  await expect(menu).toBeHidden();
  await trigger.tap();
  await expect(menu).toBeVisible();
  await trigger.tap();
  await expect(menu).toBeHidden();
  expect(await page.evaluate(() => window.menuAnimations)).toEqual(['menu-close']);
  expect(await page.evaluate(() => performance.timeOrigin)).toBe(start);
  expect(errors).toEqual([]);
});

test('mobile menu keeps the reading position on close and Back', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Requires the mobile menu');
  // Here the quick-contact tab and the first submenu arrow share the same area.
  await page.setViewportSize({ width: 768, height: 844 });
  await page.goto('sluzby/elektroinstalace/');
  const trigger = page.locator('.js-mobileMenu');
  const menu = page.locator('#mobileMenu');
  const position = () => page.evaluate(() => window.scrollY);
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => window.scrollTo({ top: 1300, behavior: 'instant' }));
  await expect(page.locator('body')).toHaveClass(/scroll-down/);
  await page.evaluate(() => window.scrollTo({ top: 1100, behavior: 'instant' }));
  await expect(trigger).toBeInViewport({ ratio: 1 });
  await trigger.tap();
  await expect(menu).toHaveClass(/\bshow\b/);
  expect(await position()).toBe(1100);
  await trigger.tap();
  await expect(menu).toBeHidden();
  expect(await position()).toBe(1100);
  await trigger.tap();
  await menu.locator('[aria-controls="mobile-menu-5"]').tap();
  await expect(menu.locator('#mobile-menu-5')).toHaveClass(/\bshow\b/);
  await menu.locator('a[href$="/kariera/"]').tap();
  await expect(page).toHaveURL(/\/kariera\/$/);
  await expect.poll(position).toBe(0);
  await page.goBack();
  await expect.poll(position).toBe(1100);
  await expect(menu).toBeHidden();
});
