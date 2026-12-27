// Rätselansichten von Kapitel 3. Sie übersetzen Handgriffe in eine Antwort; ob sie stimmt, entscheidet der Kern.
import { h } from '../../ui/dom';
import { label, reversible, type Builder } from '../../ui/panels';
import { ACHSE, KARRE, LAGE, LOESUNG, MAXWORTE, SUMME, TARIF, TIDE, VERSATZ, WORTE, boden, deute, felder, mark, passt, pegel, uhr, type Rahmen } from './logik';
import { liste, CHART_MARKS, WORN_MARKS, LOOSE_TAGS, type WornMark } from './docs';

const knopf = (t: string, name: string, run: () => void) => h('button', { type: 'button', class: 'rund', 'aria-label': name, onclick: run }, t);
const haupt = (t: string, run: () => void) => h('button', { type: 'button', class: 'haupt', onclick: run }, t);

// ------------------------------------------------------------------ Dalben: Zeit zurückdrehen, das Schiff schwimmt mit
const dalben: Builder = (c) => {
  let min = TIDE.bis;
  const hub = 92;
  const y = (m: number) => 226 - pegel(m) * hub;
  const strich = y(TIDE.strich) - 70;
  const x = (m: number) => 20 + ((m - TIDE.von) / (TIDE.bis - TIDE.von)) * 560;
  const kurve = Array.from({ length: 87 }, (_, i) => TIDE.von + i * 5).map((m, i) => `${i ? 'L' : 'M'}${x(m).toFixed(1)} ${(62 - pegel(m) * 42).toFixed(1)}`).join('');
  const wrap = h('div', { class: 'k3-dalben' });
  wrap.innerHTML = `<svg class="k3-kai" viewBox="0 0 420 340" role="img" aria-label="Ship at the mooring post. Red rub rail and paint mark." shape-rendering="crispEdges">
      <defs>
        <pattern id="pier-sky" patternUnits="userSpaceOnUse" width="38" height="48"><rect width="38" height="48" fill="#172c3c"/><path d="M4 3v4M21 19v4M32 36v5" stroke="#4c6972" opacity=".3"/></pattern>
        <pattern id="pier-hull" patternUnits="userSpaceOnUse" width="42" height="40"><rect width="42" height="40" fill="#a3a99b"/><rect y="1" width="42" height="3" fill="#bfc4ac"/><rect y="35" width="42" height="4" fill="#7f8e85"/><path d="M7 39V3M34 39V3" stroke="#87948a"/><rect x="3" y="5" width="3" height="3" fill="#d6cfb0"/><rect x="36" y="33" width="3" height="3" fill="#657e78"/></pattern>
        <pattern id="pier-water" patternUnits="userSpaceOnUse" width="72" height="35"><rect width="72" height="35" fill="#214951"/><rect y="4" width="22" height="2" fill="#6d8d85"/><rect x="26" y="11" width="25" height="2" fill="#537b7b"/><rect x="16" y="24" width="34" height="3" fill="#173844"/><rect x="52" y="28" width="15" height="2" fill="#4d7174"/><rect x="3" y="17" width="10" height="2" fill="#71918b"/></pattern>
        <pattern id="pier-grain" patternUnits="userSpaceOnUse" width="18" height="84"><rect width="18" height="84" fill="#71543b"/><rect x="1" width="4" height="84" fill="#97704a"/><rect x="7" width="2" height="84" fill="#4a362b"/><path d="M13 2v22l2 5v27l-3 4v20" stroke="#bf8d52" stroke-width="2" fill="none"/><path d="M3 19v12l2 4v28M10 9v8M10 66v14" stroke="#594432" stroke-width="2" fill="none"/></pattern>
      </defs>
      <rect width="420" height="340" class="himmel"/><rect x="0" y="0" width="190" height="350" fill="url(#pier-sky)"/>
      <path d="M0 125h40v-13h34v11h37v53H0zM40 104h33v2H40z" fill="#23363c"/><path d="M17 118v-12h5v12M84 126v-19h4v19" stroke="#516166" stroke-width="3"/>
      <g class="schiff"><path class="rumpf" d="M190 -460 H420 V60 H214Z"/><path d="M198 -460H420V-82H201Z" fill="#b8bca7"/><path d="M198 -460H420V-80H201Z" fill="url(#pier-hull)"/><path d="M206 -84H420v7H203Z" fill="#596e68"/>
      <path class="leiste" d="M197 -70 H420 V-50 H199Z"/><path d="M198 -68H420v4H198Z" fill="#d58a60"/><path d="M199 -53H420v3H199Z" fill="#7b362c"/>
      <path d="M205 -48H420v7H202Z" fill="#576c68"/><path d="M201 -32H420M211 22H420" stroke="#71817b" stroke-width="2"/><path d="M216 -22v43M260 -22v43M302 -22v43M344 -22v43M386 -22v43" stroke="#7d8d83"/>
      <circle cx="290" cy="-120" r="20" fill="#465653" stroke="#cfbd91" stroke-width="3"/><circle cx="290" cy="-120" r="17" class="licht"/><path d="M285 -133v26M277 -120h26" stroke="#826849" stroke-width="3"/>
      <circle cx="366" cy="-120" r="20" fill="#465653" stroke="#cfbd91" stroke-width="3"/><circle cx="366" cy="-120" r="17" class="licht"/><path d="M361 -133v26M353 -120h26" stroke="#826849" stroke-width="3"/>
      </g>
      <g class="see"><rect y="0" width="420" height="400" class="wasser"/><path d="M0 3 q26 -9 52 0 t52 0 t52 0 t52 0 t52 0 t52 0 t52 0 t52 0"/><rect y="5" width="420" height="3" fill="#41666b" opacity=".85"/></g>
      <rect x="120" y="14" width="62" height="326" class="pfahl"/><rect x="120" y="14" width="62" height="7" fill="#ae8057"/><rect x="120" y="21" width="7" height="319" fill="#4f392e"/><rect x="176" y="22" width="6" height="318" fill="#4a352b"/>
      <path class="maser" d="M136 20V336M152 20V336M168 20V336"/><path d="M126 70h10v6h-10zM169 155h9v5h-9zM147 280h9v5h-9z" fill="#837151"/><path d="M127 321h48v19h-48z" fill="#4d5750" opacity=".6"/>
      <rect x="118" y="${strich}" width="66" height="20" class="strich"/><rect x="120" y="${strich + 3}" width="61" height="2" fill="#e39069"/><rect x="122" y="${strich + 15}" width="58" height="2" fill="#923d36"/><path class="zeiger" d="M96 ${strich + 10} l-16 -9 v18z"/>
    </svg>
    <div class="k3-tide"><output class="k3-uhr" aria-live="polite"></output>
      <svg viewBox="0 0 600 124" aria-hidden="true"><path class="null" d="M20 62H580"/><path class="kurve" d="${kurve}"/><circle r="8" class="punkt"/><g class="skala">${[19, 21, 23].map((s) => `<text x="${x(s * 60)}" y="121">${s}:00</text>`).join('')}</g></svg>
      <div class="k3-regler"></div><p class="klein">Tide tables, Thursday: high water 20:30.</p></div>`;
  const schiff = wrap.querySelector('.schiff')!;
  const see = wrap.querySelector('.see')!;
  const punkt = wrap.querySelector('.punkt')!;
  const out = wrap.querySelector('output')!;
  const range = h('input', { type: 'range', min: TIDE.von, max: TIDE.bis, step: TIDE.schritt, value: min, 'aria-label': 'Time' });
  const set = (m: number) => {
    min = Math.max(TIDE.von, Math.min(TIDE.bis, m));
    range.value = String(min);
    range.setAttribute('aria-valuetext', uhr(min));
    schiff.setAttribute('transform', `translate(0 ${y(min)})`);
    see.setAttribute('transform', `translate(0 ${y(min)})`);
    // Leiste liegt 70 bis 50 über der Wasserlinie.
    punkt.setAttribute('cx', String(x(min)));
    punkt.setAttribute('cy', String(62 - pegel(min) * 42));
    out.textContent = uhr(min);
  };
  const remember = reversible(c, () => min, (old) => set(old));
  const change = (m: number) => { remember(); set(m); };
  range.addEventListener('input', () => change(Number(range.value)));
  const pruefen = () => {
    const d = pegel(min) - pegel(TIDE.strich);
    const gleich = Math.abs(d) < 0.02;
    c.submit({ zeit: min === TIDE.strich ? '2235' : gleich && min < 19 * 60 ? '1825' : min === 24 * 60 + 35 ? '0035' : d > 0 ? 'hoch' : 'tief' });
  };
  wrap.querySelector('.k3-regler')!.append(knopf('−', '5 minutes earlier', () => change(min - TIDE.schritt)), range, knopf('+', '5 minutes later', () => change(min + TIDE.schritt)));
  wrap.querySelector('.k3-tide')!.append(haupt('Record this time', pruefen));
  set(min);
  return wrap;
};

// ------------------------------------------------------------------ Ansage: ein Satz aus Tonbandwörtern
const ansage: Builder = (c) => {
  const satz: string[] = [];
  const band = h('ol', { class: 'k3-band', 'aria-live': 'polite', 'aria-label': 'Announcement' });
  const tasten = h('div', { class: 'k3-tasten' });
  const remember = reversible(c, () => [...satz], (old) => { satz.splice(0,satz.length,...old); draw(); });
  const weg = h('button', { type: 'button', 'data-weg': '', onclick: () => { remember(); satz.pop(); draw(); } }, 'Delete last word');
  const start = haupt('Announce', () => c.submit({ satz: deute(satz) }));
  const draw = () => {
    band.replaceChildren(...satz.map((w) => h('li', {}, w)), ...(satz.length < MAXWORTE ? [h('li', { class: 'leer', 'aria-hidden': 'true' })] : []));
    weg.disabled = start.disabled = !satz.length;
  };
  for (const w of WORTE[c.state.mode]) {
    tasten.append(h('button', { type: 'button', 'data-wort': w, onclick: () => {
      if (satz.length >= MAXWORTE) return c.say('The tape’s full. Even Miss Tidemann has to breathe eventually.');
      remember();
      satz.push(w);
      draw();
    } }, w));
  }
  draw();
  return h('div', { class: 'k3-ansage' }, band, tasten, h('div', { class: 'reihe' }, start, weg));
};

// ------------------------------------------------------------------ Seekarte: Platzkarten an Seezeichen stecken
const ZEICHEN: Record<string, { bild: string }> = {
  tonne: { bild: '<path d="M17 16h26v26H17z" fill="#3f7a52"/><path d="M12 42h36l-5 8H17z" fill="#2c5a3c"/><path d="M12 53q9-5 18 0t18 0" class="welle"/>' },
  boje: { bild: '<circle cx="30" cy="31" r="17" fill="#a9382f"/><path d="M30 14V6" stroke="#1b2230" stroke-width="3"/><path d="M12 51q9-5 18 0t18 0" class="welle"/>' },
  bake: { bild: '<path d="M30 6L14 53M30 6l16 47M21 33h18M17 45h26M22 20l17 13M38 20L21 33" fill="none" stroke="#5a4028" stroke-width="4"/><path d="M22 6h16v9H22z" fill="#5a4028"/>' },
  pricke: { bild: '<path d="M30 54V22" stroke="#5a4028" stroke-width="4"/><path d="M30 34L14 14M30 32L22 6M30 30L32 4M30 31L42 8M30 34L49 18M30 38L11 26M30 38L51 30" stroke="#5a4028" stroke-width="2.5" fill="none"/>' },
  spiere: { bild: '<path d="M26 4h8l2 46H24z" fill="#a9382f"/><path d="M12 53q9-5 18 0t18 0" class="welle"/>' },
  feuer: { bild: '<path d="M24 24h12l5 30H19z" fill="#ece2cc" stroke="#1b2230" stroke-width="2"/><path d="M23 14h14v10H23z" fill="#d98c2a" stroke="#1b2230" stroke-width="2"/><path d="M18 19H4M42 19h14M20 11L8 3M40 11l12-8" stroke="#d98c2a" stroke-width="3"/>' },
};
const seekarte: Builder = (c) => {
  const tags: Partial<Record<WornMark, string>> = {};
  let hand: string | null = null;
  let source = '';
  let lotte = '';
  let anders = '';
  const root = h('div', { class: 'k3-seekarte k3-chart-investigation' });
  const remember = reversible(c, () => ({ tags: { ...tags }, hand, source, lotte, anders }), (old) => {
    for (const k of WORN_MARKS) delete tags[k]; Object.assign(tags, old.tags); hand = old.hand; source = old.source; lotte = old.lotte; anders = old.anders; draw();
  });
  const changeTag = (id: WornMark) => {
    if (hand) {
      remember();
      for (const k of WORN_MARKS) if (tags[k] === hand) delete tags[k];
      tags[id] = hand; hand = null;
    } else if (tags[id]) { remember(); hand = tags[id]!; delete tags[id]; }
    else { c.say('Pick a loose brass tag first, then its worn marker.'); return; }
    draw();
  };
  const answer = (id: 'quelle' | 'lotte' | 'anders', val: string) => {
    remember(); if (id === 'quelle') source = val; else if (id === 'lotte') lotte = val; else anders = val; draw();
  };
  const chosen = (id: 'quelle' | 'lotte' | 'anders') => id === 'quelle' ? source : id === 'lotte' ? lotte : anders;
  const options = (id: 'quelle' | 'lotte' | 'anders') => {
    const field = c.panel.fields.find((f) => f.id === id)!;
    return h('fieldset', { class: 'k3-chart-choices' }, h('legend', {}, field.label), ...field.options.map((o) =>
      h('button', { type: 'button', 'data-chart-answer': id, 'data-value': o.id, 'data-chart-focus': `${id}-${o.id}`, 'aria-pressed': String(chosen(id) === o.id), onclick: () => answer(id, o.id) }, o.label)));
  };
  const map = () => h('div', { class: 'k3-see k3-service-chart', role: 'group', 'aria-label': 'Chart with north at top, east at right; blue survey numbers and amber old service tags' },
    h('div', { class: 'grund', 'aria-hidden': 'true', html: '<svg viewBox="0 0 800 520" preserveAspectRatio="none"><path d="M0 0H250Q210 90 262 170T190 340Q230 440 120 520H0Z" class="land"/><path d="M300 0Q250 115 320 205T250 375Q290 450 220 520M400 0Q330 150 420 237T340 400Q370 480 330 520" class="tiefe"/><path d="M0 260H800M530 0V520" class="netz"/><g fill="#273743" font-family="monospace" font-size="21" font-weight="bold"><path d="M55 76V20L41 40M55 20L69 40" stroke="#273743" stroke-width="3" fill="none"/><text x="45" y="100">N</text><text x="68" y="122">E →</text></g></svg>' }),
    ...CHART_MARKS.map((z) => {
      const worn = WORN_MARKS.includes(z.id as WornMark);
      const tag = worn ? (tags[z.id as WornMark] ?? '?') : String(z.service);
      const props = { class: `zeichen ${worn ? 'k3-rubbed' : 'k3-fixed'}${worn && hand ? ' frei' : ''}`, style: `left:${z.x}%;top:${z.y}%`, 'aria-label': `${z.label}. Survey ${z.survey}. Old service tag ${tag === '?' ? 'rubbed away' : tag}.` };
      const symbol = h('span', { html: `<svg viewBox="0 0 60 60" aria-hidden="true">${ZEICHEN[z.id]!.bild}</svg>` });
      const nums = h('span', { class: 'k3-chart-numbers' }, h('span', { class: 'survey' }, `S ${z.survey}`), h('span', { class: 'service' }, `D ${tag}`));
      return worn ? h('button', { ...props, type: 'button', 'data-chart-mapmark': z.id, 'data-chart-focus': `map-${z.id}`, onclick: () => changeTag(z.id as WornMark) }, symbol, nums) : h('div', props, symbol, nums);
    }));
  const draw = () => {
    const fokus = root.contains(document.activeElement) ? document.activeElement?.getAttribute('data-chart-focus') : null;
    const full = WORN_MARKS.every((id) => tags[id]);
    const submit = h('button', { type: 'button', class: 'haupt', 'data-chart-submit': '', 'data-chart-focus': 'submit', disabled: !full || !source || !lotte || !anders, onclick: () => c.submit({ ...tags, quelle: source, lotte, anders }) }, 'Compare the six records');
    root.replaceChildren(
      h('div', { class: 'k3-chart-side' },
        h('div', { class: 'k3-chart-legend' }, h('b', { class: 'survey' }, 'S · later survey'), h('b', { class: 'service' }, 'D · old service tag')),
        map(), h('p', { class: 'k3-chart-guide' }, 'Pick a loose brass tag, then tap a worn marker on the chart or its named button below. Tap a placed tag again to lift it.'),
        h('div', { class: 'k3-tag-rail', role: 'group', 'aria-label': 'Loose brass tags' }, ...LOOSE_TAGS.map((n) => h('button', { type: 'button', class: 'papier', 'data-chart-tag': n, 'data-chart-focus': `tag-${n}`, 'aria-pressed': String(hand === String(n)), disabled: Object.values(tags).includes(String(n)), onclick: () => { remember(); hand = hand === String(n) ? null : String(n); draw(); } }, `D ${n}`))),
        h('div', { class: 'k3-mark-rail', role: 'group', 'aria-label': 'Worn service tags, named controls' }, ...WORN_MARKS.map((id) => h('button', { type: 'button', 'data-chart-mark': id, 'data-chart-focus': `mark-${id}`, onclick: () => changeTag(id) }, h('span', {}, CHART_MARKS.find((z) => z.id === id)!.label), h('b', { class: 'service' }, `D ${tags[id] ?? '?'}`)))),
        h('p', { class: 'k3-chart-count', 'aria-live': 'polite' }, `${Object.keys(tags).length} of 3 tags restored${hand ? ` · holding D ${hand}` : ''}`)),
      h('div', { class: 'k3-chart-files' },
        h('article', { class: 'papier k3-correction' }, h('h3', {}, 'Chart correction slip · Dept IV'),
          h('p', {}, 'The blue survey numbers were reassigned. The old brass service tags remained unchanged. Three impressions are worn away. No service tag appears twice.'),
          h('ul', {}, h('li', {}, 'The round floating mark’s service number is higher than the green barrel’s and lower than the wooden frame’s.'), h('li', {}, 'The two worn tags on the east edge are in ascending service-number order from south to north.')), h('p', { class: 'fein' }, 'Captain’s lamp check: the light flashes every four seconds.')),
        h('article', { class: 'papier plan k3-chart-passengers', html: liste() })),
      h('section', { class: 'k3-chart-comparison' }, h('h3', {}, 'Provenance of the passenger list'),
        h('p', {}, 'The same numbers occur in both numbering systems. A name and its seat have to agree with the same mark. Use the restored tags to place the two rubbed surnames.'),
        options('quelle'), h('div', { class: 'k3-chart-pair' }, options('lotte'), options('anders')), submit));
    if (fokus) root.querySelector<HTMLElement>(`[data-chart-focus="${fokus}"]:not(:disabled)`)?.focus({ preventScroll: true });
  };
  draw();
  return root;
};

// ------------------------------------------------------------------ Kasse: kurbeln, bis die Summe stimmt
const kasse: Builder = (c) => {
  let tarif = 'E';
  let n = 1;
  const anzeige = h('output', { class: 'k3-summe', 'aria-live': 'polite' }, '0.00');
  const zahl = h('output', { class: 'k3-zahl', 'aria-label': 'Number of tickets' });
  const tasten = h('div', { class: 'k3-tarife', role: 'group', 'aria-label': 'Fare' });
  const bon = h('ol', { class: 'papier k3-bon' });
  const draw = () => {
    zahl.textContent = String(n);
    for (const b of tasten.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.tarif === tarif));
  };
  const remember = reversible(c, () => ({ tarif, n }), (old) => { tarif = old.tarif; n = old.n; draw(); });
  for (const t of Object.keys(TARIF)) tasten.append(h('button', { type: 'button', 'data-tarif': t, onclick: () => { remember(); tarif = t; draw(); } }, label(c.panel, 'tarif', t)));
  const zaehle = (d: number) => () => { remember(); n = Math.max(1, Math.min(99, n + d)); draw(); };
  const kurbel = haupt('Turn the crank', () => {
    const pf = TARIF[tarif]! * n;
    anzeige.textContent = mark(pf);
    anzeige.classList.toggle('stimmt', pf === SUMME);
    bon.prepend(h('li', {}, h('span', {}, `${n} × ${label(c.panel, 'tarif', tarif)}`), h('span', {}, mark(pf))));
    while (bon.children.length > 5) bon.lastElementChild!.remove();
    c.submit({ tarif, anzahl: n === 41 ? '41' : n === 40 ? '40' : 'andere' });
  });
  draw();
  return h('div', { class: 'k3-kasse' },
    h('div', { class: 'maschine' }, h('div', { class: 'k3-fenster' }, anzeige, h('small', {}, 'DM')), tasten,
      h('div', { class: 'k3-anzahl' }, knopf('−10', 'Ten fewer', zaehle(-10)), knopf('−', 'One ticket fewer', zaehle(-1)), zahl, knopf('+', 'One ticket more', zaehle(1)), knopf('+10', 'Ten more', zaehle(10))), kurbel),
    h('div', { class: 'k3-streifen-neben' },
      h('div', { class: 'papier k3-beleg' }, h('p', {}, 'Thu 11 Nov 1993'), h('p', { class: 'fleck' }, h('span', { 'aria-label': 'Smudged' }, '▒▒ × ▒')), h('p', { class: 'gross' }, `Total ${mark(SUMME)}`), h('p', { class: 'fein' }, 'Today’s till receipt')), bon));
};

// ------------------------------------------------------------------ Echolot: zwei Regler, ein Bild
const wuerfel = (i: number) => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };
/** Wassertiefe unter dem Kiel, 0…1: sinkt mit der Tide, steigt dann in fünf Stufen und einer kleinen. */
const kiel = (t: number) => 0.34 - t * 0.12 + [0.5, 0.57, 0.64, 0.71, 0.78].filter((s) => t > s).length * 0.045 + (t > 0.85 ? 0.012 : 0);
const echolot: Builder = (c) => {
  const bereiche = c.panel.fields[0]!.options;
  let b = c.state.mode === 'entspannt' ? 0 : 3;
  let v = c.state.mode === 'entspannt' ? 2 : 9;
  const bild = h('div', { class: 'k3-schirm', role: 'img', 'aria-live': 'polite' });
  const wert = h('output', { class: 'wert' });
  const draw = () => {
    const tiefe = Number(bereiche[b]!.id);
    const zoom = 5 / tiefe;
    const px = (t: number) => (0.12 + (1 - kiel(t)) * 0.95) * zoom * 260;
    const an = (i: number) => v >= 4 || wuerfel(i + 7) < v * 0.17;
    let d = '';
    for (let i = 0; i < 160; i++) d += an(i >> 1) ? `${d && an((i - 1) >> 1) ? 'L' : 'M'}${i * 5} ${px(i / 160).toFixed(1)}` : '';
    const schnee = v > 6 ? Array.from({ length: (v - 6) * 150 }, (_, i) => `M${(wuerfel(i) * 800).toFixed(0)} ${(wuerfel(i + 900) * 260).toFixed(0)}h${3 + (i % 4)}`).join('') : '';
    const geist = v > 6 ? `<path d="${d}" class="echo geist" transform="translate(0 ${10 + v * 2})"/><path d="${d}" class="echo geist" transform="translate(6 -${v * 2})"/>` : '';
    bild.innerHTML = `<svg viewBox="0 0 800 260" preserveAspectRatio="none" aria-hidden="true"><path d="M0 65H800M0 130H800M0 195H800" class="gitter"/><path d="${schnee}" class="schnee"/>${geist}<path d="${d}" class="echo" style="stroke-width:${Math.max(2, Math.min(7, v * 0.8))}"/></svg><span class="unten">${tiefe} m</span><span class="oben">0 m</span>`;
    bild.setAttribute('aria-label', `Echo picture down to ${tiefe} metres: ${v < 4 ? 'the line keeps breaking up' : v > 6 ? 'a lot of interference' : 'one clear line'}${tiefe > 5 ? ', very small at the top' : ''}`);
    wert.textContent = `${tiefe} m`;
  };
  const range = h('input', { type: 'range', min: 1, max: 10, step: 1, value: v, 'aria-label': 'Gain' });
  const remember = reversible(c, () => ({ b, v }), (old) => { b = old.b; v = old.v; range.value = String(v); draw(); });
  range.addEventListener('input', () => { remember(); v = Number(range.value); draw(); });
  const dreh = (d: number) => () => { remember(); b = Math.max(0, Math.min(3, b + d)); draw(); };
  draw();
  return h('div', { class: 'k3-echolot' }, bild,
    h('div', { class: 'k3-pult' },
      h('div', { class: 'k3-dreh', 'data-feld': 'bereich' }, h('span', {}, 'Range'), knopf('‹', 'Smaller range', dreh(-1)), wert, knopf('›', 'Larger range', dreh(1))),
      h('label', { class: 'k3-dreh' }, h('span', {}, 'Gain'), range),
      haupt('Print the strip', () => c.submit({ bereich: bereiche[b]!.id, staerke: v < 4 ? 'leise' : v > 6 ? 'laut' : 'klar' }))));
};

// ------------------------------------------------------------------ Beide Streifen in einem Bild: an die Uhrzeit schieben und ablesen
const SPUR: Record<string, { name: string; bild: () => string }> = {
  // x in Schritten zu 5 Minuten, 0 = Ruck. Oben hebt sich das Schiff, unten läuft der Lukenmotor.
  beide: { name: 'Both strips', bild: () => {
    let lot = `M-900 13L0 40${RUCK}L16 41L180 46`;
    for (let i = 0; i < 5; i++) lot += `V${46 - (i + 1) * 6}h20`;
    return `<path d="${lot}v-2.5L900 32" class="spur-lot"/><path transform="translate(0 52)" d="M-900 58H0${RUCK.replaceAll('40', '58')}L16 58H120V22H156V58H372V22H408V58H900" class="spur-luke"/>`;
  } },
};
const RUCK = 'L2 40L4 12L7 70L10 18L13 56L16 40';
const streifen: Builder = (c) => {
  const lage = { ...VERSATZ[c.state.mode] };
  let lineal = 1;
  const S = 60;
  const ruck = (ACHSE.ruck - ACHSE.von) / 5;
  const root = h('div', { class: 'k3-schreiber' });
  const zeit = h('output', { class: 'k3-uhr', 'aria-live': 'polite' });
  const linie = h('i', { class: 'lineal', 'aria-hidden': 'true' });
  const achse = h('div', { class: 'achse', 'aria-hidden': 'true', html: `<svg viewBox="0 0 720 26" preserveAspectRatio="none">${Array.from({ length: 13 }, (_, i) => `<path d="M${i * S} ${i % 3 === 1 ? 8 : 17}V26"/>`).join('')}</svg>${[1, 4, 7, 10].map((i) => `<span style="left:${(i / 12) * 100}%">${uhr(ACHSE.von + i * 5)}</span>`).join('')}` });
  const tisch = h('div', { class: 'tisch' }, achse);
  const redraw: (() => void)[] = [];
  const remember = reversible(c, () => ({ lage: { ...lage }, lineal }), (old) => { Object.assign(lage, old.lage); lineal = old.lineal; redraw.forEach((f) => f()); legen(0)(); });
  const zeilen = Object.entries(SPUR).map(([id, s]) => {
    const g = h('div', { class: 'spur papier', 'data-spur': id });
    g.innerHTML = `<svg viewBox="0 0 720 130" preserveAspectRatio="none" aria-hidden="true"><g><path d="${Array.from({ length: 40 }, (_, i) => `M${(i - 14) * S} 0V130`).join('')}" class="raster-k3"/>${s.bild()}</g></svg>`;
    const inner = g.querySelector('g')!;
    const stand = h('small', { 'aria-live': 'polite' });
    const show = () => {
      inner.setAttribute('transform', `translate(${(ruck + lage[id]!) * S} 0)`);
      stand.textContent = `Jolt at ${uhr(ACHSE.ruck + lage[id]! * 5)}`;
    };
    redraw.push(show);
    const schieb = (d: number) => () => { remember(); lage[id] = Math.max(-4, Math.min(7, lage[id]! + d)); show(); };
    let ab: { x: number; v: number } | null = null;
    g.addEventListener('pointerdown', (e) => { remember(); ab = { x: e.clientX, v: lage[id]! }; g.setPointerCapture(e.pointerId); });
    g.addEventListener('pointermove', (e) => {
      if (!ab) return;
      lage[id] = Math.max(-4, Math.min(7, ab.v + Math.round(((e.clientX - ab.x) / g.clientWidth) * 12)));
      show();
    });
    for (const ev of ['pointerup', 'pointercancel']) g.addEventListener(ev, () => { ab = null; });
    show();
    return h('div', { class: 'zeile-k3' }, h('div', { class: 'kopf-k3' }, h('b', {}, s.name), stand, h('small', { class: 'k3-legende' }, h('i', { class: 'lot' }), 'ship', h('i', { class: 'luke' }), 'hatch motor'), knopf('‹', `${s.name} to the left`, schieb(-1)), knopf('›', `${s.name} to the right`, schieb(1))), g);
  });
  const legen = (d: number) => () => {
    if (d) remember();
    lineal = Math.max(0, Math.min(12, lineal + d));
    linie.style.left = `${(lineal / 12) * 100}%`;
    zeit.textContent = uhr(ACHSE.von + lineal * 5);
  };
  legen(0)();
  tisch.append(...zeilen, h('div', { class: 'fuehrung' }, linie));
  root.append(tisch, h('div', { class: 'k3-ablesen' }, h('span', {}, 'Ruler'), knopf('‹', 'Ruler earlier', legen(-1)), zeit, knopf('›', 'Ruler later', legen(1)),
    haupt('Read off', () => {
      const v = Object.values(lage);
      const m = ACHSE.von + lineal * 5;
      c.submit({ lage: v.every((x) => x === 0) ? 'passt' : 'schief', zeit: m === ACHSE.leichter ? '2250' : m === ACHSE.ruck ? '2235' : m < ACHSE.leichter ? 'frueh' : 'spaet' });
    })));
  return root;
};

// ------------------------------------------------------------------ Kranrahmen: 41 Abdrücke in Achtergruppen
const kran: Builder = (c) => {
  const da: Rahmen[] = c.state.mode === 'entspannt' ? LOESUNG.slice(0, 2).map((x) => ({ ...x })) : [];
  let quer = true;
  let zeigt: string | null = null;
  const root = h('div', { class: 'k3-kran' });
  const feld = h('div', { class: 'k3-boden', role: 'group', 'aria-label': 'Floor of the hold, bow at the top' });
  const zellen = new Map<string, HTMLButtonElement>();
  const info = h('p', { class: 'klein', 'aria-live': 'polite' });
  const remember = reversible(c, () => ({ da: da.map((v) => ({ ...v })), quer }), (old) => { da.splice(0, da.length, ...old.da); quer = old.quer; draw(); });
  const rotate = () => { remember(); quer = !quer; draw(); };
  const dreh = h('button', { type: 'button', 'data-dreh': '', onclick: rotate });
  /** Der Rahmen rutscht so weit zurück, dass er unter dem Zeiger in den Raum passt. */
  const hier = (id: string): Rahmen => {
    const [r, s] = id.split(',').map(Number) as [number, number];
    return { r: Math.min(r, quer ? 4 : 2), c: Math.min(s, quer ? 4 : 6), quer };
  };
  const draw = () => {
    const geist = zeigt && !da.some((x) => felder(x).includes(zeigt!)) ? hier(zeigt) : null;
    const f = new Set(geist ? felder(geist) : []);
    const ok = geist ? passt(geist, da) : false;
    for (const [id, el] of zellen) {
      const n = da.findIndex((x) => felder(x).includes(id));
      el.className = `${n >= 0 ? `liegt n${n}` : ''}${f.has(id) ? (ok ? ' geist' : ' nein') : ''}${id === KARRE ? ' karre' : ''}`;
      el.setAttribute('aria-label', `${'ABCDEFGH'[Number(id[2])]}${Number(id[0]) + 1}: ${n >= 0 ? `frame ${n + 1}, take away` : id === KARRE ? 'print with cart tracks' : 'print'}`);
    }
    dreh.textContent = quer ? 'Frame lies flat. Turn it' : 'Frame is upright. Turn it';
    info.textContent = `${da.length} of 5 frames in place, ${41 - da.length * 8} prints left.`;
  };
  LAGE.forEach((z, r) => [...z].forEach((_, s) => {
    const id = `${r},${s}`;
    if (!boden.has(id)) return void feld.append(h('span', { class: 'stuetze' }));
    const b = h('button', { type: 'button', 'data-feld': id, onclick: () => {
      const n = da.findIndex((x) => felder(x).includes(id));
      if (n >= 0) { remember(); da.splice(n, 1); }
      else {
        const neu = hier(id);
        if (da.length >= 5) c.say('There are five frames down already. One of them would have to go first.');
        else if (!passt(neu, da)) c.say(da.some((x) => felder(x).some((f) => felder(neu).includes(f))) ? 'There’s a frame there already.' : 'That leaves a compartment empty. The frame needs eight prints.');
        else {
          remember();
          da.push(neu);
          if (da.length === 5) {
            draw();
            c.submit({ muster: 'voll' });
            return;
          }
        }
      }
      draw();
    } });
    for (const ev of ['pointerenter', 'focus']) b.addEventListener(ev, () => { zeigt = id; draw(); });
    for (const ev of ['pointerleave', 'blur']) b.addEventListener(ev, () => { zeigt = null; draw(); });
    zellen.set(id, b);
    feld.append(b);
  }));
  feld.addEventListener('contextmenu', (e) => { e.preventDefault(); rotate(); });
  root.addEventListener('keydown', (e) => { if (e.key.toLowerCase() === 'd') rotate(); });
  draw();
  root.append(feld, h('div', { class: 'k3-kran-neben' }, h('span', { class: 'k3-rahmen', 'aria-hidden': 'true', html: '<svg viewBox="0 0 130 70"><path d="M5 6H125V64H5Z M5 35H125 M35 6V64 M65 6V64 M95 6V64"/></svg>' }),
    dreh, info, h('p', { class: 'klein' }, 'Choose a print to put the frame’s top left corner there. Choose a frame to take it away.')));
  return root;
};

// ------------------------------------------------------------------ Schreibblock: mit dem Bleistift schraffieren
const block: Builder = (c) => {
  const canvas = h('canvas', { width: 640, height: 420, 'aria-hidden': 'true' });
  const g = canvas.getContext('2d')!;
  const zeilen = c.panel.fields[0]!.options;
  const treffer = zeilen.map(() => new Set<number>());
  const N = 16;
  const reihen = zeilen.map((o, i) => h('button', { type: 'button', 'data-zeile': o.id, 'aria-label': `Line ${i + 1}: still blank, shade it`, onclick: (e: MouseEvent) => {
    // Tastatur: ganze Zeile auf einmal.
    if (e.detail === 0 && !lesbar(i)) return ganz(i);
    if (zog) return;
    if (!lesbar(i)) return c.say('There’s something here. A few more strokes.');
    if (!zeilen.every((_, k) => lesbar(k))) return c.say('Bring it all up first, then decide.');
    c.submit({ zeile: o.id });
  } }, h('span', {}, o.label)));
  const lesbar = (i: number) => treffer[i]!.size >= N * 0.6;
  const wrap = h('div', { class: 'papier k3-blatt' }, canvas, h('p', { class: 'kopf' }, 'Storage slip'), ...reihen);
  const zeigen = (i: number) => {
    if (!lesbar(i) || reihen[i]!.classList.contains('lesbar')) return;
    reihen[i]!.classList.add('lesbar');
    reihen[i]!.setAttribute('aria-label', zeilen[i]!.label);
    if (zeilen.every((_, k) => lesbar(k))) c.say('That’s all of it. Which line says where the crates are?');
  };
  const remember = reversible(c, () => ({ image: g.getImageData(0,0,canvas.width,canvas.height), hits: treffer.map(set => [...set]) }), (old) => {
    g.putImageData(old.image,0,0);
    treffer.forEach((set,i) => { set.clear(); old.hits[i]!.forEach(v=>set.add(v)); reihen[i]!.classList.toggle('lesbar',lesbar(i));
      reihen[i]!.setAttribute('aria-label',lesbar(i)?zeilen[i]!.label:'Line '+(i+1)+': still blank, shade it'); });
  }, () => !unten, 8);
  let zog = false;
  let alt: [number, number] | null = null;
  const strich = (x: number, y: number) => {
    const [ax, ay] = alt ?? [x, y];
    const n = Math.max(1, Math.ceil(Math.hypot(x - ax, y - ay) / 5));
    for (let k = 0; k <= n; k++) {
      const px = ax + ((x - ax) * k) / n;
      const py = ay + ((y - ay) * k) / n;
      for (let i = 0; i < 16; i++) {
        const w = wuerfel(px * 3.1 + py * 7.7 + i);
        g.fillStyle = `rgba(40,44,54,${0.12 + w * 0.2})`;
        g.fillRect(px - 26 + wuerfel(px + i * 5.3) * 52, py - 24 + i * 3, 12 + w * 10, 2);
      }
      const r = canvas.getBoundingClientRect();
      reihen.forEach((el, i) => {
        const b = el.getBoundingClientRect();
        const cy = r.top + (py / canvas.height) * r.height;
        if (cy > b.top - 6 && cy < b.bottom + 6) {
          const m = Math.floor((px / canvas.width) * N);
          for (const q of [m - 1, m, m + 1]) if (q >= 0 && q < N) treffer[i]!.add(q);
          zeigen(i);
        }
      });
    }
    alt = [x, y];
  };
  const ort = (e: PointerEvent): [number, number] => {
    const r = canvas.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * canvas.width, ((e.clientY - r.top) / r.height) * canvas.height];
  };
  const ganz = (i: number) => {
    remember();
    const r = canvas.getBoundingClientRect();
    const b = reihen[i]!.getBoundingClientRect();
    alt = null;
    const y = ((b.top + b.height / 2 - r.top) / r.height) * canvas.height;
    for (let x = 0; x <= canvas.width; x += 20) strich(x, y);
    alt = null;
  };
  let unten = false;
  let start: [number, number] = [0, 0];
  wrap.addEventListener('pointerdown', (e) => { unten = true; zog = false; start = [e.clientX, e.clientY]; alt = null; if (e.pointerType !== 'mouse') e.preventDefault(); });
  wrap.addEventListener('pointermove', (e) => {
    if (!unten) return;
    if (!zog && Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 6) { remember(); zog = true; }
    if (zog) strich(...ort(e));
  });
  const los = () => { unten = false; alt = null; };
  wrap.addEventListener('pointerup', los);
  wrap.addEventListener('pointerleave', los);
  wrap.addEventListener('pointercancel', los);
  return h('div', { class: 'k3-block' }, wrap,
    h('button', { type: 'button', 'data-schraffur': '', onclick: () => { const i = zeilen.findIndex((_, k) => !lesbar(k)); if (i >= 0) ganz(i); } }, 'Shade the next line'));
};

export const views: Record<string, Builder> = { dalben, ansage, seekarte, kasse, echolot, streifen, kran, block };
