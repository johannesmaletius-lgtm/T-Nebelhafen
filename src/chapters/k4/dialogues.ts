import type { Dialogue } from '../../core/types';

export const dialogues: Dialogue[] = [
  {
    npc: 'matthes',
    greet: [['matthes', 'Bitte schnell. Der Fisch wird nicht jünger.'], 'Wir haben nur ein paar Fragen.', ['matthes', 'Fragen sind umsonst. Antworten kommen drauf an.']],
    again: [['matthes', 'Ja? Ich kann dabei weiterarbeiten.']],
    topics: [
      {
        id: 'mt_mappe', text: 'Gibt es alte Frachtzettel zu den Kisten?', prio: 9, until: 'c_auftrag', if: { all: [{ is: 'mara' }, { mode: 'standard' }, '!c_mappe'] },
        effects: [{ set: 'c_auftrag' }, { gain: 'k4-brot', who: 'mara' }],
        lines: [
          ['mara', 'Kommen diese Kisten öfter?'],
          ['matthes', 'Jeden November. Die gelben Zettel hebe ich auf, fünfzehn Jahre. Die Mappe ist so dick wie ein Heilbutt.'],
          ['mara', 'Kann ich die sehen?'],
          ['matthes', 'Ich verschenke nichts. Ich tausche. Sie sind doch vom Kurierdienst?'],
          ['matthes', 'Matjesbrötchen, ohne Zwiebeln, für Dr. Quast im Kontor. Bringen Sie mir die Quittung, dann bekommen Sie die Mappe.'],
        ],
      },
      {
        id: 'mt_mappe_kurz', text: 'Gibt es alte Frachtzettel zu den Kisten?', prio: 9, until: 'c_mappe', if: { all: [{ is: 'mara' }, { mode: 'entspannt' }] },
        effects: [{ set: 'c_mappe' }, { lose: 'k4-brot' }, { lose: 'k4-quittung' }, { gain: 'k4-mappe', who: 'mara' }],
        lines: [
          ['mara', 'Kommen diese Kisten öfter?'],
          ['matthes', 'Jeden November, seit fünfzehn Jahren. Die gelben Zettel hebe ich alle auf.'],
          ['mara', 'Kann ich die sehen?'],
          ['matthes', 'Normalerweise tausche ich. Aber Sie sehen aus, als hätten Sie heute schon genug geschleppt. Hier.'],
        ],
      },
      {
        id: 'mt_brot', text: 'Wo ging das Brötchen noch mal hin?', prio: 6, until: 'c_mappe', if: { all: ['c_auftrag', { is: 'mara' }, { mode: 'standard' }] },
        lines: ['Wo ging das Brötchen noch mal hin?', ['matthes', 'Zu Dr. Quast, durch die grüne Tür. Mit Quittung zurück. Ohne Quittung war es ein Geschenk, und das gibt es bei mir nicht.']],
      },
      {
        id: 'mt_waage', text: 'Dürfen wir die Waage benutzen?', prio: 8, until: 'a_waage', if: { all: [{ is: 'bodo' }, { mode: 'standard' }] },
        lines: [
          ['bodo', 'Dürften wir Ihre Waage benutzen?'],
          ['matthes', 'An meine Waage kommt keiner ohne Papier. Letztes Jahr hat sich ein Tourist gewogen. Er wollte dann einen Rabatt.'],
          ['bodo', 'Welches Papier wäre recht?'],
          ['matthes', 'Eins vom Amt. Eichung, Wartung, irgendwas mit Stempel.'],
        ],
      },
      {
        id: 'mt_waage_kurz', text: 'Dürfen wir die Waage benutzen?', prio: 8, until: 'a_waage', if: { all: [{ is: 'bodo' }, { mode: 'entspannt' }] },
        effects: [{ set: 'a_waage' }],
        lines: [
          ['bodo', 'Dürften wir Ihre Waage benutzen? Ich hätte einen Wartungsnachweis.'],
          ['matthes', 'Abteilung IV. Die Waage hat zuletzt mein Vater gewartet. Mit dem Hammer. Bitte sehr.'],
        ],
      },
      {
        id: 'mt_luke', text: 'Öffnen Sie bitte die Dachluke.', prio: 10, until: 'd_luke', if: 'D',
        lines: ['Öffnen Sie bitte die Dachluke?', ['matthes', 'Bei dem Regen? Nennen Sie mir einen Grund, der Geld kostet. Am besten schriftlich.']],
      },
      {
        id: 'mt_kisten', text: 'Was wissen Sie über die Kisten?', prio: 7, until: 'EIS',
        lines: [
          'Was wissen Sie über die Kisten?',
          ['matthes', 'Sie kommen nachts, sie zahlen pünktlich, sie stinken nicht. Bessere Kundschaft habe ich nie gehabt.'],
          'Und was ist drin?',
          ['matthes', 'Steht doch drauf. Lampen. Ich verkaufe Fisch, ich glaube, was draufsteht.'],
        ],
      },
      {
        id: 'mt_quast', text: 'Wer sitzt im Kontor?', prio: 6, until: 'EIS',
        lines: [
          'Wer sitzt um diese Zeit noch im Kontor?',
          ['matthes', 'Dr. Quast, der Leiter vom Hafenamt. Eine Nacht im Jahr arbeitet er hier. Immer die, in der die Kisten kommen.'],
          ['matthes', 'Netter Mann. Isst ein Brötchen, sagt danke, schaut aus dem Fenster. Früher hat er dabei nicht so müde ausgesehen.'],
        ],
      },
      {
        id: 'mt_kalt', text: 'Warum läuft Wasser aus dem Kühlraum?', prio: 5, until: 'EIS',
        lines: ['Warum läuft Wasser aus Ihrem Kühlraum?', ['matthes', 'Abtauen. Anordnung vom Amt, jedes Jahr am Tag nach der Lieferung. Ich stelle dann den Fisch nach vorn und sage nichts.']],
      },
      {
        id: 'mt_gelb', text: 'Warum sind die Frachtzettel gelb?', prio: 4,
        lines: [
          'Warum sind die Frachtzettel gelb?',
          ['matthes', 'Weiß fürs Amt, gelb fürs Lager. Eine dritte Ausfertigung gibt es auch. Die habe ich noch nie gesehen.'],
          'Und wer hat die?',
          ['matthes', 'Ich habe eine Halle voll Fisch. Ich frage nicht nach fehlendem Papier.'],
        ],
      },
      {
        id: 'mt_morgen', text: 'Haben Sie morgen geöffnet?', prio: 1,
        lines: ['Haben Sie morgen geöffnet?', ['matthes', 'Morgen fällt aus. Was heute frisch ist, ist übermorgen gereift. Kostet zwei Mark mehr.']],
      },
      {
        id: 'mt_eis', text: 'Seit wann verkaufen Sie dem Amt Eis?', prio: 9, if: 'EIS',
        lines: [
          'Seit wann verkaufen Sie dem Hafenamt Eis?',
          ['matthes', 'Seit 1979. Einundvierzig Blöcke, jeden November. Im Bestellbuch steht immer derselbe Name, mit einer Schleife am Q.'],
          ['matthes', 'Ich dachte, die feiern da.'],
        ],
      },
    ],
  },
  {
    npc: 'quast',
    greet: [['', 'Er steht auf, knöpft das Jackett zu und setzt sich wieder.'], ['quast', 'Guten Abend. Es wird selten geklopft um diese Zeit.'], 'Wir haben auch nicht geklopft.', ['quast', 'Das wurde bemerkt. Es wird darüber hinweggesehen.']],
    again: [['quast', 'Bitte. Es wird zugehört.']],
    topics: [
      {
        id: 'qu_liste', text: 'Akteneinsicht beantragen: Frachtliste', prio: 10, until: 'a_liste', if: { all: [{ is: 'bodo' }, 'a_band'] },
        effects: [{ set: 'a_liste' }, { gain: 'k4-frachtliste', who: 'bodo' }],
        lines: [
          ['bodo', 'Ich beantrage Einsicht in die Frachtliste zur Lieferung 41/78.'],
          ['quast', 'Mündlich, mit Aktenzeichen und einem „Bitte“ im Tonfall. Das wird genehmigt.'],
          ['bodo', 'Einfach so?'],
          ['quast', 'Wer richtig fragt, dem wird geantwortet. Es wurde nur nie gefragt.'],
          ['', 'Er reicht eine Liste über den Tisch. Einundvierzig Zeilen, einundvierzig Gewichte.'],
        ],
      },
      {
        id: 'qu_kisten', text: 'Was ist in den Kisten?', prio: 8, until: 'EIS',
        lines: ['Was ist in den Kisten?', ['quast', 'Es werden Seezeichenlampen zugestellt.'], 'Seit wann?', ['quast', 'Fortlaufend.']],
      },
      {
        id: 'qu_karte', text: 'Wir bräuchten eine Fahrerkarte für den Kran.', prio: 9, until: 'b_karte', if: { all: [{ is: 'ada' }, '!b_streifen', { mode: 'standard' }] },
        lines: [['ada', 'Ich bräuchte eine Fahrerkarte für den Kran.'], ['quast', 'Die Karten hängen im Kasten. Nummer zwei wird seit 1989 nicht vermisst.'], ['ada', 'Und Nummer eins?'], ['quast', 'Die ist in Gebrauch.']],
      },
      {
        id: 'qu_freitag', text: 'Wer hat den Freitag gestrichen?', prio: 6, until: 'EIS',
        lines: ['Wer hat den Freitag gestrichen?', ['quast', 'Es wurde so entschieden.'], 'Von wem?', ['quast', 'Es wurde.'], ['', 'Er sieht dabei auf seine Bleistifte.']],
      },
      {
        id: 'qu_spaet', text: 'Warum sind Sie noch im Dienst?', prio: 5, until: 'EIS',
        lines: ['Warum sind Sie noch im Dienst?', ['quast', 'Einmal im Jahr wird gewartet, bis alles eingelagert ist. Danach wird nach Hause gegangen.'], 'Und danach geschlafen?', ['quast', 'Das ist vorgesehen.']],
      },
      {
        id: 'qu_klee', text: 'Mein Rücktritt ist ein Irrtum.', prio: 7, until: 'EIS', if: { is: 'bodo' },
        lines: [['bodo', 'Herr Dr. Quast, ich bin nie zurückgetreten.'], ['quast', 'Ihr Rücktritt wurde sehr bedauert, Herr Klee.'], ['bodo', 'Auch von mir. Als ich davon erfahren habe.'], ['quast', 'Es wurde ein freundlicher Ton gewählt. Darauf wurde geachtet.']],
      },
      {
        id: 'qu_foto', text: 'Wer ist der junge Mann auf dem Foto?', prio: 4, until: 'EIS',
        lines: ['Wer ist der junge Mann auf dem Foto?', ['quast', 'Das wurde an meinem dritten Arbeitstag aufgenommen. Um fünf vor zwölf.'], 'Sie sehen glücklich aus.', ['quast', 'Um fünf vor zwölf. Ja.']],
      },
      {
        id: 'qu_brot', text: 'Hat der Matjes geschmeckt?', prio: 2, if: { all: ['c_brot', { is: 'mara' }] },
        lines: ['Hat der Matjes geschmeckt?', ['quast', 'Er wurde mit Dankbarkeit gegessen.']],
      },
      {
        id: 'qu_gewicht', text: 'Das Wiegeprotokoll vorlegen', prio: 10, until: 'q_gewicht', if: { all: ['EIS', { has: 'k4-protokoll' }] }, effects: [{ set: 'q_gewicht' }],
        lines: [['quast', 'Dreimal dreiunddreißig Kilo. Das wurde nie bemerkt.'], ['bodo', 'Es wurde nie gewogen.'], ['quast', 'Nein. Es wurde jedes Jahr damit gerechnet.']],
      },
      {
        id: 'qu_kran', text: 'Den Kranstreifen vorlegen', prio: 10, until: 'q_kran', if: { all: ['EIS', { has: 'k4-kranstreifen' }] }, effects: [{ set: 'q_kran' }],
        lines: [['quast', '24:50 Uhr, Karte 1. Die Kiste sollte losgelassen werden.'], ['ada', 'Wurde sie aber nicht.'], ['quast', 'Nein. Es wurde eine Weile hinuntergesehen. Dann wurde Tee gekocht.']],
      },
      {
        id: 'qu_eis', text: 'Den Eisblock auf den Tisch stellen', prio: 10, until: 'q_eis', if: { all: ['EIS', { has: 'k4-eisblock' }] }, effects: [{ set: 'q_eis' }],
        lines: [
          ['', 'Der Eisblock steht auf der Schreibunterlage. Quast legt ein Löschblatt darunter. Dann ein zweites.'],
          ['quast', 'Die Handschrift war damals ordentlicher.'], ['mara', 'Da steht Ihr Name.'], ['quast', 'Es ist ein Name vermerkt. Ja.'],
        ],
      },
      {
        id: 'qu_vermerk', text: 'Den Vermerk ergänzen', prio: 11, until: 'E', if: 'Q', panel: 'k4-vermerk',
        lines: [['quast', 'Die Stempel liegen bereit. Es darf jeder Name mehrmals verwendet werden.']],
      },
      {
        id: 'qu_warum', text: 'Warum haben Sie nicht losgelassen?', prio: 8, if: 'q_kran', until: 'E',
        lines: ['Warum haben Sie die Kiste nicht losgelassen?', ['quast', 'Es sind dort schon einundvierzig Lampen. Es erschien … unfreundlich.']],
      },
      {
        id: 'qu_tee', text: 'Und jetzt?', prio: 9, if: 'E',
        lines: ['Und jetzt?', ['quast', 'Jetzt wird gewartet. Das kann ich gut.']],
      },
    ],
  },
  {
    npc: 'mara',
    greet: ['Mara?', ['mara', 'Schnell. Mir frieren die Fragen ein.']],
    again: [['mara', 'Ich höre.']],
    topics: [
      { id: 'ma4_paket', text: 'Gib Bodo doch einfach das Paket.', prio: 5, lines: ['Gib Bodo doch einfach das Paket.', ['mara', 'Es ist für den Leiter von Abteilung IV. Auf dem Papier ist er zurückgetreten. Ich stelle nicht fast richtig zu.']] },
      { id: 'ma4_kisten', text: 'Was hältst du von den Kisten?', prio: 4, until: 'EIS', lines: ['Was hältst du von den Kisten?', ['mara', 'Neues Holz mit alten Nummern. Wenn etwas jedes Jahr ankommt, ist es nie angekommen.']] },
      { id: 'ma4_eis', text: 'Eis also.', prio: 6, if: 'EIS', lines: ['Eis also.', ['mara', 'Ich habe schon leere Umschläge zugestellt. Aber noch nie schmelzende.']] },
    ],
  },
  {
    npc: 'bodo',
    greet: ['Bodo?', ['bodo', 'Anwesend. Und leicht unterkühlt.']],
    again: [['bodo', 'Bitte?']],
    topics: [
      { id: 'bo4_78', text: 'Warst du 1978 dabei?', prio: 5, until: 'EIS', lines: ['Warst du dabei, als die Lampen kamen?', ['bodo', 'Ich habe die Kisten geprüft und verplombt. Einundvierzig Stück. Danach fiel Schnee, und danach fiel der Nachmittag aus.'], ['bodo', 'Ich habe nie wieder gefragt. Das war nicht vorgesehen.']] },
      { id: 'bo4_siegel', text: 'Können wir nicht einfach eine aufbrechen?', prio: 4, until: 'EIS', lines: ['Können wir nicht einfach eine Kiste aufbrechen?', ['bodo', 'Ein Dienstsiegel bricht nur, wer es angebracht hat. Meine erkenne ich. Davon ist hier keins zu sehen.']] },
      { id: 'bo4_quast', text: 'Wie gut kennst du Quast?', prio: 6, lines: ['Wie gut kennst du Quast?', ['bodo', 'Zwölf Jahre Tür an Tür. Er hat nie jemanden angeschrien. Er hat auch nie „ich“ gesagt. Das fällt mir erst jetzt auf.']] },
    ],
  },
  {
    npc: 'ada',
    greet: ['Ada?', ['ada', 'Sprich leise, der Kompressor redet gerade.']],
    again: [['ada', 'Hm?']],
    topics: [
      { id: 'ad4_kalt', text: 'Warum kühlt man Lampen?', prio: 5, until: 'EIS', lines: ['Warum kühlt man Lampen?', ['ada', 'Gar nicht. Lampen mögen es trocken. Hier ist es alles außer trocken.']] },
      { id: 'ad4_kran', text: 'Kannst du den Kran fahren?', prio: 6, until: 'd_kran', lines: ['Kannst du den Kran fahren?', ['ada', 'Drei Hebel. Ich habe schon Radios mit mehr Knöpfen beleidigt.']] },
      { id: 'ad4_eis', text: 'Können wir das Eis retten?', prio: 6, if: 'EIS', lines: ['Können wir das Eis retten?', ['ada', 'Der Schlüssel zur Kühlung ist weg. Und Eis lässt sich nicht überspielen.']] },
    ],
  },
];
