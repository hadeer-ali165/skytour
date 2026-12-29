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
const errors = [];
const ARABIC = /[\u0600-\u06FF]/;

async function newPage(viewport = { width: 1280, height: 900 }) {
  const page = await browser.newPage({ viewport });
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  return page;
}

/* Arabic remnants in visible text + placeholder/aria-label/title/alt.
   The language button itself (data-no-translate) is the one exception. */
async function arabicRemnants(page) {
  return page.evaluate(() => {
    const found = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent || parent.closest('[data-no-translate], script, style')) continue;
      const text = node.nodeValue.trim();
      if (/[\u0600-\u06FF]/.test(text)) found.push(text.slice(0, 80));
    }
    document.querySelectorAll('[placeholder],[aria-label],[title],[alt]').forEach((el) => {
      if (el.closest('[data-no-translate]')) return;
      for (const attr of ['placeholder', 'aria-label', 'title', 'alt']) {
        const v = el.getAttribute(attr);
        if (v && /[\u0600-\u06FF]/.test(v)) found.push(`${attr}=${v.slice(0, 60)}`);
      }
    });
    return [...new Set(found)];
  });
}

async function overflow(page) {
  return page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
}

/* 1) Home: default Arabic, toggle to English, screenshot, remnants, persistence */
{
  const page = await newPage();
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  results.defaultLang = await page.evaluate(() => document.documentElement.lang + '/' + document.documentElement.dir);
  results.langBtnLabelAr = (await page.textContent('.lang-btn')).trim();
  await page.click('.lang-btn');
  await page.waitForTimeout(400);
  results.afterToggle = await page.evaluate(() => document.documentElement.lang + '/' + document.documentElement.dir);
  results.langBtnLabelEn = (await page.textContent('.lang-btn')).trim();
  results.homeTitleEn = await page.title();
  results.homeRemnants = await arabicRemnants(page);
  results.homeOverflowEn = await overflow(page);
  await page.screenshot({ path: 'preview-home-en.png' });
  /* dropdown in English */
  await page.click('.nav-item:nth-child(2) .nav-btn');
  await page.waitForTimeout(300);
  results.bookingsDropdownEn = (await page.textContent('.nav-item:nth-child(2) .dropdown')).replace(/\s+/g, ' ').trim();
  results.dropdownRemnants = await arabicRemnants(page);
  await page.mouse.move(10, 500);
  /* persistence across reload + navigation */
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  results.afterReload = await page.evaluate(() => document.documentElement.lang + '/' + document.documentElement.dir);
  results.heroAfterReload = (await page.textContent('.hero-text h1')).replace(/\s+/g, ' ').trim();
  /* toggle back to Arabic restores original */
  await page.click('.lang-btn');
  await page.waitForTimeout(300);
  results.backToArabic = await page.evaluate(() => document.documentElement.lang + '/' + document.documentElement.dir);
  results.heroArabic = (await page.textContent('.hero-text h1')).replace(/\s+/g, ' ').trim();
  await page.close();
}

/* 2) Europe page in English (saved choice applies on fresh page) */
{
  const page = await newPage();
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.click('.lang-btn');
  await page.goto(base + '/destinations/europe', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  results.europeLang = await page.evaluate(() => document.documentElement.lang + '/' + document.documentElement.dir);
  results.europeH1 = (await page.textContent('.continent-hero-text h1')).trim();
  results.europeRemnants = await arabicRemnants(page);
  results.europeOverflowEn = await overflow(page);
  await page.screenshot({ path: 'preview-europe-en.png' });
  await page.close();
}

/* 3) Booking + login pages: toggle there, validation messages in English */
{
  const page = await newPage();
  await page.goto(base + '/booking', { waitUntil: 'networkidle' });
  await page.click('.lang-btn');
  await page.waitForTimeout(400);
  results.bookingH1En = (await page.textContent('.booking-hero-text h1')).trim();
  results.bookingRemnants = await arabicRemnants(page);
  results.bookingOverflowEn = await overflow(page);
  await page.goto(base + '/login', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  results.loginLang = await page.evaluate(() => document.documentElement.lang + '/' + document.documentElement.dir);
  results.loginRemnants = await arabicRemnants(page);
  results.loginOverflowEn = await overflow(page);
  await page.screenshot({ path: 'preview-login-en.png' });
  /* empty submit -> English validation */
  await page.click('.auth-submit');
  await page.waitForTimeout(300);
  results.loginErrorsEn = await page.$$eval('.auth-error', (els) => els.map((e) => e.textContent.trim()));
  await page.close();
}

/* 4) Remaining pages remnants sweep in English */
{
  const page = await newPage();
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.click('.lang-btn');
  const urls = ['/destinations', '/destinations/asia', '/booking/payment', '/booking/details',
    '/booking/track', '/booking/cancel', '/booking/offers', '/about', '/about/why-us',
    '/about/team', '/about/partners', '/about/testimonials', '/about/faq', '/signup'];
  results.sweep = {};
  for (const url of urls) {
    await page.goto(base + url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(350);
    results.sweep[url] = { remnants: await arabicRemnants(page), overflow: await overflow(page) };
  }
  await page.close();
}

/* 5) Mobile 390: hamburger far left in Arabic and English, panel from left */
{
  const page = await newPage({ width: 390, height: 844 });
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  const measure = () => page.evaluate(() => {
    const btn = document.querySelector('.menu-btn').getBoundingClientRect();
    const logo = document.querySelector('.logo').getBoundingClientRect();
    const signup = document.querySelector('.auth-actions .btn-yellow').getBoundingClientRect();
    const lang = document.querySelector('.lang-btn').getBoundingClientRect();
    return {
      menuLeft: Math.round(btn.left), menuRight: Math.round(btn.right),
      logoLeft: Math.round(logo.left), logoRight: Math.round(logo.right),
      signupLeft: Math.round(signup.left), langLeft: Math.round(lang.left),
      headerH: Math.round(document.querySelector('.header').getBoundingClientRect().height),
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });
  results.mobileAr = await measure();
  await page.screenshot({ path: 'preview-header-mobile.png', clip: { x: 0, y: 0, width: 390, height: 220 } });
  await page.click('.menu-btn');
  await page.waitForTimeout(350);
  results.mobilePanelAr = await page.evaluate(() => {
    const p = document.querySelector('.mobile-panel').getBoundingClientRect();
    return { left: Math.round(p.left), right: Math.round(p.right), width: Math.round(p.width) };
  });
  /* navigate from the panel: bookings -> track */
  await page.click('.mobile-item:nth-child(2) .mobile-link');
  await page.waitForTimeout(300);
  const items = await page.$$('.mobile-item:nth-child(2) .small-menu-item');
  await items[4].click();
  await page.waitForURL('**/booking/track');
  results.mobileNavUrl = page.url();
  /* English mobile header */
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.click('.lang-btn');
  await page.waitForTimeout(400);
  results.mobileEn = await measure();
  results.mobileEnDir = await page.evaluate(() => document.documentElement.dir);
  await page.screenshot({ path: 'preview-header-mobile-en.png', clip: { x: 0, y: 0, width: 390, height: 220 } });
  await page.click('.menu-btn');
  await page.waitForTimeout(350);
  results.mobilePanelEn = await page.evaluate(() => {
    const p = document.querySelector('.mobile-panel').getBoundingClientRect();
    return { left: Math.round(p.left), right: Math.round(p.right), width: Math.round(p.width) };
  });
  results.mobileMenuRemnantsEn = await arabicRemnants(page);
  await page.close();
}

results.consoleErrors = errors;
console.log(JSON.stringify(results, null, 2));
await browser.close();
