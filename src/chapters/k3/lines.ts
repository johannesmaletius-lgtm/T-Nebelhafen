import type { Content } from '../../core/types';

export const fallbacks: Content['fallbacks'] = {
  ansehen: { mara: ['Sauber, trocken, unbenutzt. Wie alles hier.'], bodo: ['Ohne Befund. Ich notiere das trotzdem.'], ada: ['Gibt nichts von sich. Wie die Fahrgäste.'] },
  nehmen: {
    mara: ['Ich transportiere nur, was eine Adresse hat.', 'Bleibt an Bord. Ich habe schon ein Paket, das keiner will.', 'Zu schwer für die Tasche. Zu sinnlos für den Rücken.'],
    bodo: ['Schiffsinventar. Ich müsste es dem Meer melden.', 'Ich entnehme nichts von einem Schiff, das offiziell noch unterwegs ist.', 'Das bleibt, wo es verzeichnet ist.'],
    ada: ['Angeschraubt. Auf See ist das ein Kompliment.', 'Brauche ich nicht. Noch nicht.', 'Lass ich dran. Sonst kippt am Ende etwas.'],
  },
  benutzen: {
    mara: ['Das bringt keinen von uns ans Ziel.', 'Nein. Ich bin nur auf der Durchreise.', 'Dafür habe ich keinen Lieferschein.'],
    bodo: ['Dafür bräuchte ich ein Patent. Oder Mut.', 'Ich bin hier Gast. Wenn auch unangekündigt.', 'Das überlasse ich der Schiffsführung.'],
    ada: ['Geht. Hilft nur nicht.', 'Ich drücke ungern Knöpfe, die mir egal sind.', 'Läuft schon. Lass laufen.'],
  },
  reden: {
    mara: ['Schweigt. Noch so ein Fahrgast.', 'Keine Antwort. Ich hinterlasse keine Karte.'],
    bodo: ['Es macht von seinem Schweigerecht Gebrauch.', 'Keine Einwände. Das ist mir hier zu häufig.'],
    ada: ['Nur Rauschen.', 'Antwortet nicht. Höflich ist es immerhin.'],
  },
  oeffnen: {
    mara: ['Zu. Und niemand da, bei dem ich klingeln könnte.', 'Geht nicht auf. Muss es auch nicht.'],
    bodo: ['Nicht zum Öffnen bestimmt. Es wirkt auch zufrieden damit.', 'Verschlossen. Seemännisch, also richtig.'],
    ada: ['Kein Deckel, kein Problem.', 'Da ist nichts drin, was summt.'],
  },
  geben: {
    mara: ['Nimmt keiner an. Ich bin das gewohnt.', 'Falscher Empfänger. Davon gibt es heute einundvierzig.'],
    bodo: ['Hier ist niemand empfangsberechtigt.', 'Das behalte ich. Es ist abgeheftet.'],
    ada: ['Kein Anschluss.', 'Will es nicht. Ich schon.'],
  },
};

export const combine: Content['combine'] = {
  mara: ['Passt nicht. Ich drücke auch keine Pakete durch Briefschlitze.', 'Zusammen sind sie auch nicht klüger.', 'Netter Versuch. Von mir.'],
  bodo: ['Zwischen diesen Dingen besteht kein Vorgang.', 'Das wäre nicht einmal auf See erlaubt.', 'Beides für sich richtig. Zusammen Unfug.'],
  ada: ['Falsche Buchse.', 'Das gibt keinen Kontakt. Nur Kratzer.', 'Nein. Und ich probiere sonst alles.'],
};

export const handover: Content['handover'] = {
  mara: 'Hier. Persönlich zugestellt.',
  bodo: 'Zu treuen Händen. Bitte nicht knicken.',
  ada: 'Da. Trocken halten.',
};

export const reactions: Content['reactions'] = [
  { item: 'nachweis', on: 'boysen', line: '„Ein 23-b!“, ruft Boysen. „Ich dachte, die gibt es nur in Märchen!“' },
  { item: 'nachweis', on: 'kapitaenin', line: '„Schön gestempelt! Aber hier unten ist nichts mehr zu warten!“' },
  { item: 'nachweis', on: 'schott', line: 'Das Schott verlangt keine Papiere. Nur die Kapitänin.' },
  { item: 'nachweis', on: 'geranie', line: 'Die Geranie ist jetzt gewartet. Gegossen ist sie davon nicht.' },
  { item: 'kassette', on: 'funkgeraet', line: 'Der Funkspruch von 21:10 Uhr. Das Funkgerät kennt ihn schon. Es war dabei.' },
  { item: 'kassette', on: 'ansagekasten', line: 'Abwaschmusik für den ganzen Hafen. Vielleicht wenn das hier vorbei ist.' },
  { item: 'kassette', on: 'boysen', line: '„Das ist das Hafenamt! Genau so haben sie mir auch die 00:35 Uhr gefunkt!“' },
  { item: 'kassette', on: 'echolot', line: 'Das Echolot hört nur auf den Grund. Beneidenswert.' },
  { item: 'paket', on: 'moewe', line: 'Dieselbe Möwe, dasselbe Paket. Immer noch keine Annahme durch Dritte.' },
  { item: 'paket', on: 'tafel', line: 'Platz 41 ist frei. Aber das Paket steht nicht auf der Liste.' },
  { item: 'paket', on: 'kranhaken', line: 'Es hing schon einmal irgendwo dran. Die Schnur ist oben ganz glatt gezogen.' },
  { item: 'paket', on: 'karre', line: 'Eine Karre für ein Paket. Ich habe meinen Stolz.' },
  { item: 'paket', on: 'kasse', line: 'Porto ist bezahlt. Auch nach Tarif S.' },
  { item: 'k3-liste', on: 'boysen', line: '„Sehr ordentliche Liste! Kein einziger hat sich verschrieben. Macht euch das nicht stutzig?“' },
  { item: 'k3-liste', on: 'tafel', line: 'Name für Name, Teller für Teller. Es stimmt alles. Das ist ja das Unheimliche.' },
  { item: 'k3-liste', on: 'kasse', line: 'Einundvierzig Namen, 168,10 Mark. Das ist erstaunlich billig.' },
  { item: 'k3-liste', on: 'abdruecke', line: 'Einundvierzig Namen, einundvierzig Abdrücke. Keiner hat Schuhgröße.' },
  { item: 'k3-tidenkalender', on: 'geranie', line: 'Gießen bei Hochwasser. Steht wirklich drin, mit Bleistift.' },
  { item: 'k3-tidenkalender', on: 'fahrplan', line: 'Der eine sagt, wann das Wasser kommt. Der andere behauptet, wann das Schiff kommt. Dem Wasser glaube ich.' },
  { item: 'k3-echostreifen', on: 'boysen', line: '„Schön, nicht? Das hab ich mir nie getraut auszudrucken!“' },
  { item: 'k3-lukenstreifen', on: 'boysen', line: '„Die Luke! Tja! Von selbst geht die nicht auf!“' },
];
