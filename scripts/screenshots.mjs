// Retakes the README screenshots. Needs the app and the API running (npm run dev).
// Usage: npm run screenshots
// Uses the installed Microsoft Edge; set BROWSER_CHANNEL=chrome to use Chrome.
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const base = process.env.APP_URL ?? 'http://localhost:4200';
const out = 'docs/screenshots';
await mkdir(out, { recursive: true });

const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'msedge' });

async function open(path, { theme = 'light', width = 1280, height = 800 } = {}) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 2,
    reducedMotion: 'reduce',
  });
  await context.addInitScript((t) => localStorage.setItem('tunisiologia.theme', t), theme);
  const page = await context.newPage();
  await page.goto(base + path);
  await page.getByRole('heading', { level: 2 }).waitFor();
  await page.evaluate(() => document.fonts.ready);
  return page;
}

async function save(page, name) {
  await page.screenshot({ path: `${out}/${name}.png`, animations: 'disabled' });
  await page.context().close();
  console.log(`saved ${out}/${name}.png`);
}

try {
  await save(await open('/login'), 'login-light');
  await save(await open('/login', { theme: 'dark' }), 'login-dark');
  await save(await open('/register', { height: 900 }), 'register');
  await save(await open('/login', { width: 390, height: 844 }), 'login-mobile');

  const home = await open('/login');
  await home.getByRole('button', { name: /demo@tunisiologia\.tn/ }).click();
  await home.getByRole('button', { name: 'Sign in' }).click();
  await home.waitForURL('**/home');
  const toast = home.getByText('You are now signed in.');
  await toast.waitFor();
  await toast.waitFor({ state: 'hidden' });
  await save(home, 'home');
} finally {
  await browser.close();
}
