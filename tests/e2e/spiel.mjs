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
  shot(name) {
    return this.page.screenshot({ path: join(SHOTS, `${name}.png`) });
  }

  /** Klickt, wartet bis die Handlung ankommt, und liest oder überspringt dann den Text. */
  async act(click) {
    const n = await this.page.evaluate(() => window.__laeufe);
    await click();
    await until('Handlung', () => this.page.evaluate((k) => window.__laeufe > k, n));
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

  /** Sucht einen Punkt, an dem das Ziel wirklich oben liegt. Verdeckte Ziele fallen so auf. */
  async point(id) {
    const p = await this.page.evaluate((id) => {
      const el = document.querySelector(`.spot[data-ziel="${id}"]`);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      for (const fy of [0.5, 0.3, 0.7, 0.15, 0.85]) for (const fx of [0.5, 0.3, 0.7, 0.12, 0.88]) {
        const x = r.left + r.width * fx;
        const y = r.top + r.height * fy;
        if (document.elementFromPoint(x, y)?.closest('.spot') === el) return [x, y];
      }
      return null;
    }, id);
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
  }
  async raetsel(id, how) {
    await this.page.waitForSelector(`.raetsel[data-panel="${id}"]`);
    if (this.foto) await this.shot(`raetsel-${id}`);
    await this.act(() => this.plan.loesung[id](this, how));
  }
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
  const rects = els.map((e) => [e, e.getBoundingClientRect()]);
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
  if (!open) {
    const s = document.querySelector('.scene').getBoundingClientRect();
    const h = root.getBoundingClientRect();
    if (Math.min(s.right, h.right) - Math.max(s.left, h.left) > 1 && Math.min(s.bottom, h.bottom) - Math.max(s.top, h.top) > 1) out.push('Leiste liegt auf der Szene');
    if (s.width < W * 0.5) out.push(`Szene nur ${Math.round(s.width)} px breit`);
  }
  return out;
});
