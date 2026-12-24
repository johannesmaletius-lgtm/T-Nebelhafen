// Shared puzzle views for the English chapters. A view only collects an answer; the core decides whether it is right.
import { h } from '../ui/dom';
import { reversible, type Builder, type PanelCtx } from '../ui/panels';
import './kit.css';

type Answer = Record<string, string>;
export interface Card { title: string; src?: string; text?: string }
type Cards = Record<string, Card>;

const relaxed = (c: PanelCtx) => c.state.mode === 'entspannt';
const main = (text: string, run: () => void, attrs: Record<string, unknown> = {}) => h('button', { type: 'button', class: 'haupt', 'data-senden': '', onclick: run, ...attrs }, text);
const face = (card: Card) => [card.src && h('small', {}, card.src), h('b', {}, card.title), card.text && h('span', {}, card.text)];
const copy = (a: Answer): Answer => ({ ...a });
const cardsOf = (c: PanelCtx, cards?: Cards): Cards => cards ?? Object.fromEntries(c.panel.fields[0]!.options.map((o) => [o.id, { title: o.label }]));

/** Evidence cards go to places. Pick a card, then a place. Every field is a place and offers the same cards. */
export const match = (o: { cards?: Cards; go: string; cls?: string }): Builder => (c) => {
  const cards = cardsOf(c, o.cards);
  let placed: Answer = {};
  let hand = '';
  if (relaxed(c)) { const f = c.panel.fields[0]!; placed[f.id] = c.panel.solution[f.id]!; }
  const tray = h('div', { class: 'kit-tray', role: 'group', 'aria-label': 'Evidence' });
  const board = h('div', { class: 'kit-board' });
  const go = main(o.go, () => c.submit(copy(placed)));
  const remember = reversible(c, () => copy(placed), (old) => { placed = old; hand = ''; draw(); });
  const put = (slot: string) => {
    if (!hand && !placed[slot]) return c.say('Pick a piece of evidence first, then its place.');
    remember();
    const old = placed[slot];
    if (hand) {
      for (const k of Object.keys(placed)) if (placed[k] === hand) delete placed[k];
      placed[slot] = hand;
      hand = '';
    } else delete placed[slot];
    if (old && placed[slot] === old) delete placed[slot];
    draw(`[data-platz="${slot}"]`);
  };
  const draw = (focus = '') => {
    tray.replaceChildren(...c.panel.fields[0]!.options.map(({ id }) => h('button', {
      type: 'button', class: 'papier kit-card', 'data-karte': id, 'aria-pressed': String(hand === id), 'data-used': Object.values(placed).includes(id),
      onclick: () => { hand = hand === id ? '' : id; draw(`[data-karte="${id}"]`); },
    }, ...face(cards[id]!))));
    board.replaceChildren(...c.panel.fields.map((f) => h('button', { type: 'button', class: 'kit-slot', 'data-platz': f.id, 'data-wert': placed[f.id] ?? '', onclick: () => put(f.id) },
      h('span', {}, f.label), h('b', {}, placed[f.id] ? cards[placed[f.id]!]!.title : hand ? 'Place it here' : 'Nothing yet'))));
    go.toggleAttribute('disabled', c.panel.fields.some((f) => !placed[f.id]));
    if (focus) root.querySelector<HTMLElement>(focus)?.focus({ preventScroll: true });
  };
  const root = h('div', { class: `kit kit-match ${o.cls ?? ''}` }, tray, h('div', { class: 'kit-side' }, board, go));
  draw();
  return root;
};

/** Cards in a line. Fields are positions from first to last. */
export const order = (o: { cards: Cards; start: string[]; go: string; from?: string; to?: string }): Builder => (c) => {
  const right = c.panel.fields.map((f) => c.panel.solution[f.id]!);
  let line = [...o.start];
  // Relaxed: first and last are already in place.
  if (relaxed(c)) line = [right[0]!, ...o.start.filter((x) => x !== right[0] && x !== right.at(-1)), right.at(-1)!];
  const list = h('ol', { class: 'kit-line' });
  const remember = reversible(c, () => [...line], (old) => { line = old; draw(); });
  const move = (i: number, d: number) => {
    remember();
    const id = line[i]!;
    [line[i], line[i + d]] = [line[i + d]!, line[i]!];
    draw();
    list.querySelector<HTMLElement>(`[data-id="${id}"] [data-zug="${d}"]:not(:disabled)`)?.focus({ preventScroll: true });
  };
  const draw = () => list.replaceChildren(...line.map((id, i) => h('li', { class: 'papier', 'data-id': id },
    h('i', { 'aria-hidden': 'true' }, String(i + 1)), h('div', {}, ...face(o.cards[id]!)),
    h('span', { class: 'kit-moves' }, ...([[-1, '▲', 'earlier', i === 0], [1, '▼', 'later', i === line.length - 1]] as const).map(([d, sign, name, off]) =>
      h('button', { type: 'button', class: 'rund', 'data-zug': d, disabled: off, 'aria-label': `${o.cards[id]!.title}: move ${name}`, onclick: () => move(i, d) }, sign))))));
  draw();
  return h('div', { class: 'kit kit-order' }, h('p', { class: 'fein' }, o.from ?? 'First'), list, h('p', { class: 'fein' }, o.to ?? 'Last'),
    main(o.go, () => c.submit(Object.fromEntries(c.panel.fields.map((f, i) => [f.id, line[i]!])))));
};

/** Every sentence gets one stamp. Fields are sentences, options are the stamps. */
export const sort = (o: { go: string; head?: string }): Builder => (c) => {
  let a: Answer = {};
  if (relaxed(c)) { const f = c.panel.fields[0]!; a[f.id] = c.panel.solution[f.id]!; }
  const go = main(o.go, () => c.submit(copy(a)));
  const remember = reversible(c, () => copy(a), (old) => { a = old; mark(); });
  const rows = c.panel.fields.map((f) => h('div', { class: 'kit-row', 'data-satz': f.id }, h('p', {}, f.label),
    h('div', { class: 'kit-stamps', role: 'group', 'aria-label': f.label }, ...f.options.map((x) =>
      h('button', { type: 'button', 'data-stempel': x.id, onclick: () => { remember(); a[f.id] = x.id; mark(); } }, x.label)))));
  const mark = () => {
    for (const r of rows) for (const b of r.querySelectorAll<HTMLElement>('[data-stempel]')) b.setAttribute('aria-pressed', String(a[r.dataset.satz!] === b.dataset.stempel));
    go.toggleAttribute('disabled', c.panel.fields.some((f) => !a[f.id]));
  };
  mark();
  return h('div', { class: 'kit kit-sort' }, h('div', { class: 'papier' }, o.head && h('h3', {}, o.head), ...rows), go);
};

/** A form or a proof sheet: every line shows one wording and can be changed. The old wording stays visible, struck through. */
export const lines = (o: { head: string; sub?: string; start: Answer; go: string; cls?: string }): Builder => (c) => {
  let a: Answer = copy(o.start);
  if (relaxed(c)) { const f = c.panel.fields[0]!; a[f.id] = c.panel.solution[f.id]!; }
  const name = (field: string, id: string) => c.panel.fields.find((f) => f.id === field)!.options.find((x) => x.id === id)!.label;
  const remember = reversible(c, () => copy(a), (old) => { a = old; draw(); });
  const sheet = h('div', { class: `papier kit-sheet ${o.cls ?? ''}` });
  const draw = (focus = '') => {
    sheet.replaceChildren(h('h3', {}, o.head), o.sub ? h('p', { class: 'fein' }, o.sub) : '', ...c.panel.fields.map((f) => {
      const changed = a[f.id] !== o.start[f.id];
      return h('button', { type: 'button', class: 'kit-text', 'data-zeile': f.id, 'data-wert': a[f.id], onclick: () => {
        remember();
        const i = f.options.findIndex((x) => x.id === a[f.id]);
        a[f.id] = f.options[(i + 1) % f.options.length]!.id;
        draw(f.id);
      } }, h('small', {}, f.label), h('span', {}, changed && h('s', {}, name(f.id, o.start[f.id]!)), changed && ' ', h('b', {}, name(f.id, a[f.id]!))), h('i', { 'aria-hidden': 'true' }, '↻'));
    }));
    if (focus) sheet.querySelector<HTMLElement>(`[data-zeile="${focus}"]`)?.focus({ preventScroll: true });
  };
  draw();
  return h('div', { class: 'kit kit-lines' }, sheet, main(o.go, () => c.submit(copy(a))));
};

/** Two sheets side by side. Circle what is identical on both. Fields are the details, options `yes` / `no`. */
export const compare = (o: { left: string; right: string; pairs: Record<string, [string, string]>; go: string }): Builder => (c) => {
  let on = new Set<string>();
  if (relaxed(c)) on.add(c.panel.fields.find((f) => c.panel.solution[f.id] === 'yes')!.id);
  const remember = reversible(c, () => [...on], (old) => { on = new Set(old); mark(); });
  const sheet = (side: 0 | 1, title: string) => h('div', { class: 'papier kit-sheet' }, h('h3', {}, title), ...c.panel.fields.map((f) =>
    h('button', { type: 'button', class: 'kit-detail', 'data-detail': f.id, onclick: () => { remember(); if (!on.delete(f.id)) on.add(f.id); mark(); } }, h('small', {}, f.label), h('span', { html: o.pairs[f.id]![side] }))));
  const root = h('div', { class: 'kit kit-compare' }, h('div', { class: 'kit-two' }, sheet(0, o.left), sheet(1, o.right)),
    main(o.go, () => c.submit(Object.fromEntries(c.panel.fields.map((f) => [f.id, on.has(f.id) ? 'yes' : 'no'])))));
  const mark = () => { for (const b of root.querySelectorAll<HTMLElement>('[data-detail]')) b.setAttribute('aria-pressed', String(on.has(b.dataset.detail!))); };
  mark();
  return root;
};

/** Paper rings on one axle. Fields are rings from the outside in; the sector under the mark at the top counts. */
export const wheel = (o: { start: Answer; go: string; note?: string }): Builder => (c) => {
  let a: Answer = copy(o.start);
  if (relaxed(c)) { const f = c.panel.fields[0]!; a[f.id] = c.panel.solution[f.id]!; }
  const R = 150, W = 40;
  const wrap = h('div', { class: 'kit-dial' });
  const at = (r: number, deg: number) => { const t = ((deg - 90) * Math.PI) / 180; return `${(160 + Math.cos(t) * r).toFixed(1)} ${(160 + Math.sin(t) * r).toFixed(1)}`; };
  wrap.innerHTML = `<svg viewBox="0 0 320 334" role="img" aria-label="Index wheel">${c.panel.fields.map((f, k) => {
    const r = R - k * W, n = f.options.length, s = 360 / n;
    return `<g class="ring r${k}" data-ring="${f.id}"><circle cx="160" cy="160" r="${r}"/>${f.options.map((x, i) =>
      `<path d="M${at(r, i * s - s / 2)} L${at(r - W, i * s - s / 2)}"/><text transform="rotate(${i * s} 160 160)" x="160" y="${160 - r + W * 0.63}" text-anchor="middle">${x.label}</text>`).join('')}</g>`;
  }).join('')}<circle class="nabe" cx="160" cy="160" r="${R - c.panel.fields.length * W}"/><path class="marke" d="M150 2h20l-10 16z"/></svg>`;
  const out = h('output', { class: 'kit-read', 'aria-live': 'polite' });
  const index = (id: string) => c.panel.fields.find((f) => f.id === id)!.options.findIndex((x) => x.id === a[id]);
  const turns: Record<string, number> = Object.fromEntries(c.panel.fields.map((f) => [f.id, index(f.id)]));
  const draw = () => {
    for (const f of c.panel.fields) (wrap.querySelector(`[data-ring="${f.id}"]`) as SVGGElement).style.transform = `rotate(${-(turns[f.id]! * 360) / f.options.length}deg)`;
    out.textContent = c.panel.fields.map((f) => f.options[index(f.id)]!.label).join(' · ');
    for (const b of rows.querySelectorAll<HTMLElement>('[data-anzeige]')) b.textContent = c.panel.fields.find((f) => f.id === b.dataset.anzeige)!.options[index(b.dataset.anzeige!)]!.label;
  };
  const remember = reversible(c, () => ({ a: copy(a), t: { ...turns } }), (old) => { a = old.a; Object.assign(turns, old.t); draw(); });
  const step = (id: string, d: number) => {
    remember();
    const opts = c.panel.fields.find((f) => f.id === id)!.options;
    a[id] = opts[(index(id) + d + opts.length) % opts.length]!.id;
    turns[id]! += d;
    draw();
  };
  const rows = h('div', { class: 'kit-rings' }, ...c.panel.fields.map((f) => h('div', {},
    h('small', {}, f.label), h('button', { type: 'button', class: 'rund', 'data-dreh': `${f.id}-`, 'aria-label': `${f.label}: back`, onclick: () => step(f.id, -1) }, '‹'),
    h('b', { 'data-anzeige': f.id }), h('button', { type: 'button', class: 'rund', 'data-dreh': `${f.id}+`, 'aria-label': `${f.label}: on`, onclick: () => step(f.id, 1) }, '›'))));
  for (const g of wrap.querySelectorAll<SVGGElement>('[data-ring]')) g.addEventListener('click', () => step(g.dataset.ring!, 1));
  draw();
  return h('div', { class: 'kit kit-wheel' }, wrap, h('div', { class: 'kit-side' }, out, rows, o.note && h('p', { class: 'fein' }, o.note), main(o.go, () => c.submit(copy(a)))));
};

/** Paper strips behind a window. Fields are strips; the row in the window counts. */
export const strips = (o: { start: Answer; go: string; under?: Record<string, string> }): Builder => (c) => {
  let a: Answer = copy(o.start);
  if (relaxed(c)) { const f = c.panel.fields[0]!; a[f.id] = c.panel.solution[f.id]!; }
  const box = h('div', { class: 'kit-strips' });
  const remember = reversible(c, () => copy(a), (old) => { a = old; draw(); });
  const draw = (focus = '') => {
    box.replaceChildren(...c.panel.fields.map((f) => {
      const i = f.options.findIndex((x) => x.id === a[f.id]);
      const go = (d: number) => { remember(); a[f.id] = f.options[(i + d + f.options.length) % f.options.length]!.id; draw(`${f.id}${d > 0 ? '+' : '-'}`); };
      const row = (d: number) => f.options[(i + d + f.options.length) % f.options.length]!.label;
      return h('div', { class: 'kit-strip', 'data-streifen': f.id, 'data-wert': a[f.id] }, h('small', {}, f.label),
        h('button', { type: 'button', class: 'rund', 'data-zug': `${f.id}-`, 'aria-label': `${f.label}: up`, onclick: () => go(-1) }, '▲'),
        h('div', { class: 'papier' }, h('span', {}, row(-1)), h('b', { 'aria-live': 'polite' }, row(0)), h('span', {}, row(1))),
        h('button', { type: 'button', class: 'rund', 'data-zug': `${f.id}+`, 'aria-label': `${f.label}: down`, onclick: () => go(1) }, '▼'),
        o.under?.[f.id] && h('p', { class: 'fein' }, o.under[f.id]!));
    }));
    if (focus) box.querySelector<HTMLElement>(`[data-zug="${focus}"]`)?.focus({ preventScroll: true });
  };
  draw();
  return h('div', { class: 'kit' }, box, main(o.go, () => c.submit(copy(a))));
};

/** A see-through sheet over an original. Once it lies exactly right, the question below opens. First field `lage`, second is the question. */
export const overlay = (o: { base: string; sheet: string; start: [number, number]; go?: string; near: string; far: string; found: string }): Builder => (c) => {
  const pos = { x: o.start[0], y: o.start[1] };
  if (relaxed(c)) { pos.x = Math.round(pos.x / 3); pos.y = Math.round(pos.y / 3); }
  let fixed = false;
  const box = h('div', { class: 'kit-light' });
  box.innerHTML = `<svg viewBox="0 0 640 360" role="application" tabindex="0" aria-label="Light table with a transparent copy. Arrow keys move the copy."><g>${o.base}</g><g class="folie">${o.sheet}</g></svg>`;
  const svg = box.querySelector('svg')!;
  const sheet = box.querySelector<SVGGElement>('.folie')!;
  const q = c.panel.fields[1]!;
  const ask = h('div', { class: 'kit-ask', hidden: true }, h('p', {}, q.label), h('div', { class: 'kit-stamps' }, ...q.options.map((x) =>
    h('button', { type: 'button', 'data-antwort': x.id, onclick: () => c.submit({ lage: 'genau', [q.id]: x.id }) }, x.label))));
  const draw = () => sheet.setAttribute('transform', `translate(${pos.x} ${pos.y})`);
  const check = (quiet = false) => {
    const d = Math.hypot(pos.x, pos.y);
    if (d < 16) {
      pos.x = pos.y = 0;
      fixed = true;
      sheet.classList.add('passt');
      ask.hidden = false;
      c.say(o.found);
    } else if (!quiet) c.say(d < 60 ? o.near : o.far);
    draw();
  };
  const move = (x: number, y: number) => { pos.x = Math.max(-260, Math.min(260, x)); pos.y = Math.max(-150, Math.min(150, y)); draw(); };
  const remember = reversible(c, () => ({ ...pos }), (old) => { Object.assign(pos, old); fixed = false; ask.hidden = true; sheet.classList.remove('passt'); draw(); });
  const nudge = (dx: number, dy: number) => { if (!fixed) { remember(); move(pos.x + dx, pos.y + dy); check(true); } };
  const at = (e: PointerEvent) => { const r = svg.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * 640, y: ((e.clientY - r.top) / r.height) * 360 }; };
  let grab: { x: number; y: number } | null = null;
  svg.addEventListener('pointerdown', (e) => { if (fixed) return; remember(); const p = at(e); grab = { x: p.x - pos.x, y: p.y - pos.y }; svg.setPointerCapture(e.pointerId); });
  svg.addEventListener('pointermove', (e) => { if (grab) { const p = at(e); move(p.x - grab.x, p.y - grab.y); } });
  svg.addEventListener('pointerup', () => { if (grab) check(); grab = null; });
  svg.addEventListener('pointercancel', () => { grab = null; });
  svg.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key];
    if (d) { e.preventDefault(); nudge(d[0]!, d[1]!); }
  });
  const arrow = (id: string, sign: string, name: string, dx: number, dy: number) => h('button', { type: 'button', class: 'rund', 'data-schub': id, 'aria-label': `Copy ${name}`, onclick: () => nudge(dx, dy) }, sign);
  draw();
  return h('div', { class: 'kit kit-overlay' }, box,
    h('div', { class: 'kit-moves' }, arrow('links', '←', 'left', -10, 0), arrow('hoch', '↑', 'up', 0, -10), arrow('tief', '↓', 'down', 0, 10), arrow('rechts', '→', 'right', 10, 0)), ask);
};

/** One analogue clock per official time. Fields are the official times, options the clock times (`HH:MM`). */
export const clocks = (o: { start: Answer; go: string; day: (field: string, option: string) => string }): Builder => (c) => {
  let a: Answer = copy(o.start);
  if (relaxed(c)) { const f = c.panel.fields[0]!; a[f.id] = c.panel.solution[f.id]!; }
  const box = h('div', { class: 'kit-clocks' });
  const remember = reversible(c, () => copy(a), (old) => { a = old; draw(); });
  const hands = (t: string) => {
    const [hh, mm] = t.split(':').map(Number) as [number, number];
    const end = (deg: number, len: number) => `${50 + Math.sin((deg * Math.PI) / 180) * len} ${50 - Math.cos((deg * Math.PI) / 180) * len}`;
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/>${Array.from({ length: 12 }, (_, i) => `<path d="M${end(i * 30, 40)} L${end(i * 30, i % 3 ? 43 : 35)}"/>`).join('')}<path class="std" d="M50 50 L${end((hh % 12) * 30 + mm / 2, 24)}"/><path class="min" d="M50 50 L${end(mm * 6, 36)}"/></svg>`;
  };
  const draw = (focus = '') => {
    box.replaceChildren(...c.panel.fields.map((f) => {
      const i = f.options.findIndex((x) => x.id === a[f.id]);
      const go = (d: number) => { remember(); a[f.id] = f.options[(i + d + f.options.length) % f.options.length]!.id; draw(`${f.id}${d > 0 ? '+' : '-'}`); };
      const t = f.options[i]!.label;
      return h('div', { class: 'kit-clock', 'data-uhr': f.id, 'data-wert': a[f.id] }, h('small', {}, 'Official'), h('b', { class: 'kit-flap' }, f.label), h('div', { html: hands(t) }),
        h('div', { class: 'kit-moves' }, h('button', { type: 'button', class: 'rund', 'data-stell': `${f.id}-`, 'aria-label': `${f.label}: earlier`, onclick: () => go(-1) }, '‹'),
          h('output', { 'aria-live': 'polite' }, h('b', {}, t), h('small', {}, o.day(f.id, a[f.id]!))),
          h('button', { type: 'button', class: 'rund', 'data-stell': `${f.id}+`, 'aria-label': `${f.label}: later`, onclick: () => go(1) }, '›')));
    }));
    if (focus) box.querySelector<HTMLElement>(`[data-stell="${focus}"]`)?.focus({ preventScroll: true });
  };
  draw();
  return h('div', { class: 'kit' }, box, main(o.go, () => c.submit(copy(a))));
};

/** Wraps a ready-made case board: when it is solved, the authored answer goes to the core. */
export const board = (make: (hooks: { onSolve?: () => void }) => HTMLElement): Builder => (c) => h('div', { class: 'kit kit-board-host' }, make({ onSolve: () => c.submit(copy(c.panel.solution)) }));
