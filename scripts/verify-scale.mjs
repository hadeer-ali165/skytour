import { chromium } from 'playwright-core';
import os from 'node:os';
import path from 'node:path';

const exe = path.join(
  os.homedir(),
  '.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell'
);
const browser = await chromium.launch({ executablePath: exe });
const base = 'http://localhost:3100';

async function headerMetrics(page) {
  return page.evaluate(() => {
    const h = document.querySelector('.site-header');
    const inner = document.querySelector('.header');
    const logo = document.querySelector('.logo img');
    const nav = document.querySelector('.main-nav');
    const r = (el) => { const b = el.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; };
    return {
      header: r(h), inner: r(inner), logo: r(logo), nav: r(nav),
      position: getComputedStyle(h).position,
      headerText: inner.innerText.replace(/\s+/g, ' ').trim(),
      scrollY: Math.round(window.scrollY),
      docH: document.documentElement.scrollHeight,
      overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });
}

// Desktop home
let page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto(base + '/', { waitUntil: 'networkidle' });
await page.waitForTimeout(700);
console.log('HOME top   ', JSON.stringify(await headerMetrics(page)));
await page.screenshot({ path: 'preview-desktop.png', fullPage: true });
await page.evaluate(() => window.scrollTo(0, 900));
await page.waitForTimeout(500);
console.log('HOME scroll', JSON.stringify(await headerMetrics(page)));
await page.screenshot({ path: '/tmp/home-scrolled.png' });
await page.close();

// Desktop europe
page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto(base + '/destinations/europe', { waitUntil: 'networkidle' });
await page.waitForTimeout(700);
console.log('EUROPE top ', JSON.stringify(await headerMetrics(page)));
await page.screenshot({ path: 'preview-europe.png', fullPage: true });
// scroll then open destinations dropdown from sticky header
await page.evaluate(() => window.scrollTo(0, 800));
await page.waitForTimeout(500);
console.log('EUROPE scr ', JSON.stringify(await headerMetrics(page)));
const btn = page.locator('.nav-item', { hasText: 'الوجهات السياحية' }).locator('.nav-btn').first();
await btn.hover();
await page.waitForTimeout(600);
const mega = await page.evaluate(() => {
  const m = document.querySelector('.mega-menu');
  if (!m) return null;
  const b = m.getBoundingClientRect();
  return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height),
           inViewport: b.left >= 0 && b.right <= innerWidth && b.top >= 0 };
});
console.log('MEGA after scroll', JSON.stringify(mega));
await page.screenshot({ path: '/tmp/europe-scrolled-dropdown.png' });
await page.keyboard.press('Escape');
await page.close();

// Mobile home + europe
page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto(base + '/', { waitUntil: 'networkidle' });
await page.waitForTimeout(700);
console.log('MOBILE home', JSON.stringify(await headerMetrics(page)));
await page.screenshot({ path: 'preview-mobile.png', fullPage: true });
await page.evaluate(() => window.scrollTo(0, 700));
await page.waitForTimeout(400);
await page.locator('.menu-btn').click();
await page.waitForTimeout(500);
const panel = await page.evaluate(() => {
  const p = document.querySelector('.mobile-panel');
  if (!p) return null;
  const b = p.getBoundingClientRect();
  return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) };
});
console.log('MOBILE panel after scroll', JSON.stringify(panel));
await page.screenshot({ path: '/tmp/mobile-menu-scrolled.png' });
await page.close();

page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto(base + '/destinations/europe', { waitUntil: 'networkidle' });
await page.waitForTimeout(700);
console.log('MOBILE europe', JSON.stringify(await headerMetrics(page)));
await page.screenshot({ path: 'preview-europe-mobile.png', fullPage: true });
await page.close();

await browser.close();
console.log('done');
