import type { Doc } from '../../ui/docs';
import { GESCHOSS, STOCK, ZIMMER } from './zimmer';

const zeilen = () => STOCK.map((s) => `<tr><th scope="rowgroup" colspan="2">${GESCHOSS[s]}</th></tr>` +
  Object.entries(ZIMMER).filter(([n]) => n[0] === s).map(([n, t]) => `<tr><td>${n}</td><td>${n === '21' ? `<s>${t}</s>` : t}</td></tr>`).join('')).join('');

/** B unsicher, K wechselhaft, Strich nach Laune. Der Punkt ist auf echten Unterschriften immer da. */
export interface Hand { dreh: number; b: number; k: number; strich: boolean; punkt: boolean }
export const ECHT: [monat: string, hand: Hand][] = [
  ['Januar', { dreh: -3, b: 0, k: 0, strich: true, punkt: true }],
  ['Februar', { dreh: 1, b: 1, k: 1, strich: false, punkt: true }],
  ['März', { dreh: -5, b: 0, k: 1, strich: true, punkt: true }],
  ['April', { dreh: -1, b: 1, k: 0, strich: false, punkt: true }],
];
export const FALSCH: Hand = { dreh: -3, b: 0, k: 0, strich: true, punkt: false };

/** Schriftzug „Bodo Klee“ in einem Feld von 230×70, von Hand als Linien gesetzt. */
export function schrift(h: Hand): string {
  const B = h.b
    ? 'M22 52 C20 38 22 22 27 12 M20 18 C30 4 48 8 42 20 C39 27 32 29 28 30 C42 26 52 34 45 45 C39 54 26 54 21 48'
    : 'M24 52 C22 38 24 24 28 14 M18 24 C22 6 46 6 43 19 C41 27 34 29 29 30 C44 28 49 38 42 47 C36 54 27 52 23 47';
  const odo = 'M58 37 C50 35 48 50 56 50 C64 50 65 38 58 37 C62 41 66 40 69 38 M80 38 C72 35 68 50 76 50 C82 50 85 40 88 14 C86 30 83 48 90 50 C94 50 95 46 97 42 M103 37 C95 36 94 50 101 50 C109 50 110 38 103 37 C107 41 112 40 115 38';
  const K = h.k
    ? 'M134 10 C132 26 130 40 128 53 M158 8 C148 20 140 27 132 32 C142 32 150 42 160 53'
    : 'M132 16 C131 28 130 40 128 52 M154 15 C147 23 140 28 132 32 C141 33 148 42 159 50';
  const lee = 'M160 50 C168 44 176 24 172 14 C167 12 165 40 168 48 C171 53 178 48 180 44 C188 42 188 35 183 36 C177 38 177 50 185 50 C191 50 195 46 197 44 C205 42 205 35 200 36 C194 38 194 50 202 50 C206 50 209 48 211 46';
  return `<g class="schrift" transform="rotate(${h.dreh} 115 35)"><path d="${B} ${odo} ${K} ${lee}"/>${h.strich ? '<path d="M40 63 C90 57 150 59 196 61"/>' : ''}${h.punkt ? '<circle cx="219" cy="49" r="2.6"/>' : ''}</g>`;
}
const zeichen = (h: Hand) => `<svg class="k2-zug" viewBox="0 0 230 70" role="img" aria-label="Unterschrift Bodo Klee${h.punkt ? ', dahinter ein Punkt' : ''}">${schrift(h)}</svg>`;

export const docs: Record<string, Doc> = {
  wegweiser: {
    title: 'Wegweiser',
    cls: 'k2-eng',
    html: () => `<h3>Rathaus Nebelhafen</h3><table>${zeilen()}</table><p class="fein">Erste Ziffer: Geschoss, von unten gezählt. Zweite Ziffer: Fenster, gezählt vom Hafen her.</p>`,
  },
  glaskasten: {
    title: 'Aushänge',
    cls: 'k2-eng',
    html: () => `<h3>Umzug</h3><p>Registratur und Poststelle haben im April die Zimmer getauscht. Die Schilder bleiben aus Kostengründen hängen.</p>
      <h3>Freitag</h3><p>Der Freitag, 12. November, findet nicht statt. Einwände bitte am Freitag einreichen.</p>
      <h3>Fundsache</h3><p>Gefunden: ein Schlüssel. Er passt nirgends. Bitte melden, wer eine Tür vermisst.</p>`,
  },
  hausordnung: {
    title: 'Hausordnung',
    cls: 'k2-eng',
    html: () => `<h3>Hausordnung, Auszug</h3><ol>
      <li>Ein Laufzettel geht durch jeden Flur nur einmal.</li>
      <li>Die Registratur vermerkt nur, was eine Nummer hat.</li>
      <li>Nummern vergibt die Poststelle.</li>
      <li>Siegel löst die Hausverwaltung. Sie zeichnet zuletzt.</li>
      <li>Wer an der Kasse vorbeikommt, zahlt.</li>
      <li>Wer an der Personalstelle vorbeikommt, wird erfasst.</li></ol>
      <p class="fein">Das Rennen ist untersagt. Das Verweilen auch.</p>`,
  },
  anschluss: {
    title: 'Anschlussliste',
    cls: 'plan',
    html: () => `<h3>Anschlussliste</h3><table>
      <tr><td>Fernschreiber</td><td>Zeitstelle</td></tr>
      <tr><td>Gebläse Rohrpost</td><td>Poststelle</td></tr>
      <tr><td>Paternoster</td><td>Hausverwaltung</td></tr></table>
      <p class="fein">Zimmer: siehe Wegweiser. Umzüge: siehe Glaskasten.</p>`,
  },
  merkblatt: {
    title: 'Merkblatt 7',
    cls: 'plan',
    html: () => `<h3>Merkblatt 7: Heißgetränke</h3><ol><li>Tee wird mit 90 Grad aufgegossen.</li><li>In beheizten Diensträumen verliert eine Tasse alle fünf Minuten vier Grad.</li><li>Unter 50 Grad gilt der Tee als Vorgang.</li></ol>`,
  },
  kalender_amt: {
    title: 'Terminkalender',
    cls: 'plan',
    html: () => `<h3>Dezember 1993</h3><table>
      <tr><td>Fr 24.</td><td>geschlossen</td></tr><tr><td>Mo 27.</td><td>Ablage</td></tr>
      <tr class="wichtig"><td>Mi 29.</td><td>41/78 verlängern, wie jedes Jahr. Zum 15. Mal.</td></tr>
      <tr><td>Do 30.</td><td>–</td></tr><tr><td>Fr 31.</td><td>Jahr abschließen</td></tr></table>`,
  },
  kalender_leicht: {
    title: 'Terminkalender',
    cls: 'plan',
    html: () => `<h3>Dezember 1993</h3><table>
      <tr><td>Mo 27.</td><td>Ablage</td></tr>
      <tr class="wichtig"><td>Mi 29.</td><td>41/78 verlängern, wie jedes Jahr. Seit dem 29.12.78.</td></tr>
      <tr><td>Fr 31.</td><td>Jahr abschließen</td></tr></table>`,
  },
  akte: {
    title: 'Lieferakte 41/78',
    cls: 'plan',
    html: () => `<h3>Lieferung 41/78</h3><table><tr><td>Empfänger</td><td>Abteilung IV</td></tr><tr><td>Inhalt</td><td>siehe Schiffspapiere</td></tr><tr><td>Stand</td><td>in Zustellung</td></tr><tr><td>Verlängert</td><td>15 Mal, jeweils 29.12.</td></tr></table>`,
  },
  fernschreiben: {
    title: 'Fernschreiben',
    cls: 'plan',
    html: () => `<p>23.47<br/>AN KREISBLATT<br/>VON ZEITSTELLE</p><p>FREITAG, 12. NOVEMBER, FAELLT AUS. ABDRUCK AUSGABE 6 UHR.</p><p>BESCHEID LIEGT BEI ABT. IV.<br/>BESTAETIGUNG SCHIFF FOLGT.</p>`,
  },
  laufzettel: {
    title: 'Laufzettel',
    cls: 'plan',
    html: () => `<h3>Laufzettel</h3><p>Zweck: Entsiegelung, Abteilung IV</p><ol><li>Sichtvermerk: ________</li><li>Sichtvermerk: ________</li><li>Sichtvermerk: ________</li></ol><p class="fein">Reihenfolge siehe Hausordnung.</p>`,
  },
  laufzettel_leicht: {
    title: 'Laufzettel',
    cls: 'plan',
    html: () => `<h3>Laufzettel</h3><p>Zweck: Entsiegelung, Abteilung IV</p><ol><li>Poststelle: ________</li><li>Registratur: ________</li><li>Hausverwaltung: ________</li></ol>`,
  },
  ruecktritt: {
    title: 'Rücktritt',
    cls: 'plan',
    html: () => `<p>An mich, im Hause</p><p>Hiermit trete ich als Leiter der Abteilung IV zurück. Wirksam Donnerstag, 11. November 1993, 24:00 Uhr.</p><p>Gründe habe ich keine.</p>${zeichen(FALSCH)}`,
  },
  kaffeeliste: {
    title: 'Kaffeeliste',
    cls: 'plan',
    html: () => `<h3>Kaffeekasse 1993, bezahlt</h3><table>${ECHT.map(([m, h]) => `<tr><td>${m}</td><td>${zeichen(h)}</td></tr>`).join('')}</table>`,
  },
  bescheid: {
    title: 'Bescheid',
    cls: 'plan',
    html: () => `<h3>Bescheid über die Streichung eines Tages</h3><p>Der Freitag, 12. November 1993, findet nicht statt.</p><p>Vier Anlagen. Die Siegel auf dem Rand gelten nur im Ganzen.</p><p>Donnerstag, 11. November 1993, 23:47 Uhr<br/>Im Auftrag</p>${zeichen(FALSCH)}`,
  },
};
