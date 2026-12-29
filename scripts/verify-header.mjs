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
    const r = (el) => {
      if (!el) return null;
      const b = el.getBoundingClientRect();
      return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) };
    };
    const header = document.querySelector('.site-header');
    const navBtn = document.querySelector('.nav-btn');
    const signup = document.querySelector('.btn-small');
    return {
      header: r(header),
      logo: r(document.querySelector('.logo img')),
      navFont: navBtn ? getComputedStyle(navBtn).fontSize : null,
      navPad: navBtn ? getComputedStyle(navBtn).padding : null,
      signup: r(signup),
      signupFont: signup ? getComputedStyle(signup).fontSize : null,
      bodyPadTop: getComputedStyle(document.body).paddingTop,
      scrollPadTop: getComputedStyle(document.documentElement).scrollPaddingTop,
      headerVar: getComputedStyle(document.documentElement).getPropertyValue('--header-h').trim(),
      position: getComputedStyle(header).position,
      hasPrices: document.querySelector('.header').innerText.includes('الأسعار'),
      navVisible: getComputedStyle(document.querySelector('.main-nav')).display !== 'none',
      menuVisible: getComputedStyle(document.querySelector('.menu-btn')).display !== 'none',
      login: r(document.querySelector('.btn-login')),
      overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });
}

for (const width of [1280, 1024, 900, 800, 768, 390]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  console.log(`HOME ${width}`, JSON.stringify(await metrics(page)));
  if (width === 1280) {
    await page.screenshot({ path: 'preview-desktop.png', fullPage: true });
  }
  if (width === 1280 || width === 900) {
    // open destinations mega menu and check it sits fully below the header
    const btn = page.locator('.nav-item', { hasText: 'الوجهات السياحية' }).locator('.nav-btn').first();
    await btn.hover();
    await page.waitForTimeout(600);
    const mega = await page.evaluate(() => {
      const m = document.querySelector('.mega-menu');
      const h = document.querySelector('.site-header').getBoundingClientRect();
      if (!m) return null;
      const b = m.getBoundingClientRect();
      return {
        x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height),
        headerBottom: Math.round(h.bottom),
        belowHeader: b.top >= h.bottom,
        inViewport: b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight,
      };
    });
    console.log(`MEGA ${width}`, JSON.stringify(mega));
    await page.screenshot({ path: `/tmp/header-${width}-dropdown.png` });
    await page.keyboard.press('Escape');
  }
  if (width === 800) {
    await page.locator('.menu-btn').click();
    await page.waitForTimeout(400);
    const panel = await page.evaluate(() => {
      const p = document.querySelector('.mobile-panel');
      const h = document.querySelector('.site-header').getBoundingClientRect();
      if (!p) return null;
      const b = p.getBoundingClientRect();
      return { y: Math.round(b.y), h: Math.round(b.height), headerBottom: Math.round(h.bottom), belowHeader: b.top >= h.bottom };
    });
    console.log('MOBILE PANEL 800', JSON.stringify(panel));
    await page.screenshot({ path: '/tmp/header-800-panel.png' });
  }
  if (width === 390) await page.screenshot({ path: '/tmp/header-390.png' });
  await page.close();
}

// Europe page at 1280: same header, destinations highlighted
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto(base + '/destinations/europe', { waitUntil: 'networkidle' });
await page.waitForTimeout(600);
const eu = await metrics(page);
const active = await page.evaluate(() => {
  const b = document.querySelector('.nav-item.active .nav-btn');
  return b ? { text: b.innerText.trim(), bg: getComputedStyle(b).backgroundImage.slice(0, 40) } : null;
});
console.log('EUROPE 1280', JSON.stringify(eu), 'active:', JSON.stringify(active));
await page.evaluate(() => window.scrollTo(0, 800));
await page.waitForTimeout(400);
console.log('EUROPE 1280 scrolled header y:', JSON.stringify((await metrics(page)).header));
await page.close();

await browser.close();
console.log('done');
