import { CHARS, type CharId, type Content, type Rule } from '../../core/types';
import { dialogues, schluss } from './dialogues';
import { combine, fallbacks, handover, reactions } from './lines';
import { panels } from './panels';
import { rooms } from './rooms';

/** Sagt, dass ein nötiger Gegenstand bei einer anderen Figur liegt. */
const fehlt = (on: string, wer: CharId, bis: string, items: string[], text: string): Rule[] =>
  (['ansehen', 'benutzen'] as const).map((verb) => ({
    id: `${on}_fehlt_${verb}`, verb, on, lines: [text],
    if: { all: [{ is: wer }, `!${bis}`, { any: items.flatMap((has) => CHARS.filter((c) => c !== wer).map((who) => ({ has, who }))) }] },
  }));

// Fortschrittsflags: A Ankunft (Bodo) · L Liste (Mara) · S Schiff (Ada) · D Schott offen · E Schluss.
// Kleinbuchstaben sind Zwischenschritte, '~' ist reine Kosmetik.
export const content: Content = {
  id: 'nebelhafen-k3',
  end: 'E',
  start: {
    room: 'k3-anleger',
    active: 'mara',
    unlocked: ['mara', 'bodo', 'ada'],
    discovered: ['k3-anleger'],
    inventory: { mara: ['paket'], bodo: ['nachweis'], ada: ['kassette'] },
    rooms: { mara: 'k3-anleger', bodo: 'k3-anleger', ada: 'k3-anleger' },
  },
  intro: [
    ['', 'Der Anleger. Immer noch Donnerstag, 25:10 Uhr.'],
    ['ada', 'Fünfundzwanzig Uhr zehn. Das steht da einfach so.'],
    ['bodo', 'Der Freitag ist gestrichen. Also zählt der Donnerstag weiter. Das ist folgerichtig.'],
    ['mara', 'Auf der Henriette brennt Licht. Auf der Liste stehen einundvierzig Namen. Ausgestiegen ist keiner.'],
    ['bodo', 'Zum Streichungsbescheid fehlt nur noch die Bestätigung des Schiffs.'],
    ['ada', 'Dann fragen wir das Schiff.'],
  ],
  rooms,
  dialogues,
  panels,
  reactions,
  fallbacks,
  combine,
  handover,

  actors: [
    { id: 'mara', name: 'Mara' },
    { id: 'bodo', name: 'Bodo' },
    { id: 'ada', name: 'Ada' },
    { id: 'boysen', name: 'Swantje Boysen' },
    { id: 'ansage', name: 'Lautsprecher' },
  ],

  items: [
    { id: 'paket', name: 'Paket', look: { mara: ['Alte Mole 4, durchgestrichen. „Morgen“, draufgeschrieben. Der Knoten obendrauf ist ein Seemannsknoten.', 'Seit neun Jahren stelle ich zu. Dieses hier ist das erste, das mich begleitet.'], bodo: 'Es trägt meinen alten Stempel. Mehr weiß ich nicht. Mehr darf ich nicht.', ada: 'Verschnürt mit einem Seemannsknoten. Interessant.' } },
    { id: 'nachweis', name: 'Wartungsnachweis 23-b', look: { bodo: 'Immer noch gültig. Einer von uns beiden muss es ja sein.', alle: 'Bodos Lieblingspapier. Er lässt es selten aus den Augen.' } },
    { id: 'kassette', name: 'Zeitbeleg auf Kassette', look: { ada: 'Hafenamt, Freitag, Übernahme. Empfangen um 21:10 Uhr. Da war die Fähre noch auf See.', alle: 'Der Funkspruch von 21:10 Uhr. „Übernahme.“ Langsam ahnt man, wovon.' } },
    { id: 'k3-tidenkalender', name: 'Tidenkalender 1993', look: { bodo: 'Hoch- und Niedrigwasser für jeden Tag des Jahres. Auch für den Freitag. Das Meer hat nichts gestrichen.', mara: 'Wasser rauf, Wasser runter. Bodo liest das wie einen Krimi.', ada: 'Eine saubere Kurve. Heute Hochwasser um 20:30 Uhr, danach fällt es.' } },
    { id: 'k3-liste', name: 'Passagierliste', look: { alle: 'Einundvierzig Namen.' } },
    { id: 'k3-echostreifen', name: 'Streifen vom Echolot', look: { ada: 'Erst sinkt die Linie, dann springt sie in Stufen nach oben. Uhrzeiten fehlen.', alle: 'Eine Linie auf Papier. Ada sieht darin ein Schiff.' } },
    { id: 'k3-lukenstreifen', name: 'Streifen vom Lukenmotor', look: { ada: 'Zweimal Strom: einmal auf, einmal zu. Dazwischen viel Zeit.', alle: 'Zwei Hügel auf Papier. Ada sagt, das ist eine Tür.' } },
  ],

  rules: [
    // ---------------------------------------------------------------- Paket: bleibt bei Mara
    { id: 'paket_schluss', verb: 'geben', on: 'bodo', item: 'paket', if: { all: ['z_absender', { is: 'mara' }, { in: 'k3-laderaum' }] }, effects: [{ set: 'E' }], lines: schluss },
    { id: 'paket_bodo', verb: 'geben', on: 'bodo', item: 'paket', lines: ['Nein. Das behalte ich, bis ich weiß, wer es bekommt.'] },
    { id: 'paket_ada', verb: 'geben', on: 'ada', item: 'paket', lines: ['Nein. Ada würde nachsehen, ob es summt.'] },
    { id: 'paket_boysen', verb: 'geben', on: 'boysen', item: 'paket', lines: [['boysen', 'Nimm das weg! Einmal losgeschickt ist losgeschickt!'], 'Sie haben das geschickt?', ['boysen', 'Hab ich nicht gesagt! Ich bin ja kaum da!']] },
    { id: 'paket_kapitaenin', verb: 'geben', on: 'kapitaenin', item: 'paket', lines: [['boysen', 'Nicht mir! Ich nehme keine Rücksendungen!']] },
    { id: 'paket_oeffnen', verb: 'oeffnen', on: 'paket', lines: ['Kurierregel zwei. Es bleibt zu.'] },

    // ---------------------------------------------------------------- Bodo: Ankunft
    { id: 'fahrplan', verb: 'ansehen', on: 'fahrplan', if: { is: 'bodo' }, doc: 'fahrplan', lines: ['Ab Süderholm 21:05 Uhr, neunzig Minuten Überfahrt. Dafür braucht man keinen Streifen, nur Grundrechenarten.'] },
    { id: 'fahrplan_andere', verb: 'ansehen', on: 'fahrplan', doc: 'fahrplan', lines: ['Wieder ein Streifen: 00:35 Uhr. Die Zeit gibt es heute gar nicht.'] },
    { id: 'ordnung', verb: 'ansehen', on: 'hafenordnung', if: { is: 'bodo' }, doc: 'hafenordnung', effects: [{ set: 'a_ordnung' }], lines: ['Ausrufen, aber nur mit Beleg. Und im Zweifel gilt die Tide.', 'Paragraf drei ist der schönste. Das Schiff ist kein Beleg. Es ist ja noch nicht da.'] },
    { id: 'ordnung_andere', verb: 'ansehen', on: 'hafenordnung', doc: 'hafenordnung', effects: [{ set: 'a_ordnung' }], lines: ['Ein Schiff ist da, wenn es jemand laut sagt. Und eine Uhrzeit belegt. Das ist Bodos Abteilung.'] },
    { id: 'staender_nehmen', verb: 'nehmen', on: 'staender', if: { all: ['!a_kalender', { is: 'bodo' }] }, effects: [{ set: 'a_kalender' }, { gain: 'k3-tidenkalender', who: 'bodo' }], lines: ['Zwischen „Süderholm entdecken“ und „Süderholm noch einmal entdecken“ steckt ein Tidenkalender. Der kommt mit.'] },
    { id: 'staender_ansehen', verb: 'ansehen', on: 'staender', if: '!a_kalender', lines: ['Prospekte von 1986. Und dahinter ein Tidenkalender von diesem Jahr. Den könnte man mitnehmen.'] },
    { id: 'staender_benutzen', verb: 'benutzen', on: 'staender', if: { all: ['!a_kalender', { is: 'bodo' }] }, effects: [{ set: 'a_kalender' }, { gain: 'k3-tidenkalender', who: 'bodo' }], lines: ['Zwischen den Prospekten steckt ein Tidenkalender. Der kommt mit.'] },
    { id: 'staender_nehmen_andere', verb: 'nehmen', on: 'staender', if: '!a_kalender', lines: ['Ein Tidenkalender. Den lasse ich Bodo. Er soll auch einmal etwas Spannendes bekommen.'] },
    { id: 'staender_leer', verb: 'ansehen', on: 'staender', lines: ['Prospekte über Süderholm. „Ruhe, Weite, Stillstand.“ Sie haben sich Mühe gegeben.'] },
    { id: 'staender_nichts', verb: 'nehmen', on: 'staender', lines: ['Der Rest ist von 1986. Den nimmt nicht einmal das Altpapier.'] },
    ...fehlt('dalben', 'bodo', 'a_tide', ['k3-tidenkalender'], 'Den Tidenkalender hat gerade jemand anderes in der Tasche. Ohne ihn rechne ich nicht.'),
    { id: 'dalben_item', verb: 'benutzen', on: 'dalben', item: 'k3-tidenkalender', panel: 'dalben' },
    { id: 'dalben_benutzen', verb: 'benutzen', on: 'dalben', panel: 'dalben' },
    { id: 'dalben_fertig', verb: 'ansehen', on: 'dalben', if: 'a_tide', lines: ['Der Strich gehört zu 22:35 Uhr. Das Wasser hat unterschrieben.'] },
    { id: 'dalben_ansehen', verb: 'ansehen', on: 'dalben', panel: 'dalben' },
    { id: 'kasten_fertig', verb: 'ansehen', on: 'ansagekasten', if: 'A', lines: ['Das Lämpchen ist aus. Es klingt, als hätte Fräulein Tidemann die Wörter besprochen. Ohne Betonung und ohne Fehler.'] },
    { id: 'kasten_ansehen', verb: 'ansehen', on: 'ansagekasten', panel: 'ansage' },
    { id: 'kasten_benutzen', verb: 'benutzen', on: 'ansagekasten', panel: 'ansage' },

    // ---------------------------------------------------------------- Mara: Liste
    { id: 'liste_nehmen', verb: 'nehmen', on: 'liste', if: { is: 'mara' }, effects: [{ set: 'l_liste' }, { gain: 'k3-liste', who: 'mara' }], doc: 'liste', lines: ['„Tonne, Grete.“ „Bake, Jens.“ „Boje, Ingo.“ Einundvierzig Namen, eine Handschrift.', 'Und zu jedem eine Bemerkung, als hätte sie einer beim Baden beobachtet.'] },
    { id: 'liste_nehmen_bodo', verb: 'nehmen', on: 'liste', if: { is: 'bodo' }, lines: ['Namen von Unbekannten, einundvierzig Stück. Das ist Zustellung. Das ist Maras Fach.'] },
    { id: 'liste_nehmen_ada', verb: 'nehmen', on: 'liste', lines: ['Einundvierzig Namen. Mara merkt sich so etwas beruflich. Ich merke mir Frequenzen.'] },
    { id: 'liste_lesen_mara', verb: 'ansehen', on: 'k3-liste', if: { is: 'mara' }, doc: 'liste', lines: ['Grete Tonne, grün und stämmig. Entweder sehr unhöflich oder sehr genau.'] },
    { id: 'liste_lesen', verb: 'ansehen', on: 'k3-liste', doc: 'liste', lines: ['Einundvierzig Namen. Mara hat ein Gedächtnis für Namen.'] },
    { id: 'seekarte_fertig', verb: 'ansehen', on: 'seekarte', if: 'l_namen', lines: ['Tonne, Bake, Boje. Alle anwesend. Nur nicht an Bord.'] },
    ...fehlt('seekarte', 'mara', 'l_namen', ['k3-liste'], 'Die Passagierliste hat gerade jemand anderes. Ich brauche sie hier in der Hand.'),
    { id: 'seekarte_ansehen', verb: 'ansehen', on: 'seekarte', panel: 'seekarte' },
    { id: 'seekarte_benutzen', verb: 'benutzen', on: 'seekarte', panel: 'seekarte' },
    { id: 'seekarte_item', verb: 'benutzen', on: 'seekarte', item: 'k3-liste', panel: 'seekarte' },
    { id: 'tarif', verb: 'ansehen', on: 'tariftafel', if: { is: 'mara' }, doc: 'tariftafel', effects: [{ set: 'l_tarif' }], lines: ['Erwachsene, Kinder, Hunde, Fahrräder, Stückgut. Kisten sind am billigsten. Sie beschweren sich ja auch nicht.'] },
    { id: 'tarif_andere', verb: 'ansehen', on: 'tariftafel', doc: 'tariftafel', effects: [{ set: 'l_tarif' }], lines: ['Fünf Tarife von E bis S. Ein Hund kostet weniger als ein Fahrrad. Er lehnt aber auch schlechter.'] },
    {
      id: 'kasse_kurz', verb: 'ansehen', on: 'kasse', if: { all: ['!l_kasse', 'l_liste', { is: 'mara' }, { mode: 'entspannt' }] }, effects: [{ set: 'l_kasse' }],
      lines: ['168,10 Mark für einundvierzig Karten. Macht 4,10 das Stück.', 'Für 4,10 fährt laut Tarif kein Mensch. Nicht einmal ein Hund. Für 4,10 fährt eine Kiste Stückgut.', ['', 'Unten auf dem Streifen steht eine Vorgangsnummer: 41/78.']],
    },
    {
      id: 'kasse_kurz_benutzen', verb: 'benutzen', on: 'kasse', if: { all: ['!l_kasse', 'l_liste', { is: 'mara' }, { mode: 'entspannt' }] }, effects: [{ set: 'l_kasse' }],
      lines: ['168,10 Mark durch einundvierzig. Die Kasse sagt: 4,10 das Stück.', 'Für 4,10 fährt laut Tarif kein Mensch. Nicht einmal ein Hund. Für 4,10 fährt eine Kiste Stückgut.', ['', 'Unten auf dem Streifen steht eine Vorgangsnummer: 41/78.']],
    },
    { id: 'kasse_fertig', verb: 'ansehen', on: 'kasse', if: 'l_kasse', lines: ['Einundvierzigmal Tarif S. Die Kasse hat nie behauptet, dass es Menschen sind.'] },
    { id: 'kasse_ansehen', verb: 'ansehen', on: 'kasse', panel: 'kasse' },
    { id: 'kasse_benutzen', verb: 'benutzen', on: 'kasse', panel: 'kasse' },
    { id: 'kasse_oeffnen', verb: 'oeffnen', on: 'kasse', lines: ['168 Mark und ein Groschen. Alles in Münzen. Wer zahlt so etwas passend?'] },
    { id: 'karten_nehmen', verb: 'nehmen', on: 'baenke', lines: ['Dann wären es vierzig. Und jemand würde zählen.'] },
    { id: 'baenke_reden', verb: 'reden', on: 'baenke', lines: ['„Guten Abend.“', ['', 'Einundvierzig Platzkarten schweigen.']] },
    { id: 'baenke_setzen', verb: 'benutzen', on: 'baenke', lines: ['Alles reserviert. Ich stehe lieber.'] },

    // ---------------------------------------------------------------- Ada: das Schiff erinnert sich
    { id: 'lot_fertig', verb: 'ansehen', on: 'echolot', if: 's_echo', lines: ['Eine Linie, ruhig und scharf. So sieht Ehrlichkeit aus.'] },
    { id: 'lot_ansehen', verb: 'ansehen', on: 'echolot', panel: 'echolot' },
    { id: 'lot_benutzen', verb: 'benutzen', on: 'echolot', panel: 'echolot' },
    { id: 'schalt_leer', verb: 'oeffnen', on: 'schaltkasten', if: 's_luke', lines: ['Die Walze ist leer. Der Streifen ist in besseren Händen.'] },
    {
      id: 'schalt_oeffnen', verb: 'oeffnen', on: 'schaltkasten', if: { is: 'ada' }, effects: [{ set: 's_luke' }, { gain: 'k3-lukenstreifen', who: 'ada' }],
      lines: ['Vier Schrauben, vier Sekunden.', 'Der Schreiber vom Lukenmotor. Zweimal Strom heute Nacht. Die Luke war offen und wieder zu.'],
    },
    { id: 'schalt_andere', verb: 'oeffnen', on: 'schaltkasten', lines: ['Verschraubt. Ada hat für jede Schraube den richtigen Dreher. Und für jede falsche auch.'] },
    { id: 'schalt_benutzen', verb: 'benutzen', on: 'schaltkasten', lines: ['Der rote Hebel öffnet die Ladeluke. Oder schließt sie. Ich will zuerst wissen, wann das jemand zuletzt getan hat.'] },
    { id: 'schalt_ansehen', verb: 'ansehen', on: 'schaltkasten', if: { all: [{ is: 'ada' }, '!s_luke'] }, lines: ['Ein Schreiber für den Strom am Lukenmotor. Hinter der Klappe müsste der Streifen von heute stecken.'] },
    { id: 'schalt_ansehen_andere', verb: 'ansehen', on: 'schaltkasten', lines: ['Ein grauer Kasten mit rotem Hebel. Eine Nadel hat Hügel auf Papier gemalt. Das ist etwas für Ada.'] },
    { id: 'logbuch', verb: 'ansehen', on: 'logbuch', if: { is: 'ada' }, doc: 'logbuch', effects: [{ set: 's_log' }], lines: ['22:35 Uhr fest, mit Ruck. So ein Ruck steht auf jedem Schreiber. Damit kann ich Zeiten anlegen.'] },
    { id: 'logbuch_andere', verb: 'ansehen', on: 'logbuch', doc: 'logbuch', effects: [{ set: 's_log' }], lines: ['22:35 Uhr fest, mit einem kräftigen Ruck. Das sollte Ada wissen.'] },
    { id: 'logbuch_oeffnen', verb: 'oeffnen', on: 'logbuch', doc: 'logbuch', effects: [{ set: 's_log' }], lines: ['22:35 Uhr fest, mit einem kräftigen Ruck. Danach kein Eintrag.'] },
    { id: 'tisch_fertig', verb: 'ansehen', on: 'schreiberpult', if: 'S', lines: ['Drei Streifen, ein Lineal, eine Uhrzeit: 22:50.'] },
    ...fehlt('schreiberpult', 'ada', 'S', ['k3-echostreifen', 'k3-lukenstreifen'], 'Ich brauche beide Streifen hier auf dem Pult. Einen hat gerade jemand anderes.'),
    { id: 'tisch_ansehen', verb: 'ansehen', on: 'schreiberpult', panel: 'streifen' },
    { id: 'tisch_benutzen', verb: 'benutzen', on: 'schreiberpult', panel: 'streifen' },
    { id: 'tisch_echo', verb: 'benutzen', on: 'schreiberpult', item: 'k3-echostreifen', panel: 'streifen' },
    { id: 'tisch_luke', verb: 'benutzen', on: 'schreiberpult', item: 'k3-lukenstreifen', panel: 'streifen' },
    { id: 'funk_ada', verb: 'ansehen', on: 'funkgeraet', if: { is: 'ada' }, lines: ['Letzter Kontakt: Hafenamt, 22:20 Uhr. Da hat ihr jemand die 00:35 durchgegeben. Noch vor dem Anlegen.'] },
    { id: 'funk', verb: 'ansehen', on: 'funkgeraet', lines: ['Es rauscht auf der Welle vom Hafenamt. Das Amt rauscht zurück.'] },
    { id: 'rad_drehen', verb: 'benutzen', on: 'steuerrad', lines: [['boysen', 'Finger weg vom Rad! Ich bin schon einmal nicht angekommen!']] },
    { id: 'glocke_laeuten_k3', verb: 'benutzen', on: 'glocke_k3', lines: [['', 'Es macht „pff“.'], ['boysen', 'Erst wenn ich da bin! Ordnung muss sein!']] },
    { id: 'nock_oeffnen', verb: 'oeffnen', on: 'nock', lines: [['boysen', 'Bleibt zu! Einen Schritt da raus, und ich bin unerlaubt angekommen!']] },
    { id: 'buero_oeffnen', verb: 'oeffnen', on: 'buero', lines: ['Zu. An der Scheibe steht: „Bin gleich da.“ Das Papier ist vergilbt.'] },
    { id: 'umriss_reden', verb: 'reden', on: 'umriss', lines: ['Hallo da oben!', ['boysen', 'Hier ist keiner!'], 'Das klang nach jemandem.'] },
    { id: 'moewe_reden', verb: 'reden', on: 'moewe', lines: ['Sie schreit einmal zurück. Das war heute das klarste Gespräch.'] },
    { id: 'leine', verb: 'benutzen', on: 'poller', lines: ['Dann wäre sie tatsächlich noch nicht da. Lieber nicht.'] },

    // ---------------------------------------------------------------- Laderaum
    { id: 'abdruecke_fertig', verb: 'ansehen', on: 'abdruecke', if: 'z_kran', lines: ['Fünfmal acht und einer. Grete Tonne stand vermutlich ganz vorn. Sie wirkt so.'] },
    { id: 'abdruecke_ansehen', verb: 'ansehen', on: 'abdruecke', panel: 'kran' },
    { id: 'abdruecke_benutzen', verb: 'benutzen', on: 'abdruecke', panel: 'kran' },
    { id: 'block_fertig', verb: 'ansehen', on: 'block', if: 'z_block', lines: ['An: Fischhalle, Tor 2. In Graphit, aber gültig.'] },
    { id: 'block_ansehen', verb: 'ansehen', on: 'block', panel: 'block' },
    { id: 'block_benutzen', verb: 'benutzen', on: 'block', panel: 'block' },
    { id: 'block_nehmen', verb: 'nehmen', on: 'block', lines: ['Der ist am Pult festgeschraubt. Der Stift ist angebunden. Man hat hier Erfahrung.'] },
    { id: 'pumpe_benutzen', verb: 'benutzen', on: 'pumpe', lines: [['', 'Es gluckst. Ein Rest Wasser verschwindet.'], ['boysen', 'Danke! Mach ich sonst jeden November selbst!']] },
  ],

  triggers: [
    {
      id: 'salon', if: { in: 'k3-salon' },
      lines: [
        ['', 'Auf den Bänken stecken einundvierzig Platzkarten. Das Gepäcknetz ist leer. Kein Polster ist eingedrückt.'],
        'Hallo?',
        ['', 'Im Bordlautsprecher knackt es.'],
        ['boysen', 'Hier spricht niemand! Es ist auch niemand an Bord!'],
        'Das kam von der Brücke.',
      ],
    },
    { id: 'l_fertig', if: { all: ['l_namen', 'l_kasse'] }, effects: [{ set: 'L' }], lines: [['mara', 'Sie heißen wie Seezeichen und reisen wie Kisten. Diese Passagiere hatten nie Hunger.']] },
    { id: 'alle_drei', if: { all: ['A', 'L', 'S', '!D'] }, lines: ['Angekommen, bezahlt, ausgeräumt. Das reicht für ein Gespräch mit der Kapitänin.'] },
    {
      id: 'laderaum', if: { all: ['D', { in: 'k3-laderaum' }] }, effects: [{ set: 'z_da' }, { goto: 'k3-laderaum', who: 'all' }],
      lines: [
        ['', 'Der Laderaum ist leer. Auf dem nassen Boden zeichnen sich Rechtecke ab. Viele Rechtecke.'],
        ['bodo', 'Einundvierzig. Ich habe zweimal gezählt.'],
        ['ada', 'Der Regen fällt nur unter die Luke. Nass ist es trotzdem überall.'],
        ['boysen', 'Na los! Rechnet! Ich platze gleich!'],
      ],
    },
  ],

  goals: [
    { id: 'z3_salon', text: 'An Bord der Henriette gehen und jemanden finden', until: 'a_frage' },
    { id: 'z3_ordnung', text: 'In der Hafenordnung nachlesen, wann ein Schiff angekommen ist', if: 'a_frage', until: 'a_ordnung' },
    { id: 'z3_tide', text: 'Bodo: die echte Ankunftszeit mit der Tide belegen', if: { all: ['a_frage', 'a_ordnung'] }, until: 'a_tide' },
    { id: 'z3_ansage', text: 'Bodo: die Ankunft ausrufen', if: 'a_tide', until: 'A' },
    { id: 'z3_liste', text: 'Mara: herausfinden, wer auf der Passagierliste steht', until: 'l_namen' },
    { id: 'z3_kasse', text: 'Mara: prüfen, welchen Tarif die Passagiere bezahlt haben', if: 'l_liste', until: 'l_kasse' },
    { id: 'z3_echo', text: 'Ada: das Echolot zum Reden bringen', until: 's_echo' },
    { id: 'z3_luke', text: 'Ada: nachsehen, wann die Ladeluke zuletzt offen war', if: 's_echo', until: 's_luke' },
    { id: 'z3_streifen', text: 'Ada: am Schreiberpult ablesen, wann das Schiff leichter wurde', if: { all: ['s_echo', 's_luke'] }, until: 'S' },
    { id: 'z3_boysen', text: 'Der Kapitänin sagen, was wir wissen', if: { all: ['A', 'L', 'S'] }, until: 'D' },
    { id: 'z3_laderaum', text: 'Durch die grüne Tür in den Laderaum', if: 'D', until: 'z_da' },
    { id: 'z3_kran', text: 'Herausfinden, wie die Abdrücke entstanden sind', if: 'z_da', until: 'z_kran' },
    { id: 'z3_block', text: 'Bodo: den Schreibblock lesbar machen', if: 'z_kran', until: 'z_block' },
    { id: 'z3_paket', text: 'Mara: Boysen nach dem Paket fragen', if: 'z_block', until: 'z_absender' },
    { id: 'z3_uebergabe', text: 'Mara: Bodo das Paket geben', if: 'z_absender', until: 'E' },
  ],

  insights: [
    { id: 'i3_frage', flag: 'a_frage', text: 'Kapitänin Boysen darf erst um 00:35 Uhr ankommen. Diese Uhrzeit fällt aus.' },
    { id: 'i3_ordnung', flag: 'a_ordnung', text: 'Ein Schiff ist da, sobald seine Ankunft mit belegter Uhrzeit ausgerufen wurde. Im Zweifel gilt die Tide.' },
    { id: 'i3_tide', flag: 'a_tide', text: 'Der Farbstrich am Dalben beweist: Die Henriette legte um 22:35 Uhr an.' },
    { id: 'i3_liste', flag: 'l_liste', text: 'Auf der Passagierliste stehen einundvierzig Namen in einer Handschrift.' },
    { id: 'i3_tarif', flag: 'l_tarif', text: 'Tarife: E Erwachsene 12,30. K Kinder 6,20. H Hunde 4,20. R Fahrräder 5,40. S Stückgut je Kiste 4,10.' },
    { id: 'i3_namen', flag: 'l_namen', text: 'Die Passagiere heißen wie Seezeichen. Ihre Plätze sind die Nummern auf der Seekarte.' },
    { id: 'i3_kasse', flag: 'l_kasse', text: 'Bezahlt wurde einundvierzigmal Stückgut, Vorgang 41/78.' },
    { id: 'i3_log', flag: 's_log', text: 'Laut Logbuch war das Schiff um 22:35 Uhr fest, mit einem kräftigen Ruck.' },
    { id: 'i3_s', flag: 'S', text: 'Um 22:50 Uhr wurde das Schiff leichter: fünf große Stufen, eine kleine.' },
    { id: 'i3_kran', flag: 'z_kran', text: 'Die Passagiere waren Kisten. Fünfmal acht hob der Kran, eine kam auf die Karre.' },
    { id: 'i3_block', flag: 'z_block', text: 'Lagerschein: 41 Kisten, 22:50 Uhr, an Fischhalle, Tor 2.' },
    { id: 'i3_absender', flag: 'z_absender', text: 'Boysen hat das Paket geschickt, an den Leiter von Abteilung IV. Das ist Bodo.' },
    { id: 'i3_e', flag: 'E', text: 'Als „Zurückgetretener“ darf Bodo das Paket nicht annehmen. Noch nicht.' },
  ],

  hints: [
    { id: 'h3_a1', question: 'Wie kommt ein Schiff an, das nicht da sein darf?', if: { any: ['!a_frage', '!a_ordnung'] }, until: 'a_tide', stages: ['Auf dem Schiff ist jemand. Man hört es.', 'Die Kapitänin auf der Brücke sagt, warum sie nicht reden darf. Die Regel dazu hängt am Anleger.', 'Geh durch den Salon auf die Brücke, frag Swantje Boysen, warum sie nicht reden darf, und lies dann am Anleger die Hafenordnung.'] },
    { id: 'h3_a2', question: 'Wie belegt man die echte Ankunftszeit?', if: { all: ['a_frage', 'a_ordnung'] }, until: 'a_tide', stages: ['Das Schiff hat beim Anlegen eine Spur hinterlassen, und das Wasser fällt seitdem.', 'Bodo braucht den Tidenkalender aus dem Salon. Der Farbstrich am Dalben passt zu zwei Uhrzeiten, aber nur eine liegt nach der Abfahrt um 21:05 Uhr.', 'Nimm mit Bodo den Tidenkalender aus dem Prospektkasten. Benutze mit ihm den Dalben und stell 22:35 Uhr ein.'] },
    { id: 'h3_a3', question: 'Wie ruft man eine Ankunft aus?', if: 'a_tide', until: 'A', stages: ['Der Kasten am Lautsprechermast kennt nur einzelne Wörter.', 'Der Satz sagt, wer wann was getan hat. Zahlen spricht man auf Deutsch von hinten: zwei und zwanzig.', 'Benutze mit Bodo den Ansagekasten: Die Henriette, ist um, zwei, und, zwanzig, Uhr, fünf, und, dreißig, angekommen.'] },
    { id: 'h3_l1', question: 'Wer sind die Passagiere?', if: '!l_namen', until: 'l_namen', stages: ['Die Namen klingen, als hätte man sie schon einmal gelesen. Nur nicht an einer Klingel.', 'Mara sollte die Passagierliste aus dem Salon mit der Seekarte auf der Brücke vergleichen. Die Bemerkungen beschreiben kein Gesicht.', 'Nimm mit Mara im Salon die Liste und benutze auf der Brücke die Seekarte. Grete ist die grüne Tonne, Ingo die rote Kugel, Jens das Gerüst, Wiebke der Ast, Lars die lange Stange, Frieda das Licht.'] },
    { id: 'h3_l2', question: 'Was haben die Passagiere bezahlt?', if: 'l_liste', until: 'l_kasse', stages: ['168,10 Mark sind wenig für einundvierzig Leute.', 'Die Tariftafel im Salon erklärt die Buchstaben auf der Kasse. Wie viele Karten es waren, weißt du.', 'Lies die Tariftafel im Salon. Benutze dann mit Mara die Kasse: Tarif S, 41 Karten.'] },
    { id: 'h3_s1', question: 'Was weiß das Echolot?', if: '!s_echo', until: 's_echo', stages: ['Das Bild ist unscharf, weil jemand an den Reglern war.', 'Der Bereich muss zur Wassertiefe am Kai passen. Die steht auf einem Schild am Anleger: 4 Meter.', 'Benutze mit Ada das Echolot auf der Brücke. Bereich 5 m, Verstärkung in die Mitte, dann drucken.'] },
    { id: 'h3_s2', question: 'Wann wurde das Schiff leichter?', if: 's_echo', until: 'S', stages: ['Ein Streifen allein hat keine Uhrzeit. Mehrere erinnern sich an denselben Ruck.', 'Der Lukenschaltkasten im Salon hat auch einen Schreiber. Und im Logbuch steht, wann das Schiff fest war.', 'Öffne mit Ada den Schaltkasten, lies das Logbuch und benutze auf der Brücke das Schreiberpult. Alle Rucke auf 22:35 Uhr, das Lineal auf 22:50 Uhr.'] },
    { id: 'h3_d', question: 'Wie kommen wir in den Laderaum?', if: { all: ['A', 'L', 'S'] }, until: 'z_da', stages: ['Boysen darf nichts erzählen, aber alles bestätigen.', 'Ihr wisst jetzt, wann sie ankam, wer mitfuhr und wann das Schiff leer wurde. Sagt es ihr.', 'Sprich auf der Brücke mit Boysen: „Wir wissen es.“ Geh dann im Salon durch die grüne Tür.'] },
    { id: 'h3_z1', question: 'Wie kamen die Passagiere von Bord?', if: 'z_da', until: 'z_kran', stages: ['Zähl die Fächer im Kranrahmen.', 'Fünf Rahmen zu acht ergeben vierzig. Übrig bleibt der Abdruck mit der Karrenspur.', 'Leg den Rahmen quer auf A1, E1, B3 und A5. Dreh ihn und leg ihn hochkant auf F3.'] },
    { id: 'h3_z2', question: 'Wohin gingen die Kisten?', if: 'z_kran', until: 'z_block', stages: ['Das oberste Blatt fehlt. Das darunter hat alles mitgefühlt.', 'Bodo hat einen weichen Bleistift. Damit kommen die Rillen im Schreibblock zum Vorschein.', 'Benutze mit Bodo den Schreibblock, fahr über alle Zeilen und wähl „An: Fischhalle“.'] },
    { id: 'h3_z3', question: 'Wem gehört das Paket?', if: 'z_block', until: 'E', stages: ['Boysen wollte erst über die Ladung reden, dann über die Post.', 'Mara sollte sie jetzt fragen. Der Empfänger steht näher, als man denkt.', 'Sprich mit Mara Boysen auf das Paket an. Gib das Paket danach Bodo.'] },
  ],
};
