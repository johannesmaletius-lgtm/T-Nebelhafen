import type { Content } from '../core/types';

export const fallbacks: Content['fallbacks'] = {
  ansehen: {
    mara: ['Nothing that still has to be delivered tonight.'],
    bodo: ['Unremarkable. I mean that as praise.'],
    ada: ['No power, no signal, no reason to stop.'],
  },
  nehmen: {
    mara: ["My bag's big. It isn't that big.", 'No delivery note, no delivery.', 'That belongs here. Unfortunately.'],
    bodo: ["That would be misappropriation. I wouldn't know where to start.", "I don't remove anything without a removal slip.", 'It has stood in the right place for years.'],
    ada: ["Don't need it. And you should see my workshop.", 'Too heavy, too wet or screwed down.', "I'll leave it. It's working."],
  },
  benutzen: {
    mara: ["I wouldn't know how. Or why.", "That won't get me anywhere tonight.", "No. I've got a delivery to make."],
    bodo: ["That isn't my responsibility. What an odd feeling.", 'Without instructions? At my age?', "That isn't what it's intended for."],
    ada: ["I could. It wouldn't do anything.", "Doesn't turn, doesn't blink, doesn't help.", "It's already in use. As decoration."],
  },
  reden: {
    mara: ["No answer. I'm used to that from recipients.", 'Says nothing. I like it already.'],
    bodo: ["No reply. I'll take that as consent.", 'It declines to comment.'],
    ada: ['No signal.', 'I do talk to machines. Only my own, though.'],
  },
  oeffnen: {
    mara: ["Won't open. I'm still not leaving a card.", 'Shut. Like most doors at this hour.'],
    bodo: ["That isn't meant to be opened.", 'Locked. Somebody did their duty.'],
    ada: ["There's nothing to unscrew.", "Shut. It's fine that way."],
  },
  geben: {
    mara: ['Delivery refused. I get that a lot.', "I won't get a signature for that here."],
    bodo: ["That can't be accepted here.", "Wrong recipient. I'll hold on to it."],
    ada: ['Nobody wants it. Fair enough.', "Doesn't fit. I'll keep it."],
  },
};

export const combine: Content['combine'] = {
  mara: ["Those don't go together. I know addresses like that.", 'No. Worth a try, though.', "That wouldn't help anyone."],
  bodo: ['Two perfectly respectable objects with no business being together.', "There's no form for that. And that's saying something.", 'I see no provision for that combination.'],
  ada: ['Wrong socket. Right idea, wrong machine.', "That wouldn't even short-circuit.", "Doesn't fit. Not even by force, and I did bring some."],
};

export const handover: Content['handover'] = {
  mara: "Here. You don't even have to sign for it.",
  bodo: 'For your use. Do take care of it.',
  ada: "Here. Don't drop it.",
};

export const reactions: Content['reactions'] = [
  { item: 'kassette', on: 'fahrplan', who: 'mara', line: 'If the timetable could talk, it would have lodged an objection by now.' },
  { item: 'kassette', on: 'fahrplan', who: 'ada', line: 'Two witnesses, two times. We still need the third.' },
  { item: 'kassette', on: 'telefon', line: "I'm not playing it to a dialling tone." },
  { item: 'kassette', on: 'kater', line: "He's listening. He won't testify, though." },
  { item: 'kassette', on: 'tidemann', line: "Miss Tidemann only accepts the spoken word if it's in writing." },
  { item: 'leerkassette', on: 'schenk', line: "“Washing-Up Hits, Volume Two? I liked the first one,” says Schenk. “It won't get you through the gate.”" },
  { item: 'leerkassette', on: 'telefon', line: "The telephone has its own hold music. It's worse." },
  { item: 'leerkassette', on: 'radio', line: 'If you want to record something, the tape goes in the recorder.' },
  { item: 'leerkassette', on: 'pruefmodul', line: "The recorder's right next to it. It even has a slot for tapes." },
  { item: 'paket', on: 'schenk', line: "“I don't accept parcels,” says Schenk. “I only guard things.”" },
  { item: 'paket', on: 'tidemann', line: "“Lost property has to be lost. You're holding it.”" },
  { item: 'paket', on: 'kater', line: 'He sniffs at it, very nearly sits on it and decides against. Not fish, then.' },
  { item: 'paket', on: 'moewe', line: 'No deliveries to third parties. Gulls least of all.' },
  { item: 'paket', on: 'kasse', line: "The postage is paid. It's the destination that's missing." },
  { item: 'paket', on: 'gully', line: "The night hasn't got that bad yet." },
  { item: 'paket', on: 'karte', line: "I don't need the whole parcel for this. Just something see-through with the old address on it." },
  { item: 'paket', on: 'register', line: "This isn't about the parcel. It's about the stamp on it." },
  { item: 'adresskarte', on: 'schenk', line: "“Nicely drawn,” says Schenk. “It doesn't open anything.”" },
  { item: 'adresskarte', on: 'fahrplan', line: 'Tracing paper on a timetable. Now neither of them can be read.' },
  { item: 'adresskarte', on: 'fenster_turm', line: 'Through the paper, the town looks the way it used to.' },
  { item: 'lieferbeleg', on: 'schenk', line: "“That's from June,” says Schenk. “I need a certificate, not a memory.”" },
  { item: 'lieferbeleg', on: 'fischstand', line: "At best they'd wrap fish in it." },
  { item: 'lieferbeleg', on: 'ofen', line: 'You only burn receipts once somebody asks for them.' },
  { item: 'nachweis', on: 'tor', line: "The gate can't read. Schenk says he can." },
  { item: 'nachweis', on: 'kater', line: "He's now officially been maintained." },
  { item: 'nachweis', on: 'tidemann', line: 'Give it back? The paperwork would outlive us all.' },
  { item: 'steckmodul', on: 'radio', line: "The radio hasn't got a socket for that. The test module has." },
  { item: 'steckmodul', on: 'rekorder', line: 'Wrong machine, right direction.' },
  { item: 'steckmodul', on: 'heizung', line: 'Then at least it would knock in whole sentences.' },
  { item: 'steckmodul', on: 'tee', line: 'No. That tea is strong enough already.' },
];
