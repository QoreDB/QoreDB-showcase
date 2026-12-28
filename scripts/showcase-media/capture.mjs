import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { blocked, delay, executed, launch, output, session } from './harness.mjs';

// Stills of the app. The films live in films.mjs.
const only = process.env.MEDIA_ONLY?.split(',');
const viewport = { width: 1440, height: 900, deviceScaleFactor: 2 };

const heroQuery = `SELECT c.company, c.country, c.plan,
       COUNT(o.id)                AS orders,
       SUM(o.total_cents) / 100.0 AS revenue,
       MAX(o.placed_at)           AS last_order
FROM customers c
JOIN orders o ON o.customer_id = c.id
WHERE o.status = 'paid'
GROUP BY c.id
ORDER BY revenue DESC
LIMIT 50;`;
const guardedQuery = "DELETE FROM invoices\nWHERE status = 'void';";

const scenes = {
  async 'query-workspace'({ page, save, connect, openDatabase, leaf, paste, resizeEditor }) {
    await connect();
    await openDatabase();
    await leaf('SQL Editor');
    await page.waitForSelector('.cm-content');
    await paste(heroQuery);
    await page.locator('[data-tour="query-execute"]').click();
    await page.waitForFunction(() => document.body.innerText.includes('50 row(s)'));
    await resizeEditor(36);
    await page.evaluate(() => document.querySelector('.cm-scroller')?.scrollTo(0, 0));
    await save('query-workspace');
  },
  async 'table-workspace'({ page, save, connect, openDatabase, leaf }) {
    await connect();
    await openDatabase();
    await leaf('customers');
    await page.waitForFunction(() => document.body.innerText.includes('rows loaded'));
    await save('table-workspace');
  },
  async 'er-diagram'({ page, save, connect, openDatabase }) {
    await connect();
    await openDatabase();
    await page.locator('button ::-p-text(Schema)').click();
    await page.waitForFunction(() => document.body.innerText.includes('Virtual relations'));
    await delay(1500);
    await page.locator('button ::-p-text(Fit)').click();
    await delay(1200);
    await save('er-diagram');
  },
  async 'sandbox-changes'({ page, save, connect, openDatabase, leaf }) {
    await connect();
    await openDatabase();
    await leaf('customers');
    await page.waitForFunction(() => document.body.innerText.includes('rows loaded'));
    await page.locator('button ::-p-text(Sandbox)').click();
    await delay(1200);
    await page.locator('[aria-label="Close"]').click().catch(() => {});
    const cell = async text => (await page.evaluateHandle(text => [...document.querySelectorAll('td')].find(item => item.textContent.trim() === text), text)).asElement();
    for (const [from, to] of [['Sofia Haddad', 'Sofia Moreau'], ['growth', 'scale'], ['Milan Okafor', 'Milan Keller'], ['880', '920']]) {
      await (await cell(from)).click({ count: 2 });
      await delay(350);
      await page.evaluate(() => document.activeElement.select?.());
      await page.keyboard.type(to, { delay: 12 });
      await page.keyboard.press('Enter');
      await delay(600);
    }
    const checkbox = await page.evaluateHandle(() => [...document.querySelectorAll('tr')].find(row => row.innerText.includes('Umbra Labs')).querySelector('[aria-label="Select row"]'));
    await checkbox.asElement().click();
    await delay(400);
    const remove = await page.evaluateHandle(() => [...document.querySelectorAll('button')].find(item => item.innerText.trim() === 'Delete' && item.getBoundingClientRect().width > 0));
    await remove.asElement().click();
    await delay(900);
    // Sandbox deletions ask for a confirmation; accepting only queues the change locally.
    const confirm = await page.evaluateHandle(() => [...document.querySelectorAll('[role="dialog"] button, [role="alertdialog"] button')].find(item => /^(Delete|Confirm|Continue)/.test(item.innerText.trim())));
    await confirm.asElement()?.click();
    await delay(900);
    await page.evaluate(() => [...document.querySelectorAll('button')].find(item => /change\(s\)/.test(item.innerText))?.click());
    await delay(900);
    await save('sandbox-changes');
  },
  async 'safety-confirm'({ page, save, connect, paste }) {
    await connect('Atelier / product');
    await page.locator('text/Open Query Editor').click();
    await page.waitForSelector('.cm-content');
    await paste(guardedQuery);
    await page.locator('[data-tour="query-execute"]').click();
    await page.waitForSelector('[role="dialog"], [role="alertdialog"]', { timeout: 8000 });
    await delay(700);
    await save('safety-confirm');
  },
};

const plan = [
  ['query-workspace', null], ['table-workspace', null], ['er-diagram', null],
  ['sandbox-changes', 'pro'], ['safety-confirm', null],
].filter(([name]) => !only || only.includes(name));

const browser = await launch(viewport);
const failures = [];
try {
  for (const theme of (process.env.MEDIA_THEMES || 'dark,light').split(',')) {
    for (const [name, tier] of plan) {
      const context = await browser.createBrowserContext();
      try {
        await scenes[name](await session(context, { theme, tier }));
      } catch (error) {
        failures.push(`${name}-${theme}: ${error.message}`);
        console.error(`FAILED ${name}-${theme}: ${error.message}`);
      } finally {
        await context.close();
      }
    }
  }
} finally {
  await browser.close();
}
if (executed.some(query => !query.startsWith('SELECT '))) throw new Error('A non-SELECT statement was executed.');
await writeFile(resolve(output, 'capture.json'), JSON.stringify({
  viewport, scenes: plan.map(([name, tier]) => ({ name, tier: tier || 'core' })),
  executed: [...new Set(executed)], blockedBeforeReachingServer: blocked, failures,
  driver: 'SQLite', fixture: 'Atelier synthetic commerce dataset', mutationExecuted: false,
}, null, 2));
if (failures.length) process.exitCode = 1;
