import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import puppeteer from 'puppeteer';
import sharp from 'sharp';

// Drives the unmodified app against the isolated SQLite fixture described in README.md.
export const root = process.env.QORE_MEDIA_ROOT || '/tmp/qore-showcase-media';
export const output = resolve(process.env.MEDIA_OUTPUT || `${root}/capture`);
const baseUrl = process.env.QORE_CAPTURE_URL || 'http://127.0.0.1:8089';
const local = ['127.0.0.1', 'localhost'];
if (!local.includes(new URL(baseUrl).hostname)) {
  throw new Error('Capture is restricted to a local, isolated instance.');
}
await mkdir(output, { recursive: true });

export const launch = viewport => puppeteer.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome-stable',
  headless: true,
  args: ['--no-sandbox', '--font-render-hinting=none'],
  defaultViewport: viewport,
});

export const delay = ms => new Promise(done => setTimeout(done, ms));
export const executed = [];
export const blocked = [];

// The HTTP bridge has no licence commands, so the web runtime always falls back to Core.
// For the Pro scenes the harness answers that single status call the way the desktop
// app's own dev tier override does. Nothing else is stubbed: UI and features are real.
const licence = tier => ({
  tier, email: null, payment_id: null, issued_at: null, expires_at: null,
  is_expired: false, seats: null, is_founder: false,
});

export async function session(browser, { theme, tier }) {
  const page = await browser.newPage();
  await page.setRequestInterception(true);
  page.on('request', request => {
    const url = new URL(request.url());
    if (!local.includes(url.hostname) && !['data:', 'blob:'].includes(url.protocol)) return request.abort();
    const body = request.postData();
    if (body && url.pathname.includes('/api/')) {
      const args = JSON.parse(body);
      if (tier && args.command === 'get_license_status') {
        return request.respond({ status: 200, contentType: 'application/json', body: JSON.stringify(licence(tier)) });
      }
      // Hard stop: only SELECT statements may ever reach the fixture.
      if (typeof args.query === 'string') {
        if (!/^\s*SELECT\s/i.test(args.query)) {
          blocked.push({ path: url.pathname, query: args.query });
          return request.abort();
        }
        if (url.pathname.includes('/stream/execute_query')) executed.push(args.query);
      }
    }
    return request.continue();
  });
  await page.evaluateOnNewDocument(theme => {
    sessionStorage.setItem('qore_auth_token', 'showcase-local-admin');
    localStorage.setItem('qoredb_onboarding_completed', 'true');
    localStorage.setItem('qoredb_workspace_banner_dismissed', 'true');
    localStorage.setItem('qoredb_completed_tours', JSON.stringify(['first-query', 'first-table', 'first-notebook', 'workspaces']));
    localStorage.setItem('qoredb-theme', theme);
    localStorage.setItem('i18nextLng', 'en');
  }, theme);
  await page.goto(baseUrl, { waitUntil: 'networkidle0' });
  await delay(3000);

  const leaf = label => page.evaluate(label => {
    const node = [...document.querySelectorAll('*')].find(item => item.children.length === 0 && item.textContent.trim() === label);
    node?.click();
    return Boolean(node);
  }, label);
  const settle = async () => {
    // Toasts and hover states are transient UI: wait them out rather than hiding them.
    await page.mouse.move(720, 892);
    // Typing leaves a keyboard focus ring around the whole workspace; drop focus, not styles.
    await page.evaluate(() => document.activeElement?.blur?.());
    await page.waitForFunction(() => !document.querySelector('[data-sonner-toast]'), { timeout: 12000 }).catch(() => {});
    await delay(400);
  };
  const save = async name => {
    await settle();
    const png = await page.screenshot({ type: 'png' });
    await sharp(png).webp({ quality: 92, effort: 6 }).toFile(resolve(output, `${name}-${theme}.webp`));
    console.log(`saved ${name}-${theme}`);
  };
  const connect = async (name = 'Atelier / demo') => {
    await page.locator(`text/${name}`).click();
    await page.waitForFunction(() => document.body.innerText.includes('Open Query Editor'));
    await delay(600);
  };
  const openDatabase = async () => {
    await leaf('atelier');
    await page.waitForFunction(() => document.body.innerText.includes('Tables (6)'));
    await delay(600);
  };
  const paste = async text => {
    await page.locator('.cm-content').click();
    await page.evaluate(text => {
      const data = new DataTransfer();
      data.setData('text/plain', text);
      document.querySelector('.cm-content').dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
    }, text);
    await delay(300);
  };
  const resizeEditor = async delta => {
    const bounds = await (await page.$('[aria-label="Resize editor"]')).boundingBox();
    const x = bounds.x + bounds.width / 2;
    const y = bounds.y + bounds.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + delta, { steps: 12 });
    await page.mouse.up();
  };
  return { page, leaf, save, settle, connect, openDatabase, paste, resizeEditor };
}
