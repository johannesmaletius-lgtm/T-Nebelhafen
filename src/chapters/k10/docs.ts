import type { Doc } from '../../ui/docs';

const fahrplan = (day: string, time: string) => `<h3>Ferry Henriette</h3>
      <table>
        <tr><th scope="col">Day</th><th scope="col">Time</th></tr>
        <tr><td>Thu 11 Nov</td><td>22:35, arrival</td></tr>
        <tr class="wichtig"><td>${day}</td><td>${time}</td></tr>
        <tr><td>Sat 13 Nov</td><td>09:00, departure</td></tr>
      </table>`;

export const docs: Record<string, Doc> = {
  antraege: {
    title: 'Notice board',
    cls: 'plan',
    html: () => `<h3>Hearing, case 41/78</h3>
      <p>Fri 12 Nov 1993, 08:00. Council Chamber.</p>
      <p>R-118, resignation of B. Klee: <b>suspended</b>, pending decision.</p>
      <p>P-118, retirement of B. Klee on 30 June 1993: valid. Limited custody of 41/78 until the case is closed.</p>
      <p class="fein">Three empty sheets are pinned underneath: Schenk, Matthes, Boysen. “When will it be Friday?”</p>`,
  },
  werktafel: {
    title: 'Maintenance plaque',
    cls: 'plan',
    html: () => `<h3>Town Hall clock, date movement</h3>
      <table>
        <tr><th scope="row">Hour wheel</th><td>12 teeth, two turns a day</td></tr>
        <tr><th scope="row">Day wheel</th><td>one turn a day</td></tr>
      </table>
      <p>After every turn of the day wheel, one plate drops.</p>
      <p>Inventory: normal day wheel, retained. Plate FRI: Lost Property, R-11.</p>
      <p class="fein">Oiling: yes. Talking: no.</p>`,
  },
  schild_glocke: {
    title: 'Bell nameplate',
    cls: 'plan',
    html: () => `<h3>Hour bell</h3><p>Hammer run-up, from trigger to strike:</p><p><b>7 seconds</b></p>`,
  },
  fahrplan: { title: 'Timetable', cls: 'plan', html: () => fahrplan('<s>Fri 12 Nov</s>', '<s>09:00, departure</s>') },
  fahrplan_frei: { title: 'Timetable', cls: 'plan', html: () => fahrplan('Fri 12 Nov', '09:00, departure') },
  quittung: {
    title: 'Delivery receipt',
    cls: 'plan',
    html: () => `<h3>Receipt</h3>
      <table>
        <tr><th scope="row">Consignment</th><td>1 parcel, ref. 41/78</td></tr>
        <tr><th scope="row">Address</th><td>Old Pier 4, custodian of case 41/78</td></tr>
        <tr><th scope="row">Delivered</th><td>Fri 12 Nov 1993, 06:40 actual time</td></tr>
        <tr><th scope="row">Received</th><td>Bodo Klee.</td></tr>
        <tr><th scope="row">Courier</th><td>M. Fink</td></tr>
      </table>`,
  },
  verlust: {
    title: 'Loss report',
    cls: 'plan',
    html: () => `<h3>Loss report</h3>
      <table>
        <tr><th scope="row">Reference</th><td>41/78</td></tr>
        <tr><th scope="row">Original incident</th><td>29 Dec 1978</td></tr>
        <tr><th scope="row">What happened</th><td>41 navigation-aid lamps, lost before receipt by Department IV</td></tr>
        <tr><th scope="row">Earlier entries</th><td>withdrawn</td></tr>
        <tr><th scope="row">Recorded</th><td>Fri 12 Nov 1993</td></tr>
        <tr><th scope="row">Signed</th><td>H. Quast</td></tr>
      </table>`,
  },
};
