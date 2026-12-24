import { compare, lines, match, order, overlay, sort, strips, wheel } from '../../puzzles/kit';
import type { Builder } from '../../ui/panels';
import { h } from '../../ui/dom';
import { REGISTER } from './docs';
import { CARDS, MINUTES } from './panels';

/** The marks both sheets share: ring with a gap, torn punch hole, three corners, the name. Text can't be selected, or dragging the sheet would drag the words. */
const FEST = 'style="user-select:none;-webkit-user-select:none"';
const MARKS = `<g fill="none" stroke="currentColor" stroke-width="3">
  <path d="M352 146v-26h26M620 146v-26h-26M352 256v26h26"/>
  <path d="M515 146a62 62 0 1 0 36 55" stroke-width="6" opacity=".55"/>
  <circle cx="100" cy="190" r="13"/><path d="M89 182l-34-13M88 197l-31 20" stroke-width="2"/></g>
  <text x="396" y="214" style="font:italic 700 30px var(--akte)">Bodo Klee</text>`;
const W19 = `<g ${FEST}><text x="60" y="312">W-19 / 1987 / Maintenance</text><text x="60" y="334">Replace a navigation-aid lamp</text>${MARKS}<circle cx="571" cy="211" r="4" fill="currentColor"/></g>`;
const R118 = `<g ${FEST}><text x="60" y="44">R-118 / 1993</text><text x="60" y="66">Resignation from outstanding-file custody</text>${MARKS}</g>`;

/** The source stays readable beside the form. */
const beside = (html: string, b: Builder): Builder => (c) => h('div', { class: 'kit kit-match' }, h('div', { class: 'papier kit-sheet', html }), b(c));

export const views: Record<string, Builder> = {
  p5_papers: compare({
    left: 'P-118',
    right: 'R-118',
    pairs: {
      name: ['Klee, Bodo', 'Klee, Bodo'],
      dept: ['IV, Navigation Aids', 'IV, Navigation Aids'],
      nr: ['118', '118'],
      was: ['full service', 'custody of the outstanding file'],
      wann: ['30 June 1993', 'close of Thu 11 Nov 1993'],
      zug: ['<i>Bodo Klee.</i>', '<i>Bodo Klee</i>'],
    },
    go: 'These are identical',
  }),
  p5_testimony: sort({ head: 'Statement of A. Rux, night porter', go: 'Read it back to him' }),
  p5_index: wheel({ start: { typ: 'p', jahr: 'j93', abt: 'ii' }, go: 'Open the drawer', note: 'Guide: P Pension, R Resignation, W Maintenance.' }),
  p5_light: overlay({
    base: W19,
    sheet: R118,
    start: [-50, 85],
    near: 'Close. The rings are almost one ring.',
    far: 'The words don’t matter here. Follow the stain, the torn hole and the printed corners.',
    found: 'Ring on ring, tear on tear, three corners on three corners.',
  }),
  p5_register: beside(REGISTER, lines({ head: 'Extract', sub: 'Tap a line to change it.', start: { datum: 'n11', papier: 'r118', was: 'orig', an: 'pers', zweck: 'rueck' }, go: 'Show Miss Tidemann' })),
  p5_order: order({ cards: MINUTES, start: ['juni', 'kopie', 'winter', 'r118', 'april'], go: 'Pin it up', from: 'Oldest', to: 'Latest' }),
  p5_sign: strips({ start: { wer: 'hafen', grund: 'stempel', bis: 'juni' }, go: 'That’s the rule' }),
  p5_bundle: match({ cards: CARDS, go: 'Hand it in' }),
};
