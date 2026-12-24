import type { Dialogue, Line } from '../../core/types';

/** Mara und Bodo. Wird durch Geben und durch Reden erreicht. */
export const schluss: Line[] = [
  ['mara', 'Abteilung IV, zu Händen des Leiters. Das bist du.'],
  ['bodo', 'Das war ich.'],
  ['mara', 'Hier unterschreiben.'],
  ['', 'Bodo nimmt den Stift. Er setzt an. Dann nimmt er ihn wieder vom Papier.'],
  ['bodo', 'Ich darf nicht. Auf dem Papier bin ich zurückgetreten. Nähme ich es an, wäre das Amtsanmaßung.'],
  ['mara', 'Wir stehen im Bauch eines Schiffs. Es ist nach fünfundzwanzig Uhr. Wer soll das merken?'],
  ['bodo', 'Ich.'],
  ['mara', 'Seit neun Jahren stelle ich zu. Die meisten unterschreiben, ohne hinzusehen.'],
  ['mara', 'Du hättest einfach unterschreiben können.'],
  ['bodo', 'Aus einundvierzig Kisten hat man Menschen gemacht. Und aus mir einen leeren Stuhl.'],
  ['', 'Mara steckt das Paket zurück in die Tasche. Vorsichtiger als sonst.'],
  ['mara', 'Kurierregel drei: Zugestellt ist, wenn der Richtige unterschreibt. Ich warte, bis du es wieder bist.'],
  ['bodo', 'Das kann dauern.'],
  ['mara', 'Es ist noch lange Donnerstag. Komm. Wir fangen mit den Kisten an.'],
  ['mara', 'Zur Fischhalle.'],
];

export const dialogues: Dialogue[] = [
  // ---------------------------------------------------------------- Boysen auf der Brücke
  {
    npc: 'boysen',
    greet: [['boysen', 'Halt! Keinen Schritt weiter! Hier ist niemand!'], 'Wir sehen Sie.', ['boysen', 'Dann guckt weg! Ich bin noch auf See!']],
    again: [['boysen', 'Na? Kommt rein, macht die Tür zu, es zieht!']],
    topics: [
      {
        id: 'bs_ankunft', text: 'Warum dürfen Sie nicht reden?', prio: 10, until: 'a_frage',
        effects: [{ set: 'a_frage' }],
        lines: [
          'Warum dürfen Sie nicht reden?',
          ['boysen', 'Weil ich nicht da bin! Das Hafenamt hat gefunkt: Ankunft 00:35 Uhr. Vorher kein Landgang und keine Auskunft!'],
          'Es ist fünfundzwanzig Uhr zehn.',
          ['boysen', 'Eben! Nach 23:59 kam 24 Uhr. Null Uhr irgendwas kam nie. Ich warte seit Stunden auf eine Uhrzeit, die ausfällt!'],
          'Und wie kommt man dann an?',
          ['boysen', 'Steht in der Hafenordnung, unten am Anleger! Nachlesen kann ich es nicht. Ich darf ja nicht von Bord!'],
        ],
      },
      {
        id: 'bs_kalender', text: 'Haben Sie einen Tidenkalender?', prio: 8, until: 'a_kalender',
        if: { all: ['a_ordnung', { any: [{ mode: 'standard' }, { is: 'mara' }, { is: 'ada' }] }] },
        lines: ['Haben Sie einen Tidenkalender?', ['boysen', 'Im Salon, zwischen den Prospekten! Liest sonst keiner. Zu spannend, die Handlung geht ständig auf und ab!']],
      },
      {
        id: 'bs_kalender_kurz', text: 'Haben Sie einen Tidenkalender?', prio: 8, until: 'a_kalender',
        if: { all: ['a_ordnung', { is: 'bodo' }, { mode: 'entspannt' }] },
        effects: [{ set: 'a_kalender' }, { gain: 'k3-tidenkalender', who: 'bodo' }],
        lines: ['Haben Sie einen Tidenkalender?', ['boysen', 'Hier! Von mir habt ihr den aber nicht. Ich bin ja nicht da!']],
      },
      {
        id: 'bs_auf', text: 'Wir wissen es.', prio: 12, until: 'D', if: { all: ['A', 'L', 'S'] },
        effects: [{ set: 'D' }],
        lines: [
          'Sie sind um 22:35 Uhr angekommen. Ihre Passagiere fahren als Stückgut. Und um 22:50 Uhr wurde das Schiff leichter.',
          ['boysen', 'Fünfzehn Jahre! Fünfzehn Jahre warte ich darauf, dass das mal einer ausrechnet!'],
          ['boysen', 'Erzählen darf ich nichts. Aber bestätigen darf ich alles!'],
          ['', 'Sie legt einen Hebel um. Unten im Salon springt ein Riegel auf.'],
          ['boysen', 'Die Tür ist offen. Ab in den Laderaum, alle drei! Ich hol nur meine Lampe!'],
        ],
      },
      {
        id: 'bs_laderaum', text: 'Dürfen wir in den Laderaum?', prio: 7, until: 'D', if: { all: ['A', { any: ['!L', '!S'] }] },
        lines: [
          'Dürfen wir in den Laderaum?',
          ['boysen', 'Gern! Sobald ihr mir sagt, wer mitgefahren ist und wann das Schiff leer wurde!'],
          'Das wissen Sie doch.',
          ['boysen', 'Natürlich weiß ich das! Aber erzählen darf ich es nicht. Nur bestätigen!'],
        ],
      },
      {
        id: 'bs_passagiere', text: 'Wo sind Ihre Passagiere?', prio: 6, if: '!A',
        lines: ['Wo sind Ihre Passagiere?', ['boysen', 'Welche Passagiere? Welches Schiff?'], ['', 'Hinter ihr tutet das Schiff.'], ['boysen', 'Das war der Wind!']],
      },
      {
        id: 'bs_passagiere_da', text: 'Wo sind Ihre Passagiere?', prio: 6, if: 'A', until: 'D',
        lines: [
          'Wo sind Ihre Passagiere?',
          ['boysen', 'Einundvierzig Stück! Ruhige Leute. Keiner seekrank, keiner am Fenster, keiner auf der Toilette!'],
          'Stück?',
          ['boysen', 'Hab ich Stück gesagt? Über Passagiere gebe ich keine Auskunft. Datenschutz!'],
        ],
      },
      {
        id: 'bs_paket', text: 'Kennen Sie dieses Paket?', prio: 5, if: { is: 'mara' }, until: 'D',
        lines: [
          'Kennen Sie dieses Paket?',
          ['boysen', 'Nie gesehen!'],
          ['', 'Sie grinst so breit, dass der Schal verrutscht.'],
          ['boysen', 'Erst die Ladung, dann die Post! Sonst kommt alles durcheinander!'],
        ],
      },
      {
        id: 'bs_klee', text: 'Kennen wir uns?', prio: 5, if: { is: 'bodo' },
        lines: [
          'Kennen wir uns?',
          ['boysen', 'Klee! Abteilung IV! Du hast mir 1971 eine Lampe für die Ansteuerungstonne bewilligt! In drei Tagen!'],
          ['bodo', 'In vier. Es lag ein Feiertag dazwischen.'],
          ['boysen', 'Und jetzt heißt es, du bist zurückgetreten. Du! Du trittst ja nicht mal auf den Rasen!'],
        ],
      },
      {
        id: 'bs_lot', text: 'Ihr Echolot ist verstellt.', prio: 5, if: { is: 'ada' }, until: 's_echo',
        lines: ['Ihr Echolot ist verstellt.', ['boysen', 'Nach jedem Putzen! Stell es dir ein, wie du es brauchst. Wie tief es hier ist, steht am Kai!']],
      },
      {
        id: 'bs_jahre', text: 'Fahren Sie die Strecke schon lange?', prio: 2,
        lines: ['Fahren Sie die Strecke schon lange?', ['boysen', 'Fünfzehn Jahre! Einmal im Jahr bin ich ausgebucht. Immer im November!'], 'Und sonst?', ['boysen', 'Sonst fahren Menschen mit. Die sind lauter!']],
      },
    ],
  },
  // ---------------------------------------------------------------- Boysen im Laderaum
  {
    npc: 'kapitaenin',
    greet: [['boysen', 'So! Hier unten stört uns keiner! Fragt! Ich bestätige!']],
    again: [['boysen', 'Weiter! Ich hab fünfzehn Jahre Vorrat!']],
    topics: [
      {
        id: 'bl_paket', text: 'Wem gehört dieses Paket?', prio: 12, until: 'z_absender', if: { all: ['z_block', { is: 'mara' }] },
        effects: [{ set: 'z_absender' }, { goto: 'k3-laderaum', who: 'all' }],
        lines: [
          'Jetzt die Post. Wem gehört dieses Paket?',
          ['boysen', 'Das hab ich gepackt! Von Bord durfte ich nicht. Also hat es heute Nacht der Kran mitgenommen, im letzten Fach!'],
          ['mara', 'Und wer soll es bekommen?'],
          ['boysen', 'Der Leiter von Abteilung IV, Alte Mole 4. Persönlich! Hab ich so draufgeschrieben, bis einer drüber gestrichen hat!'],
          ['mara', 'Was ist drin?'],
          ['boysen', 'Was drin ist, weiß der Empfänger, sobald er unterschreibt. Vorher ist es Ladung.'],
          ['', 'Zum ersten Mal ist es im Laderaum still. Alle sehen Bodo an.'],
          ['ada', 'Ich sehe mir mal die Pumpe an. Sehr genau.'],
        ],
      },
      {
        id: 'bl_paket_andere', text: 'Wem gehört das Paket?', prio: 9, until: 'z_absender', if: { all: ['z_block', { any: [{ is: 'bodo' }, { is: 'ada' }] }] },
        lines: ['Wem gehört das Paket?', ['boysen', 'Das sage ich der, die es zustellt! Mara, komm mal her!']],
      },
      {
        id: 'bl_gewusst', text: 'Sie haben das die ganze Zeit gewusst.', prio: 7, if: 'z_kran',
        lines: [
          'Sie haben das die ganze Zeit gewusst.',
          ['boysen', 'Fünfzehn Jahre! Jeden November einundvierzig Kisten mit Namen und Fahrkarte!'],
          'Und nie etwas gesagt?',
          ['boysen', 'Auf dem Papier sind es Passagiere. Dem Papier darf ich nicht widersprechen. Aber keiner verbietet mir, ihnen Platzkarten zu schreiben!'],
        ],
      },
      {
        id: 'bl_kisten', text: 'Was ist in den Kisten?', prio: 5, if: 'z_kran',
        lines: ['Was ist in den Kisten?', ['boysen', 'Hab ich nie gefragt! Kisten antworten nicht. Und die Leute, die sie bringen, auch nicht!']],
      },
      {
        id: 'bl_bestaetigung', text: 'Haben Sie die Lieferung bestätigt?', prio: 8, if: { all: ['z_block', { is: 'bodo' }] },
        lines: [
          'Haben Sie die Lieferung 41/78 bestätigt?',
          ['boysen', 'Alles zugestellt, keine Beanstandung? Das wollten sie! Ich bestätige nur, was stimmt: um 22:50 Uhr von Bord. Mehr nicht!'],
          ['bodo', 'Ein Lagerschein hat drei Ausfertigungen.'],
          ['boysen', 'Klee. Frag mich das, wenn du wieder im Amt bist.'],
          ['', 'Das war der erste Satz, den sie leise gesagt hat.'],
        ],
      },
      {
        id: 'bl_land', text: 'Wollen Sie nicht endlich an Land?', prio: 2,
        lines: ['Wollen Sie nicht endlich an Land?', ['boysen', 'Ich bin doch gerade erst angekommen! Lasst mich das kurz genießen!']],
      },
      {
        id: 'bl_kran', text: 'Wer hat den Kran bedient?', prio: 4,
        lines: ['Wer hat den Kran bedient?', ['boysen', 'Einer mit Hut. Hat gegrüßt, hat ausgeladen, hat gegrüßt. Sehr höflich! Hat mir gar nicht gefallen!']],
      },
    ],
  },
  // ---------------------------------------------------------------- Die drei untereinander
  {
    npc: 'mara',
    greet: ['Mara?', ['mara', 'Ja. Leise, sonst fragt noch jemand nach meiner Platzkarte.']],
    again: [['mara', 'Ich höre.']],
    topics: [
      { id: 'ma3_unheimlich', text: 'Ist dir das hier auch unheimlich?', prio: 5, until: 'l_namen',
        lines: ['Ist dir das hier auch unheimlich?', ['mara', 'Einundvierzig Leute, kein Gepäck. Unheimlich ist, wer nur mit einer Zahnbürste verreist. Die hier haben nicht mal die.']] },
      { id: 'ma3_grete', text: 'Was ist mit Grete Tonne?', prio: 6, if: 'l_namen', until: 'D',
        lines: ['Was ist mit Grete Tonne?', ['mara', 'Grün, stämmig, liegt vor der Hafeneinfahrt. Ich habe ihr schon mal gewinkt.']] },
      { id: 'ma3_paket', text: 'Willst du es nicht einfach öffnen?', prio: 3, until: 'z_absender',
        lines: ['Willst du das Paket nicht einfach öffnen?', ['mara', 'Kurierregel zwei. Ich habe nur wenige Regeln. Die müssen reichen.']] },
      { id: 'ma3_nacht', text: 'Wie lange bist du schon wach?', prio: 1,
        lines: ['Wie lange bist du schon wach?', ['mara', 'Seit gestern. Und gestern ist heute. Frag lieber nicht.']] },
    ],
  },
  {
    npc: 'bodo',
    greet: ['Bodo?', ['bodo', 'Anwesend. Im Gegensatz zu einundvierzig anderen.']],
    again: [['bodo', 'Ja, bitte?']],
    topics: [
      { id: 'bo3_uebergabe', text: 'Hier unterschreiben.', prio: 12, until: 'E', if: { all: ['z_absender', { is: 'mara' }, { in: 'k3-laderaum' }] },
        effects: [{ set: 'E' }], lines: schluss },
      { id: 'bo3_sache', text: 'Was fehlt noch zum Bescheid?', prio: 6, until: 'z_block',
        lines: ['Was fehlt noch zum Streichungsbescheid?', ['bodo', 'Die Bestätigung des Schiffs. Ohne sie ist die Lieferung 41/78 nur eine Behauptung mit Aktenzeichen.']] },
      { id: 'bo3_ruecktritt', text: 'Was denkst du über den Rücktritt?', prio: 5, until: 'E',
        lines: ['Was denkst du über deinen Rücktritt?', ['bodo', 'Ich habe ihn dreimal gelesen. Er ist fehlerfrei. Das ist das Kränkende daran.']] },
      { id: 'bo3_ankommen', text: 'Darf ein Schiff nicht ankommen?', prio: 5, if: 'a_frage', until: 'A',
        lines: ['Darf man einem Schiff verbieten anzukommen?', ['bodo', 'Nein. Man darf ihm nur eine Uhrzeit geben, die es nicht gibt. Das ist eleganter. Und schlimmer.']] },
      { id: 'bo3_see', text: 'Fährst du gern Schiff?', prio: 1,
        lines: ['Fährst du gern Schiff?', ['bodo', 'Am Kai sehr.']] },
    ],
  },
  {
    npc: 'ada',
    greet: ['Ada?', ['ada', 'Hier. Das Schiff brummt auf 50 Hertz, falls es dich interessiert.']],
    again: [['ada', 'Hm?']],
    topics: [
      { id: 'ad3_schiff', text: 'Was sagt das Schiff?', prio: 6, until: 'S',
        lines: ['Was sagt das Schiff?', ['ada', 'Menschen vergessen. Geräte schreiben mit. Echolot, Luke, Maschine. Drei Schreiber, die sich nie abgesprochen haben.']] },
      { id: 'ad3_leicht', text: 'Wie wird ein Schiff leichter?', prio: 6, if: 'S', until: 'D',
        lines: ['Wie wird ein Schiff leichter?', ['ada', 'Man nimmt etwas heraus. Fahrgäste gehen einzeln. Das hier ging in Stufen.']] },
      { id: 'ad3_boysen', text: 'Wie findest du die Kapitänin?', prio: 3, if: 'a_frage',
        lines: ['Wie findest du die Kapitänin?', ['ada', 'Übersteuert. Aber sauberes Signal.']] },
      { id: 'ad3_muede', text: 'Bist du müde?', prio: 1,
        lines: ['Bist du müde?', ['ada', 'Das merke ich morgen. Also nicht so bald.']] },
    ],
  },
];
