import { chromium } from 'playwright-core';
import os from 'node:os';
import path from 'node:path';

const exe = path.join(
  os.homedir(),
  '.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell',
);
const browser = await chromium.launch({ executablePath: exe });
const base = 'http://localhost:3100';
const errors = [];

async function newPage(viewport = { width: 1280, height: 900 }) {
  const page = await browser.newPage({ viewport });
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  return page;
}

/* Vertical gap between bottom of selector A and top of selector B (document coords). */
async function gaps(page, pairs) {
  return page.evaluate((pairs) => {
    const rect = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { top: r.top + window.scrollY, bottom: r.bottom + window.scrollY, height: r.height };
    };
    const out = {};
    for (const [name, a, b] of pairs) {
      const ra = rect(a); const rb = rect(b);
      out[name] = ra && rb ? Math.round(rb.top - ra.bottom) : null;
    }
    out.__overflowX = document.documentElement.scrollWidth - document.documentElement.clientWidth;
    return out;
  }, pairs);
}

const results = {};

/* Home */
{
  const page = await newPage();
  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  results.home = await gaps(page, [
    ['search->destinationsHead', '.search-bar', '#destinations .section-head'],
    ['destGrid->why', '.dest-grid', '.why'],
    ['why->offersHead', '.why', '#offers .section-head'],
    ['offersGrid->testiTitle', '.offers-grid', '.testi-title'],
    ['testiRow->footer', '.testi-row', '.footer'],
  ]);
  results.home.headerH = await page.evaluate(() => Math.round(document.querySelector('.header').getBoundingClientRect().height));
  results.home.heroH = await page.evaluate(() => Math.round(document.querySelector('.hero-content').getBoundingClientRect().height));
  await page.screenshot({ path: 'preview-home-spacing.png', fullPage: true });
  /* language toggle still works */
  await page.click('.lang-btn');
  await page.waitForTimeout(400);
  results.home.langAfterToggle = await page.evaluate(() => document.documentElement.lang + '/' + document.documentElement.dir);
  results.homeEn = await gaps(page, [
    ['search->destinationsHead', '.search-bar', '#destinations .section-head'],
    ['why->offersHead', '.why', '#offers .section-head'],
  ]);
  await page.close();
}

/* Continent */
{
  const page = await newPage();
  await page.goto(`${base}/destinations/europe`, { waitUntil: 'networkidle' });
  results.europe = await gaps(page, [
    ['hero->chips', '.continent-hero', '.continent-chips'],
    ['chips->title', '.continent-chips', '.continent-title'],
    ['pagination->strip', '.pagination', '.features-strip'],
    ['strip->footer', '.features-strip', '.footer'],
  ]);
  results.europe.heroH = await page.evaluate(() => Math.round(document.querySelector('.continent-hero').getBoundingClientRect().height));
  await page.close();
}

/* Booking */
{
  const page = await newPage();
  await page.goto(`${base}/booking`, { waitUntil: 'networkidle' });
  results.booking = await gaps(page, [
    ['hero->steps', '.booking-hero', '.booking-steps'],
    ['steps->grid', '.booking-steps', '.booking-grid'],
    ['grid->footer', '.booking-grid', '.footer'],
  ]);
  results.booking.heroH = await page.evaluate(() => Math.round(document.querySelector('.booking-hero').getBoundingClientRect().height));
  await page.close();
}

/* About */
{
  const page = await newPage();
  await page.goto(`${base}/about`, { waitUntil: 'networkidle' });
  results.about = await gaps(page, [
    ['hero->intro', '.booking-hero', '.about-intro'],
    ['intro->features', '.about-intro', '.about-features'],
    ['features->stats', '.about-features', '.about-stats'],
    ['stats->storyTitle', '.about-stats', '.about-section-title'],
    ['story->footer', '.about-story', '.footer'],
  ]);
  await page.close();
}

/* Auth */
{
  const page = await newPage();
  await page.goto(`${base}/login`, { waitUntil: 'networkidle' });
  results.login = await gaps(page, [['authSection->footer', '.auth-section', '.footer']]);
  await page.close();
}

/* Mobile home */
{
  const page = await newPage({ width: 390, height: 844 });
  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  results.homeMobile = await gaps(page, [
    ['search->destinationsHead', '.search-bar', '#destinations .section-head'],
    ['destGrid->why', '.dest-grid', '.why'],
    ['why->offersHead', '.why', '#offers .section-head'],
    ['testiRow->footer', '.testi-row', '.footer'],
  ]);
  await page.screenshot({ path: 'preview-home-spacing-mobile.png', fullPage: true });
  await page.close();
}

console.log(JSON.stringify({ results, errors }, null, 2));
await browser.close();
