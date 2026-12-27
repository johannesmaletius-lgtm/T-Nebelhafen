// Rätselansichten von Kapitel 4. Sie sammeln nur eine Antwort; ob sie stimmt, entscheidet der Kern.
import { h } from '../../ui/dom';
import { label, reversible, type Builder } from '../../ui/panels';
import { LISTE, ZETTEL, SCALE_TARES, SCALE_WEIGHTS, scaleGross, scaleObservation, scalePredictionsAgree, type Sample } from './docs';

const easy = (c: Parameters<Builder>[0]) => c.panel.presetIn === c.state.mode;
const click = (el: Element, run: () => void) => {
  el.addEventListener('click', run);
  el.addEventListener('keydown', (e) => {
    const k = (e as KeyboardEvent).key;
    if (k !== 'Enter' && k !== ' ') return;
    e.preventDefault();
    run();
  });
};

// ------------------------------------------------------------------ Waage: Steine auflegen, bis der Balken steht
const waage: Builder = (c) => {
  const on = new Set<number>(easy(c) ? [20, 10, 5, 4] : []);
  let weighed = false;
  let crate = '';
  let p8 = '';
  let p35 = '';
  let sample: 'k8' | 'k35' = 'k8';
  let checks: Partial<Record<'k8' | 'k35', ReturnType<typeof scaleObservation>>> = {};
  let conclusion = '';
  const root = h('div', { class: 'k4-waage k4-investigation' });
  const sum = () => [...on].reduce((a, b) => a + b, 0);
  const remember = reversible(c, () => ({ stones: [...on], weighed, crate, p8, p35, sample, checks: { ...checks }, conclusion }), (old) => {
    on.clear(); old.stones.forEach((v) => on.add(v)); weighed = old.weighed; crate = old.crate; p8 = old.p8; p35 = old.p35; sample = old.sample; checks = old.checks; conclusion = old.conclusion; draw();
  });
  const obs = (o: ReturnType<typeof scaleObservation>) => o === 'level' ? 'Beam level' : o === 'crate' ? 'Crate and tray heavier' : 'Brass weights heavier';
  const svg = (id: Sample = 'k23', brass = sum(), stones = [...on]) => {
    const d = brass - scaleGross(id);
    const a = Math.max(-13, Math.min(13, d * 0.9));
    const pan = (x: number, inner: string) => {
      const y = 78 + Math.sin((a * Math.PI) / 180) * (x < 250 ? -170 : 170);
      return `<g class="schale" transform="translate(${x} ${y})"><path d="M0 0 L-52 92 M0 0 L52 92" class="kette"/><path d="M-64 92 H64 L50 106 H-50Z" class="teller"/>${inner}</g>`;
    };
    const ordered = [...stones].sort((p, q) => q - p);
    const piles = [ordered.slice(0, 4), ordered.slice(4)].map((row, i) => {
      const widths = row.map((k) => 16 + k * 0.45);
      let x = -(widths.reduce((p, q) => p + q, 0) + Math.max(0, row.length - 1) * 2) / 2;
      return row.map((k, j) => {
        const w = widths[j]!; const y = 91 - i * 31 - w;
        const r = `<g><rect x="${x}" y="${y}" width="${w}" height="${w}" rx="3" class="stein"/><text x="${x + w / 2}" y="${y + w / 2 + 4}">${k}</text></g>`;
        x += w + 2; return r;
      }).join('');
    }).join('');
    return `<svg viewBox="0 -6 500 256" role="img" aria-label="${obs(scaleObservation(id, brass))}">
      <path d="M244 60 h12 V226 h40 v12 H204 v-12 h40Z" class="fuss"/>
      <g transform="rotate(${a} 250 78)"><rect x="76" y="73" width="348" height="10" rx="4" class="balken"/><path d="M250 74 L245 40 h10Z" class="zunge"/></g>
      <path d="M238 34 h24" class="marke${d === 0 ? ' gut' : ''}"/>
      ${pan(80, `<rect x="-40" y="24" width="80" height="52" class="holz"/><path d="M-40 41 H40 M-40 59 H40" class="fuge"/><text x="0" y="56" class="nr">${id.slice(1)}</text><rect x="-48" y="76" width="96" height="16" rx="2" class="k4-tare"/><text x="0" y="88" class="k4-tare-label">TARE ${SCALE_TARES[id]} kg</text>`)}
      ${pan(420, piles)}</svg>`;
  };
  const pick = (field: 'k23' | 'k8' | 'k35' | 'schluss', value: string) => {
    remember();
    if (field === 'schluss') conclusion = value;
    else { if (field === 'k23') crate = value; else if (field === 'k8') p8 = value; else p35 = value; checks = {}; }
    draw();
  };
  const chosen = (field: 'k23' | 'k8' | 'k35' | 'schluss') => field === 'k23' ? crate : field === 'k8' ? p8 : field === 'k35' ? p35 : conclusion;
  const options = (field: 'k23' | 'k8' | 'k35' | 'schluss') => h('fieldset', { class: `k4-estimate ${field === 'schluss' ? 'k4-conclusion' : ''}` },
    h('legend', {}, c.panel.fields.find((f) => f.id === field)!.label),
    ...c.panel.fields.find((f) => f.id === field)!.options.map((o) => h('button', { type: 'button', 'data-knopf': `${field}-${o.id}`, 'data-estimate': field, 'data-value': o.id, 'aria-pressed': String(chosen(field) === o.id), onclick: () => pick(field, o.id) }, o.label)));
  const record = () => {
    if (scaleObservation('k23', sum()) !== 'level') return c.say(obs(scaleObservation('k23', sum())) + '. The beam must be level for a reading.');
    remember(); weighed = true; draw();
  };
  const predicted = (id: 'k8' | 'k35') => Number(id === 'k8' ? p8 : p35);
  const verify = () => {
    if (!weighed || !crate || !p8 || !p35) return;
    remember(); checks = {};
    if (!scalePredictionsAgree(Number(crate), Number(p8), Number(p35))) { draw(); return c.say('If the crates weigh alike, each loaded tray should equal your crate estimate plus its own empty tray.'); }
    const chosenCheck = scaleObservation(sample, predicted(sample));
    checks[sample] = chosenCheck;
    if (chosenCheck !== 'level') { draw(); return c.say(`${obs(chosenCheck)} for crate ${sample.slice(1)}. That prediction doesn’t balance.`); }
    const other = sample === 'k8' ? 'k35' : 'k8';
    // Matthes independently verifies the second predicted total. Both observed results are recorded.
    checks[other] = scaleObservation(other, predicted(other));
    draw();
    c.say(checks[other] === 'level' ? 'Both beams are level at the predicted totals. We can now write the crate-only weights in the record.' : `Matthes checks the other tray. ${obs(checks[other]!)}.`);
  };
  const checked = () => checks.k8 === 'level' && checks.k35 === 'level';
  const evidence = () => h('div', { class: 'papier k4-scale-ledger' }, h('h3', {}, 'Freight manifest · 41/78'),
    h('table', {}, h('caption', {}, 'Manifest excludes removable trays.'), h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Crate'), h('th', { scope: 'col' }, 'Declared'), h('th', { scope: 'col' }, 'Empty tray'))),
      h('tbody', {}, ...(['k23', 'k8', 'k35'] as const).map((id) => h('tr', {}, h('th', { scope: 'row' }, `No. ${id.slice(1)}`), h('td', {}, `${LISTE[id]} kg`), h('td', {}, `${SCALE_TARES[id]} kg`))))));
  const draw = () => {
    const fokus = root.contains(document.activeElement) ? document.activeElement?.getAttribute('data-knopf') : null;
    root.replaceChildren(...[
      h('div', { class: 'k4-scale-start' }, h('div', { class: 'k4-bild' , html: svg() }),
        h('p', { class: 'k4-scale-reading', 'aria-live': 'polite' }, `${sum()} kg of brass · ${obs(scaleObservation('k23', sum()))}`),
        h('div', { class: 'k4-steine', role: 'group', 'aria-label': 'Weights' }, ...SCALE_WEIGHTS.map((k) => h('button', { type: 'button', 'data-knopf': `s${k}`, 'data-stein': k, 'aria-pressed': String(on.has(k)), disabled: weighed, onclick: () => { remember(); on.has(k) ? on.delete(k) : on.add(k); draw(); } }, `${k} kg`))),
        weighed ? h('p', { class: 'k4-scale-recorded' }, `Recorded balance: ${sum()} kg, including the tray.`) : h('button', { type: 'button', class: 'haupt', 'data-knopf': 'notieren', 'data-k4-record': '', onclick: record }, 'Record the balance')),
      evidence(),
      weighed && h('section', { class: 'k4-scale-hypothesis' }, h('h3', {}, 'The equal-weight hypothesis'),
        h('p', {}, 'Subtract the empty tray from the measured total. If the other crates have that same weight, what should each loaded tray weigh?'),
        options('k23'), h('div', { class: 'k4-predictions' }, options('k8'), options('k35')),
        h('fieldset', { class: 'k4-estimate k4-sample' }, h('legend', {}, 'First check on the beam'), ...(['k8', 'k35'] as const).map((id) => h('button', { type: 'button', 'data-knopf': `sample-${id}`, 'data-k4-sample': id, 'aria-pressed': String(sample === id), onclick: () => { remember(); sample = id; checks = {}; draw(); } }, `Crate ${id.slice(1)}`))),
        h('button', { type: 'button', 'data-k4-verify': '', 'data-knopf': 'verify', disabled: !crate || !p8 || !p35, onclick: verify }, 'Test both predicted balances'),
        h('div', { class: 'k4-checks', 'aria-live': 'polite' }, ...(['k8', 'k35'] as const).map((id) => h('p', { 'data-k4-check': id, class: checks[id] === 'level' ? 'level' : '' }, `Crate ${id.slice(1)}: ${checks[id] ? obs(checks[id]!) + (sample === id ? ' · Bodo' : ' · Matthes') : 'not tested'}`)))),
      weighed && h('section', { class: 'k4-scale-final' }, options('schluss'), h('button', { type: 'button', class: 'haupt', 'data-knopf': 'submit', 'data-k4-submit': '', disabled: !checked() || !conclusion, onclick: () => c.submit({ k23: crate, k8: p8, k35: p35, nachweis: checked() ? 'verified' : 'untested', schluss: conclusion }) }, 'Sign the weighing record'))].filter((el): el is HTMLElement => !!el));
    if (fokus) root.querySelector<HTMLElement>(`[data-knopf="${fokus}"]:not(:disabled)`)?.focus({ preventScroll: true });
  };
  draw();
  return root;
};

// ------------------------------------------------------------------ Temperaturscheibe: 14 bis 28 Uhr auf 330 Grad
const START = 14 * 60;
const JETZT = 26 * 60 + 30;
const winkel = (min: number) => ((min - START) / (14 * 60)) * 330;
const kurve = (min: number): number => {
  let t = 0;
  const near = (at: number, len: number, hoch: number) => { if (min >= at && min < at + len) t = Math.max(t, hoch * Math.sin((Math.PI * (min - at)) / len)); };
  for (let k = 14 * 60; k < 26 * 60; k += 120) near(k, 12, 9);
  near(19 * 60 + 26, 16, 26);
  near(22 * 60 + 46, 44, 44);
  near(24 * 60 + 46, 14, 24);
  if (min >= 26 * 60) t = 6 + (min - 26 * 60) * 1.35;
  return t;
};
const uhr = (min: number) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`;
const stelle = (min: number) => {
  const nah = (at: number) => Math.abs(min - at) <= 10;
  if (nah(24 * 60 + 50)) return 't2450';
  if (nah(19 * 60 + 30)) return 't1930';
  if (min >= 22 * 60 + 40 && min <= 23 * 60 + 30) return 't2255';
  if (nah(26 * 60)) return 't2600';
  return min % 120 <= 10 ? 'takt' : 'nichts';
};
const scheibe: Builder = (c) => {
  let min = 18 * 60;
  const set: Record<string, number> = easy(c) ? { warm: 26 * 60 } : {};
  const pt = (m: number, r: number) => {
    const a = (winkel(m) * Math.PI) / 180;
    return `${(r * Math.sin(a)).toFixed(1)} ${(-r * Math.cos(a)).toFixed(1)}`;
  };
  let path = '';
  for (let m = START; m <= JETZT; m += 2) path += `${path ? 'L' : 'M'}${pt(m, 88 + kurve(m))}`;
  const stunden = Array.from({ length: 13 }, (_, i) => i + 14).map((s) => {
    const m = s * 60;
    return `<path d="M${pt(m, 64)}L${pt(m, 146)}" class="strahl"/><text transform="translate(${pt(m, 157)}) rotate(${winkel(m)})">${s}</text>`;
  }).join('');
  const bild = h('div', { class: 'k4-bild k4-rund' });
  bild.innerHTML = `<svg viewBox="-190 -196 380 380" tabindex="0" role="slider" aria-label="Turn the recorder disc" aria-valuemin="0" aria-valuemax="${(JETZT - START) / 10}">
    <g class="dreh"><circle r="174" class="blatt4"/><circle r="64" class="ring"/><circle r="88" class="ring"/><circle r="112" class="ring"/><circle r="136" class="ring"/>${stunden}<path d="${path}" class="linie"/><g class="fahnen"></g><circle r="10" class="nabe"/></g>
    <path d="M0 -190 V-60" class="nadel"/><path d="M-7 -194 h14 l-7 12Z" class="spitze"/></svg>`;
  const svg = bild.querySelector('svg')!;
  const dreh = bild.querySelector<SVGGElement>('.dreh')!;
  const fahnen = bild.querySelector<SVGGElement>('.fahnen')!;
  const zeit = h('output', { class: 'k4-zeit', 'aria-live': 'polite' });
  const marken = h('div', { class: 'k4-marken' });
  const draw = () => {
    dreh.setAttribute('transform', `rotate(${-winkel(min)})`);
    svg.setAttribute('aria-valuenow', String((min - START) / 10));
    svg.setAttribute('aria-valuetext', uhr(min));
    zeit.textContent = uhr(min);
    fahnen.innerHTML = Object.values(set).map((m) => `<path d="M${pt(m, 70)}L${pt(m, 146)}" class="fahne"/>`).join('');
    marken.replaceChildren(...c.panel.fields.map((f) => h('button', { type: 'button', 'data-marke': f.id, 'aria-pressed': String(f.id in set), onclick: () => { remember(); set[f.id] = min; draw(); marken.querySelector<HTMLElement>(`[data-marke="${f.id}"]`)?.focus({ preventScroll: true }); } },
      f.label, h('small', {}, f.id in set ? uhr(set[f.id]!) : 'Mark the needle here'))));
  };
  const remember = reversible(c, () => ({ min, set: { ...set } }), (old) => { min = old.min; for (const k of Object.keys(set)) delete set[k]; Object.assign(set, old.set); draw(); });
  const move = (d: number) => { remember(); min = Math.max(START, Math.min(JETZT, min + d)); draw(); };
  svg.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: -10, ArrowRight: 10, ArrowUp: 60, ArrowDown: -60 }[e.key];
    if (!d) return;
    e.preventDefault();
    move(d);
  });
  let grab: { a: number; min: number } | null = null;
  const angle = (e: PointerEvent) => {
    const r = svg.getBoundingClientRect();
    return (Math.atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height * (196 / 380))) * 180) / Math.PI;
  };
  svg.addEventListener('pointerdown', (e) => { remember(); grab = { a: angle(e), min }; svg.setPointerCapture(e.pointerId); });
  svg.addEventListener('pointermove', (e) => {
    if (!grab) return;
    const d = ((angle(e) - grab.a + 540) % 360) - 180;
    grab = { a: angle(e), min: Math.max(START, Math.min(JETZT, grab.min - (d / 330) * 14 * 60)) };
    min = Math.round(grab.min / 10) * 10;
    draw();
  });
  const los = () => { grab = null; };
  svg.addEventListener('pointerup', los);
  svg.addEventListener('pointercancel', los);
  const knopf = (t: string, name: string, d: number) => h('button', { type: 'button', class: 'rund', 'aria-label': name, 'data-dreh': d, onclick: () => move(d) }, t);
  const root = h('div', { class: 'k4-scheibe' }, bild,
    h('div', { class: 'k4-seite' },
      h('div', { class: 'k4-lauf' }, knopf('«', 'One hour back', -60), knopf('‹', 'Ten minutes back', -10), zeit, knopf('›', 'Ten minutes forward', 10), knopf('»', 'One hour forward', 60)),
      marken,
      h('p', { class: 'fein' }, 'The unit defrosts briefly every two hours. Signed in: 19:30 and 22:55.'),
      h('button', { type: 'button', class: 'haupt', onclick: () => {
        if (!('tuer' in set) || !('warm' in set)) return c.say('Both places have to be marked.');
        c.submit({ tuer: stelle(set.tuer!), warm: stelle(set.warm!) === 't2600' ? 't2600' : ['t2450', 't2255'].includes(stelle(set.warm!)) ? stelle(set.warm!) : 'nichts' });
      } }, 'Compare')));
  draw();
  return root;
};

// ------------------------------------------------------------------ Frachtzettel gegen das Licht
const zettel: Builder = (c) => {
  const blaetter = ZETTEL.filter((z) => !easy(c) || z.lieferung === '41/78');
  const auf = new Set<string>();
  const felder = Array.from({ length: 41 }, (_, i) => i + 1);
  const root = h('div', { class: 'k4-zettel' });
  const remember = reversible(c, () => [...auf], (old) => { auf.clear(); old.forEach((v) => auf.add(v)); draw(); });
  const draw = () => {
    const fokus = root.contains(document.activeElement) ? document.activeElement?.getAttribute('data-knopf') : null;
    const dicht = new Map<number, number>();
    for (const z of blaetter) if (auf.has(z.id)) for (const n of z.ersetzt) dicht.set(n, (dicht.get(n) ?? 0) + 1);
    const fremd = blaetter.some((z) => auf.has(z.id) && z.lieferung !== '41/78');
    const fehlt = blaetter.some((z) => !auf.has(z.id) && z.lieferung === '41/78');
    root.replaceChildren(
      h('div', { class: 'k4-stapel', role: 'group', 'aria-label': 'Slips from the folder' }, ...blaetter.map((z) =>
        h('button', { type: 'button', class: 'papier', 'data-knopf': z.id, 'data-zettel': z.id, 'aria-pressed': String(auf.has(z.id)), 'aria-label': `Freight slip ${z.jahre}, consignment ${z.lieferung}, replaced ${z.ersetzt.join(', ')}`, onclick: () => { remember(); auf.has(z.id) ? auf.delete(z.id) : auf.add(z.id); draw(); } },
          h('b', {}, z.jahre), h('span', {}, z.lieferung), h('i', { 'aria-hidden': 'true' }, `${z.ersetzt.length} replaced`)))),
      h('div', { class: 'k4-licht', style: `--blatt:${auf.size}` }, ...felder.map((n) => {
        const d = dicht.get(n) ?? 0;
        return h('button', { type: 'button', class: d ? 'dicht' : 'hell', 'data-knopf': `n${n}`, 'data-nummer': n, 'aria-label': `Crate ${n}, ${d ? 'blacked out' : 'light'}`, onclick: () => {
          if (!auf.size) return c.say('There’s no slip in front of the lamp yet.');
          c.submit({ stapel: fremd ? 'fremd' : fehlt ? 'fehlt' : 'alle', kiste: n === 17 ? 'n17' : 'andere' });
        } }, String(n));
      })));
    if (fokus) root.querySelector<HTMLElement>(`[data-knopf="${fokus}"]`)?.focus({ preventScroll: true });
  };
  draw();
  return root;
};

// ------------------------------------------------------------------ Kran: Drehen 0–5, Ausleger 1–3 (Ausladung), Seil 0–5. Höhe = 6 − Ausladung − Seil.
const ORTE = ['kai', 'dach', 'dach', 'mast', 'wasser', 'wasser'];
const LUKE = { dreh: 1, weit: 1 };
const kran: Builder = (c) => {
  const s = easy(c) ? { dreh: 4, weit: 1, seil: 0 } : { dreh: 4, weit: 3, seil: 1 };
  let fertig = false;
  const hoch = () => 6 - s.weit - s.seil;
  const seite = h('div', { class: 'k4-bild' });
  const oben = h('div', { class: 'k4-bild' });
  const stand = h('p', { class: 'k4-stand', 'aria-live': 'polite' });
  const unter = (d = s.dreh, w = s.weit) => (d === LUKE.dreh && w === LUKE.weit ? 'luke' : ORTE[d]!);
  const NAMEN: Record<string, string> = { luke: 'roof hatch', dach: 'hall roof', mast: 'lamp post', wasser: 'harbour basin', kai: 'quay' };
  const draw = () => {
    const x = 96 + s.weit * 62;
    const y = (n: number) => 206 - n * 30;
    const spitze = y(6 - s.weit) - 24;
    const u = unter();
    const boden = u === 'wasser'
      ? '<path d="M150 206 q12 -8 24 0 t24 0 24 0 24 0 24 0 24 0 V240 H150Z" class="nass"/>'
      : u === 'luke' ? '<path d="M118 206 h22 v12 h36 v-12 h132 v34 H118Z" class="dach"/><path d="M140 206 l-10 -16 M176 206 l10 -16" class="klappe"/>'
        : u === 'mast' ? '<path d="M118 224 h190 v16 H118Z" class="dach"/><path d="M' + (x - 3) + ' 224 V116 h6 V224Z" class="mast"/><circle cx="' + x + '" cy="110" r="9" class="licht4"/>'
          : `<path d="M118 206 h190 v34 H118Z" class="${u === 'kai' ? 'kai' : 'dach'}"/>`;
    seite.innerHTML = `<svg viewBox="0 0 320 244" role="img" aria-label="Side view: crate at height ${hoch()}, below it: ${NAMEN[u]}">
      <text x="10" y="18" class="kopf4">From the side</text>${boden}
      <path d="M52 240 V120 h36 V240Z M44 104 h54 v26 H44Z" class="turm"/><path d="M86 112 L${x} ${spitze} L86 128Z" class="arm"/>
      <path d="M${x} ${spitze} V${y(hoch()) - 26}" class="seil4"/><g transform="translate(${x} ${y(hoch())})"><rect x="-17" y="-26" width="34" height="26" class="holz"/><text y="-8" class="nr">17</text></g></svg>`;
    const p = (d: number, w: number) => {
      const a = ((-75 + d * 30) * Math.PI) / 180;
      return [160 + Math.sin(a) * (w * 46 + 18), 214 - Math.cos(a) * (w * 46 + 18)] as const;
    };
    const punkte = [0, 1, 2, 3, 4, 5].flatMap((d) => [1, 2, 3].map((w) => {
      const [px, py] = p(d, w);
      const o = unter(d, w);
      return o === 'luke' ? `<rect x="${px - 13}" y="${py - 13}" width="26" height="26" class="ziel4"/>` : `<circle cx="${px}" cy="${py}" r="${o === 'mast' ? 8 : 4}" class="o-${o}"/>`;
    })).join('');
    const [kx, ky] = p(s.dreh, s.weit);
    oben.innerHTML = `<svg viewBox="0 0 320 244" role="img" aria-label="Top view: crate above ${NAMEN[u]}"><text x="10" y="18" class="kopf4">From above</text>${punkte}
      <path d="M160 214 L${kx} ${ky}" class="arm"/><circle cx="160" cy="214" r="14" class="turm"/><rect x="${kx - 9}" y="${ky - 9}" width="18" height="18" class="holz"/></svg>`;
    stand.textContent = `Below the crate: ${NAMEN[u]}. Height ${hoch()}.`;
  };
  const remember = reversible(c, () => ({ ...s }), (old) => { Object.assign(s, old); draw(); });
  const versuch = (n: { dreh?: number; weit?: number; seil?: number }) => {
    if (fertig) return;
    const t = { ...s, ...n };
    if (t.dreh < 0 || t.dreh > 5 || t.weit < 1 || t.weit > 3 || t.seil < 0 || t.seil > 5) return c.say('Clack. The lever won’t go any further.');
    const hh = 6 - t.weit - t.seil;
    if (hh < 0) return c.say('The rope’s already slack. I’ll have to move the jib first.');
    if (unter(t.dreh, t.weit) === 'mast' && hh < 4) return c.say('Clonk. The lamp post’s in the way. The crate has to go higher, and the rope alone won’t do it.');
    if (hh === 0) {
      const platz = unter(t.dreh, t.weit);
      if (platz !== 'luke') return void c.submit({ platz });
      remember();
      Object.assign(s, t);
      draw();
      fertig = c.submit({ platz });
      return;
    }
    remember();
    Object.assign(s, t);
    draw();
    if (unter() === 'luke' && n.seil === undefined) c.say('Right above the hatch. Now it only has to go down.');
  };
  const hebel = (id: string, name: string, a: [string, () => void], b: [string, () => void]) =>
    h('div', { class: 'k4-hebel', 'data-hebel': id }, h('button', { type: 'button', class: 'rund', 'aria-label': `${name} ${a[0]}`, onclick: a[1] }, '▲'), h('span', { class: 'griff', 'aria-hidden': 'true' }), h('button', { type: 'button', class: 'rund', 'aria-label': `${name} ${b[0]}`, onclick: b[1] }, '▼'), h('b', {}, easy(c) ? name : ''));
  const root = h('div', { class: 'k4-kran' }, h('div', { class: 'k4-blick' }, seite, oben), stand,
    h('div', { class: 'k4-pult' },
      hebel('ausleger', 'Jib', ['in', () => versuch({ weit: s.weit - 1 })], ['out', () => versuch({ weit: s.weit + 1 })]),
      hebel('drehen', 'Turn', ['left', () => versuch({ dreh: s.dreh - 1 })], ['right', () => versuch({ dreh: s.dreh + 1 })]),
      hebel('seil', 'Rope', ['up', () => versuch({ seil: s.seil - 1 })], ['down', () => versuch({ seil: s.seil + 1 })])));
  draw();
  return root;
};

// ------------------------------------------------------------------ Kiste: Lagen in der Reihenfolge, in der sie übereinanderliegen
const LAGEN = ['plombe', 'strick', 'quer', 'latte', 'laengs'] as const;
const LAGE: Record<string, { name: string; svg: string; drueber: string; weg: string }> = {
  laengs: { name: 'Long band', drueber: 'The wooden batten’s still on top of the long band.', weg: 'That was the last band. Now the lid.', svg: '<path d="M60 196 H540 V226 H60Z" class="eisen"/><circle cx="84" cy="211" r="5" class="niet"/><circle cx="516" cy="211" r="5" class="niet"/>' },
  latte: { name: 'Wooden batten', drueber: 'The batten’s wedged under the cross band.', weg: 'The batten comes away. Something crunches under the lid.', svg: '<path d="M338 40 H392 V320 H338Z" class="latte4"/><path d="M350 40 V320 M378 40 V320" class="fuge"/>' },
  quer: { name: 'Cross band', drueber: 'The rope’s on top of the cross band.', weg: 'The cross band’s rusted through. It springs open.', svg: '<path d="M60 112 H540 V142 H60Z" class="eisen hell4"/><circle cx="84" cy="127" r="5" class="niet"/><circle cx="516" cy="127" r="5" class="niet"/>' },
  strick: { name: 'Rope', drueber: 'The rope’s been sealed. The seal comes first.', weg: 'The rope comes off.', svg: '<path d="M208 34 C196 120 218 210 204 326 M60 270 C160 256 330 150 540 78" class="strick4"/><circle cx="206" cy="236" r="17" class="knoten"/>' },
  plombe: { name: 'Seal', drueber: '', weg: 'Department IV, 1978. I put this seal on, so I may take it off.', svg: '<path d="M206 240 L188 278" class="draht"/><circle cx="182" cy="292" r="22" class="blei"/><text x="182" y="298" class="nr">IV</text>' },
};
const kiste: Builder = (c) => {
  const da = new Set<string>(LAGEN);
  let offen = false;
  const root = h('div', { class: 'k4-kiste' });
  root.innerHTML = `<svg viewBox="0 0 600 360" role="group" aria-label="Crate 17 from above">
    <defs><linearGradient id="k4eis" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9f7fb"/><stop offset=".45" stop-color="#8fc4d6"/><stop offset="1" stop-color="#3f7f9a"/></linearGradient></defs>
    <rect x="52" y="32" width="496" height="296" rx="4" class="rand4"/>
    <g class="eis4"><rect x="76" y="54" width="448" height="252" fill="url(#k4eis)"/><path d="M76 120 L190 54 M130 306 L330 54 M300 306 L524 96 M420 306 L524 210" class="riss"/><g transform="rotate(-7 300 180)"><rect x="222" y="122" width="156" height="112" class="drin"/><path d="M240 146 h92 M240 164 h118 M240 182 h70 M240 210 h108" class="schrift4"/></g><path d="M96 74 h70 M96 86 h34" class="glanz"/></g>
    <g class="deckel4" data-teil="deckel" role="button" tabindex="0" aria-label="Lid"><rect x="60" y="40" width="480" height="280" class="holz"/><path d="M60 96 H540 M60 152 H540 M60 208 H540 M60 264 H540" class="fuge"/><text x="462" y="300" class="nr gross4">17</text></g>
    ${[...LAGEN].reverse().map((id) => `<g data-teil="${id}" class="lage" role="button" tabindex="0" aria-label="${LAGE[id]!.name}">${LAGE[id]!.svg}</g>`).join('')}</svg>`;
  const teil = (id: string) => root.querySelector<SVGGElement>(`[data-teil="${id}"]`)!;
  const schau = h('button', { type: 'button', class: 'haupt', hidden: true, onclick: () => c.submit({ deckel: offen ? 'offen' : 'zu' }) }, 'Closer');
  const showLayers = () => {
    for (const id of LAGEN) {
      const shown = da.has(id);
      teil(id).classList.toggle('weg', !shown);
      teil(id).setAttribute('tabindex', shown ? '0' : '-1');
      teil(id).setAttribute('aria-hidden', String(!shown));
    }
    teil('deckel').classList.toggle('weg', offen);
    teil('deckel').setAttribute('tabindex', offen ? '-1' : '0');
    root.classList.toggle('offen', offen);
    schau.hidden = !offen;
  };
  const remember = reversible(c, () => ({ da: [...da], offen }), (old) => { da.clear(); old.da.forEach((v) => da.add(v)); offen = old.offen; showLayers(); });
  for (const id of LAGEN) click(teil(id), () => {
    if (!da.has(id)) return;
    if (LAGEN.find((x) => da.has(x)) !== id) return c.say(LAGE[id]!.drueber);
    remember();
    da.delete(id);
    teil(id).classList.add('weg');
    teil(id).setAttribute('tabindex', '-1');
    teil(id).setAttribute('aria-hidden', 'true');
    c.say(LAGE[id]!.weg);
  });
  click(teil('deckel'), () => {
    if (offen) return;
    if (da.size) return void c.submit({ deckel: 'zu' });
    remember();
    offen = true;
    teil('deckel').classList.add('weg');
    teil('deckel').setAttribute('tabindex', '-1');
    root.classList.add('offen');
    schau.hidden = false;
    c.say('That isn’t a lamp.');
    schau.focus({ preventScroll: true });
  });
  root.append(schau);
  return root;
};

// ------------------------------------------------------------------ Vermerk: Namen in Passivsätze stempeln
const SATZ: Record<string, { vor: string; nach: string; aktiv: (n: string) => string; beleg: string; genau: string }> = {
  eis78: { vor: 'In 1978, consignment 41/78 was entered as “in delivery” by', nach: '.', aktiv: (n) => `${n} entered consignment 41/78 as “in delivery” in 1978.`, beleg: 'Evidence: freight slip from crate 17', genau: '“Entered by: H. Quast, trainee”' },
  bestellt: { vor: 'Every November, 41 blocks of ice were ordered by', nach: '.', aktiv: (n) => `${n} ordered 41 blocks of ice every November.`, beleg: 'Evidence: Mrs Matthes’ order book', genau: 'signed with a loop on the Q' },
  kran: { vor: 'Tonight at 24:50, crate 17 was moved by', nach: '.', aktiv: (n) => `${n} moved crate 17 tonight at 24:50.`, beleg: 'Evidence: crane strip, card 1', genau: 'card cabinet: “1 Head of Office”' },
};
const vermerk: Builder = (c) => {
  const set: Record<string, string> = {};
  let hand: string | null = null;
  const root = h('div', { class: 'k4-vermerk' });
  const remember = reversible(c, () => ({ set: { ...set }, hand }), (old) => { for (const k of Object.keys(set)) delete set[k]; Object.assign(set, old.set); hand = old.hand; draw(); });
  const draw = () => {
    const fokus = root.contains(document.activeElement) ? document.activeElement?.getAttribute('data-knopf') : null;
    root.replaceChildren(
      h('div', { class: 'papier k4-blatt' }, h('p', { class: 'kopf' }, 'Harbour Office · Handling Note'),
        ...c.panel.fields.map((f) => {
          const s = SATZ[f.id]!;
          const n = set[f.id];
          return h('button', { type: 'button', class: `satz4${n ? ' voll' : ''}`, 'data-knopf': f.id, 'data-satz': f.id, onclick: () => {
            if (!hand) return c.say('Choose a name stamp down here first.');
            remember();
            set[f.id] = hand;
            draw();
          } }, h('span', {}, `${s.vor} `, n ? h('b', { class: 'rot' }, label(c.panel, f.id, n)) : h('i', {}, 'nobody'), s.nach), h('small', {}, easy(c) ? `${s.beleg}, ${s.genau}` : s.beleg));
        })),
      h('div', { class: 'k4-namen', role: 'group', 'aria-label': 'Name stamps' }, ...c.panel.fields[0]!.options.map((o) =>
        h('button', { type: 'button', 'data-knopf': `st-${o.id}`, 'data-stempel': o.id, 'aria-pressed': String(hand === o.id), onclick: () => { hand = hand === o.id ? null : o.id; draw(); } }, o.label))),
      h('button', { type: 'button', class: 'haupt', 'data-knopf': 'fertig', disabled: c.panel.fields.some((f) => !set[f.id]), onclick: () => {
        if (!c.submit({ ...set })) return;
        for (const el of root.querySelectorAll<HTMLElement>('[data-satz]')) el.firstElementChild!.textContent = SATZ[el.dataset.satz!]!.aktiv('Harm Quast');
      } }, 'Present it'));
    if (fokus) root.querySelector<HTMLElement>(`[data-knopf="${fokus}"]`)?.focus({ preventScroll: true });
  };
  draw();
  return root;
};

export const views: Record<string, Builder> = { 'k4-waage': waage, 'k4-scheibe': scheibe, 'k4-zettel': zettel, 'k4-kran': kran, 'k4-kiste': kiste, 'k4-vermerk': vermerk };
