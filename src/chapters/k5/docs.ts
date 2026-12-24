import type { Doc } from '../../ui/docs';

const row = (a: string, b: string) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`;

/** One line of the outgoing register, also shown beside Mara's extract. */
export const REGISTER = `<h3>Outgoing register, November 1993</h3>
  <table>
    <tr><th scope="col">Date</th><th scope="col">Paper</th><th scope="col">Out</th></tr>
    <tr><td>9 Nov</td><td>W-07</td><td>original, back the same day</td></tr>
    <tr><td>10 Nov</td><td>P-118</td><td>nothing issued, applicant told to write</td></tr>
    <tr class="wichtig"><td>10 Nov</td><td>W-19</td><td>one working copy, issued to the Harbour Office</td></tr>
    <tr><td>11 Nov</td><td>1 umbrella</td><td>refused by owner</td></tr>
  </table>
  <p class="fein">Purpose: enter only if stated. <br/>W-19: none stated.</p>`;

export const docs: Record<string, Doc> = {
  rota: {
    title: 'Official rota',
    cls: 'plan',
    html: () => `<h3>Official rota</h3>
      <p>Thursday, 11 November 1993, is continued until further notice.</p>
      <table>${row('24:20', '<s>Night porter relieved</s>')}${row('26:30', '<s>Night porter relieved</s>')}${row('27:25', 'Night porter: Rux')}${row('Friday', '—')}</table>
      <p class="fein">Clocks showing something else are to be disregarded politely.</p>`,
  },
  p118: {
    title: 'P-118, retirement',
    cls: 'plan',
    html: () => `<h3>Case P-118</h3>
      <table>${row('Name', 'Klee, Bodo')}${row('Department', 'IV, Navigation Aids')}${row('Staff number', '118')}</table>
      <p>Normal retirement from full service on <b>30 June 1993</b>.</p>
      <p>Limited custody of the old Department IV consignment <b>41/78</b> continues until that case is closed.</p>
      <p class="hand"><i>Bodo Klee.</i></p>`,
  },
  r118: {
    title: 'R-118, resignation',
    cls: 'plan',
    html: () => `<h3>Case R-118</h3>
      <table>${row('Name', 'Klee, Bodo')}${row('Department', 'IV, Navigation Aids')}${row('Staff number', '118')}</table>
      <p>Resignation from outstanding-file custody, effective <b>at the close of Thu 11 Nov 1993</b>.</p>
      <p>Signed B. Klee (copy). Completed.</p>
      <p class="hand"><i>Bodo Klee</i></p>
      <p class="fein">There is a brown ring around the signature. Along the lower edge, half cut off, a line of older print: “…ept. IV · 87 · Form W…”</p>`,
  },
  leitfaden: {
    title: 'Index guide',
    cls: 'plan',
    html: () => `<h3>How to use the index wheel</h3>
      <p>Set case type, year and department. The mark at the top counts.</p>
      <table>${row('P', 'Pension')}${row('R', 'Resignation')}${row('W', 'Maintenance')}${row('IV', 'Navigation Aids, dissolved')}</table>
      <p class="fein">Please do not spin it for pleasure. We can hear it upstairs.</p>`,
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
      <p>Item 3. Department IV is dissolved. Item 4. Consignment 41/78 is still outstanding. Custody is assigned to Mr Klee, as he is the only one who looked up.</p>
      <h3>Minutes, 30 June 1993</h3>
      <p>Item 1. Mr Klee retires. Item 2. His custody of 41/78 remains. Item 3. There is cake.</p>
      <p class="fein">Pinned underneath, blank: “Autumn 1993, to be completed.”</p>`,
  },
  mappe: {
    title: 'Case folder 41/78',
    cls: 'plan',
    html: () => `<h3>Consignment 41/78</h3>
      <p>Entered in the winter of 1978. Status: <b>in delivery</b>.</p>
      <p>Handling note, tonight, 26:30: seen at the Fish Hall, one crate opened with permission, ice.</p>
      <p><b>Final receipt</b> may be signed by the named custodian only. For the name, see the minutes. The appointment ends when the case is closed, or when the custodian himself gives it up.</p>`,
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
