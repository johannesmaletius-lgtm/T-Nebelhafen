// Browserprüfung am fertigen Build: echte Klicks, kein Eingriff in den Spielstand.
// Aufruf: npm run build && npm run e2e [-- Szenario …]
import { createServer } from 'node:http';
import { mkdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const DIST = fileURLToPath(new URL('../../dist/', import.meta.url));
const SHOTS = fileURLToPath(new URL('./shots/', import.meta.url));
const BASE = '/T-Nebelhafen/';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff' };
mkdirSync(SHOTS, { recursive: true });

/** Liefert dist nur unter /T-Nebelhafen/ aus, wie später bei einer Unterseite. */
const server = createServer((req, res) => {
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
const origin = `http://127.0.0.1:${server.address().port}`;

const assert = (ok, text) => {
  if (!ok) throw new Error(text);
};
const until = async (what, fn, ms = 20000) => {
  const end = Date.now() + ms;
  for (;;) {
    const v = await fn();
    if (v) return v;
    if (Date.now() > end) throw new Error(`Zeit abgelaufen: ${what}`);
    await new Promise((r) => setTimeout(r, 40));
  }
};

const NEXT = {
  hafenplatz: { fundbuero: 'tuer_fundbuero', funkwerkstatt: 'weg_funk', hafentor: 'weg_tor', leuchtturm: 'weg_tor' },
  fundbuero: { '*': 'aus_fundbuero' },
  funkwerkstatt: { '*': 'aus_funk' },
  hafentor: { leuchtturm: 'tor', '*': 'weg_platz' },
  leuchtturm: { '*': 'aus_turm' },
};

class Spiel {
  constructor(page, name, { text = 'esc', neuLaden = false, wege = 'tuer' } = {}) {
    Object.assign(this, { page, name, text, neuLaden, wege, problems: [], lines: 0 });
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
  start(what) {
    return this.act(() => this.page.click(`[data-start="${what}"]`));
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
        const now = await this.page.evaluate(() => document.querySelector('.layer').style.transform);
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
    await this.insBild(id);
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
      } else await this.spot(NEXT[at][to] ?? NEXT[at]['*'], this.wege === 'schnell' ? { clickCount: 2, delay: 5 } : {});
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
  }
  async raetsel(id, how) {
    await this.page.waitForSelector(`.raetsel[data-panel="${id}"]`);
    if (this.foto) await this.shot(`${this.foto}raetsel-${id}`);
    for (const p of await layout(this.page)) this.problems.push(`Rätsel ${id}: ${p}`);
    if (await this.page.evaluate(() => document.querySelector('.overlay').scrollTop > 0)) this.problems.push(`Rätsel ${id} öffnet sich verrutscht`);
    await this.act(() => LOESUNG[id](this, how));
  }
}

const drehen = async (g, feld, ziel, knopf) => {
  const row = `[data-feld="${feld}"]`;
  for (let i = 0; i < 6; i++) {
    if ((await g.page.textContent(`${row} output`)).trim() === ziel) return;
    await g.page.click(`${row} button:${knopf}`);
  }
  throw new Error(`${feld} lässt sich nicht auf ${ziel} stellen`);
};
const LOESUNG = {
  async karte(g, how = 'ziehen') {
    const r = await g.page.locator('.p-karte svg').boundingBox();
    const at = (x, y) => [r.x + (x / 800) * r.width, r.y + (y / 460) * r.height];
    if (how === 'ziehen') {
      await g.page.mouse.move(...at(240, 285));
      await g.page.mouse.down();
      await g.page.mouse.move(...at(420, 230), { steps: 5 });
      await g.falsch(() => g.page.mouse.up());
      await g.page.mouse.down();
      await g.page.mouse.move(...at(473, 187), { steps: 5 });
      await g.page.mouse.up();
    } else if (how === 'tasten') {
      await g.page.focus('.p-karte svg');
      for (let i = 0; i < 8; i++) await g.page.keyboard.press('ArrowUp');
      for (let i = 0; i < 18; i++) await g.page.keyboard.press('ArrowRight');
    } else {
      for (let i = 0; i < 4; i++) await g.page.click('.pfeile button:nth-child(2)');
      for (let i = 0; i < 9; i++) await g.page.click('.pfeile button:nth-child(4)');
    }
  },
  async stempel(g) {
    await g.falsch(() => g.page.click('[data-wahl="nz7"]'));
    await g.page.click('[data-wahl="nz4"]');
  },
  async stecker(g) {
    await g.falsch(() => g.page.click('[data-wahl="z2mond"]'));
    await g.page.click('[data-wahl="z3mond"]');
  },
  async signal(g) {
    if ((await g.state()).mode === 'standard') {
      await g.falsch(() => g.page.click('.geraet .haupt'));
      await drehen(g, 'sender', 'Hafenamt', 'last-of-type');
      await drehen(g, 'tag', 'Freitag', 'last-of-type');
      await drehen(g, 'meldung', 'Übernahme', 'last-of-type');
    }
    await g.page.click('.geraet .haupt');
  },
  async formular(g) {
    await g.page.click('.p-formular label:has([value="abt2"])');
    await g.page.click('.p-formular label:has([value="zeit"])');
    await g.falsch(() => g.page.click('.p-formular .haupt'));
    await g.page.click('.p-formular label:has([value="abt4"])');
    await g.page.click('.p-formular .haupt');
  },
  async uhren(g) {
    const put = async (b, u) => {
      await g.page.click(`[data-beleg="${b}"]`);
      await g.page.click(`[data-uhr="${u}"]`);
    };
    await put('plan', 'uhr1');
    await put('band', 'uhr2');
    await put('register', 'uhr3');
    await g.falsch(() => g.page.click('.p-uhren > .haupt'));
    for (const u of ['uhr1', 'uhr2']) {
      await g.page.click(`[data-uhr="${u}"]`); // zurück in die Hand
      await g.page.click('.beleg.gewaehlt'); // und ablegen
    }
    await put('band', 'uhr1');
    await put('plan', 'uhr2');
    await g.page.click('.p-uhren > .haupt');
  },
  async rolle(g) {
    await g.falsch(() => g.page.click('.p-rolle .haupt'));
    await drehen(g, 'wochentag', 'DO', 'last-of-type');
    await drehen(g, 'tag', '11', 'last-of-type');
    await g.page.click('.p-rolle .haupt');
  },
  async buch(g) {
    await g.falsch(() => g.page.click('[data-wahl="z2"]'));
    await g.page.click('[data-wahl="z4"]');
  },
};

// ---------------------------------------------------------------- Wege durch das Kapitel
const P = [
  ['p_paket', async (g) => (await g.als('mara')).verb('nehmen', 'paket_bank')],
  ['p_fahrplan', async (g) => (await g.als('mara')).spot('fahrplan')],
  ['P', async (g) => (await g.als('mara')).verb('benutzen', 'telefon')],
];
const A = [
  ['a_etikett', async (g) => (await (await g.bring('paket', 'mara')).als('mara')).verb('oeffnen', 'paket')],
  ['A1', async (g) => {
    await (await g.als('mara')).geh('fundbuero');
    await g.verb('benutzen', 'karte', 'adresskarte');
    await g.raetsel('karte', g.karte);
  }],
  ['a_stempel', async (g) => {
    await (await g.als('bodo')).geh('fundbuero');
    await g.spot('register');
    await g.raetsel('stempel');
  }],
  ['A2', async (g) => {
    await (await g.als('bodo')).geh('fundbuero');
    await g.rede('tidemann', 'tm_stempel');
  }],
];
const funk = async (g) => (await g.als('ada')).geh('funkwerkstatt');
const B = [
  ['b_modul', async (g) => (await funk(g)).verb('ansehen', 'pruefmodul')],
  ['b_blatt', async (g) => (await funk(g)).spot('geraeteblatt')],
  ['B1', async (g) => {
    await (await funk(g)).verb('oeffnen', 'schubladen');
    await g.raetsel('stecker');
  }],
  ['b_ein', async (g) => (await funk(await g.bring('steckmodul', 'ada'))).verb('benutzen', 'pruefmodul', 'steckmodul')],
  ['b_kalender', async (g) => (await funk(g)).spot('kalender')],
  ['b_signal', async (g) => {
    await (await funk(g)).verb('benutzen', 'pruefmodul');
    await g.raetsel('signal');
  }],
  ['B2', async (g) => (await funk(await g.bring('leerkassette', 'ada'))).verb('benutzen', 'rekorder', 'leerkassette')],
];
const C = [
  ['c_schild', async (g) => (await (await g.als('bodo')).geh('hafentor')).spot('schild')],
  ['c_schenk', async (g) => (await (await g.als('bodo')).geh('hafentor')).rede('schenk', 'sk_tor')],
];
const FORM = [
  ['c_beleg', async (g) => {
    if ((await g.state()).mode !== 'standard') return;
    await (await (await g.bring('lieferbeleg', 'mara')).als('mara')).geh('fundbuero');
    await g.verb('geben', 'tidemann', 'lieferbeleg');
  }],
  ['C2', async (g) => {
    await (await g.als('bodo')).geh('fundbuero');
    if ((await g.state()).mode === 'standard') {
      await g.rede('tidemann', 'tm_formular');
      await g.raetsel('formular');
    } else await g.rede('tidemann', 'tm_nachweis_kurz');
  }],
];
const D = [
  ['d_zeit', async (g) => (await (await (await g.bring('kassette', 'ada')).als('ada')).geh('hafentor')).verb('geben', 'schenk', 'kassette')],
  ['d_nachweis', async (g) => (await (await (await g.bring('nachweis', 'bodo')).als('bodo')).geh('hafentor')).rede('schenk', 'sk_nachweis')],
  ['e_ankunft', async (g) => g.geh('leuchtturm')],
  ['e_uhren', async (g) => (await g.spot('uhren'), g.raetsel('uhren'))],
  ['e_rolle', async (g) => (await g.spot('rolle'), g.raetsel('rolle'))],
  ['E', async (g) => (await g.spot('buch'), g.raetsel('buch'))],
];
const KANN_FEHLEN = ['a_stempel', 'c_beleg'];

async function spiele(g, steps) {
  for (const [flag, run] of steps) {
    if (await g.has(flag)) continue;
    try {
      await run(g);
      assert((await g.has(flag)) || ((await g.state()).mode === 'entspannt' && KANN_FEHLEN.includes(flag)), 'kein Fortschritt');
    } catch (e) {
      await g.shot(`fehler-${g.name}`);
      throw new Error(`Schritt ${flag}: ${e.message.split('\n')[0]}`);
    }
    if (g.neuLaden && flag !== 'E') {
      const before = JSON.stringify(await g.state());
      await g.page.reload();
      await g.page.waitForSelector('#app[data-bereit]');
      await g.start('weiter');
      assert(JSON.stringify(await g.state()) === before, `Neuladen nach ${flag} hat den Spielstand verändert`);
    }
  }
}
async function ende(g) {
  assert((await g.page.textContent('.epilog h1')) === 'Freitag', 'Schlussbild fehlt');
  if (g.foto) await g.shot(`${g.foto}schluss`);
  await g.page.click('[data-start="titel"]');
  assert(await g.page.locator('[data-start="weiter"]').count(), 'Titel bietet kein Weiterspielen an');
}

/** Alles in der Leiste sichtbar, nichts übereinander, keine Bildlaufleiste. */
const layout = (page) => page.evaluate(() => {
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

const SZENARIEN = {
  // Standard, jede Zeile gelesen und weitergeklickt, Rätsel gezogen, Türen zu Fuß
  async standard(neu) {
    const g = await neu({ width: 1440, height: 900 }, { text: 'klick' });
    g.foto = 'laptop-';
    await g.start('standard');
    await spiele(g, [...P, ...A, ...B, ...C, ...FORM, ...D]);
    await ende(g);
    assert(g.lines > 90, `nur ${g.lines} Zeilen gesehen`);
    return `${g.lines} Zeilen`;
  },
  // Entspannt, umgekehrte Reihenfolge, nach jedem Schritt neu geladen
  async entspannt(neu) {
    const g = await neu({ width: 1280, height: 720 }, { neuLaden: true, wege: 'karte' });
    g.karte = 'tasten';
    await g.start('entspannt');
    await spiele(g, [...P, ...C, ...B, ...A, ...FORM, ...D]);
    await ende(g);
    return `${g.lines} Texte übersprungen`;
  },
  // Standard, verschränkte Reihenfolge, Wechsel nach jedem Schritt, reduzierte Bewegung
  async verschraenkt(neu) {
    const g = await neu({ width: 1024, height: 768 }, { wege: 'schnell' }, { reducedMotion: 'reduce' });
    g.karte = 'knoepfe';
    await g.start('standard');
    await spiele(g, P);
    const mix = [];
    for (let i = 0; i < 7; i++) for (const k of [B, C, A]) if (k[i]) mix.push(k[i]);
    await spiele(g, [...mix, ...FORM, ...D]);
    await ende(g);
    return 'reduzierte Bewegung';
  },
  // Abgebrochene Szenen, Speicherplätze, Einstellungen, Hinweise, Tastatur
  async bedienung(neu) {
    const g = await neu({ width: 1280, height: 800 });
    const { page } = g;
    await page.click('[data-start="standard"]');
    await page.waitForSelector('.bubble.an');
    // Mitten im Vorspann neu laden: Stand ist gültig, Vorspann läuft nicht noch einmal.
    await page.reload();
    await page.waitForSelector('#app[data-bereit]');
    await g.start('weiter');
    assert(g.lines === 0, 'Vorspann lief nach dem Neuladen erneut');

    // Laufen abbrechen: neuer Klick zählt, der alte nicht.
    const [tx, ty] = await g.point('telefon');
    await page.click('[data-verb="benutzen"]');
    await page.mouse.click(tx, ty);
    await page.waitForTimeout(250);
    await g.verb('nehmen', 'paket_bank');
    assert(await g.has('p_paket'), 'Klick während des Laufens ging verloren');

    // Szene mit Fortschritt nach der ersten Zeile abbrechen.
    const n = await page.evaluate(() => window.__laeufe);
    const [fx, fy] = await g.point('fahrplan');
    await page.mouse.click(fx, fy);
    await until('Fahrplan', () => page.evaluate((k) => window.__laeufe > k, n));
    await page.waitForSelector('.dokument');
    await page.reload();
    await page.waitForSelector('#app[data-bereit]');
    await g.start('weiter');
    assert((await g.has('p_fahrplan')) && (await g.has('p_klingelt')), 'Abgebrochene Szene hat Fortschritt verloren');

    // Tastatur: Verb, Ziel und Text ohne Maus.
    const tab = async (sel) => {
      for (let i = 0; i < 80; i++) {
        if (await page.evaluate((s) => document.activeElement?.matches(s), sel)) return;
        await page.keyboard.press('Tab');
      }
      throw new Error(`${sel} ist mit Tab nicht erreichbar`);
    };
    await tab('[data-verb="benutzen"]');
    await page.keyboard.press('Enter');
    for (const id of ['gully', 'weg_funk', 'weg_tor']) await page.focus(`[data-ziel="${id}"]`);
    await tab('[data-ziel="telefon"]');
    assert((await page.textContent('.satz')) === 'Benutzen: Telefonzelle', 'Satzzeile stimmt nicht');
    await g.act(() => page.keyboard.press('Enter'));
    assert(await g.has('P'), 'Telefon ging per Tastatur nicht');

    // Speicherplatz schreiben, weiterspielen, laden.
    await page.click('[data-tool="menue"]');
    await g.shot('menue');
    g.problems.push(...(await layout(page)));
    await page.click('[data-speichern="1"]');
    await page.click('.wahl [aria-pressed="false"]:has-text("Groß")');
    await page.keyboard.press('Escape');
    const saved = JSON.stringify(await g.state('1'));
    await g.verb('oeffnen', 'paket');
    assert(await g.has('a_etikett'), 'Paket ging nicht auf');
    await page.click('[data-tool="menue"]');
    assert(await page.locator('.wahl [aria-pressed="true"]:has-text("Groß")').count(), 'Einstellung nicht gemerkt');
    await g.act(() => page.click('[data-laden="1"]'));
    assert(JSON.stringify(await g.state()) === saved, 'Laden stellt nicht denselben Stand her');
    assert(await page.evaluate(() => JSON.parse(localStorage.getItem('nebelhafen.optionen')).text === 'gross'), 'Einstellung verloren');

    // Moduswechsel mitten im Spiel behält den Fortschritt.
    await page.click('[data-tool="menue"]');
    await page.click('.wahl button:has-text("Entspannt")');
    await page.keyboard.press('Escape');
    assert((await g.state()).mode === 'entspannt' && (await g.has('P')), 'Moduswechsel hat Fortschritt verloren');

    // Notizbuch beim Gehen: Die Handlung wartet nicht heimlich dahinter.
    const [bx, by] = await g.point('bank');
    const runs = await page.evaluate(() => window.__laeufe);
    await page.mouse.click(bx, by);
    await page.click('[data-tool="notizbuch"]');
    await page.waitForTimeout(3500);
    assert((await page.evaluate(() => window.__laeufe)) === runs, 'Handlung lief hinter dem Notizbuch weiter');
    await page.keyboard.press('Escape');

    // Rückfrage lässt sich mit Esc verneinen, Einstellungen behalten den Fokus.
    await page.click('[data-tool="menue"]');
    await page.click('[data-menue="neu"]');
    await page.keyboard.press('Escape');
    assert((await page.locator('.menue').count()) === 1, 'Esc bricht die Rückfrage nicht ab');
    await page.focus('.wahl button:has-text("Immer")');
    await page.keyboard.press('Enter');
    assert((await page.evaluate(() => document.activeElement?.textContent)) === 'Immer', 'Fokus geht nach einer Einstellung verloren');
    await page.click('.wahl button:has-text("Aus")');
    await page.keyboard.press('Escape');

    // Rätsel per Tastatur: Doppeltes Enter löst nur einmal, danach steht der Fokus wieder am Ziel.
    await g.als('ada');
    await g.spot('pruefmodul');
    await g.spot('geraeteblatt');
    await page.focus('[data-verb="oeffnen"]');
    await page.keyboard.press('Enter');
    await page.focus('[data-ziel="schubladen"]');
    await g.act(() => page.keyboard.press('Enter'));
    await page.focus('[data-wahl="z3mond"]');
    await g.act(async () => {
      await page.keyboard.press('Enter');
      await page.keyboard.press('Enter');
    });
    assert(await g.has('B1'), 'Rätsel ging per Tastatur nicht');
    assert((await page.evaluate(() => document.activeElement?.getAttribute('data-ziel'))) === 'schubladen', 'Fokus kehrt nach dem Rätsel nicht zurück');

    // Fokus auf ein halb abgeschnittenes Ziel verschiebt das Bild nicht.
    for (const id of ['oszilloskop', 'kiste_funk', 'aus_funk']) await page.focus(`[data-ziel="${id}"]`);
    await g.settle();

    // Hinweise kommen einzeln.
    await page.click('[data-tool="notizbuch"]');
    for (let i = 1; i <= 3; i++) {
      await page.click('[data-hinweis="h_a1"] button');
      assert((await page.locator('[data-hinweis="h_a1"] li').count()) === i, `Hinweisstufe ${i} fehlt`);
    }
    assert((await page.locator('[data-hinweis="h_a1"] button').count()) === 0, 'Vierte Hinweisstufe');
    await g.shot('notizbuch');
    await page.keyboard.press('Escape');

    // Kaputter Spielstand: Titel statt Absturz.
    await page.evaluate(() => localStorage.setItem('nebelhafen.auto', '{"format":"nebelhafen-save","version":1'));
    await page.reload();
    await page.waitForSelector('#app[data-bereit]');
    assert((await page.locator('[data-start="weiter"]').count()) === 0, 'Kaputter Stand wird angeboten');
    return 'Tastatur, Abbruch, Speichern';
  },
  // Telefon hochkant, nur mit dem Finger: wischen, halten, tippen, ganzes Kapitel, zwischendurch gedreht
  async handy(neu) {
    const g = await neu({ width: 390, height: 664 }, { text: 'klick' }, { hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    const { page } = g;
    g.finger = await page.context().newCDPSession(page);
    page.click = (sel) => page.tap(sel);
    page.mouse.click = (x, y) => page.touchscreen.tap(x, y);
    g.karte = 'knoepfe';
    g.foto = 'handy-';
    await g.shot('handy-titel');
    await g.start('standard');
    await until('Bedienhinweis', () => page.evaluate(() => document.querySelector('.toast.an')?.textContent.includes('Lange drücken')));
    await page.waitForTimeout(700);
    await g.shot('handy-start');
    const scene = await page.locator('.scene').boundingBox();
    assert(scene.width === 390 && scene.height >= 300, `Szene hochkant nur ${scene.width}×${scene.height}`);
    for (const p of await layout(page)) g.problems.push(`Handy: ${p}`);
    const small = await page.evaluate(() => [...document.querySelectorAll('.hud button')].filter((b) => b.checkVisibility({ visibilityProperty: true }) && b.getBoundingClientRect().height < 40).map((b) => b.textContent));
    assert(!small.length, `Zu flach für den Finger: ${small.join(', ')}`);

    // Wischen zeigt mehr vom Platz, ohne dass jemand losläuft oder etwas ausgelöst wird.
    const look = () => page.evaluate(() => document.querySelector('.layer').style.transform);
    const before = [await look(), JSON.stringify(await g.state()), await page.evaluate(() => window.__laeufe)];
    await g.wisch(160);
    await page.waitForTimeout(400);
    assert((await look()) !== before[0], 'Wischen bewegt das Bild nicht');
    assert(JSON.stringify(await g.state()) === before[1] && (await page.evaluate(() => window.__laeufe)) === before[2], 'Wischen hat etwas ausgelöst');

    // Halten sieht an, statt zu reden.
    const [bx, by] = await g.point('bodo');
    await g.act(() => g.halten(bx, by)).catch((e) => { throw new Error(`Halten: ${e.message}`); });
    assert((await page.locator('.themen:not([hidden])').count()) === 0, 'Halten hat ein Gespräch begonnen');

    // Knapp neben ein kleines Ding getippt zählt trotzdem.
    await g.insBild('zettel');
    const r = await page.locator('.spot[data-ziel="zettel"]').boundingBox();
    await g.act(() => page.touchscreen.tap(r.x - 4, r.y + r.height / 2)).catch((e) => { throw new Error(`Knapp daneben: ${e.message}`); });
    await page.tap('[data-tool="notizbuch"]');
    assert((await page.textContent('.gesagt')).includes('Mit Kugelschreiber'), `Tipp neben den Zettel ergab: ${(await page.textContent('.gesagt')).slice(-120)}`);
    await page.tap('[data-zu]');

    // Lizenzen öffnen im Spiel, ohne neues Fenster.
    await page.tap('[data-tool="menue"]');
    await page.tap('[data-menue="lizenzen"]');
    await until('Lizenztext', async () => ((await page.textContent('.lizenz').catch(() => '')) ?? '').includes('Phaser'));
    await page.tap('[data-zu]');

    await spiele(g, [...P, ...A, ...B]);
    await page.setViewportSize({ width: 844, height: 390 });
    await page.waitForTimeout(200);
    await g.shot('handy-quer');
    for (const p of await layout(page)) g.problems.push(`Quer: ${p}`);
    await spiele(g, C);
    await page.setViewportSize({ width: 390, height: 664 });
    await spiele(g, [...FORM, ...D]);
    await ende(g);
    return 'nur Finger, einmal gedreht';
  },
  // Gängige Fenstergrößen, vom iPad bis zum flachen Telefon
  fenster: (neu) => fenster(neu, false),
  fenster_gross: (neu) => fenster(neu, true),
};
async function fenster(neu, big) {
  const g = await neu({ width: 1280, height: 720 });
  const { page } = g;
  const check = async (where, w, h) => {
    for (const p of await layout(page)) g.problems.push(`${w}×${h} ${where}: ${p}`);
  };
  const sizes = [[1280, 720], [1440, 900], [1920, 1080], [2560, 1440], [1180, 820], [1024, 768], [820, 1180], [844, 390], [390, 844]];
  for (const [w, h] of sizes) {
    await page.setViewportSize({ width: w, height: h });
    await check('Titel', w, h);
  }
  await g.start('standard');
  await spiele(g, P);
  if (big) {
    await page.click('[data-tool="menue"]');
    await page.click('.wahl button:has-text("Groß")');
    await page.keyboard.press('Escape');
  }
  for (const [w, h] of sizes) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(150);
    await check(big ? 'große Schrift' : 'Szene', w, h);
    if (!big) await g.shot(`fenster-${w}x${h}`);
    for (const id of ['fahrplan', 'telefon', 'weg_tor', 'weg_funk']) await g.point(id).catch((e) => g.problems.push(`${w}×${h}: ${e.message}`));
    // Im Gespräch bleibt das Bild stehen.
    const rect = () => page.evaluate(() => JSON.stringify(document.querySelector('.scene').getBoundingClientRect()));
    const before = await rect();
    await g.verb('reden', 'bodo');
    await check('Gespräch', w, h);
    if ((await rect()) !== before) g.problems.push(`${w}×${h}: Szene springt beim Gespräch`);
    await page.click('[data-thema="ende"]');
    for (const t of ['notizbuch', 'wege', 'menue']) {
      await page.click(`[data-tool="${t}"]`);
      await check(t, w, h);
      await page.keyboard.press('Escape');
    }
  }
  return `${sizes.length} Größen${big ? ', große Schrift' : ''}`;
}

const pick = process.argv.slice(2);
const browser = await chromium.launch();
let failed = 0;
await Promise.all(Object.entries(SZENARIEN).filter(([n]) => !pick.length || pick.includes(n)).map(async ([name, run]) => {
  const t = Date.now();
  let g;
  const neu = async (viewport, opts, ctx = {}) => {
    const context = await browser.newContext({ viewport, ...ctx });
    context.setDefaultTimeout(15000);
    return (g = await new Spiel(await context.newPage(), name, opts).open());
  };
  let note = '';
  const problems = [];
  try {
    note = await run(neu);
  } catch (e) {
    problems.push(e.message.split('\n').slice(0, 4).join(' '));
    await g?.shot(`fehler-${name}`).catch(() => {});
  }
  problems.push(...new Set(g?.problems ?? []));
  if (problems.length) failed++;
  console.log(`${problems.length ? 'FEHLER' : 'ok    '} ${name} (${((Date.now() - t) / 1000).toFixed(0)} s) ${note}`);
  for (const p of problems) console.log(`       ${p}`);
}));
await browser.close();
server.close();
process.exit(failed ? 1 : 0);
