import type { Content } from '../../core/types';

export const fallbacks: Content['fallbacks'] = {
  ansehen: { mara: ['Nichts, was eine Unterschrift bräuchte.'], bodo: ['Ordnungsgemäß vorhanden.'], ada: ['Funktioniert oder schläft. Hier kaum zu unterscheiden.'] },
  nehmen: {
    mara: ['Aus einem Rathaus nimmt man höchstens eine Nummer mit.', 'Das trägt keiner freiwillig weg.', 'Ich liefere. Ich räume nicht aus.'],
    bodo: ['Das ist Inventar. Inventar geht nicht, es wird ausgetragen.', 'Dafür müsste ich mich selbst anzeigen.', 'Es steht richtig. Ich würde es nur vermissen.'],
    ada: ['Zu schwer für die Tasche, zu schade für den Keller.', 'Angeschraubt. Mit Beamtenschrauben.', 'Brauche ich nicht. Noch nicht.'],
  },
  benutzen: {
    mara: ['Damit komme ich nicht in den zweiten Stock.', 'Nein. Und leise nein.', 'Das bringt keine Sendung ans Ziel.'],
    bodo: ['Dafür bräuchte ich eine Einweisung und einen Zeugen.', 'Außerhalb der Sprechzeiten? Ausgeschlossen.', 'So war das nicht gedacht. Ich war bei der Besprechung.'],
    ada: ['Da ist nichts zu schalten.', 'Könnte ich. Dann wacht aber etwas auf.', 'Kein Anschluss unter diesem Ding.'],
  },
  reden: {
    mara: ['Keine Antwort. Es ist eben ein Amt.', 'Schweigt. Nachts darf es das.'],
    bodo: ['Keine Stellungnahme. Ich notiere es.', 'Es verweist vermutlich auf morgen.'],
    ada: ['Leitung tot.', 'Es sagt nichts. Rux wäre stolz.'],
  },
  oeffnen: {
    mara: ['Geht nicht auf. Ich bin fast beruhigt.', 'Zu. Wie alles hier nach vier.'],
    bodo: ['Das öffnet man nicht. Man beantragt es.', 'Verschlossen, und zwar mit Recht.'],
    ada: ['Nichts, was aufgeht. Nur Zierleisten.', 'Zu. Ich könnte, aber Bodo schaut her.'],
  },
  geben: {
    mara: ['Annahme verweigert. Sehr leise.', 'Niemand da, der unterschreibt.'],
    bodo: ['Das nimmt hier niemand zu den Akten.', 'Nicht zuständig. Beide nicht.'],
    ada: ['Kein Abnehmer.', 'Passt in keinen Schlitz. Behalte ich.'],
  },
};

export const combine: Content['combine'] = {
  mara: ['Das passt nicht zusammen. Und es klingt auch nicht gut.', 'Nein. Zwei Dinge, kein Empfänger.', 'Damit wecke ich höchstens das Gebäude.'],
  bodo: ['Dafür müssten erst beide Dinge zustimmen.', 'Das wäre ein neuer Vorgang. Bitte nicht heute.', 'Sachlich falsch, aber sauber versucht.'],
  ada: ['Falsche Buchse.', 'Das ergibt nicht einmal einen Funken.', 'Nein. Und ich habe schon Schlimmeres verbunden.'],
};

export const handover: Content['handover'] = {
  mara: 'Hier. Persönliche Übergabe, leise.',
  bodo: 'Zu treuen Händen. Bitte nicht knicken.',
  ada: 'Hier. Nicht damit klappern.',
};

export const reactions: Content['reactions'] = [
  { item: 'paket', on: 'postfaecher', line: 'Kein Fach ist breit genug. Und keins heißt Morgen.' },
  { item: 'paket', on: 'schreibtisch_amt', line: 'Abstellen und gehen? Das nennt man Ablage, nicht Zustellung.' },
  { item: 'paket', on: 'zimmer_quast', line: 'Ein leerer Sessel kann nicht unterschreiben.' },
  { item: 'paket', on: 'nachtglocke', line: 'Zum Klingeln habe ich Finger.' },
  { item: 'paket', on: 'denkmal', line: 'Er zeigt woandershin. Also ist er nicht der Empfänger.' },
  { item: 'paket', on: 'rohrpost', line: 'Zu groß. Und Rohrpost ist Zustellung ohne Augenkontakt.' },
  { item: 'paket', on: 'korb', who: 'bodo', line: 'In meine eigene Eingangspost? Ich bin doch gar nicht mehr im Dienst.' },
  { item: 'paket', on: 'korb', line: 'Die Eingangspost gehört Bodo. Der darf laut Akte nichts mehr annehmen.' },
  { item: 'paket', on: 'paternoster', line: 'Allein fahren lassen? Dann kreist es ewig. Wie manche Akte.' },
  { item: 'paket', on: 'heizkoerper', line: 'Es soll ankommen, nicht trocknen.' },
  { item: 'nachweis', on: 'rux', line: '„Ein 23-b“, flüstert Rux. „Der gilt für Wartung. Hier wird aber nur gewartet.“' },
  { item: 'nachweis', on: 'klappe', line: '„Schönes Papier“, flüstert Rux. „Aber es raschelt.“' },
  { item: 'nachweis', on: 'tuer_vier', line: 'Ein Wartungsnachweis öffnet keine Siegel. Er bestätigt nur, dass sie gepflegt sind.' },
  { item: 'nachweis', on: 'kaffeeliste', line: 'Darauf steht nur ein Stempel. Ich brauche etwas mit Unterschrift.' },
  { item: 'nachweis', on: 'hausplan', line: 'Der Nachweis gilt für den Leuchtturm. Hier braucht es einen Laufzettel.' },
  { item: 'nachweis', on: 'postfaecher', line: 'Den gebe ich nicht aus der Hand. Er war noch nie allein.' },
  { item: 'kassette', on: 'rux', line: '„Musik?“, flüstert Rux erschrocken. „Um diese Uhrzeit?“' },
  { item: 'kassette', on: 'klappe', line: '„Bitte nicht abspielen“, flüstert Rux. „Der Hall.“' },
  { item: 'kassette', on: 'vermittlung', line: 'Eine Warteschleife hätte hier Tradition. Aber erst brauchen die Kabel ihre Buchsen.' },
  { item: 'kassette', on: 'fernschreiber', line: 'Der eine spricht, der andere schreibt. Sie haben sich nichts zu sagen.' },
  { item: 'kassette', on: 'rohrpost', line: 'Würde passen. Käme aber nie wieder.' },
  { item: 'k2-laufzettel', on: 'rux', line: '„Erst der Weg, dann der Vermerk“, flüstert Rux. „Der Hausplan hängt drüben.“' },
  { item: 'k2-laufzettel', on: 'tuer_vier', line: 'Drei leere Felder. Das Siegel ist nicht beeindruckt.' },
  { item: 'k2-laufzettel', on: 'hausordnung', line: 'Ablegen darf ich ihn da nicht. Nur die Reihenfolge ablesen.' },
  { item: 'k2-laufzettel', on: 'postfaecher', line: 'Einwerfen wäre zu einfach. Die Nummer vergibt die Poststelle persönlich.' },
  { item: 'k2-schluessel', on: 'loge', line: 'Zurückgeben kann man ihn später. Erst wird er gebraucht.' },
  { item: 'k2-schluessel', on: 'tresor', line: 'Der Panzerschrank will Zahlen, kein Metall.' },
  { item: 'k2-schluessel', on: 'zimmer_quast', line: 'Ein Sessel braucht keinen Schlüssel. Nur jemanden.' },
  { item: 'k2-akte', on: 'rux', line: '„Die kenne ich“, flüstert Rux. „Die wird jedes Jahr dicker und nie fertig.“' },
  { item: 'k2-akte', on: 'kartei', line: 'Zwischen 40/78 und 42/78 ist eine Lücke. Die Akte gehört genau dorthin. Aber jetzt räume ich nicht auf.' },
  { item: 'k2-akte', on: 'kalender_amt', line: 'Jeder 29. Dezember eine Verlängerung. Kalender und Akte sind sich einig.' },
  { item: 'k2-akte', on: 'faehre_fern', line: 'Der Inhalt steht in den Schiffspapieren. Und die liegen da drüben.' },
  { item: 'k2-ruecktritt', on: 'rux', line: '„So einen habe ich auch bekommen“, flüstert Rux. „Als Durchschlag. Einer für Sie, einer für mich, einer für niemanden.“' },
  { item: 'k2-ruecktritt', on: 'stempel_vier', line: 'Noch nicht. Fälschungen hebt man auf, sonst waren sie echt.' },
  { item: 'k2-fernschreiben', on: 'rux', line: '„Sechs Uhr“, liest Rux. „Da hätte ich Feierabend.“' },
  { item: 'k2-fernschreiben', on: 'kalender_amt', line: '23:47 Uhr steht im Kopf. Auf die Minute genau, als der Zettel am Fundbüro hing.' },
];
