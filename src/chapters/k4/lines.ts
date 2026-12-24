import type { Content } from '../../core/types';

export const fallbacks: Content['fallbacks'] = {
  ansehen: { mara: ['Kalt, nass, nicht für mich.'], bodo: ['Ordnungsgemäß. Leider.'], ada: ['Tropft nicht. Also harmlos.'] },
  nehmen: {
    mara: ['Zu schwer. Und zu fischig.', 'Ohne Lieferschein trage ich nichts. Auch nicht nachts um halb siebenundzwanzig.'],
    bodo: ['Das gehört zum Inventar. Ich fühle mich verpflichtet, es stehen zu lassen.', 'Ich entnehme nichts. Hier wurde schon genug entnommen.'],
    ada: ['Festgeschraubt oder festgefroren. Läuft aufs Gleiche hinaus.', 'Brauche ich nicht. Noch nicht.'],
  },
  benutzen: {
    mara: ['Damit wird keinem geholfen.', 'Ich bin Kurier. Ich trage Dinge, ich verstehe sie nicht.'],
    bodo: ['Dafür fehlt mir die Einweisung.', 'Nicht ohne Handschuhe und Vordruck.'],
    ada: ['Tut nichts. Oder tut schon alles, was es kann.', 'Dreht sich nicht. Friert nur.'],
  },
  reden: {
    mara: ['Schweigt. Wie alle in dieser Halle.', 'Keine Antwort. Immerhin höflich.'],
    bodo: ['Keine Stellungnahme.', 'Es wird geschwiegen. Jetzt rede ich auch schon so.'],
    ada: ['Rauscht nicht einmal.', 'Kein Signal.'],
  },
  oeffnen: {
    mara: ['Zu. Und nicht an mich adressiert.', 'Geht nicht auf. Ich habe schon ein Paket, das nicht aufgeht.'],
    bodo: ['Das ist nicht zum Öffnen vorgesehen.', 'Verschlossen. Das respektiere ich.'],
    ada: ['Zugefroren.', 'Da ist nichts zum Aufmachen.'],
  },
  geben: {
    mara: ['Annahme verweigert.', 'Dafür unterschreibt mir hier keiner.'],
    bodo: ['Dafür ist hier niemand zuständig.', 'Das wird nicht entgegengenommen. Ich behalte es.'],
    ada: ['Will keiner.', 'Nein. Behalte ich.'],
  },
};

export const combine: Content['combine'] = {
  mara: ['Das gehört nicht zusammen. Hier gehört wenig zusammen.', 'Nein. Falsche Adresse.'],
  bodo: ['Das ist in keiner Dienstanweisung vorgesehen.', 'Zwei ordentliche Dinge. Zusammen keine Ordnung.'],
  ada: ['Passt nicht.', 'Falscher Anschluss, falsche Temperatur.'],
};

export const handover: Content['handover'] = {
  mara: 'Hier. Nicht tropfen lassen.',
  bodo: 'Zur weiteren Verwendung. Trocken lagern.',
  ada: 'Hier. Vorsicht, kalt.',
};

export const reactions: Content['reactions'] = [
  { item: 'paket', on: 'waage', line: 'Zwei Kilo dreihundert. Schwer für etwas, das es nicht geben soll.' },
  { item: 'paket', on: 'matthes', line: '„Ist da Fisch drin?“, fragt Frau Matthes. „Dann ist es nicht für mich.“' },
  { item: 'paket', on: 'abfluss', line: 'Nein. Hier verschwindet heute schon genug.' },
  { item: 'paket', on: 'band', line: 'Das Paket bleibt bei mir. Was hier auf dem Band liegt, kommt nie an.' },
  { item: 'paket', on: 'regal', line: 'Ein Platz wäre frei. Aber dann stünde das Paket fünfzehn Jahre hier.' },
  { item: 'nachweis', on: 'aggregat', line: 'Gewartet werden darf es. Nur drehen lässt sich nichts ohne den Schlüssel.' },
  { item: 'nachweis', on: 'hebel', line: 'Der Nachweis erlaubt Wartung. Er verhindert keine Beulen.' },
  { item: 'nachweis', on: 'theke', line: 'Der Dorsch ist jetzt offiziell gewartet. Er sieht nicht besser aus.' },
  { item: 'kassette', on: 'matthes', line: '„Abwaschmusik?“, sagt Frau Matthes. „Lauter.“' },
  { item: 'kassette', on: 'schreiber_temp', line: 'Der Schreiber nimmt nur auf, was kalt oder warm ist. Die Musik ist lauwarm.' },
  { item: 'k4-frachtliste', on: 'band', line: 'Auf der Liste stehen Zahlen, auf dem Band stehen Kisten. Dazwischen fehlt eine Waage.' },
  { item: 'k4-frachtliste', on: 'regal', line: 'Einundvierzig Zeilen, vierzig Plätze voll. Drei davon auf dem Band. Bodo rechnet noch.' },
  { item: 'k4-frachtliste', on: 'matthes', line: '„Jede anders schwer?“, sagt Frau Matthes. „Dann heben meine Jungs wohl alle gleich falsch.“' },
  { item: 'k4-brot', on: 'matthes', line: '„Das ist für Dr. Quast. Ich weiß, wie mein Brötchen schmeckt.“' },
  { item: 'k4-brot', on: 'bodo', line: 'Bodo hat Hunger. Man sieht es an seiner Korrektheit.' },
  { item: 'k4-brot', on: 'theke', line: 'Zurück zu den Verwandten? Nein. Lieferung ist Lieferung.' },
  { item: 'k4-brot', on: 'waage', line: 'Zweihundertzehn Gramm. Der Balken hat kurz gelächelt.' },
  { item: 'k4-quittung', on: 'quast', line: '„Die ist für Ihre Unterlagen“, sagt Quast. „Es werden immer zu wenige aufgehoben.“' },
  { item: 'k4-karte', on: 'hebel', line: 'In den Hebeln ist kein Schlitz. Am Kranschreiber darüber schon.' },
  { item: 'k4-karte', on: 'schreiber_temp', line: 'Das ist der Schreiber für die Kälte. Die Karte gehört zum Kran.' },
  { item: 'k4-karte', on: 'kartenkasten', line: 'Gleich. Erst will ich wissen, was sie öffnet.' },
  { item: 'k4-mappe', on: 'theke', line: 'Papier um den Fisch. So enden hier sonst die Akten.' },
  { item: 'k4-mappe', on: 'quast', line: '„Gelb fürs Lager“, sagt Quast. „Das wird dort sehr gewissenhaft geführt.“ Er fragt nicht, warum ich sie habe.' },
  { item: 'k4-kranstreifen', on: 'schreiber_temp', line: 'Zwei Schreiber, eine Uhrzeit. Die beiden kennen sich nicht und sagen dasselbe.' },
  { item: 'k4-kranstreifen', on: 'hebel', line: 'Hin steht da. Zurück muss ich es andersherum lesen.' },
  { item: 'k4-protokoll', on: 'band', line: 'Dreimal dieselbe Zahl. Die Kisten sehen ertappt aus.' },
  { item: 'k4-eisblock', on: 'aggregat', line: 'Zu spät. Hier ist es inzwischen wärmer als bei Quast.' },
  { item: 'k4-eisblock', on: 'matthes', line: '„Das ist nicht meins“, sagt Frau Matthes. „Meins ist klarer.“' },
  { item: 'k4-eisblock', on: 'foto', line: 'Auf dem Foto liegt derselbe Nachmittag. Nur trocken.' },
];
