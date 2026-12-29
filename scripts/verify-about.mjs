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
  ['about', '/about', 'preview-about.png'],
  ['whyUs', '/about/why-us', 'preview-why-us.png'],
  ['team', '/about/team', 'preview-team.png'],
  ['partners', '/about/partners', 'preview-partners.png'],
  ['testimonials', '/about/testimonials', 'preview-testimonials.png'],
  ['faq', '/about/faq', 'preview-faq.png'],
];

for (const [name, url, shot] of pages) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const res = await page.goto(base + url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await page.screenshot({ path: shot, fullPage: true });
  results[name] = {
    status: res.status(),
    h1: await page.locator('h1').first().innerText(),
    headerH: await page.evaluate(() => document.querySelector('.site-header').getBoundingClientRect().height),
    activeNav: await page.evaluate(() => document.querySelector('.nav-item.active .nav-btn')?.textContent.trim() || null),
    overflowX: await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
  };
  await page.close();
}

/* Dropdown links: company six + contact FAQ, from home */
{
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const expected = [
    ['من نحن؟', '/about'],
    ['قصتنا ورؤيتنا', '/about#story'],
    ['لماذا تختار SkyTour؟', '/about/why-us'],
    ['فريق العمل', '/about/team'],
    ['شركاؤنا', '/about/partners'],
    ['آراء عملائنا', '/about/testimonials'],
  ];
  results.companyLinks = {};
  for (const [label, url] of expected) {
    await page.goto(base + '/', { waitUntil: 'networkidle' });
    await page.hover('.nav-item:has-text("عن الشركة")');
    await page.waitForSelector('.company-menu .small-menu-item');
    await page.click(`.company-menu .small-menu-item:has-text("${label}")`);
    await page.waitForTimeout(700);
    results.companyLinks[label] = page.url().replace(base, '') + (page.url().endsWith(url) ? ' OK' : ` EXPECTED ${url}`);
  }
  // story anchor actually lands on the section
  results.storyVisible = await page.evaluate(() => {
    const el = document.getElementById('story');
    return el ? Math.abs(el.getBoundingClientRect().top) < 200 : false;
  });
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.hover('.nav-item:has-text("تواصل معنا")');
  await page.waitForSelector('.small-menu .small-menu-item');
  await page.click('.small-menu-item:has-text("الأسئلة الشائعة")');
  await page.waitForTimeout(700);
  results.contactFaq = page.url().replace(base, '');
  await page.close();
}

/* FAQ accordion */
{
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(base + '/about/faq', { waitUntil: 'networkidle' });
  results.faqFirstOpen = await page.locator('.faq-item.open .faq-q').innerText();
  await page.click('.faq-item:nth-child(3) .faq-q');
  await page.waitForTimeout(300);
  results.faqThirdOpen = await page.locator('.faq-item.open .faq-q').innerText();
  results.faqAnswer = (await page.locator('.faq-item.open .faq-a').innerText()).slice(0, 60);
  await page.click('.faq-item:nth-child(3) .faq-q');
  await page.waitForTimeout(300);
  results.faqClosedCount = await page.locator('.faq-item.open').count();
  await page.close();
}

/* Mobile overflow on all six */
results.mobile = {};
for (const [name, url] of pages) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(base + url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  results.mobile[name] = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  await page.close();
}

console.log(JSON.stringify(results, null, 1));
await browser.close();
