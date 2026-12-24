import type { Content } from '../../core/types';

export const fallbacks: Content['fallbacks'] = {
  ansehen: { mara: ['Cold, wet, not for me.'], bodo: ['All in order. Unfortunately.'], ada: ['Doesn’t drip. So it’s harmless.'] },
  nehmen: {
    mara: ['Too heavy. And too fishy.', 'I don’t carry anything without a delivery note. Not even at half past twenty-six.'],
    bodo: ['That’s part of the inventory. I feel obliged to leave it standing.', 'I don’t remove anything. Enough has been removed here already.'],
    ada: ['Screwed down or frozen down. Comes to the same thing.', 'Don’t need it. Not yet.'],
  },
  benutzen: {
    mara: ['That won’t help anybody.', 'I’m a courier. I carry things, I don’t understand them.'],
    bodo: ['I haven’t been instructed in its use.', 'Not without gloves and a form.'],
    ada: ['Does nothing. Or it’s already doing all it can.', 'It doesn’t turn. It just freezes.'],
  },
  reden: {
    mara: ['Not a word. Like everybody in this hall.', 'No answer. Polite about it, though.'],
    bodo: ['No comment.', 'Silence is being maintained. Now I’m talking like that, too.'],
    ada: ['Not even static.', 'No signal.'],
  },
  oeffnen: {
    mara: ['Shut. And not addressed to me.', 'Won’t open. I’ve already got one parcel like that.'],
    bodo: ['That isn’t intended to be opened.', 'Closed. I respect that.'],
    ada: ['Frozen shut.', 'There’s nothing to open.'],
  },
  geben: {
    mara: ['Delivery refused.', 'Nobody here’s going to sign for that.'],
    bodo: ['Nobody here is responsible for that.', 'That isn’t being accepted. I’ll keep it.'],
    ada: ['Nobody wants it.', 'No. I’m keeping it.'],
  },
};

export const combine: Content['combine'] = {
  mara: ['Those don’t belong together. Not much does in here.', 'No. Wrong address.'],
  bodo: ['There’s no procedure for that.', 'Two orderly things. Together, no order at all.'],
  ada: ['Doesn’t fit.', 'Wrong connection, wrong temperature.'],
};

export const handover: Content['handover'] = {
  mara: 'Here. Don’t let it drip.',
  bodo: 'For your further use. Store in a dry place.',
  ada: 'Here. Careful, it’s cold.',
};

export const reactions: Content['reactions'] = [
  { item: 'paket', on: 'waage', line: 'Two kilos three hundred. That’s heavy for something nobody’s supposed to accept.' },
  { item: 'paket', on: 'matthes', line: '“Is there fish in it?” asks Mrs Matthes. “Then it isn’t for me.”' },
  { item: 'paket', on: 'abfluss', line: 'No. Enough’s disappearing in here tonight as it is.' },
  { item: 'paket', on: 'band', line: 'The parcel stays with me. Things on this conveyor never get there.' },
  { item: 'paket', on: 'regal', line: 'There’s a space free. But then the parcel would be here for fifteen years.' },
  { item: 'nachweis', on: 'aggregat', line: 'One may maintain it. One can’t turn anything without the key, though.' },
  { item: 'nachweis', on: 'hebel', line: 'The certificate permits maintenance. It doesn’t prevent dents.' },
  { item: 'nachweis', on: 'theke', line: 'The cod has now been officially maintained. It doesn’t look any better.' },
  { item: 'kassette', on: 'matthes', line: '“Washing-up music?” says Mrs Matthes. “Louder.”' },
  { item: 'kassette', on: 'schreiber_temp', line: 'The recorder only picks up hot and cold. The music’s lukewarm.' },
  { item: 'k4-frachtliste', on: 'band', line: 'There are numbers on the manifest and crates on the conveyor. What’s missing in between is a set of scales.' },
  { item: 'k4-frachtliste', on: 'regal', line: 'Forty-one lines, forty spaces filled. Three of them are on the conveyor. Bodo’s still doing the sums.' },
  { item: 'k4-frachtliste', on: 'matthes', line: '“All different weights?” says Mrs Matthes. “Then my lads must all be lifting wrong in the same way.”' },
  { item: 'k4-brot', on: 'matthes', line: '“That’s for Dr. Quast. I know what my own rolls taste like.”' },
  { item: 'k4-brot', on: 'bodo', line: 'Bodo’s hungry. You can tell by how correct he’s being.' },
  { item: 'k4-brot', on: 'theke', line: 'Back to its relatives? No. A delivery’s a delivery.' },
  { item: 'k4-brot', on: 'waage', line: 'Two hundred and ten grams. The beam smiled for a moment.' },
  { item: 'k4-quittung', on: 'quast', line: '“That is for your records,” says Quast. “Too few of them are ever kept.”' },
  { item: 'k4-karte', on: 'hebel', line: 'There’s no slot in the levers. There is one in the crane recorder above them.' },
  { item: 'k4-karte', on: 'schreiber_temp', line: 'That’s the recorder for the cold. The card belongs to the crane.' },
  { item: 'k4-karte', on: 'kartenkasten', line: 'In a minute. First I want to know what it opens.' },
  { item: 'k4-mappe', on: 'theke', line: 'Paper round the fish. That’s how files usually end up here.' },
  { item: 'k4-mappe', on: 'quast', line: '“Yellow is for the warehouse,” says Quast. “They are kept very conscientiously there.” He doesn’t ask why I’ve got them.' },
  { item: 'k4-kranstreifen', on: 'schreiber_temp', line: 'Two recorders, one time. They’ve never met and they say the same thing.' },
  { item: 'k4-kranstreifen', on: 'hebel', line: 'That’s the way out. I have to read it backwards for the way back.' },
  { item: 'k4-protokoll', on: 'band', line: 'The same number three times. The crates look caught out.' },
  { item: 'k4-eisblock', on: 'aggregat', line: 'Too late. It’s warmer in here than in Quast’s office by now.' },
  { item: 'k4-eisblock', on: 'matthes', line: '“That’s one of mine,” says Mrs Matthes. “I know my own saw. The paper isn’t mine.”' },
  { item: 'k4-eisblock', on: 'foto', line: 'The same date and the same time as on the photo.' },
];
