import { chromium } from 'playwright-core';
import os from 'node:os';
import path from 'node:path';

const exe = path.join(
  os.homedir(),
  '.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell'
);
const browser = await chromium.launch({ executablePath: exe });
const base = 'http://localhost:3100';

// Desktop Europe full page
const page = await browser.newPage({ viewport: { width: 1536, height: 1024 } });
await page.goto(`${base}/destinations/europe`, { waitUntil: 'networkidle' });
await page.waitForTimeout(700);
await page.screenshot({ path: 'preview-europe.png', fullPage: true });
console.log('saved preview-europe.png');

// Interaction checks on Europe
const cardsBefore = await page.locator('.trip-card').count();
console.log('europe page1 cards:', cardsBefore);
await page.locator('.pagination button', { hasText: '2' }).click();
await page.waitForTimeout(300);
const firstOnPage2 = await page.locator('.trip-card h3').first().textContent();
console.log('europe page2 first card:', firstOnPage2);
await page.locator('.pagination button', { hasText: '1' }).click();
await page.waitForTimeout(200);
// Filter: city Paris + search
await page.locator('.check-row', { hasText: 'باريس' }).click();
await page.locator('.filter-search').click();
await page.waitForTimeout(300);
const filtered = await page.locator('.trip-card').count();
const filteredTitle = filtered ? await page.locator('.trip-card h3').first().textContent() : 'none';
console.log('filter Paris cards:', filtered, filteredTitle);
await page.screenshot({ path: '/tmp/europe-filtered.png' });
// Reset
await page.locator('.filter-reset').click();
await page.waitForTimeout(300);
console.log('after reset cards:', await page.locator('.trip-card').count());
// Budget filter: set max to 700 via keyboard on second range
const ranges = page.locator('.budget-slider input[type=range]');
await ranges.nth(1).focus();
for (let i = 0; i < 46; i++) await page.keyboard.press('ArrowLeft');
await page.locator('.filter-search').click();
await page.waitForTimeout(300);
const prices = await page.locator('.trip-price').allTextContents();
console.log('budget<=700 prices:', prices.join(','));
await page.close();

// Navigation checks from home: mega menu continent + destination card
const home = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await home.goto(base, { waitUntil: 'networkidle' });
await home.waitForTimeout(500);
await home.locator('.nav-btn', { hasText: 'الوجهات السياحية' }).hover();
await home.waitForTimeout(400);
const asiaHref = await home.locator('.continent-row', { hasText: 'آسيا' }).getAttribute('href');
const parisHref = await home.locator('.popular-row', { hasText: 'باريس' }).getAttribute('href');
const allHref = await home.locator('.mega-all').getAttribute('href');
console.log('mega hrefs:', asiaHref, parisHref, allHref);
await home.locator('.continent-row', { hasText: 'آسيا' }).click();
await home.waitForLoadState('networkidle');
console.log('after asia click url:', home.url(), 'h1:', await home.locator('.continent-hero-text h1').textContent());
await home.goto(base, { waitUntil: 'networkidle' });
await home.locator('.dest-card', { hasText: 'سانتوريني' }).click();
await home.waitForLoadState('networkidle');
console.log('after santorini card url:', home.url());
await home.close();

// All destinations + type query
const all = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await all.goto(`${base}/destinations?type=${encodeURIComponent('رحلات شهر العسل')}`, { waitUntil: 'networkidle' });
await all.waitForTimeout(500);
console.log('all honeymoon cards:', await all.locator('.trip-card').count(),
  'pages:', await all.locator('.pagination button').count());
await all.close();

// Mobile Europe
const mob = await browser.newPage({ viewport: { width: 390, height: 844 } });
await mob.goto(`${base}/destinations/europe`, { waitUntil: 'networkidle' });
await mob.waitForTimeout(600);
await mob.screenshot({ path: 'preview-europe-mobile.png', fullPage: true });
console.log('saved preview-europe-mobile.png');
const overflow = await mob.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
console.log('mobile horizontal overflow px:', overflow);
await mob.close();

await browser.close();
