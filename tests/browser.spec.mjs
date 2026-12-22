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
