// Puzzle views of chapter 9. They only collect an answer; the core decides whether it is right.
import { h } from '../../ui/dom';
import { label, reversible, type Builder } from '../../ui/panels';
import { match } from '../../puzzles/kit';
import { BLAETTER } from './docs';
import { calm } from './motion';

type Answer = Record<string, string>;

// ------------------------------------------------------------------ B2: Durchschreibesatz
const FARBE: Record<string, string> = { weiss: 'White', gelb: 'Yellow', rosa: 'Pink' };
const durchschlag: Builder = (c) => {
  const easy = c.state.mode === 'entspannt';
  const stack = easy ? ['rosa', 'kohle_ab', 'weiss', 'kohle_ab', 'gelb'] : ['kohle_auf', 'rosa', 'weiss', 'kohle_auf', 'gelb'];
  const kohle = (id: string) => id.startsWith('kohle');
  const pile = h('ol', { class: 'k5-stapel' });
  const prints = h('div', { class: 'k5-abdruck', 'aria-live': 'polite' });
  let focus = '';
  const remember = reversible(c, () => [...stack], (old) => { stack.splice(0, stack.length, ...old); focus = ''; draw(); });
  const swap = (i: number, k: number) => {
    remember();
    [stack[i], stack[k]] = [stack[k]!, stack[i]!];
    draw();
  };
  const draw = () => {
    prints.replaceChildren(h('p', { class: 'fein' }, 'Nothing written yet.'));
    pile.replaceChildren(...stack.map((id, i) => {
      const name = kohle(id) ? 'Carbon paper' : `${FARBE[id]} sheet`;
      const btn = (key: string, sign: string, text: string, run: () => void, off = false) =>
        h('button', { type: 'button', class: 'rund', 'data-taste': `${key}${i}`, 'aria-label': `${name}: ${text}`, disabled: off, onclick: () => { focus = `${key}${key === 'hoch' ? i - 1 : key === 'tief' ? i + 1 : i}`; run(); } }, sign);
      return h('li', { class: `k5-lage ${id}`, 'data-lage': id },
        h('span', { class: 'k5-blatt', 'aria-hidden': 'true' }),
        h('span', { class: 'k5-name' }, kohle(id) ? 'Carbon' : FARBE[id]!, kohle(id) && h('small', {}, id === 'kohle_ab' ? 'ink down' : 'ink up')),
        kohle(id) && !easy ? btn('wenden', '⟲', 'turn over', () => { remember(); stack[i] = id === 'kohle_ab' ? 'kohle_auf' : 'kohle_ab'; draw(); }) : h('span', {}),
        btn('hoch', '▲', 'move up', () => swap(i, i - 1), i === 0), btn('tief', '▼', 'move down', () => swap(i, i + 1), i === stack.length - 1));
    }));
    if (focus) pile.querySelector<HTMLElement>(`[data-taste="${focus}"]:not(:disabled)`)?.focus({ preventScroll: true });
  };
  /** Was auf jedem Blatt steht: Schrift, Spiegelschrift auf der Rückseite oder nichts. */
  const print = () => prints.replaceChildren(...['weiss', 'gelb', 'rosa'].map((id) => {
    const i = stack.indexOf(id);
    const front = i === 0 || stack[i - 1] === 'kohle_ab';
    const back = stack[i + 1] === 'kohle_auf';
    const what = front && back ? 'both sides' : front ? 'legible' : back ? 'mirrored' : 'blank';
    return h('figure', { class: `k5-zettel ${id} ${what.replace(' ', '-')}` },
      h('span', { class: 'k5-schrift', 'aria-hidden': 'true' }, front || back ? 'An objection is hereby lodged.' : ''),
      h('figcaption', {}, `${FARBE[id]}: ${what}`));
  }));
  const answer = (): Answer => ({
    folge: stack.filter((id) => !kohle(id)).join('-'),
    lage: kohle(stack[1]!) && kohle(stack[3]!) ? 'dazwischen' : 'daneben',
    farbe: stack.includes('kohle_auf') ? 'oben' : 'unten',
  });
  draw();
  return h('div', { class: 'k5-durchschlag' },
    h('div', {}, h('p', { class: 'fein' }, 'Top'), pile, h('p', { class: 'fein' }, 'Bottom')),
    h('div', { class: 'k5-rechts' }, prints,
      h('button', { type: 'button', class: 'haupt', onclick: () => { print(); c.submit(answer()); } }, 'Write')));
};

// ------------------------------------------------------------------ M1: Zeitschieber
const X = (hour: number) => 30 + (hour - 23) * 86;
const schieber: Builder = (c) => {
  let zero = 27;
  const ticks = (from: number, to: number, at: (x: number) => number, y: number, dir: 1 | -1, name: (x: number) => string) =>
    Array.from({ length: (to - from) * 4 + 1 }, (_, i) => from + i / 4).map((t) => {
      const full = Number.isInteger(t);
      return `<line x1="${at(t)}" x2="${at(t)}" y1="${y}" y2="${y + dir * (full ? 26 : 12)}"/>${full ? `<text x="${at(t)}" y="${y + dir * 44 + (dir > 0 ? 10 : 0)}" text-anchor="middle">${name(t)}</text>` : ''}`;
    }).join('');
  const wrap = h('div', { class: 'k5-schieber' });
  wrap.innerHTML = `<svg viewBox="0 0 720 236" role="slider" tabindex="0" aria-label="Time slide. Arrow keys move Friday by one hour." aria-valuemin="23" aria-valuemax="29">
    <rect class="oben" width="720" height="112"/><text class="tag" x="16" y="34">Thursday</text>
    <g class="skala">${ticks(23, 31, X, 112, -1, (t) => String(t))}</g>
    <g class="streifen"><rect class="unten" x="-30" y="114" width="900" height="108"/><text class="tag" x="10" y="208">Friday</text>
      <g class="skala">${ticks(0, 9, (t) => t * 86, 114, 1, (t) => String(t))}</g>
      <path class="zeiger" d="M21.5 90 V150 M13 101 L21.5 87 L30 101"/><circle class="zeiger" cx="21.5" cy="150" r="5"/></g></svg>`;
  const svg = wrap.querySelector('svg')!;
  const strip = wrap.querySelector<SVGGElement>('.streifen')!;
  const out = h('output', { 'aria-live': 'polite' });
  const place = (x: number) => strip.setAttribute('transform', `translate(${x} 0)`);
  const set = (hour: number) => {
    zero = Math.max(23, Math.min(29, hour));
    place(X(zero));
    svg.setAttribute('aria-valuenow', String(zero));
    svg.setAttribute('aria-valuetext', `Midnight is at ${zero}:00`);
    out.textContent = `00:15 points to ${zero}:15`;
  };
  const remember = reversible(c, () => zero, (old) => set(old));
  const change = (hour: number) => { if (Math.max(23, Math.min(29, hour)) !== zero) remember(); set(hour); };
  const px = (e: PointerEvent) => ((e.clientX - svg.getBoundingClientRect().left) / svg.getBoundingClientRect().width) * 720;
  let grab: number | null = null;
  svg.addEventListener('pointerdown', (e) => {
    grab = px(e) - X(zero);
    svg.setPointerCapture(e.pointerId);
  });
  svg.addEventListener('pointermove', (e) => {
    if (grab !== null) place(Math.max(X(23) - 20, Math.min(X(29) + 20, px(e) - grab)));
  });
  const drop = (e: PointerEvent) => {
    if (grab !== null) change(Math.round((px(e) - grab - 30) / 86) + 23);
    grab = null;
  };
  svg.addEventListener('pointerup', drop);
  svg.addEventListener('pointercancel', drop);
  svg.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!d) return;
    e.preventDefault();
    change(zero + d);
  });
  set(zero);
  wrap.append(
    h('div', { class: 'k5-knoepfe' },
      h('button', { type: 'button', class: 'rund', 'data-schieb': '-1', 'aria-label': 'Friday one hour to the left', onclick: () => change(zero - 1) }, '←'), out,
      h('button', { type: 'button', class: 'rund', 'data-schieb': '1', 'aria-label': 'Friday one hour to the right', onclick: () => change(zero + 1) }, '→')),
    h('div', { class: 'papier k5-touren' }, h('p', { class: 'fein' }, 'Delivery log M. Fink, Thursday. Where was the parcel?'),
      ...c.panel.fields[1]!.options.map((o) => {
        const [when, what] = o.label.split(' – ');
        return h('button', { type: 'button', 'data-ort': o.id, onclick: () => c.submit({ stunde: String(zero), ort: o.id }) }, h('b', {}, when), h('span', {}, what));
      })));
  return wrap;
};

// ------------------------------------------------------------------ M: Daumenkino
const blaetter: Builder = (c) => {
  let i = 0;
  const range = h('input', { type: 'range', min: 0, max: BLAETTER.length - 1, value: 0, 'aria-label': 'Year', oninput: () => change(Number(range.value)) });
  const year = h('output', { class: 'k5-jahr' });
  // These are actual papers from the parcel: the first sheet can be laid beside any later one.
  // Optional comparison, never a progression gate. Keep it accessible and undoable.
  let pinned = false;
  const first = BLAETTER[0]!;
  const reference = h('aside', { class: 'papier k5-rosa k9-reference', hidden: true, 'aria-label': 'Pinned first delivery note' },
    h('h3', {}, 'First sheet · 1979'),
    h('dl', {}, ...[
      ['Date', first.datum], ['Contents', '41 crates, navigation-aid lamps'],
      ['Weight', first.laden + ' kg loaded, ' + first.loeschen + ' kg unloaded'],
      ['Delivery', 'tomorrow'], ['Captain’s note', first.vermerk], ['Issued by', 'Harbour Office'],
      ['Received by', '________________'],
    ].flatMap(([name,value]) => [h('dt', {}, name),h('dd', {}, value)])));
  const compare = h('button', { type: 'button', class: 'k9-compare', 'data-k9-compare': '', 'aria-pressed': 'false',
    onclick: () => { remember(); pin(!pinned); } }, 'Pin first sheet');
  const pin = (on: boolean) => { pinned = on; reference.hidden = !on; compare.setAttribute('aria-pressed', String(on)); compare.textContent = on ? 'Put first sheet away' : 'Pin first sheet'; };
  const cells = new Map<string, HTMLElement>();
  const row = (id: string) => {
    const value = h('span', {});
    cells.set(id, value);
    return h('button', { type: 'button', 'data-feld': id, onclick: () => c.submit({ feld: id }) }, h('small', {}, label(c.panel, 'feld', id)), value);
  };
  const sheet = h('div', { class: 'papier k5-rosa k5-kino' }, h('h3', {}, 'Delivery note 41/78'), ...['datum', 'stueck', 'gewicht', 'zustellung', 'vermerk', 'name'].map(row), h('p', { class: 'fein' }, 'Received by: ____________'));
  const show = (n: number) => {
    i = Math.max(0, Math.min(BLAETTER.length - 1, n));
    const b = BLAETTER[i]!;
    range.value = String(i);
    range.setAttribute('aria-valuetext', String(b.jahr));
    year.textContent = String(b.jahr);
    const text: Record<string, string> = { datum: b.datum, stueck: '41 crates, navigation-aid lamps', gewicht: `${b.laden} kg loaded, ${b.loeschen} kg unloaded`, zustellung: 'tomorrow', vermerk: b.vermerk, name: 'Harbour Office' };
    for (const [id, el] of cells) el.textContent = text[id]!;
    if (sheet.isConnected && !calm()) sheet.animate([{ transform: 'rotate(-1.4deg) translateY(-5px)' }, { transform: 'none' }], { duration: 140 });
  };
  const remember = reversible(c, () => ({ index: i, pinned }), (old) => { show(old.index); pin(old.pinned); });
  const change = (n: number) => { remember(); show(n); };
  show(0);
  return h('div', { class: 'k5-blaettern' },
    h('div', { class: 'k5-jahre' }, year,
      h('div', { class: 'k5-knoepfe' },
        h('button', { type: 'button', class: 'rund', 'data-blatt': '-1', 'aria-label': 'Previous year', onclick: () => change(i - 1) }, '‹'), range,
        h('button', { type: 'button', class: 'rund', 'data-blatt': '1', 'aria-label': 'Next year', onclick: () => change(i + 1) }, '›')), compare, reference),
    sheet);
};

// ------------------------------------------------------------------ B1: what each witness saw
const abschnitte = match({
  go: 'Write it down',
  cards: {
    mappe: { src: 'Town Hall desk', title: 'The resignation came in a blue folder.', text: 'The porter did not see it signed.' },
    kisten: { src: 'Fish Hall, cold store', title: 'Forty-one sealed crates came into the store.', text: 'The one we opened contained ice.' },
    fahrt: { src: 'Pier 2', title: 'The Henriette tied up at 22:35.', text: 'Forty-one crates, no passengers.' },
    wusste: { src: 'Our own suspicion', title: 'The Harbour Office knew all along.', text: 'The lamps were gone, and somebody knew.' },
  },
});

export const views: Record<string, Builder> = { durchschlag, abschnitte, schieber, blaetter };
