import type { Doc } from '../../ui/docs';

const row = (a: string, b: string) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`;

const entry = (date: string, paper: string, out: string) => `<tr><td style="white-space:nowrap;padding-right:1em">${date}</td><td style="white-space:nowrap;padding-right:1em">${paper}</td><td>${out}</td></tr>`;
/** The page of the outgoing register, also shown beside Mara's extract. */
export const REGISTER = `<h3>Outgoing register, November 1993</h3>
  <table>
    <tr><th scope="col">Date</th><th scope="col">Item</th><th scope="col">Out</th></tr>
    ${entry('9 Nov', 'W-07', 'original, returned the same day')}
    ${entry('10 Nov', 'P-118', 'nothing issued, applicant told to write')}
    ${entry('10 Nov', 'W-19', 'one working copy, issued to the Harbour Office')}
    ${entry('11 Nov', 'umbrella', 'refused by owner')}
  </table>
  <p class="fein">Purpose is entered only if stated. W-19: none stated.</p>`;

export const docs: Record<string, Doc> = {
  rota: {
    title: 'Official rota',
    cls: 'plan',
    html: () => `<h3>Official rota</h3>
      <p>Thursday, 11 November 1993, is continued until further notice.</p>
      <table>${row('24:20', '<s>Night porter relieved</s>')}${row('26:30', '<s>Night porter relieved</s>')}${row('27:25', 'Night porter: Rux')}${row('Friday', '—')}</table>
      <p class="fein">The harbour clocks were stopped on Thursday night. Until they run again, this sheet decides what day it is.</p>`,
  },
  p118: {
    title: 'P-118, retirement',
    cls: 'plan',
    html: () => `<h3>Case P-118</h3>
      <table>${row('Name', 'Klee, Bodo')}${row('Department', 'IV, Navigation Aids')}${row('Staff number', '118')}</table>
      <p>Retires from full service on <b>30 June 1993</b>.</p>
      <p>Remains custodian of one old case, consignment <b>41/78</b>, until that case is closed.</p>
      <p class="hand"><i>Bodo Klee.</i></p>`,
  },
  r118: {
    title: 'R-118, resignation',
    cls: 'plan',
    html: () => `<h3>Case R-118</h3>
      <table>${row('Name', 'Klee, Bodo')}${row('Department', 'IV, Navigation Aids')}${row('Staff number', '118')}</table>
      <p>I resign as custodian of the outstanding case 41/78, effective <b>at the close of Thu 11 Nov 1993</b>.</p>
      <p>Signed B. Klee (copy). Completed.</p>
      <p class="hand"><i>Bodo Klee</i></p>
      <p class="fein">There is a brown ring around the signature. Along the lower edge, half cut off, a line of older print: “…ept. IV · 8▮ · Form W…”</p>`,
  },
  leitfaden: {
    title: 'Index guide',
    cls: 'plan',
    html: () => `<h3>How to use the index wheel</h3>
      <p>Set case type, year and department. The mark at the top counts.</p>
      <table>${row('P', 'Pension')}${row('R', 'Resignation')}${row('W', 'Maintenance')}${row('IV', 'Navigation Aids, dissolved')}</table>
      <p>Maintenance files are kept for seven years, then pulped. It is now 1993.</p>
      <p class="fein">Example: W, 90, II is a repair in 1990, Harbour Dues.</p>`,
  },
  w19: {
    title: 'W-19, lamp request',
    cls: 'plan',
    html: () => `<h3>Department IV / 1987 / Maintenance W-19</h3>
      <p>Approval to replace a navigation-aid lamp, harbour entrance, seaward side.</p>
      <p class="hand"><i>Bodo Klee.</i></p>
      <p class="fein">A coffee ring lies around the signature. The upper punch hole is torn out to the edge. The signature box has three printed corners, the fourth never took the ink.</p>`,
  },
  ausgang: { title: 'Outgoing register', cls: 'plan', html: () => REGISTER },
  minuten: {
    title: 'Notice board: minutes',
    cls: 'plan',
    html: () => `<h3>Minutes, 28 April 1993</h3>
      <p>Item 3. Department IV is dissolved. Item 4. Consignment 41/78 is still outstanding. Mr Klee becomes its custodian until it is closed.</p>
      <h3>Minutes, 30 June 1993</h3>
      <p>Item 1. Mr Klee retires. Item 2. He remains custodian of 41/78.</p>
      <p class="fein">Pinned underneath, blank: “Autumn 1993, to be completed.”</p>`,
  },
  mappe: {
    title: 'Case folder 41/78',
    cls: 'plan',
    html: () => `<h3>Consignment 41/78</h3>
      <p>Forty-one lamps for navigation aids, sent in the winter of 1978. Status: <b>in delivery</b>, for fifteen years.</p>
      <p>Note from tonight: crates seen at the Fish Hall. One was opened with permission. It contained ice.</p>
      <p><b>Final receipt</b> may be signed by the custodian only. For his name, see the council minutes. His appointment ends when the case is closed, or when the custodian himself gives it up.</p>`,
  },
  vergleich: {
    title: 'Comparison sheet',
    cls: 'plan',
    html: () => `<h3>W-19 and R-118, one on top of the other</h3>
      <ol><li>Coffee ring: same place, same gap.</li><li>Punch hole: same tear.</li><li>Three corners of the signature box: same three.</li><li>Words: different.</li></ol>
      <p>Two papers, one image.</p>
      <p class="hand">A. Voss</p>
      <p class="fein">Checked by two offices: ________ / ________</p>`,
  },
};
