import type { Line, Panel } from '../../core/types';

const FOLGEN = [['weiss', 'gelb', 'rosa'], ['weiss', 'rosa', 'gelb'], ['gelb', 'weiss', 'rosa'], ['gelb', 'rosa', 'weiss'], ['rosa', 'weiss', 'gelb'], ['rosa', 'gelb', 'weiss']]
  .map((f) => ({ id: f.join('-'), label: f.map((x) => ({ weiss: 'Weiß', gelb: 'Gelb', rosa: 'Rosa' })[x]).join(', ') }));
const ANKUNFT = [{ id: 'frueh', label: 'zu früh' }, { id: 'punkt', label: 'Punkt acht' }, { id: 'spaet', label: 'zu spät' }];
const BELEGE = [
  { id: 'kassette', label: 'Kassette' },
  { id: 'stempel', label: 'Stempel NZ 4' },
  { id: 'rosa', label: 'Rosa Durchschläge' },
  { id: 'nachweis', label: 'Nachweis 23-b' },
];

interface Aussage {
  id: string;
  title: string;
  if: string;
  denied: Line[];
  saetze: [string, string, string];
  /** Was zu den zwei richtigen Sätzen zu sagen ist; null beim falschen. */
  stimmt: (Line | null)[];
  falsch: 0 | 1 | 2;
  beleg: string;
  daneben: Line;
  done: string;
  lines: Line[];
}
const aussage = (a: Aussage): Panel => ({
  id: a.id,
  title: a.title,
  intro: 'Einer der drei Sätze stimmt nicht. Unterstreich ihn und leg den Beleg dazu.',
  room: 'k5-ratssaal',
  if: a.if,
  denied: [{ if: `!${a.if}`, lines: a.denied }],
  fields: [
    { id: 'satz', label: 'Satz', options: a.saetze.map((label, i) => ({ id: `s${i + 1}`, label })) },
    { id: 'beleg', label: 'Beleg', options: BELEGE },
  ],
  solution: { satz: `s${a.falsch + 1}`, beleg: a.beleg },
  wrong: a.stimmt.flatMap((l, i) => (l ? [{ when: { satz: `s${i + 1}` }, lines: [l] }] : [])),
  otherwise: [a.daneben],
  done: a.done,
  lines: a.lines,
});

export const panels: Panel[] = [
  // ---------------------------------------------------------------- Bodo
  {
    id: 'durchschlag',
    title: 'Dreifache Ausfertigung',
    intro: 'Fünf Lagen, ein Kugelschreiber. Bring den Stapel in die Ordnung, die das Merkblatt am Vordruck verlangt, dann schreib durch.',
    room: 'k5-ratssaal',
    if: { all: ['b_amt', { is: 'bodo' }] },
    denied: [
      { if: { any: [{ is: 'mara' }, { is: 'ada' }] }, lines: ['Kohlepapier. Das ist Bodos Handwerk.'] },
      { if: '!b_amt', lines: ['Der Tisch ist da. Es fehlt der Vordruck.'] },
    ],
    fields: [
      { id: 'folge', label: 'Blätter von oben nach unten', options: FOLGEN },
      { id: 'lage', label: 'Kohlepapier', options: [{ id: 'dazwischen', label: 'je eins zwischen zwei Blättern' }, { id: 'daneben', label: 'anders verteilt' }] },
      { id: 'farbe', label: 'Farbseite', options: [{ id: 'unten', label: 'unten' }, { id: 'oben', label: 'oben' }] },
    ],
    solution: { folge: 'weiss-gelb-rosa', lage: 'dazwischen', farbe: 'unten' },
    wrong: [
      { when: { lage: 'daneben' }, lines: [['bodo', 'Zwischen zwei Blätter gehört genau ein Kohlepapier. Sonst schreibe ich ins Leere. Oder auf Schwarz.']] },
      { when: { farbe: 'oben' }, lines: [['bodo', 'Spiegelschrift auf der Rückseite. Die Farbe muss nach unten zeigen.']] },
      { when: { folge: 'weiss-rosa-gelb' }, lines: [['bodo', 'Lesbar ist alles. Aber Rosa ist fürs Schiff, und das Schiff bekommt immer das unterste Blatt.']] },
      { when: { folge: 'rosa-weiss-gelb' }, lines: [['bodo', 'Rosa zuoberst. Das hat es in der Geschichte dieser Verwaltung noch nie gegeben.']] },
      { when: { folge: 'rosa-gelb-weiss' }, lines: [['bodo', 'Genau verkehrt herum. Immerhin mit System.']] },
    ],
    otherwise: [['bodo', 'Gelb obenauf? Das Original ist weiß und gehört dem Amt.']],
    done: 'b_satz',
    effects: [{ lose: 'k5-vordruck' }, { gain: 'k5-weiss', who: 'bodo' }, { gain: 'k5-gelb', who: 'bodo' }, { gain: 'k5-rosa', who: 'bodo' }],
    lines: [
      ['', '„Hiermit wird der Streichung des 12. November 1993 widersprochen.“ Dreimal, und jedes Mal lesbar.'],
      ['bodo', 'Weiß fürs Amt, Gelb fürs Lager, Rosa fürs Schiff.'],
      ['bodo', 'Jetzt braucht jedes Blatt eine Unterschrift. Aus dem Haus, in das es gehört.'],
    ],
  },
  // ---------------------------------------------------------------- Mara
  {
    id: 'schieber',
    title: 'Zeitschieber',
    intro: 'Oben zählt der Donnerstag, unten der Freitag. Schieb null Uhr dorthin, wo sie hingehört. Wo war das Paket um 00:15 Uhr?',
    room: 'fundbuero',
    if: { all: ['m_schon', { is: 'mara' }] },
    denied: [
      { if: { any: [{ is: 'bodo' }, { is: 'ada' }] }, lines: ['„Zugestellt 12.11., 00:15 Uhr.“ Wo das Paket da war, weiß nur Mara.'] },
      { if: '!m_schon', lines: ['Da steht mein Paket drin. Ich frage erst Fräulein Tidemann, was das heißen soll.'] },
    ],
    fields: [
      { id: 'stunde', label: 'Null Uhr liegt auf', options: [23, 24, 25, 26, 27, 28, 29].map((h) => ({ id: String(h), label: `${h}:00` })) },
      { id: 'ort', label: 'Tourenbuch', options: [
        { id: 'platz', label: '23:47 bis 24:10 – Hafenplatz und Leuchtturm' },
        { id: 'weg', label: '24:10 bis 24:20 – unterwegs, Paket in der Tasche' },
        { id: 'rathaus', label: '24:20 bis 25:10 – Rathaus' },
        { id: 'faehre', label: '25:10 bis 26:30 – Anleger' },
        { id: 'halle', label: '26:30 bis 29:10 – Fischhalle' },
      ] },
    ],
    solution: { stunde: '24', ort: 'weg' },
    wrong: [
      { when: { stunde: '23' }, lines: [['mara', 'Null Uhr auf 23? Dann hätte der Freitag vor Mitternacht angefangen. Das macht er nur im Radio.']] },
      { when: { stunde: '29' }, lines: [['mara', 'Null Uhr auf 29? Die Platzuhr zeigt jetzt gerade zehn nach fünf. Nicht zehn nach null.']] },
      { when: { stunde: '24' }, lines: [['mara', 'Der Schieber liegt richtig. Jetzt nur noch ablesen, wohin 00:15 zeigt.']] },
    ],
    otherwise: [['mara', 'Die Platzuhr zeigt zehn nach fünf und meint 29:10. Danach muss sich der Schieber richten.']],
    done: 'm_frei',
    lines: [
      ['mara', '00:15 Uhr ist 24:15 Uhr. Da war ich zwischen Leuchtturm und Rathaus. Mit dem Paket.'],
      ['tidemann', 'Gibt es den Freitag, waren Sie unterwegs. Gibt es ihn nicht, gibt es auch seine Viertelstunden nicht.'],
      ['mara', 'Also ist der Eintrag falsch.'],
      ['tidemann', 'In jedem Fall. So eindeutig ist hier selten etwas.'],
      ['', 'Sie streicht die Zeile. Mit Lineal.'],
      ['tidemann', 'Das Paket gilt wieder als unterwegs. Zustellen dürfen Sie es an den Amtsleiter. Falls es einen gibt.'],
    ],
  },
  {
    id: 'blaetter',
    title: 'Fünfzehn rosa Blätter',
    intro: 'Blätter durch die Jahre. Eine Angabe steht auf jedem Blatt und ist nie eingetreten.',
    room: 'fundbuero',
    if: { all: ['m_offen', { is: 'bodo' }] },
    denied: [
      { if: { any: [{ is: 'mara' }, { is: 'ada' }] }, lines: ['Adressiert an den Leiter von Abteilung IV. Lesen soll es also Bodo.'] },
      { if: { any: [{ in: 'k5-hafenplatz' }, { in: 'k5-ratssaal' }, { in: 'k5-uhrenboden' }, { in: 'k5-laterne' }] }, lines: ['Das lese ich im Fundbüro. Am Tresen, bei Licht und im Sitzen.'] },
    ],
    fields: [{ id: 'feld', label: 'Angabe', options: [
      { id: 'datum', label: 'Datum' },
      { id: 'stueck', label: 'Inhalt' },
      { id: 'gewicht', label: 'Gewicht' },
      { id: 'zustellung', label: 'Zustellung' },
      { id: 'vermerk', label: 'Vermerk der Kapitänin' },
      { id: 'name', label: 'Veranlasst von' },
    ] }],
    solution: { feld: 'zustellung' },
    wrong: [
      { when: { feld: 'datum' }, lines: [['bodo', 'Jedes Jahr ein neues Datum, immer im November. Und an jedem ist das Schiff wirklich gefahren.']] },
      { when: { feld: 'stueck' }, lines: [['bodo', 'Einundvierzig Kisten. Die sind jedes Mal gekommen. Nur eben gefroren.']] },
      { when: { feld: 'gewicht' }, lines: [['bodo', 'Beim Löschen immer leichter als beim Laden. Eis verliert unterwegs. Das ist jedes Jahr eingetreten.']] },
      { when: { feld: 'vermerk' }, lines: [['bodo', 'Die Kapitänin schreibt jedes Jahr etwas anderes. Sie hat offenbar immer recht behalten.']] },
      { when: { feld: 'name' }, lines: [['bodo', 'Dieselbe Hand, fünfzehnmal. Das merke ich mir. Aber gesucht ist etwas, das nie eingetreten ist.']] },
    ],
    otherwise: [['bodo', 'Blatt für Blatt. Was bleibt stehen, obwohl die Jahre vergehen?']],
    done: 'M',
    lines: [
      ['bodo', '„Zustellung: morgen.“ 1979. 1980. 1981. Auf jedem Blatt.'],
      ['tidemann', 'Seit fünfzehn Jahren kommt es morgen.'],
      ['bodo', 'Und jetzt sollte morgen ausfallen. Dann wäre es nie wieder jemandem aufgefallen.'],
      ['', 'Unten, fünfzehnmal, dieselbe Handschrift: H. Quast. Nur der Dienstgrad wird jedes Mal länger.'],
      ['bodo', 'Weiß ist verbrannt, Gelb ist gefälscht. An Rosa hat niemand gedacht.'],
      ['tidemann', 'An Rosa denkt nie jemand.'],
    ],
  },
  // ---------------------------------------------------------------- Ada
  {
    id: 'tagesrad',
    title: 'Tagesrad',
    intro: 'Das kleine Rad treibt das große. Hat das große sich einmal gedreht, fällt das Datumsblatt. Wie oft es das darf, steht auf der Tafel am Gestell.',
    room: 'k5-uhrenboden',
    if: { is: 'ada' },
    denied: [
      { if: { any: [{ is: 'mara' }, { is: 'bodo' }] }, lines: ['Es greift alles ineinander. Ich greife da lieber nicht hinein. Ada?'] },
    ],
    fields: [{ id: 'rad', label: 'Tagesrad', options: [20, 24, 30, 32].map((z) => ({ id: `z${z}`, label: `${z} Zähne` })) }],
    solution: { rad: 'z24' },
    wrong: [
      { when: { rad: 'z20' }, lines: [['ada', 'Der Tag endet um zwanzig Uhr. Dafür gäbe es Mehrheiten, aber es stimmt nicht.']] },
      { when: { rad: 'z30' }, lines: [['ada', 'Dreißig Stunden. Dann fällt das Blatt morgens um sechs. Knapp daneben ist auch ein anderer Tag.']] },
      { when: { rad: 'z32' }, lines: [['ada', 'So war es eingebaut. Der Donnerstag dauert bis 32 Uhr. Das ist Freitag früh um acht.']] },
    ],
    otherwise: [['ada', 'Zähne zählen. Mehr ist es nicht.']],
    done: 'a_rad',
    lines: [
      ['', 'Das Rad mit 24 Zähnen läuft, als wäre es nie weg gewesen.'],
      ['ada', 'Das andere hatte zweiunddreißig. Damit endet der Donnerstag erst am Freitag um acht. Genau zu Bodos Termin.'],
      ['ada', 'Sauber gefeilt, gut geölt. Schöne Arbeit. Leider.'],
      ['ada', 'Nur fällt danach kein Blatt. In den Fallblättern fehlt der Freitag.'],
      ['ada', 'Eingekuppelt wird erst mit dem Zeitsignal. Sonst wäre der Donnerstag vorbei, bevor Bodo fertig ist.'],
    ],
  },
  {
    id: 'zeit',
    title: 'Punkt acht',
    intro: 'Licht, Funk und Glocke brauchen verschieden lange. Zieh jeden Auslöser so weit nach vorn, dass alles zugleich ankommt.',
    room: 'k5-laterne',
    if: { all: [{ is: 'ada' }, { any: ['a_glocke', { mode: 'entspannt' }] }] },
    denied: [
      { if: { any: [{ is: 'mara' }, { is: 'bodo' }] }, lines: ['Drei Hebel, drei Farben. Das ist Adas Abteilung.'] },
      { if: '!a_glocke', lines: ['Licht 4 Sekunden, Sender 2 Sekunden. Das steht auf dem Pult. Bei der Glocke steht: „siehe dort“.', 'Dort heißt: auf dem Uhrenboden im Rathaus. Da hängt sie.'] },
    ],
    fields: [
      { id: 'licht', label: 'Turmlicht', options: ANKUNFT },
      { id: 'funk', label: 'Sender', options: ANKUNFT },
      { id: 'glocke', label: 'Rathausglocke', options: ANKUNFT },
    ],
    solution: { licht: 'punkt', funk: 'punkt', glocke: 'punkt' },
    wrong: [
      { when: { licht: 'spaet', funk: 'spaet', glocke: 'spaet' }, lines: [['ada', 'Alles kommt zu spät. Wer lange braucht, muss früher los.']] },
      { when: { licht: 'punkt', funk: 'punkt' }, lines: [['ada', 'Licht und Funk sitzen. Die Glocke tanzt noch aus der Reihe.']] },
      { when: { licht: 'punkt', glocke: 'punkt' }, lines: [['ada', 'Licht und Glocke sitzen. Der Sender noch nicht.']] },
      { when: { funk: 'punkt', glocke: 'punkt' }, lines: [['ada', 'Funk und Glocke sitzen. Das Licht noch nicht.']] },
    ],
    otherwise: [['ada', 'Die Marken zeigen, was wann ankommt. Alle drei müssen auf den Strich.']],
    done: 'a_zeit',
    effects: [{ gain: 'k5-taste', who: 'ada' }],
    lines: [
      ['ada', 'Vier, zwei, sieben. Drei Auslöser, ein Augenblick.'],
      ['schenk', 'Früher hat das einer allein gemacht. Er musste sehr schnell laufen.'],
      ['ada', 'Ich lege alles auf die Handtaste. Die reicht bis ins Rathaus.'],
    ],
  },
  // ---------------------------------------------------------------- Schluss
  aussage({
    id: 'aussage1',
    title: 'Erste Erklärung',
    if: 's_da',
    denied: ['Noch hat die Sitzung nicht begonnen.'],
    saetze: ['Der Ausfall des Freitags wurde um 23:47 Uhr bekannt gegeben.', 'Vorher war im Hafenamt nichts bekannt.', 'Der Freitag wurde daraufhin gestrichen.'],
    stimmt: [['bodo', '23:47 Uhr stimmt. Da hing der Zettel.'], null, ['mara', 'Gestrichen wurde er. Das bestreitet keiner. Das ist ja das Problem.']],
    falsch: 1,
    beleg: 'kassette',
    daneben: ['sommer', 'Der Satz stört mich auch. Aber dieser Beleg sagt nichts darüber, was das Hafenamt vorher wusste.'],
    done: 'F1',
    lines: [
      ['ada', 'Das Hafenamt hat um 21:10 Uhr selbst gesendet. „Freitag, Übernahme.“'],
      ['', 'Frau Sommer hört das Band bis zum Ende. Auch die Abwaschmusik.'],
      ['sommer', 'Zweieinhalb Stunden vorher. Vermerkt.'],
      ['quast', 'Es wurde vorausschauend gearbeitet.'],
    ],
  }),
  aussage({
    id: 'aussage2',
    title: 'Zweite Erklärung',
    if: 'F1',
    denied: ['Eins nach dem anderen. Frau Sommer schreibt noch.'],
    saetze: ['Der Empfang der Lieferung wurde mit NZ 4 gestempelt.', 'Dieser Stempel gehört Abteilung IV.', 'Im Hafenamt hat er sich nie befunden.'],
    stimmt: [['mara', 'Gestempelt wurde. Ich habe den Abdruck die ganze Nacht herumgetragen.'], ['bodo', 'Oval, doppelter Rand. Der gehört Abteilung IV. Daran ist nichts falsch.'], null],
    falsch: 2,
    beleg: 'stempel',
    daneben: ['sommer', 'Ja, da stimmt etwas nicht. Und wo ist dieser Stempel jetzt?'],
    done: 'F2',
    lines: [
      ['bodo', 'Sie haben ihn mir heute Nacht selbst überreicht, Herr Dr. Quast. Aus Ihrem Schreibtisch.'],
      ['bodo', 'Dafür bin ich Ihnen übrigens dankbar.'],
      ['sommer', 'Er lag also bei Ihnen. Vermerkt.'],
      ['quast', 'Es ist nicht auszuschließen.'],
    ],
  }),
  aussage({
    id: 'aussage3',
    title: 'Dritte Erklärung',
    if: 'F2',
    denied: ['Eins nach dem anderen. Frau Sommer schreibt noch.'],
    saetze: ['Die weißen Lieferscheine sind verbrannt.', 'Die gelben nennen Abteilung IV.', 'Weitere Ausfertigungen gibt es nicht.'],
    stimmt: [['mara', 'Verbrannt sind sie. Der Ofen im Fundbüro war die ganze Nacht warm.'], ['bodo', 'Das tun sie wirklich. Gelogen hat das Papier, nicht dieser Satz.'], null],
    falsch: 2,
    beleg: 'rosa',
    daneben: ['sommer', 'Weiß und Gelb. Da fehlt mir eine Farbe. Haben Sie die?'],
    done: 'F3',
    lines: [
      ['bodo', 'Das müsste eigentlich in dreifacher Ausfertigung vorliegen.'],
      ['', 'Mara nimmt den Stapel und legt fünfzehn rosa Blätter auf den Tisch. Eins für jedes Jahr.'],
      ['mara', 'Rosa. Fürs Schiff. Heute zugestellt.'],
      ['sommer', 'Veranlasst von H. Quast. Fünfzehnmal.'],
      ['', 'Niemand sagt etwas. Sogar die Uhr hält sich zurück.'],
      ['quast', 'Ich war es.'],
      ['bodo', 'Das steht jetzt im Protokoll. In der ersten Person.'],
      ['quast', 'Ja. Dort hätte es immer hingehört.'],
      ['quast', 'Einundvierzig Lampen, im Schnee. Ich war neu. Ich dachte, ich melde es am nächsten Tag.'],
      ['mara', 'Morgen.'],
      ['quast', 'Morgen.'],
      ['sommer', 'Dann melden Sie es heute. Eine Verlustanzeige, eine Seite. Annehmen müsste sie Abteilung IV.'],
      ['', 'Dr. Quast schreibt. Er braucht nur vier Zeilen. Dann legt er das Blatt auf den Tisch.'],
    ],
  }),
];
