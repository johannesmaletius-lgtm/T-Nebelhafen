import type { Content } from '../../core/types';

export const fallbacks: Content['fallbacks'] = {
  ansehen: { mara: ['Nothing here that tells us who was on this ship.'], bodo: ['I don’t see anything here that would help us.'], ada: ['Nothing that measures or records anything.'] },
  nehmen: {
    mara: ['That belongs to the ship, and I couldn’t deliver it to anybody.', 'I don’t need that. My bag’s full enough with one parcel.', 'I’ll leave that here. It won’t help us find the passengers.'],
    bodo: ['That belongs to the ship. If we take things, nobody will believe our evidence.', 'I’d rather leave that where it is.', 'We don’t need that for the captain, or for the Town Hall.'],
    ada: ['That’s bolted down, like most things on a ship.', 'I’ve got no use for that at the moment.', 'Better if that stays where it is.'],
  },
  benutzen: {
    mara: ['I don’t see how that would help us.', 'That won’t bring us any closer to the passengers.', 'Nothing happens. Let’s try something else.'],
    bodo: ['I wouldn’t know what to do with that.', 'That’s something for the crew, not for us.', 'I don’t think that gets us any further.'],
    ada: ['It works, but it doesn’t tell us anything.', 'I could, but it wouldn’t help.', 'That’s fine the way it is.'],
  },
  reden: {
    mara: ['It’s no good talking to that. The captain’s the one we should ask.', 'No answer. There must be somebody on this ship who talks.'],
    bodo: ['I’m afraid that can’t give us a statement.', 'No answer. We’d better ask the captain.'],
    ada: ['That doesn’t talk. The recorders on this ship do, in a way.', 'No answer.'],
  },
  oeffnen: {
    mara: ['That doesn’t open.', 'It’s shut, and I don’t think there’s anything in it for us.'],
    bodo: ['That isn’t made to be opened.', 'It’s closed, and I’d like to leave it that way.'],
    ada: ['There’s nothing to open there.', 'No lid and no screws, so there’s nothing inside to see.'],
  },
  geben: {
    mara: ['There’s nobody there who’d take it.', 'That’s no use here. I’ll hang on to it.'],
    bodo: ['I’d better keep this with me.', 'There’s nobody there who could use it.'],
    ada: ['That doesn’t need this. I’ll keep it.', 'Nobody there to give it to.'],
  },
};

export const combine: Content['combine'] = {
  mara: ['Those two have nothing to do with each other.', 'That doesn’t work. I’ll try it with something else.', 'No, that doesn’t help us.'],
  bodo: ['I don’t see any connection between those two.', 'That doesn’t prove anything, I’m afraid.', 'They don’t belong together.'],
  ada: ['That doesn’t fit.', 'Those two can’t tell each other anything.', 'No. It was worth a try.'],
};

export const handover: Content['handover'] = {
  mara: 'Here, this is more use to you than to me.',
  bodo: 'Would you take this, please? You’ll know what to do with it.',
  ada: 'Here, take this. Keep it dry.',
};

export const reactions: Content['reactions'] = [
  { item: 'nachweis', on: 'boysen', line: '“A certificate from Department IV!” says the captain. “It’s good to see that signature again, but it doesn’t make me arrive!”' },
  { item: 'nachweis', on: 'kapitaenin', line: '“Nothing to certify down here!” says the captain. “It’s the crates you’re after!”' },
  { item: 'nachweis', on: 'schott', line: 'The certificate got us into the lighthouse, but this bolt is worked from the wheelhouse. Only the captain can open it.' },
  { item: 'nachweis', on: 'ansagekasten', line: 'The box doesn’t want a certificate. It wants the right words in the right order.' },
  { item: 'kassette', on: 'funkgeraet', line: 'The Harbour Office’s message from 21:10 went out on this very channel. So the captain could have heard it, too.' },
  { item: 'kassette', on: 'ansagekasten', line: 'The box only plays its own recorded words. Our tape won’t go in.' },
  { item: 'kassette', on: 'boysen', line: '“That’s the Harbour Office!” says the captain. “An hour after that they radioed me the 00:35!”' },
  { item: 'kassette', on: 'schreiberpult', line: 'The tape has a time, 21:10, but the ship was still at sea then. I need the ship’s own strips here.' },
  { item: 'paket', on: 'moewe', line: 'The gull pecks at the string and loses interest. So there’s no fish in it.' },
  { item: 'paket', on: 'baenke', line: 'None of the seats is reserved for a parcel. It didn’t travel as a passenger.' },
  { item: 'paket', on: 'kranrahmen', line: 'There’s a scrap of the parcel’s string caught on the frame. So it left the ship this way, with the crates.' },
  { item: 'paket', on: 'karre', line: 'I can carry one parcel myself. The cart was for something heavier.' },
  { item: 'k3-liste', on: 'boysen', line: '“A very tidy list!” says the captain. “I’d compare it with my chart, if I were you!”' },
  { item: 'k3-liste', on: 'baenke', line: 'The names on the seat cards are the same as on the list. But nobody ever sat behind them.' },
  { item: 'k3-liste', on: 'kasse', line: 'Forty-one names, and the receipt says DM 168.10. What did each of them pay?' },
  { item: 'k3-liste', on: 'abdruecke', line: 'Forty-one names on the list, forty-one prints on the floor. That can’t be a coincidence.' },
  { item: 'k3-tidenkalender', on: 'poller', line: 'The bollard doesn’t move with the tide. The paint on the mooring post is what we can measure.' },
  { item: 'k3-tidenkalender', on: 'fahrplan', line: 'The timetable says when the ferry should arrive. The tide can show when she did, if I find a mark she left.' },
  { item: 'k3-tidenkalender', on: 'ansagekasten', line: 'First I need the exact time, and the paint on the mooring post can give it to me.' },
  { item: 'k3-echostreifen', on: 'boysen', line: '“Look at those steps!” says the captain. “I couldn’t have put it better, and I’m not allowed to put it at all!”' },
  { item: 'k3-lukenstreifen', on: 'boysen', line: '“The hatch doesn’t open by itself!” says the captain. “Now find out when!”' },
  { item: 'k3-echostreifen', on: 'fenster_salon', line: 'The paper’s so thin that the harbour lights shine through. Two strips on top of each other would show both lines at once.' },
  { item: 'k3-lukenstreifen', on: 'fenster_salon', line: 'The paper’s so thin that the harbour lights shine through. Two strips on top of each other would show both lines at once.' },
  { item: 'k3-doppelstreifen', on: 'boysen', line: '“Jolt, hatch, up she comes!” says the captain. “Now put a time on it, and I’ll confirm it!”' },
  { item: 'k3-doppelstreifen', on: 'echolot', line: 'The echo sounder’s done its part. The time scale is on the recorder desk next to it.' },
  { item: 'k3-doppelstreifen', on: 'funkgeraet', line: 'The radio only knows when somebody spoke. For the jolt I need the captain’s log.' },
  { item: 'k3-doppelstreifen', on: 'seekarte', line: 'The chart shows where, and I need to know when. The recorder desk has a time scale.' },
  { item: 'k3-deichsel', on: 'schott', line: 'I could bend the door with this, but the bolt’s on the inside. The captain can open it without breaking anything.' },
  { item: 'k3-deichsel', on: 'schaltkasten', line: 'I’d only smash the recorder I want to read. There are four screws, and I’ve got a screwdriver.' },
  { item: 'k3-deichsel', on: 'buero', line: 'It would open the door, and it would also be a burglary. Whatever we’re looking for came by ship.' },
  { item: 'k3-deichsel', on: 'boysen', line: '“Hang on to that!” says the captain. “Something down in the hold gets stuck every year!”' },
  { item: 'k3-deichsel', on: 'kapitaenin', line: '“That’s the very thing I always borrow!” says the captain, and looks at the pump.' },
  { item: 'k3-deichsel', on: 'wasser', line: 'I can feel edges down there with it, but I can’t see them. The water has to go.' },
  { item: 'k3-deichsel', on: 'karre', line: 'This cart has a handle of its own. The bar’s hollow, so it’s better for something with a short stump.' },
  { item: 'k3-deichsel', on: 'kranrahmen', line: 'The frame hangs far too high, and there’s nothing stuck about it.' },
  { item: 'k3-echostreifen', on: 'logbuch', line: 'The log says when the ship was tied up. If I put the strips on the recorder desk, I can use that time.' },
];
