import { reversible, type Builder } from '../../ui/panels';
import { h } from '../../ui/dom';
import { CRATE_NUMBERS, CRATE_PERIODS, CRATE_NOTES } from './panels';
import { winterArchive } from '../../puzzles/agency-views';
import { board, lines, match, overlay, sort } from '../../puzzles/kit';
import '../../puzzles/agency.css';
import './style.css';

/** One third of the registration ring, plus the printed text of a delivery copy. */
const RING: [number, number, number] = [484, 226, 66];
const third = (k: number) => {
  const [x, y, r] = RING;
  const p = (deg: number) => { const t = ((deg - 90) * Math.PI) / 180; return `${(x + Math.cos(t) * r).toFixed(1)} ${(y + Math.sin(t) * r).toFixed(1)}`; };
  return `<path d="M${p(k * 120 - 120 + 60)} A${r} ${r} 0 0 1 ${p(k * 120 + 60)}" fill="none" stroke="currentColor" stroke-width="13"/>`;
};
const sheet = (name: string, dash: string, k: number, y: number) =>
  `<rect x="60" y="24" width="520" height="312" fill="none" stroke="currentColor" stroke-width="4"${dash}/><text x="84" y="${y}">${name}</text>${third(k)}`;
const SAME = '<text x="84" y="170">Case 41/78</text><text x="84" y="200">41 crates</text><text x="84" y="230">Delivery: pending</text>';

/** Five reusable wooden tags and the joiner's overlapping counts. No answer is consumed. */
const crateAudit: Builder = (c) => {
  type Draft = Record<string, string>;
  let draft: Draft = {};
  let selected = '';
  const categories = [{ id: 'loose', label: 'Loose tags', short: 'Not yet sorted' }, ...CRATE_PERIODS];
  const bins = new Map<string, HTMLElement>();
  const tags = new Map<string, HTMLButtonElement>();
  const counters = new Map<string, HTMLElement>();
  const status = h('p', { class: 'k7-audit-status', 'aria-live': 'polite' });
  const evidence = h('section', { class: 'k7-audit-evidence' },
    h('div', { class: 'papier k7-audit-summary' }, h('h3', {}, 'Joiner’s annual totals'),
      h('p', {}, 'The other 36 have replacement years recorded already. Of these five numbered crates, two were replaced between the 1979 and 1987 lists; two more after 1987. No number was replaced twice.'),
      h('p', {}, '1979 corner stamps: 4, 17 and 23 — 1978; 9 and 33 — 1979.'),
      h('p', {}, 'Note: I move them around the hall. The same crate may occur in more than one inspection. — H. M.')),
    ...CRATE_NOTES.map(note => h('article', { class: 'papier k7-audit-note' }, h('h4', {}, note.title),
      h('div', { class: 'k7-audit-numbers' }, ...note.numbers.map(n => h('span', {}, String(n)))), h('p', {}, note.line))));
  const tray = h('div', { class: 'k7-audit-trays' });
  const remember = reversible(c, () => ({ draft: { ...draft }, selected }), old => { draft = { ...old.draft }; selected = old.selected; draw(); });
  const move = (id: string) => {
    if (!selected || (draft[selected] ?? 'loose') === id) return;
    remember(); const moved = selected;
    if (id === 'loose') delete draft[moved]; else draft[moved] = id;
    selected = ''; draw(); tags.get(moved)?.focus({ preventScroll: true });
  };
  for (const cat of categories) {
    const bin = h('div', { class: 'k7-audit-tags', 'data-audit-bin': cat.id }); bins.set(cat.id, bin);
    const count = h('output', { class: 'k7-audit-count' }); counters.set(cat.id, count);
    tray.append(h('section', { class: `k7-audit-tray ${cat.id}` }, h('header', {}, h('strong', {}, cat.label), h('small', {}, cat.short)), bin,
      h('div', { class: 'k7-audit-move' }, count, h('button', { type: 'button', 'data-audit-to': cat.id, onclick: () => move(cat.id) }, cat.id === 'loose' ? 'Lift selected tag' : 'Put selected tag here'))));
  }
  for (const n of CRATE_NUMBERS) {
    const id = `c${n}`;
    const tag = h('button', { type: 'button', class: 'k7-wood-tag', 'data-audit-tag': id, 'aria-label': `Crate ${n}`, 'aria-pressed': 'false', onclick: () => {
      remember(); selected = selected === id ? '' : id; draw();
    } }, h('span', { 'aria-hidden': 'true', class: 'k7-tag-nail' }), h('span', {}, String(n)), h('span', { 'aria-hidden': 'true', class: 'k7-tag-nail' }));
    tags.set(id, tag);
  }
  const submit = h('button', { type: 'button', class: 'haupt', 'data-senden': '', onclick: () => c.submit(draft) }, 'Check the reconstruction');
  function draw() {
    for (const [id, tag] of tags) {
      const cat = draft[id] ?? 'loose'; const bin = bins.get(cat)!;
      if (tag.parentElement !== bin) bin.append(tag);
      tag.setAttribute('aria-pressed', String(selected === id));
      tag.setAttribute('aria-label', `Crate ${id.slice(1)}, ${categories.find(x => x.id === cat)!.label}`);
    }
    for (const cat of categories) {
      const count = bins.get(cat.id)!.childElementCount;
      counters.get(cat.id)!.textContent = `${count} ${count === 1 ? 'tag' : 'tags'}`;
      const btn = tray.querySelector<HTMLButtonElement>(`[data-audit-to="${cat.id}"]`)!;
      btn.disabled = !selected || (draft[selected] ?? 'loose') === cat.id;
    }
    status.textContent = selected ? `Crate ${selected.slice(1)} selected. Choose a tray.` : `${Object.keys(draft).length} of 5 tags sorted. Tap any tag to move it.`;
    submit.disabled = Object.keys(draft).length !== CRATE_NUMBERS.length;
  }
  draw();
  return h('div', { class: 'k7-crate-audit' }, evidence, h('div', { class: 'k7-audit-board' },
    h('p', {}, 'Pick up a numbered tag, then put it in a tray. Pick up any tag again to move it or return it to the loose tag shelf.'), tray, status, submit));
};

export const views: Record<string, Builder> = {
  crates: crateAudit,
  archive: board(winterArchive),
  years: sort({ go: 'Pin the wheel', head: 'Case 41/78: what proves what?' }),
  copies: match({
    go: 'Hand the forms to Miss Tidemann',
    cards: {
      white: { src: 'Form 3-A · solid border', title: 'White copy', text: '“Keep on file until the recipient has signed.”' },
      yellow: { src: 'Form 3-B · dashed border', title: 'Yellow copy', text: '“Keep beside the goods. Note shelf and date.”' },
      pink: { src: 'Form 3-C · dotted border', title: 'Pink copy', text: '“Keep on board. Note departure and arrival.”' },
      blue: { src: 'Form 9 · wavy border', title: 'Blue slip', text: '“One umbrella. Hold for thirty days.”' },
      grey: { src: 'Form 3 · no border', title: 'Grey carbon', text: '“Place between sheets. Discard after use.”' },
    },
  }),
  mark: overlay({
    base: sheet('WHITE · 3-A · AUTHORITY', '', 0, 62) + SAME,
    sheet: sheet('YELLOW · 3-B · STORE', ' stroke-dasharray="16 9"', 1, 92) + SAME,
    start: [-150, 80],
    near: 'Nearly. Border on border, line on line.',
    far: 'Move the yellow copy until its frame lies on the white one.',
    found: 'The frames meet and the text becomes one text. The ring has two pieces and a gap.',
  }),
  finding: lines({
    head: 'Finding, case 41/78',
    sub: 'Custodian: B. Klee. Tap a line to change its wording.',
    start: { day: 'stolen', crate: 'gone', notice: 'before', forms: 'who', open: 'nothing' },
    go: 'Read it aloud',
  }),
};
