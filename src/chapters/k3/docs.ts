import type { Doc } from '../../ui/docs';

const NAMEN: [string, number, string][] = [
  ['Bake, Jens', 14, 'steht lieber, breitbeinig'],
  ['Boje, Ingo', 8, 'rot, rundlich, nickt zu allem'],
  ['Feuer, Frieda', 41, 'hellwach, alle vier Sekunden'],
  ['Pricke, Wiebke', 22, 'sehr dünn, Haare in alle Richtungen'],
  ['Spiere, Lars', 29, 'lang, schmal, ganz in Rot'],
  ['Tonne, Grete', 3, 'grün, stämmig, oben flach'],
];
export const liste = () => `<h3>Passagierliste „Henriette“</h3>
  <table><tr><th scope="col">Name</th><th scope="col">Platz</th><th scope="col">Bemerkung</th></tr>
  ${NAMEN.map(([n, p, b]) => `<tr><td>${n}</td><td>${p}</td><td>${b}</td></tr>`).join('')}</table>
  <p class="fein">… und 35 weitere. Gepäck: keines. Begleitperson: keine.</p>`;

export const docs: Record<string, Doc> = {
  fahrplan: {
    title: 'Fahrplan',
    cls: 'plan',
    html: () => `<h3>Fähre „Henriette“</h3>
      <table>
        <tr><th scope="col">Do 11.11.</th><th scope="col"></th></tr>
        <tr><td>ab Süderholm</td><td>21:05</td></tr>
        <tr><td>Überfahrt</td><td>90 Minuten</td></tr>
        <tr class="wichtig"><td>an Nebelhafen</td><td><s>22:35</s> <span class="streifen">00:35</span></td></tr>
      </table>
      <p>Auch hier klebt ein frischer Streifen.</p>`,
  },
  hafenordnung: {
    title: 'Hafenordnung',
    cls: 'plan',
    html: () => `<h3>Hafenordnung, Abschnitt Ankunft</h3>
      <ol><li>Angekommen ist ein Schiff, sobald seine Ankunft über Lautsprecher ausgerufen wurde.</li>
      <li>Ausgerufen wird nur eine belegte Uhrzeit.</li>
      <li>Das Schiff selbst ist kein Beleg. Es ist ja noch nicht da.</li>
      <li>Im Zweifel gilt die Tide.</li></ol>`,
  },
  tariftafel: {
    title: 'Tariftafel',
    cls: 'plan',
    html: () => `<h3>Fahrpreise in DM</h3>
      <table>
        <tr><th scope="row">E</th><td>Erwachsene</td><td>12,30</td></tr>
        <tr><th scope="row">K</th><td>Kinder</td><td>6,20</td></tr>
        <tr><th scope="row">H</th><td>Hunde</td><td>4,20</td></tr>
        <tr><th scope="row">R</th><td>Fahrräder</td><td>5,40</td></tr>
        <tr><th scope="row">S</th><td>Stückgut, je Kiste</td><td>4,10</td></tr>
      </table>
      <p class="fein">Hunde und Fahrräder ohne Sitzplatz.</p>`,
  },
  liste: { title: 'Passagierliste', cls: 'plan k3-liste', html: liste },
  logbuch: {
    title: 'Logbuch',
    cls: 'plan',
    html: () => `<h3>Do 11. November 1993</h3>
      <table>
        <tr><td>21:05</td><td>Leinen los, Süderholm.</td></tr>
        <tr><td>22:35</td><td>Fest in Nebelhafen. Kräftiger Ruck, meine Schuld. Lack am Dalben.</td></tr>
        <tr><td>danach</td><td>Kein Eintrag. Laut Hafenamt bin ich noch nicht da.</td></tr>
      </table>
      <p class="fein">Gez. S. Boysen</p>`,
  },
};
