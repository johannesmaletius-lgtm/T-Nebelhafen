import type { Content } from '../core/types';
import { dialogues } from './dialogues';
import { combine, fallbacks, handover, reactions } from './lines';
import { panels } from './panels';
import { rooms } from './rooms';

// Fortschrittsflags: P Prolog · A1 A2 Paket · B1 B2 Signal · C1 C2 Nachweis · D Tor · E Schichtbuch.
// Kleinbuchstaben sind Zwischenschritte, '~' ist reine Kosmetik.
export const chapter1: Content = {
  id: 'nebelhafen-k1',
  end: 'E',
  start: {
    room: 'hafenplatz',
    active: 'mara',
    unlocked: ['mara', 'bodo'],
    discovered: ['hafenplatz'],
    inventory: { mara: ['lieferbeleg'], bodo: [], ada: ['leerkassette'] },
    rooms: { mara: 'hafenplatz', bodo: 'hafenplatz', ada: 'funkwerkstatt' },
  },
  intro: [
    ['', 'Nebelhafen. Donnerstag, 11. November 1993, 23:47 Uhr.'],
    ['bodo', 'Morgen fällt aus. Steht so im Formular.'],
    ['mara', 'In welchem Formular?'],
    ['bodo', 'In dem an der Tür. Das müsste eigentlich in dreifacher Ausfertigung vorliegen.'],
    ['mara', 'Dann ist morgen wohl dreimal abgesagt.'],
    ['bodo', 'Und auf der Bank steht ein Paket, das niemandem gehört.'],
    ['mara', 'Pakete gehören immer jemandem.'],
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
    { id: 'tidemann', name: 'Fräulein Tidemann' },
    { id: 'schenk', name: 'Schenk' },
  ],

  items: [
    { id: 'paket', name: 'Paket', look: { alle: 'Verschlossen und verschnürt. An der Seite steckt eine Versandtasche.' } },
    { id: 'lieferbeleg', name: 'Alter Lieferbeleg', look: { mara: 'Vom Juni: Glühlampen an die Alte Mole 4. Ich hebe alles auf, was unterschrieben ist.', bodo: 'Datum, Ort, Unterschrift. Ein vollkommenes Dokument.', ada: 'Glühlampen, Alte Mole 4, Juni. Jemand hat unterschrieben.' } },
    { id: 'adresskarte', name: 'Adresskarte auf Pauspapier', look: { mara: 'Eine dreieckige Mole, ein Leuchtturm, ein altes Straßenzeichen. Durchsichtig. Das gehört auf einen Plan.', alle: 'Pauspapier mit Mole und Leuchtturm. Mara weiß, welche Straße das war.' } },
    { id: 'leerkassette', name: 'Kassette „Hits zum Abwaschen 2“', look: { ada: 'Kann überspielt werden. Sollte überspielt werden.', alle: 'Ada sagt, die darf man überspielen. Man soll sogar.' } },
    { id: 'steckmodul', name: 'Prüfstecker', look: { alle: 'Drei Zähne, Kerbe in Halbmondform. Passt in das Prüfmodul.' } },
    { id: 'kassette', name: 'Zeitbeleg auf Kassette', look: { ada: 'Empfangen Donnerstag, 21:10 Uhr. Gesendet für Freitag. Und ganz leise dahinter: Abwaschmusik.', alle: 'Der Funkspruch. Empfangen heute um 21:10 Uhr, datiert auf morgen.' } },
    { id: 'nachweis', name: 'Wartungsnachweis 23-b', look: { bodo: 'Gestempelt, nummeriert, gelocht. Ich könnte ihn rahmen.', alle: 'Abteilung IV, Zeitabweichung. Sieht so echt aus, dass es fast verdächtig ist.' } },
  ],

  rules: [
    // ---------------------------------------------------------------- Prolog
    { id: 'zettel_lesen', verb: 'ansehen', on: 'zettel', doc: 'zettel', lines: ['„Morgen fällt aus. Das Rathaus.“ Mit Kugelschreiber.'] },
    { id: 'zettel_nehmen', verb: 'nehmen', on: 'zettel', lines: ['Der bleibt hängen. Sonst weiß morgen keiner, dass es nicht stattfindet.'] },
    {
      id: 'paket_nehmen', verb: 'nehmen', on: 'paket_bank', if: { is: 'mara' },
      effects: [{ set: 'p_paket' }, { gain: 'paket', who: 'mara' }],
      lines: ['Kurierregel eins: Was im Regen steht, ist meins, bis es angekommen ist.'],
    },
    { id: 'paket_nehmen_andere', verb: 'nehmen', on: 'paket_bank', lines: ['Ohne Quittung fasse ich das nicht an. Mara darf so etwas.'] },
    { id: 'paket_bank_oeffnen', verb: 'oeffnen', on: 'paket_bank', lines: ['Nicht hier im Regen.'] },
    {
      id: 'fahrplan_erst', verb: 'ansehen', on: 'fahrplan', if: '!p_fahrplan', doc: 'fahrplan',
      effects: [{ set: 'p_fahrplan' }],
      lines: [
        ['', 'Fähre „Henriette“, Ankunft 22:35 Uhr. Darüber klebt ein frischer Streifen: 00:35 Uhr.'],
        'Das Schiff liegt längst am Kai. Laut Streifen kommt es erst morgen an.',
      ],
    },
    { id: 'fahrplan_mara', verb: 'ansehen', on: 'fahrplan', if: { is: 'mara' }, doc: 'fahrplan', lines: ['Alt: 22:35 Uhr. Überklebt: 00:35 Uhr. Der Kleber ist noch weich.'] },
    { id: 'fahrplan_bodo', verb: 'ansehen', on: 'fahrplan', if: { is: 'bodo' }, doc: 'fahrplan', lines: ['Überklebt ohne Sichtvermerk. Das ist kein Fahrplan mehr, das ist eine Behauptung.'] },
    { id: 'fahrplan_ada', verb: 'ansehen', on: 'fahrplan', doc: 'fahrplan', lines: ['Zwei Stunden Unterschied. So ungenau ist nicht einmal mein Wecker.'] },
    {
      id: 'telefon_mara', verb: 'benutzen', on: 'telefon', if: { all: ['p_klingelt', '!P', { is: 'mara' }] }, effects: [{ set: 'P' }],
      lines: [
        ['mara', 'Telefonzelle Hafenplatz.'],
        ['ada', 'Hier Voss, Funkwerkstatt. Ich wollte das Hafenamt.'],
        ['mara', 'Das ist geschlossen.'],
        ['ada', 'Dann sage ich es Ihnen. Ich empfange hier ein Signal mit dem Datum von morgen.'],
        ['mara', 'Morgen fällt aus.'],
        ['ada', 'Dann hat das Signal das noch nicht mitbekommen.'],
        ['bodo', 'Ein Zettel, ein Fahrplan, ein Funkspruch. Drei Stellen, zwei verschiedene Tage. Das ist unzulässig.'],
        ['mara', 'Ich will ein Paket loswerden, er will Ordnung, und Sie wollen vermutlich schlafen.'],
        ['ada', 'Ich will es verstehen. Schlafen kann ich morgen.'],
        ['mara', 'Eben nicht.'],
      ],
    },
    {
      id: 'telefon_bodo', verb: 'benutzen', on: 'telefon', if: { all: ['p_klingelt', '!P'] }, effects: [{ set: 'P' }],
      lines: [
        ['bodo', 'Klee, ehemals Gemeinde Nebelhafen, guten Abend.'],
        ['ada', 'Hier Voss, Funkwerkstatt. Ist da das Hafenamt?'],
        ['bodo', 'Im weitesten Sinne.'],
        ['ada', 'Ich empfange hier ein Signal mit dem Datum von morgen.'],
        ['bodo', 'Morgen fällt aus.'],
        ['ada', 'Dann hat das Signal das noch nicht mitbekommen.'],
        ['bodo', 'Ein Zettel, ein Fahrplan, ein Funkspruch. Drei Stellen, zwei verschiedene Tage. Das ist unzulässig.'],
        ['mara', 'Ich will ein Paket loswerden, er will Ordnung, und Sie wollen vermutlich schlafen.'],
        ['ada', 'Ich will es verstehen. Schlafen kann ich morgen.'],
        ['mara', 'Eben nicht.'],
      ],
    },
    { id: 'telefon_reden', verb: 'reden', on: 'telefon', if: { all: ['p_klingelt', '!P'] }, lines: ['Zum Reden müsste ich erst abheben.'] },
    { id: 'telefon_tot', verb: 'benutzen', on: 'telefon', lines: ['Kein Freizeichen. Nur Regen, etwas leiser.'] },
    { id: 'tuer_klingel', verb: 'benutzen', on: 'schalter_aussen', lines: ['Es klingelt. Drinnen sagt jemand: „Geschlossen.“'] },

    // ---------------------------------------------------------------- A: Paket
    {
      id: 'paket_tasche', verb: 'oeffnen', on: 'paket', if: { all: [{ is: 'mara' }, '!a_etikett'] }, doc: 'etikett',
      effects: [{ set: 'a_etikett' }, { gain: 'adresskarte', who: 'mara' }],
      lines: [
        'Das Paket bleibt zu. Kurierregel zwei. Die Versandtasche darf ich lesen.',
        ['', '„Alte Mole 4“ ist durchgestrichen. Darunter steht nur: „Morgen“. In der Tasche steckt eine Adresskarte auf Pauspapier.'],
        'Eine Straße, die es nicht mehr gibt. Der alte Hafenplan im Fundbüro müsste sie noch kennen.',
      ],
    },
    { id: 'paket_etikett', verb: 'ansehen', on: 'paket', if: 'a_etikett', doc: 'etikett', lines: ['Alte Mole 4, durchgestrichen. Neues Ziel: Morgen. Daneben der ovale Stempel.'] },
    { id: 'paket_zu', verb: 'oeffnen', on: 'paket', if: { is: 'mara' }, lines: ['Das Paket bleibt zu. Kurierregel zwei gilt auch beim zweiten Mal.'] },
    { id: 'paket_bodo', verb: 'oeffnen', on: 'paket', lines: ['Postgeheimnis. Das darf Mara oder ein Richter.'] },
    { id: 'karte_auflegen', verb: 'benutzen', on: 'karte', item: 'adresskarte', panel: 'karte' },
    { id: 'register_ansehen', verb: 'ansehen', on: 'register', panel: 'stempel' },
    { id: 'register_benutzen', verb: 'benutzen', on: 'register', panel: 'stempel' },
    { id: 'register_oeffnen', verb: 'oeffnen', on: 'register', panel: 'stempel' },
    { id: 'klingeln', verb: 'benutzen', on: 'klingel', lines: [['tidemann', 'Das war einmal zu viel.']] },
    {
      id: 'kater_ausschuss', verb: 'ansehen', on: 'kater', if: { all: [{ is: 'bodo' }, { with: 'mara' }] },
      lines: [['bodo', 'Der hat schon im dritten Ausschuss geschlafen.'], ['mara', 'Der Kater?'], ['bodo', 'Nein, der Ausschuss.']],
    },
    { id: 'kater_nehmen', verb: 'nehmen', on: 'kater', lines: ['Er macht sich schwer. Das ist seine ganze Verteidigung, und sie reicht.'] },
    { id: 'kater_reden', verb: 'reden', on: 'kater', lines: ['Ein Ohr dreht sich. Mehr Auskunft gibt es heute nicht.'] },
    { id: 'archiv_betreten', verb: 'benutzen', on: 'archiv', lines: [['tidemann', 'Zutritt nur für Akten.']] },
    { id: 'archiv_oeffnen', verb: 'oeffnen', on: 'archiv', lines: [['tidemann', 'Zutritt nur für Akten.']] },
    { id: 'schrank_oeffnen', verb: 'oeffnen', on: 'schrank', lines: [['tidemann', 'Finger weg von „Sonstiges“.']] },
    { id: 'ofen_oeffnen', verb: 'oeffnen', on: 'ofen', lines: ['Asche. Obenauf ein Rest Papier: „…gestrichen aus…“ Mehr ist nicht zu lesen.'] },

    // ---------------------------------------------------------------- B: Signal
    {
      id: 'modul_ansehen', verb: 'ansehen', on: 'pruefmodul', if: { all: [{ is: 'ada' }, '!b_ein'] },
      effects: [{ set: 'b_modul' }],
      lines: [['', 'Anzeige: „Testkreis offen“. In der Buchse stecken drei abgebrochene Zähne.'], 'Drei Zähne, kein Stecker. Klassischer Fall von Feierabend.'],
    },
    { id: 'modul_signal', verb: 'ansehen', on: 'pruefmodul', if: { all: [{ is: 'ada' }, 'b_ein', '!b_signal'] }, panel: 'signal' },
    { id: 'modul_signal_benutzen', verb: 'benutzen', on: 'pruefmodul', if: { all: ['b_ein', '!b_signal'] }, panel: 'signal' },
    { id: 'modul_fertig', verb: 'ansehen', on: 'pruefmodul', if: 'b_signal', lines: ['Hafenamt, Freitag, Übernahme. Empfangen Donnerstag, 21:10 Uhr.'] },
    { id: 'modul_andere', verb: 'ansehen', on: 'pruefmodul', lines: ['Knöpfe, Zeiger, eine Buchse. Das ist Adas Muttersprache.'] },
    { id: 'modul_dunkel', verb: 'benutzen', on: 'pruefmodul', if: '!b_ein', lines: ['Bleibt dunkel. Der Testkreis ist offen, da fehlt ein Stecker.'] },
    {
      id: 'blatt_lesen', verb: 'ansehen', on: 'geraeteblatt', if: { is: 'ada' }, doc: 'geraeteblatt',
      effects: [{ set: 'b_blatt' }],
      lines: ['„Testkreis nur mit Halbmond-Kerbe schließen.“ Das hat jemand unterstrichen. Ich vermutlich.'],
    },
    { id: 'blatt_andere', verb: 'ansehen', on: 'geraeteblatt', lines: ['Ein Schaltplan. Oder ein Strickmuster. Ada weiß es.'] },
    {
      id: 'kalender_lesen', verb: 'ansehen', on: 'kalender', if: { is: 'ada' }, doc: 'kalender',
      effects: [{ set: 'b_kalender' }],
      lines: ['Senderkalender 1993. Jeder Sender, jeder Tag, jede Meldung hat eine eigene Pulsfolge.'],
    },
    { id: 'kalender_andere', verb: 'ansehen', on: 'kalender', doc: 'kalender', lines: ['Punkte und Striche, sauber sortiert. Ada soll sich das ansehen.'] },
    { id: 'fach_schliessen', verb: 'oeffnen', on: 'schubladen', if: '~fach', effects: [{ clear: '~fach' }], lines: ['Zu. Ordnung ist das halbe Ersatzteil.'] },
    { id: 'fach_leer', verb: 'oeffnen', on: 'schubladen', if: { all: ['B1', { is: 'ada' }] }, effects: [{ set: '~fach' }], lines: ['Nur noch Stecker für Geräte, die es nicht mehr gibt.'] },
    { id: 'fach_oeffnen', verb: 'oeffnen', on: 'schubladen', panel: 'stecker' },
    { id: 'fach_benutzen', verb: 'benutzen', on: 'schubladen', if: '!B1', panel: 'stecker' },
    { id: 'fach_ansehen', verb: 'ansehen', on: 'schubladen', if: { all: ['!B1', { is: 'ada' }] }, panel: 'stecker' },
    { id: 'fach_ansehen_andere', verb: 'ansehen', on: 'schubladen', lines: ['Fünf Schubladen, alle beschriftet mit „Wichtig“.'] },
    {
      id: 'modul_einsetzen', verb: 'benutzen', on: 'pruefmodul', item: 'steckmodul', if: { all: [{ is: 'ada' }, '!b_ein'] },
      effects: [{ set: 'b_ein' }, { lose: 'steckmodul' }],
      lines: ['Klick. Das Geräusch von jemandem, der recht hatte.', ['', 'Das Prüfmodul leuchtet auf. Drei Lichter blinken: Sender, Tag, Meldung.']],
    },
    { id: 'modul_einsetzen_andere', verb: 'benutzen', on: 'pruefmodul', item: 'steckmodul', lines: ['Das macht Ada selbst. Sie hat es zweimal gesagt.'] },
    { id: 'radio_signal', verb: 'benutzen', on: 'radio', if: '!b_signal', panel: 'signal' },
    { id: 'radio_hoeren', verb: 'ansehen', on: 'radio', if: { all: [{ is: 'ada' }, '!b_signal'] }, lines: ['Drei Pulsgruppen, immer wieder. Lesen kann ich sie erst über das Prüfmodul.'] },
    { id: 'radio_danach', verb: 'ansehen', on: 'radio', if: 'b_signal', lines: ['Still. Wer immer das war, hat gesagt, was er sagen wollte.'] },
    { id: 'radio_andere', verb: 'ansehen', on: 'radio', lines: ['Es knackt im Takt. Ada nennt das ein Gespräch.'] },
    { id: 'radio_aus', verb: 'benutzen', on: 'radio', lines: ['Nur noch Rauschen. Und irgendwo ein Schlager.'] },
    {
      id: 'aufnehmen', verb: 'benutzen', on: 'rekorder', item: 'leerkassette', if: { all: [{ is: 'ada' }, 'b_signal'] },
      effects: [{ set: 'B2' }, { lose: 'leerkassette' }, { gain: 'kassette', who: 'ada' }],
      lines: [
        ['', 'Das Band läuft. Drei Pulsgruppen, dann die Empfangszeit.'],
        ['ada', 'Übernommen um 21:10 Uhr. Damit war die Sendung da, bevor irgendjemand sie eingetragen hat.'],
        ['ada', 'Ein Zeitbeleg. Mit etwas Abwaschmusik im Hintergrund.'],
      ],
    },
    { id: 'aufnehmen_frueh', verb: 'benutzen', on: 'rekorder', item: 'leerkassette', if: { is: 'ada' }, lines: ['Ich könnte das Rauschen aufnehmen. Davon habe ich schon ein Album.'] },
    { id: 'aufnehmen_andere', verb: 'benutzen', on: 'rekorder', item: 'leerkassette', lines: ['An den Rekorder lässt Ada nur Ada.'] },
    {
      id: 'kiste_bodo', verb: 'oeffnen', on: 'kiste_funk', if: { is: 'bodo' },
      lines: ['Oh. Die war nicht mal verschlossen. Ich muss mich erst daran gewöhnen.'],
    },
    { id: 'kiste_andere', verb: 'oeffnen', on: 'kiste_funk', lines: ['Kabel. Darunter Kabel. Ganz unten ein sehr kurzes Kabel.'] },
    { id: 'tee_nehmen', verb: 'nehmen', on: 'tee', lines: ['Der steht hier unter Denkmalschutz.'] },

    // ---------------------------------------------------------------- C: Nachweis
    {
      id: 'schild_bodo', verb: 'ansehen', on: 'schild', if: { is: 'bodo' }, doc: 'schild',
      effects: [{ set: 'c_schild' }],
      lines: ['Zwei Bedingungen, sauber nummeriert: Wartungsnachweis der Abteilung für Seezeichen und Beleg einer Zeitabweichung.', 'Endlich ein Schild, das weiß, was es will.'],
    },
    { id: 'schild_andere', verb: 'ansehen', on: 'schild', doc: 'schild', lines: ['Fünf Bildchen und sehr viel Kleingedrucktes. Bodo liest so etwas zum Einschlafen.'] },
    {
      id: 'beleg_abgeben', verb: 'geben', on: 'tidemann', item: 'lieferbeleg', if: { all: ['A2', 'C1', { mode: 'standard' }] },
      effects: [{ set: 'c_beleg' }, { lose: 'lieferbeleg' }],
      lines: [
        ['tidemann', 'Glühlampen, Juni, Alte Mole 4. Unterschrieben.'],
        ['tidemann', 'Dann gibt es die Adresse. Ich trage sie wieder ein. Herr Klee kann jetzt sein Formular haben.'],
      ],
    },
    { id: 'beleg_frueh', verb: 'geben', on: 'tidemann', item: 'lieferbeleg', lines: [['tidemann', 'Ein schöner Beleg. Wofür ist er?'], 'Das wüsste ich auch gern. Ich behalte ihn noch.'] },

    // ---------------------------------------------------------------- D: Tor
    {
      id: 'zeit_geben', verb: 'geben', on: 'schenk', item: 'kassette', if: { all: ['C1', '!d_zeit'] }, effects: [{ set: 'd_zeit' }],
      lines: [
        ['', 'Schenk legt das Ohr an die Scheibe und hört bis zum Ende zu.'],
        ['schenk', 'Empfangen heute um 21:10 Uhr, datiert auf morgen.'],
        ['schenk', 'Falsches Datum, richtige Unterschrift. Das ist bei uns normalerweise andersrum.'],
      ],
    },
    {
      id: 'nachweis_geben', verb: 'geben', on: 'schenk', item: 'nachweis', if: { all: ['C1', '!d_nachweis'] }, effects: [{ set: 'd_nachweis' }],
      lines: [['schenk', 'Ein 23-b. Den kenne ich nur von dem Plakat aus der Ausbildung.'], ['schenk', 'Er ist echt. Ich bin kurz gerührt.']],
    },
    { id: 'zeit_nochmal', verb: 'geben', on: 'schenk', item: 'kassette', if: 'd_zeit', lines: [['schenk', 'Das Band kenne ich. Der Refrain geht mir nicht mehr aus dem Kopf.']] },
    { id: 'nachweis_nochmal', verb: 'geben', on: 'schenk', item: 'nachweis', if: 'd_nachweis', lines: [['schenk', 'Den habe ich gesehen. Zweimal gerührt sein kann ich nicht.']] },
    { id: 'zeit_frueh', verb: 'geben', on: 'schenk', item: 'kassette', lines: [['schenk', 'Erst die Frage, dann der Beweis. Fragen Sie mich nach dem Tor. Und einer sollte das Schild lesen.']] },
    { id: 'nachweis_frueh', verb: 'geben', on: 'schenk', item: 'nachweis', lines: [['schenk', 'Erst die Frage, dann der Beweis. Fragen Sie mich nach dem Tor. Und einer sollte das Schild lesen.']] },
    { id: 'glocke_laeuten', verb: 'benutzen', on: 'glocke', lines: [['schenk', 'Das war einmal. Einmal heißt gar nichts.']] },
    { id: 'kisten_oeffnen', verb: 'oeffnen', on: 'kisten', lines: ['Leer. Aber der Boden ist trocken. Vor kurzem stand hier noch etwas drin.'] },

    // ---------------------------------------------------------------- E: Leuchtturm
    { id: 'uhren_ansehen', verb: 'ansehen', on: 'uhren', if: '!e_uhren', panel: 'uhren' },
    { id: 'uhren_benutzen', verb: 'benutzen', on: 'uhren', panel: 'uhren' },
    { id: 'uhren_fertig', verb: 'ansehen', on: 'uhren', lines: ['21:10, 22:35, 23:20 Uhr. Drei Uhren, ein Donnerstag.'] },
    { id: 'rolle_ansehen', verb: 'ansehen', on: 'rolle', if: '!e_rolle', panel: 'rolle' },
    { id: 'rolle_benutzen', verb: 'benutzen', on: 'rolle', panel: 'rolle' },
    { id: 'rolle_fertig', verb: 'ansehen', on: 'rolle', lines: ['Donnerstag, 11. November. So lange er noch dauert.'] },
    { id: 'buch_ansehen', verb: 'ansehen', on: 'buch', panel: 'buch' },
    { id: 'buch_benutzen', verb: 'benutzen', on: 'buch', panel: 'buch' },
    { id: 'buch_oeffnen', verb: 'oeffnen', on: 'buch', panel: 'buch' },
    { id: 'briefe_nehmen', verb: 'nehmen', on: 'briefe', lines: ['Nicht an uns adressiert. Noch nicht.'] },
    { id: 'klingel_turm', verb: 'benutzen', on: 'klingel_turm', lines: ['Der Ton verklingt über dem Wasser. Niemand kommt. Das ist beruhigend.'] },
  ],

  triggers: [
    {
      id: 'klingelt', if: { all: ['p_paket', 'p_fahrplan'] }, effects: [{ set: 'p_klingelt' }],
      lines: [['', 'In der Telefonzelle klingelt es.'], ['bodo', 'Der Anschluss ist seit April abgemeldet.'], ['mara', 'Dann hat sich jemand Mühe gegeben.']],
    },
    {
      id: 'prolog_ende', if: 'P', effects: [{ unlock: 'ada' }, { discover: 'funkwerkstatt' }, { discover: 'fundbuero' }],
      lines: [['', 'Im Fundbüro klickt das Türschloss.'], ['tidemann', 'Die Tür ist offen. Der Schalter nicht.']],
    },
    { id: 'c1', if: { all: ['c_schild', 'c_schenk'] }, effects: [{ set: 'C1' }] },
    {
      id: 'd', if: { all: ['d_zeit', 'd_nachweis'] }, effects: [{ set: 'D' }, { discover: 'leuchtturm' }],
      lines: [
        ['schenk', 'Nachweis und Zeitbeleg. Dann darf ich Sie leider nicht mehr aufhalten.'],
        ['', 'Das Wartungstor springt auf.'],
        ['schenk', 'Zum Turm nur zu dritt. Einer schaut, einer hört, einer unterschreibt.'],
      ],
    },
    {
      id: 'e_ankunft', if: { all: ['D', { in: 'leuchtturm' }] }, effects: [{ set: 'e_ankunft' }, { goto: 'leuchtturm', who: 'all' }],
      lines: [
        ['mara', 'Alte Mole 4. Das Paket ist angekommen. Heute. Merkt euch das Datum.'],
        ['bodo', 'Abteilung IV. Hier habe ich 1971 einen Stuhl beantragt.'],
        ['ada', 'Drei Uhren, und keine traut der anderen.'],
      ],
    },
  ],

  goals: [
    { id: 'z_paket', text: 'Herausfinden, wem das Paket auf der Bank gehört', until: 'p_paket' },
    { id: 'z_plan', text: 'Den Fahrplan prüfen', until: 'p_fahrplan' },
    { id: 'z_telefon', text: 'Ans Telefon gehen', if: 'p_klingelt', until: 'P' },
    { id: 'z_a1', text: 'Mara: die durchgestrichene Adresse finden', if: 'P', until: 'A1' },
    { id: 'z_a2', text: 'Bodo: den Stempel vom Paket zuordnen', if: 'A1', until: 'A2' },
    { id: 'z_b1', text: 'Ada: das Prüfmodul zum Laufen bringen', if: 'P', until: 'b_ein' },
    { id: 'z_b2', text: 'Ada: das Signal lesen und festhalten', if: 'b_ein', until: 'B2' },
    { id: 'z_c1', text: 'Am Hafentor klären, was der Wächter verlangt', if: 'P', until: 'C1' },
    { id: 'z_c2a', text: 'Beleg 1 für Schenk: Wartungsnachweis der Abteilung für Seezeichen', if: 'C1', until: 'C2' },
    { id: 'z_c2b', text: 'Beleg 2 für Schenk: nachweisbare Zeitabweichung', if: 'C1', until: 'B2' },
    { id: 'z_d', text: 'Schenk beide Belege zeigen', if: { all: ['C1', 'B2', 'C2'] }, until: 'D' },
    { id: 'z_turm', text: 'Zu dritt in den Leuchtturm', if: 'D', until: 'e_ankunft' },
    { id: 'z_e1', text: 'Die drei Belege in die richtige Reihenfolge bringen', if: 'e_ankunft', until: 'e_uhren' },
    { id: 'z_e2', text: 'Die Datumsrolle richtigstellen', if: 'e_uhren', until: 'e_rolle' },
    { id: 'z_e3', text: 'Den falschen Eintrag im Schichtbuch finden', if: 'e_rolle', until: 'E' },
  ],

  insights: [
    { id: 'i_plan', flag: 'p_fahrplan', text: 'Die Henriette legte um 22:35 Uhr an. Ein frischer Streifen behauptet 00:35 Uhr.' },
    { id: 'i_etikett', flag: 'a_etikett', text: 'Das Paket sollte zur Alten Mole 4. Jemand hat das gestrichen und „Morgen“ darunter geschrieben. Stempel: oval, doppelter Rand, NZ 4.' },
    { id: 'i_a1', flag: 'A1', text: 'Alte Mole 4 ist der Leuchtturm.' },
    { id: 'i_a2', flag: 'A2', text: 'Register: Eingang 11.11., 23:20 Uhr. Zugestellt 12.11., 00:15 Uhr, also morgen. NZ 4 gehörte Abteilung IV, Seezeichen.' },
    { id: 'i_modul', flag: 'b_modul', text: 'Dem Prüfmodul fehlt ein Stecker mit drei Zähnen.' },
    { id: 'i_blatt', flag: 'b_blatt', text: 'Der Testkreis braucht eine Halbmond-Kerbe.' },
    { id: 'i_signal', flag: 'b_signal', text: 'Das Hafenamt meldete heute um 21:10 Uhr eine Übernahme mit dem Datum Freitag.' },
    { id: 'i_c1', flag: 'C1', text: 'Schenk verlangt einen Wartungsnachweis und den Beleg einer Zeitabweichung. Reihenfolge egal.' },
    { id: 'i_c2', flag: 'C2', text: 'Der Nachweis 23-b ist gültig. Genehmigt von einer Abteilung, die es nicht mehr gibt.' },
    { id: 'i_uhren', flag: 'e_uhren', text: 'Funkspruch, Fähre, Register: Alles geschah am Donnerstag.' },
    { id: 'i_rolle', flag: 'e_rolle', text: 'Der Turm wurde von Hand auf Freitag gestellt.' },
    { id: 'i_e', flag: 'E', text: 'Das Schichtbuch wurde im Voraus gefälscht, mit dem fehlenden Stempel NZ 4.' },
  ],

  hints: [
    { id: 'h_p', question: 'Was ist heute Nacht los?', if: '!P', until: 'P', stages: ['Auf dem Platz passen zwei Dinge nicht zur Uhrzeit.', 'Sieh dir das Paket auf der Bank und den Fahrplan genauer an.', 'Nimm mit Mara das Paket, sieh den Fahrplan an und benutze dann das klingelnde Telefon.'] },
    { id: 'h_a1', question: 'Wohin sollte das Paket?', if: 'P', until: 'A1', stages: ['Am Paket steckt mehr als eine Adresse.', 'Mara darf die Versandtasche öffnen. Was sie findet, ist durchsichtig.', 'Öffne mit Mara das Paket im Inventar. Benutze die Adresskarte mit dem Hafenplan im Fundbüro und schieb sie auf Mole und Leuchtturm.'] },
    { id: 'h_a2', question: 'Was bedeutet der Stempel?', if: 'A1', until: 'A2', stages: ['Die beiden Stempel wirken ähnlich.', 'Der Rand und das Kürzel sind verschieden.', 'Vergleiche mit Bodo das Etikett mit dem rot gerahmten Registereintrag. Sprich danach mit Fräulein Tidemann über NZ 4.'] },
    { id: 'h_b1', question: 'Warum bleibt das Prüfmodul dunkel?', if: 'P', until: 'b_ein', stages: ['Das Modul sagt selbst, was ihm fehlt.', 'Zähne am Prüfmodul zählen, Kerbe im Geräteblatt nachlesen.', 'Hol mit Ada den Stecker mit drei Zähnen und Halbmond aus dem Materialfach und benutze ihn mit dem Prüfmodul.'] },
    { id: 'h_b2', question: 'Was sagt das Signal?', if: 'b_ein', until: 'B2', stages: ['Ein Signal allein reicht nicht.', 'Prüfe, welcher Code laut Senderkalender für den Hafen gilt.', 'Stell am Prüfmodul Hafenamt, Freitag, Übernahme ein. Benutze dann die Kassette mit dem Rekorder.'] },
    { id: 'h_c1', question: 'Wie kommen wir durch das Tor?', if: 'P', until: 'C1', stages: ['Am Hafentor hängt die Antwort aus.', 'Einer sollte das Schild lesen, der Schilder mag. Und jemand sollte den Wächter fragen.', 'Sieh mit Bodo das Zugangsschild an und frag Schenk nach dem Tor.'] },
    { id: 'h_c2', question: 'Woher kommt der Wartungsnachweis?', if: 'C1', until: 'C2', stages: ['Welche Bescheinigung verlangt Schenk?', 'Bodo kennt die alte Amtsbezeichnung.', 'Kläre zuerst mit Bodo den Stempel NZ 4. Gib dann Fräulein Tidemann Maras alten Lieferbeleg und trag ins Formular Abteilung IV und Zeitabweichung ein.'] },
    { id: 'h_d', question: 'Wie überzeugen wir Schenk?', if: { all: ['C1', { any: ['B2', 'C2'] }] }, until: 'D', stages: ['Schenk glaubt nur, was er prüfen kann.', 'Er will zwei Dinge: eins von Ada, eins von Bodo.', 'Gib Schenk mit Ada die Kassette und mit Bodo den Wartungsnachweis. Die Reihenfolge ist egal.'] },
    { id: 'h_e1', question: 'Was zeigen die drei Uhren?', if: 'D', until: 'e_uhren', stages: ['Jede Uhr wartet auf einen Beleg.', 'Es zählt, wann etwas passiert ist, nicht was darübergeklebt oder nachgetragen wurde.', 'Zuerst Adas Band um 21:10 Uhr, danach der Fahrplan mit 22:35 Uhr, zuletzt das Register mit 23:20 Uhr.'] },
    { id: 'h_e2', question: 'Welcher Tag ist heute?', if: 'e_uhren', until: 'e_rolle', stages: ['Alle drei Belege sind sich einig.', 'Die Rolle steht auf morgen. Passiert ist alles heute.', 'Stell die Rolle auf DO 11.'] },
    { id: 'h_e3', question: 'Was stimmt im Schichtbuch nicht?', if: 'e_rolle', until: 'E', stages: ['Drei Einträge kannst du belegen.', 'Einer beschreibt etwas, das noch nicht passiert sein kann.', 'Markiere den Eintrag vom 12.11. um 00:15 Uhr.'] },
  ],
};
