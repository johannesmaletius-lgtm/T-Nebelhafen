import type { Content } from '../../core/types';

export const fallbacks: Content['fallbacks'] = {
  ansehen: { mara: ['Nothing that tells us more about the crates.'], bodo: ['That’s in order. It doesn’t help us with the crates.'], ada: ['Nothing there that matters tonight.'] },
  nehmen: {
    mara: ['That stays here. I don’t need it for the crates.', 'It isn’t mine, and nobody’s asked me to deliver it.'],
    bodo: ['That belongs here. I’ll leave it where it is.', 'I’ve no use for that, and no right to take it.'],
    ada: ['I don’t need that for anything.', 'That won’t come loose, and I don’t need it.'],
  },
  benutzen: {
    mara: ['That doesn’t get us any further.', 'I don’t know what I’d do with that.'],
    bodo: ['I wouldn’t know how to use that.', 'That won’t tell us what’s in the crates.'],
    ada: ['That doesn’t do anything for us.', 'Nothing there to switch on.'],
  },
  reden: {
    mara: ['No answer. I’ll have to ask somebody who can talk.', 'That isn’t going to tell me anything.'],
    bodo: ['That can’t answer me. Mrs Matthes or Dr. Quast could.', 'I’d better ask a person.'],
    ada: ['That doesn’t talk.', 'No answer. I’ll look at it instead.'],
  },
  oeffnen: {
    mara: ['It doesn’t open.', 'There’s nothing in there for us.'],
    bodo: ['That isn’t made to be opened.', 'It stays closed. It has nothing to do with the crates.'],
    ada: ['There’s nothing to open.', 'That doesn’t open.'],
  },
  geben: {
    mara: ['That’s not wanted here.', 'No. I’ll keep it for somebody who needs it.'],
    bodo: ['That isn’t needed here. I’ll keep it.', 'This is the wrong person for that.'],
    ada: ['No use here. I’ll keep it.', 'That’s for somebody else.'],
  },
};

export const combine: Content['combine'] = {
  mara: ['Those two don’t go together.', 'That doesn’t do anything.'],
  bodo: ['I can’t see what that would achieve.', 'Those two have nothing to do with each other.'],
  ada: ['Doesn’t fit.', 'That doesn’t work together.'],
};

export const handover: Content['handover'] = {
  mara: 'Here, you take this.',
  bodo: 'Here. I think you’ll have more use for it.',
  ada: 'Here. Don’t lose it.',
};

export const reactions: Content['reactions'] = [
  { item: 'paket', on: 'waage', line: 'The parcel weighs two kilos three hundred. That doesn’t tell us what’s in it, and we’re here to weigh the crates.' },
  { item: 'paket', on: 'matthes', line: '“Not for me,” says Mrs Matthes. “It’s got a case number on it, and I only sell fish.”' },
  { item: 'paket', on: 'abfluss', line: 'I’m not putting a parcel anywhere near a drain. It has to stay dry until Bodo can sign for it.' },
  { item: 'paket', on: 'band', line: 'The parcel stays with me. Things on this conveyor go to the Harbour Office.' },
  { item: 'paket', on: 'regal', line: 'It would get wet in here, the whole room’s thawing. The parcel stays with me.' },
  { item: 'nachweis', on: 'aggregat', line: 'The certificate says I may service the cooling unit. But the switch only turns with its key, and that’s gone.' },
  { item: 'nachweis', on: 'hebel', line: 'The certificate is for measuring equipment and lamps. It doesn’t teach anybody to drive a crane.' },
  { item: 'nachweis', on: 'theke', line: 'The fish doesn’t need servicing. The scales might, and Mrs Matthes decides about those.' },
  { item: 'kassette', on: 'matthes', line: 'Mrs Matthes listens. “Sounds like the Harbour Office,” she says. “They told me the crates were coming at ten past nine, too.”' },
  { item: 'kassette', on: 'schreiber_temp', line: 'This one records temperature, not sound. The tape doesn’t fit.' },
  { item: 'k4-frachtliste', on: 'band', line: 'The manifest says what these three crates should weigh. To check it, we need the scales.' },
  { item: 'k4-frachtliste', on: 'regal', line: 'The numbers on the racks match the manifest. For the weights we need crates we can put on the scales, like the three on the conveyor.' },
  { item: 'k4-frachtliste', on: 'matthes', line: '“Eighteen kilos, forty-one kilos?” says Mrs Matthes. “They all felt the same to me when they came in.”' },
  { item: 'k4-brot', on: 'matthes', line: '“That’s for Dr. Quast,” says Mrs Matthes. “Through the green door, and don’t forget the receipt.”' },
  { item: 'k4-brot', on: 'bodo', line: 'Bodo looks at the roll, but it’s been paid for. It goes to Dr. Quast.' },
  { item: 'k4-brot', on: 'theke', line: 'It’s just come from here. It has to go to Dr. Quast, in the Harbour Accounts.' },
  { item: 'k4-brot', on: 'waage', line: 'Two hundred and ten grams of herring roll. The crates on the conveyor would be more interesting.' },
  { item: 'k4-quittung', on: 'quast', line: '“The receipt is for Mrs Matthes,” says Dr. Quast. “She is waiting for it.”' },
  { item: 'k4-karte', on: 'hebel', line: 'There’s no slot for a card here. The crane recorder above the desk has one.' },
  { item: 'k4-karte', on: 'schreiber_temp', line: 'This recorder’s for the temperature and has no slot. The card belongs to the crane recorder.' },
  { item: 'k4-karte', on: 'kartenkasten', line: 'I’ll bring it back later. First I want to open the crane recorder with it.' },
  { item: 'k4-mappe', on: 'theke', line: 'It’s wet there, and the slips are thin. The packing table is dry and has a lamp.' },
  { item: 'k4-mappe', on: 'quast', line: '“The yellow copies are for the warehouse,” says Dr. Quast. He doesn’t ask why I’ve got them.' },
  { item: 'k4-kranstreifen', on: 'schreiber_temp', line: 'Both recorders say 24:50. The door opened and the crane moved at the same time.' },
  { item: 'k4-kranstreifen', on: 'hebel', line: 'The strip shows how the crate got out there. To bring it back, I do the same moves backwards.' },
  { item: 'k4-protokoll', on: 'band', line: '33 kilos each. Whatever’s in these three crates, it’s the same thing in the same amount.' },
  { item: 'k4-eisblock', on: 'aggregat', line: 'It’s too late to freeze it again. The cooling unit’s set to defrost, and the key’s gone.' },
  { item: 'k4-eisblock', on: 'matthes', line: '“The ice is mine, I know my own saw cuts,” says Mrs Matthes. “The paper in it isn’t.”' },
  { item: 'k4-eisblock', on: 'foto', line: 'The slip and the photo have the same date and time: 29 December 1978, five to twelve.' },
];
