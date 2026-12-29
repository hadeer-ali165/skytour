import { chromium } from 'playwright-core';
import os from 'node:os';
import path from 'node:path';

const exe = path.join(
  os.homedir(),
  '.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell'
);
const browser = await chromium.launch({ executablePath: exe });

async function shot(name, width, height) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto('http://localhost:3100', { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  await page.screenshot({ path: name, fullPage: true });
  await page.close();
  console.log('saved', name);
}

await shot('preview-desktop.png', 1280, 900);
await shot('preview-mobile.png', 390, 844);
await browser.close();
