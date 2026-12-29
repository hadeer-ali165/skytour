import { chromium } from 'playwright-core';
import os from 'node:os';
import path from 'node:path';

const exe = path.join(
  os.homedir(),
  '.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell',
);
const browser = await chromium.launch({ executablePath: exe });
const base = 'http://localhost:3100';
const results = {};

const pages = [
  ['booking', '/booking', 'preview-booking.png'],
  ['payment', '/booking/payment', 'preview-booking-payment.png'],
  ['details', '/booking/details', 'preview-booking-details.png'],
  ['track', '/booking/track', 'preview-booking-track.png'],
  ['cancel', '/booking/cancel', 'preview-booking-cancel.png'],
  ['offers', '/booking/offers', 'preview-booking-offers.png'],
];

for (const [name, url, shot] of pages) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const res = await page.goto(base + url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await page.screenshot({ path: shot });
  results[name] = {
    status: res.status(),
    headerH: await page.evaluate(() => document.querySelector('.site-header').getBoundingClientRect().height),
    overflowX: await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
  };
  await page.close();
}

/* Flow: form -> payment -> details */
{
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(`${base}/booking?trip=${encodeURIComponent('رحلة روما الكلاسيكية')}`, { waitUntil: 'networkidle' });
  results.tripFromCard = await page.locator('.booking-trip-body h3').innerText();
  await page.fill('input[name=name]', 'هدير اختبار');
  await page.fill('input[name=email]', 'test@example.com');
  await page.fill('input[name=phone]', '+201000000000');
  await page.selectOption('.booking-form select', '2');
  await page.click('.booking-form .booking-submit');
  await page.waitForURL('**/booking/payment**');
  results.afterForm = page.url().replace(base, '');
  await page.click('.pay-method:nth-child(2)');
  results.paySelected = await page.locator('.pay-method.selected strong').innerText();
  await page.click('.booking-actions .booking-submit');
  await page.waitForURL('**/booking/details**');
  results.afterPayment = page.url().replace(base, '');
  results.detailsBadge = await page.locator('.details-badge').innerText();
  results.detailsTitle = await page.locator('.details-head h2').innerText();
  await page.close();
}

/* Track: wrong then right */
{
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(`${base}/booking/track`, { waitUntil: 'networkidle' });
  await page.fill('.track-card input', 'XX999');
  await page.click('.track-card .booking-submit');
  await page.waitForSelector('.track-error');
  results.trackWrong = await page.locator('.track-error').innerText();
  await page.fill('.track-card input', 'ST12345');
  await page.click('.track-card .booking-submit');
  await page.waitForURL('**/booking/details**');
  results.trackRight = page.url().replace(base, '');
  await page.close();
}

/* Cancel confirm */
{
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(`${base}/booking/cancel`, { waitUntil: 'networkidle' });
  await page.click('.cancel-card .btn-yellow');
  await page.waitForSelector('.cancel-icon.done');
  results.cancelDone = await page.locator('.cancel-card h2').innerText();
  await page.close();
}

/* Offers filter + dropdown links */
{
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(`${base}/booking/offers`, { waitUntil: 'networkidle' });
  results.offersAll = await page.locator('.booking-offer-card').count();
  await page.click('.offers-chip:nth-child(3)');
  results.offersHotels = await page.locator('.booking-offer-card').count();
  await page.hover('.nav-item:nth-child(2) .nav-btn');
  await page.waitForSelector('.small-menu .small-menu-item');
  results.bookingMenuHrefs = await page.$$eval(
    '.small-menu .small-menu-item',
    (els) => els.map((e) => e.getAttribute('href')),
  );
  await page.close();
}

/* Mobile overflow */
for (const [name, url] of pages) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(base + url, { waitUntil: 'networkidle' });
  results[`mobile-${name}`] = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  await page.close();
}

console.log(JSON.stringify(results, null, 2));
await browser.close();
