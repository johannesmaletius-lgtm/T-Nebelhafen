import type { Content } from '../../core/types';

export const fallbacks: Content['fallbacks'] = {
  ansehen: { mara: ['Clean, dry, unused. Like everything here.'], bodo: ['Nothing to report. I’ll make a note of it anyway.'], ada: ['Not saying anything. Like the passengers.'] },
  nehmen: {
    mara: ['I only carry things with an address on.', 'That stays on board. I’ve already got one parcel nobody wants.', 'Too heavy for the bag. Too pointless for my back.'],
    bodo: ['Ship’s inventory. I’d have to report it to the sea.', 'I don’t remove things from a ship that’s officially still under way.', 'It stays where it’s listed.'],
    ada: ['Bolted down. At sea that’s a compliment.', 'Don’t need it. Not yet.', 'I’ll leave it on. Something might tip over.'],
  },
  benutzen: {
    mara: ['That won’t get either of us where we’re going.', 'No. I’m only passing through.', 'I haven’t got a delivery note for that.'],
    bodo: ['I’d need a master’s certificate for that. Or courage.', 'I’m a guest here. If an unannounced one.', 'I’ll leave that to the captain.'],
    ada: ['It works. It doesn’t help.', 'I don’t like pressing buttons I don’t care about.', 'It’s already running. Leave it running.'],
  },
  reden: {
    mara: ['Not a word. Another one of those passengers.', 'No answer. I’m not leaving a card.'],
    bodo: ['It’s exercising its right to remain silent.', 'No objections. There’s too much of that on this ship.'],
    ada: ['Just static.', 'No reply. It’s polite about it, at least.'],
  },
  oeffnen: {
    mara: ['Shut. And there’s no doorbell.', 'Won’t open. Doesn’t have to.'],
    bodo: ['Not meant to be opened. It seems content with that.', 'Closed. In the seafaring manner, so properly.'],
    ada: ['No lid, no problem.', 'There’s nothing in there that hums.'],
  },
  geben: {
    mara: ['Nobody’ll take it. I’m used to that.', 'Wrong recipient. There are forty-one of those here tonight.'],
    bodo: ['Nobody here is authorised to receive it.', 'I’ll keep this. It’s been filed.'],
    ada: ['No connection.', 'Doesn’t want it. I do.'],
  },
};

export const combine: Content['combine'] = {
  mara: ['Doesn’t fit. I don’t push parcels through letterboxes either.', 'They’re no wiser together.', 'Nice try. By me.'],
  bodo: ['There’s no case connecting these two things.', 'That wouldn’t be allowed even at sea.', 'Each of them is correct. Together they’re nonsense.'],
  ada: ['Wrong socket.', 'That won’t make contact. It’ll just make scratches.', 'No. And I’ll usually try anything.'],
};

export const handover: Content['handover'] = {
  mara: 'Here you go. Delivered in person.',
  bodo: 'I’m entrusting this to you. Please don’t fold it.',
  ada: 'Here. Keep it dry.',
};

export const reactions: Content['reactions'] = [
  { item: 'nachweis', on: 'boysen', line: '“A 23-b!” shouts Boysen. “I thought those only existed in fairy tales!”' },
  { item: 'nachweis', on: 'kapitaenin', line: '“Beautiful stamp! But there’s nothing left to maintain down here!”' },
  { item: 'nachweis', on: 'schott', line: 'The door doesn’t want paperwork. Just the captain.' },
  { item: 'nachweis', on: 'efeu', line: 'The ivy has now been maintained. It still hasn’t been watered.' },
  { item: 'kassette', on: 'funkgeraet', line: 'The radio message from 21:10. The radio already knows it. It was there.' },
  { item: 'kassette', on: 'ansagekasten', line: 'Washing-up music for the whole harbour. Maybe when this is over.' },
  { item: 'kassette', on: 'boysen', line: '“That’s the Harbour Office! That’s exactly how they gave me 00:35!”' },
  { item: 'kassette', on: 'echolot', line: 'The echo sounder only listens to the seabed. I envy it.' },
  { item: 'paket', on: 'moewe', line: 'Same gull, same parcel. She’s still not accepting it on anybody’s behalf.' },
  { item: 'paket', on: 'baenke', line: 'All the seats are reserved. The parcel isn’t on the list.' },
  { item: 'paket', on: 'kranrahmen', line: 'It’s hung from something before. The string’s been pulled smooth at the top.' },
  { item: 'paket', on: 'karre', line: 'A handcart for one parcel. I do have my pride.' },
  { item: 'paket', on: 'kasse', line: 'The postage is paid. No fare S required.' },
  { item: 'k3-liste', on: 'boysen', line: '“Very tidy list! Not one of them made a spelling mistake. Doesn’t that make you wonder?”' },
  { item: 'k3-liste', on: 'baenke', line: 'Name for name, seat for seat. It all matches. That’s what’s so eerie.' },
  { item: 'k3-liste', on: 'kasse', line: 'Forty-one names, DM 168.10. That’s astonishingly cheap.' },
  { item: 'k3-liste', on: 'abdruecke', line: 'Forty-one names, forty-one prints. None of them is a shoe.' },
  { item: 'k3-tidenkalender', on: 'efeu', line: 'Water at high tide. It really says that, in pencil.' },
  { item: 'k3-tidenkalender', on: 'fahrplan', line: 'One says when the water’s coming. The other claims to know when the ship’s coming. I believe the water.' },
  { item: 'k3-echostreifen', on: 'boysen', line: '“Lovely, isn’t it? I never dared print that out!”' },
  { item: 'k3-lukenstreifen', on: 'boysen', line: '“The hatch! Well! It doesn’t open by itself, does it?”' },
];
