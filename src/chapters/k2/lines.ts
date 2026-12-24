import type { Content } from '../../core/types';

export const fallbacks: Content['fallbacks'] = {
  ansehen: { mara: ['Nothing that needs a signature.'], bodo: ['Duly present.'], ada: ['Working or asleep. Hard to tell the difference in here.'] },
  nehmen: {
    mara: ['The most you ever take away from a town hall is a number.', 'Nobody would carry that off voluntarily.', "I deliver. I don't clear out."],
    bodo: ["That's inventory. Inventory doesn't leave, it gets written off.", "I'd have to report myself for that.", "It's in the right place. I would only miss it."],
    ada: ['Too heavy for the bag, too good for the cellar.', 'Screwed down. With civil service screws.', "Don't need it. Not yet."],
  },
  benutzen: {
    mara: ["That won't get me upstairs.", 'No. And quietly: no.', "That won't get a parcel to its destination."],
    bodo: ["I'd need instruction and a witness for that.", 'Outside office hours? Out of the question.', "That isn't what it was intended for. I was at the meeting."],
    ada: ["There's nothing to switch on here.", 'I could. But then something wakes up.', 'No line under this object.'],
  },
  reden: {
    mara: ["No answer. It's an office, after all.", "Says nothing. At night it's allowed to."],
    bodo: ["No comment. I'll make a note of that.", 'It is probably referring me to tomorrow.'],
    ada: ["Line's dead.", "It's not saying anything. Rux would be proud."],
  },
  oeffnen: {
    mara: ["Won't open. I'm almost relieved.", 'Shut. Like everything here after four.'],
    bodo: ["One doesn't open that. One applies.", 'Locked, and rightly so.'],
    ada: ['Nothing that opens. Just trim.', "Shut. I could, but Bodo's watching."],
  },
  geben: {
    mara: ['Delivery refused. Very quietly.', 'Nobody here to sign for it.'],
    bodo: ['Nobody here is going to put that on file.', 'Not responsible. Neither of them.'],
    ada: ['No takers.', "Doesn't fit any slot. I'll keep it."],
  },
};

export const combine: Content['combine'] = {
  mara: ["Those don't go together. And they don't sound good either.", 'No. Two objects, no recipient.', "All that'll do is wake the building."],
  bodo: ['Both objects would have to give their consent first.', 'That would open a new case. Not today, please.', 'Incorrect, but neatly attempted.'],
  ada: ['Wrong socket.', "That doesn't even make a spark.", "No. And I've connected worse things than that."],
};

export const handover: Content['handover'] = {
  mara: 'Here. Delivered in person, quietly.',
  bodo: 'In good faith. Please do not fold.',
  ada: "Here. Don't rattle it.",
};

export const reactions: Content['reactions'] = [
  { item: 'paket', on: 'nummern', line: "A parcel with a queue number. Then it'll never arrive." },
  { item: 'paket', on: 'schreibtisch_amt', line: "Put it down and leave? That's called filing, not delivery." },
  { item: 'paket', on: 'zimmer_quast', line: "An empty room can't sign for anything." },
  { item: 'paket', on: 'denkmal', line: "He's still got something of his own to deliver." },
  { item: 'paket', on: 'rohrpost', line: 'Too big. And Tube Mail is delivery without eye contact.' },
  { item: 'paket', on: 'korb', who: 'bodo', line: "In my own in-tray? I'm not even in service any more." },
  { item: 'paket', on: 'korb', line: "That tray is Bodo's. According to his file he isn't allowed to accept anything." },
  { item: 'paket', on: 'paternoster', line: "Let it ride by itself? Then it'll go round for ever. Like some files." },
  { item: 'paket', on: 'wartebank', line: "It's been waiting long enough." },
  { item: 'nachweis', on: 'rux', line: "“A 23-b,” whispers Rux. “That's for maintenance. All I maintain here is silence.”" },
  { item: 'nachweis', on: 'klappe', line: '“Lovely paper,” whispers Rux. “But it rustles.”' },
  { item: 'nachweis', on: 'tuer_vier', line: "A maintenance certificate doesn't open seals. It only confirms that they've been looked after." },
  { item: 'nachweis', on: 'kaffeeliste', line: "That's only got a stamp on it. I need something with a signature." },
  { item: 'nachweis', on: 'hausplan', line: 'The certificate is for the lighthouse. This calls for a routing slip.' },
  { item: 'nachweis', on: 'wartebank', line: "I'm not filing that. It has never been on its own before." },
  { item: 'kassette', on: 'rux', line: '“Music?” whispers Rux, alarmed. “At this hour?”' },
  { item: 'kassette', on: 'klappe', line: "“Please don't play it,” whispers Rux. “The echo.”" },
  { item: 'kassette', on: 'vermittlung', line: 'Hold music would be a tradition here. But first the cables need their sockets.' },
  { item: 'kassette', on: 'fernschreiber', line: "One of them talks, the other one writes. They've got nothing to say to each other." },
  { item: 'kassette', on: 'rohrpost', line: 'It would fit. It would never come back, though.' },
  { item: 'k2-laufzettel', on: 'rux', line: "“First the route, then the approval,” whispers Rux. “The floor plan's over there.”" },
  { item: 'k2-laufzettel', on: 'tuer_vier', line: "Three empty boxes. The seal isn't impressed." },
  { item: 'k2-laufzettel', on: 'hausordnung', line: "I can't file it there. I can only read off the order." },
  { item: 'k2-laufzettel', on: 'nummern', line: 'The ticket dispenser would be too easy. The number comes from the Post Room.' },
  { item: 'k2-schluessel', on: 'schluesselbrett', line: "It can go back on its hook later. It's needed first." },
  { item: 'k2-schluessel', on: 'tresor', line: 'The safe wants numbers, not metal.' },
  { item: 'k2-schluessel', on: 'zimmer_quast', line: "That door isn't locked at all. That's what's so uncanny about it." },
  { item: 'k2-akte', on: 'rux', line: "“I know that one,” whispers Rux. “It gets thicker every year and it's never finished.”" },
  { item: 'k2-akte', on: 'kartei', line: "There's a gap between 40/78 and 42/78. The file fits exactly. But I'm not tidying up now." },
  { item: 'k2-akte', on: 'kalender_amt', line: 'An extension every 29 December. The calendar and the file agree.' },
  { item: 'k2-akte', on: 'faehre_fern', line: "The contents are listed in the ship's papers. And those are over there." },
  { item: 'k2-ruecktritt', on: 'rux', line: '“I got one of those too,” whispers Rux. “As a copy. One for you, one for me, one for nobody.”' },
  { item: 'k2-ruecktritt', on: 'papierkorb', line: 'Not yet. You keep a thing like that. Throw it away and it was genuine.' },
  { item: 'k2-fernschreiben', on: 'rux', line: "“Six o'clock,” reads Rux. “That's when I'd be finishing.”" },
  { item: 'k2-fernschreiben', on: 'uhrenwand', line: 'The header says 23:47. To the minute, the time the notice went up at Lost Property.' },
];
