import { STAMPS, stamp, type Doc } from '../../ui/docs';

const row = (time: string, text: string) => `<tr><th scope="row">${time}</th><td>${text}</td></tr>`;
const TOP = row('21:10', 'Message TRANSFER. Date in the header set by hand: FRI. Local clock: Thu.');
const BOTTOM = `<table class="k6-tab">${row('23:45', 'Town Hall display overridden by hand. Thursday continued.')}</table>
      <p>Authorisation:</p>
      <div class="rot">${stamp(STAMPS.nz4)}</div>
      <p class="fein">Name of operator: “See stamp.”</p>`;
const HEAD = '<h3>Manual entries, Thu 11 Nov 1993</h3>';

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
    title: 'The message and the receiver’s log',
    cls: 'plan',
    html: () => `<h3>The message, as sent</h3>
      <table class="k6-tab">
        <tr><th scope="row">Header</th><td>FRI</td></tr>
        <tr><th scope="row">Text</th><td>TRANSFER</td></tr>
        <tr><th scope="row">From</th><td>Harbour Office</td></tr>
      </table>
      <h3>The receiver’s own log</h3>
      <table class="k6-tab">
        <tr><th scope="row">Received</th><td>Thu 11 Nov, 21:10</td></tr>
        <tr><th scope="row">Signal</th><td>steady</td></tr>
      </table>
      <p class="fein">The header is the top line of a message. The sender fills it in. The log is written by the receiver’s own clock.</p>`,
  },
  handbuch: {
    title: 'Relay manual, page 4',
    cls: 'plan',
    html: () => `<h3>Where does the date in the header come from?</h3>
      <table class="k6-tab">
        <tr><th scope="row">LOCAL</th><td>The header copies the clock of the sending station.</td></tr>
        <tr><th scope="row">SCHEDULE</th><td>The header copies the official rota.</td></tr>
        <tr><th scope="row">MANUAL</th><td>The header says whatever somebody has set by hand.</td></tr>
      </table>
      <p>The receiving station prints its own time of receipt. It does not believe the header, and neither should you.</p>
      <p class="fein">Scratched in with a dry pen, and dark brown from spilt tea: Change one thing at a time. E. B.</p>`,
  },
  codetafel: {
    title: 'Code table, relay station',
    cls: 'plan',
    html: () => `<h3>How the log sheets are filed</h3>
      <p>Outer ring: <b>source</b> of the date. Middle ring: <b>shift</b> in which the message really went through. Inner ring: day in the <b>header</b>.</p>
      <table class="k6-tab">
        <tr><th scope="row">DAY</th><td>06:00 to 14:00</td></tr>
        <tr><th scope="row">LATE</th><td>14:00 to 22:00</td></tr>
        <tr><th scope="row">NIGHT</th><td>22:00 to 06:00</td></tr>
      </table>
      <p>If header and local clock disagree, the source cannot have been LOCAL.</p>
      <p class="fein">The source selector on the wall keeps its last setting. Please look before you ask.</p>`,
  },
  unten: {
    title: 'Log sheet, bottom half',
    cls: 'plan',
    html: () => `<p class="fein">The top edge is torn. Whatever was above it is missing.</p>
      ${BOTTOM}`,
  },
  oben: {
    title: 'Log sheet, top half',
    cls: 'plan',
    html: () => `${HEAD}
      <table class="k6-tab">${TOP}</table>
      <p class="fein">Scratched in by a dry pen, brown with tea. The bottom edge is torn.</p>`,
  },
  protokoll: {
    title: 'Log sheet, relay station',
    cls: 'plan',
    html: () => `${HEAD}
      <table class="k6-tab">${TOP}</table>
      <p class="fein">Up to here the pen was dry.</p>
      ${BOTTOM}`,
  },
  rota: {
    title: 'Official rota',
    cls: 'plan',
    html: () => `<h3>Harbour and Public Order Office</h3>
      <p>Thursday 11 November is continued for the purposes of account closing.</p>
      <table class="k6-tab">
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
      <p><b>Old wheel:</b> a day has 24 hours. Then the display drops to the next weekday.</p>
      <p><b>New wheel:</b> extended accounting day, 32 hours. Next listed weekday: Saturday. Friday plate removed.</p>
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
      <table class="k6-tab">
        <tr><th scope="row">Normal-day wheel</th><td>24 divisions. Retained.</td></tr>
        <tr><th scope="row">Extended-day wheel</th><td>32 divisions. Installed.</td></tr>
        <tr><th scope="row">FRI plate</th><td>Removed from display for archived storage. <b>Lost Property, R-11.</b></td></tr>
      </table>
      <p class="fein">Nothing touched. Nothing turned.</p>`,
  },
};
