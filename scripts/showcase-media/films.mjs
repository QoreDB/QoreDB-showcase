import { mkdir, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { cameraAt, renderFilm, renderPoster } from './camera.mjs';
import { blocked, delay, executed, launch, output, session } from './harness.mjs';

// Short films of the app, one per topic. Chrome's screencast only delivers 1x frames, so
// each film is shot one screenshot per pointer step or typed characters, then played back
// at 30 fps through a camera that frames the action (camera.mjs).
const only = process.env.MEDIA_ONLY?.split(',');
const viewport = { width: 1280, height: 800, deviceScaleFactor: 2.25 };

const filmQuery = `SELECT c.company, COUNT(o.id) AS orders,
SUM(o.total_cents) / 100.0 AS revenue
FROM customers c
JOIN orders o ON o.customer_id = c.id
WHERE o.status = 'paid'
GROUP BY c.id
ORDER BY revenue DESC
LIMIT 50;`;
const guardedQuery = "DELETE FROM invoices\nWHERE status = 'void';";

// Headless Chrome paints no pointer. This one follows the real mouse events; it is the
// only element added to the page, and only while filming.
const pointer = () => {
  const dot = document.createElement('div');
  dot.id = 'film-pointer';
  dot.style.cssText = 'position:fixed;z-index:2147483647;left:0;top:0;width:20px;height:20px;margin:-2px 0 0 -3px;pointer-events:none;';
  dot.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M4 2.5v17l4.6-4.3 3 6.6 2.9-1.3-3-6.5h6.3Z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg>';
  document.documentElement.append(dot);
  addEventListener('mousemove', event => { dot.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`; }, true);
};

async function director(page, name) {
  const frames = resolve(output, 'frames', name);
  await rm(frames, { recursive: true, force: true });
  await mkdir(frames, { recursive: true });
  await page.evaluate(pointer);
  const shots = [];
  const cues = [];
  const cuts = [{ at: 0, x: 0.5, y: 0.5, zoom: 1 }];
  let time = 0;
  let poster = null;
  let at = { x: 700, y: 480 };
  await page.mouse.move(at.x, at.y);

  const shot = async (seconds = 1 / 30) => {
    const file = resolve(frames, `${String(shots.length).padStart(4, '0')}.jpg`);
    await page.screenshot({ path: file, type: 'jpeg', quality: 95, optimizeForSpeed: true });
    shots.push({ file, seconds });
    time += seconds;
  };
  const film = {
    shots, cues, cuts,
    get poster() { return poster; },
    cue: () => cues.push(Number(time.toFixed(2))),
    camera: (x, y, zoom) => cuts.push({ at: time, x: x / viewport.width, y: y / viewport.height, zoom }),
    async hold(seconds) {
      // A few samples so transitions and late paints land in the film, then a still.
      for (let index = 0; index < 4; index += 1) await shot(0.08);
      await shot(Math.max(0.05, seconds - 0.32));
    },
    async glideTo(to) {
      const steps = Math.round(Math.min(20, Math.max(8, Math.hypot(to.x - at.x, to.y - at.y) / 34)));
      for (let index = 1; index <= steps; index += 1) {
        const eased = (1 - Math.cos((index / steps) * Math.PI)) / 2;
        await page.mouse.move(at.x + (to.x - at.x) * eased, at.y + (to.y - at.y) * eased);
        await shot();
      }
      at = to;
      await shot(0.12);
    },
    async glide(handle) {
      const box = await handle.boundingBox();
      await film.glideTo({ x: box.x + Math.min(box.width / 2, 60), y: box.y + box.height / 2 });
    },
    find: (text, selector = '*') => page.waitForFunction((text, selector) => [...document.querySelectorAll(selector)].find(item => item.getBoundingClientRect().width > 0 && (selector !== '*' || item.children.length === 0) && item.textContent.trim() === text), { timeout: 5000 }, text, selector).then(
      handle => handle.asElement(),
      () => { throw new Error(`"${text}" is not on screen`); },
    ),
    async press(text, selector) {
      await film.glide(typeof text === 'string' ? await film.find(text, selector) : text);
      await page.mouse.click(at.x, at.y);
    },
    async type(text, seconds = 0.075) {
      for (const line of text.split(/(\n)/)) {
        // With the completion list open, Enter would accept a suggestion instead.
        if (line === '\n' && await page.$('.cm-tooltip-autocomplete')) await page.keyboard.press('Escape');
        for (let index = 0; index < line.length; index += 3) {
          await page.keyboard.type(line.slice(index, index + 3));
          await shot(line === '\n' ? 0.1 : seconds);
        }
      }
    },
    async scroll(total) {
      for (let index = 0; index < 18; index += 1) {
        await page.mouse.wheel({ deltaY: total / 18 });
        await shot();
      }
    },
    async drag(to) {
      await page.mouse.down();
      await film.glideTo(to);
      await page.mouse.up();
    },
    async still() {
      await page.evaluate(() => { document.getElementById('film-pointer').style.opacity = 0; });
      const file = resolve(frames, 'poster.jpg');
      await page.screenshot({ path: file, type: 'jpeg', quality: 98 });
      poster = { file, time };
      await page.evaluate(() => { document.getElementById('film-pointer').style.opacity = 1; });
    },
  };
  return film;
}

const text = value => page => page.waitForFunction(value => document.body.innerText.includes(value), { timeout: 12000 }, value);

const scenes = {
  async query({ page, connect, openDatabase, settle }) {
    await connect();
    await openDatabase();
    await settle();
    const film = await director(page, 'query');
    film.cue();
    await film.hold(0.7);
    await film.press('customers');
    await text('rows loaded')(page);
    film.camera(760, 440, 1.3);
    await film.hold(0.9);
    await film.glideTo({ x: 800, y: 520 });
    await film.scroll(520);
    await film.hold(0.8);
    film.camera(640, 400, 1);
    await film.press('atelier', '[role="tab"]');
    await film.press('SQL Editor');
    await page.waitForSelector('.cm-content');
    film.cue();
    film.camera(620, 190, 1.6);
    await film.press(await page.$('.cm-content'));
    await film.glideTo({ x: 980, y: 300 });
    await film.type(filmQuery);
    await film.hold(0.5);
    film.cue();
    await film.press(await page.$('[data-tour="query-execute"]'));
    await text('50 row(s)')(page);
    film.camera(700, 560, 1.3);
    await film.hold(1.6);
    await film.still();
    await film.glideTo({ x: 760, y: 640 });
    await film.scroll(420);
    film.camera(640, 400, 1);
    await film.hold(2.2);
    return film;
  },
  async sandbox({ page, connect, openDatabase, leaf, settle }) {
    await connect();
    await openDatabase();
    await leaf('customers');
    await text('rows loaded')(page);
    await settle();
    const film = await director(page, 'sandbox');
    const cell = async value => (await page.evaluateHandle(value => [...document.querySelectorAll('td')].find(item => item.textContent.trim() === value && item.getBoundingClientRect().width > 0), value)).asElement();
    const edit = async (from, to) => {
      await film.glide(await cell(from));
      const box = await (await cell(from)).boundingBox();
      await page.mouse.click(box.x + Math.min(box.width / 2, 60), box.y + box.height / 2, { count: 2 });
      await film.hold(0.35);
      await page.evaluate(() => document.activeElement.select?.());
      await film.type(to, 0.13);
      await page.keyboard.press('Enter');
      await film.hold(0.6);
    };
    film.cue();
    await film.hold(0.6);
    await film.press(await page.$('button ::-p-text(Sandbox)'));
    await film.hold(1);
    // The panel's close button has no accessible name to look up.
    await film.glideTo({ x: 1247, y: 33 });
    await page.mouse.click(1247, 33);
    await film.hold(0.4);
    film.camera(660, 430, 1.35);
    film.cue();
    await edit('Sofia Haddad', 'Sofia Moreau');
    await edit('Milan Okafor', 'Milan Keller');
    await edit('Hugo Marchetti', 'Hugo Weber');
    film.camera(640, 400, 1);
    film.cue();
    const changes = (await page.evaluateHandle(() => [...document.querySelectorAll('button')].find(item => /change\(s\)/.test(item.innerText)))).asElement();
    await film.press(changes);
    await film.hold(0.5);
    film.camera(1010, 300, 1.5);
    await film.hold(1.6);
    // "Generate SQL" needs the desktop app: the HTTP bridge has no command for it.
    film.cue();
    for (const row of ['id=2', 'id=5']) {
      const eye = await page.evaluateHandle(row => {
        const label = [...document.querySelectorAll('*')].find(item => item.children.length === 0 && item.textContent.trim() === row);
        let parent = label.parentElement;
        while (!parent.querySelector('button svg')) parent = parent.parentElement;
        return [...parent.querySelectorAll('button')].find(item => item.querySelector('svg.lucide-eye, svg[class*="eye"]')) ?? parent.querySelector('button');
      }, row);
      await film.press(eye.asElement());
      await film.hold(1.3);
      if (row === 'id=2') await film.still();
    }
    await film.hold(1.6);
    return film;
  },
  async production({ page, connect, settle }) {
    await connect('Atelier / product');
    await page.locator('text/Open Query Editor').click();
    await page.waitForSelector('.cm-content');
    await settle();
    const film = await director(page, 'production');
    film.cue();
    await film.hold(0.5);
    film.camera(600, 180, 1.6);
    await film.press(await page.$('.cm-content'));
    await page.keyboard.down('Control');
    await page.keyboard.press('a');
    await page.keyboard.up('Control');
    await film.glideTo({ x: 820, y: 250 });
    await film.type(guardedQuery, 0.11);
    await film.hold(0.6);
    film.cue();
    await film.press(await page.$('[data-tour="query-execute"]'));
    await page.waitForSelector('[role="dialog"], [role="alertdialog"]', { timeout: 8000 });
    film.camera(640, 400, 1.6);
    await film.hold(1.4);
    await film.still();
    await film.hold(1.2);
    await film.type('ateli', 0.3);
    await film.hold(0.9);
    film.cue();
    await film.press('Cancel', 'button');
    film.camera(640, 400, 1);
    await film.hold(2);
    return film;
  },
  async schema({ page, connect, openDatabase, settle }) {
    await connect();
    await openDatabase();
    await settle();
    const film = await director(page, 'schema');
    film.cue();
    await film.hold(0.5);
    await film.press('Schema', 'button, [role="tab"]');
    await text('Virtual relations')(page);
    await film.hold(1);
    await film.press('Fit', 'button');
    await film.hold(1.2);
    film.camera(774, 530, 1.9);
    film.cue();
    const table = name => film.find(name, 'main *, [class*="node"] *');
    await film.glide(await table('orders'));
    await film.hold(1.6);
    await film.still();
    await film.hold(1);
    film.cue();
    await film.press(await table('orders'));
    await text('rows loaded')(page);
    film.camera(640, 400, 1.15);
    await film.hold(2.6);
    return film;
  },
};

const plan = [['query', null], ['sandbox', 'pro'], ['production', null], ['schema', null]]
  .filter(([name]) => !only || only.includes(name));
const browser = await launch(viewport);
const failures = [];
const manifest = {};
await Promise.all(plan.map(async ([name, tier]) => {
  const context = await browser.createBrowserContext();
  let film;
  try {
    const app = await session(context, { theme: 'dark', tier });
    try {
      film = await scenes[name](app);
    } catch (error) {
      await app.page.screenshot({ path: resolve(output, `failed-${name}.png`) });
      throw error;
    }
  } catch (error) {
    failures.push(name);
    console.error(`FAILED ${name}: ${error.message}`);
    return;
  } finally {
    await context.close();
  }
  await renderPoster(film.poster.file, cameraAt(film.cuts, film.poster.time), resolve(output, `film-${name}.webp`));
  const seconds = await renderFilm({ ...film, target: resolve(output, `${name}.mp4`) });
  manifest[name] = { seconds: Number(seconds.toFixed(1)), cues: film.cues };
  console.log(`${name}: ${film.shots.length} shots, ${seconds.toFixed(1)} s, cues ${film.cues.join(' ')}`);
}));
await browser.close();
if (executed.some(query => !query.startsWith('SELECT '))) throw new Error('A non-SELECT statement was executed.');
await writeFile(resolve(output, 'films.json'), JSON.stringify({ films: manifest, executed: [...new Set(executed)], blockedBeforeReachingServer: blocked, failures }, null, 2));
if (failures.length) process.exitCode = 1;
