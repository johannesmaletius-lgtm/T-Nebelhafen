import type { Doc } from '../../ui/docs';

const NAMEN: [string, number, string][] = [
  ['Barrel, Greta', 3, 'green, stocky, flat on top'],
  ['Beacon, Jens', 14, 'prefers to stand, legs wide apart'],
  ['Buoy, Ingo', 8, 'red, round, nods at everything'],
  ['Light, Eva', 41, 'wide awake, every four seconds'],
  ['Spar, Anders', 29, 'tall, narrow, all in red'],
  ['Stake, Lotte', 22, 'very thin, hair in all directions'],
];
export const liste = () => `<h3>Passenger List, “Henriette”</h3>
  <table><tr><th scope="col">Name</th><th scope="col">Seat</th><th scope="col">Remarks</th></tr>
  ${NAMEN.map(([n, p, b]) => `<tr><td>${n}</td><td>${p}</td><td>${b}</td></tr>`).join('')}</table>
  <p class="fein">… and 35 others. Luggage: none. Accompanied by: nobody.</p>`;

export const docs: Record<string, Doc> = {
  fahrplan: {
    title: 'Timetable',
    cls: 'plan',
    html: () => `<h3>Ferry “Henriette”</h3>
      <table>
        <tr><th scope="col">Thu 11 Nov</th><th scope="col"></th></tr>
        <tr><td>Departs Süderholm</td><td>21:05</td></tr>
        <tr><td>Crossing time</td><td>90 minutes</td></tr>
        <tr class="wichtig"><td>Arrives Nebelhafen</td><td><s>22:35</s> <span class="streifen">00:35</span></td></tr>
      </table>
      <p>There’s a fresh strip of paper stuck on this one, too.</p>`,
  },
  hafenordnung: {
    title: 'Harbour Regulations',
    cls: 'plan',
    html: () => `<h3>Harbour Regulations, Section: Arrival</h3>
      <ol><li>A ship has arrived once her arrival has been announced over the loudspeaker.</li>
      <li>The announcement names the ship, the fact and the time, in that order. The time must be proved.</li>
      <li>The ship herself is not evidence. She isn’t here yet.</li>
      <li>In case of doubt, the tide decides.</li></ol>`,
  },
  tariftafel: {
    title: 'Fare Board',
    cls: 'plan',
    html: () => `<h3>Fares in DM</h3>
      <table>
        <tr><th scope="row">A</th><td>Adults</td><td>12.30</td></tr>
        <tr><th scope="row">C</th><td>Children</td><td>6.20</td></tr>
        <tr><th scope="row">D</th><td>Dogs</td><td>4.20</td></tr>
        <tr><th scope="row">B</th><td>Bicycles</td><td>5.40</td></tr>
        <tr><th scope="row">S</th><td>Single crate, freight</td><td>4.10</td></tr>
      </table>
      <p class="fein">Dogs and bicycles travel without a seat.</p>`,
  },
  liste: { title: 'Passenger List', cls: 'plan k3-liste', html: liste },
  logbuch: {
    title: 'Log',
    cls: 'plan',
    html: () => `<h3>Thu 11 November 1993</h3>
      <table>
        <tr><td>21:05</td><td>Cast off, Süderholm.</td></tr>
        <tr><td>22:35</td><td>Tied up at Nebelhafen. Good hard jolt, my fault. Paint on the mooring post.</td></tr>
        <tr><td>after that</td><td>No entry. According to the Harbour Office I’m not here yet.</td></tr>
      </table>
      <p class="fein">Signed: S. Boysen</p>`,
  },
};
