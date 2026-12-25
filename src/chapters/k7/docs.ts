import type { Doc } from '../../ui/docs';

const row = (th: string, td: string) => `<tr><th scope="row">${th}</th><td>${td}</td></tr>`;

export const docs: Record<string, Doc> = {
  letterhead: {
    title: 'Maintenance Certificate 23-b', cls: 'plan',
    html: () => `<h3>Department IV, Navigation Aids</h3>
      <p>Maintenance Certificate 23-b, issued 11 November 1993. Approved: Klee.</p>
      <p class="fein">Small print at the foot of the sheet, unchanged since 1974:</p>
      <p>Records before 1980: Dispatch Office, Pier 2.<br/>Harbour Inspector W. Nissen.</p>
      <p class="fein">Please knock and state the case number.</p>`,
  },
  dockets: {
    title: 'Storage dockets', cls: 'plan',
    html: () => `<h3>Fish Hall, annual storage dockets</h3>
      <table>
        <tr><th scope="col">Year</th><th scope="col">Reference</th><th scope="col">Items</th><th scope="col">Delivery</th></tr>
        <tr><td>1979</td><td>41/78</td><td>41 crates</td><td>pending</td></tr>
        <tr><td>1987</td><td>41/78</td><td>41 crates</td><td>pending</td></tr>
        <tr><td>1993</td><td>41/78</td><td>41 crates</td><td>pending</td></tr>
      </table>
      <p>Received every November. Shelf paid by the Harbour Office.</p>
      <p class="fein">Contents as stated by the sender. Not checked. H. M.</p>`,
  },
  invoice: {
    title: 'Ice invoice 1993', cls: 'plan',
    html: () => `<h3>H. Matthes, Fish and Ice</h3>
      <table>${row('Goods', 'Block ice, clear')}${row('Quantity', '41 blocks of 33 kg')}${row('Customer', 'Harbour Office')}${row('Status', 'Paid')}</table>
      <p class="fein">Purpose: (left blank)</p>`,
  },
  log78: {
    title: 'Quay log, 29 December 1978', cls: 'plan',
    html: () => `<h3>Quay log, 29 Dec 1978</h3>
      <p><b>Entry 1, morning.</b> 41 crates of navigation-aid lamps received by harbour. Onward delivery to Department IV outstanding.<br/><small>Entered by the quay clerk. Read: W. Nissen, 30 Dec.</small></p>
      <p><b>Entry 2, afternoon.</b> Incident. Transfer to Department IV failed after the morning receipt. Contents not received there.<br/><small>Entered by the quay clerk. Read: W. Nissen, 30 Dec.</small></p>
      <p><b>Entry 3, after the incident.</b> One crate recovered, label 17, empty. Contents not recovered. Inspection not completed. Time: (blank).<br/><small>Seen and signed: W. Nissen.</small></p>`,
  },
  memos: {
    title: 'Office post', cls: 'plan',
    html: () => `<h3>Memorandum, 29 Dec 1978</h3>
      <p>With reference to entry 2 of today’s quay log: the afternoon of 29 December is cancelled owing to snow, effective from noon.</p>
      <p class="fein">Time of issue: (blank). For the Harbour Office: (stamp only)</p>
      <h3>Storage docket 1979, copy</h3>
      <p>Consignment 41/78. 41 crates. Carried forward from 1978. Delivery: pending.</p>
      <p class="fein">Clipped behind it: a coffee ring and a drawing of a buoy.</p>`,
  },
  weather: {
    title: 'Weather sheet', cls: 'plan',
    html: () => `<h3>Weather sheet, 29 Dec 1978</h3>
      <table>${row('Morning', 'Snow, wind north-east 6')}${row('Noon', 'Heavy snow, drifting')}${row('Afternoon', 'Overflow quay under ice, closed to vehicles')}${row('Evening', 'Observer went home')}</table>`,
  },
  rulebook: {
    title: 'Dispatch rule book', cls: 'plan',
    html: () => `<h3>Dispatch rules, section 3</h3>
      <p>Every delivery is written once, in three copies.</p>
      <ol><li>One copy stays with the authority that answers for the delivery.</li><li>One copy stays with the store, beside the goods.</li><li>One copy travels with the ship and remains on board.</li></ol>
      <p>All copies refer to the same consignment. A ring is printed across the three corners; each copy carries one third.</p>
      <p><b>A delivery is complete only upon the authorised recipient’s signature.</b></p>`,
  },
  timetable: {
    title: 'Timetable', cls: 'plan',
    html: () => `<h3>Ferry “Henriette”</h3>
      <table>
        <tr><th scope="col">Day</th><th scope="col">Departure</th></tr>
        <tr><td>Thu 11 Nov</td><td>arrived 22:35</td></tr>
        <tr><td><s>Fri 12 Nov</s></td><td><s>9:00</s></td></tr>
        <tr><td>Sat 13 Nov</td><td>9:00</td></tr>
      </table>
      <p class="fein">In pencil: “I’ll be ready at nine either way. S. B.”</p>`,
  },
};
