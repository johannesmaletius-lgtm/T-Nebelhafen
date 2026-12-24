// Rätselansichten von Kapitel 4. Sie sammeln nur eine Antwort; ob sie stimmt, entscheidet der Kern.
import { h } from '../../ui/dom';
import { label, reversible, type Builder } from '../../ui/panels';
import { LISTE, ZETTEL } from './docs';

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
  const kisten = c.panel.fields.map((f) => f.id);
  const real = (k: string) => Number(c.panel.solution[k]);
  const steine = [20, 10, 5, 2, 1];
  const on = new Set<number>(easy(c) ? [20, 10] : []);
  const notiert: Record<string, string> = {};
  let jetzt = kisten[0]!;
  const root = h('div', { class: 'k4-waage' });
  const remember = reversible(c, () => ({ stones: [...on], noted: { ...notiert }, current: jetzt }), (old) => { on.clear(); old.stones.forEach((v) => on.add(v)); for (const k of Object.keys(notiert)) delete notiert[k]; Object.assign(notiert, old.noted); jetzt = old.current; draw(); });
  const sum = () => [...on].reduce((a, b) => a + b, 0);
  const svg = () => {
    const d = sum() - real(jetzt);
    const a = Math.max(-13, Math.min(13, d * 0.9));
    const pan = (x: number, inner: string) => {
      const y = 78 + Math.sin((a * Math.PI) / 180) * (x < 250 ? -170 : 170);
      return `<g class="schale" transform="translate(${x} ${y})"><path d="M0 0 L-52 92 M0 0 L52 92" class="kette"/><path d="M-64 92 H64 L50 106 H-50Z" class="teller"/>${inner}</g>`;
    };
    let x = -56;
    const stones = [...on].sort((p, q) => q - p).map((k) => {
      const w = 16 + k * 0.9;
      const r = `<g><rect x="${x}" y="${92 - w}" width="${w}" height="${w}" rx="3" class="stein"/><text x="${x + w / 2}" y="${92 - w / 2 + 4}">${k}</text></g>`;
      x += w + 3;
      return r;
    }).join('');
    return `<svg viewBox="0 0 500 250" role="img" aria-label="${d === 0 ? 'Der Balken steht gerade' : d < 0 ? 'Die Kiste ist schwerer' : 'Die Steine sind schwerer'}">
      <path d="M244 60 h12 V226 h40 v12 H204 v-12 h40Z" class="fuss"/>
      <g transform="rotate(${a} 250 78)"><rect x="76" y="73" width="348" height="10" rx="4" class="balken"/><path d="M250 74 L245 40 h10Z" class="zunge"/></g>
      <path d="M238 34 h24" class="marke${d === 0 ? ' gut' : ''}"/>
      ${pan(80, `<rect x="-40" y="36" width="80" height="56" class="holz"/><path d="M-40 54 H40 M-40 74 H40" class="fuge"/><text x="0" y="69" class="nr">${c.panel.fields.find((f) => f.id === jetzt)!.label.replace('Nr. ', '')}</text>`)}
      ${pan(420, stones)}</svg>`;
  };
  const draw = () => {
    const fokus = root.contains(document.activeElement) ? document.activeElement?.getAttribute('data-knopf') : null;
    root.replaceChildren(
      h('div', { class: 'k4-bild', html: svg() }),
      h('div', { class: 'k4-steine', role: 'group', 'aria-label': 'Gewichtssteine' }, ...steine.map((k) =>
        h('button', { type: 'button', 'data-knopf': `s${k}`, 'data-stein': k, 'aria-pressed': String(on.has(k)), onclick: () => { remember(); on.has(k) ? on.delete(k) : on.add(k); draw(); } }, `${k} kg`))),
      h('div', { class: 'papier k4-protokoll' }, h('table', {},
        h('tr', {}, h('th', { scope: 'col' }, 'Kiste'), h('th', { scope: 'col' }, 'laut Papier'), h('th', { scope: 'col' }, 'gewogen')),
        ...kisten.map((k) => h('tr', { class: k === jetzt ? 'jetzt' : '' }, h('td', {}, c.panel.fields.find((f) => f.id === k)!.label), h('td', {}, `${LISTE[k]} kg`), h('td', {}, notiert[k] ? `${notiert[k]} kg` : '…'))))),
      h('button', { type: 'button', class: 'haupt', 'data-knopf': 'notieren', onclick: notieren }, 'Notieren'));
    if (fokus) root.querySelector<HTMLElement>(`[data-knopf="${fokus}"]`)?.focus({ preventScroll: true });
  };
  const notieren = () => {
    if (notiert[jetzt] && kisten.every((k) => notiert[k])) return;
    const d = sum() - real(jetzt);
    if (d) return c.say(d < 0 ? 'Die Kiste zieht noch nach unten. Es fehlen Steine.' : 'Zu viele Steine. Der Balken kippt zur anderen Seite.');
    remember();
    notiert[jetzt] = String(sum());
    const next = kisten.find((k) => !notiert[k]);
    if (!next) {
      draw();
      c.submit({ ...notiert });
      return;
    }
    jetzt = next;
    draw();
    c.say(Object.keys(notiert).length === 1 ? 'Nächste Kiste. Der Balken … bewegt sich nicht.' : 'Und noch eine. Der Balken bleibt stehen, als wäre nichts gewesen.');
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
  bild.innerHTML = `<svg viewBox="-190 -196 380 380" tabindex="0" role="slider" aria-label="Schreiberscheibe drehen" aria-valuemin="0" aria-valuemax="${(JETZT - START) / 10}">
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
    svg.setAttribute('aria-valuetext', `${uhr(min)} Uhr`);
    zeit.textContent = `${uhr(min)} Uhr`;
    fahnen.innerHTML = Object.values(set).map((m) => `<path d="M${pt(m, 70)}L${pt(m, 146)}" class="fahne"/>`).join('');
    marken.replaceChildren(...c.panel.fields.map((f) => h('button', { type: 'button', 'data-marke': f.id, 'aria-pressed': String(f.id in set), onclick: () => { remember(); set[f.id] = min; draw(); marken.querySelector<HTMLElement>(`[data-marke="${f.id}"]`)?.focus({ preventScroll: true }); } },
      f.label, h('small', {}, f.id in set ? `${uhr(set[f.id]!)} Uhr` : 'Nadel hier setzen'))));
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
      h('div', { class: 'k4-lauf' }, knopf('«', 'Eine Stunde zurück', -60), knopf('‹', 'Zehn Minuten zurück', -10), zeit, knopf('›', 'Zehn Minuten vor', 10), knopf('»', 'Eine Stunde vor', 60)),
      marken,
      h('p', { class: 'fein' }, 'Die Anlage taut alle zwei Stunden kurz ab. Eingetragen sind 19:30 Uhr und 22:55 Uhr.'),
      h('button', { type: 'button', class: 'haupt', onclick: () => {
        if (!('tuer' in set) || !('warm' in set)) return c.say('Beide Stellen müssen markiert sein.');
        c.submit({ tuer: stelle(set.tuer!), warm: stelle(set.warm!) === 't2600' ? 't2600' : ['t2450', 't2255'].includes(stelle(set.warm!)) ? stelle(set.warm!) : 'nichts' });
      } }, 'Vergleichen')));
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
      h('div', { class: 'k4-stapel', role: 'group', 'aria-label': 'Zettel aus der Mappe' }, ...blaetter.map((z) =>
        h('button', { type: 'button', class: 'papier', 'data-knopf': z.id, 'data-zettel': z.id, 'aria-pressed': String(auf.has(z.id)), 'aria-label': `Frachtzettel ${z.jahre}, Lieferung ${z.lieferung}, ersetzt ${z.ersetzt.join(', ')}`, onclick: () => { remember(); auf.has(z.id) ? auf.delete(z.id) : auf.add(z.id); draw(); } },
          h('b', {}, z.jahre), h('span', {}, z.lieferung), h('i', { 'aria-hidden': 'true' }, `${z.ersetzt.length} ersetzt`)))),
      h('div', { class: 'k4-licht', style: `--blatt:${auf.size}` }, ...felder.map((n) => {
        const d = dicht.get(n) ?? 0;
        return h('button', { type: 'button', class: d ? 'dicht' : 'hell', 'data-knopf': `n${n}`, 'data-nummer': n, 'aria-label': `Kiste ${n}, ${d ? 'geschwärzt' : 'hell'}`, onclick: () => {
          if (!auf.size) return c.say('Noch liegt kein Zettel vor der Lampe.');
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
  const NAMEN: Record<string, string> = { luke: 'Dachluke', dach: 'Hallendach', mast: 'Lichtmast', wasser: 'Hafenbecken', kai: 'Kai' };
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
    seite.innerHTML = `<svg viewBox="0 0 320 244" role="img" aria-label="Seitenansicht: Kiste auf Höhe ${hoch()}, darunter ${NAMEN[u]}">
      <text x="10" y="18" class="kopf4">Von der Seite</text>${boden}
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
    oben.innerHTML = `<svg viewBox="0 0 320 244" role="img" aria-label="Draufsicht: Kiste über ${NAMEN[u]}"><text x="10" y="18" class="kopf4">Von oben</text>${punkte}
      <path d="M160 214 L${kx} ${ky}" class="arm"/><circle cx="160" cy="214" r="14" class="turm"/><rect x="${kx - 9}" y="${ky - 9}" width="18" height="18" class="holz"/></svg>`;
    stand.textContent = `Unter der Kiste: ${NAMEN[u]}. Höhe ${hoch()}.`;
  };
  const remember = reversible(c, () => ({ ...s }), (old) => { Object.assign(s, old); draw(); });
  const versuch = (n: { dreh?: number; weit?: number; seil?: number }) => {
    if (fertig) return;
    const t = { ...s, ...n };
    if (t.dreh < 0 || t.dreh > 5 || t.weit < 1 || t.weit > 3 || t.seil < 0 || t.seil > 5) return c.say('Klack. Weiter geht der Hebel nicht.');
    const hh = 6 - t.weit - t.seil;
    if (hh < 0) return c.say('Das Seil hängt schon durch. Erst den Ausleger anders stellen.');
    if (unter(t.dreh, t.weit) === 'mast' && hh < 4) return c.say('Klonk. Der Lichtmast steht im Weg. Die Kiste muss höher, und das Seil allein reicht dafür nicht.');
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
    if (unter() === 'luke' && n.seil === undefined) c.say('Genau über der Luke. Jetzt nur noch hinunter.');
  };
  const hebel = (id: string, name: string, a: [string, () => void], b: [string, () => void]) =>
    h('div', { class: 'k4-hebel', 'data-hebel': id }, h('button', { type: 'button', class: 'rund', 'aria-label': `${name} ${a[0]}`, onclick: a[1] }, '▲'), h('span', { class: 'griff', 'aria-hidden': 'true' }), h('button', { type: 'button', class: 'rund', 'aria-label': `${name} ${b[0]}`, onclick: b[1] }, '▼'), h('b', {}, easy(c) ? name : ''));
  const root = h('div', { class: 'k4-kran' }, h('div', { class: 'k4-blick' }, seite, oben), stand,
    h('div', { class: 'k4-pult' },
      hebel('ausleger', 'Ausleger', ['ein', () => versuch({ weit: s.weit - 1 })], ['aus', () => versuch({ weit: s.weit + 1 })]),
      hebel('drehen', 'Drehen', ['links', () => versuch({ dreh: s.dreh - 1 })], ['rechts', () => versuch({ dreh: s.dreh + 1 })]),
      hebel('seil', 'Seil', ['auf', () => versuch({ seil: s.seil - 1 })], ['ab', () => versuch({ seil: s.seil + 1 })])));
  draw();
  return root;
};

// ------------------------------------------------------------------ Kiste: Lagen in der Reihenfolge, in der sie übereinanderliegen
const LAGEN = ['plombe', 'strick', 'quer', 'latte', 'laengs'] as const;
const LAGE: Record<string, { name: string; svg: string; drueber: string; weg: string }> = {
  laengs: { name: 'Längsband', drueber: 'Auf dem Längsband liegt noch die Holzlatte.', weg: 'Das letzte Band. Der Deckel knackt.', svg: '<path d="M60 196 H540 V226 H60Z" class="eisen"/><circle cx="84" cy="211" r="5" class="niet"/><circle cx="516" cy="211" r="5" class="niet"/>' },
  latte: { name: 'Holzlatte', drueber: 'Die Latte klemmt unter dem Querband.', weg: 'Die Latte kommt mit. Darunter knirscht es.', svg: '<path d="M338 40 H392 V320 H338Z" class="latte4"/><path d="M350 40 V320 M378 40 V320" class="fuge"/>' },
  quer: { name: 'Querband', drueber: 'Über dem Querband liegt der Strick.', weg: 'Das Querband springt auf. Rost, aber ehrlicher.', svg: '<path d="M60 112 H540 V142 H60Z" class="eisen hell4"/><circle cx="84" cy="127" r="5" class="niet"/><circle cx="516" cy="127" r="5" class="niet"/>' },
  strick: { name: 'Strick', drueber: 'Der Strick ist verplombt. Erst die Plombe.', weg: 'Der Knoten war mal ein guter Knoten.', svg: '<path d="M208 34 C196 120 218 210 204 326 M60 270 C160 256 330 150 540 78" class="strick4"/><circle cx="206" cy="236" r="17" class="knoten"/>' },
  plombe: { name: 'Plombe', drueber: '', weg: 'Abteilung IV, 1978. Ich habe sie zugemacht, ich mache sie auf.', svg: '<path d="M206 240 L188 278" class="draht"/><circle cx="182" cy="292" r="22" class="blei"/><text x="182" y="298" class="nr">IV</text>' },
};
const kiste: Builder = (c) => {
  const da = new Set<string>(LAGEN);
  let offen = false;
  const root = h('div', { class: 'k4-kiste' });
  root.innerHTML = `<svg viewBox="0 0 600 360" role="group" aria-label="Kiste 17 von oben">
    <defs><linearGradient id="k4eis" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9f7fb"/><stop offset=".45" stop-color="#8fc4d6"/><stop offset="1" stop-color="#3f7f9a"/></linearGradient></defs>
    <rect x="52" y="32" width="496" height="296" rx="4" class="rand4"/>
    <g class="eis4"><rect x="76" y="54" width="448" height="252" fill="url(#k4eis)"/><path d="M76 120 L190 54 M130 306 L330 54 M300 306 L524 96 M420 306 L524 210" class="riss"/><g transform="rotate(-7 300 180)"><rect x="222" y="122" width="156" height="112" class="drin"/><path d="M240 146 h92 M240 164 h118 M240 182 h70 M240 210 h108" class="schrift4"/></g><path d="M96 74 h70 M96 86 h34" class="glanz"/></g>
    <g class="deckel4" data-teil="deckel" role="button" tabindex="0" aria-label="Deckel"><rect x="60" y="40" width="480" height="280" class="holz"/><path d="M60 96 H540 M60 152 H540 M60 208 H540 M60 264 H540" class="fuge"/><text x="462" y="300" class="nr gross4">17</text></g>
    ${[...LAGEN].reverse().map((id) => `<g data-teil="${id}" class="lage" role="button" tabindex="0" aria-label="${LAGE[id]!.name}">${LAGE[id]!.svg}</g>`).join('')}</svg>`;
  const teil = (id: string) => root.querySelector<SVGGElement>(`[data-teil="${id}"]`)!;
  const schau = h('button', { type: 'button', class: 'haupt', hidden: true, onclick: () => c.submit({ deckel: offen ? 'offen' : 'zu' }) }, 'Näher heran');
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
    c.say('Das ist keine Lampe.');
    schau.focus({ preventScroll: true });
  });
  root.append(schau);
  return root;
};

// ------------------------------------------------------------------ Vermerk: Namen in Passivsätze stempeln
const SATZ: Record<string, { vor: string; nach: string; aktiv: (n: string) => string; beleg: string; genau: string }> = {
  eis78: { vor: '1978 wurden 41 Kisten auf das Eis gestellt von', nach: '.', aktiv: (n) => `${n} hat 1978 41 Kisten auf das Eis gestellt.`, beleg: 'Beleg: Frachtzettel im Eis', genau: '„Angeordnet: H. Quast, Anwärter“' },
  bestellt: { vor: 'Jeden November wurden 41 Blöcke Eis bestellt von', nach: '.', aktiv: (n) => `${n} hat jeden November 41 Blöcke Eis bestellt.`, beleg: 'Beleg: Bestellbuch von Frau Matthes', genau: 'Unterschrift mit einer Schleife am Q' },
  kran: { vor: 'Heute um 24:50 Uhr wurde Kiste 17 weggehängt von', nach: '.', aktiv: (n) => `${n} hat heute um 24:50 Uhr Kiste 17 weggehängt.`, beleg: 'Beleg: Kranstreifen, Karte 1', genau: 'im Kartenkasten: „1 Amtsleitung“' },
};
const vermerk: Builder = (c) => {
  const set: Record<string, string> = {};
  let hand: string | null = null;
  const root = h('div', { class: 'k4-vermerk' });
  const remember = reversible(c, () => ({ set: { ...set }, hand }), (old) => { for (const k of Object.keys(set)) delete set[k]; Object.assign(set, old.set); hand = old.hand; draw(); });
  const draw = () => {
    const fokus = root.contains(document.activeElement) ? document.activeElement?.getAttribute('data-knopf') : null;
    root.replaceChildren(
      h('div', { class: 'papier k4-blatt' }, h('p', { class: 'kopf' }, 'Hafen- und Ordnungsamt · Vermerk'),
        ...c.panel.fields.map((f) => {
          const s = SATZ[f.id]!;
          const n = set[f.id];
          return h('button', { type: 'button', class: `satz4${n ? ' voll' : ''}`, 'data-knopf': f.id, 'data-satz': f.id, onclick: () => {
            if (!hand) return c.say('Wähl zuerst unten einen Namensstempel.');
            remember();
            set[f.id] = hand;
            draw();
          } }, h('span', {}, `${s.vor} `, n ? h('b', { class: 'rot' }, label(c.panel, f.id, n)) : h('i', {}, 'niemandem'), s.nach), h('small', {}, easy(c) ? `${s.beleg}, ${s.genau}` : s.beleg));
        })),
      h('div', { class: 'k4-namen', role: 'group', 'aria-label': 'Namensstempel' }, ...c.panel.fields[0]!.options.map((o) =>
        h('button', { type: 'button', 'data-knopf': `st-${o.id}`, 'data-stempel': o.id, 'aria-pressed': String(hand === o.id), onclick: () => { hand = hand === o.id ? null : o.id; draw(); } }, o.label))),
      h('button', { type: 'button', class: 'haupt', 'data-knopf': 'fertig', disabled: c.panel.fields.some((f) => !set[f.id]), onclick: () => {
        if (!c.submit({ ...set })) return;
        for (const el of root.querySelectorAll<HTMLElement>('[data-satz]')) el.firstElementChild!.textContent = SATZ[el.dataset.satz!]!.aktiv('Harm Quast');
      } }, 'Vorlegen'));
    if (fokus) root.querySelector<HTMLElement>(`[data-knopf="${fokus}"]`)?.focus({ preventScroll: true });
  };
  draw();
  return root;
};

export const views: Record<string, Builder> = { 'k4-waage': waage, 'k4-scheibe': scheibe, 'k4-zettel': zettel, 'k4-kran': kran, 'k4-kiste': kiste, 'k4-vermerk': vermerk };
