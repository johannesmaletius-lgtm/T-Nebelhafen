import type { Builder } from '../../ui/panels';
import { winterArchive } from '../../puzzles/agency-views';
import { board, lines, match, overlay, sort, strips, wheel } from '../../puzzles/kit';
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
const SAME = '<text x="84" y="170">Consignment 41/78</text><text x="84" y="200">41 crates</text><text x="84" y="230">Delivery: pending</text>';

export const views: Record<string, Builder> = {
  crates: strips({ start: { y1979: 'c4', y1987: 'c23', y1993: 'c9' }, go: 'Compare the crates' }),
  invoice: sort({ go: 'Stamp the sheet', head: 'Invoice and ice sample' }),
  memory: sort({ go: 'Read it back to him', head: 'Statement of W. Nissen' }),
  archive: board(winterArchive),
  years: wheel({ start: { lost: 'y1993', first: 'y1987', open: 'n1' }, go: 'Pin the wheel', note: 'Sources: the quay log, the copy of the first docket, and this year’s delivery.' }),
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
