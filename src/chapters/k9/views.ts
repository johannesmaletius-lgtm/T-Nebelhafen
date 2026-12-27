// Puzzle views of chapter 9. They only collect an answer; the core decides whether it is right.
import { h } from '../../ui/dom';
import { reversible, type Builder } from '../../ui/panels';
import { BLAETTER, type Blatt } from './docs';
import { DELIVERY_FIELDS, deliveryPair, WITNESS_CASES, WITNESS_SOURCES, witnessBasis, type WitnessCaseId } from './panels';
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
const blattText = (b: Blatt): Record<string, string> => ({
  datum: b.datum, stueck: '41 crates, navigation-aid lamps',
  gewicht: `${b.laden} kg loaded → ${b.loeschen} kg unloaded`,
  zustellung: 'tomorrow', vermerk: b.vermerk, name: 'Harbour Office', empfang: '— not signed —',
});
const blaetter: Builder = (c) => {
  let i = 0;
  let pinned = false;
  const evidence = new Set<string>();
  let comparison = '';
  let conclusion = '';
  const first = BLAETTER[0]!;
  const year = h('output', { class: 'k5-jahr', 'aria-live': 'polite' });
  const range = h('input', { type: 'range', min: 0, max: BLAETTER.length - 1, value: 0, 'aria-label': 'Year', oninput: () => change(Number(range.value)) });
  const reference = h('span', { class: 'k9-reference', hidden: true, 'aria-label': 'Pinned first delivery note' }, '1979 · first sheet');
  const currentHead = h('span', { class: 'k9-current-year' });
  const compare = h('button', { type: 'button', class: 'k9-compare', 'data-k9-compare': '', 'aria-pressed': 'false', onclick: () => { remember(); pinned = !pinned; draw(); } }, 'Pin first sheet');
  const selection = h('p', { class: 'k9-evidence-count', 'aria-live': 'polite' });
  const cells = new Map<string, { first: HTMLElement; current: HTMLElement; button: HTMLButtonElement }>();
  const chooseEvidence = (id: string) => {
    if (evidence.size === 2 && !evidence.has(id)) { c.say('Two lines fit in the evidence box. Tap a marked line again to replace it.'); return; }
    remember(); evidence.has(id) ? evidence.delete(id) : evidence.add(id); draw();
  };
  const row = (id: string, title: string) => {
    const old = h('span', { class: 'k9-first-value' });
    const current = h('span', { class: 'k9-current-value' });
    const button = h('button', { type: 'button', 'data-feld': id, 'aria-pressed': 'false', onclick: () => chooseEvidence(id) }, h('small', { class: 'k9-field-name' }, title), old, current);
    cells.set(id, { first: old, current, button });
    return button;
  };
  const board = h('div', { class: 'papier k5-rosa k5-kino k9-evidence-paper' },
    h('h3', {}, 'Delivery notes · 41/78'),
    h('div', { class: 'k9-sheet-head' }, h('span', {}, 'Entry'), reference, currentHead),
    ...DELIVERY_FIELDS.map((f) => row(f.id, f.label)));
  const options = (field: 'fahrt' | 'schluss') => h('fieldset', { class: 'k9-choices' },
    h('legend', {}, c.panel.fields.find((f) => f.id === field)!.label),
    ...c.panel.fields.find((f) => f.id === field)!.options.map((o) => h('button', { type: 'button', 'data-k9-choice': field, 'data-value': o.id, 'aria-pressed': 'false', onclick: () => {
      remember(); if (field === 'fahrt') comparison = o.id; else conclusion = o.id; draw();
    } }, o.label)));
  const question = h('div', { class: 'k9-reasoning' },
    options('fahrt'), h('p', { class: 'k9-evidence-help' }, 'Mark two lines on the pink sheet for the handover itself. Tap again to remove a mark.'), selection, options('schluss'));
  const submit = h('button', { type: 'button', class: 'haupt', 'data-k9-submit': '', onclick: () => c.submit({ fahrt: comparison, beleg: deliveryPair(evidence), schluss: conclusion }) }, 'Present the evidence');
  const root = h('div', { class: 'k5-blaettern k9-proof-board' },
    h('div', { class: 'k5-jahre' }, year,
      h('div', { class: 'k5-knoepfe' },
        h('button', { type: 'button', class: 'rund', 'data-blatt': '-1', 'aria-label': 'Previous year', onclick: () => change(i - 1) }, '‹'), range,
        h('button', { type: 'button', class: 'rund', 'data-blatt': '1', 'aria-label': 'Next year', onclick: () => change(i + 1) }, '›')), compare),
    board, question, submit);
  const draw = () => {
    const b = BLAETTER[i]!;
    range.value = String(i); range.setAttribute('aria-valuetext', String(b.jahr)); year.textContent = String(b.jahr);
    currentHead.textContent = `${b.jahr} · in hand`;
    reference.hidden = !pinned; board.classList.toggle('k9-pinned', pinned);
    compare.setAttribute('aria-pressed', String(pinned)); compare.textContent = pinned ? 'Put first sheet away' : 'Pin first sheet';
    const old = blattText(first); const current = blattText(b);
    for (const [id, cell] of cells) {
      cell.first.hidden = !pinned; cell.first.textContent = old[id]!; cell.current.textContent = current[id]!;
      cell.button.setAttribute('aria-pressed', String(evidence.has(id)));
    }
    for (const b of root.querySelectorAll<HTMLButtonElement>('[data-k9-choice]')) b.setAttribute('aria-pressed', String(b.dataset.value === (b.dataset.k9Choice === 'fahrt' ? comparison : conclusion)));
    selection.textContent = `${evidence.size} of 2 evidence lines marked`;
    submit.disabled = !pinned || i === 0 || !comparison || evidence.size !== 2 || !conclusion;
    if (!pinned || i === 0) submit.title = 'Pin 1979 and open a different year to compare.'; else submit.removeAttribute('title');
  };
  const remember = reversible(c, () => ({ i, pinned, evidence: [...evidence], comparison, conclusion }), (old) => {
    i = old.i; pinned = old.pinned; evidence.clear(); old.evidence.forEach((v) => evidence.add(v)); comparison = old.comparison; conclusion = old.conclusion; draw();
  });
  const change = (n: number) => {
    const next = Math.max(0, Math.min(BLAETTER.length - 1, n));
    if (next === i) return;
    remember(); i = next; comparison = ''; draw();
    if (board.isConnected && !calm()) board.animate([{ opacity: 0.8 }, { opacity: 1 }], { duration: 140 });
  };
  draw();
  return root;
};

// ------------------------------------------------------------------ B1: what each witness saw
const abschnitte: Builder = (c) => {
  type Draft = { claim: string; sources: string[] };
  const empty = (): Draft => ({ claim: '', sources: [] });
  let drafts: Record<WitnessCaseId, Draft> = { weiss: empty(), gelb: empty(), rosa: empty() };
  let active: WitnessCaseId = 'weiss';
  const header = h('div', { class: 'k9-witness-tabs' });
  const question = h('div', { class: 'k9-witness-question' });
  const brief = h('div', { class: 'k9-witness-brief' });
  const cards = h('div', { class: 'k9-witness-cards' });
  const note = h('p', { class: 'k9-witness-count', 'aria-live': 'polite' });
  const progress = h('p', { class: 'k9-witness-progress', 'aria-live': 'polite' });
  const step = h('button', { type: 'button', 'data-witness-next': '', onclick: () => {
    const i = WITNESS_CASES.findIndex(row => row.id === active);
    active = WITNESS_CASES[(i + 1) % WITNESS_CASES.length]!.id; drawClaim(); draw(); question.scrollIntoView({ block: 'nearest' });
  } }, 'Next section');
  const submit = h('button', { type: 'button', class: 'haupt', 'data-witness-submit': '', onclick: () => {
    const answer: Answer = {};
    for (const row of WITNESS_CASES) {
      answer[row.id] = drafts[row.id].claim;
      answer[`${row.id}_basis`] = witnessBasis(row.id, drafts[row.id].sources);
    }
    c.submit(answer);
  } }, 'Read the objection');
  const complete = (id: WitnessCaseId) => !!drafts[id].claim && drafts[id].sources.length === 2;
  const remember = reversible(c, () => ({ active, drafts: structuredClone(drafts) }), old => { active = old.active; drafts = old.drafts; drawClaim(); draw(); });
  for (const row of WITNESS_CASES) header.append(h('button', { type: 'button', 'data-witness-case': row.id, 'aria-pressed': 'false', onclick: () => { active = row.id; drawClaim(); draw(); } }, h('strong', {}, row.title), h('small', {}, row.copy), h('span', { class: 'k9-draft-label' })));
  for (const source of WITNESS_SOURCES) cards.append(h('button', { type: 'button', class: `k9-source ${source.kind.startsWith('Statement') ? 'testimony' : 'record'}`, 'data-witness-card': source.id, 'aria-pressed': 'false', onclick: () => {
    const sources = drafts[active].sources;
    if (sources.length === 2 && !sources.includes(source.id)) { c.say('Two citations fit on this copy. Tap a pinned card again to remove it.'); return; }
    remember(); drafts[active].sources = sources.includes(source.id) ? sources.filter(x => x !== source.id) : [...sources, source.id]; draw();
  } }, h('small', {}, source.kind), h('strong', {}, source.title), h('span', {}, source.text)));
  function drawClaim() {
    const row = WITNESS_CASES.find(x => x.id === active)!;
    question.replaceChildren(h('h3', {}, row.question), ...row.claims.map(claim => h('button', { type: 'button', 'data-witness-claim': claim.id, 'aria-pressed': 'false', onclick: () => { if (drafts[active].claim !== claim.id) { remember(); drafts[active].claim = claim.id; draw(); } } }, claim.label)));
  }
  function draw() {
    const draft = drafts[active];
    for (const row of WITNESS_CASES) {
      const button = header.querySelector<HTMLButtonElement>(`[data-witness-case="${row.id}"]`)!;
      button.setAttribute('aria-pressed', String(row.id === active));
      button.querySelector('.k9-draft-label')!.textContent = complete(row.id) ? 'Draft complete' : 'Unfinished';
    }
    for (const btn of question.querySelectorAll<HTMLButtonElement>('[data-witness-claim]')) btn.setAttribute('aria-pressed', String(btn.dataset.witnessClaim === draft.claim));
    for (const btn of cards.querySelectorAll<HTMLButtonElement>('[data-witness-card]')) btn.setAttribute('aria-pressed', String(draft.sources.includes(btn.dataset.witnessCard!)));
    brief.replaceChildren(...draft.sources.map(id => {
      const source = WITNESS_SOURCES.find(x => x.id === id)!;
      return h('button', { type: 'button', 'data-witness-lift': id, onclick: () => { remember(); drafts[active].sources = drafts[active].sources.filter(x => x !== id); draw(); } }, `${source.title} · remove`);
    }));
    note.textContent = `${draft.sources.length} of 2 citations pinned`;
    progress.textContent = `${WITNESS_CASES.filter(row => complete(row.id)).length} of 3 drafts complete`;
    submit.disabled = !WITNESS_CASES.every(row => complete(row.id));
    step.textContent = `Next: ${WITNESS_CASES[(WITNESS_CASES.findIndex(row => row.id === active) + 1) % WITNESS_CASES.length]!.title}`;
  }
  drawClaim(); draw();
  const body = h('div', { class: 'k9-witness-body' }, h('div', { class: 'k9-witness-draft' }, question, h('p', { class: 'k9-witness-label' }, 'Citations on this copy'), note, brief,
    h('p', {}, 'Select one firsthand account and one relevant paper below. Tap either again, or remove a citation here. The paper may contradict a witness or support it; the claim must not go beyond both.')), h('div', {}, h('p', { class: 'k9-witness-label' }, 'Bodo’s notebook · statements and record extracts'), cards));
  return h('div', { class: 'k9-witness-board' }, header, body, h('div', { class: 'k9-witness-footer' }, progress, step, submit));
};

export const views: Record<string, Builder> = { durchschlag, abschnitte, schieber, blaetter };
