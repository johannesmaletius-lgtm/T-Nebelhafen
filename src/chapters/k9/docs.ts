import type { Doc } from '../../ui/docs';

/** Fifteen years of pink copies. Only "tomorrow" stays the same, and it never comes. */
export interface Blatt { jahr: number; datum: string; laden: number; loeschen: number; vermerk: string }
export const BLAETTER: Blatt[] = ([
  ['14 Nov', 1353, 1319, 'Cargo dripping.'],
  ['12 Nov', 1351, 1316, 'Cargo dripping again.'],
  ['10 Nov', 1354, 1325, 'Deck clean. All by itself.'],
  ['16 Nov', 1350, 1307, 'Asked what’s in them.'],
  ['15 Nov', 1352, 1315, 'Asked again.'],
  ['13 Nov', 1354, 1318, 'Asked in writing.'],
  ['12 Nov', 1351, 1310, 'Reply: under review.'],
  ['11 Nov', 1353, 1322, 'Still under review.'],
  ['17 Nov', 1350, 1309, 'Seagull on a crate. Content.'],
  ['15 Nov', 1352, 1313, 'Mild autumn. Drips earlier.'],
  ['14 Nov', 1351, 1320, 'New crates, same old water.'],
  ['13 Nov', 1355, 1324, 'Does anybody read these?'],
  ['12 Nov', 1352, 1314, 'Apparently not.'],
  ['10 Nov', 1350, 1311, 'I’m keeping all of them.'],
  ['11 Nov', 1353, 1321, 'Sending the lot to Old Pier 4 today, by parcel.'],
] as const).map(([d, laden, loeschen, vermerk], i) => ({ jahr: 1979 + i, datum: `${d} ${1979 + i}`, laden, loeschen, vermerk }));

export const docs: Record<string, Doc> = {
  aushang: {
    title: 'Notice',
    cls: 'plan',
    html: () => `<h3>Notice R-118</h3>
      <p>Resignation of Mr Bodo Klee as custodian of case 41/78, effective</p>
      <p><b>at the close of Thursday 11 November 1993</b></p>
      <p class="fein">Signed B. Klee (copy). Contested on 11 Nov 1993, H. Jürgens, Personnel Office.</p>
      <p>Pinned beside it, P-118: B. Klee retired normally on 30 June 1993. He keeps custody of case 41/78 until it is closed.</p>
      <p class="fein">Forms for objections are kept by the porter.</p>`,
  },
  merkblatt: {
    title: 'Copying leaflet',
    cls: 'plan',
    html: () => `<h3>Objection, in triplicate</h3>
      <table>
        <tr><th scope="row">White, on top</th><td>Authority</td></tr>
        <tr><th scope="row">Yellow, middle</th><td>Store</td></tr>
        <tr><th scope="row">Pink, bottom</th><td>Ship</td></tr>
      </table>
      <p>One sheet of carbon paper between each two copies. Ink side down.</p>
      <p>Each copy has one empty section. One person from that house writes, and signs, only what they saw themselves.</p>
      <p class="fein">Please press firmly. Also in the figurative sense.</p>`,
  },
  durchschlag: {
    title: 'Pink copy',
    cls: 'plan k5-rosa',
    html: () => `<h3>Delivery note 41/78</h3><p class="fein">Third copy, for the ship</p>
      <table>
        <tr><th scope="row">Date</th><td>${BLAETTER[0]!.datum}</td></tr>
        <tr><th scope="row">Contents</th><td>41 crates, navigation-aid lamps</td></tr>
        <tr><th scope="row">Delivery</th><td>tomorrow</td></tr>
        <tr><th scope="row">Received by</th><td>&nbsp;</td></tr>
        <tr><th scope="row">Issued by</th><td>Harbour Office</td></tr>
      </table>
      <p>Fourteen more underneath.</p>`,
  },
  fahrplan: {
    title: 'Timetable',
    cls: 'plan',
    html: () => `<h3>Ferry Henriette</h3>
      <table>
        <tr><th scope="col">Day</th><th scope="col">Time</th></tr>
        <tr><td>Thu 11 Nov</td><td>22:35, arrival</td></tr>
        <tr class="wichtig"><td><s>Fri 12 Nov</s></td><td><s>09:00, departure</s></td></tr>
        <tr><td>Sat 13 Nov</td><td>09:00, departure</td></tr>
      </table>
      <p>The strip over the arrival time has come off. You can still see the glue.</p>`,
  },
  quittung: {
    title: 'Delivery receipt',
    cls: 'plan',
    html: () => `<h3>Receipt</h3>
      <table>
        <tr><th scope="row">Consignment</th><td>1 parcel, ref. 41/78</td></tr>
        <tr><th scope="row">Address</th><td>Old Pier 4, custodian of case 41/78</td></tr>
        <tr><th scope="row">Delivered</th><td>Fri 12 Nov 1993, 06:40 actual time<br/>(official display: Thu 30:40)</td></tr>
        <tr><th scope="row">Received</th><td>Bodo Klee.</td></tr>
        <tr><th scope="row">Courier</th><td>M. Fink</td></tr>
      </table>`,
  },
};
