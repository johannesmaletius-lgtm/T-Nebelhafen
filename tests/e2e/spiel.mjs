// Gemeinsames für alle Kapitel: Server für dist, Spielfigur mit echten Klicks, Layoutprüfung.
import { createServer } from 'node:http';
import { mkdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = fileURLToPath(new URL('../../dist/', import.meta.url));
const SHOTS = fileURLToPath(new URL('./shots/', import.meta.url));
const BASE = '/T-Nebelhafen/';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff' };
mkdirSync(SHOTS, { recursive: true });

/** Liefert dist nur unter /T-Nebelhafen/ aus, wie später bei einer Unterseite. */
export const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = join(DIST, normalize(path.slice(BASE.length) || 'index.html'));
  try {
    if (!path.startsWith(BASE) || !file.startsWith(DIST) || !statSync(file).isFile()) throw 0;
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
export const origin = `http://127.0.0.1:${server.address().port}`;

export const assert = (ok, text) => {
  if (!ok) throw new Error(text);
};
export const until = async (what, fn, ms = 20000) => {
  const end = Date.now() + ms;
  for (;;) {
    const v = await fn();
    if (v) return v;
    if (Date.now() > end) throw new Error(`Zeit abgelaufen: ${what}`);
    await new Promise((r) => setTimeout(r, 40));
  }
};

export class Spiel {
  /** plan: { nr, wege, loesung, optional, ende } aus der Kapiteldatei. */
  constructor(page, name, plan, { text = 'esc', neuLaden = false, wege = 'tuer' } = {}) {
    Object.assign(this, { page, name, plan, text, neuLaden, wege, problems: [], lines: 0 });
    page.on('pageerror', (e) => this.problems.push(`JS: ${e.message}`));
    page.on('console', (m) => m.type() === 'error' && this.problems.push(`Konsole: ${m.text()}`));
    page.on('response', (r) => r.status() >= 400 && this.problems.push(`HTTP ${r.status()}: ${r.url()}`));
    page.on('request', (r) => !/^(data|blob):/.test(r.url()) && !r.url().startsWith(origin) && this.problems.push(`Fremde Anfrage: ${r.url()}`));
  }
  async open() {
    await this.page.addInitScript(() => {
      window.__laeufe = 0;
      const start = () => new MutationObserver((l) => l.forEach((m) => m.target.hasAttribute('data-laeuft') && window.__laeufe++)).observe(document.getElementById('app'), { attributes: true, attributeFilter: ['data-laeuft'] });
      document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
    });
    await this.page.goto(origin + BASE);
    await this.page.waitForSelector('#app[data-bereit]');
    return this;
  }
  /** 'weiter' setzt fort, 'standard' und 'entspannt' beginnen das Kapitel aus dem Plan. */
  async start(what) {
    if (what === 'weiter' || this.plan.nr === 1) return this.act(() => this.page.click(`[data-start="${what}"]`));
    await this.page.click('[data-start="kapitel"]');
    return this.act(() => this.page.click(`[data-kapitel="${this.plan.nr}"] [data-modus="${what}"]`));
  }
  /** Der automatische Spielstand ist die einzige Quelle: So prüft jeder Schritt auch das Speichern. */
  async state(slot = 'auto') {
    return JSON.parse(await this.page.evaluate((k) => localStorage.getItem(`nebelhafen.${k}`), slot)).state;
  }
  async has(flag) {
    return !!(await this.state()).flags[flag];
  }
  /** foto = true oder ein Text, der vor jedem Bildnamen steht, etwa 'handy-'. */
  get vorn() {
    return typeof this.foto === 'string' ? this.foto : '';
  }
  shot(name) {
    return this.page.screenshot({ path: join(SHOTS, `${name}.png`) });
  }

  /** Klickt, wartet bis die Handlung ankommt, und liest oder überspringt dann den Text. */
  async act(click) {
    const n = await this.page.evaluate(() => window.__laeufe);
    await click();
    // A real path animation must finish before the action starts. On CI the
    // software renderer can take over 20s for a long walk; don't miss a valid
    // action at the finish line. Never repeat or force the click on timeout.
    await until('Handlung', () => this.page.evaluate((k) => window.__laeufe > k, n), 45000);
    await this.settle();
  }
  async settle() {
    for (;;) {
      const s = await this.page.evaluate(() => {
        const app = document.getElementById('app');
        const b = document.querySelector('.bubble.an')?.getBoundingClientRect();
        const r = document.querySelector('.scene').getBoundingClientRect();
        return {
          doc: !!document.querySelector('.dokument'),
          run: app.hasAttribute('data-laeuft'),
          line: document.querySelector('.bubble.an')?.textContent ?? '',
          off: Math.round(Math.abs(document.querySelector('.canvas').getBoundingClientRect().bottom - r.bottom)),
          cut: b ? b.left < r.left - 1 || b.right > r.right + 1 || b.top < r.top - 1 || b.bottom > r.bottom + 1 : false,
          at: b ? [b, r].map((q) => [q.left, q.top, q.right, q.bottom].map(Math.round).join(' ')).join(' in ') : '',
        };
      });
      if (s.cut) this.problems.push(`Text ragt aus der Szene (${s.at}): ${s.line}`);
      if (s.off > 1) this.problems.push(`Bild ist um ${s.off} px verschoben`);
      if (s.doc) await this.page.click('.dokument [data-zu]');
      else if (s.line) {
        this.lines++;
        if (this.text === 'esc') await this.page.keyboard.press('Escape');
        else {
          const box = await this.page.locator('.scene').boundingBox();
          await this.page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
        }
        await until('nächste Zeile', () => this.page.evaluate((t) => (document.querySelector('.bubble.an')?.textContent ?? '') !== t, s.line));
      } else if (!s.run) return;
      await new Promise((r) => setTimeout(r, 25));
    }
  }

  /** Wischt mit dem Finger, sonst zieht die Maus. */
  async wisch(dx) {
    const b = await this.page.locator('.scene').boundingBox();
    const y = b.y + b.height * 0.55;
    const x = b.x + b.width / 2 - dx / 2;
    if (this.finger) {
      const send = (type, px) => this.finger.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: px, y }] });
      await send('touchStart', x);
      for (let i = 1; i <= 6; i++) await send('touchMove', x + (dx * i) / 6);
      await send('touchEnd');
    } else {
      await this.page.mouse.move(x, y);
      await this.page.mouse.down();
      await this.page.mouse.move(x + dx, y, { steps: 6 });
      await this.page.mouse.up();
    }
  }
  async halten(x, y) {
    await this.finger.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await this.page.waitForTimeout(650);
    await this.finger.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  /** Wartet, bis die Kamera steht, und holt das Ziel bei Bedarf ins Bild. */
  async insBild(id) {
    for (let i = 0; i < 8; i++) {
      let last = '';
      await until('Kamera steht', async () => {
        // Erst drei Bilder abwarten: Unter Last fährt die Kamera sonst erst nach der Messung los.
        const now = await this.page.evaluate(async () => {
          for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
          return document.querySelector('.layer').style.transform;
        });
        const same = now === last;
        last = now;
        return same;
      });
      const d = await this.page.evaluate((id) => {
        const r = document.querySelector(`.spot[data-ziel="${id}"]`)?.getBoundingClientRect();
        const s = document.querySelector('.scene').getBoundingClientRect();
        if (!r) return 0;
        const seen = Math.min(r.right, s.right) - Math.max(r.left, s.left);
        return seen >= Math.min(r.width, 40) * 0.9 ? 0 : (s.left + s.right - r.left - r.right) / 2;
      }, id);
      if (!d) return;
      await this.wisch(Math.sign(d) * Math.min(Math.abs(d), 240));
    }
  }

  /** Sucht einen Punkt, an dem das Ziel wirklich oben liegt. Verdeckte Ziele fallen so auf. */
  async point(id) {
    // Phaser applies a manual pan on its next update. Under load Chromium can
    // report the old `elementFromPoint` result once after the CSS transform
    // was requested. Retry the real hit test, never synthesize an invisible hit.
    let p = null;
    for (let attempt = 0; attempt < 3 && !p; attempt++) {
      await this.insBild(id);
      p = await this.page.evaluate((id) => {
        const el = document.querySelector(`.spot[data-ziel="${id}"]`);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        // Search the actually visible part rather than sampling positions outside
        // the scene when portrait panning has clipped the target.
        const s = document.querySelector('.scene').getBoundingClientRect();
        const left = Math.max(r.left, s.left, 0), right = Math.min(r.right, s.right, innerWidth);
        const top = Math.max(r.top, s.top, 0), bottom = Math.min(r.bottom, s.bottom, innerHeight);
        if (right <= left || bottom <= top) return null;
        for (const fy of [0.5, 0.3, 0.7, 0.15, 0.85]) for (const fx of [0.5, 0.3, 0.7, 0.12, 0.88]) {
          const x = left + (right - left) * fx;
          const y = top + (bottom - top) * fy;
          if (document.elementFromPoint(x, y)?.closest('.spot') === el) return [x, y];
        }
        return null;
      }, id);
      if (!p && attempt < 2) {
        // A partly visible rectangle can still be covered. Try moving its
        // centre into view, using a real swipe, before repeating the hit test.
        const dx = await this.page.evaluate((id) => {
          const r = document.querySelector(`.spot[data-ziel="${id}"]`)?.getBoundingClientRect();
          const s = document.querySelector('.scene').getBoundingClientRect();
          return r ? (s.left + s.right - r.left - r.right) / 2 : 0;
        }, id);
        if (Math.abs(dx) >= 12) await this.wisch(Math.sign(dx) * Math.min(Math.abs(dx), 240));
        await this.page.waitForTimeout(80);
      }
    }
    assert(p, `Ziel ${id} ist nicht anklickbar`);
    return p;
  }
  async spot(id, opts) {
    const [x, y] = await this.point(id);
    await this.act(() => this.page.mouse.click(x, y, opts));
  }
  async verb(verb, id, item) {
    if (item) {
      if (verb !== 'benutzen') await this.page.click(`[data-verb="${verb}"]`);
      await this.page.click(`[data-item="${item}"]`);
    } else await this.page.click(`[data-verb="${verb}"]`);
    if (await this.page.locator(`.spot[data-ziel="${id}"]`).count()) return this.spot(id);
    return this.act(() => this.page.click(`[data-item="${id}"]`));
  }
  async als(c) {
    if ((await this.state()).active !== c) await this.act(() => this.page.click(`[data-figur="${c}"]`));
    assert((await this.state()).active === c, `${c} ist nicht aktiv`);
    return this;
  }
  async room() {
    const s = await this.state();
    return s.pos[s.active].room;
  }
  async geh(to) {
    for (let i = 0; i < 5; i++) {
      const at = await this.room();
      if (at === to) return this;
      if (this.wege === 'karte' && (await this.state()).discovered.includes(to)) {
        await this.page.click('[data-tool="wege"]');
        await this.act(() => this.page.click(`[data-ort="${to}"]`));
      } else await this.spot(this.plan.wege[at][to] ?? this.plan.wege[at]['*'], this.wege === 'schnell' ? { clickCount: 2, delay: 5 } : {});
    }
    throw new Error(`Kein Weg nach ${to}`);
  }
  async bring(item, to) {
    const s = await this.state();
    const from = Object.keys(s.inv).find((c) => s.inv[c].includes(item));
    if (from === to) return this;
    await (await this.als(from)).geh(s.pos[to].room);
    await this.verb('geben', to, item);
    assert((await this.state()).inv[to].includes(item), `${item} kam nicht an`);
    return this;
  }
  async rede(npc, topic) {
    if (!(await this.page.locator('.themen:not([hidden])').count())) await this.verb('reden', npc);
    await this.act(() => this.page.click(`[data-thema="${topic}"]`));
    if (await this.page.locator('.themen:not([hidden]) [data-thema="ende"]').count()) await this.page.click('[data-thema="ende"]');
  }

  /** Falsche Antwort: Rückmeldung im Rätsel, kein Fortschritt. */
  async falsch(click) {
    const before = JSON.stringify((await this.state()).flags);
    await click();
    await until('Rückmeldung', () => this.page.evaluate(() => (document.querySelector('.antwort')?.textContent ?? '').length > 5));
    assert(JSON.stringify((await this.state()).flags) === before, 'Falsche Antwort hat Fortschritt gemacht');
    const off = await this.page.evaluate(() => {
      const r = document.querySelector('.antwort').getBoundingClientRect();
      // Die Einblendung beginnt 5 px tiefer.
      return Math.round(Math.max(-r.top, r.bottom - innerHeight - 5));
    });
    if (off > 1) this.problems.push(`Rätsel ${await this.page.getAttribute('.raetsel', 'data-panel')}: Antwort liegt ${off} px außerhalb`);
    const bare = await this.page.evaluate(() => { const e = document.querySelector('.raetsel'); return e.scrollHeight - e.clientHeight; });
    if (bare > 2) this.problems.push(`Rätsel ${await this.page.getAttribute('.raetsel', 'data-panel')}: ${bare} px stehen ohne Hintergrund da`);
    const cut = await this.page.evaluate(() => { const e = document.querySelector('.antwort'); return e.scrollHeight - e.clientHeight; });
    if (cut > 1) this.problems.push(`Rätsel ${await this.page.getAttribute('.raetsel', 'data-panel')}: Antwort ist um ${cut} px abgeschnitten`);
  }
  async raetsel(id, how) {
    await this.page.waitForSelector(`.raetsel[data-panel="${id}"]`);
    if (this.foto) await this.shot(`${this.vorn}raetsel-${id}`);
    for (const p of await layout(this.page)) this.problems.push(`Rätsel ${id}: ${p}`);
    if (await this.page.evaluate(() => document.querySelector('.overlay').scrollTop > 0)) this.problems.push(`Rätsel ${id} öffnet sich verrutscht`);
    await this.act(() => this.plan.loesung[id](this, how));
  }
}

/** Fenster eines Telefons hochkant. Danach finger(g), damit jeder Klick eine Berührung ist. */
export const TELEFON = [{ width: 390, height: 664 }, { text: 'klick' }, { hasTouch: true, isMobile: true, deviceScaleFactor: 2 }];
export async function finger(g) {
  g.finger = await g.page.context().newCDPSession(g.page);
  g.page.click = (sel) => g.page.tap(sel);
  g.page.mouse.click = (x, y) => g.page.touchscreen.tap(x, y);
}

/** Dreht ein Feld mit ‹ › so lange, bis der Wert dasteht. */
export const drehen = async (g, feld, ziel, knopf) => {
  const row = `[data-feld="${feld}"]`;
  for (let i = 0; i < 6; i++) {
    if ((await g.page.textContent(`${row} output`)).trim() === ziel) return;
    await g.page.click(`${row} button:${knopf}`);
  }
  throw new Error(`${feld} lässt sich nicht auf ${ziel} stellen`);
};
/** Spielt Schritte [Flag, Handlung]; schon gesetzte Flags werden übersprungen. */
export async function spiele(g, steps) {
  for (const [flag, run] of steps) {
    if (await g.has(flag)) continue;
    try {
      await run(g);
      assert((await g.has(flag)) || ((await g.state()).mode === 'entspannt' && (g.plan.optional ?? []).includes(flag)), 'kein Fortschritt');
    } catch (e) {
      await g.shot(`fehler-${g.name}`);
      throw new Error(`Schritt ${flag}: ${e.message.split('\n')[0]}`);
    }
    if (g.neuLaden && flag !== g.plan.ende) {
      const before = JSON.stringify(await g.state());
      await g.page.reload();
      await g.page.waitForSelector('#app[data-bereit]');
      await g.start('weiter');
      assert(JSON.stringify(await g.state()) === before, `Neuladen nach ${flag} hat den Spielstand verändert`);
    }
  }
}
/** Alles in der Leiste sichtbar, nichts übereinander, keine Bildlaufleiste. */
export const layout = (page) => page.evaluate(() => {
  const out = [];
  const W = innerWidth;
  const H = innerHeight;
  if (document.documentElement.scrollWidth > W || document.documentElement.scrollHeight > H) out.push('Seite rollt');
  const open = !document.querySelector('.overlay').hidden;
  const root = document.querySelector(open ? '.overlay' : '.hud');
  const els = [...root.querySelectorAll('button, .fach, h1, h2, input')].filter((e) => e.checkVisibility({ visibilityProperty: true }));
  // Lange Gesprächslisten rollen. Was dort abgeschnitten ist, verdeckt nichts.
  const rects = els.map((e) => {
    const r = e.getBoundingClientRect();
    const t = e.closest('.themen')?.getBoundingClientRect();
    return [e, t ? { left: r.left, right: r.right, top: Math.max(r.top, t.top), bottom: Math.min(r.bottom, t.bottom) } : r];
  }).filter(([, r]) => r.bottom > r.top);
  const name = (e) => (e.getAttribute('aria-label') || e.textContent || e.className).trim().slice(0, 30);
  for (const [e, r] of rects) {
    if (r.left < -1 || r.right > W + 1) out.push(`${name(e)} ragt seitlich heraus`);
    if (!open && (r.top < 0 || r.bottom > H + 1)) out.push(`${name(e)} ist abgeschnitten`);
    if (e.scrollWidth > e.clientWidth + 2 && e.tagName === 'BUTTON') out.push(`Text in ${name(e)} läuft über`);
  }
  for (let i = 0; i < rects.length; i++) for (let k = i + 1; k < rects.length; k++) {
    const [a, x] = rects[i];
    const [b, y] = rects[k];
    if (a.contains(b) || b.contains(a)) continue;
    if (Math.min(x.right, y.right) - Math.max(x.left, y.left) > 2 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 2) out.push(`${name(a)} überdeckt ${name(b)}`);
  }
  if (open) {
    // Was oben aus dem Fenster ragt, lässt sich nicht heranrollen.
    const weg = Math.round(root.getBoundingClientRect().top - root.scrollTop - root.firstElementChild.getBoundingClientRect().top);
    if (weg > 1) out.push(`${weg} px sind oben abgeschnitten`);
  }
  if (!open) {
    const s = document.querySelector('.scene').getBoundingClientRect();
    const h = root.getBoundingClientRect();
    if (Math.min(s.right, h.right) - Math.max(s.left, h.left) > 1 && Math.min(s.bottom, h.bottom) - Math.max(s.top, h.top) > 1) out.push('Leiste liegt auf der Szene');
    if (s.width < W * 0.5) out.push(`Szene nur ${Math.round(s.width)} px breit`);
  }
  return out;
});
