import { chromium } from 'playwright-core';
import os from 'node:os';
import path from 'node:path';

const exe = path.join(
  os.homedir(),
  '.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell'
);
const browser = await chromium.launch({ executablePath: exe });

const shots = [
  ['الوجهات السياحية', 'preview-dropdown.png'],
  ['الحجوزات', 'preview-dropdown-bookings.png'],
  ['عن الشركة', 'preview-dropdown-company.png'],
  ['تواصل معنا', 'preview-dropdown-contact.png'],
];

const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto('http://localhost:3100', { waitUntil: 'networkidle' });
await page.waitForTimeout(700);

for (const [label, file] of shots) {
  await page.getByRole('button', { name: label }).hover();
  await page.waitForTimeout(450);
  await page.screenshot({ path: file, clip: { x: 0, y: 0, width: 1280, height: 640 } });
  console.log('saved', file);
  await page.mouse.move(640, 860);
  await page.waitForTimeout(250);
}

await page.screenshot({ path: 'preview-desktop.png', fullPage: true });
console.log('saved preview-desktop.png');
await page.close();

const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
await mobile.goto('http://localhost:3100', { waitUntil: 'networkidle' });
await mobile.waitForTimeout(600);
await mobile.getByRole('button', { name: 'القائمة' }).click();
await mobile.waitForTimeout(300);
await mobile.getByRole('button', { name: 'الوجهات السياحية' }).click();
await mobile.waitForTimeout(450);
await mobile.screenshot({ path: 'preview-dropdown-mobile.png' });
console.log('saved preview-dropdown-mobile.png');
await mobile.keyboard.press('Escape');
await mobile.waitForTimeout(300);
await mobile.screenshot({ path: 'preview-mobile.png', fullPage: true });
console.log('saved preview-mobile.png');
await mobile.close();

await browser.close();
