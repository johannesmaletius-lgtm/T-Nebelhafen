import type { Content } from '../core/types';

// Auch die Ausweichzeilen sagen, woran es liegt. Der Witz kommt, wenn überhaupt, danach.
export const fallbacks: Content['fallbacks'] = {
  ansehen: {
    mara: ["There's nothing here that helps us with the parcel."],
    bodo: ["I can't see anything unusual about it."],
    ada: ["Nothing special. It has nothing to do with the radio message."],
  },
  nehmen: {
    mara: ["I don't need that tonight, and my bag is full enough.", "That belongs here. I'll leave it where it is."],
    bodo: ["I can't just take that. It belongs to somebody.", "I don't need that. It can stay where it is."],
    ada: ["I don't need that. It's better off here.", "That stays where it is. It wouldn't help me with anything tonight."],
  },
  benutzen: {
    mara: ["I wouldn't know what to do with that.", "That doesn't get us any further with the parcel."],
    bodo: ["I don't see what I could do with that.", "That doesn't get us any further at the moment."],
    ada: ["I could, but nothing would happen.", "There's nothing on it that I could switch on or repair."],
  },
  reden: {
    mara: ["I won't get an answer from that.", "There's nobody there to talk to."],
    bodo: ["I won't get an answer from that.", "It's late, but I'm not quite that lonely."],
    ada: ["No answer.", "I do talk to machines, but only to my own."],
  },
  oeffnen: {
    mara: ["That can't be opened.", "It won't open, and I'm not going to force it."],
    bodo: ["That can't be opened.", "It's shut, and it isn't my place to change that."],
    ada: ["That can't be opened.", "There's nothing here to unscrew."],
  },
  geben: {
    mara: ["Nobody here needs that. I'll keep it.", "That's the wrong recipient. I'll hold on to it."],
    bodo: ["Nobody here needs that. I'll keep it.", "That wouldn't be in the right hands here."],
    ada: ["Nobody here needs that. I'll keep it.", "That won't help here. I'll hold on to it."],
  },
};

export const combine: Content['combine'] = {
  mara: ["Those two don't go together.", "It was worth a try, but that doesn't work."],
  bodo: ["Those two things have nothing to do with each other.", "I can't see how that would help us."],
  ada: ["That doesn't fit together.", 'Nice idea, but nothing happens.'],
};

export const handover: Content['handover'] = {
  mara: "Here, take this. You'll make better use of it than I will.",
  bodo: 'Here, this is for you. I think you need it more than I do.',
  ada: 'Here. Take good care of it.',
};

export const reactions: Content['reactions'] = [
  { item: 'kassette', on: 'fahrplan', who: 'mara', line: "The tape says Friday, the strip says Friday, and the clock says Thursday. Somebody here has raised an objection to today." },
  { item: 'kassette', on: 'fahrplan', who: 'ada', line: 'The tape and the timetable tell the same story: both claim it was already Friday. That is two pieces of evidence.' },
  { item: 'kassette', on: 'telefon', line: "I could play the tape into the telephone, but there's nobody on the line." },
  { item: 'kassette', on: 'tidemann', line: '“I can only file things on paper,” says Miss Tidemann. “But the watchman has a cassette player.”' },
  { item: 'leerkassette', on: 'schenk', line: '“Washing-Up Hits? I like those,” says Schenk. “But music doesn\'t prove anything. What would I hear on it?”' },
  { item: 'leerkassette', on: 'radio', line: "The receiver has no slot for a tape. The cassette recorder is right beside it." },
  { item: 'leerkassette', on: 'pruefmodul', line: "The test module has no slot for a tape. The cassette recorder is right beside it." },
  { item: 'paket', on: 'schenk', line: '“I can\'t accept that for the lighthouse,” says Schenk. “But if you get permission, you can take it up yourselves.”' },
  { item: 'paket', on: 'tidemann', line: '“I\'ve already booked that in,” says Miss Tidemann. “Now it has to go to the address on it. The old one, I mean.”' },
  { item: 'paket', on: 'kater', line: 'The cat sniffs at the parcel and goes back to sleep. So there is no fish in it.' },
  { item: 'paket', on: 'karte', line: "The parcel itself doesn't help me here. But there's an address under the string. That's what I'd need." },
  { item: 'paket', on: 'register', line: "I don't need the parcel itself for this, only the stamp on its label. The register shows which entry goes with it." },
  { item: 'paket', on: 'gully', line: "It's been a long night, but not that long." },
  { item: 'adresskarte', on: 'schenk', line: '“Yes, that\'s the lighthouse,” says Schenk. “But a drawing isn\'t a permit.”' },
  { item: 'adresskarte', on: 'fahrplan', line: "The drawing shows a place, not a time. It belongs on a map." },
  { item: 'adresskarte', on: 'fenster_turm', line: 'From up here you can see it: the pier, the road, the lighthouse. The drawing is right.' },
  { item: 'lieferbeleg', on: 'schenk', line: '“A receipt for light bulbs,” says Schenk. “That only shows that somebody ordered them. I need the certificate.”' },
  { item: 'lieferbeleg', on: 'karte', line: 'The receipt only gives the name of the street, and the map is too worn to read the names. I need a drawing.' },
  { item: 'lieferbeleg', on: 'ofen', line: "No. Somebody has burnt enough paper in there tonight." },
  { item: 'nachweis', on: 'tor', line: "The gate is opened from the guardhouse. I have to show the certificate to the watchman." },
  { item: 'nachweis', on: 'tidemann', line: '“That\'s for the watchman,” says Miss Tidemann. “I already know that I signed it.”' },
  { item: 'steckmodul', on: 'radio', line: "The receiver doesn't need a plug. It belongs in the test module beside it." },
  { item: 'steckmodul', on: 'rekorder', line: "The recorder doesn't need a plug. It belongs in the test module beside it." },
  // Grätenpinzette: kluge, aber falsche Versuche
  { item: 'pinzette', on: 'gully', line: 'I fish out a scrap of paper. The ink has run, and nothing on it can be read. But the tweezers get down deep.' },
  { item: 'pinzette', on: 'fahrplan', line: "I don't need tweezers for that strip. The glue is still wet, you can peel it off by hand." },
  { item: 'pinzette', on: 'tuer_fundbuero', line: "I'm not going to pick the lock of a public office. Certainly not with a fishmonger's tweezers." },
  { item: 'pinzette', on: 'ofen', line: 'I pull a scrap out of the ashes. “…struck from…” is all you can read, and then it falls apart.' },
  { item: 'pinzette', on: 'kater', line: "He smells fish on them and opens one eye. When he sees there isn't any, he closes it again." },
  { item: 'pinzette', on: 'leerkassette', line: 'I could pull the tape out with these. But I want to record something on it, not ruin it.' },
  { item: 'pinzette', on: 'briefe', line: "I could pull a letter out without breaking the seal. But that would still be reading other people's post." },
  // Papierstreifen
  { item: 'streifen', on: 'zettel', line: '“00:35 is cancelled.” That would at least be true.' },
  { item: 'streifen', on: 'uhr_platz', line: "I won't make the only clock that is right tonight wrong as well." },
  { item: 'streifen', on: 'uhr_tor', line: "Sticking a time over the clock won't make it go. And that's exactly the kind of thing we're trying to stop." },
  { item: 'streifen', on: 'register', line: '“Kindly stick nothing in my register,” says Miss Tidemann. “Somebody has written quite enough in it tonight.”' },
  { item: 'streifen', on: 'rekorder', line: "It isn't the recorder that has the gap, it's the edge of the cassette. The strip would have to go there." },
  { item: 'streifen', on: 'pruefmodul', line: "Wet glue and electricity don't mix. The test module needs a proper plug." },
  { item: 'streifen', on: 'schenk', line: '“A strip of paper with a time on it,” says Schenk. “Anybody could have written that. I need proof that can\'t be stuck on.”' },
  { item: 'streifen', on: 'paket', line: "There's been enough sticking and crossing out on this parcel. It needs its old address back, not another label." },
];
