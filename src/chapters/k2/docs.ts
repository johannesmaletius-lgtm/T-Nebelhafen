import type { Doc } from '../../ui/docs';
import { GESCHOSS, STOCK, ZIMMER } from './zimmer';

const zeilen = () => STOCK.map((s) => `<tr><th scope="rowgroup" colspan="2">${GESCHOSS[s]}</th></tr>` +
  Object.entries(ZIMMER).filter(([n]) => n[0] === s).map(([n, t]) => `<tr><td>${n}</td><td>${n === '21' ? `<s>${t}</s>` : t}</td></tr>`).join('')).join('');

/** B unsicher, K wechselhaft, Strich nach Laune. Der Punkt ist auf echten Unterschriften immer da. */
export interface Hand { dreh: number; b: number; k: number; strich: boolean; punkt: boolean }
export const ECHT: [monat: string, hand: Hand][] = [
  ['January', { dreh: -3, b: 0, k: 0, strich: true, punkt: true }],
  ['February', { dreh: 1, b: 1, k: 1, strich: false, punkt: true }],
  ['March', { dreh: -5, b: 0, k: 1, strich: true, punkt: true }],
  ['April', { dreh: -1, b: 1, k: 0, strich: false, punkt: true }],
];
export const FALSCH: Hand = { dreh: -3, b: 0, k: 0, strich: true, punkt: false };

/** Schriftzug „Bodo Klee“ in einem Feld von 230×70, von Hand als Linien gesetzt. */
export function schrift(h: Hand): string {
  const B = h.b
    ? 'M22 52 C20 38 22 22 27 12 M20 18 C30 4 48 8 42 20 C39 27 32 29 28 30 C42 26 52 34 45 45 C39 54 26 54 21 48'
    : 'M24 52 C22 38 24 24 28 14 M18 24 C22 6 46 6 43 19 C41 27 34 29 29 30 C44 28 49 38 42 47 C36 54 27 52 23 47';
  const odo = 'M58 37 C50 35 48 50 56 50 C64 50 65 38 58 37 C62 41 66 40 69 38 M80 38 C72 35 68 50 76 50 C82 50 85 40 88 14 C86 30 83 48 90 50 C94 50 95 46 97 42 M103 37 C95 36 94 50 101 50 C109 50 110 38 103 37 C107 41 112 40 115 38';
  const K = h.k
    ? 'M134 10 C132 26 130 40 128 53 M158 8 C148 20 140 27 132 32 C142 32 150 42 160 53'
    : 'M132 16 C131 28 130 40 128 52 M154 15 C147 23 140 28 132 32 C141 33 148 42 159 50';
  const lee = 'M160 50 C168 44 176 24 172 14 C167 12 165 40 168 48 C171 53 178 48 180 44 C188 42 188 35 183 36 C177 38 177 50 185 50 C191 50 195 46 197 44 C205 42 205 35 200 36 C194 38 194 50 202 50 C206 50 209 48 211 46';
  return `<g class="schrift" transform="rotate(${h.dreh} 115 35)"><path d="${B} ${odo} ${K} ${lee}"/>${h.strich ? '<path d="M40 63 C90 57 150 59 196 61"/>' : ''}${h.punkt ? '<circle cx="219" cy="49" r="2.6"/>' : ''}</g>`;
}
const zeichen = (h: Hand) => `<svg class="k2-zug" viewBox="0 0 230 70" role="img" aria-label="Signature: Bodo Klee${h.punkt ? ', followed by a full stop' : ''}">${schrift(h)}</svg>`;

export const docs: Record<string, Doc> = {
  wegweiser: {
    title: 'Directory',
    cls: 'k2-eng',
    html: () => `<h3>Nebelhafen Town Hall</h3><table>${zeilen()}</table><p class="fein">First digit: floor, counted from the ground up. Second digit: window, counted from the harbour side.</p>`,
  },
  glaskasten: {
    title: 'Notices',
    cls: 'k2-eng',
    html: () => `<h3>Room changes</h3><p>The Records Office and the Post Room swapped rooms in April. The signs and the directory have not been changed.</p>
      <h3>Friday</h3><p>Friday, 12 November will not take place. Please submit any objections on Friday.</p>
      <h3>Found</h3><p>One key. Please ask the porter.</p>`,
  },
  hausordnung: {
    title: 'House Rules',
    cls: 'k2-eng',
    html: () => `<h3>House Rules, extract</h3><ol>
      <li>A routing slip may pass through each corridor only once.</li>
      <li>The Records Office only records what has a number.</li>
      <li>Numbers are issued by the Post Room.</li>
      <li>Seals are removed by the Building Office. It signs last.</li>
      <li>Anyone passing the Cashier pays.</li>
      <li>Anyone passing the Personnel Office is put on file.</li></ol>
      <p class="fein">A routing slip starts at the entrance.</p>`,
  },
  anschluss: {
    title: 'List of lines',
    cls: 'plan',
    html: () => `<h3>Switchboard: list of lines</h3><table>
      <tr><td>Teleprinter</td><td>Time Office</td></tr>
      <tr><td>Tube Mail</td><td>Post Room</td></tr>
      <tr><td>Paternoster</td><td>Building Office</td></tr></table>
      <p class="fein">Rooms: see directory. Room changes: see notice case.</p>`,
  },
  merkblatt: {
    title: 'Information Sheet 7',
    cls: 'plan',
    html: () => `<h3>Information Sheet 7: Hot Drinks</h3><ol><li>Tea is poured at 90 degrees.</li><li>In heated offices a cup loses four degrees every five minutes.</li><li>Below 50 degrees the tea is to be poured away.</li></ol>`,
  },
  kalender_amt: {
    title: 'Desk calendar',
    cls: 'plan',
    html: () => `<h3>December 1993</h3><table>
      <tr><td>Fri 24</td><td>closed</td></tr><tr><td>Mon 27</td><td>Filing</td></tr>
      <tr class="wichtig"><td>Wed 29</td><td>Extend 41/78, as every year. For the 15th time.</td></tr>
      <tr><td>Thu 30</td><td>–</td></tr><tr><td>Fri 31</td><td>Close the year</td></tr></table>`,
  },
  kalender_leicht: {
    title: 'Desk calendar',
    cls: 'plan',
    html: () => `<h3>December 1993</h3><table>
      <tr><td>Mon 27</td><td>Filing</td></tr>
      <tr class="wichtig"><td>Wed 29</td><td>Extend 41/78, as every year. Since 29 Dec 1978.</td></tr>
      <tr><td>Fri 31</td><td>Close the year</td></tr></table>`,
  },
  akte: {
    title: 'Consignment file 41/78',
    cls: 'plan',
    html: () => `<h3>Consignment 41/78</h3><table><tr><td>Recipient</td><td>Department IV</td></tr><tr><td>Contents</td><td>see ship's papers</td></tr><tr><td>Status</td><td>out for delivery</td></tr><tr><td>Extended</td><td>15 times, each on 29 Dec</td></tr></table><p class="fein">Last page pasted down.</p>`,
  },
  fernschreiben: {
    title: 'Teleprinter message',
    cls: 'plan',
    html: () => `<p>23.47<br/>TO GAZETTE<br/>FROM TIME OFFICE</p><p>FRIDAY 12 NOVEMBER IS CANCELLED. PRINT IN 6 AM EDITION.</p><p>ORDER HELD BY DEPT IV.<br/>SHIP CONFIRMATION TO FOLLOW.</p>`,
  },
  laufzettel: {
    title: 'Routing slip',
    cls: 'plan',
    html: () => `<h3>Routing slip</h3><p>Purpose: removal of seal, Department IV</p><ol><li>Approval: ________</li><li>Approval: ________</li><li>Approval: ________</li></ol><p class="fein">For the order see House Rules.</p>`,
  },
  laufzettel_leicht: {
    title: 'Routing slip',
    cls: 'plan',
    html: () => `<h3>Routing slip</h3><p>Purpose: removal of seal, Department IV</p><ol><li>Post Room: ________</li><li>Records Office: ________</li><li>Building Office: ________</li></ol>`,
  },
  ruecktritt: {
    title: 'Resignation',
    cls: 'plan',
    html: () => `<p>To myself, internal mail</p><p>I hereby resign as head of Department IV and as custodian of its outstanding deliveries. Effective at the close of Thursday, 11 November 1993.</p><p>I raise no objection to any decision concerning the department.</p>${zeichen(FALSCH)}`,
  },
  kaffeeliste: {
    title: 'Coffee list',
    cls: 'plan',
    html: () => `<h3>Coffee fund 1993, paid</h3><table>${ECHT.map(([m, h]) => `<tr><td>${m}</td><td>${zeichen(h)}</td></tr>`).join('')}</table>`,
  },
  verfuegung: {
    title: 'Directive of 1978',
    cls: 'plan',
    html: () => `<h3>Directive</h3><p>Owing to snow, the afternoon of 29 December 1978 is cancelled from 12 noon.</p><p>Losses recorded during this time will not be examined.</p><p class="fein">On file with delivery 41/78.</p>`,
  },
  vergleich: {
    title: 'Coffee list and resignation',
    cls: 'plan',
    html: () => `<h3>Coffee list</h3>${ECHT.slice(0, 2).map(([, h]) => zeichen(h)).join('')}<h3>Resignation</h3>${zeichen(FALSCH)}`,
  },
  bescheid: {
    title: 'Cancellation order',
    cls: 'plan',
    html: () => `<h3>Order cancelling a day</h3><p>Friday, 12 November 1993, will not take place.</p><p>Four annexes. The seals in the margin are only valid when complete.</p><p>Thursday, 11 November 1993, 23:47<br/>By order</p>${zeichen(FALSCH)}`,
  },
};
