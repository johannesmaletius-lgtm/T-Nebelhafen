// Run separately after npm run build: node tests/e2e/audio-smoke.mjs
// Native AudioContext, actual pointer input, local game and real save; no speakers required.
import { chromium } from 'playwright';
import { Spiel, server, origin, assert, until, TELEFON } from './spiel.mjs';

let browser;
try {
  browser = await chromium.launch(process.env.CHROMIUM_EXECUTABLE ? { executablePath: process.env.CHROMIUM_EXECUTABLE, args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } : {});
  for (const [label, viewport] of [['desktop', { width: 1280, height: 800 }], ['phone', TELEFON[0]]]) {
    const context = await browser.newContext({ viewport, ...(label === 'phone' ? { isMobile: true, hasTouch: true } : {}) });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => {
      const Native = window.AudioContext;
      const stats = (window.__nebelAudioSmoke = { contexts: 0, states: [], sources: [] });
      window.AudioContext = class extends Native {
        constructor(...args) {
          super(...args);
          stats.contexts++;
          stats.states.push(this.state);
          this.addEventListener('statechange', () => stats.states.push(this.state));
        }
        createBufferSource() {
          const s = super.createBufferSource(), start = s.start.bind(s);
          s.start = (...args) => {
            stats.sources.push({ loop: s.loop, duration: s.buffer?.duration ?? 0 });
            return start(...args);
          };
          return s;
        }
      };
    });
    const stats = () => page.evaluate(() => window.__nebelAudioSmoke);
    const g = await new Spiel(page, label + '-audio', { nr: 1 }).open();
    assert((await stats()).contexts === 0, label + ': audio auto-started');
    await g.start('standard');
    await until(label + ': native audio', async () => (await stats()).sources.some(s => s.loop));
    assert((await stats()).contexts === 1, label + ': duplicate contexts');
    assert((await stats()).states.includes('running'), label + ': audio still suspended');
    await g.verb('nehmen', 'paket_bank');
    await until(label + ': foley', async () => (await stats()).sources.some(s => !s.loop && s.duration > 0));
    const saved = await g.state();
    await page.click('[data-tool="menue"]');
    const sound = page.getByRole('group', { name: 'Sound', exact: true });
    await sound.getByRole('button', { name: 'Quiet', exact: true }).click();
    assert(await sound.getByRole('button', { name: 'Quiet', exact: true }).getAttribute('aria-pressed') === 'true', 'quiet not selected');
    await sound.getByRole('button', { name: 'Mute', exact: true }).click();
    assert(await sound.getByRole('button', { name: 'Mute', exact: true }).getAttribute('aria-pressed') === 'true', 'mute not selected');
    assert((await page.evaluate(() => JSON.parse(localStorage.getItem('nebelhafen.optionen')).sound)) === 'off', 'mute not persisted');
    assert(JSON.stringify(await g.state()) === JSON.stringify(saved), 'Sound settings altered the game state');
    await page.goto(origin + '/T-Nebelhafen/');
    await page.waitForSelector('#app[data-bereit]');
    await g.start('weiter');
    assert((await stats()).contexts === 0, label + ': muted game created AudioContext');
    assert(errors.length === 0, errors.join('\n'));
    console.log('ok', label, 'native audio unlock, foley, quiet, mute, persisted options, unchanged save');
    await context.close();
  }
} finally {
  await browser?.close();
  server.close();
}
