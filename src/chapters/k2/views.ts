// Rätselansichten von Kapitel 2. Sie sammeln nur eine Antwort; ob sie stimmt, entscheidet der Kern.
import { reversible, type Builder } from '../../ui/panels';
import { h } from '../../ui/dom';
import { ECHT, FALSCH, docs, schrift } from './docs';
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
    return `<g class="${n === HELL ? 'an' : ''}"><rect x="${x}" y="${y}" width="28" height="${hoch}"/><path d="M${x + 14} ${y}v${hoch}M${x} ${y + hoch / 3}h28"/></g>${leicht ? `<text x="${x + 14}" y="${y + hoch + 16}">${n}</text>` : ''}`;
  }).join('');
  return h('div', { class: 'k2-sendung' },
    h('div', { class: 'k2-fassade', html: `<svg viewBox="0 0 400 250" role="img" aria-label="Town hall front: three windows on the first floor, six on the second, two in the roof. The lit one is the second from the right on the second floor. The harbour is on the right."><path class="dach" d="M8 50 L30 2 H314 L336 50Z"/><rect class="wand" x="16" y="50" width="312" height="190"/><circle class="uhr" cx="171" cy="92" r="17"/><path class="zeiger" d="M171 92v-9M171 92l11 6"/>${fenster}<path class="tor" d="M148 240 V176 a23 23 0 0 1 46 0 V240Z"/><rect class="tor" x="218" y="176" width="20" height="22"/><path class="wasser" d="M344 224 q7 -7 14 0 t14 0 t14 0 M344 236 q7 -7 14 0 t14 0 t14 0"/><text class="hafen" x="366" y="210">Harbour</text></svg>` }),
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
    h('div', { class: 'k2-tasse', html: `<svg viewBox="0 0 200 200" role="img" aria-label="Full cup of tea. The thermometer reads 70 degrees."><g class="dampf"><path d="M66 62c-9-12 9-18 0-32"/><path d="M92 60c-9-12 9-18 0-32"/></g><path class="glas" d="M126 12h12v86h-12z"/><path class="saeule" d="M130 40h4v58h-4z"/><path class="skala" d="M138 24h8M138 40h12M138 56h8M138 72h8"/><text x="154" y="46">70°</text><path class="porzellan" d="M34 84H150L140 158H46Z"/><path class="porzellan henkel" d="M147 98c32-6 32 44-5 42"/><path class="tee" d="M38 88H146L144 100H40Z"/><ellipse class="porzellan" cx="92" cy="170" rx="80" ry="11"/></svg>` }),
    h('div', { class: 'k2-stellen', 'data-feld': 'zeit' }, uhr,
      h('div', { class: 'k2-drehen' }, knopf('rund', 'Five minutes back', () => dreh(-1), '−'), zeit, knopf('rund', 'Five minutes forward', () => dreh(1), '+')),
      h('button', { type: 'button', class: 'haupt', onclick: () => c.submit({ zeit: zeiten[i]! }) }, "That's when it was")),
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
const telex: Builder = (c) => {
  const wort = c.panel.solution.wort!;
  const zeichen = new Map<string, string>(TASTEN.flat().map(([b, z]) => [b, z]));
  let n = c.panel.presetIn === c.state.mode ? VORGABE : 0;
  const zellen = [...wort].map((b) => h('span', {}, h('i', {}, zeichen.get(b)!), h('b', {}, '')));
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
    h('div', { class: 'papier k2-streifen' }, h('span', { class: 'k2-kopf' }, '23.47  to'), h('div', { class: 'k2-zellen', role: 'img', 'aria-label': `Printed: ${[...wort].map((b) => zeichen.get(b)).join(' ')}` }, ...zellen)),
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
  personal: { name: 'Personnel Office', x: 15, y: 14 }, haus: { name: 'Building Office', x: 50, y: 14 }, vier: { name: 'Department IV', x: 85, y: 14 },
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
    if (!f) return c.say(`There's no corridor from here to: ${STELLEN[s]!.name}.`);
    if (begangen().includes(f)) return c.say("The slip has already been down this corridor. There's no provision for twice.");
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

// ------------------------------------------------------------------ C2: Lupe über den Unterschriften
const unterschrift: Builder = (c) => {
  const [W, H] = [540, 330];
  const echte = ECHT.map(([m, hand], i) => `<g transform="translate(${20 + (i % 2) * 265} ${18 + Math.floor(i / 2) * 84})"><text class="k2-notiz" x="0" y="8">${m}</text><g transform="translate(10 6)">${schrift(hand)}</g></g>`).join('');
  // Rücktritt: Schrift im Maßstab 1,5 ab (100, 210).
  const szene = `<rect class="k2-blatt1" x="6" y="4" width="528" height="180"/><rect class="k2-blatt2" x="60" y="196" width="420" height="128"/><text class="k2-notiz" x="72" y="213">Resignation</text>${echte}<g transform="translate(100 210) scale(1.5)">${schrift(FALSCH)}</g>`;
  const root = h('div', { class: 'k2-lupe' });
  root.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="At the top four authentic signatures, each with a full stop at the end. Below them the resignation, without a full stop."><defs><clipPath id="k2-glas"><circle r="52"/></clipPath><g id="k2-szene">${szene}</g></defs><use href="#k2-szene"/><g class="glas"><g clip-path="url(#k2-glas)"><rect class="k2-grund" x="-60" y="-60" width="120" height="120"/><use href="#k2-szene"/></g><circle r="52"/><path d="M38 38l30 30"/></g></svg>`;
  const glas = root.querySelector<SVGGElement>('.glas')!;
  const innen = glas.querySelector('use')!;
  const zu = (x: number, y: number) => {
    glas.setAttribute('transform', `translate(${x} ${y})`);
    innen.setAttribute('transform', `scale(2.1) translate(${-x} ${-y})`);
  };
  root.addEventListener('pointermove', (e) => {
    const r = root.getBoundingClientRect();
    zu(((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H);
  });
  // Lage der vier Stellen auf dem Rücktritt, in Bildkoordinaten.
  const stellen: Record<string, [number, number, number, number]> = { anfang: [122, 216, 62, 76], mitte: [284, 214, 62, 78], schwung: [184, 294, 206, 26], schluss: [410, 236, 54, 58] };
  root.addEventListener('click', (e) => {
    if ((e.target as Element).closest('button')) return;
    const y = e.clientY - root.getBoundingClientRect().top;
    c.say(y / root.clientHeight < 0.57 ? "The four at the top are authentic. It's the resignation below that has to give itself away." : 'All five of them agree on this bit.');
  });
  for (const o of c.panel.fields[0]!.options) {
    const [x, y, w, hh] = stellen[o.id]!;
    root.append(h('button', { type: 'button', 'data-stelle': o.id, 'aria-label': o.label, onfocus: () => zu(x + w / 2, y + hh / 2), onclick: () => c.submit({ stelle: o.id }),
      style: `left:${(x / W) * 100}%;top:${(y / H) * 100}%;width:${(w / W) * 100}%;height:${(hh / H) * 100}%` }));
  }
  zu(420, 90);
  return root;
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
  { id: 'a1', motiv: 'flocke', kopf: 'Legal basis', text: 'There has been a day like this before.' },
  { id: 'a2', motiv: 'kiste', kopf: 'Reason', text: 'An outstanding consignment then counts as delivered.' },
  { id: 'a3', motiv: 'boje', kopf: 'Objections', text: 'None. The department has no custodian any more.' },
  { id: 'a4', motiv: 'rad', kopf: 'Confirmation', text: 'Attached.' },
];
const PAPIERE: Record<string, { motiv?: string; kopf: string; text: string }> = {
  verfuegung: { motiv: 'flocke', kopf: 'Directive', text: '29 December 1978, from 12 noon' },
  akte: { motiv: 'kiste', kopf: 'Consignment file 41/78', text: 'Out for delivery' },
  ruecktritt: { motiv: 'boje', kopf: 'Resignation', text: 'Bodo Klee, close of Thursday' },
  leer: { kopf: 'Gap', text: 'Nothing here' },
};
const bescheid: Builder = (c) => {
  const liegt = ['akte', 'leer', 'verfuegung', 'ruecktritt'];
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
          'aria-label': `Place ${i + 1}: ${p.kopf}${p.motiv ? `, half seal: ${{ flocke: 'snowflake', kiste: 'crate', boje: 'beacon' }[p.motiv]}` : ''}. Next to seal: ${{ flocke: 'snowflake', kiste: 'crate', boje: 'beacon', rad: "ship's wheel" }[z.motiv]}`, onclick: () => tausch(i) },
          h('span', { class: 'rot', html: p.motiv ? halb(p.motiv, 'r') : '' }), h('span', {}, h('b', {}, p.kopf), h('small', {}, p.text))));
    })),
    h('div', { class: 'reihe' }, h('button', { type: 'button', class: 'haupt', onclick: () => c.submit(Object.fromEntries(ZEILEN.map((z, i) => [z.id, liegt[i]!]))) }, 'Attach annexes')));
  zeig();
  return root;
};

export const views: Record<string, Builder> = { empfaenger, tee, tresor, vermittlung, telex, dienstweg, unterschrift, bescheid };
