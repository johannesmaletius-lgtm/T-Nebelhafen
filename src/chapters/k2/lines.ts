import type { Content } from '../../core/types';

export const fallbacks: Content['fallbacks'] = {
  ansehen: { mara: ["Nothing here that tells us who cancelled tomorrow."], bodo: ['Everything in order. That does not help us tonight.'], ada: ['No line, no signal. Nothing for us.'] },
  nehmen: {
    mara: ["I can't carry that around with me.", 'That stays here. One parcel is enough.', "We don't need that."],
    bodo: ['That belongs to the town hall. I leave it where it is.', "I couldn't account for taking that.", "It's of no use to us."],
    ada: ['Too heavy, and no use to us.', "That's screwed down.", "I don't need it for anything here."],
  },
  benutzen: {
    mara: ["I can't do anything with that.", "That doesn't get us any further.", 'Nothing happens.'],
    bodo: ["I wouldn't know what to do with it.", 'I see no use for that at the moment.', 'Nothing happens. Perhaps just as well.'],
    ada: ["There's nothing to switch on here.", 'It does nothing. I checked.', "That isn't connected to anything."],
  },
  reden: {
    mara: ["It doesn't answer. Rux might, he's the one who knows the building."],
    bodo: ['No answer. I had better ask a person.'],
    ada: ["It doesn't talk. The switchboard would, if it were plugged in."],
  },
  oeffnen: {
    mara: ["It doesn't open.", "It's shut, and we don't need to get in there."],
    bodo: ['That is not meant to be opened.', "It's locked, and it has nothing to do with us."],
    ada: ["There's nothing to open.", "It's shut tight. We don't need it."],
  },
  geben: {
    mara: ['Nobody here to take it.', "That's not who it's for."],
    bodo: ['It would not be accepted here.', "That isn't the right place for it."],
    ada: ["Nobody wants it here.", "That doesn't belong there."],
  },
};

export const combine: Content['combine'] = {
  mara: ["Those two don't go together.", "That doesn't help.", 'No. I was only trying it out.'],
  bodo: ['The one has nothing to do with the other.', "I'm afraid that leads nowhere.", 'That does not fit.'],
  ada: ["Doesn't fit.", "Those two have nothing to say to each other.", "No. Good thing nobody's watching."],
};

export const handover: Content['handover'] = {
  mara: 'Here, you take this.',
  bodo: 'Would you look after this, please?',
  ada: "Here. You'll need it more than I do.",
};

export const reactions: Content['reactions'] = [
  { item: 'paket', on: 'nummern', line: "A parcel doesn't need a ticket. It needs a recipient." },
  { item: 'paket', on: 'schreibtisch_amt', line: "I won't just leave the parcel on his desk. Somebody has to accept it." },
  { item: 'paket', on: 'zimmer_quast', line: "His room is empty. Nobody there to accept the parcel." },
  { item: 'paket', on: 'denkmal', line: "The mayor can't sign for it. He's been bronze since 1911." },
  { item: 'paket', on: 'rohrpost', line: 'The parcel is far too big for the tube.' },
  { item: 'paket', on: 'korb', who: 'bodo', line: "In my old in-tray? I'm not head of the department any more. I can't accept a parcel for it." },
  { item: 'paket', on: 'korb', line: "That's Bodo's old in-tray. According to the town hall he doesn't work here any more." },
  { item: 'paket', on: 'paternoster', line: "It would go round and round in there for ever. The parcel stays with me." },
  { item: 'paket', on: 'wartebank', line: 'I could put it down here. But the last time it stood on a bench, somebody had forgotten it.' },
  { item: 'nachweis', on: 'rux', line: '“A 23-b,” whispers Rux. “That got you through the Harbour Gate, I heard. In here you need a routing slip.”' },
  { item: 'nachweis', on: 'klappe', line: '“A maintenance certificate,” whispers Rux. “Very nice. But I can only open up for a delivery.”' },
  { item: 'nachweis', on: 'tuer_vier', line: "The certificate is for the lighthouse. It doesn't remove a seal in the town hall." },
  { item: 'nachweis', on: 'kaffeeliste', line: "There's a stamp on the certificate, but no signature of mine. That's no use for comparing." },
  { item: 'nachweis', on: 'hausplan', line: 'Wrong paper. For the floor plan Rux wants a routing slip.' },
  { item: 'kassette', on: 'rux', line: '“Please, no music,” whispers Rux. “The lobby echoes.”' },
  { item: 'kassette', on: 'klappe', line: '“Is that a delivery?” whispers Rux. “No? Then it won\'t open the door, I\'m afraid.”' },
  { item: 'kassette', on: 'vermittlung', line: "The switchboard doesn't need a tape. It needs its three cables back." },
  { item: 'kassette', on: 'fernschreiber', line: "The teleprinter prints, the tape talks. I can't connect one to the other." },
  { item: 'kassette', on: 'rohrpost', line: "It would fit. But I'm not sending off our only recording." },
  { item: 'k2-laufzettel', on: 'rux', line: '“Mark the route on the floor plan first,” whispers Rux. “Then I can walk it and sign.”' },
  { item: 'k2-laufzettel', on: 'tuer_vier', line: 'The slip is still empty. The seal stays until three offices have signed.' },
  { item: 'k2-laufzettel', on: 'hausordnung', line: 'The House Rules say in which order the offices sign. I should read them properly.' },
  { item: 'k2-laufzettel', on: 'nummern', line: "The slip does need a number. But it has to come from the Post Room, not from a ticket machine." },
  { item: 'k2-schluessel', on: 'schluesselbrett', line: "This one belongs to Department IV. I'm not hanging it up before we've been in there." },
  { item: 'k2-schluessel', on: 'tresor', line: 'The safe has a dial, not a keyhole. The key is for the sealed door.' },
  { item: 'k2-schluessel', on: 'zimmer_quast', line: "Mr Quast's door isn't locked. The key is for the sealed door on the right." },
  { item: 'k2-akte', on: 'rux', line: '“That file again,” whispers Rux. “It comes down for copying every December, and it is always a bit thicker.”' },
  { item: 'k2-akte', on: 'kartei', line: "There's no card for 41/78 in the index. Somebody removed it, and kept the file in the safe." },
  { item: 'k2-akte', on: 'kalender_amt', line: 'The calendar says “Extend 41/78” on 29 December. That is the date of every extension in the file.' },
  { item: 'k2-akte', on: 'faehre_fern', line: "The file says: contents, see ship's papers. So the ferry over there might know what was in 41/78." },
  { item: 'k2-ruecktritt', on: 'rux', line: '“That is the letter,” whispers Rux. “I was given a copy of it this evening.”' },
  { item: 'k2-ruecktritt', on: 'papierkorb', line: "I'd like to throw it away. But it's the only proof that somebody has forged my name." },
  { item: 'k2-fernschreiben', on: 'rux', line: '“Printed at six,” reads Rux. “Then you have a good five hours left.”' },
  { item: 'k2-fernschreiben', on: 'uhrenwand', line: 'Sent at 23:47. That is the very minute the notice went up at Lost Property.' },
];
