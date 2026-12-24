import type { Content } from '../core/types';

export const fallbacks: Content['fallbacks'] = {
  ansehen: {
    mara: ['Nichts, was heute noch ankommen müsste.'],
    bodo: ['Unauffällig. Das ist ein Lob.'],
    ada: ['Kein Strom, kein Signal, kein Grund.'],
  },
  nehmen: {
    mara: ['Meine Tasche ist groß. Aber nicht so groß.', 'Ohne Lieferschein trage ich das nirgendwohin.', 'Das gehört hierher. Leider.'],
    bodo: ['Das wäre Aneignung. Ich eigne mich dafür nicht.', 'Ich entnehme nichts ohne Entnahmeschein.', 'Das steht hier seit Jahren richtig.'],
    ada: ['Brauche ich nicht. Und das sagt jemand mit meiner Werkstatt.', 'Zu schwer, zu nass oder angeschraubt.', 'Lass ich stehen. Es funktioniert ja.'],
  },
  benutzen: {
    mara: ['Ich wüsste nicht, wie. Und nicht, warum.', 'Damit komme ich heute nicht weiter.', 'Nein. Ich habe eine Lieferung.'],
    bodo: ['Dafür bin ich nicht zuständig. Ein seltsames Gefühl.', 'Ohne Anleitung? In meinem Alter?', 'Das ist nicht der vorgesehene Verwendungszweck.'],
    ada: ['Könnte ich. Bringt aber nichts.', 'Dreht sich nicht, blinkt nicht, hilft nicht.', 'Das ist schon in Betrieb. Als Deko.'],
  },
  reden: {
    mara: ['Es antwortet nicht. Das kenne ich von Empfängern.', 'Schweigt. Sympathisch.'],
    bodo: ['Keine Antwort. Ich werte das als Zustimmung.', 'Es äußert sich nicht zur Sache.'],
    ada: ['Kein Signal.', 'Ich rede mit Geräten. Aber nur mit meinen.'],
  },
  oeffnen: {
    mara: ['Geht nicht auf. Zugestellt wird es trotzdem nicht.', 'Zu. Wie die meisten Türen um diese Zeit.'],
    bodo: ['Das ist nicht zum Öffnen vorgesehen.', 'Verschlossen. Jemand hat seine Pflicht getan.'],
    ada: ['Da ist nichts zum Aufschrauben.', 'Zu. Und das ist gut so.'],
  },
  geben: {
    mara: ['Annahme verweigert. Das passiert mir öfter.', 'Dafür bekomme ich hier keine Unterschrift.'],
    bodo: ['Das wird hier nicht entgegengenommen.', 'Falscher Empfänger. Richtiges Papier bleibt bei mir.'],
    ada: ['Will keiner. Verstehe ich.', 'Passt nicht. Behalte ich.'],
  },
};

export const combine: Content['combine'] = {
  mara: ['Das passt nicht zusammen. Kenne ich von Adressen.', 'Nein. Aber ich habe es wenigstens versucht.', 'Damit wäre keinem geholfen.'],
  bodo: ['Diese Kombination ist nicht vorgesehen.', 'Dafür gibt es kein Formular. Und das heißt etwas.', 'Zwei richtige Dinge, falsch verbunden.'],
  ada: ['Falscher Anschluss.', 'Das würde nicht einmal kurzschließen.', 'Passt nicht. Auch nicht mit Gewalt, und die habe ich dabei.'],
};

export const handover: Content['handover'] = {
  mara: 'Hier. Unterschrift ist heute freiwillig.',
  bodo: 'Zur weiteren Verwendung. Bitte sorgfältig.',
  ada: 'Hier. Nicht fallen lassen.',
};

export const reactions: Content['reactions'] = [
  { item: 'kassette', on: 'fahrplan', who: 'mara', line: 'Wenn der Fahrplan sprechen könnte, hätte er schon längst Einspruch eingelegt.' },
  { item: 'kassette', on: 'fahrplan', who: 'ada', line: 'Zwei Zeugen, zwei Uhrzeiten. Den dritten brauchen wir noch.' },
  { item: 'kassette', on: 'telefon', line: 'Ich spiele keinem Freizeichen etwas vor.' },
  { item: 'kassette', on: 'kater', line: 'Er hört zu. Er wird aber nicht aussagen.' },
  { item: 'kassette', on: 'tidemann', line: 'Fräulein Tidemann nimmt nur Gesprochenes entgegen, das geschrieben ist.' },
  { item: 'leerkassette', on: 'schenk', line: '„Hits zum Abwaschen 2“ überzeugt ihn nicht. Dabei kennt er Teil 1.' },
  { item: 'leerkassette', on: 'telefon', line: 'Das Telefon hat schon Warteschleife. Die ist schlimmer.' },
  { item: 'leerkassette', on: 'radio', line: 'Zum Aufnehmen gehört das Band in den Rekorder.' },
  { item: 'leerkassette', on: 'pruefmodul', line: 'Der Rekorder steht direkt daneben und hat sogar ein Fach dafür.' },
  { item: 'paket', on: 'schenk', line: '„Pakete nehme ich nicht an“, sagt Schenk. „Ich bewache nur.“' },
  { item: 'paket', on: 'tidemann', line: '„Eine Fundsache muss verloren sein. Sie halten sie ja fest.“' },
  { item: 'paket', on: 'kater', line: 'Er schnuppert daran, setzt sich beinahe drauf und verzichtet. Kein Fisch also.' },
  { item: 'paket', on: 'moewe', line: 'Keine Annahme durch Dritte. Schon gar nicht durch Möwen.' },
  { item: 'paket', on: 'kasse', line: 'Porto ist bezahlt. Nur das Ziel fehlt.' },
  { item: 'paket', on: 'gully', line: 'So schlimm ist die Nacht noch nicht.' },
  { item: 'paket', on: 'karte', line: 'Das ganze Paket brauche ich dafür nicht. Nur etwas Durchsichtiges mit der alten Adresse.' },
  { item: 'paket', on: 'register', line: 'Es geht nicht um das Paket. Es geht um den Stempel darauf.' },
  { item: 'adresskarte', on: 'schenk', line: '„Hübsch gezeichnet“, sagt Schenk. „Öffnet aber nichts.“' },
  { item: 'adresskarte', on: 'fahrplan', line: 'Pauspapier auf Fahrplan. Jetzt sind beide unleserlich.' },
  { item: 'adresskarte', on: 'fenster_turm', line: 'Durch das Papier sieht die Stadt aus wie früher.' },
  { item: 'lieferbeleg', on: 'schenk', line: '„Der ist vom Juni“, sagt Schenk. „Ich brauche einen Nachweis, keine Erinnerung.“' },
  { item: 'lieferbeleg', on: 'fischstand', line: 'Damit wird höchstens Fisch eingewickelt.' },
  { item: 'lieferbeleg', on: 'ofen', line: 'Belege verbrennt man erst, wenn jemand danach fragt.' },
  { item: 'nachweis', on: 'tor', line: 'Das Tor kann nicht lesen. Schenk behauptet, er schon.' },
  { item: 'nachweis', on: 'kater', line: 'Er ist jetzt offiziell gewartet.' },
  { item: 'nachweis', on: 'tidemann', line: 'Zurückgeben? Der Vorgang würde uns alle überleben.' },
  { item: 'steckmodul', on: 'radio', line: 'Das Radio hat keine Buchse dafür. Das Prüfmodul schon.' },
  { item: 'steckmodul', on: 'rekorder', line: 'Falsches Gerät, richtige Richtung.' },
  { item: 'steckmodul', on: 'heizung', line: 'Dann würde sie wenigstens in ganzen Sätzen klopfen.' },
  { item: 'steckmodul', on: 'tee', line: 'Nein. Der Tee ist schon stark genug.' },
];
