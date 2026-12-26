// Rätselansichten von Kapitel 2. Sie sammeln nur eine Antwort; ob sie stimmt, entscheidet der Kern.
import { reversible, type Builder } from '../../ui/panels';
import { h } from '../../ui/dom';
import { docs } from './docs';
import { GESCHOSS, HELL, STOCK, ZIMMER } from './zimmer';

type Answer = Record<string, string>;
/** Lage der Fenster auf der gezeichneten Fassade: x, y. Oben sechs, unten drei, zwei im Dach. */
const FENSTER: Record<string, [number, number]> = {
  '32': [94, 8], '31': [220, 8], '26': [28, 74], '25': [72, 74], '24': [116, 74], '23': [198, 74], '22': [242, 74], '21': [286, 74], '13': [28, 160], '12': [72, 160], '11': [286, 160],
};
const knopf = (cls: string, label: string, run: () => void, text: string) => h('button', { type: 'button', class: cls, 'aria-label': label, onclick: run }, text);

// ------------------------------------------------------------------ P: Fassade und Wegweiser
const empfaenger: Builder = (c) => {
  const leicht = c.state.mode === 'entspannt';
  const fenster = Object.entries(FENSTER).map(([n, [x, y]]) => {
    const hoch = n[0] === '3' ? 22 : 44;
    return `<g class="k2-window ${n === HELL ? 'an' : ''}"><rect class="window-shadow" x="${x - 3}" y="${y - 3}" width="34" height="${hoch + 6}"/><path class="window-lintel" d="M${x - 2} ${y - 3}h32M${x - 2} ${y + hoch + 2}h32"/><rect class="window-glass" x="${x}" y="${y}" width="28" height="${hoch}"/><rect class="window-reflection" x="${x + 3}" y="${y + 3}" width="3" height="${hoch - 6}"/><path class="window-muntin" d="M${x + 14} ${y}v${hoch}M${x} ${y + hoch / 3}h28"/></g>${leicht ? `<text x="${x + 14}" y="${y + hoch + 16}">${n}</text>` : ''}`;
  }).join('');
  return h('div', { class: 'k2-sendung' },
    h('div', { class: 'k2-fassade', html: `<svg viewBox="0 0 400 250" role="img" aria-label="Town hall front: three windows on the first floor, six on the second, two in the roof. The lit one is the second from the right on the second floor. The harbour is on the right." shape-rendering="crispEdges">
      <defs>
        <pattern id="hall-bricks" width="32" height="14" patternUnits="userSpaceOnUse"><rect width="32" height="14" fill="#513a37"/><rect x="1" y="1" width="14" height="5" fill="#69453d"/><rect x="17" y="1" width="14" height="5" fill="#704a43"/><rect x="1" y="8" width="6" height="5" fill="#63413b"/><rect x="9" y="8" width="14" height="5" fill="#795048"/><rect x="25" y="8" width="6" height="5" fill="#66433c"/><path d="M2 2h10M18 2h9M10 9h11" stroke="#8a5a4b" opacity=".55"/></pattern>
        <pattern id="hall-shingles" width="22" height="10" patternUnits="userSpaceOnUse"><rect width="22" height="10" fill="#273340"/><path d="M0 1h22M0 6h22M6 1v5M17 6v4" stroke="#4a5861" stroke-width="1"/><path d="M1 4h3M10 4h8M2 9h6" stroke="#18232d"/></pattern>
        <pattern id="hall-sky" width="32" height="40" patternUnits="userSpaceOnUse"><rect width="32" height="40" fill="#142833"/><path d="M8 3v5M26 16v4M15 31v4" stroke="#597477" opacity=".3"/></pattern>
        <pattern id="hall-paving" width="32" height="16" patternUnits="userSpaceOnUse"><rect width="32" height="16" fill="#2c3d43"/><path d="M0 4h32M0 12h32M6 4v8M20 12v4" stroke="#536267" stroke-width="2"/><path d="M8 7h8M23 15h7" stroke="#8b7b62" opacity=".55"/></pattern>
        <pattern id="hall-lit-glass" width="10" height="12" patternUnits="userSpaceOnUse"><rect width="10" height="12" fill="#efb95b"/><rect width="3" height="12" fill="#ffd67b"/><rect x="7" width="3" height="12" fill="#ca7f39"/><path d="M1 10h7" stroke="#f8c56d"/></pattern>
        <pattern id="hall-dark-glass" width="10" height="12" patternUnits="userSpaceOnUse"><rect width="10" height="12" fill="#182731"/><rect width="2" height="12" fill="#38505a"/><path d="M2 2h6" stroke="#273c48"/></pattern>
      </defs>
      <rect x="0" y="0" width="400" height="250" fill="url(#hall-sky)"/><path d="M341 163h59v77h-59z" fill="#203843"/><path d="M341 188h59M341 197h59M341 210h59M349 248h47" stroke="#4b686b" stroke-width="2"/>
      <rect x="0" y="231" width="400" height="19" fill="url(#hall-paving)"/>
      <path class="dach" d="M8 50 L30 2 H314 L336 50Z"/><path class="roof-rim" d="M11 49h323M29 4h286" stroke="#65736e" stroke-width="3"/><path d="M13 46H331" stroke="#16252e" stroke-width="4"/>
      <rect class="wand" x="16" y="50" width="312" height="190"/>
      <path d="M16 53h312M16 140h312M16 232h312" stroke="#302a27" stroke-width="5"/><path d="M16 57h312M16 144h312" stroke="#a47455" stroke-width="2"/>
      <path d="M18 59v170M326 59v170" stroke="#9d6d50" stroke-width="3"/><path d="M24 147v86M320 147v86" stroke="#392d29" stroke-width="2"/>
      <circle cx="171" cy="92" r="20" fill="#412c2a" stroke="#a58055" stroke-width="3"/><circle class="uhr" cx="171" cy="92" r="17"/><circle cx="171" cy="92" r="14" fill="none" stroke="#b69d79"/>
      <path d="M171 78v4M185 92h-4M171 106v-4M157 92h4" stroke="#584839" stroke-width="2"/><path class="zeiger" d="M171 92v-9M171 92l11 6"/>
      ${fenster}
      <path d="M144 240V176a27 27 0 0 1 54 0V240Z" fill="#79614e" stroke="#332729" stroke-width="3"/><path class="tor" d="M148 240 V176 a23 23 0 0 1 46 0 V240Z"/>
      <path d="M171 158v82M154 184h34M155 188v40M187 188v40" stroke="#887455" stroke-width="2"/><path d="M157 192h8v31h-8zM177 192h8v31h-8z" fill="#263e3a" stroke="#142d2d"/><rect x="166" y="213" width="3" height="4" fill="#bca264"/><rect x="173" y="213" width="3" height="4" fill="#bca264"/>
      <rect x="215" y="173" width="26" height="28" fill="#453e34" stroke="#927456"/><rect class="tor" x="218" y="176" width="20" height="22"/><path d="M222 180h12M222 184h12M222 188h12" stroke="#9a8363"/><rect x="225" y="191" width="6" height="3" fill="#a6814c"/>
      <path d="M145 240h52v4h-52zM142 244h58v4h-58z" fill="#7c6c56" stroke="#4b4640"/>
      <path class="wasser" d="M344 224 q7 -7 14 0 t14 0 t14 0 M344 236 q7 -7 14 0 t14 0 t14 0"/><text class="hafen" x="366" y="210">Harbour</text></svg>` }),
    h('div', { class: 'papier k2-schild' }, ...STOCK.map((s) => h('section', { 'aria-label': GESCHOSS[s] },
      ...Object.keys(ZIMMER).filter((n) => n[0] === s).map((n) =>
        h('button', { type: 'button', 'data-wahl': n, onclick: () => c.submit({ zimmer: n }) }, h('b', {}, n), h('span', {}, ZIMMER[n]!))))),
      h('p', { class: 'fein' }, 'First digit: floor, counted from the ground up. Second digit: window, counted from the harbour side.')));
};

// ------------------------------------------------------------------ A1: Uhr zurückstellen
const minuten = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
const tee: Builder = (c) => {
  const zeiten = c.panel.fields[0]!.options.map((o) => o.id);
  let i = zeiten.length - 1;
  const zeit = h('output', { 'aria-live': 'polite' });
  const uhr = h('div', { class: 'k2-uhr' });
  const zeig = () => {
    const m = minuten(zeiten[i]!);
    const ticks = Array.from({ length: 12 }, (_, k) => `<path d="M100 14v${k % 3 ? 8 : 14}" transform="rotate(${k * 30} 100 100)"/>`).join('');
    uhr.innerHTML = `<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="92"/>${ticks}<path class="gross" d="M100 100V32" transform="rotate(${(m % 60) * 6} 100 100)"/><path class="kurz" d="M100 100V54" transform="rotate(${(m % 720) / 2} 100 100)"/></svg>`;
    zeit.textContent = zeiten[i]!;
  };
  const remember = reversible(c, () => i, (old) => { i = old; zeig(); });
  const dreh = (d: number) => {
    remember();
    i = Math.max(0, Math.min(zeiten.length - 1, i + d));
    zeig();
  };
  zeig();
  return h('div', { class: 'k2-teetisch' },
    h('div', { class: 'k2-tasse', html: `<svg viewBox="0 0 200 200" role="img" aria-label="Full cup of tea. The thermometer reads 70 degrees." shape-rendering="crispEdges">
      <defs><pattern id="tea-wood" patternUnits="userSpaceOnUse" width="32" height="13"><rect width="32" height="13" fill="#4a362c"/><path d="M0 2h32M0 12h32M5 8h13M25 5h7" stroke="#77543b" stroke-width="2"/><path d="M8 6h12M24 9h5" stroke="#372f2a"/></pattern>
      <pattern id="tea-dither" patternUnits="userSpaceOnUse" width="4" height="4"><rect width="4" height="4" fill="#c8b68c"/><rect width="2" height="2" fill="#d9cb9d"/><rect x="2" y="2" width="2" height="2" fill="#d9cb9d"/></pattern></defs>
      <rect x="5" y="157" width="190" height="35" rx="1" fill="url(#tea-wood)" stroke="#634c3b"/><path d="M13 188h175" stroke="#241f23" stroke-width="3"/>
      <ellipse cx="92" cy="175" rx="86" ry="15" fill="#231f25" opacity=".7"/>
      <ellipse class="porzellan" cx="92" cy="170" rx="80" ry="11" stroke="#806a50" stroke-width="3"/><ellipse cx="92" cy="169" rx="70" ry="7" fill="#a89571"/><ellipse cx="92" cy="166" rx="60" ry="5" fill="#e1cf9f"/>
      <g class="dampf"><path d="M66 62V52H61V42H67V30"/><path d="M92 60V49H98V39H92V28"/></g>
      <path d="M122 9h19v93h-19z" fill="#786b4f" stroke="#b39866" stroke-width="2"/><path class="glas" d="M126 12h12v86h-12z"/><path d="M127 13h2v85h-2z" fill="#cfddd0" opacity=".8"/><path class="saeule" d="M130 40h4v58h-4z"/><circle cx="132" cy="98" r="5" fill="#ba4b40" stroke="#7b392f"/><path class="skala" d="M138 24h8M138 40h12M138 56h8M138 72h8"/><text x="154" y="46">70°</text>
      <path class="porzellan henkel" d="M147 98c32-6 32 44-5 42"/><path d="M150 103c23-3 23 26-4 30" fill="none" stroke="#ad9872" stroke-width="4"/><path d="M160 102h10v4h-10" fill="#f3e4b7"/>
      <path class="porzellan" d="M34 84H150L140 158H46Z" stroke="#6b5947" stroke-width="2"/><path d="M36 86h15l8 66H47z" fill="#e9dbad"/><path d="M130 88h18l-9 68h-15z" fill="url(#tea-dither)"/><path d="M46 153h94v5H46z" fill="#a89370"/><path d="M55 108h72M57 114h68M59 139h63" stroke="#527c7e" stroke-width="4"/><path d="M58 123h65v8H58z" fill="#37565d"/><path d="M73 122v9M90 122v9M107 122v9" stroke="#cdb279" stroke-width="2"/>
      <path class="tee" d="M38 88H146L144 100H40Z" stroke="#6d462e" stroke-width="2"/><path d="M42 89h100v3H42z" fill="#b77738"/><path d="M45 95h24M79 95h35M121 95h17" stroke="#d99848" stroke-width="2"/>
      <path d="M34 84h116v4H34z" fill="#f1dfae" stroke="#8b7654"/>
      </svg>` }),
    h('div', { class: 'k2-stellen', 'data-feld': 'zeit' }, uhr,
      h('div', { class: 'k2-drehen' }, knopf('rund', 'Five minutes back', () => dreh(-1), '−'), zeit, knopf('rund', 'Five minutes forward', () => dreh(1), '+')),
      h('button', { type: 'button', class: 'haupt', onclick: () => c.submit({ zeit: zeiten[i]! }) }, "That’s when it was")),
    h('div', { class: 'papier plan k2-blatt', html: docs.merkblatt!.html() }));
};

// ------------------------------------------------------------------ A2: Drehknopf
const tresor: Builder = (c) => {
  const zahlen: number[] = [];
  let wert = 0;
  let rest = 0;
  let zu = false;
  const root = h('div', { class: 'k2-tresor' });
  const ticks = Array.from({ length: 100 }, (_, n) => `<path d="M150 12v${n % 10 ? (n % 5 ? 7 : 11) : 15}" transform="rotate(${n * 3.6} 150 150)"/>${n % 10 ? '' : `<text x="150" y="44" transform="rotate(${n * 3.6} 150 150)">${n}</text>`}`).join('');
  const rad = h('div', { class: 'k2-rad', html: `<svg viewBox="0 0 300 300" aria-hidden="true"><g class="scheibe"><circle cx="150" cy="150" r="142"/>${ticks}<circle class="knauf" cx="150" cy="150" r="66"/><path class="griff" d="M150 92v116M92 150h116"/></g><path class="zeiger" d="M150 26l-9-24h18z"/></svg>` });
  const scheibe = rad.querySelector<SVGGElement>('.scheibe')!;
  const jetzt = h('output', { 'aria-live': 'polite' });
  const felder = c.panel.fields.map((f) => h('li', {}, h('small', {}, f.label), h('b', {}, '–')));
  const zeig = () => {
    scheibe.setAttribute('transform', `rotate(${-wert * 3.6} 150 150)`);
    jetzt.textContent = String(wert);
    felder.forEach((li, k) => {
      li.querySelector('b')!.textContent = zahlen[k] === undefined ? '–' : String(zahlen[k]);
      li.classList.toggle('dran', k === zahlen.length);
    });
  };
  const remember = reversible(c, () => ({ wert, zahlen: [...zahlen] }), (old) => { wert = old.wert; zahlen.splice(0, zahlen.length, ...old.zahlen); zeig(); });
  const dreh = (d: number) => {
    if (zu) return;
    remember();
    wert = (((wert + d) % 100) + 100) % 100;
    zeig();
  };
  const setzen = () => {
    if (zu) return;
    remember();
    zahlen.push(wert);
    zeig();
    if (zahlen.length < 3) return;
    // Unbekannte Zahlen heißen für den Kern alle „anders“.
    const antwort: Answer = Object.fromEntries(c.panel.fields.map((f, k) => [f.id, f.options.some((o) => o.id === String(zahlen[k])) ? String(zahlen[k]) : 'anders']));
    zu = c.submit(antwort);
    if (!zu) {
      zahlen.length = 0; // Undo restores the previous attempt without restarting the chapter.
      zeig();
    }
  };
  let griff: number | null = null;
  const winkel = (e: PointerEvent) => {
    const r = rad.getBoundingClientRect();
    return (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI;
  };
  rad.addEventListener('pointerdown', (e) => {
    griff = winkel(e);
    rest = 0;
    rad.setPointerCapture(e.pointerId);
  });
  rad.addEventListener('pointermove', (e) => {
    if (griff === null) return;
    const w = winkel(e);
    rest -= ((w - griff + 540) % 360) - 180;
    griff = w;
    const n = Math.trunc(rest / 3.6);
    if (n) {
      rest -= n * 3.6;
      dreh(n);
    }
  });
  for (const t of ['pointerup', 'pointercancel']) rad.addEventListener(t, () => (griff = null));
  root.append(rad, h('div', { class: 'k2-bedien' }, h('ol', {}, ...felder),
    h('div', { class: 'k2-drehen', 'data-feld': 'rad' }, knopf('rund', 'Ten back', () => dreh(-10), '−10'), knopf('rund', 'One back', () => dreh(-1), '−1'), jetzt, knopf('rund', 'One forward', () => dreh(1), '+1'), knopf('rund', 'Ten forward', () => dreh(10), '+10')),
    h('div', { class: 'reihe' }, h('button', { type: 'button', class: 'haupt', onclick: setzen }, 'Set number'),
      h('button', { type: 'button', onclick: () => { if (!zu) { zahlen.length = 0; zeig(); } } }, 'Start again'))));
  zeig();
  return root;
};

// ------------------------------------------------------------------ B1: Kabel stecken
const vermittlung: Builder = (c) => {
  const leicht = c.panel.presetIn === c.state.mode;
  const steckt: Answer = leicht ? { telex: c.panel.solution.telex!, pater: c.panel.solution.pater! } : {};
  let hand: string | null = leicht ? 'rohr' : null;
  const buchsen = STOCK.flatMap((s) => Object.keys(ZIMMER).filter((n) => n[0] === s).reverse());
  const kabel = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  kabel.setAttribute('class', 'k2-kabel');
  kabel.setAttribute('aria-hidden', 'true');
  const jacks = buchsen.map((n) => h('button', { type: 'button', 'data-buchse': n, style: `grid-area:${4 - Number(n[0])}/${7 - Number(n[1])}`, onclick: () => stecke(n) }, h('i', {}), h('span', {}, n)));
  const cords = c.panel.fields.map((f) => h('button', { type: 'button', class: `k2-stecker ${f.id}`, 'data-kabel': f.id, onclick: () => { hand = hand === f.id ? null : f.id; zeig(); } }, h('i', {}), h('span', {}, f.label), h('small', {})));
  const los = h('button', { type: 'button', class: 'haupt', onclick: () => c.submit({ ...steckt }) }, 'Connect');
  const brett = h('div', { class: 'k2-brett' }, kabel, h('div', { class: 'k2-buchsen' }, ...jacks), h('div', { class: 'k2-kabelreihe' }, ...cords));
  const remember = reversible(c, () => ({ steckt: { ...steckt }, hand }), (old) => { for (const k of Object.keys(steckt)) delete steckt[k]; Object.assign(steckt, old.steckt); hand = old.hand; zeig(); });
  const stecke = (n: string) => {
    if (!hand) return c.say('Take one of the cables below first.');
    remember();
    for (const k of Object.keys(steckt)) if (steckt[k] === n) delete steckt[k];
    steckt[hand] = n;
    hand = c.panel.fields.find((f) => !steckt[f.id])?.id ?? null;
    zeig();
  };
  const linien = () => {
    const r = brett.getBoundingClientRect();
    if (!r.width) return;
    const mitte = (el: Element) => {
      const q = el.querySelector('i')!.getBoundingClientRect();
      return [q.left - r.left + q.width / 2, q.top - r.top + q.height / 2] as const;
    };
    kabel.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`);
    kabel.innerHTML = c.panel.fields.filter((f) => steckt[f.id]).map((f) => {
      const [x1, y1] = mitte(cords.find((b) => b.dataset.kabel === f.id)!);
      const [x2, y2] = mitte(jacks.find((b) => b.dataset.buchse === steckt[f.id])!);
      const tief = Math.min(r.height - 4, Math.max(y1, y2) + 14);
      return `<path class="${f.id}" d="M${x1} ${y1} C${x1} ${y1 - (y1 - y2) * 0.35} ${x2} ${Math.min(tief, y2 + 70)} ${x2} ${y2}"/>`;
    }).join('');
  };
  const zeig = () => {
    for (const b of cords) {
      const id = b.dataset.kabel!;
      b.setAttribute('aria-pressed', String(hand === id));
      b.querySelector('small')!.textContent = steckt[id] ? `Room ${steckt[id]}` : 'loose';
    }
    for (const b of jacks) {
      const wer = Object.keys(steckt).find((k) => steckt[k] === b.dataset.buchse);
      b.className = wer ?? '';
      b.setAttribute('aria-label', `Socket ${b.dataset.buchse}${wer ? `, in use: ${c.panel.fields.find((f) => f.id === wer)!.label}` : ''}`);
    }
    los.disabled = c.panel.fields.some((f) => !steckt[f.id]);
    linien();
  };
  new ResizeObserver(linien).observe(brett);
  zeig();
  return h('div', { class: 'k2-zentrale' }, brett, h('div', { class: 'k2-seite' }, h('div', { class: 'papier plan k2-blatt', html: docs.anschluss!.html() }),
    h('details', {}, h('summary', {}, 'Directory, copied out'), h('ul', { class: 'k2-abschrift' }, ...Object.entries(ZIMMER).map(([n, t]) => h('li', {}, h('b', {}, n), t)))), los));
};

// ------------------------------------------------------------------ B2: Fernschreiber im falschen Register
const TASTEN = [
  [['Q', '1'], ['W', '4'], ['E', '3'], ['R', '5'], ['T', '8'], ['Y', '6'], ['U', '0'], ['I', '-'], ['O', "'"], ['P', '&']],
  [['A', '2'], ['S', ':'], ['D', '%'], ['F', '!'], ['G', '9'], ['H', '#'], ['J', '*'], ['K', '('], ['L', ')']],
  [['Z', '7'], ['X', '/'], ['C', ';'], ['V', '='], ['B', '?'], ['N', ','], ['M', '.']],
] as const;
/** So viele Buchstaben stehen in Entspannt schon da. */
const VORGABE = 3;
/** This figure got smeared on the roll. */
const VERWISCHT = 2;
const telex: Builder = (c) => {
  const wort = c.panel.solution.wort!;
  const zeichen = new Map<string, string>(TASTEN.flat().map(([b, z]) => [b, z]));
  let n = c.panel.presetIn === c.state.mode ? VORGABE : 0;
  const figur = (b: string, k: number) => (k === VERWISCHT ? '▒' : zeichen.get(b)!);
  const zellen = [...wort].map((b, k) => h('span', {}, h('i', {}, figur(b, k)), h('b', {}, '')));
  const zeig = () => zellen.forEach((z, k) => {
    z.querySelector('b')!.textContent = k < n ? wort[k]! : '';
    z.classList.toggle('dran', k === n);
  });
  const remember = reversible(c, () => n, (old) => { n = old; zeig(); });
  const druck = (b: string) => {
    if (n >= wort.length) return;
    if (b !== wort[n]) return void c.submit({ wort: 'anders' });
    remember();
    n++;
    zeig();
    if (n === wort.length) c.submit({ wort });
  };
  zeig();
  const root = h('div', { class: 'k2-telex' },
    h('div', { class: 'papier k2-streifen' }, h('span', { class: 'k2-kopf' }, '23.47  to'), h('div', { class: 'k2-zellen', role: 'img', 'aria-label': `Printed: ${[...wort].map((b, k) => (k === VERWISCHT ? 'smudged' : zeichen.get(b))).join(' ')}` }, ...zellen)),
    h('div', { class: 'k2-tasten' }, ...TASTEN.map((r) => h('div', {}, ...r.map(([b, z]) =>
      h('button', { type: 'button', 'data-taste': b, 'aria-label': `${b}, figure ${z}`, onclick: () => druck(b) }, h('small', {}, z), h('span', {}, b)))))));
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Backspace' && n > (c.panel.presetIn === c.state.mode ? VORGABE : 0)) { e.preventDefault(); remember(); n--; zeig(); return; }
    const b = e.key.toUpperCase();
    if (!e.ctrlKey && !e.metaKey && !e.altKey && zeichen.has(b)) druck(b);
  });
  return root;
};

// ------------------------------------------------------------------ C1: Weg über den Hausplan
/** Lage in Prozent des Plans. */
const STELLEN: Record<string, { name: string; x: number; y: number }> = {
  personal: { name: 'Personnel', x: 15, y: 14 }, haus: { name: 'Building Office', x: 50, y: 14 }, vier: { name: 'Department IV', x: 85, y: 14 },
  kueche: { name: 'Tea Room', x: 69, y: 35 }, pater: { name: 'Paternoster', x: 50, y: 56 }, reg: { name: 'Records Office', x: 85, y: 56 },
  pforte: { name: 'Entrance', x: 15, y: 86 }, post: { name: 'Post Room', x: 50, y: 86 }, kasse: { name: 'Cashier', x: 85, y: 86 },
};
const FLURE = ['pforte-post', 'post-pater', 'post-kasse', 'kasse-reg', 'pater-reg', 'pater-kueche', 'kueche-reg', 'pater-haus', 'haus-personal', 'haus-vier', 'pforte-personal'];
const VERMERKE = ['post', 'reg', 'haus'];
const dienstweg: Builder = (c) => {
  let weg = ['pforte'];
  let fertig = false;
  const flur = (a: string, b: string) => FLURE.find((f) => f === `${a}-${b}` || f === `${b}-${a}`);
  const begangen = () => weg.slice(1).map((s, i) => flur(weg[i]!, s)!);
  const vermerke = (w: string[]) => [...new Set(w.filter((s) => VERMERKE.includes(s) || s === 'kasse' || s === 'personal'))];
  const plan = h('div', { class: 'papier k2-plan' });
  const zettel = h('ol', { class: 'k2-vermerke' });
  const geh = (s: string) => {
    if (fertig) return;
    const da = weg[weg.length - 1]!;
    if (s === da) return;
    const f = flur(da, s);
    if (!f) return c.say(`There’s no corridor from here to: ${STELLEN[s]!.name}.`);
    if (begangen().includes(f)) return c.say("The slip has already been down this corridor. There’s no provision for twice.");
    const neu = [...weg, s];
    const v = vermerke(neu);
    // Jede Stelle prüft sofort. Was sie ablehnt, geht einen Schritt zurück.
    const stimmt = v.every((x, i) => x === VERMERKE[i]);
    if (!stimmt || s === 'vier') {
      const ok = c.submit({ s1: v[0] ?? 'keine', s2: v[1] ?? 'keine', s3: v[2] ?? 'keine' });
      if (!ok) return;
      fertig = true;
    }
    weg = neu;
    zeig();
    c.say('');
    if (!fertig && !FLURE.some((x) => !begangen().includes(x) && x.split('-').includes(s))) c.say('Dead end. Every corridor from here has been used.');
  };
  const zeig = () => {
    const war = begangen();
    const linie = (f: string) => {
      const [a = STELLEN.pforte!, b = STELLEN.pforte!] = f.split('-').map((s) => STELLEN[s]!);
      return `<path class="${war.includes(f) ? 'war' : ''}" vector-effect="non-scaling-stroke" d="M${a.x} ${a.y}L${b.x} ${b.y}"/>`;
    };
    const focus = plan.contains(document.activeElement) ? document.activeElement?.getAttribute('data-stelle') : null;
    const da = weg[weg.length - 1];
    plan.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${FLURE.map(linie).join('')}</svg>`;
    plan.append(...Object.entries(STELLEN).map(([id, s]) =>
      h('button', { type: 'button', class: `${id === da ? 'da' : ''} ${VERMERKE.includes(id) && weg.includes(id) ? 'war' : ''} ${id === 'vier' ? 'ziel' : ''}`, 'data-stelle': id, 'aria-current': id === da ? 'location' : undefined, style: `left:${s.x}%;top:${s.y}%`, onclick: () => geh(id) }, s.name)));
    if (focus) plan.querySelector<HTMLElement>(`[data-stelle="${focus}"]`)?.focus({ preventScroll: true });
    const v = vermerke(weg);
    const leicht = c.state.mode === 'entspannt';
    zettel.replaceChildren(...VERMERKE.map((s, i) => h('li', { class: v[i] ? 'da' : '' }, v[i] ? `${STELLEN[s]!.name}, p.p. Rux` : leicht ? STELLEN[s]!.name : '________')));
  };
  zeig();
  return h('div', { class: 'k2-dienstweg' }, plan, h('div', { class: 'k2-seite' },
    h('div', { class: 'papier plan k2-blatt' }, h('h3', {}, 'Routing slip'), zettel),
    h('p', { class: 'klein' }, 'No corridor twice. Number before record, seal last. Avoid Cashier and Personnel Office.'),
    h('div', { class: 'reihe' }, h('button', { type: 'button', 'data-weg': 'zurueck', onclick: () => { if (!fertig && weg.length > 1) { weg = weg.slice(0, -1); zeig(); c.say(''); } } }, 'One step back'),
      h('button', { type: 'button', 'data-weg': 'neu', onclick: () => { if (!fertig) { weg = ['pforte']; zeig(); c.say(''); } } }, 'Start again'))));
};

// ------------------------------------------------------------------ E: Halbe Siegel
const MOTIV: Record<string, string> = {
  flocke: '<circle r="44"/><circle r="38"/><path d="M0-30V30M-26-15L26 15M-26 15L26-15M-6-26L0-20L6-26M-6 26L0 20L6 26M-26-7L-18-10L-20-18M26-7L18-10L20-18M-26 7L-18 10L-20 18M26 7L18 10L20 18"/>',
  kiste: '<circle r="44" stroke-dasharray="7 5"/><path d="M-26-20H26V22H-26ZM-26-6H26M-26 8H26M-10-20V22M10-20V22"/>',
  boje: '<circle r="44"/><path d="M-12 6L-6-16H6L12 6ZM-22 6H22L16 18H-16ZM0-16V-28M-5-28H5M-32 26q8-7 16 0t16 0t16 0t16 0"/>',
  rad: '<circle r="44" stroke-width="5"/><circle r="22"/><circle r="6"/><path d="M0-34V34M-34 0H34M-24-24L24 24M-24 24L24-24"/>',
};
const halb = (m: string, seite: 'l' | 'r') => `<svg class="k2-siegel" viewBox="${seite === 'l' ? '-48' : '0'} -48 48 96" aria-hidden="true"><g>${MOTIV[m]}</g></svg>`;
const ZEILEN = [
  { id: 'a1', motiv: 'flocke', kopf: 'Legal basis', text: 'There has been a day like this before. A signed directive proves it.' },
  { id: 'a2', motiv: 'kiste', kopf: 'Reason', text: 'An outstanding consignment then counts as delivered.' },
  { id: 'a3', motiv: 'boje', kopf: 'Objections', text: 'None. The department has no custodian any more.' },
  { id: 'a4', motiv: 'rad', kopf: 'Confirmation', text: 'Attached.' },
];
const PAPIERE: Record<string, { motiv?: string; kopf: string; text: string }> = {
  verfuegung: { motiv: 'flocke', kopf: 'Directive', text: '29 December 1978, signed' },
  entwurf: { motiv: 'flocke', kopf: 'Draft directive', text: '29 December 1978, not signed' },
  akte: { motiv: 'kiste', kopf: 'Consignment file 41/78', text: 'Out for delivery' },
  ruecktritt: { motiv: 'boje', kopf: 'Resignation', text: 'Bodo Klee, close of Thursday' },
  leer: { kopf: 'Gap', text: 'Nothing here' },
};
const bescheid: Builder = (c) => {
  // Four places on the order, the fifth paper stays aside.
  const liegt = ['akte', 'leer', 'entwurf', 'ruecktritt', 'verfuegung'];
  let hand: number | null = null;
  const root = h('div', { class: 'k2-bescheid' });
  const remember = reversible(c, () => ({ liegt: [...liegt], hand }), (old) => { liegt.splice(0, liegt.length, ...old.liegt); hand = old.hand; zeig(); });
  const tausch = (i: number) => {
    if (hand === null) hand = i;
    else {
      remember();
      [liegt[hand], liegt[i]] = [liegt[i]!, liegt[hand]!];
      hand = null;
    }
    zeig();
    root.querySelector<HTMLElement>(`[data-platz="${i}"]`)?.focus({ preventScroll: true });
  };
  const zeig = () => root.replaceChildren(
    h('ol', {}, ...ZEILEN.map((z, i) => {
      const p = PAPIERE[liegt[i]!]!;
      return h('li', {},
        h('div', { class: 'papier k2-rand' }, h('p', {}, h('b', {}, `${i + 1}  ${z.kopf}`), h('span', {}, z.text)), h('span', { class: 'rot', html: halb(z.motiv, 'l') })),
        h('button', { type: 'button', class: `${p.motiv ? 'papier' : 'leer'} k2-anlage${hand === i ? ' gewaehlt' : ''}`, 'data-platz': i, 'data-papier': liegt[i], 'aria-pressed': String(hand === i),
          'aria-label': `Place ${i + 1}: ${p.kopf}${p.motiv ? `, half seal: ${{ flocke: 'snowflake', kiste: 'crate', boje: 'beacon' }[p.motiv]}` : ''}. Next to seal: ${{ flocke: 'snowflake', kiste: 'crate', boje: 'beacon', rad: "ship’s wheel" }[z.motiv]}`, onclick: () => tausch(i) },
          h('span', { class: 'rot', html: p.motiv ? halb(p.motiv, 'r') : '' }), h('span', {}, h('b', {}, p.kopf), h('small', {}, p.text))));
    })),
    h('button', { type: 'button', class: `papier k2-anlage k2-rest${hand === 4 ? ' gewaehlt' : ''}`, 'data-platz': 4, 'data-papier': liegt[4], 'aria-pressed': String(hand === 4),
      'aria-label': `Set aside: ${PAPIERE[liegt[4]!]!.kopf}`, onclick: () => tausch(4) },
      h('span', { class: 'rot', html: PAPIERE[liegt[4]!]!.motiv ? halb(PAPIERE[liegt[4]!]!.motiv!, 'r') : '' }), h('span', {}, h('b', {}, `Set aside: ${PAPIERE[liegt[4]!]!.kopf}`), h('small', {}, PAPIERE[liegt[4]!]!.text))),
    h('div', { class: 'reihe' }, h('button', { type: 'button', class: 'haupt', onclick: () => c.submit(Object.fromEntries(ZEILEN.map((z, i) => [z.id, liegt[i]!]))) }, 'Attach annexes')));
  zeig();
  return root;
};

export const views: Record<string, Builder> = { empfaenger, tee, tresor, vermittlung, telex, dienstweg, bescheid };
