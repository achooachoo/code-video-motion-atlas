'use strict';
const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const { existsSync, readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');
const inputs = require('../inputs.json');
const audible = Object.values(inputs).filter((s) => s.sound).length;
function cueCount(id) {
  const file = resolve(__dirname, '../../media/captions', id + '.en.vtt');
  return existsSync(file) ? readFileSync(file, 'utf8').split('-->').length - 1 : 0;
}
const root = process.env.ATLAS_URL || pathToFileURL(resolve(__dirname, '../..') + '/').href;
let browser;
before(async () => {
  const executablePath = process.env.CHROME_PATH;
  browser = await chromium.launch(
    executablePath ? { executablePath, headless: true } : { channel: 'chrome', headless: true },
  );
});
after(async () => browser?.close());
async function visit(t, name = 'atlas.html', options = {}) {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 965 },
    reducedMotion: 'reduce',
    ...options,
  });
  const errors = [];
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(response.url());
  });
  page.setDefaultTimeout(7000);
  await page.goto(new URL(name, root).href);
  return page;
}
const visible = '.card:not([hidden])';
test('the static fallback provides all 200 independent films, notes and source paths', async (t) => {
  const p = await visit(t, 'atlas.html', { javaScriptEnabled: false });
  assert.equal(await p.locator('article.card a.open-study[href$=".mp4"]').count(), 200);
  assert.equal(await p.locator('article.card details.fallback').count(), 200);
  await p.locator('.fallback > summary').first().click();
  assert.ok(await p.locator('.source-detail').first().isVisible());
});
test('the index loads no MP4 in reduced-motion mode and carries stable bookmarks', async (t) => {
  const p = await visit(t);
  assert.equal(await p.locator(visible).count(), 200);
  assert.equal(await p.locator('video').count(), 2);
  assert.equal(await p.locator('video[src]').count(), 0);
  assert.equal(await p.locator('.family').count(), 22);
  await p.click('[data-mode="curated"]');
  assert.equal(await p.locator(visible).count(), 24);
  await p.click('[data-mode="audio"]');
  assert.equal(await p.locator(visible).count(), audible);
  await p.click('[data-number="017"] .bookmark');
  await p.click('[data-mode="saved"]');
  assert.equal(await p.locator(visible).count(), 1);
  await p.reload();
  assert.equal(await p.locator(visible).count(), 1);
  assert.equal(await p.locator(visible).getAttribute('data-number'), '017');
  await p.click('[data-number="017"] .bookmark');
  assert.ok(await p.isVisible('#empty'));
  await p.click('#empty-reset');
  assert.equal(await p.locator(visible).count(), 200);
});
test('multi-use selection is a union, other filters intersect, links work in English', async (t) => {
  const p = await visit(t, 'atlas.html#use-captions');
  await p.click('#usage-picker summary');
  await p.check('input[value="talk"]');
  await p.click('#scene-done');
  const expected = await p.evaluate(() =>
    Array.from(document.querySelectorAll('.card'))
      .filter((c) => c.dataset.scenes.split(' ').some((v) => ['captions', 'talk'].includes(v)))
      .map((c) => c.dataset.number),
  );
  const ids = () => p.locator(visible).evaluateAll((nodes) => nodes.map((n) => n.dataset.number));
  assert.deepEqual(await ids(), expected);
  await p.selectOption('#family', 'sub');
  const filtered = await ids();
  assert.ok(filtered.length > 0 && filtered.length < expected.length);
  await p.click('.language-link');
  await p.waitForURL(/atlas\.en\.html#catalog/);
  assert.deepEqual(await ids(), filtered);
  await p.click('#reset');
  await p.fill('#search', 'no such xyzzy');
  assert.ok(await p.isVisible('#empty'));
  await p.fill('#search', '#062');
  assert.deepEqual(await ids(), ['062']);
  await p.fill('#search', '164');
  assert.deepEqual(await ids(), ['164']);
  await p.fill('#search', '');
  await p.click('#filter-open');
  await p.selectOption('#fx-type', '2');
  await p.selectOption('#effect', '2');
  await p.click('#usage-picker summary');
  await p.check('input[value="highlight"]');
  await p.keyboard.press('Escape');
  assert.ok((await ids()).includes('157'));
});
test('the player seeks to exact frames, follows links, changes speed and replaces subtitles', async (t) => {
  const p = await visit(t, 'atlas.en.html#entry-017');
  const video = () => p.locator('#room-film');
  await p.waitForFunction(() => document.getElementById('room-film').readyState >= 2);
  assert.match(await p.textContent('#room-name'), /^017/);
  const captions = async (id) => {
    const [mode, cues] = await video().evaluate((v) => [v.textTracks[0]?.mode, v.textTracks[0]?.cues?.length]);
    if (cueCount(id)) assert.deepEqual([mode, cues], ['showing', cueCount(id)]);
    else assert.notEqual(mode, 'showing');
  };
  const last = inputs['017'].frames - 1;
  await captions('017');
  await p.click('#next-frame');
  await p.keyboard.press('ArrowRight');
  assert.equal(await p.textContent('#frame-count'), 'F 002 / ' + last);
  await p.keyboard.press('ArrowLeft');
  assert.equal(await p.textContent('#frame-count'), 'F 001 / ' + last);
  await p.click('#repeat');
  await p.selectOption('#speed', { label: '0.5×' });
  assert.deepEqual(await video().evaluate((v) => [v.paused, v.loop, v.playbackRate]), [true, true, 0.5]);
  await p.click('#room-next');
  assert.match(p.url(), /#entry-018$/);
  await captions('018');
  await p.keyboard.press('j');
  await p.keyboard.press('j');
  assert.match(p.url(), /#entry-020$/);
  await captions('020');
  await p.click('#room-notes .source-detail summary');
  assert.match(await p.textContent('#room-notes .source-detail pre'), /020 /);
  await p.keyboard.press('Escape');
  assert.ok(!(await p.isVisible('#film-room')));
  assert.equal(await video().getAttribute('src'), null);
});
test('screening shuffles only matches, conceals the next answer and returns focus', async (t) => {
  const p = await visit(t, 'atlas.html#catalog?set=audio');
  await p.click('#filtered-blind');
  assert.ok(!(await p.isVisible('#room-notes')));
  assert.match(await p.textContent('#room-count'), new RegExp('^1 / ' + audible));
  await p.click('#room-answer');
  const id = (await p.textContent('#room-name')).slice(0, 3);
  assert.equal(inputs[id].sound, true);
  await p.click('#room-next');
  assert.ok(!(await p.isVisible('#room-notes')));
  await p.click('#room-answer');
  assert.notEqual((await p.textContent('#room-name')).slice(0, 3), id);
  await p.click('#room-close');
  assert.equal(await p.evaluate(() => document.activeElement.id), 'filtered-blind');
  assert.equal(await p.locator(visible).count(), audible);
});
test('fallback copy action, feature selector, saved navigation and Back', async (t) => {
  const p = await visit(t);
  await p.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined });
    document.execCommand = (action) => {
      if (action === 'copy') window.testCopy = document.activeElement.value;
      return true;
    };
  });
  await p.click('[data-number="001"] .copy-quick');
  assert.match(await p.evaluate(() => window.testCopy), /滑入与滑出/);
  await p.click('[data-feature="187"]');
  await p.waitForFunction(() => !document.getElementById('feature-film').paused);
  await p.click('#feature-open');
  assert.match(await p.textContent('#room-name'), /^187/);
  assert.ok(await p.locator('#feature-film').evaluate((v) => v.paused));
  await p.click('#room-content .entry-prompt summary');
  await p.click('#room-content .entry-prompt button');
  assert.match(await p.evaluate(() => window.testCopy), /立体书/);
  await p.goBack();
  await p.waitForSelector('#film-room', { state: 'hidden' });
  if (!(await p.locator('.principles').evaluate((d) => d.open))) await p.click('.principles>summary');
  await p.click('.frame-demo>summary');
  await p.selectOption('#example', 'sim');
  assert.match(await p.textContent('#caption'), /模拟/);
});
test('every captioned clip has matching offline cues and each old anchor still opens', async (t) => {
  const p = await visit(t, 'atlas.en.html#sample-move-01');
  assert.match(await p.textContent('#room-name'), /^001/);
  for (const id of Object.keys(inputs).filter(cueCount)) {
    await p.evaluate((id) => (location.hash = '#entry-' + id), id);
    await p.waitForFunction((id) => document.getElementById('room-name').textContent.startsWith(id), id);
    const lines = await p.evaluate(() =>
      Array.from(document.getElementById('room-film').textTracks[0].cues, (c) => c.text),
    );
    assert.equal(lines.length, cueCount(id));
  }
});
test('small and large screens keep the catalog and player within the viewport', async (t) => {
  for (const lang of ['atlas.html', 'atlas.en.html']) {
    const p = await visit(t, lang);
    const front = await p.locator('.mast nav a').first().getAttribute('href');
    assert.equal(front, lang.replace('atlas', 'index'));
    for (const width of [320, 375, 390, 480, 650, 731, 840, 910, 1024, 1280, 1920]) {
      await p.setViewportSize({ width, height: 844 });
      const overflow = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
      assert.ok(!overflow, lang + ' overflows at ' + width);
    }
    await p.setViewportSize({ width: 375, height: 780 });
    await p.click('#entry-187');
    await p.waitForSelector('#room-film');
    const r = await p.evaluate(() => {
      let d = document.getElementById('film-room');
      return [d.clientWidth, d.scrollWidth];
    });
    assert.equal(r[0], r[1]);
  }
});

test('hover starts a single muted preview and releasing the card drops its media', async (t) => {
  const page = await visit(t, 'atlas.html#catalog', { reducedMotion: 'no-preference' });
  await page.hover('#entry-001');
  await page.waitForFunction(() => document.querySelector('#entry-001 video')?.paused === false);
  assert.equal(await page.locator('.poster video').count(), 1);
  assert.ok(await page.locator('.poster video').evaluate((v) => v.muted));
  await page.hover('#search');
  await page.waitForSelector('.poster video', { state: 'detached' });
});

if (process.env.ATLAS_ALL === '1')
  test('each catalog card opens a decodable video of the right duration', async (t) => {
    const page = await visit(t);
    const result = await page.evaluate(async () => {
      const cards = Array.from(document.querySelectorAll('article.card'));
      const v = document.getElementById('room-film');
      const failed = [];
      for (const card of cards) {
        const id = card.dataset.number;
        const loaded = new Promise((resolve) => {
          const done = (result) => {
            clearTimeout(timer);
            v.removeEventListener('loadeddata', success);
            v.removeEventListener('error', failure);
            resolve(result);
          };
          const timer = setTimeout(() => done(false), 5000);
          const success = () => done(true),
            failure = () => done(false);
          v.addEventListener('loadeddata', success, { once: true });
          v.addEventListener('error', failure, { once: true });
        });
        card.querySelector('.open-study').click();
        if (
          !(await loaded) ||
          !v.src.endsWith('/' + id + '.mp4') ||
          v.videoWidth !== 1280 ||
          v.videoHeight !== 720 ||
          Math.abs(v.duration - Number(card.dataset.frameCount) / 24) > 0.08
        )
          failed.push(id);
        document.getElementById('room-close').click();
      }
      return { count: cards.length, failed };
    });
    assert.deepEqual(result, { count: 200, failed: [] });
  });
test('the eight research pages keep their figures, translation links and site navigation', async (t) => {
  for (const lang of ['zh', 'en']) {
    const page = await visit(t, 'references/methods.' + lang + '.html#route-b', {
      viewport: { width: 375, height: 812 },
    });
    const link = await page.locator('#language').getAttribute('href');
    assert.ok(link.endsWith('#route-b'));
    for (const name of ['methods', 'research', 'expansion', 'github']) {
      await page.goto(new URL('references/' + name + '.' + lang + '.html', root).href);
      assert.equal(await page.locator('main').count(), 1, name);
      assert.equal(await page.locator('main h1').count(), 1, name);
      await page.keyboard.press('Tab');
      assert.equal(await page.locator('a.skip:focus').count(), 1, name);
      const target = await page.locator('a.skip').getAttribute('href');
      await page.keyboard.press('Enter');
      await page.waitForFunction(
        (hash) =>
          location.hash === hash &&
          document.activeElement.id === hash.slice(1) &&
          document.getElementById('language').hash === hash,
        target,
      );
      const report = await page.evaluate(async () => {
        const images = Array.from(document.images);
        for (const img of images) img.loading = 'eager';
        await Promise.allSettled(images.map((img) => img.decode()));
        return {
          bad: images.filter((img) => !img.naturalWidth).length,
          overflow: document.documentElement.scrollWidth - innerWidth,
        };
      });
      assert.equal(report.bad, 0, name);
      assert.equal(report.overflow, 0, name + ' ' + lang);
    }
  }
});
