import type { Content } from '../../core/types';
import { dialogues } from './dialogues';
import { combine, fallbacks, handover, reactions } from './lines';
import { panels } from './panels';
import { rooms } from './rooms';

// Fortschrittsflags: A Gewicht · B Kälte und Kran · C Kiste 17 · D alles passt zusammen · EIS Kiste offen · Q Belege vorgelegt · E Vermerk.
// Kleinbuchstaben sind Zwischenschritte.
export const content: Content = {
  id: 'nebelhafen-k4',
  end: 'E',
  start: {
    room: 'k4-fischhalle',
    active: 'mara',
    unlocked: ['mara', 'bodo', 'ada'],
    discovered: ['k4-fischhalle'],
    inventory: { mara: ['paket'], bodo: ['nachweis'], ada: ['kassette'] },
    rooms: { mara: 'k4-fischhalle', bodo: 'k4-fischhalle', ada: 'k4-fischhalle' },
  },
  intro: [
    ['', 'Fischhalle Nebelhafen. Donnerstag, 26:30 Uhr.'],
    ['matthes', 'Geschlossen. Es sei denn, Sie kaufen.'],
    ['mara', 'Wir suchen einundvierzig Kisten.'],
    ['matthes', 'Dann haben Sie sie gefunden. Drei auf dem Band, der Rest im Kühlraum. Nicht anlehnen, die gehören dem Hafenamt.'],
    ['bodo', 'Laut Papier sind darin Seezeichenlampen.'],
    ['ada', 'Warum stellt man Lampen in einen Kühlraum?'],
    ['matthes', 'Das hat mich noch nie jemand gefragt. Und ich habe es noch nie jemanden gefragt.'],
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
    { id: 'matthes', name: 'Hilke Matthes' },
    { id: 'quast', name: 'Dr. Quast' },
  ],

  items: [
    { id: 'paket', name: 'Paket', look: { mara: 'Für den Leiter von Abteilung IV. Der steht neben mir und darf es nicht annehmen.', bodo: 'Es ist für mich. Laut Papier gibt es mich aber nicht mehr.', ada: 'Es klappert nicht, es tickt nicht. Es wartet.' } },
    { id: 'nachweis', name: 'Wartungsnachweis 23-b', look: { bodo: 'Abteilung IV, Wartung. Er gilt für alles, was misst, zeigt oder leuchtet.', alle: 'Gestempelt und gelocht. Bodo sagt, damit darf man Geräte warten.' } },
    { id: 'kassette', name: 'Zeitbeleg auf Kassette', look: { ada: 'Freitag, Übernahme. Übernommen wurde inzwischen. Einundvierzig Mal.', alle: 'Der Funkspruch vom Hafenamt. Gesendet um 21:10 Uhr.' } },
    { id: 'k4-frachtliste', name: 'Frachtliste', look: { alle: 'Einundvierzig Lampen, einundvierzig verschiedene Gewichte.' } },
    { id: 'k4-protokoll', name: 'Wiegeprotokoll', look: { bodo: 'Dreimal dreiunddreißig Kilo. Mit Datum, Uhrzeit und leichter Fassungslosigkeit.', alle: 'Laut Papier 18, 41 und 27 Kilo. Auf der Waage dreimal 33.' } },
    { id: 'k4-karte', name: 'Fahrerkarte 2', look: { ada: 'Kranführer. Öffnet den Kranschreiber. Er selbst ist seit 1989 im Urlaub.', alle: 'Eine Karte aus Blech mit einer Zwei darauf.' } },
    { id: 'k4-kranstreifen', name: 'Kranstreifen', look: { alle: 'Um 24:50 Uhr eine letzte Fahrt. Mit Karte 1.' } },
    { id: 'k4-brot', name: 'Matjesbrötchen', look: { mara: 'Für Dr. Quast, ohne Zwiebeln. Kurierregel drei: Nicht abbeißen.', bodo: 'Ein Matjes im Dienst.', ada: 'Ohne Zwiebeln. Der Mann nimmt Rücksicht. Auf wen eigentlich?' } },
    { id: 'k4-quittung', name: 'Quittung', look: { alle: '„Ein Matjesbrötchen wurde erhalten.“ Unterschrift: H. Quast, mit einer Schleife am Q.' } },
    { id: 'k4-mappe', name: 'Mappe mit Frachtzetteln', look: { mara: 'Fünfzehn Jahre auf gelbem Papier. So dünn, dass man durchsehen kann. Dafür brauche ich einen Tisch und Licht.', alle: 'Gelbe Zettel, dünn wie Zwiebelhaut. Mara möchte sie gegen das Licht halten.' } },
    { id: 'k4-eisblock', name: 'Eisblock mit Frachtzettel', look: { alle: 'Er tropft.' } },
    { id: 'k4-stempel', name: 'Stempel NZ 4', look: { alle: 'Oval, doppelter Rand, NZ 4.' } },
  ],

  rules: [
    // ---------------------------------------------------------------- A: Gewicht
    {
      id: 'band_bodo', verb: 'ansehen', on: 'band', if: { all: [{ is: 'bodo' }, '!a_band'] }, effects: [{ set: 'a_band' }],
      lines: [
        ['', 'Drei Kisten, Nummer 8, 23 und 35. Auf jeder klebt ein Zettel: „1 Seezeichenlampe. Gewicht: siehe Frachtliste.“'],
        'Jede Seezeichenlampe wurde einzeln gebaut. Keine wiegt so viel wie die andere. Das kann man prüfen.',
        'Dafür brauche ich die Frachtliste. Akteneinsicht beantragt man beim Hafenkontor.',
      ],
    },
    { id: 'band_nachher', verb: 'ansehen', on: 'band', if: 'EIS', lines: ['Nummer 8 steht offen. Sie tropft auf das Band, das Band tropft auf den Boden, der Boden sagt nichts.'] },
    { id: 'band_bodo2', verb: 'ansehen', on: 'band', if: { is: 'bodo' }, lines: ['Nummer 8, 23 und 35. Gewicht: siehe Frachtliste.'] },
    { id: 'band_mara', verb: 'ansehen', on: 'band', if: { is: 'mara' }, lines: ['Kein Absender, kein Aufkleber von unterwegs. Diese Kisten sind viel gereist und nie irgendwo gewesen.'] },
    { id: 'band_ada', verb: 'ansehen', on: 'band', lines: ['Es klappert nichts. Eine Lampe im Karton klappert immer.'] },
    { id: 'band_oeffnen', verb: 'oeffnen', on: 'band', if: { is: 'bodo' }, lines: ['Dienstsiegel des Hafenamts. Aufbrechen darf es nur, wer es angebracht hat.'] },
    { id: 'band_oeffnen_mara', verb: 'oeffnen', on: 'band', if: { is: 'mara' }, lines: ['Fremde Sendung, fremdes Siegel. Nicht meine Tour.'] },
    { id: 'band_oeffnen2', verb: 'oeffnen', on: 'band', lines: ['Ich könnte. Bodo guckt.'] },
    { id: 'band_nehmen', verb: 'nehmen', on: 'band', lines: ['Schwer. Und kälter, als Holz sein sollte.'] },
    {
      id: 'liste_lesen', verb: 'ansehen', on: 'k4-frachtliste', doc: 'frachtliste', lines: ['Nummer 8: 18 Kilo. Nummer 23: 41 Kilo. Nummer 35: 27 Kilo.'],
    },
    {
      id: 'nachweis_waage', verb: 'geben', on: 'matthes', item: 'nachweis', if: '!a_waage', effects: [{ set: 'a_waage' }],
      lines: [
        ['matthes', 'Wartung, Abteilung IV. Für Lampen und Messgeräte.'],
        ['matthes', 'Die Waage hat zuletzt mein Vater gewartet. Mit dem Hammer. Bitte sehr, sie gehört Ihnen.'],
      ],
    },
    { id: 'nachweis_waage2', verb: 'geben', on: 'matthes', item: 'nachweis', lines: [['matthes', 'Hab ich gesehen. Wiegen Sie, bevor ich Miete nehme.']] },
    {
      id: 'nachweis_an_waage', verb: 'benutzen', on: 'waage', item: 'nachweis', if: '!a_waage',
      lines: [['matthes', 'Die Waage kann nicht lesen. Ich schon. Zeigen Sie her.']],
    },
    { id: 'waage_benutzen', verb: 'benutzen', on: 'waage', if: '!A', panel: 'k4-waage' },
    { id: 'liste_waage', verb: 'benutzen', on: 'waage', item: 'k4-frachtliste', if: '!A', panel: 'k4-waage' },
    { id: 'waage_ansehen', verb: 'ansehen', on: 'waage', if: { all: [{ is: 'bodo' }, '!A', 'a_waage', 'a_band', { has: 'k4-frachtliste' }] }, panel: 'k4-waage' },
    { id: 'waage_fertig', verb: 'benutzen', on: 'waage', lines: ['Der Balken steht noch immer waagerecht. Er hat sich daran gewöhnt.'] },
    { id: 'waage_look_bodo', verb: 'ansehen', on: 'waage', if: { is: 'bodo' }, lines: ['Der Zeiger klemmt seit Jahren. Gewogen wird mit den Messingsteinen, darunter ist ein Balken. Kein Strom, keine Meinung.'] },
    { id: 'waage_look_mara', verb: 'ansehen', on: 'waage', if: { is: 'mara' }, lines: ['Auf dem Zifferblatt steht null. Seit Jahren. Daneben eine Reihe Messingsteine.'] },
    { id: 'waage_look', verb: 'ansehen', on: 'waage', lines: ['Zeiger kaputt, Balken heil. Mit den Steinen ist sie das ehrlichste Gerät der Halle.'] },

    // ---------------------------------------------------------------- B: Kälte und Kran
    {
      id: 'aggregat_ada', verb: 'ansehen', on: 'aggregat', if: { is: 'ada' }, effects: [{ set: 'b_takt' }],
      lines: [
        ['', 'Typenschild: „Taut alle zwei Stunden für drei Minuten selbsttätig ab.“ Der Drehschalter daneben steht auf „Hand“.'],
        'Alle zwei Stunden ein kleiner Zacken. Den macht die Anlage selbst.',
        'Der Schalter ist etwas anderes. Den hat jemand umgelegt und den Schlüssel mitgenommen.',
      ],
    },
    { id: 'aggregat_bodo', verb: 'ansehen', on: 'aggregat', if: { is: 'bodo' }, lines: ['Ein Schalter ohne Schlüssel. Jemand möchte nicht, dass es wieder kalt wird.'] },
    { id: 'aggregat_mara', verb: 'ansehen', on: 'aggregat', lines: ['Der Motor brummt, aber er meint es nicht so.'] },
    { id: 'aggregat_benutzen', verb: 'benutzen', on: 'aggregat', if: { is: 'ada' }, lines: ['Ohne Schlüssel lässt es sich nicht zurückstellen. Es taut ab bis 30 Uhr. Dann ist hier alles leer, was nicht Fisch ist.'] },
    {
      id: 'entnahme_lesen', verb: 'ansehen', on: 'entnahme', doc: 'entnahme', effects: [{ set: 'b_zettel' }],
      lines: ['19:30 Uhr Kabeljau, 22:55 Uhr einundvierzig Kisten. Sonst ist niemand hineingegangen. Sagt der Zettel.'],
    },
    { id: 'temp_ansehen', verb: 'ansehen', on: 'schreiber_temp', if: '!b_scheibe', panel: 'k4-scheibe' },
    { id: 'temp_benutzen', verb: 'benutzen', on: 'schreiber_temp', panel: 'k4-scheibe' },
    { id: 'temp_fertig', verb: 'ansehen', on: 'schreiber_temp', lines: ['24:50 Uhr: Tür auf. 26:00 Uhr: Abtauen. Die Nadel steigt weiter.'] },
    {
      id: 'kasten_ansehen', verb: 'ansehen', on: 'kartenkasten',
      lines: [
        ['', 'Drei Haken für die Fahrerkarten des Krans. „1 Amtsleitung“, „2 Kranführer“, „3 Besucher“.'],
        'Haken eins ist leer.',
      ],
    },
    { id: 'kasten_karte', verb: 'nehmen', on: 'kartenkasten', if: { all: ['!b_karte', '!b_streifen', { is: 'ada' }] }, effects: [{ set: 'b_karte' }, { gain: 'k4-karte', who: 'ada' }],
      lines: ['Karte 2. Ich leihe sie mir.', ['quast', 'Das wird gesehen. Es wird nichts dagegen eingewendet.']] },
    { id: 'kasten_andere', verb: 'nehmen', on: 'kartenkasten', if: '!b_karte', lines: ['Fahrerkarten für den Kran. Das ist Adas Führerscheinklasse.'] },
    { id: 'kasten_leer', verb: 'nehmen', on: 'kartenkasten', lines: ['Haken drei ist für Besucher. Besucher dürfen nur gucken.'] },
    { id: 'kasten_oeffnen', verb: 'oeffnen', on: 'kartenkasten', lines: ['Er steht schon offen. Hier wird nichts versteckt, nur einsortiert.'] },
    {
      id: 'schreiber_karte', verb: 'benutzen', on: 'kranschreiber', item: 'k4-karte', if: { all: [{ is: 'ada' }, '!b_streifen'] }, doc: 'kranstreifen',
      effects: [{ set: 'b_streifen' }, { lose: 'k4-karte' }, { gain: 'k4-kranstreifen', who: 'ada' }],
      lines: [
        ['', 'Die Klappe springt auf. Im Schlitz für den Fahrer steckt schon eine Karte. Es ist die Eins.'],
        'Zweiundvierzig Fahrten. Aber es sind nur einundvierzig Kisten.',
        'Die letzte ging um 24:50 Uhr nach oben. Und dann steht da nichts mehr. Kein Absetzen.',
      ],
    },
    { id: 'schreiber_karte_andere', verb: 'benutzen', on: 'kranschreiber', item: 'k4-karte', lines: ['Ada soll das machen. Sie weiß, wo die Finger hingehören.'] },
    {
      id: 'schreiber_kurz', verb: 'oeffnen', on: 'kranschreiber', if: { all: [{ is: 'ada' }, '!b_streifen', { mode: 'entspannt' }] }, doc: 'kranstreifen',
      effects: [{ set: 'b_streifen' }, { lose: 'k4-karte' }, { gain: 'k4-kranstreifen', who: 'ada' }],
      lines: [
        ['', 'Die Klappe steht einen Spalt offen. Im Schlitz für den Fahrer steckt noch eine Karte. Es ist die Eins.'],
        'Zweiundvierzig Fahrten. Aber es sind nur einundvierzig Kisten.',
        'Die letzte ging um 24:50 Uhr nach oben. Und dann steht da nichts mehr. Kein Absetzen.',
      ],
    },
    { id: 'schreiber_offen', verb: 'ansehen', on: 'kranschreiber', if: 'b_streifen', lines: ['Klappe offen, Streifen raus. Karte 1 steckt noch. Damit fährt der Kran.'] },
    { id: 'schreiber_kurz_look', verb: 'ansehen', on: 'kranschreiber', if: { all: [{ is: 'ada' }, { mode: 'entspannt' }] }, lines: ['Schreibt jede Fahrt mit. Die Klappe ist nicht richtig zu. Die kann ich öffnen.'] },
    { id: 'schreiber_look', verb: 'ansehen', on: 'kranschreiber', if: { is: 'ada' }, lines: ['Schreibt jede Fahrt mit. Die Klappe geht nur mit einer Fahrerkarte auf. Die hängen dort, wo jemand den Kran verwaltet.'] },
    { id: 'schreiber_look2', verb: 'ansehen', on: 'kranschreiber', lines: ['Eine Papierwalze hinter Glas, die alles aufschreibt. Bodo würde ihn mögen, Ada kann ihn lesen.'] },
    { id: 'schreiber_zu', verb: 'oeffnen', on: 'kranschreiber', if: '!b_streifen', lines: ['Zu. Im Deckel ist ein Schlitz für eine Fahrerkarte.'] },
    { id: 'streifen_lesen', verb: 'ansehen', on: 'k4-kranstreifen', doc: 'kranstreifen', lines: ['Letzte Fahrt 24:50 Uhr: Seil 5 auf, 3 nach rechts, Ausleger 2 aus, Seil 1 ab. Dann nichts mehr.'] },
    { id: 'anweisung_lesen', verb: 'ansehen', on: 'anweisung', doc: 'anweisung', lines: ['Die Beschriftung der Hebel ist „bei Gelegenheit zu erneuern“. Stand 1966.'] },
    { id: 'haken_c', verb: 'ansehen', on: 'haken', if: 'c_zettel', lines: ['Eine alte Kiste hängt am Kran, mitten über dem Wasser. Auf der Seite steht eine Siebzehn.'] },
    { id: 'haken_look', verb: 'ansehen', on: 'haken', lines: ['Da hängt eine Kiste am Kran, mitten über dem Wasser. Sie dreht sich langsam. Die Nummer ist im Regen nicht zu lesen.'] },
    { id: 'haken_nehmen', verb: 'nehmen', on: 'haken', lines: ['Zwölf Meter Luft dazwischen. Dafür gibt es die Hebel.'] },
    { id: 'hebel_benutzen', verb: 'benutzen', on: 'hebel', panel: 'k4-kran' },
    { id: 'hebel_ansehen', verb: 'ansehen', on: 'hebel', if: { all: ['d_luke', '!d_kran', { is: 'ada' }] }, panel: 'k4-kran' },
    { id: 'hebel_ada', verb: 'ansehen', on: 'hebel', if: { is: 'ada' }, lines: ['Drei Hebel, drei Bewegungen. Die Schilder sind blank gegriffen. Man lernt sie durch Fahren.'] },
    { id: 'hebel_look', verb: 'ansehen', on: 'hebel', lines: ['Drei Hebel ohne Beschriftung. Hier trennt sich Mut von Eignung.'] },

    // ---------------------------------------------------------------- C: Kiste 17
    {
      id: 'brot_geben', verb: 'geben', on: 'quast', item: 'k4-brot', effects: [{ set: 'c_brot' }, { lose: 'k4-brot' }, { gain: 'k4-quittung' }],
      lines: [
        'Lieferung. Matjes, ohne Zwiebeln.',
        ['quast', 'Das wird sehr freundlich gebracht. Um diese Zeit wird sonst nichts mehr gebracht, was man bestellt hat.'],
        ['', 'Er schreibt eine Quittung und liest sie zweimal. Dann unterschreibt er, mit einer kleinen Schleife am Q.'],
        ['quast', 'Der Rest wird als Trinkgeld betrachtet.'],
      ],
    },
    {
      id: 'quittung_geben', verb: 'geben', on: 'matthes', item: 'k4-quittung', effects: [{ set: 'c_mappe' }, { lose: 'k4-quittung' }, { gain: 'k4-mappe' }],
      lines: [
        ['matthes', 'Unterschrieben. Sie sind schneller als mein Neffe, und der fährt Moped.'],
        ['matthes', 'Hier, die Mappe. Alles, was in fünfzehn Jahren mit Kisten zu tun hatte. Sortiert ist sie nicht. Bezahlt schon.'],
      ],
    },
    { id: 'mappe_tisch', verb: 'benutzen', on: 'packtisch', item: 'k4-mappe', if: '!c_zettel', panel: 'k4-zettel' },
    { id: 'mappe_lampe', verb: 'benutzen', on: 'lampe', item: 'k4-mappe', if: '!c_zettel', panel: 'k4-zettel' },
    { id: 'mappe_oeffnen_da', verb: 'oeffnen', on: 'k4-mappe', if: { all: [{ in: 'k4-fischhalle' }, '!c_zettel'] }, panel: 'k4-zettel' },
    { id: 'mappe_oeffnen', verb: 'oeffnen', on: 'k4-mappe', lines: ['Lose gelbe Blätter. Dafür nehme ich den Packtisch in der Fischhalle, da ist Licht.'] },
    { id: 'mappe_fertig', verb: 'benutzen', on: 'packtisch', item: 'k4-mappe', lines: ['Alles gesehen. Vierzig Nummern wurden ersetzt. Eine nicht.'] },
    { id: 'tisch_benutzen', verb: 'benutzen', on: 'packtisch', if: { all: [{ has: 'k4-mappe' }, '!c_zettel'] }, panel: 'k4-zettel' },
    {
      id: 'regal_platz', verb: 'ansehen', on: 'regal', if: { all: ['c_zettel', '!c_platz'] }, effects: [{ set: 'c_platz' }],
      lines: [
        ['', 'Regal an Regal, jeder Platz hat eine Nummer. Sechzehn. Achtzehn.'],
        'Platz siebzehn ist leer. Rundherum Reif, in der Mitte ein nasses Rechteck. Hier stand bis eben etwas.',
      ],
    },
    { id: 'regal_danach', verb: 'ansehen', on: 'regal', if: 'c_platz', lines: ['Sechzehn, Lücke, achtzehn. Im Regal fehlt ein Zahn.'] },
    { id: 'regal_mara', verb: 'ansehen', on: 'regal', if: { is: 'mara' }, lines: ['Kisten bis unter die Decke, alle nummeriert. Neues Holz, alte Nummern. Wie alt ist hier eigentlich was?'] },
    { id: 'regal_bodo', verb: 'ansehen', on: 'regal', if: { is: 'bodo' }, lines: ['Ein vollständiges Regal. Fast. Ich habe das Gefühl, da ist eine Lücke, aber ich weiß noch nicht, ob sie wichtig ist.'] },
    { id: 'regal_ada', verb: 'ansehen', on: 'regal', lines: ['An den Kisten laufen Tropfen hinunter. Außen. Von innen.'] },
    { id: 'regal_oeffnen', verb: 'oeffnen', on: 'regal', lines: ['Jede Kiste trägt ein Dienstsiegel vom Hafenamt, Jahrgang 1993. Das bricht nur, wer es angebracht hat.'] },
    { id: 'regal_nehmen', verb: 'nehmen', on: 'regal', lines: ['Festgefroren. Noch.'] },

    // ---------------------------------------------------------------- D: Luke, Kran, Kiste
    { id: 'luke_ansehen', verb: 'ansehen', on: 'luke', if: 'd_luke', lines: ['Offen. Es regnet auf das Band. Frau Matthes berechnet das vermutlich.'] },
    { id: 'luke_zu', verb: 'ansehen', on: 'luke', lines: ['Zwei Stahlklappen im Dach. Durch sie kam alles herein. Die Kurbel hat Frau Matthes am Gürtel.'] },
    { id: 'luke_oeffnen', verb: 'oeffnen', on: 'luke', if: '!d_luke', lines: [['matthes', 'Finger weg. Aufgekurbelt wird, wenn ich einen Grund sehe.']] },
    {
      id: 'protokoll_geben', verb: 'geben', on: 'matthes', item: 'k4-protokoll', if: { all: ['D', '!d_luke'] }, effects: [{ set: 'd_luke' }],
      lines: [
        ['matthes', '18, 41, 27. Und gewogen dreimal 33.'],
        ['matthes', 'Ich nehme Miete nach Gewicht. Wenn die Papiere lügen, zahlen sie seit Jahren zu wenig. Oder zu viel.'],
        ['matthes', 'Beides regt mich auf.'],
        ['', 'Sie steckt die Kurbel in die Wand und dreht. Über dem Band geht die Dachluke auf. Es regnet herein.'],
      ],
    },
    { id: 'protokoll_frueh', verb: 'geben', on: 'matthes', item: 'k4-protokoll', if: '!D', lines: [['matthes', 'Dreimal dasselbe. Merkwürdig. Bringen Sie mir noch einen Grund mehr, dann werde ich böse.']] },
    { id: 'kiste_oeffnen', verb: 'oeffnen', on: 'kiste17', if: '!EIS', panel: 'k4-kiste' },
    { id: 'kiste_ansehen', verb: 'ansehen', on: 'kiste17', if: { all: [{ is: 'bodo' }, '!EIS'] }, panel: 'k4-kiste' },
    { id: 'kiste_benutzen', verb: 'benutzen', on: 'kiste17', if: '!EIS', panel: 'k4-kiste' },
    { id: 'kiste_look', verb: 'ansehen', on: 'kiste17', if: '!EIS', lines: ['Graues Holz, alte Bänder, eine Plombe von Abteilung IV. Bodo steht davor wie vor einem Klassentreffen.'] },
    { id: 'kiste_offen', verb: 'ansehen', on: 'kiste17', lines: ['Eine Kiste ohne Boden, voll mit einem Nachmittag, den es nicht gibt.'] },

    // ---------------------------------------------------------------- Quast
    { id: 'eisblock_lesen', verb: 'ansehen', on: 'k4-eisblock', doc: 'eiszettel', lines: ['„Angeordnet: H. Quast, Anwärter.“ Die Schrift wird an den Rändern schon blau.'] },
    { id: 'eisblock_oeffnen', verb: 'oeffnen', on: 'k4-eisblock', lines: ['Das macht er gerade von allein.'] },
    {
      id: 'foto_nachher', verb: 'ansehen', on: 'foto', if: 'EIS', doc: 'foto',
      lines: ['Die Kisten stehen nicht auf dem Platz. Das Weiße da ist das Hafenbecken.'],
    },
    { id: 'foto_ada', verb: 'ansehen', on: 'foto', if: { is: 'ada' }, doc: 'foto', lines: ['Komischer Platz. Da gucken Poller aus dem Schnee, aber nur auf einer Seite.'] },
    { id: 'foto_bodo', verb: 'ansehen', on: 'foto', if: { is: 'bodo' }, doc: 'foto', lines: ['Der Winter 1978. Die Kisten habe ich noch selbst verplombt. Der junge Mann sieht stolz aus.'] },
    { id: 'foto_mara', verb: 'ansehen', on: 'foto', doc: 'foto', lines: ['Schnee, Kisten, ein junger Mann mit zu großer Mütze. Das einzige Bild im Raum. Es hängt genau hinter ihm. Er dreht sich nie um.'] },
    { id: 'foto_nehmen', verb: 'nehmen', on: 'foto', lines: [['quast', 'Es wird gebeten, das hängen zu lassen.']] },
    {
      id: 'gib_gewicht', verb: 'geben', on: 'quast', item: 'k4-protokoll', if: { all: ['EIS', '!q_gewicht'] }, effects: [{ set: 'q_gewicht' }],
      lines: [
        ['quast', 'Dreimal dreiunddreißig Kilo. Das wurde nie bemerkt.'],
        ['bodo', 'Es wurde nie gewogen.'],
        ['quast', 'Nein. Es wurde jedes Jahr damit gerechnet.'],
      ],
    },
    {
      id: 'gib_kran', verb: 'geben', on: 'quast', item: 'k4-kranstreifen', if: { all: ['EIS', '!q_kran'] }, effects: [{ set: 'q_kran' }],
      lines: [
        ['quast', '24:50 Uhr, Karte 1. Die Kiste sollte losgelassen werden.'],
        ['ada', 'Wurde sie aber nicht.'],
        ['quast', 'Nein. Es wurde eine Weile hinuntergesehen. Dann wurde Tee gekocht.'],
      ],
    },
    {
      id: 'gib_eis', verb: 'geben', on: 'quast', item: 'k4-eisblock', if: { all: ['EIS', '!q_eis'] }, effects: [{ set: 'q_eis' }],
      lines: [
        ['', 'Der Eisblock steht auf der Schreibunterlage. Quast legt ein Löschblatt darunter. Dann ein zweites.'],
        ['quast', 'Die Handschrift war damals ordentlicher.'],
        ['mara', 'Da steht Ihr Name.'],
        ['quast', 'Es ist ein Name vermerkt. Ja.'],
      ],
    },
    { id: 'gib_gewicht2', verb: 'geben', on: 'quast', item: 'k4-protokoll', if: 'q_gewicht', lines: [['quast', 'Das wurde bereits zur Kenntnis genommen. Es wird auch beim zweiten Mal nicht leichter.']] },
    { id: 'gib_kran2', verb: 'geben', on: 'quast', item: 'k4-kranstreifen', if: 'q_kran', lines: [['quast', 'Der Streifen ist bekannt. Er wurde ja verursacht.']] },
    { id: 'gib_eis2', verb: 'geben', on: 'quast', item: 'k4-eisblock', if: 'q_eis', lines: [['quast', 'Es ist gleich keiner mehr da. Bitte. Es wird nicht gedrängelt.']] },
    { id: 'gib_gewicht_frueh', verb: 'geben', on: 'quast', item: 'k4-protokoll', lines: [['quast', 'Interessant. Und was wird daraus geschlossen?'], 'Das wüsste ich auch gern. Ich behalte es noch.'] },
    { id: 'gib_kran_frueh', verb: 'geben', on: 'quast', item: 'k4-kranstreifen', lines: [['quast', 'Eine Fahrt um 24:50 Uhr. Das wird sich aufklären.'], 'Bestimmt. Nur nicht von allein.'] },
    {
      id: 'gib_paket', verb: 'geben', on: 'quast', item: 'paket',
      lines: [
        ['quast', 'Dieses Paket wurde auf morgen umadressiert. Es wird also nie zu spät kommen.'],
        'Wissen Sie, was drin ist?',
        ['quast', 'Das wurde nicht geprüft. Fremde Post wird nicht geöffnet.'],
      ],
    },
    { id: 'gib_nachweis', verb: 'geben', on: 'quast', item: 'nachweis', lines: [['quast', 'Ein 23-b, vollständig ausgefüllt. Es wird selten so schön gearbeitet.'], ['', 'Er gibt ihn zurück. Mit beiden Händen.']] },
    { id: 'gib_band', verb: 'geben', on: 'quast', item: 'kassette', lines: [['quast', 'Der Funkspruch wurde abgesetzt, damit alles seine Ordnung hat.'], ['quast', 'Dass jemand zuhört, war nicht vorgesehen.']] },
    { id: 'vermerk_benutzen', verb: 'benutzen', on: 'schreibmaschine', if: 'Q', panel: 'k4-vermerk' },
    { id: 'vermerk_ansehen', verb: 'ansehen', on: 'schreibmaschine', if: { all: ['Q', '!E'] }, panel: 'k4-vermerk' },
    { id: 'maschine_look', verb: 'ansehen', on: 'schreibmaschine', lines: ['Eine Triumph, sauber geölt. Das „W“ ist am stärksten abgenutzt. W wie „wurde“.'] },
    { id: 'maschine_benutzen', verb: 'benutzen', on: 'schreibmaschine', lines: [['quast', 'Sie wird noch gebraucht. Es ist nur noch nicht klar, wofür.']] },
    { id: 'tee_nehmen_q', verb: 'nehmen', on: 'tee_quast', lines: [['quast', 'Es wird gern eine Tasse angeboten. Es bleibt meistens bei der Tasse.']] },
    { id: 'akten_oeffnen', verb: 'oeffnen', on: 'akten', lines: ['„Lieferung 41/78, laufend.“ Vierzehn Ordner. In jedem steht dasselbe, nur sorgfältiger.'] },
    { id: 'fische_nehmen', verb: 'nehmen', on: 'theke', lines: [['matthes', 'Vier Mark das Pfund. Das Angucken war umsonst.']] },
  ],

  triggers: [
    {
      id: 'b', if: { all: ['b_scheibe', 'b_streifen'] }, effects: [{ set: 'B' }],
      lines: [['ada', 'Um 24:50 Uhr geht die Kühlraumtür auf. Um 24:50 Uhr fährt der Kran.'], ['ada', 'Jemand hat eine einzelne Kiste wieder herausgeholt. Und sie hängt noch.']],
    },
    {
      id: 'c', if: { all: ['c_zettel', 'c_platz'] }, effects: [{ set: 'C' }],
      lines: [['mara', 'Die eine Kiste, auf die es ankommt, ist weg. Das passiert mir sonst nur mit Empfängern.']],
    },
    {
      id: 'd', if: { all: ['A', 'B', 'C'] }, effects: [{ set: 'D' }],
      lines: [
        ['bodo', 'Drei Kisten, dreimal dasselbe Gewicht. Das können keine Lampen sein.'],
        ['mara', 'Vierzig Kisten wurden ausgetauscht. Nur die Siebzehn ist noch von 1978.'],
        ['ada', 'Und die hängt am Kran über dem Wasser.'],
        ['bodo', '1978 habe ich die Kisten selbst verplombt. Wer verplombt hat, darf auch öffnen. Paragraf drei.'],
        ['mara', 'Dann holen wir sie rein. Dafür muss Frau Matthes die Dachluke aufmachen.'],
      ],
    },
    {
      id: 'q_ankunft', if: { all: ['EIS', { in: 'k4-kontor' }] }, effects: [{ set: 'q_ankunft' }, { goto: 'k4-kontor', who: 'all' }],
      lines: [
        ['quast', 'Es wurde geöffnet. Man hört das bis hierher.'],
        ['bodo', 'Herr Dr. Quast, wir hätten da drei Belege.'],
        ['quast', 'Bitte. Es werden alle angenommen.'],
        ['', 'Er stellt die Teetasse beiseite, damit Platz ist.'],
      ],
    },
    {
      id: 'q', if: { all: ['q_gewicht', 'q_kran', 'q_eis'] }, effects: [{ set: 'Q' }],
      lines: [
        ['quast', 'Dann wird es wohl Zeit für einen Vermerk.'],
        ['', 'Er spannt ein Blatt ein und tippt drei Sätze. In keinem kommt ein Mensch vor.'],
        ['bodo', 'So nehme ich das nicht an. In einen Vermerk gehört, wer es war.'],
        ['quast', 'Das wurde immer offen gelassen.'],
        ['bodo', 'Dann ergänzen wir das jetzt.'],
      ],
    },
  ],

  goals: [
    { id: 'z_a1', text: 'Bodo: prüfen, ob in den Kisten auf dem Band wirklich Lampen sind', until: 'a_band' },
    { id: 'z_a2', text: 'Bodo: bei Dr. Quast die Frachtliste einsehen', if: 'a_band', until: 'a_liste' },
    { id: 'z_a3', text: 'Bodo: die drei Kisten wiegen', if: 'a_liste', until: 'A' },
    { id: 'z_b1', text: 'Ada: herausfinden, wann die Kühlraumtür offen stand', until: 'b_scheibe' },
    { id: 'z_b2', text: 'Ada: den Kranschreiber lesen', until: 'b_streifen' },
    { id: 'z_c1', text: 'Mara: von Frau Matthes die alten Frachtzettel bekommen', until: 'c_mappe' },
    { id: 'z_c2', text: 'Mara: herausfinden, welche Kiste die älteste ist', if: 'c_mappe', until: 'c_zettel' },
    { id: 'z_c3', text: 'Kiste 17 im Kühlraum suchen', if: 'c_zettel', until: 'C' },
    { id: 'z_d1', text: 'Frau Matthes überzeugen, die Dachluke zu öffnen', if: 'D', until: 'd_luke' },
    { id: 'z_d2', text: 'Ada: Kiste 17 mit dem Kran in die Halle holen', if: 'd_luke', until: 'd_kran' },
    { id: 'z_d3', text: 'Bodo: Kiste 17 öffnen', if: 'd_kran', until: 'EIS' },
    { id: 'z_q0', text: 'Mit den Belegen zu Dr. Quast ins Kontor', if: 'EIS', until: 'q_ankunft' },
    { id: 'z_q1', text: 'Dr. Quast alle drei Belege geben: Gewicht, Kranstreifen, Eisblock', if: 'q_ankunft', until: 'Q' },
    { id: 'z_q2', text: 'Den Vermerk in der Schreibmaschine ergänzen', if: 'Q', until: 'E' },
  ],

  insights: [
    { id: 'i_liste', flag: 'a_liste', text: 'Laut Frachtliste wiegt jede Lampe anders: Nr. 8 hat 18, Nr. 23 hat 41, Nr. 35 hat 27 Kilo.' },
    { id: 'i_a', flag: 'A', text: 'Auf der Waage wiegt jede Kiste genau 33 Kilo.' },
    { id: 'i_takt', flag: 'b_takt', text: 'Die Kühlung taut alle zwei Stunden kurz selbst ab. Seit heute Nacht steht der Schalter auf Hand, der Schlüssel fehlt.' },
    { id: 'i_zettel', flag: 'b_zettel', text: 'Eingetragen sind zwei Besuche im Kühlraum: 19:30 Uhr und 22:55 Uhr.' },
    { id: 'i_scheibe', flag: 'b_scheibe', text: 'Um 24:50 Uhr stand die Tür offen, und keiner hat es notiert. Seit 26:00 Uhr taut der Kühlraum ab.' },
    { id: 'i_streifen', flag: 'b_streifen', text: 'Letzte Kranfahrt 24:50 Uhr mit Karte 1: Seil 5 auf, 3 nach rechts, Ausleger 2 aus, Seil 1 ab. Nicht abgesetzt.' },
    { id: 'i_c', flag: 'c_zettel', text: 'Vierzig der einundvierzig Kisten wurden seit 1978 ersetzt. Nur Nummer 17 nicht.' },
    { id: 'i_platz', flag: 'c_platz', text: 'Platz 17 im Kühlraum ist leer, der Boden noch nass.' },
    { id: 'i_eis', flag: 'EIS', text: 'In den Kisten ist Eis. In Kiste 17 steckt der Frachtzettel vom 29.12.1978, angeordnet von H. Quast.' },
    { id: 'i_e', flag: 'E', text: 'Quast hat alles zugegeben. Um 30 Uhr geht das Kreisblatt in Druck. Bis dahin sind die Beweise geschmolzen.' },
  ],

  hints: [
    { id: 'h_a1', question: 'Sind das wirklich Lampen?', if: '!a_liste', until: 'a_liste', stages: ['Aufmachen darf man die Kisten nicht. Vergleichen schon.', 'Auf den Kisten steht, wo ihr Gewicht vermerkt ist. Bodo weiß, wie man so etwas einsieht.', 'Sieh dir mit Bodo die Kisten auf dem Band an. Bitte dann Dr. Quast im Kontor um Akteneinsicht.'] },
    { id: 'h_a2', question: 'Wie kommen wir an die Waage?', if: 'a_liste', until: 'A', stages: ['Frau Matthes lässt nur Leute an die Waage, die dafür ein Papier haben.', 'Bodo trägt seit dem Fundbüro eins mit sich herum. Und auf der Waage gilt: Erst wenn der Balken steht, stimmt es.', 'Gib Frau Matthes den Wartungsnachweis. Leg die Steine 20, 10, 2 und 1 auf und notiere alle drei Kisten.'] },
    { id: 'h_b1', question: 'Wann war jemand im Kühlraum?', if: '!b_scheibe', until: 'b_scheibe', stages: ['Die Nadel hat alles aufgeschrieben. Auch das, was niemand eingetragen hat.', 'Streich die Zacken, die die Anlage selbst macht, und die Besuche vom Entnahmezettel. Einer bleibt übrig.', 'Sieh mit Ada Kühlaggregat und Entnahmezettel an. Markiere am Temperaturschreiber 24:50 Uhr für die Tür und 26:00 Uhr für den Anstieg.'] },
    { id: 'h_b2', question: 'Was hat der Kran gemacht?', if: '!b_streifen', until: 'b_streifen', stages: ['Im Kranhaus schreibt eine Papierwalze jede Fahrt mit.', 'Seine Klappe öffnet eine Fahrerkarte. Verwaltet werden die Karten im Kontor.', 'Nimm mit Ada die Fahrerkarte 2 aus dem Kartenkasten im Kontor und benutze sie mit dem Kranschreiber. Steht die Klappe schon einen Spalt offen, reicht „Öffnen“.'] },
    { id: 'h_c1', question: 'Wie bekommen wir die alten Frachtzettel?', if: '!c_mappe', until: 'c_mappe', stages: ['Frau Matthes hebt alles auf und verschenkt nichts.', 'Sie braucht um diese Zeit jemanden, der ausliefert. Mara liefert aus.', 'Frag mit Mara Frau Matthes nach den Frachtzetteln. Bekommst du ein Brötchen, gib es Dr. Quast und bring ihr die Quittung.'] },
    { id: 'h_c2', question: 'Welche Kiste ist die älteste?', if: 'c_mappe', until: 'C', stages: ['Das Papier ist so dünn, dass man durchsehen kann.', 'Leg nur Zettel der Lieferung 41/78 übereinander. Welche Nummer wurde nie ersetzt? Sieh dann nach, wo sie steht.', 'Benutze die Mappe am Packtisch, leg alle sieben Zettel mit 41/78 auf und wähle die 17. Sieh dir danach das Kistenregal im Kühlraum an.'] },
    { id: 'h_d1', question: 'Wie kommt Kiste 17 herein?', if: 'D', until: 'd_luke', stages: ['Der Kran kommt nur durch das Dach in die Halle.', 'Frau Matthes will einen Grund. Bei Geld und Gewicht versteht sie keinen Spaß.', 'Gib Frau Matthes das Wiegeprotokoll.'] },
    { id: 'h_d2', question: 'Wie fährt der Kran?', if: 'd_luke', until: 'd_kran', stages: ['Probier die Hebel. Kaputt geht nichts.', 'Der Kranstreifen beschreibt den Hinweg. Zurück geht es andersherum, und der Lichtmast steht dazwischen.', 'Seil einmal auf, Ausleger zweimal einziehen, dreimal nach links drehen, dann das Seil fünfmal ab.'] },
    { id: 'h_d3', question: 'Wie geht die Kiste auf?', if: 'd_kran', until: 'EIS', stages: ['Mit Gewalt geht es nicht. Mit Hinsehen schon.', 'Löse immer das, was ganz oben liegt.', 'Mit Bodo: Plombe, Strick, Querband, Holzlatte, Längsband. Dann den Deckel.'] },
    { id: 'h_q1', question: 'Was sagen wir Dr. Quast?', if: 'EIS', until: 'Q', stages: ['Er wird nicht widersprechen. Er will es nur ordentlich haben.', 'Jeder von euch dreien hat einen Beleg.', 'Gib ihm Wiegeprotokoll, Kranstreifen und Eisblock. Die Reihenfolge ist egal.'] },
    { id: 'h_q2', question: 'Was fehlt im Vermerk?', if: 'Q', until: 'E', stages: ['Drei Sätze, und in keinem kommt ein Mensch vor.', 'Zu jedem Satz gibt es einen Beleg, auf dem ein Name oder eine Nummer steht. Ein Stempel darf mehrmals benutzt werden.', 'Stemple dreimal „H. Quast“.'] },
  ],
};
