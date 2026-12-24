// Rätselansichten von Kapitel 5. Sie sammeln nur eine Antwort; ob sie stimmt, entscheidet der Kern.
import { h, wait } from '../../ui/dom';
import { label, reversible, type Builder } from '../../ui/panels';
import { BLAETTER } from './docs';

type Answer = Record<string, string>;
const calm = () => document.querySelector('#app')?.classList.contains('ruhig') ?? false;

/** Läuft in Bildschritten von 0 bis 1. Endet sofort, wenn das Rätsel geschlossen wird. */
function run(ms: number, el: Element, step: (t: number) => void): Promise<boolean> {
  if (calm()) return step(1), Promise.resolve(true);
  return new Promise((done) => {
    const start = performance.now();
    const tick = (now: number) => {
      if (!el.isConnected) return done(false);
      const t = Math.min(1, Math.max(0, (now - start) / ms));
      step(t);
      if (t < 1) requestAnimationFrame(tick);
      else done(true);
    };
    requestAnimationFrame(tick);
  });
}

// ------------------------------------------------------------------ B2: Durchschreibesatz
const FARBE: Record<string, string> = { weiss: 'Weiß', gelb: 'Gelb', rosa: 'Rosa' };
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
    prints.replaceChildren(h('p', { class: 'fein' }, 'Noch nichts geschrieben.'));
    pile.replaceChildren(...stack.map((id, i) => {
      const name = kohle(id) ? 'Kohlepapier' : `Blatt ${FARBE[id]}`;
      const btn = (key: string, sign: string, text: string, run: () => void, off = false) =>
        h('button', { type: 'button', class: 'rund', 'data-taste': `${key}${i}`, 'aria-label': `${name}: ${text}`, disabled: off, onclick: () => { focus = `${key}${key === 'hoch' ? i - 1 : key === 'tief' ? i + 1 : i}`; run(); } }, sign);
      return h('li', { class: `k5-lage ${id}`, 'data-lage': id },
        h('span', { class: 'k5-blatt', 'aria-hidden': 'true' }),
        h('span', { class: 'k5-name' }, kohle(id) ? 'Kohlepapier' : FARBE[id]!, kohle(id) && h('small', {}, id === 'kohle_ab' ? 'Farbe unten' : 'Farbe oben')),
        kohle(id) && !easy ? btn('wenden', '⟲', 'wenden', () => { remember(); stack[i] = id === 'kohle_ab' ? 'kohle_auf' : 'kohle_ab'; draw(); }) : h('span', {}),
        btn('hoch', '▲', 'nach oben', () => swap(i, i - 1), i === 0), btn('tief', '▼', 'nach unten', () => swap(i, i + 1), i === stack.length - 1));
    }));
    if (focus) pile.querySelector<HTMLElement>(`[data-taste="${focus}"]:not(:disabled)`)?.focus({ preventScroll: true });
  };
  /** Was auf jedem Blatt steht: Schrift, Spiegelschrift auf der Rückseite oder nichts. */
  const print = () => prints.replaceChildren(...['weiss', 'gelb', 'rosa'].map((id) => {
    const i = stack.indexOf(id);
    const front = i === 0 || stack[i - 1] === 'kohle_ab';
    const back = stack[i + 1] === 'kohle_auf';
    const what = front && back ? 'beidseitig' : front ? 'lesbar' : back ? 'spiegelverkehrt' : 'leer';
    return h('figure', { class: `k5-zettel ${id} ${what}` },
      h('span', { class: 'k5-schrift', 'aria-hidden': 'true' }, front ? 'Hiermit wird widersprochen.' : back ? 'Hiermit wird widersprochen.' : ''),
      h('figcaption', {}, `${FARBE[id]}: ${what}`));
  }));
  const answer = (): Answer => ({
    folge: stack.filter((id) => !kohle(id)).join('-'),
    lage: kohle(stack[1]!) && kohle(stack[3]!) ? 'dazwischen' : 'daneben',
    farbe: stack.includes('kohle_auf') ? 'oben' : 'unten',
  });
  draw();
  return h('div', { class: 'k5-durchschlag' },
    h('div', {}, h('p', { class: 'fein' }, 'Oben'), pile, h('p', { class: 'fein' }, 'Unten')),
    h('div', { class: 'k5-rechts' }, prints,
      h('button', { type: 'button', class: 'haupt', onclick: () => { print(); c.submit(answer()); } }, 'Durchschreiben')));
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
  wrap.innerHTML = `<svg viewBox="0 0 720 236" role="slider" tabindex="0" aria-label="Zeitschieber. Pfeiltasten verschieben den Freitag um eine Stunde." aria-valuemin="23" aria-valuemax="29">
    <rect class="oben" width="720" height="112"/><text class="tag" x="16" y="34">Donnerstag</text>
    <g class="skala">${ticks(23, 31, X, 112, -1, (t) => String(t))}</g>
    <g class="streifen"><rect class="unten" x="-30" y="114" width="900" height="108"/><text class="tag" x="10" y="208">Freitag</text>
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
    svg.setAttribute('aria-valuetext', `Null Uhr liegt auf ${zero} Uhr`);
    out.textContent = `00:15 zeigt auf ${zero}:15`;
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
      h('button', { type: 'button', class: 'rund', 'data-schieb': '-1', 'aria-label': 'Freitag eine Stunde nach links', onclick: () => change(zero - 1) }, '←'), out,
      h('button', { type: 'button', class: 'rund', 'data-schieb': '1', 'aria-label': 'Freitag eine Stunde nach rechts', onclick: () => change(zero + 1) }, '→')),
    h('div', { class: 'papier k5-touren' }, h('p', { class: 'fein' }, 'Tourenbuch M. Fink, Donnerstag. Wo war das Paket?'),
      ...c.panel.fields[1]!.options.map((o) => {
        const [when, what] = o.label.split(' – ');
        return h('button', { type: 'button', 'data-ort': o.id, onclick: () => c.submit({ stunde: String(zero), ort: o.id }) }, h('b', {}, when), h('span', {}, what));
      })));
  return wrap;
};

// ------------------------------------------------------------------ M: Daumenkino
const blaetter: Builder = (c) => {
  let i = 0;
  const range = h('input', { type: 'range', min: 0, max: BLAETTER.length - 1, value: 0, 'aria-label': 'Jahr', oninput: () => change(Number(range.value)) });
  const year = h('output', { class: 'k5-jahr' });
  const cells = new Map<string, HTMLElement>();
  const row = (id: string) => {
    const value = h('span', {});
    cells.set(id, value);
    return h('button', { type: 'button', 'data-feld': id, onclick: () => c.submit({ feld: id }) }, h('small', {}, label(c.panel, 'feld', id)), value);
  };
  const sheet = h('div', { class: 'papier k5-rosa k5-kino' }, h('h3', {}, 'Lieferschein 41/78'), ...['datum', 'stueck', 'gewicht', 'zustellung', 'vermerk', 'name'].map(row));
  const show = (n: number) => {
    i = Math.max(0, Math.min(BLAETTER.length - 1, n));
    const b = BLAETTER[i]!;
    range.value = String(i);
    range.setAttribute('aria-valuetext', String(b.jahr));
    year.textContent = String(b.jahr);
    const text: Record<string, string> = { datum: b.datum, stueck: '41 Kisten, Seezeichenlampen', gewicht: `${b.laden} kg beim Laden, ${b.loeschen} kg beim Löschen`, zustellung: 'morgen', vermerk: b.vermerk, name: `H. Quast, ${b.grad}` };
    for (const [id, el] of cells) el.textContent = text[id]!;
    if (sheet.isConnected && !calm()) sheet.animate([{ transform: 'rotate(-1.4deg) translateY(-5px)' }, { transform: 'none' }], { duration: 140 });
  };
  const remember = reversible(c, () => i, (old) => show(old));
  const change = (n: number) => { remember(); show(n); };
  show(0);
  return h('div', { class: 'k5-blaettern' },
    h('div', { class: 'k5-jahre' }, year,
      h('div', { class: 'k5-knoepfe' },
        h('button', { type: 'button', class: 'rund', 'data-blatt': '-1', 'aria-label': 'Voriges Jahr', onclick: () => change(i - 1) }, '‹'), range,
        h('button', { type: 'button', class: 'rund', 'data-blatt': '1', 'aria-label': 'Nächstes Jahr', onclick: () => change(i + 1) }, '›'))),
    sheet);
};

// ------------------------------------------------------------------ A1: Tagesrad
const gearPath = (cx: number, cy: number, n: number) => {
  const r = n * 3.1;
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const s = (2 * Math.PI) / n;
    for (const [f, d] of [[-0.28, -5], [-0.14, 6], [0.14, 6], [0.28, -5]] as const) {
      const a = s * (i + f);
      pts.push(`${(cx + Math.cos(a) * (r + d)).toFixed(1)} ${(cy + Math.sin(a) * (r + d)).toFixed(1)}`);
    }
  }
  const spokes = Array.from({ length: 5 }, (_, i) => `<line x1="${cx}" y1="${cy}" x2="${cx + Math.cos(i * 1.2566) * r * 0.74}" y2="${cy + Math.sin(i * 1.2566) * r * 0.74}"/>`).join('');
  return `<polygon points="${pts.join(' ')}"/><circle class="loch" cx="${cx}" cy="${cy}" r="${r * 0.74}"/>${spokes}<circle class="nabe" cx="${cx}" cy="${cy}" r="8"/>`;
};
const tagesrad: Builder = (c) => {
  let z = 32;
  let busy = false;
  const svg = h('div', { class: 'k5-werk' });
  const counter = h('output', { 'aria-live': 'polite' }, 'Donnerstag, 0 Uhr');
  const flap = h('span', { class: 'k5-blech' }, 'DO');
  const draw = () => {
    const big = 100;
    const small = big + z * 3.1 + 12 * 3.1 + 1;
    svg.innerHTML = `<svg viewBox="-8 -8 294 216" role="img" aria-label="Tagesrad mit ${z} Zähnen, daneben das Stundenrad mit 12 Zähnen"><g class="gross">${gearPath(big, 100, z)}</g><g class="klein12">${gearPath(small, 100, 12)}</g><text x="${big}" y="${100 + z * 3.1 * 0.5}" text-anchor="middle">${z}</text></svg>`;
    svg.dataset.klein = String(small);
    for (const b of shelf.children) b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.rad === `z${z}`));
  };
  const turn = (hours: number) => {
    svg.querySelector('.gross')?.setAttribute('transform', `rotate(${(hours / z) * 360} 100 100)`);
    svg.querySelector('.klein12')?.setAttribute('transform', `rotate(${-(hours / 12) * 360 + 15} ${svg.dataset.klein} 100)`);
    counter.textContent = `Donnerstag, ${Math.floor(hours)} Uhr`;
  };
  const remember = reversible(c, () => z, (old) => { z = old; flap.textContent = 'DO'; draw(); turn(0); }, () => !busy);
  const shelf = h('div', { class: 'k5-regal', role: 'group', 'aria-label': 'Zahnräder' }, ...c.panel.fields[0]!.options.map((o) =>
    h('button', { type: 'button', 'data-rad': o.id, onclick: () => {
      if (busy) return;
      remember();
      z = Number(o.id.slice(1));
      flap.textContent = 'DO';
      draw();
      turn(0);
    } }, o.label)));
  const crank = async () => {
    if (busy) return;
    busy = true;
    flap.textContent = 'DO';
    const ok = await run(700 + z * 45, svg, (t) => turn(t * z));
    busy = false;
    if (!ok) return;
    flap.textContent = '—';
    counter.textContent = `Blatt fällt um ${z} Uhr`;
    c.submit({ rad: `z${z}` });
  };
  draw();
  turn(0);
  return h('div', { class: 'k5-tagesrad' }, svg,
    h('div', { class: 'k5-rechts' }, h('div', { class: 'k5-anzeige' }, flap, counter), shelf, h('button', { type: 'button', class: 'haupt', onclick: () => void crank() }, 'Kurbeln')));
};

// ------------------------------------------------------------------ A3: Punkt acht
const VORLAUF: Record<string, number> = { licht: 4, funk: 2, glocke: 7 };
const zeit: Builder = (c) => {
  const easy = c.state.mode === 'entspannt';
  const lead: Record<string, number> = { licht: 0, funk: 0, glocke: 0 };
  let busy = false;
  // Achse: 9 s vor acht bis 8 s danach.
  const pos = (s: number) => `${((s + 9) / 17) * 100}%`;
  const line = h('i', { class: 'k5-jetzt', hidden: true });
  const remember = reversible(c, () => ({ ...lead }), (old) => { rows.forEach((r) => r.set(old[r.id]!)); }, () => !busy);
  const rows = c.panel.fields.map((f) => {
    const lag = VORLAUF[f.id]!;
    const press = h('i', { class: 'k5-druck' });
    const bar = h('i', { class: 'k5-balken' });
    const hit = h('i', { class: 'k5-treffer', hidden: true });
    const text = h('output', {});
    const result = h('small', { class: 'k5-ergebnis' });
    const input = h('input', { type: 'range', min: -9, max: 0, step: 1, value: 0, 'aria-label': `${f.label}: Auslöser, Sekunden vor acht`, oninput: () => { if (!busy) { remember(); set(-Number(input.value)); } else input.value = String(-lead[f.id]!); } });
    const set = (n: number) => {
      lead[f.id] = Math.max(0, Math.min(9, n));
      input.value = String(-lead[f.id]!);
      text.textContent = lead[f.id] ? `${lead[f.id]} s vorher` : 'sofort';
      input.setAttribute('aria-valuetext', text.textContent);
      press.style.left = pos(-lead[f.id]!);
      bar.style.left = pos(-lead[f.id]!);
      bar.style.width = `${(lag / 17) * 100}%`;
      hit.hidden = true;
      row.classList.remove('gut');
      result.textContent = '';
    };
    const land = () => {
      const d = lag - lead[f.id]!;
      hit.style.left = pos(d);
      hit.hidden = false;
      result.textContent = d === 0 ? 'Punkt acht' : `${Math.abs(d)} s zu ${d > 0 ? 'spät' : 'früh'}`;
      row.classList.toggle('gut', d === 0);
    };
    const row = h('div', { class: `k5-spur${easy ? ' balken' : ''}`, 'data-spur': f.id },
      h('b', {}, f.label), text, result,
      h('div', { class: 'k5-achse' }, h('i', { class: 'k5-acht' }), bar, press, hit),
      h('div', { class: 'k5-knoepfe' },
        input,
        h('button', { type: 'button', class: 'rund', 'data-frueher': f.id, 'aria-label': `${f.label}: eine Sekunde früher`, onclick: () => { if (!busy) { remember(); set(lead[f.id]! + 1); } } }, '←'),
        h('button', { type: 'button', class: 'rund', 'data-spaeter': f.id, 'aria-label': `${f.label}: eine Sekunde später`, onclick: () => { if (!busy) { remember(); set(lead[f.id]! - 1); } } }, '→')));
    set(0);
    return { id: f.id, row, hit, land, lag, set };
  });
  const notes = !easy && h('p', { class: 'k5-notiz' }, 'Vorlauf laut Typenschild: Licht 4 s, Sender 2 s, Glocke 7 s.');
  const root: HTMLElement = h('div', { class: 'k5-zeit' }, h('div', { class: 'k5-kopf' }, h('span', {}, 'früher'), h('span', { class: 'k5-acht-text' }, 'Punkt acht'), h('span', {}, 'später')),
    ...rows.map((r) => r.row), notes,
    h('button', { type: 'button', class: 'haupt', onclick: () => void probe() }, 'Probelauf'));
  const probe = async () => {
    if (busy) return;
    busy = true;
    for (const r of rows) {
      r.hit.hidden = true;
      r.row.append(line.cloneNode() as HTMLElement);
      r.row.classList.remove('gut');
    }
    const done = new Set<string>();
    const ok = await run(2600, root, (t) => {
      const now = -9 + t * 17;
      root.style.setProperty('--jetzt', pos(now));
      for (const r of rows) if (!done.has(r.id) && now >= r.lag - lead[r.id]!) {
        done.add(r.id);
        r.land();
      }
    });
    if (!ok) return;
    for (const r of rows) r.row.querySelector('.k5-jetzt')?.remove();
    await wait(calm() ? 0 : 250);
    busy = false;
    c.submit(Object.fromEntries(rows.map((r) => [r.id, r.lag === lead[r.id] ? 'punkt' : r.lag > lead[r.id]! ? 'spaet' : 'frueh'])));
  };
  return root;
};

// ------------------------------------------------------------------ F1–F3: Rotstift
const BILD: Record<string, string> = { kassette: 'kassette', stempel: 'k5-stempel', rosa: 'k5-durchschlaege', nachweis: 'nachweis' };
const aussage: Builder = (c) => {
  const pick: Answer = c.state.mode === 'entspannt' ? { satz: c.panel.solution.satz! } : {};
  const remember = reversible(c, () => ({ ...pick }), (old) => { for (const k of Object.keys(pick)) delete pick[k]; Object.assign(pick, old); mark(); });
  const go = h('button', { type: 'button', class: 'haupt', disabled: true, onclick: () => c.submit({ ...pick }) }, 'Einspruch');
  const mark = () => {
    for (const b of root.querySelectorAll<HTMLElement>('[data-satz]')) b.setAttribute('aria-pressed', String(b.dataset.satz === pick.satz));
    for (const b of root.querySelectorAll<HTMLElement>('[data-beweis]')) b.setAttribute('aria-pressed', String(b.dataset.beweis === pick.beleg));
    go.toggleAttribute('disabled', !pick.satz || !pick.beleg);
  };
  const root = h('div', { class: 'k5-aussage' },
    h('div', { class: 'papier k5-protokoll' }, h('p', { class: 'fein' }, 'Protokoll der Sondersitzung. Dr. Quast erklärt:'),
      ...c.panel.fields[0]!.options.map((o) => h('button', { type: 'button', 'data-satz': o.id, onclick: () => { remember(); pick.satz = o.id; mark(); } }, h('span', {}, o.label)))),
    h('div', { class: 'k5-beweise', role: 'group', 'aria-label': 'Belege' }, ...c.panel.fields[1]!.options.map((o) =>
      h('button', { type: 'button', 'data-beweis': o.id, onclick: () => { remember(); pick.beleg = o.id; mark(); } },
        h('img', { src: `${import.meta.env.BASE_URL}art/items/${BILD[o.id]}.png`, alt: '', draggable: 'false' }), h('span', {}, o.label)))),
    go);
  mark();
  return root;
};

export const views: Record<string, Builder> = { durchschlag, schieber, blaetter, tagesrad, zeit, aussage1: aussage, aussage2: aussage, aussage3: aussage };
