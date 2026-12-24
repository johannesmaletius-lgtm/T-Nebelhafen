import type { Doc } from '../../ui/docs';

/** Fünfzehn Jahre rosa Durchschläge. Nur „morgen“ bleibt stehen, obwohl es nie kommt. */
export interface Blatt { jahr: number; datum: string; laden: number; loeschen: number; grad: string; vermerk: string }
export const BLAETTER: Blatt[] = ([
  ['14.11.', 1353, 1319, 'Inspektor', 'Ladung tropft.'],
  ['12.11.', 1351, 1316, 'Inspektor', 'Ladung tropft wieder.'],
  ['10.11.', 1354, 1325, 'Inspektor', 'Deck sauber. Von selbst.'],
  ['16.11.', 1350, 1307, 'Oberinspektor', 'Gefragt, was drin ist.'],
  ['15.11.', 1352, 1315, 'Oberinspektor', 'Nochmal gefragt.'],
  ['13.11.', 1354, 1318, 'Oberinspektor', 'Schriftlich gefragt.'],
  ['12.11.', 1351, 1310, 'Amtmann', 'Antwort: Wird geprüft.'],
  ['11.11.', 1353, 1322, 'Amtmann', 'Wird noch geprüft.'],
  ['17.11.', 1350, 1309, 'Amtsrat', 'Möwe auf Kiste. Zufrieden.'],
  ['15.11.', 1352, 1313, 'Amtsrat', 'Milder Herbst. Tropft früher.'],
  ['14.11.', 1351, 1320, 'Oberamtsrat', 'Neue Kisten, altes Wasser.'],
  ['13.11.', 1355, 1324, 'Amtsleiter', 'Liest das hier jemand?'],
  ['12.11.', 1352, 1314, 'Amtsleiter', 'Offenbar nicht.'],
  ['10.11.', 1350, 1311, 'Amtsleiter', 'Ich hebe das alles auf.'],
  ['11.11.', 1353, 1321, 'Amtsleiter, Dr.', 'Geht heute per Paket an die Mole.'],
] as const).map(([d, laden, loeschen, grad, vermerk], i) => ({ jahr: 1979 + i, datum: `${d}${1979 + i}`, laden, loeschen, grad, vermerk }));

const schild = (geraet: string, was: string, s: number) => `<h3>${geraet}</h3><p>${was}</p><p class="k5-zahl">${s} Sekunden</p>`;

export const docs: Record<string, Doc> = {
  aushang: {
    title: 'Bekanntmachung',
    cls: 'plan',
    html: () => `<h3>Bekanntmachung</h3>
      <p>Der Leiter der Abteilung IV, Herr Bodo Klee, scheidet auf eigenen Wunsch</p>
      <p><b>mit Ablauf des 11. November 1993</b></p>
      <p>aus dem Amt.</p>
      <p class="fein">Uhrzeiten im Schreiben selbst sind unbeachtlich. Es gilt der ganze Tag. Vordrucke für Widersprüche beim Pförtner.</p>
      <p>Hafen- und Ordnungsamt</p>`,
  },
  merkblatt: {
    title: 'Merkblatt zum Vordruck',
    cls: 'plan',
    html: () => `<h3>Durchschreibesatz, dreifach</h3>
      <table>
        <tr><th scope="row">Weiß, oben</th><td>fürs Amt</td></tr>
        <tr><th scope="row">Gelb, Mitte</th><td>fürs Lager</td></tr>
        <tr><th scope="row">Rosa, unten</th><td>fürs Schiff</td></tr>
      </table>
      <p>Zwischen je zwei Blätter ein Kohlepapier. Die Farbseite zeigt nach unten.</p>
      <p>Jede Ausfertigung ist von einer Person aus dem jeweiligen Haus zu unterschreiben.</p>
      <p class="fein">Bitte kräftig aufdrücken. Auch im übertragenen Sinn.</p>`,
  },
  werktafel: {
    title: 'Wartungstafel',
    cls: 'plan',
    html: () => `<h3>Rathausuhr, Datumswerk</h3>
      <table>
        <tr><th scope="row">Stundenrad</th><td>12 Zähne, zwei Umdrehungen am Tag</td></tr>
        <tr><th scope="row">Tagesrad</th><td>eine Umdrehung am Tag</td></tr>
      </table>
      <p>Nach jeder Umdrehung des Tagesrads fällt ein Blatt.</p>
      <p class="fein">Ölen: ja. Reden: nein.</p>`,
  },
  schild_glocke: { title: 'Typenschild der Glocke', cls: 'plan', html: () => schild('Stundenglocke', 'Hammer ausholen, vom Auslösen bis zum Schlag:', 7) },
  durchschlag: {
    title: 'Rosa Durchschlag',
    cls: 'plan k5-rosa',
    html: () => {
      const b = BLAETTER[0]!;
      return `<h3>Lieferschein 41/78</h3><p class="fein">Dritte Ausfertigung, für das Schiff</p>
        <table>
          <tr><th scope="row">Datum</th><td>${b.datum}</td></tr>
          <tr><th scope="row">Inhalt</th><td>41 Kisten, Seezeichenlampen</td></tr>
          <tr><th scope="row">Zustellung</th><td>morgen</td></tr>
          <tr><th scope="row">Veranlasst von</th><td>H. Quast, ${b.grad}</td></tr>
        </table>
        <p>Darunter liegen vierzehn weitere.</p>`;
    },
  },
  fahrplan: {
    title: 'Fahrplan',
    cls: 'plan',
    html: () => `<h3>Fähre „Henriette“</h3>
      <table>
        <tr><th scope="col">Tag</th><th scope="col">Abfahrt</th></tr>
        <tr><td>Do 11.11.</td><td>22:35, Ankunft</td></tr>
        <tr class="wichtig"><td><s>Fr 12.11.</s></td><td><s>9:00</s></td></tr>
        <tr><td>Sa 13.11.</td><td>9:00</td></tr>
      </table>
      <p>Der Streifen über der Ankunft ist ab. Man sieht noch den Kleber.</p>`,
  },
};
