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

async function newPage(viewport = { width: 1280, height: 900 }) {
  const page = await browser.newPage({ viewport });
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  return page;
}

/* Screenshots + basics */
for (const [name, url, shot] of [
  ['login', '/login', 'preview-login.png'],
  ['signup', '/signup', 'preview-signup.png'],
]) {
  const page = await newPage();
  const res = await page.goto(base + url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await page.screenshot({ path: shot });
  results[name] = {
    status: res.status(),
    h1: await page.locator('h1').first().innerText(),
    headerH: await page.evaluate(() => document.querySelector('.site-header').getBoundingClientRect().height),
    activeAuth: await page.evaluate(() => document.querySelector('.auth-actions .auth-active')?.textContent.trim() || null),
    overflowX: await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
  };
  await page.close();
}

/* Header links from home + cross navigation */
{
  const page = await newPage();
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.click('.auth-actions a[href="/login"]');
  await page.waitForURL('**/login');
  results.headerToLogin = page.url().endsWith('/login');
  await page.click('.auth-switch a[href="/signup"]');
  await page.waitForURL('**/signup');
  results.loginToSignup = page.url().endsWith('/signup');
  await page.click('.auth-switch a[href="/login"]');
  await page.waitForURL('**/login');
  results.signupToLogin = page.url().endsWith('/login');
  await page.goto(base + '/about', { waitUntil: 'networkidle' });
  await page.click('.auth-actions a[href="/signup"]');
  await page.waitForURL('**/signup');
  results.headerSignupFromAbout = page.url().endsWith('/signup');
  await page.close();
}

/* Login: empty validation, bad email, short password, eye toggle, forgot/social notice, success */
{
  const page = await newPage();
  await page.goto(base + '/login', { waitUntil: 'networkidle' });
  await page.click('.auth-submit');
  await page.waitForTimeout(200);
  results.loginEmptyErrors = await page.locator('.auth-error').allInnerTexts();

  await page.fill('.auth-field input[type="text"]', 'not-an-email');
  await page.fill('.auth-field input[type="password"]', '123');
  await page.click('.auth-submit');
  await page.waitForTimeout(200);
  results.loginBadErrors = await page.locator('.auth-error').allInnerTexts();

  await page.click('.auth-eye');
  results.eyeShowsText = await page.evaluate(() => document.querySelector('.auth-field input[autocomplete="current-password"]').type);
  await page.click('.auth-eye');
  results.eyeHidesAgain = await page.evaluate(() => document.querySelector('.auth-field input[autocomplete="current-password"]').type);

  await page.click('.auth-forgot');
  results.forgotNotice = await page.locator('.auth-notice').innerText();
  await page.click('.auth-social[aria-label="المتابعة عبر Google"]');
  results.socialNotice = await page.locator('.auth-notice').innerText();

  await page.fill('.auth-field input[type="text"]', 'user@mail.com');
  await page.fill('.auth-field input[autocomplete="current-password"]', 'secret6');
  await page.check('.auth-check input[type="checkbox"]');
  await page.click('.auth-submit');
  await page.waitForTimeout(300);
  results.loginSuccess = await page.locator('.auth-success h2').innerText().catch(() => null);
  results.loginSuccessText = await page.locator('.auth-success p').innerText().catch(() => null);
  await page.close();
}

/* Signup: empty validation, mismatch + no agree, success */
{
  const page = await newPage();
  await page.goto(base + '/signup', { waitUntil: 'networkidle' });
  await page.click('.auth-submit');
  await page.waitForTimeout(200);
  results.signupEmptyErrorCount = await page.locator('.auth-error').count();

  await page.fill('input[autocomplete="name"]', 'هدير محمد');
  await page.fill('input[autocomplete="email"]', 'hadeer@mail.com');
  await page.fill('input[autocomplete="tel"]', '01012345678');
  const pw = page.locator('input[autocomplete="new-password"]');
  await pw.nth(0).fill('secret6');
  await pw.nth(1).fill('secret7');
  await page.click('.auth-submit');
  await page.waitForTimeout(200);
  results.signupMismatchErrors = await page.locator('.auth-error').allInnerTexts();

  await pw.nth(1).fill('secret6');
  await page.check('.auth-agree input[type="checkbox"]');
  await page.click('.auth-submit');
  await page.waitForTimeout(300);
  results.signupSuccess = await page.locator('.auth-success h2').innerText().catch(() => null);
  results.signupSuccessText = await page.locator('.auth-success p').innerText().catch(() => null);
  await page.close();
}

/* Mobile 390: no horizontal overflow, card full width, mobile auth links */
for (const [name, url] of [['loginMobile', '/login'], ['signupMobile', '/signup']]) {
  const page = await newPage({ width: 390, height: 844 });
  await page.goto(base + url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  results[name] = {
    overflowX: await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
    cardW: await page.evaluate(() => Math.round(document.querySelector('.auth-card').getBoundingClientRect().width)),
    h1: await page.locator('h1').first().innerText(),
  };
  await page.screenshot({ path: `preview-${name}.png` });
  await page.close();
}

results.consoleErrors = errors;
console.log(JSON.stringify(results, null, 2));
await browser.close();
