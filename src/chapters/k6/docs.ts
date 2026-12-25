import { STAMPS, stamp, type Doc } from '../../ui/docs';

export const docs: Record<string, Doc> = {
  wandkarte: {
    title: 'Card on the wall',
    cls: 'plan',
    html: () => `<h3>Receiver faults</h3>
      <p>Report to: <b>E. Böhm</b>, maintenance</p>
      <p>Office hours: until the fault is found.</p>
      <p>After hours: Harbour Row 3, <b>first floor</b>. Knock on the pipe, twice short, once long.</p>
      <p class="fein">As of January 1980</p>`,
  },
  empfang: {
    title: 'Receipt tape',
    cls: 'plan',
    html: () => `<h3>Receipt tape, Radio Workshop</h3>
      <table>
        <tr><th scope="row">Received</th><td>Thu 11 Nov, 21:10</td></tr>
        <tr><th scope="row">Header</th><td>FRI / TRANSFER</td></tr>
        <tr><th scope="row">From</th><td>Harbour Office</td></tr>
      </table>
      <p class="fein">“Received” is printed by the receiver. “Header” is printed as sent.</p>`,
  },
  handbuch: {
    title: 'Relay manual, page 4',
    cls: 'plan',
    html: () => `<h3>Where does the date in the header come from?</h3>
      <table>
        <tr><th scope="row">LOCAL</th><td>The header copies the clock of the sending station.</td></tr>
        <tr><th scope="row">SCHEDULE</th><td>The header copies the official rota.</td></tr>
        <tr><th scope="row">MANUAL</th><td>The header says whatever somebody has set by hand.</td></tr>
      </table>
      <p>The receiving station prints its own time of receipt. It does not believe the header, and neither should you.</p>
      <p class="fein">In pencil: Change one thing at a time. E. B.</p>`,
  },
  codetafel: {
    title: 'Code table, relay station',
    cls: 'plan',
    html: () => `<h3>How the sheets are filed</h3>
      <p>Outer ring: <b>source</b> of the date. Middle ring: <b>shift</b> in which the message really went through. Inner ring: day in the <b>header</b>.</p>
      <table>
        <tr><th scope="row">DAY</th><td>06:00 to 14:00</td></tr>
        <tr><th scope="row">LATE</th><td>14:00 to 22:00</td></tr>
        <tr><th scope="row">NIGHT</th><td>22:00 to 06:00</td></tr>
      </table>
      <p>If header and local clock disagree, the source cannot have been LOCAL.</p>
      <p class="fein">The selector keeps its last setting. Please look before you ask.</p>`,
  },
  protokoll: {
    title: 'Override log, relay station',
    cls: 'plan',
    html: () => `<h3>Manual entries, Thu 11 Nov 1993</h3>
      <table>
        <tr><th scope="row">21:10</th><td>Header set by hand: FRI. Message: TRANSFER. Local clock: Thu.</td></tr>
        <tr><th scope="row">23:45</th><td>Manual display override. Thursday continued.</td></tr>
      </table>
      <p>Authorisation:</p>
      <div class="rot">${stamp(STAMPS.nz4)}</div>
      <p class="fein">Name of operator: “See stamp.”</p>`,
  },
  rota: {
    title: 'Official rota',
    cls: 'plan',
    html: () => `<h3>Harbour and Public Order Office</h3>
      <p>Thursday 11 November is continued for the purposes of account closing.</p>
      <table>
        <tr><th scope="row">24:20</th><td>Porter: first round</td></tr>
        <tr><th scope="row">25:10</th><td>Pier 2: lights out</td></tr>
        <tr><th scope="row">26:30</th><td>Fish Hall: cold store check</td></tr>
        <tr><th scope="row">28:20</th><td>Porter: second round, quietly</td></tr>
      </table>
      <p>The entry for Friday is omitted.</p>
      <p class="fein">Employees who feel tired are reminded that it is still Thursday.</p>`,
  },
  inventar: {
    title: 'Inventory sheet, clock loft',
    cls: 'plan',
    html: () => `<h3>Weekday display</h3>
      <p><b>Old:</b> Day definition 24 hours. A complete day advances the display to the next weekday.</p>
      <p><b>New:</b> Extended accounting day, 32 hours. Next listed weekday: Saturday. Friday plate removed.</p>
      <p>All parts are to be tagged. Nothing is to be thrown away.</p>
      <p class="fein">Tags have come off in the damp and are in the tin.</p>`,
  },
  vermerk: {
    title: 'Edda’s inspection note',
    cls: 'plan',
    html: () => `<h3>Inspection, weekday display</h3>
      <p>I maintained this display from 1961 to 1986. I request that it be looked at.</p>
      <p>Looked at. Hands stay in pockets.</p>
      <p class="hand">E. Böhm</p>
      <p class="fein">Only valid together with a maintenance certificate.</p>`,
  },
  karte: {
    title: 'Copy of the loft inventory',
    cls: 'plan',
    html: () => `<h3>Clock loft, in Mara’s handwriting</h3>
      <table>
        <tr><th scope="row">Normal-day wheel</th><td>24 labelled divisions. Retained.</td></tr>
        <tr><th scope="row">Extended-day wheel</th><td>32 divisions. Installed.</td></tr>
        <tr><th scope="row">FRI plate</th><td>Removed from display for archived storage. <b>Lost Property, R-11.</b></td></tr>
      </table>
      <p class="fein">Nothing touched. Nothing turned.</p>`,
  },
};
