import type { Doc } from '../../ui/docs';

/** Zettel der Mappe: Jahre, Liefernummer, ersetzte Kisten. Zusammen decken die drei von 41/78 alles außer der 17 ab. */
export const ZETTEL: { id: string; jahre: string; lieferung: string; ersetzt: number[] }[] = [
  { id: 'z79', jahre: '1979–83', lieferung: '41/78', ersetzt: [1, 2, 6, 9, 11, 14, 19, 21, 25, 28, 30, 33, 37, 40] },
  { id: 'z83f', jahre: '1983', lieferung: '17/83', ersetzt: [5, 12, 17, 24, 31, 38] },
  { id: 'z84', jahre: '1984–88', lieferung: '41/78', ersetzt: [2, 3, 4, 8, 10, 14, 16, 20, 22, 26, 27, 32, 34, 39, 41] },
  { id: 'z89', jahre: '1989–92', lieferung: '41/78', ersetzt: [5, 7, 12, 13, 15, 18, 23, 24, 28, 29, 31, 35, 36, 38, 40] },
];
export const LISTE: Record<string, number> = { k8: 18, k23: 41, k35: 27 };

/** Removable hall trays are not part of the freight. The crate weights remain canonical. */
export const SCALE_TARES = { k8: 4, k23: 8, k35: 6 } as const;
export type Sample = keyof typeof SCALE_TARES;
export const SCALE_WEIGHTS = [20, 10, 8, 5, 4, 2, 1] as const;
export const CRATE_WEIGHT = 33;
export const scaleGross = (id: Sample, crate = CRATE_WEIGHT) => crate + SCALE_TARES[id];
export const scaleObservation = (id: Sample, brass: number) => brass === scaleGross(id) ? 'level' : brass < scaleGross(id) ? 'crate' : 'brass';
export const scalePredictionsAgree = (crate: number, p8: number, p35: number) => p8 === scaleGross('k8', crate) && p35 === scaleGross('k35', crate);


const pen = (d: string) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.5"/>`;
/** Kranstreifen: 41 gleiche Fahrten, dann eine, die oben endet. */
const strip = () => {
  let d = 'M4 70';
  for (let i = 0; i < 20; i++) d += ` h3 V26 h4 V70`;
  return `<svg viewBox="0 0 330 96" role="img" aria-label="Many identical spikes, then a single line that stays up">${pen(d)}<g color="#97352e">${pen('M150 70 H236 V26 H300')}</g>
    <g font-size="12" fill="currentColor"><text x="4" y="90">22:50</text><text x="112" y="90">23:20</text><text x="222" y="90">24:50</text></g></svg>`;
};

export const docs: Record<string, Doc> = {
  frachtliste: {
    title: 'Freight Manifest', cls: 'plan',
    html: () => `<h3>Consignment 41/78, Freight Manifest</h3><table>
      <tr><th scope="col">Crate</th><th scope="col">Contents</th><th scope="col">Crate weight</th></tr>
      <tr><td>No. 7</td><td>1 navigation-aid lamp</td><td>36 kg</td></tr>
      <tr class="wichtig"><td>No. 8</td><td>1 navigation-aid lamp</td><td>${LISTE.k8} kg</td></tr>
      <tr class="wichtig"><td>No. 23</td><td>1 navigation-aid lamp</td><td>${LISTE.k23} kg</td></tr>
      <tr><td>No. 24</td><td>1 navigation-aid lamp</td><td>22 kg</td></tr>
      <tr class="wichtig"><td>No. 35</td><td>1 navigation-aid lamp</td><td>${LISTE.k35} kg</td></tr></table>
      <p class="fein">Declared weights exclude the Fish Hall’s removable weighing trays. Every lamp was made individually. Status: in delivery.</p>`,
  },
  entnahme: {
    title: 'Sign-In Slip', cls: 'plan',
    html: () => `<h3>Cold store, who went in and out</h3><table>
      <tr><td>Thu 19:30</td><td>Cod, 2 crates. H. M.</td></tr><tr><td>Thu 22:55</td><td>41 crates, Harbour Office, in. H. M.</td></tr></table>
      <p class="fein">Everybody signs in. No exceptions.</p>`,
  },
  kranstreifen: {
    title: 'Crane Strip', cls: 'plan',
    html: () => `<h3>Crane, trips on Thu 11 Nov</h3>${strip()}<table>
      <tr><td>Trips 1 to 41</td><td>quay to roof hatch</td></tr>
      <tr class="wichtig"><td>Trip 42, 24:50</td><td>card 1</td></tr></table>
      <p>From the roof hatch: rope up 5. Turn right 3. Jib out 2. Rope down 1.</p><p class="fein">Load set down: –</p>`,
  },
  anweisung: {
    title: 'Operating Instructions', cls: 'plan',
    html: () => `<h3>Slewing crane, operation</h3><ol><li>The steeper the jib, the higher the load and the closer it is to the crane.</li><li>Raise the load before turning. The lamp post will not give way.</li><li>Set loads down only on ground that will bear them.</li></ol>
      <p class="fein">Point 3 added on 2 January 1979.</p>`,
  },
  eiszettel: {
    title: 'Freight Slip from 1978', cls: 'plan k4-eis',
    html: () => `<h3>Consignment 41/78</h3><p>Crate 17<br/>1 navigation-aid lamp</p><p>29 Dec 1978, 11:55<br/>Status: in delivery</p><p class="hand">Entered by: H. Quast, trainee</p><p class="fein">Written in indelible pencil. Still dry, and every word is legible.</p>`,
  },
  foto: {
    title: 'Snow Photo', cls: 'k4-foto',
    html: () => `<svg viewBox="0 0 320 210" role="img" aria-label="Black and white photo: a young man in front of a lot of crates in the snow, with a crane behind them">
      <rect width="320" height="210" fill="#b9bcbd"/><path d="M0 96 L70 78 150 92 230 74 320 90 V120 H0Z" fill="#8e9496"/><rect y="112" width="320" height="98" fill="#eef0ee"/>
      <g fill="none" stroke="#3b4146" stroke-width="5"><path d="M262 118 V52 M262 58 L176 22 M262 80 L176 22 M176 22 V60"/></g>
      <g fill="#6b6f70">${Array.from({ length: 14 }, (_, i) => `<rect x="${112 + (i % 7) * 22}" y="${118 + Math.floor(i / 7) * 18}" width="18" height="14"/>`).join('')}</g>
      <g fill="#3b4146"><rect x="14" y="150" width="12" height="26" rx="3"/><rect x="44" y="166" width="13" height="28" rx="3"/><path d="M58 206 c0-34 8-48 24-48 s24 14 24 48Z"/><rect x="66" y="126" width="32" height="13" rx="4"/></g><circle cx="82" cy="146" r="12" fill="#dcd8d2"/>
      <g fill="#fff">${Array.from({ length: 34 }, (_, i) => `<circle cx="${(i * 73) % 320}" cy="${(i * 47) % 210}" r="${1 + (i % 3) * 0.7}"/>`).join('')}</g></svg>
      <p class="hand">29 Dec 1978, 11:55. All here!</p>`,
  },
};
