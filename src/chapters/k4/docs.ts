import type { Doc } from '../../ui/docs';

/** Zettel der Mappe: Jahre, Liefernummer, ersetzte Kisten. Zusammen decken die sieben von 41/78 alles außer der 17 ab. */
export const ZETTEL: { id: string; jahre: string; lieferung: string; ersetzt: number[] }[] = [
  { id: 'z79', jahre: '1979–80', lieferung: '41/78', ersetzt: [2, 9, 14, 21, 28, 33, 40] },
  { id: 'z83f', jahre: '1983', lieferung: '17/83', ersetzt: [5, 12, 17, 24, 31, 38] },
  { id: 'z81', jahre: '1981–82', lieferung: '41/78', ersetzt: [1, 6, 11, 19, 25, 30, 37] },
  { id: 'z85', jahre: '1985–86', lieferung: '41/78', ersetzt: [3, 8, 14, 22, 27, 34, 39] },
  { id: 'z83', jahre: '1983–84', lieferung: '41/78', ersetzt: [4, 10, 16, 20, 26, 32, 41] },
  { id: 'z87f', jahre: '1987', lieferung: '41/87', ersetzt: [3, 10, 17, 18, 29, 36] },
  { id: 'z87', jahre: '1987–88', lieferung: '41/78', ersetzt: [5, 12, 18, 23, 29, 35, 2] },
  { id: 'z91', jahre: '1991–92', lieferung: '41/78', ersetzt: [7, 15, 21, 31, 38, 24, 9] },
  { id: 'z89', jahre: '1989–90', lieferung: '41/78', ersetzt: [13, 36, 6, 28, 16, 33, 40] },
];
export const LISTE: Record<string, number> = { k8: 18, k23: 41, k35: 27 };

const pen = (d: string) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.5"/>`;
/** Kranstreifen: 41 gleiche Fahrten, dann eine, die oben endet. */
const strip = () => {
  let d = 'M4 70';
  for (let i = 0; i < 20; i++) d += ` h3 V26 h4 V70`;
  return `<svg viewBox="0 0 330 96" role="img" aria-label="Viele gleiche Zacken, danach eine einzelne Linie, die oben bleibt">${pen(d)}<g color="#97352e">${pen('M150 70 H236 V26 H300')}</g>
    <g font-size="12" fill="currentColor"><text x="4" y="90">22:50</text><text x="112" y="90">23:20</text><text x="222" y="90">24:50</text></g></svg>`;
};

export const docs: Record<string, Doc> = {
  frachtliste: {
    title: 'Frachtliste', cls: 'plan',
    html: () => `<h3>Lieferung 41/78, Frachtliste</h3><table>
      <tr><th scope="col">Kiste</th><th scope="col">Inhalt</th><th scope="col">Gewicht</th></tr>
      <tr><td>Nr. 7</td><td>1 Seezeichenlampe</td><td>36 kg</td></tr>
      <tr class="wichtig"><td>Nr. 8</td><td>1 Seezeichenlampe</td><td>${LISTE.k8} kg</td></tr>
      <tr class="wichtig"><td>Nr. 23</td><td>1 Seezeichenlampe</td><td>${LISTE.k23} kg</td></tr>
      <tr><td>Nr. 24</td><td>1 Seezeichenlampe</td><td>22 kg</td></tr>
      <tr class="wichtig"><td>Nr. 35</td><td>1 Seezeichenlampe</td><td>${LISTE.k35} kg</td></tr></table>
      <p class="fein">Jede Lampe ist eine Einzelanfertigung. Stand der Zustellung: laufend.</p>`,
  },
  entnahme: {
    title: 'Entnahmezettel', cls: 'plan',
    html: () => `<h3>Kühlraum, wer rein und raus</h3><table>
      <tr><td>Do 19:30</td><td>Kabeljau, 2 Kisten. H. M.</td></tr><tr><td>Do 22:55</td><td>41 Kisten Hafenamt, rein. H. M.</td></tr></table>
      <p class="fein">Wer sich nicht einträgt, war nicht drin.</p>`,
  },
  kranstreifen: {
    title: 'Kranstreifen', cls: 'plan',
    html: () => `<h3>Kran, Fahrten Do 11.11.</h3>${strip()}<table>
      <tr><td>Fahrt 1 bis 41</td><td>Schiff, Dachluke</td></tr>
      <tr class="wichtig"><td>Fahrt 42, 24:50 Uhr</td><td>Karte 1</td></tr></table>
      <p>Ab Dachluke: Seil 5 auf. 3 nach rechts. Ausleger 2 aus. Seil 1 ab.</p><p class="fein">Last abgesetzt: –</p>`,
  },
  anweisung: {
    title: 'Betriebsanweisung', cls: 'plan',
    html: () => `<h3>Drehkran, Bedienung</h3><ol><li>Je steiler der Ausleger, desto höher die Last und desto näher am Kran.</li><li>Vor dem Drehen Last anheben. Der Lichtmast gibt nicht nach.</li><li>Absetzen nur auf Boden, der trägt.</li></ol>
      <p class="fein">Punkt 3 ergänzt am 2. Januar 1979.</p>`,
  },
  eiszettel: {
    title: 'Frachtzettel im Eis', cls: 'plan k4-eis',
    html: () => `<h3>Lieferung 41/78</h3><p>Kiste 17<br/>1 Seezeichenlampe</p><p>Abgestellt: 29.12.1978, 11:55 Uhr,<br/>auf dem Eis vor dem Kran</p><p class="hand">Angeordnet: H. Quast, Anwärter</p><p class="fein">Kopierstift. Die Buchstaben laufen an den Rändern blau aus.</p>`,
  },
  foto: {
    title: 'Schneefoto', cls: 'k4-foto',
    html: () => `<svg viewBox="0 0 320 210" role="img" aria-label="Schwarzweißfoto: ein junger Mann vor vielen Kisten im Schnee, dahinter ein Kran">
      <rect width="320" height="210" fill="#b9bcbd"/><path d="M0 96 L70 78 150 92 230 74 320 90 V120 H0Z" fill="#8e9496"/><rect y="112" width="320" height="98" fill="#eef0ee"/>
      <g fill="none" stroke="#3b4146" stroke-width="5"><path d="M262 118 V52 M262 58 L176 22 M262 80 L176 22 M176 22 V60"/></g>
      <g fill="#6b6f70">${Array.from({ length: 14 }, (_, i) => `<rect x="${112 + (i % 7) * 22}" y="${118 + Math.floor(i / 7) * 18}" width="18" height="14"/>`).join('')}</g>
      <g fill="#3b4146"><rect x="14" y="150" width="12" height="26" rx="3"/><rect x="44" y="166" width="13" height="28" rx="3"/><path d="M58 206 c0-34 8-48 24-48 s24 14 24 48Z"/><rect x="66" y="126" width="32" height="13" rx="4"/></g><circle cx="82" cy="146" r="12" fill="#dcd8d2"/>
      <g fill="#fff">${Array.from({ length: 34 }, (_, i) => `<circle cx="${(i * 73) % 320}" cy="${(i * 47) % 210}" r="${1 + (i % 3) * 0.7}"/>`).join('')}</g></svg>
      <p class="hand">29.12.1978, 11:55 Uhr. Alles da!</p>`,
  },
};
