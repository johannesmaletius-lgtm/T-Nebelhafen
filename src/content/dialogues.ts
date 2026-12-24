import type { Dialogue } from '../core/types';

export const dialogues: Dialogue[] = [
  {
    npc: 'tidemann',
    greet: [['tidemann', 'Der Schalter ist geschlossen. Wegen Prüfung der Öffnungszeiten.'], 'Aber Sie sitzen doch da.', ['tidemann', 'Ich prüfe.']],
    again: [['tidemann', 'Immer noch geschlossen. Bitte.']],
    topics: [
      {
        id: 'tm_stempel', text: 'Was bedeutet der Stempel NZ 4?', prio: 9, until: 'A2',
        if: { all: ['A1', { is: 'bodo' }, { any: ['a_stempel', { mode: 'entspannt' }] }] },
        effects: [{ set: 'A2' }],
        lines: [
          ['bodo', 'Oval, doppelter Rand, NZ 4. Was wurde hier gestempelt?'],
          ['tidemann', 'Nachträgliche Zustellung, Abteilung IV. Eingang 11. November, 23:20 Uhr. Zugestellt am 12., um 00:15 Uhr.'],
          ['bodo', 'Das liegt in der Zukunft.'],
          ['tidemann', 'Deshalb ja nachträglich. Von übermorgen aus gesehen.'],
          ['bodo', 'Wer hat das eingetragen?'],
          ['tidemann', 'Das stand schon da, als ich meinen Stift gesucht habe.'],
          ['bodo', 'Abteilung IV war für Seezeichen zuständig. Für den Leuchtturm. Das war meine Abteilung.'],
        ],
      },
      {
        id: 'tm_beleg', text: 'Wir brauchen einen Wartungsnachweis.', prio: 8, until: 'c_beleg',
        if: { all: ['A2', 'C1', { is: 'bodo' }, { mode: 'standard' }] },
        effects: [{ set: 'c_gefragt' }],
        lines: [
          ['bodo', 'Einen Wartungsnachweis für die Alte Mole 4, bitte.'],
          ['tidemann', 'Diese Adresse gibt es nicht.'],
          ['bodo', 'Und wenn dort schon einmal geliefert wurde?'],
          ['tidemann', 'Dann gäbe es sie. Mit Beleg. Er darf alt sein, das bin ich gewohnt.'],
        ],
      },
      {
        id: 'tm_formular', text: 'Formular 23-b ausfüllen', prio: 9, until: 'C2', if: { all: ['c_beleg', { is: 'bodo' }, { mode: 'standard' }] },
        panel: 'formular',
        lines: [['tidemann', 'Zwei Felder. Zuständigkeit und Grund. Radieren gilt als Urkundenfälschung.']],
      },
      {
        id: 'tm_nachweis_kurz', text: 'Wir brauchen einen Wartungsnachweis.', prio: 9, until: 'C2',
        if: { all: ['A2', 'C1', { is: 'bodo' }, { mode: 'entspannt' }] },
        effects: [{ set: 'C2' }, { gain: 'nachweis', who: 'bodo' }],
        lines: [
          ['bodo', 'Einen Wartungsnachweis. Abteilung IV, Seezeichen. Grund: Zeitabweichung.'],
          ['tidemann', 'Vollständig, richtig und auf Anhieb. Mir ist ganz anders.'],
          ['tidemann', 'Nummer 23-b. Gültig ab sofort, rückwirkend bis gestern.'],
        ],
      },
      {
        id: 'tm_beleg_mara', text: 'Bodo braucht einen Wartungsnachweis.', prio: 7, until: 'C2',
        if: { all: ['A2', 'C1', { any: [{ is: 'mara' }, { is: 'ada' }] }] },
        lines: [['tidemann', 'Dann soll Herr Klee ihn beantragen. Er kennt die alten Bezeichnungen. Er ist ja selbst eine.']],
      },
      {
        id: 'tm_oeffnung', text: 'Wann öffnet der Schalter wieder?', prio: 3,
        lines: ['Wann ist die Prüfung der Öffnungszeiten fertig?', ['tidemann', 'Die Prüfung findet während der Öffnungszeiten statt.'], 'Und die sind?', ['tidemann', 'In Prüfung.']],
      },
      {
        id: 'tm_morgen', text: 'Warum fällt morgen aus?', prio: 4,
        lines: ['Warum fällt morgen aus?', ['tidemann', 'Verwaltungsrechtliche Unstimmigkeit.'], 'Welche?', ['tidemann', 'Das Formular dafür trägt das Datum von morgen. Sie sehen das Problem.']],
      },
      {
        id: 'tm_paket', text: 'Wem gehört dieses Paket?', prio: 5, if: { has: 'paket' }, until: 'A2',
        lines: ['Dieses Paket lag draußen auf der Bank.', ['tidemann', 'Dann ist es keine Fundsache. Sie wussten ja, wo es liegt.'], ['tidemann', 'Eingetragen ist es. Im Register, unter Stückgut, klein.']],
      },
      {
        id: 'tm_klee', text: 'Was steht in meiner Akte?', prio: 2, if: { is: 'bodo' },
        lines: [['bodo', 'Was steht eigentlich in meiner Akte?'], ['tidemann', 'Bodo Klee. Zurückgetreten.'], ['bodo', 'Ich bin in Pension. Ich bin nie zurückgetreten.'], ['tidemann', 'Es ist unterschrieben.'], ['bodo', 'Von wem?'], ['tidemann', 'Unleserlich. Also von jemandem mit Befugnis.']],
      },
      {
        id: 'tm_sehen', text: 'Kann ich Sie auch ganz sehen?', prio: 1, if: { any: [{ is: 'mara' }, { is: 'ada' }] },
        lines: ['Kann ich Sie auch ganz sehen?', ['tidemann', 'Sie sehen den zuständigen Teil.']],
      },
    ],
  },
  {
    npc: 'schenk',
    greet: [['schenk', 'Halt. Weitergehen ja, durchgehen nein.'], 'Wir stehen doch.', ['schenk', 'Dann läuft es ja.']],
    again: [['schenk', 'Tor ist zu. Fenster auch. Ich höre.']],
    topics: [
      {
        id: 'sk_tor', text: 'Wie kommen wir durch das Tor?', prio: 9, until: 'D',
        effects: [{ set: 'c_schenk' }],
        lines: [
          'Wir müssen durch das Wartungstor.',
          ['schenk', 'Mit zwei Papieren gern. Einem Wartungsnachweis und einem Beleg für eine Zeitabweichung.'],
          ['schenk', 'Reihenfolge egal. Ich bin kein Unmensch.'],
          ['schenk', 'Was genau darauf stehen muss, sagt das Schild. Ich habe es nie bis zum Ende gelesen.'],
        ],
      },
      {
        id: 'sk_zeit', text: 'Den Zeitbeleg vorspielen', prio: 10, until: 'd_zeit', if: { all: ['C1', { has: 'kassette' }] },
        effects: [{ set: 'd_zeit' }],
        lines: [
          'Hören Sie sich das an.',
          ['', 'Schenk legt das Ohr an die Scheibe und hört bis zum Ende zu.'],
          ['schenk', 'Empfangen heute um 21:10 Uhr, datiert auf morgen.'],
          ['schenk', 'Falsches Datum, richtige Unterschrift. Das ist bei uns normalerweise andersrum.'],
        ],
      },
      {
        id: 'sk_nachweis', text: 'Den Wartungsnachweis zeigen', prio: 10, until: 'd_nachweis', if: { all: ['C1', { has: 'nachweis' }] },
        effects: [{ set: 'd_nachweis' }],
        lines: [
          'Der Wartungsnachweis. Abteilung IV.',
          ['schenk', 'Ein 23-b. Den kenne ich nur von dem Plakat aus der Ausbildung.'],
          ['schenk', 'Er ist echt. Ich bin kurz gerührt.'],
        ],
      },
      {
        id: 'sk_uhr', text: 'Ihre Uhr steht.', prio: 5,
        lines: ['Ihre Uhr steht.', ['schenk', 'Seit 23:45 Uhr.'], 'Was ist um 23:45 Uhr passiert?', ['schenk', 'Sie ist stehen geblieben.'], ['schenk', 'Ich habe das als Zeitabweichung gemeldet. Als Grund für eine Wartung reicht das.']],
      },
      {
        id: 'sk_faehre', text: 'Wer ist von der Fähre gestiegen?', prio: 4,
        lines: ['Wer ist von der Henriette gestiegen?', ['schenk', 'Niemand. Um 22:35 Uhr, sehr geordnet.'], 'Auf der Liste stehen einundvierzig Leute.', ['schenk', 'Auf der Liste schon.']],
      },
      {
        id: 'sk_nacht', text: 'Ist die Nacht sonst ruhig?', prio: 1,
        lines: ['Ist die Nacht sonst ruhig?', ['schenk', 'Im Turm war vorhin Licht. Dann war kurz keins. Dann wieder.'], 'Haben Sie nachgesehen?', ['schenk', 'Ich habe keinen Wartungsnachweis.']],
      },
    ],
  },
  {
    npc: 'mara',
    greet: ['Mara?', ['mara', 'Ja. Kurz, wenn es geht.']],
    again: [['mara', 'Ich höre.']],
    topics: [
      { id: 'ma_paket', text: 'Was ist mit dem Paket?', prio: 5, if: 'p_paket',
        lines: ['Was ist mit dem Paket?', ['mara', 'Zwei Adressen, keine stimmt. Ich stelle seit neun Jahren zu. Ich fange nicht heute mit Zurückbringen an.']] },
      { id: 'ma_oeffnen', text: 'Warum machst du es nicht auf?', prio: 3, if: 'p_paket',
        lines: ['Warum machst du es nicht einfach auf?', ['mara', 'Weil dann jeder wüsste, was drin ist. Und keiner, wo es hingehört.']] },
      { id: 'ma_nacht', text: 'Fährst du immer nachts?', prio: 1,
        lines: ['Fährst du immer nachts?', ['mara', 'Nachts sind die Leute zu Hause. Sie machen nur nicht auf.']] },
      { id: 'ma_ende', text: 'Was glaubst du, was im Turm ist?', prio: 6, if: { all: ['D', '!e_ankunft'] },
        lines: ['Was glaubst du, was im Turm ist?', ['mara', 'Ein Empfänger. Hoffentlich.']] },
    ],
  },
  {
    npc: 'bodo',
    greet: ['Bodo?', ['bodo', 'Anwesend.']],
    again: [['bodo', 'Zu Ihren Diensten. Zu deinen. Entschuldigung.']],
    topics: [
      { id: 'bo_warten', text: 'Worauf wartest du hier?', prio: 5, until: 'P',
        lines: ['Worauf wartest du hier?', ['bodo', 'Auf morgen. Um acht hätte ich einen Termin gehabt.'], 'Wegen was?', ['bodo', 'Laut Aushang bin ich zurückgetreten. Ich wollte fragen, wovon.']] },
      { id: 'bo_morgen', text: 'Geht das überhaupt, einen Tag streichen?', prio: 4,
        lines: ['Kann man einen Tag überhaupt streichen?', ['bodo', 'Einen halben, 1978. Wegen Schnee. Aber da gab es vorher eine Anhörung.']] },
      { id: 'bo_stempel', text: 'Kennst du dich mit Stempeln aus?', prio: 6, if: 'a_etikett', until: 'A2',
        lines: ['Kennst du dich mit Stempeln aus?', ['bodo', 'Form, Rand, Kürzel. In dieser Reihenfolge lügen sie am wenigsten.']] },
      { id: 'bo_abteilung', text: 'Was war Abteilung IV?', prio: 6, if: 'A2',
        lines: ['Was war Abteilung IV?', ['bodo', 'Seezeichen. Bojen, Lampen, Leuchtturm. Vormals „Alte Mole“. Wir waren zu dritt und nie im Dunkeln.']] },
      { id: 'bo_ordnung', text: 'Fehlt dir das Amt?', prio: 1,
        lines: ['Fehlt dir das Amt?', ['bodo', 'Nur werktags.']] },
    ],
  },
  {
    npc: 'ada',
    greet: ['Ada?', ['ada', 'Sprich, ich löte gerade nicht.']],
    again: [['ada', 'Hm?']],
    topics: [
      { id: 'ad_signal', text: 'Was genau hast du gehört?', prio: 6, until: 'B2',
        lines: ['Was genau hast du gehört?', ['ada', 'Drei Gruppen, sauber gesendet. Sender, Tag, Meldung.'], ['ada', 'Mein Empfänger sagt Freitag. Mein Kalender sagt Donnerstag. Einer von beiden ist neu.']] },
      { id: 'ad_band', text: 'Was beweist das Band?', prio: 6, if: 'B2',
        lines: ['Was beweist das Band?', ['ada', 'Um 21:10 Uhr wurde etwas übernommen. Im Register taucht es erst um 23:20 Uhr auf.'], ['ada', 'Zwei Stunden, die keiner aufgeschrieben hat.']] },
      { id: 'ad_turm', text: 'Kann das Signal vom Leuchtturm kommen?', prio: 4,
        lines: ['Kann das Signal vom Leuchtturm kommen?', ['ada', 'Die Richtung stimmt. Aber dort sitzt seit Jahren niemand mehr.'], ['ada', 'Oder niemand, der es zugibt.']] },
      { id: 'ad_schlaf', text: 'Schläfst du eigentlich?', prio: 1,
        lines: ['Schläfst du eigentlich?', ['ada', 'Zwischen zwei Frequenzen.']] },
    ],
  },
];
