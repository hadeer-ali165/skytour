import { chromium } from 'playwright-core';
import os from 'node:os';
import path from 'node:path';

const exe = path.join(
  os.homedir(),
  '.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell'
);
const browser = await chromium.launch({ executablePath: exe });
const base = 'http://localhost:3100';

async function metrics(page) {
  return page.evaluate(() => {
    const r = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const b = el.getBoundingClientRect();
      return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) };
    };
    const header = document.querySelector('.site-header');
    return {
      header: r('.site-header'),
      headerVar: getComputedStyle(document.documentElement).getPropertyValue('--header-h').trim(),
      headerPos: getComputedStyle(header).position,
      logo: r('.logo img'),
      navFont: getComputedStyle(document.querySelector('.nav-btn')).fontSize,
      hasPrices: document.querySelector('.header').innerText.includes('الأسعار'),
      heroSection: r('.hero'),
      heroContent: r('.hero-content'),
      continentHero: r('.continent-hero'),
      overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });
}

for (const [name, url, shot] of [
  ['HOME', '/', 'preview-desktop.png'],
  ['EUROPE', '/destinations/europe', 'preview-europe.png'],
]) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(base + url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(700);
  console.log(name, '1280', JSON.stringify(await metrics(page)));
  await page.screenshot({ path: shot, fullPage: true });
  // dropdown below fixed header
  const btn = page.locator('.nav-item', { hasText: 'الوجهات السياحية' }).locator('.nav-btn').first();
  await btn.hover();
  await page.waitForTimeout(600);
  const mega = await page.evaluate(() => {
    const m = document.querySelector('.mega-menu');
    const h = document.querySelector('.site-header').getBoundingClientRect();
    if (!m) return null;
    const b = m.getBoundingClientRect();
    return {
      y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height),
      headerBottom: Math.round(h.bottom), belowHeader: b.top >= h.bottom,
      inViewport: b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight,
    };
  });
  console.log(name, 'MEGA 1280', JSON.stringify(mega));
  await page.close();
}

for (const [name, url] of [['HOME', '/'], ['EUROPE', '/destinations/europe']]) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(base + url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(700);
  console.log(name, '390', JSON.stringify(await metrics(page)));
  if (name === 'HOME') await page.screenshot({ path: 'preview-mobile.png', fullPage: true });
  else await page.screenshot({ path: 'preview-europe-mobile.png', fullPage: true });
  await page.close();
}

await browser.close();
console.log('done');
