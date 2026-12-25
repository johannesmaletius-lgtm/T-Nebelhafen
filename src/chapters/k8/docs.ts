import type { Doc } from '../../ui/docs';
import { STAMPS, stamp } from '../../ui/docs';

/** The NZ 4 stamp with an English description. */
export const NZ4 = stamp(STAMPS.nz4).replace(/aria-label="[^"]*"/, 'aria-label="Stamp: oval, double rim, NZ 4"');

const rows = (list: [string, string][]) => `<table>${list.map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('')}</table>`;

/** What the ink of the register has left on the sheet. */
const BLOT = `<h3>Changed: Thu 11 Nov, 20:00. T.</h3>
      ${rows([
        ['Umbrella, black', 'Collected, Thu 11 Nov, 17:20'],
        ['Glove, left', 'Handed in, Thu 11 Nov, 18:05'],
        ['Parcel, custodian of Department IV', '<b>Delivered, Fri 12 Nov, 00:15</b>'],
      ])}`;

export const docs: Record<string, Doc> = {
  board: {
    title: 'Night desk board',
    cls: 'plan',
    html: () => `<h3>Phoned in since midnight</h3>
      ${rows([
        ['Crates on the passenger list', 'Passenger list and cargo tags, both in the tray. Same 41 names, same order.'],
        ['41 people missing', "Caller had it from his sister. Nobody’s family has rung."],
        ['Henriette in at 22:35', "The captain’s log, written at the quay. Copy in the tray."],
        ['Somebody is covering up a loss', 'Would explain the papers. No paper says so.'],
        ["Harbour Office copied Klee’s signature", 'They borrowed the old form on 10 Nov. What happened to it next, nobody saw.'],
        ['Friday sold to Denmark', 'Man at the bus stop. Would like his name in the paper.'],
      ])}
      <p class="fein">Seen it on paper: Verified. Fits, but nobody can show it: Assumption. Somebody said so: Rumour. R. S.</p>`,
  },
  tray: {
    title: "The night’s copies",
    cls: 'plan',
    html: () => `<h3>For the Gazette, from B. Klee</h3>
      ${rows([
        ['Log of the ferry Henriette', 'Thu 11 Nov, 22:35. Tied up, Pier 2. Freight trip.'],
        ['Passenger list', '41 names. Each one also stands on a cargo tag.'],
        ['Custody, R-118', "Mr Klee’s resignation from custody of consignment 41/78, the delivery that was never completed. The signature is a copy of the one he gave on an older form, W-19 of 1987. Status: contested."],
      ])}
      <p class="fein">Copies. The originals are where they belong.</p>`,
  },
  blatt: {
    title: 'Blotting paper',
    cls: 'plan',
    html: () => `<div style="transform: scaleX(-1)">${BLOT}</div>
      <p class="fein">Every fresh line in the register was pressed dry with this sheet.</p>`,
  },
  blatt_mirror: {
    title: 'Blotting paper, in the dark window',
    cls: 'plan',
    html: () => `${BLOT}
      <p class="fein">The last line on the sheet is the entry for the parcel. The sheet was taken out on Thursday at 20:00.</p>`,
  },
  slip: {
    title: 'Receiving slip',
    cls: 'plan',
    html: () => `<h3>Radio Workshop, receiver 1</h3>
      ${rows([
        ['Received', 'Thu 11 Nov 1993, 21:10'],
        ['Sender', 'Harbour Office'],
        ['Message header', 'Fri 12 Nov, handover'],
      ])}
      <p>The first line is printed by the receiver. The other two are typed by whoever sends.</p><p class="fein">A. Voss</p>`,
  },
  layout: {
    title: 'Page one, dummy',
    cls: 'plan',
    html: () => `<h3>Page one</h3>
      ${rows([
        ['Top left', 'Weather. Clearing.'],
        ['Top right', '<b>empty</b>'],
        ['Foot of page', '<s>Harbour Office, closure notice: "Friday, 12 November is cancelled. All deliveries completed."</s> ?'],
      ])}
      <p class="fein">The question mark is in pencil. It has been gone over several times.</p>`,
  },
  notes: {
    title: "Ruth’s notebook",
    cls: 'plan',
    html: () => `<h3>What they saw</h3>
      ${rows([
        ['Schenk', 'Watched the boat reach the quay, 22:35. Nobody came off the passenger gangway.'],
        ['Boysen', 'A freight trip. Forty-one crates, no passengers.'],
        ['Matthes', 'Forty-one sealed crates came in. The one she saw opened held ice.'],
      ])}
      <p class="fein">Read back to each of them. One word changed. B. K.</p>`,
  },
  invoice: {
    title: 'Paid invoice',
    cls: 'plan',
    html: () => `<h3>H. Matthes, fish and ice</h3>
      ${rows([
        ['Customer', 'Harbour Office'],
        ['Goods', 'Block ice'],
        ['Ordered as', 'Cooling, general'],
        ['Paid', 'In full, November 1993'],
      ])}
      <p>Added by hand: "Same again next year, I expect."</p>`,
  },
  timetable: {
    title: 'Timetable',
    cls: 'plan',
    html: () => `<h3>Ferry "Henriette"</h3>
      <table>
        <tr><th scope="col">Day</th><th scope="col">Arrival</th></tr>
        <tr class="wichtig"><td>Thu 11 Nov</td><td><s>22:35</s> <span class="streifen">00:35</span></td></tr>
        <tr><td><s>Fri 12 Nov</s></td><td><s>22:35</s></td></tr>
        <tr><td>Sat 13 Nov</td><td>22:35</td></tr>
      </table>
      <p>The strip with 00:35 has started to peel. The printed time under it is easy to read.</p>`,
  },
  extract: {
    title: 'Certified extract',
    cls: 'plan',
    html: () => `<h3>Lost Property Office, register</h3>
      ${rows([
        ['Item', 'Parcel, tied, sealed'],
        ['Addressed to', 'Custodian, Department IV'],
        ['Status', 'Delivered, Fri 12 Nov, 00:15'],
        ['Signature of recipient', '&nbsp;'],
      ])}
      <div class="rot">${NZ4}</div>
      <p class="fein">Certified: this is what the register says. Whether it is true has not been examined. Tidemann</p>`,
  },
  proof: {
    title: 'Corrected proof',
    cls: 'plan',
    html: () => `<h3>Forty-one names, no passengers</h3>
      <p class="fein">Nebelhafen Gazette, Friday, 12 November 1993</p>
      <p>The Henriette tied up at 22:35 with forty-one crates, recorded as passengers. Three witnesses describe what each of them saw.</p>
      <p>Mr Klee’s resignation from custody of consignment 41/78 is contested.</p>
      <p>The Harbour Office states that all deliveries have been completed. Asked for a signed receipt, it referred to its records.</p>
      <p class="fein">Closure notice: on hold.</p>`,
  },
  appointment: {
    title: 'State inspection',
    cls: 'plan',
    html: () => `<h3>Fri 12 Nov 1993, 08:00</h3>
      <p>Outstanding consignment 41/78. Closure notice disputed; the audit requires original records and verified authority.</p>
      <p><b>Rules of procedure</b></p>
      <p>A notice is decided on last, when the records have been read.<br/>No record is opened before its recipient has signed for it.<br/>Nobody signs before his authority is established.</p>
      <p class="fein">Sommer</p>`,
  },
};
