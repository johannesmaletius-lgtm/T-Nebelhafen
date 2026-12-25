import type { Content, Line, Rule } from '../core/types';
import { dialogues } from './dialogues';
import { combine, fallbacks, handover, reactions } from './lines';
import { panels } from './panels';
import { rooms } from './rooms';

// Fortschrittsflags: P Prolog · A1 A2 Paket · B1 B2 Signal · C1 C2 Nachweis · D Tor · E Schichtbuch.
// Kleinbuchstaben sind Zwischenschritte, '~' ist reine Kosmetik.
const anruf: Line[] = [
  ['ada', "Ada Voss, from the Radio Workshop round the corner. The harbour office isn't answering. Is something wrong out there?"],
  ['mara', "You could say that. There's a notice on the door here: tomorrow is cancelled."],
  ['ada', "That's strange. At ten past nine my receiver picked up an official radio message. It carries tomorrow's date."],
  ['bodo', "So the notice says there is no Friday, but the timetable and the radio are already using it. They can't all be right."],
  ['ada', "I'll decode the message and get it on tape. Then we have something we can prove."],
  ['mara', "And I've got a parcel that nobody has signed for. I'll find out where it belongs. If that's sorted out before nine, I can still catch my bus."],
];

export const chapter1: Content = {
  id: 'nebelhafen-k1',
  end: 'E',
  start: {
    room: 'hafenplatz',
    active: 'mara',
    unlocked: ['mara', 'bodo'],
    discovered: ['hafenplatz'],
    inventory: { mara: ['lieferbeleg'], bodo: [], ada: ['leerkassette'] },
    rooms: { mara: 'hafenplatz', bodo: 'hafenplatz', ada: 'funkwerkstatt' },
  },
  intro: [
    ['', 'Nebelhafen, a small harbour town. Thursday, 11 November 1993, 23:47. In thirteen minutes it should be Friday.'],
    ['mara', "That was my last delivery, Bodo. Nine years as the courier here, and tomorrow at ten past nine I'm on the bus to my sister's. One way."],
    ['bodo', "Then you should read this before you pack. Somebody has pinned it to the door of the Lost Property Office."],
    ['', '“Tomorrow is cancelled. Town Hall.”'],
    ['mara', "You can't cancel a day. That has to be a joke."],
    ['bodo', "I worked for this town for thirty years. The Town Hall doesn't joke."],
    ['bodo', "And I have an appointment there at eight tomorrow, the first since I retired. If there's no tomorrow, I have no appointment, and you have no bus."],
    ['mara', "And whose parcel is that, on the bench?"],
    ['bodo', "I don't know. It was there when I came, and nobody was near it."],
    ['mara', "Then somebody is waiting for it. I'll get it out of the rain, and then we'll ask in the office what's going on tonight."],
  ],
  rooms,
  dialogues,
  panels,
  reactions,
  fallbacks,
  combine,
  handover,

  actors: [
    { id: 'mara', name: 'Mara' },
    { id: 'bodo', name: 'Bodo' },
    { id: 'ada', name: 'Ada' },
    { id: 'tidemann', name: 'Miss Tidemann' },
    { id: 'schenk', name: 'Schenk' },
  ],

  items: [
    { id: 'paket', name: 'Parcel', look: { mara: "The parcel from the bench, sealed and tied with string. There's a paper sleeve under the string. If I open that, I can read where it's meant to go.", alle: 'The parcel from the bench. It has a paper sleeve with an address, but opening that is for the courier. For Mara, in other words.' } },
    { id: 'lieferbeleg', name: 'Old delivery receipt', look: { mara: "A receipt from June: light bulbs for Old Pier 4, signed for. They were collected from me at the harbour, so I never saw the place itself.", bodo: 'A receipt from June: light bulbs for Old Pier 4. Date, place, signature. If anyone ever doubts that address, this proves it.', ada: 'A receipt from June: light bulbs for Old Pier 4. So somebody there needed light.' } },
    { id: 'adresskarte', name: 'Address card on tracing paper', look: { mara: "A drawing on tracing paper: a triangular pier, a lighthouse, a road. You can see through it. If I lay it on the old harbour map, I'll find the place.", alle: 'A drawing on tracing paper: a pier, a lighthouse, a road. Mara knows the old streets, she could find the place on a map.' } },
    { id: 'leerkassette', name: 'Cassette “Washing-Up Hits, Volume 2”', look: { ada: "A music cassette I could record over. But look at the edge: somebody snapped off the little tab, so that nobody can record over it by accident.", alle: 'An old music cassette. The little tab on its edge has been snapped off, so there is a small gap.' } },
    { id: 'leerkassette-zu', name: 'Cassette with the gap covered', look: { ada: 'The gap in the edge is covered with the paper strip. Now the recorder will take it for an ordinary blank tape.', alle: "The music cassette, with the strip from the timetable stuck over the gap. Ada can record on it now." } },
    { id: 'streifen', name: 'Sticky paper strip', look: { bodo: 'The strip from the timetable: “00:35”. No signature, no stamp, and the glue is still wet. It would stick to anything.', alle: 'The strip that was pasted over the timetable. The back is still wet with glue, it would stick to anything.' } },
    { id: 'pinzette', name: 'Fish-bone tweezers', look: { ada: "Tweezers for pulling bones out of fish. Long, thin and strong. They'd reach into places where my fingers don't.", alle: "The fishmonger's tweezers for pulling bones out of fish. As long as a hand, thin and strong." } },
    { id: 'steckmodul', name: 'Test plug', look: { alle: 'A plug with three pins and a crescent-shaped notch. It belongs in the test module in the Radio Workshop.' } },
    { id: 'kassette', name: 'Recorded radio message', look: { ada: 'The radio message on tape. Received at 21:10 on Thursday, but dated Friday. That proves the times don\'t agree.', alle: 'The radio message on tape. It came in tonight at 21:10 and carries tomorrow\'s date.' } },
    { id: 'nachweis', name: 'Maintenance Certificate 23-b', look: { bodo: 'Certificate 23-b, stamped and valid. The watchman has to let us through to the lighthouse with this.', alle: 'The maintenance certificate for the lighthouse. The watchman at the Harbour Gate wants to see it.' } },
  ],

  rules: [
    // ---------------------------------------------------------------- Prolog
    { id: 'zettel_lesen', verb: 'ansehen', on: 'zettel', doc: 'zettel', lines: ['“Tomorrow is cancelled. Town Hall.” In ballpoint pen, on a page from a notepad. No signature.'] },
    { id: 'zettel_nehmen', verb: 'nehmen', on: 'zettel', lines: ["I'll leave the notice where it is. Everybody else should be able to read it too."] },
    {
      id: 'paket_nehmen', verb: 'nehmen', on: 'paket_bank', if: { is: 'mara' },
      effects: [{ set: 'p_paket' }, { gain: 'paket', who: 'mara' }],
      lines: ["Got it. It's sealed, and there's a sleeve with an address under the string. I'll look at that when we're inside, in the dry."],
    },
    { id: 'paket_nehmen_andere', verb: 'nehmen', on: 'paket_bank', lines: ["A parcel without a receipt is a matter for the courier. Mara should take it."] },
    { id: 'paket_bank_oeffnen', verb: 'oeffnen', on: 'paket_bank', lines: ["Not out here in the rain. Let's take it with us first."] },
    // Erste Regel zum Streifen: Wer ihn abzieht, hat den Fahrplan auch gelesen.
    {
      id: 'streifen_nehmen', verb: 'nehmen', on: 'fahrplan', if: { all: ['!b_streifen', { is: 'bodo' }] },
      effects: [{ set: 'p_fahrplan' }, { set: 'b_streifen' }, { gain: 'streifen', who: 'bodo' }],
      lines: [
        ['bodo', "Somebody has pasted a strip over the arrival time. No signature, no stamp. Then it isn't an official notice, and I may take it down."],
        ['', 'The strip comes off in one piece. The back is still wet with glue. Underneath is the old time: 22:35.'],
      ],
    },
    { id: 'streifen_andere', verb: 'nehmen', on: 'fahrplan', if: '!b_streifen', lines: ["The strip with the new time would come off, the glue is still wet. But I don't know if we're allowed to. Bodo would know."] },
    { id: 'streifen_weg', verb: 'nehmen', on: 'fahrplan', lines: ['The strip is already gone. The rest of the timetable stays on the wall.'] },
    {
      id: 'fahrplan_erst', verb: 'ansehen', on: 'fahrplan', if: '!p_fahrplan', doc: 'fahrplan',
      effects: [{ set: 'p_fahrplan' }],
      lines: [
        ['', 'The ferry timetable. The Henriette arrives at 22:35 every night. But for tonight, somebody has pasted a fresh strip over the time: 00:35.'],
        ['mara', "She's been here for over an hour, she's tied up right there. According to this strip she only arrives after midnight. That would be tomorrow."],
        ['bodo', 'And tomorrow is cancelled. So on paper she never arrives at all.'],
      ],
    },
    { id: 'fahrplan_frei', verb: 'ansehen', on: 'fahrplan', if: 'b_streifen', doc: 'fahrplan_frei', lines: ['Without the strip you can read it again: the Henriette arrived tonight at 22:35, as she always does.'] },
    { id: 'fahrplan_bodo', verb: 'ansehen', on: 'fahrplan', if: { is: 'bodo' }, doc: 'fahrplan', lines: ['22:35, pasted over with 00:35. Nobody has signed the change, so officially this strip has no business being here. The glue is still wet.'] },
    { id: 'fahrplan_andere', verb: 'ansehen', on: 'fahrplan', doc: 'fahrplan', lines: ["22:35, pasted over with 00:35. The strip can't have been there long. The glue is still wet."] },
    {
      id: 'telefon_mara', verb: 'benutzen', on: 'telefon', if: { all: ['p_klingelt', '!P', { is: 'mara' }] }, effects: [{ set: 'P' }],
      lines: [['mara', 'Harbour Square, telephone box. Mara Fink speaking.'], ...anruf],
    },
    {
      id: 'telefon_bodo', verb: 'benutzen', on: 'telefon', if: { all: ['p_klingelt', '!P'] }, effects: [{ set: 'P' }],
      lines: [['bodo', 'Harbour Square, telephone box. Klee speaking, and Mara Fink is listening in.'], ...anruf],
    },
    { id: 'telefon_reden', verb: 'reden', on: 'telefon', if: { all: ['p_klingelt', '!P'] }, lines: ["It's ringing. I'd have to pick it up before I can talk to anyone."] },
    { id: 'telefon_tot', verb: 'benutzen', on: 'telefon', lines: ["No dialling tone. We can't call anyone from here, but it seems other people can call us."] },
    // Die verschlossene Tür sagt immer, was noch fehlt. Mit dem Paket in der Tasche führt sie selbst weiter.
    ...(['benutzen', 'oeffnen'] as const).flatMap((verb): Rule[] => [
      { id: `tuer_ohne_paket_${verb}`, verb, on: 'tuer_fundbuero', if: { all: ['!p_paket', '!P'] }, lines: [['', 'Locked, although the light is on inside.'], ['mara', "Let me get that parcel off the bench first. It's getting soaked, and it gives us a good reason to knock."]] },
      {
        id: `tuer_fahrplan_${verb}`, verb, on: 'tuer_fundbuero', if: { all: ['!p_fahrplan', '!P'] }, doc: 'fahrplan',
        effects: [{ set: 'p_fahrplan' }],
        lines: [
          ['', "Still locked. But the timetable hangs right beside the door, and tonight's arrival has a fresh strip pasted over it: 00:35 instead of 22:35."],
          ['mara', "That's the Henriette. She's been tied up over there for an hour. Why would anybody say she isn't here yet?"],
          ['bodo', 'After midnight would be tomorrow. And tomorrow is cancelled. So on paper she never arrives at all.'],
        ],
      },
      { id: `tuer_telefon_${verb}`, verb, on: 'tuer_fundbuero', if: '!P', lines: [['mara', "Still locked, and nobody is coming. But the telephone box is ringing. Let's see who's awake at this hour."]] },
    ]),
    { id: 'tuer_klingel', verb: 'benutzen', on: 'schalter_aussen', lines: ['I ring the bell behind the glass. From inside, a voice says: “The counter is closed.” So somebody is there.'] },
    { id: 'pinzette_nehmen', verb: 'nehmen', on: 'fischstand', if: '!b_pinzette', effects: [{ set: 'b_pinzette' }, { gain: 'pinzette' }], lines: ["The fishmonger's tweezers for the bones. Long, thin and strong, we could use something like that tonight. I'll leave a note, so nobody thinks they've been stolen."] },
    { id: 'fischstand_leer', verb: 'nehmen', on: 'fischstand', lines: ['We already have the tweezers. The rest is fish, and it stays here.'] },
    { id: 'fischstand_notiz', verb: 'ansehen', on: 'fischstand', if: 'b_pinzette', lines: ["The fish stall, closed for the night. Our note hangs on the hook where the tweezers were."] },

    // ---------------------------------------------------------------- A: Paket
    {
      id: 'paket_tasche', verb: 'oeffnen', on: 'paket', if: { all: [{ is: 'mara' }, '!a_etikett'] }, doc: 'etikett',
      effects: [{ set: 'a_etikett' }, { gain: 'adresskarte', who: 'mara' }],
      lines: [
        "I'm allowed to open the sleeve and read the address. The parcel itself stays shut until it reaches the right person.",
        ['', 'The address was “Old Pier 4”. Somebody crossed it out and wrote “Tomorrow” underneath, next to an oval stamp. Behind the label is a drawing on tracing paper.'],
        "I had light bulbs for Old Pier 4 in June, but they were collected. I've never been there, and the street isn't on my map. The Lost Property Office still has the old harbour map on the wall.",
      ],
    },
    { id: 'paket_etikett', verb: 'ansehen', on: 'paket', if: 'a_etikett', doc: 'etikett', lines: ['The label: “Old Pier 4”, crossed out, and “Tomorrow” written underneath. Next to it is an oval stamp with a double rim: NZ 4.'] },
    { id: 'paket_zu', verb: 'oeffnen', on: 'paket', if: { is: 'mara' }, lines: ["I've read the label. The parcel itself stays shut. It isn't mine, and it isn't yours either."] },
    { id: 'paket_bodo', verb: 'oeffnen', on: 'paket', lines: ['Opening the post is a matter for the courier. I should give this back to Mara, she may read the address.'] },
    { id: 'paket_an_bodo', verb: 'geben', on: 'bodo', item: 'paket', lines: [['bodo', "Better not. I'm retired, I may not accept anything for the town any more. A courier may."], ['mara', "Then I'll keep it. But you can help me find out where it belongs."]] },
    { id: 'paket_an_ada', verb: 'geben', on: 'ada', item: 'paket', lines: [['ada', "Keep it, please. If it stays here, I'll want to know what's inside, and I own a lot of screwdrivers."], ['mara', "Then it stays with me."]] },
    { id: 'karte_auflegen', verb: 'benutzen', on: 'karte', item: 'adresskarte', panel: 'karte' },
    { id: 'register_ansehen', verb: 'ansehen', on: 'register', panel: 'stempel' },
    { id: 'register_benutzen', verb: 'benutzen', on: 'register', panel: 'stempel' },
    { id: 'register_oeffnen', verb: 'oeffnen', on: 'register', panel: 'stempel' },
    { id: 'klingeln', verb: 'benutzen', on: 'klingel', lines: [['tidemann', "I'm sitting right in front of you. You can simply talk to me."]] },
    {
      id: 'kater_ausschuss', verb: 'ansehen', on: 'kater', if: { all: [{ is: 'bodo' }, { with: 'mara' }] },
      lines: [['bodo', 'The office cat, asleep as usual. He once slept through a whole committee meeting on my lap.'], ['mara', 'Was it a long meeting?'], ['bodo', 'It was about whether the office needed a cat.']],
    },
    { id: 'kater_nehmen', verb: 'nehmen', on: 'kater', lines: ["He makes himself heavy and goes on sleeping. We'll leave him, he's the only one here who has nothing to do with this."] },
    { id: 'kater_reden', verb: 'reden', on: 'kater', lines: ["One ear turns towards me. If he saw who was here tonight, he's keeping it to himself."] },
    { id: 'archiv_betreten', verb: 'benutzen', on: 'archiv', lines: [['tidemann', 'The archive is for staff only. If you need something from the files, ask me.']] },
    { id: 'archiv_oeffnen', verb: 'oeffnen', on: 'archiv', lines: [['tidemann', 'The archive is for staff only. If you need something from the files, ask me.']] },
    { id: 'schrank_oeffnen', verb: 'oeffnen', on: 'schrank', lines: [['tidemann', "Please leave that shut. Tonight's deliveries aren't in there, they're in the register on the counter."]] },
    { id: 'ofen_oeffnen', verb: 'oeffnen', on: 'ofen', lines: ["Ash, still warm. One scrap of paper didn't burn: “…struck from…”. The rest can't be read. Somebody got rid of a document tonight."] },

    // ---------------------------------------------------------------- B: Signal
    {
      id: 'modul_ansehen', verb: 'ansehen', on: 'pruefmodul', if: { all: [{ is: 'ada' }, '!b_ein', '!b_kontakte'] },
      effects: [{ set: 'b_modul' }],
      lines: [
        ['', 'The display says “Test circuit open”. The old plug has snapped off: three broken pins are stuck deep in the socket.'],
        ['ada', "Without this machine I can't decode the message. I need a new plug with three pins. And the broken ones have to come out first, but my fingers are too thick for that."],
      ],
    },
    { id: 'modul_frei', verb: 'ansehen', on: 'pruefmodul', if: { all: [{ is: 'ada' }, '!b_ein'] }, effects: [{ set: 'b_modul' }], lines: ['The socket is clear now. It needs a plug with three pins, and the device sheet on the wall shows the right notch.'] },
    { id: 'modul_signal', verb: 'ansehen', on: 'pruefmodul', if: { all: [{ is: 'ada' }, 'b_ein', '!b_signal'] }, panel: 'signal' },
    { id: 'modul_signal_benutzen', verb: 'benutzen', on: 'pruefmodul', if: { all: ['b_ein', '!b_signal'] }, panel: 'signal' },
    { id: 'modul_fertig', verb: 'ansehen', on: 'pruefmodul', if: 'b_signal', lines: ['The decoded message: “Harbour Office, Friday, Transfer”. Received on Thursday at 21:10.'] },
    { id: 'modul_andere', verb: 'ansehen', on: 'pruefmodul', lines: ["A machine for decoding radio messages, if I understand it right. Ada should look at it, it's hers."] },
    { id: 'modul_dunkel', verb: 'benutzen', on: 'pruefmodul', if: '!b_ein', lines: ["Nothing happens. The plug is missing, and without it the machine doesn't work."] },
    {
      id: 'kontakte_ziehen', verb: 'benutzen', on: 'pruefmodul', item: 'pinzette', if: { all: [{ is: 'ada' }, '!b_kontakte', '!b_ein'] },
      effects: [{ set: 'b_modul' }, { set: 'b_kontakte' }, { lose: 'pinzette' }],
      lines: [
        ['', 'Ada reaches into the socket with the long tweezers. One pin, two, three. They drop onto the table.'],
        ['ada', "They pull bones out of fish, and pins out of sockets. The way is clear for the new plug now. I'll take the tweezers back to the fish stall in the morning."],
      ],
    },
    { id: 'kontakte_andere', verb: 'benutzen', on: 'pruefmodul', item: 'pinzette', if: '!b_kontakte', lines: ["That could work, the tweezers are long enough. But it's a delicate machine. I'll give them to Ada, she knows where to pull."] },
    {
      id: 'blatt_lesen', verb: 'ansehen', on: 'geraeteblatt', if: { is: 'ada' }, doc: 'geraeteblatt',
      effects: [{ set: 'b_blatt' }],
      lines: ["The instructions for the test module. The plug has to have a crescent-shaped notch. How many pins it needs, I can see on the module itself."],
    },
    { id: 'blatt_andere', verb: 'ansehen', on: 'geraeteblatt', lines: ["Instructions for one of Ada's machines. She should read them, I can only see lines and arrows."] },
    {
      id: 'kalender_lesen', verb: 'ansehen', on: 'kalender', if: { is: 'ada' }, doc: 'kalender',
      effects: [{ set: 'b_kalender' }],
      lines: ['The Signal Codebook. Every sender, every day and every kind of message has its own pattern of short and long pulses. With this I can read what came in.'],
    },
    { id: 'kalender_andere', verb: 'ansehen', on: 'kalender', doc: 'kalender', lines: ['A book full of dots and dashes, the key to radio messages. Ada will need this for the signal.'] },
    { id: 'fach_schliessen', verb: 'oeffnen', on: 'schubladen', if: '~fach', effects: [{ clear: '~fach' }], lines: ['I close the drawer again.'] },
    { id: 'fach_leer', verb: 'oeffnen', on: 'schubladen', if: { all: ['B1', { is: 'ada' }] }, effects: [{ set: '~fach' }], lines: ['Only plugs for other machines. I already have the one I need.'] },
    { id: 'fach_oeffnen', verb: 'oeffnen', on: 'schubladen', panel: 'stecker' },
    { id: 'fach_benutzen', verb: 'benutzen', on: 'schubladen', if: '!B1', panel: 'stecker' },
    { id: 'fach_ansehen', verb: 'ansehen', on: 'schubladen', if: { all: ['!B1', { is: 'ada' }] }, panel: 'stecker' },
    { id: 'fach_ansehen_andere', verb: 'ansehen', on: 'schubladen', lines: ['Drawers full of plugs and spare parts. Only Ada knows what fits where.'] },
    {
      id: 'modul_einsetzen', verb: 'benutzen', on: 'pruefmodul', item: 'steckmodul', if: { all: [{ is: 'ada' }, '!b_ein', { any: ['b_kontakte', { mode: 'entspannt' }] }] },
      effects: [{ set: 'b_ein' }, { lose: 'steckmodul' }],
      lines: [['', 'The plug clicks into place, and the test module lights up. Three lights are flashing: sender, day, message.'], ['ada', "It's working. Now I can compare the flashing with the codebook."]],
    },
    { id: 'modul_verstopft', verb: 'benutzen', on: 'pruefmodul', item: 'steckmodul', if: { all: [{ is: 'ada' }, '!b_ein'] }, effects: [{ set: 'b_modul' }], lines: ["The plug fits, but it doesn't go in. The three broken pins are still in the socket. I need something long and thin to pull them out."] },
    { id: 'modul_einsetzen_andere', verb: 'benutzen', on: 'pruefmodul', item: 'steckmodul', lines: ["That's where the plug belongs. But I'd better give it to Ada, it's her machine."] },
    { id: 'radio_signal', verb: 'benutzen', on: 'radio', if: '!b_signal', panel: 'signal' },
    { id: 'radio_hoeren', verb: 'ansehen', on: 'radio', if: { all: [{ is: 'ada' }, '!b_signal'] }, lines: ['My receiver. It keeps repeating the message from ten past nine: three groups of pulses. To decode them I need the test module next to it.'] },
    { id: 'radio_danach', verb: 'ansehen', on: 'radio', if: 'b_signal', lines: ["The receiver is silent now. The message has stopped, but we know what it said."] },
    { id: 'radio_andere', verb: 'ansehen', on: 'radio', lines: ['The receiver crackles in a steady rhythm. That must be the message Ada told us about.'] },
    { id: 'radio_aus', verb: 'benutzen', on: 'radio', lines: ['Only static now. The message has stopped.'] },
    {
      id: 'schutz_kleben', verb: 'benutzen', on: 'leerkassette', item: 'streifen',
      effects: [{ set: 'b_schutz' }, { lose: 'streifen' }, { lose: 'leerkassette' }, { gain: 'leerkassette-zu' }],
      lines: [['', 'The wet strip sticks tightly over the gap in the edge of the cassette.'], 'Now the recorder can no longer tell that this tape is protected.'],
    },
    {
      id: 'aufnehmen', verb: 'benutzen', on: 'rekorder', item: 'leerkassette-zu', if: { all: [{ is: 'ada' }, 'b_signal'] },
      effects: [{ set: 'B2' }, { lose: 'leerkassette-zu' }, { gain: 'kassette', who: 'ada' }],
      lines: [
        ['', 'This time the button stays down. The tape is running and records the three groups of pulses and the time of reception.'],
        ['ada', "There. Received on Thursday at 21:10, but dated Friday. So the message was here before the day it comes from."],
        ['ada', "Anybody who doesn't believe us can listen to it. That's proof that the times don't agree."],
      ],
    },
    {
      id: 'aufnehmen_kurz', verb: 'benutzen', on: 'rekorder', item: 'leerkassette', if: { all: [{ is: 'ada' }, 'b_signal', { mode: 'entspannt' }] },
      effects: [{ set: 'B2' }, { lose: 'leerkassette' }, { gain: 'kassette', who: 'ada' }],
      lines: [
        ['', 'The tape is running and records the three groups of pulses and the time of reception.'],
        ['ada', "Received on Thursday at 21:10, but dated Friday. So the message was here before the day it comes from. That's proof that the times don't agree."],
      ],
    },
    { id: 'aufnehmen_schutz', verb: 'benutzen', on: 'rekorder', item: 'leerkassette', if: { all: [{ is: 'ada' }, 'b_signal'] }, lines: [['', 'The record button jumps straight back up.'], ['ada', 'Of course. The little tab on the edge of the cassette has been snapped off, so it is protected. The recorder feels for the gap.'], ['ada', "If something flat were stuck over that gap, it wouldn't notice. I've run out of sticky tape, though."]] },
    { id: 'aufnehmen_frueh', verb: 'benutzen', on: 'rekorder', item: 'leerkassette', if: { is: 'ada' }, lines: ["There's nothing to record yet. First I have to decode the message with the test module."] },
    { id: 'aufnehmen_frueh_zu', verb: 'benutzen', on: 'rekorder', item: 'leerkassette-zu', if: { is: 'ada' }, lines: ["The cassette is ready. But first I have to decode the message with the test module."] },
    { id: 'aufnehmen_andere', verb: 'benutzen', on: 'rekorder', item: 'leerkassette', lines: ["Ada wants to record the message herself. I'll give her the cassette."] },
    { id: 'aufnehmen_andere_zu', verb: 'benutzen', on: 'rekorder', item: 'leerkassette-zu', lines: ["Ada wants to record the message herself. I'll give her the cassette."] },
    { id: 'kiste_oeffnen', verb: 'oeffnen', on: 'kiste_funk', lines: ['Old cables, neatly rolled up. Nothing here that would help with the radio message.'] },
    { id: 'tee_nehmen', verb: 'nehmen', on: 'tee', lines: ["That's Ada's tea. It's cold, but it's hers."] },

    // ---------------------------------------------------------------- C: Nachweis
    {
      id: 'schild_bodo', verb: 'ansehen', on: 'schild', if: { is: 'bodo' }, doc: 'schild',
      effects: [{ set: 'c_schild' }],
      lines: ["Two things are needed to get through this gate. A certificate from the department in charge of navigation aids, and proof that the official times don't agree.", 'The first one we can only get from Miss Tidemann. For the second, Ada has a radio message.'],
    },
    { id: 'schild_andere', verb: 'ansehen', on: 'schild', doc: 'schild', lines: ["The rules for this gate, in very small print. Bodo should read this, he knows what these words mean."] },
    {
      id: 'beleg_abgeben', verb: 'geben', on: 'tidemann', item: 'lieferbeleg', if: { all: ['A2', 'C1', { mode: 'standard' }] },
      effects: [{ set: 'c_beleg' }, { lose: 'lieferbeleg' }],
      lines: [
        ['tidemann', 'Light bulbs, delivered to Old Pier 4 in June, and signed for. So the address does exist.'],
        ['tidemann', "Then I can issue a certificate for it. Mr Klee may fill in the form, he knows the old departments."],
      ],
    },
    { id: 'beleg_frueh', verb: 'geben', on: 'tidemann', item: 'lieferbeleg', lines: [['tidemann', "A receipt for light bulbs. It's in order, but I don't need it at the moment."], "Then I'll keep it. It might still prove something tonight."] },

    // ---------------------------------------------------------------- D: Tor
    {
      id: 'zeit_geben', verb: 'geben', on: 'schenk', item: 'kassette', if: { all: ['C1', '!d_zeit'] }, effects: [{ set: 'd_zeit' }],
      lines: [
        ['', 'Schenk takes the cassette through the window, puts it in his player and listens to the end.'],
        ['schenk', "Received tonight at ten past nine, but dated tomorrow. Those times don't agree. That will do as proof."],
        ['schenk', 'You can have it back. The music at the end was nice, too.'],
      ],
    },
    {
      id: 'nachweis_geben', verb: 'geben', on: 'schenk', item: 'nachweis', if: { all: ['C1', '!d_nachweis'] }, effects: [{ set: 'd_nachweis' }],
      lines: [['schenk', "A maintenance certificate, form 23-b. I haven't seen one of those since the lighthouse was closed."], ['schenk', "Stamped and signed. That's in order."]],
    },
    { id: 'zeit_nochmal', verb: 'geben', on: 'schenk', item: 'kassette', if: 'd_zeit', lines: [['schenk', "I've already heard the tape, and I believe you. What's still missing is the certificate."]] },
    { id: 'nachweis_nochmal', verb: 'geben', on: 'schenk', item: 'nachweis', if: 'd_nachweis', lines: [['schenk', "I've already checked the certificate. What's still missing is proof that the times don't agree."]] },
    { id: 'zeit_frueh', verb: 'geben', on: 'schenk', item: 'kassette', lines: [['schenk', "What am I supposed to do with that? Ask me first what you need for the gate. It's also written on the notice beside it."]] },
    { id: 'nachweis_frueh', verb: 'geben', on: 'schenk', item: 'nachweis', lines: [['schenk', "What am I supposed to do with that? Ask me first what you need for the gate. It's also written on the notice beside it."]] },
    { id: 'glocke_laeuten', verb: 'benutzen', on: 'glocke', lines: [['schenk', "Please don't. If I hear that bell, I have to write a report about fog. And there is no fog."]] },
    { id: 'tor_offen', verb: 'ansehen', on: 'tor', if: 'D', lines: ['The gate is open. The path behind it goes straight up to the lighthouse.'] },
    { id: 'kisten_oeffnen', verb: 'oeffnen', on: 'kisten', lines: ["Empty, but dry at the bottom, in all this rain. So they haven't been standing here for long."] },

    // ---------------------------------------------------------------- E: Leuchtturm
    { id: 'uhren_ansehen', verb: 'ansehen', on: 'uhren', if: '!e_uhren', panel: 'uhren' },
    { id: 'uhren_benutzen', verb: 'benutzen', on: 'uhren', panel: 'uhren' },
    { id: 'uhren_fertig', verb: 'ansehen', on: 'uhren', lines: ['21:10 the radio message, 22:35 the ferry, 23:20 the parcel. All three on Thursday.'] },
    { id: 'rolle_ansehen', verb: 'ansehen', on: 'rolle', if: '!e_rolle', panel: 'rolle' },
    { id: 'rolle_benutzen', verb: 'benutzen', on: 'rolle', panel: 'rolle' },
    { id: 'rolle_fertig', verb: 'ansehen', on: 'rolle', lines: ['The calendar drum shows Thursday, 11 November again. That is the right date, at least for a few more minutes.'] },
    { id: 'buch_ansehen', verb: 'ansehen', on: 'buch', panel: 'buch' },
    { id: 'buch_benutzen', verb: 'benutzen', on: 'buch', panel: 'buch' },
    { id: 'buch_oeffnen', verb: 'oeffnen', on: 'buch', panel: 'buch' },
    { id: 'briefe_nehmen', verb: 'nehmen', on: 'briefe', lines: ["They aren't addressed to us, so we'll leave them where they are."] },
    { id: 'klingel_turm', verb: 'benutzen', on: 'klingel_turm', lines: ["The bell rings through the whole tower. Nobody answers. So we're alone up here."] },
  ],

  triggers: [
    {
      id: 'klingelt', if: { all: ['p_paket', 'p_fahrplan'] }, effects: [{ set: 'p_klingelt' }],
      lines: [['', 'Across the square, the telephone in the box starts ringing.'], ['bodo', "That's impossible. The line was disconnected in April."], ['mara', "Then somebody has gone to a lot of trouble to reach us. Let's answer it."]],
    },
    {
      id: 'prolog_ende', if: 'P', effects: [{ unlock: 'ada' }, { discover: 'funkwerkstatt' }, { discover: 'fundbuero' }],
      lines: [['', 'Behind you, the lock on the door of the Lost Property Office clicks.'], ['tidemann', "You may come in. The door is open. The counter isn't."], ['bodo', "That's Miss Tidemann. She runs the office, and she knows every parcel that has ever come through this town."]],
    },
    // Beim ersten Betreten: Wo sind wir, und was wollen wir hier?
    {
      id: 'erst_fundbuero', if: { all: ['P', '!A2', { in: 'fundbuero' }] },
      lines: [['', 'The Lost Property Office. Everything handed in or delivered in Nebelhafen is written down here, in the register on the counter.'], ['', 'Miss Tidemann looks up from her files. On the wall beside her hangs the old harbour map.']],
    },
    {
      id: 'erst_funk', if: { all: ['P', '!b_ein', { in: 'funkwerkstatt' }] },
      lines: [['', "Ada's workshop. The receiver is still repeating the message from ten past nine. The machine that could decode it stands right beside it, and it's dark."]],
    },
    {
      id: 'erst_tor', if: { all: ['P', '!D', { in: 'hafentor' }] },
      lines: [['', 'The Harbour Gate. Behind the bars, a path leads up to the lighthouse. Beside the gate hangs a notice, and a watchman is sitting at the lit window.']],
    },
    { id: 'c1', if: { all: ['c_schild', 'c_schenk'] }, effects: [{ set: 'C1' }] },
    {
      id: 'd', if: { all: ['d_zeit', 'd_nachweis'] }, effects: [{ set: 'D' }, { discover: 'leuchtturm' }],
      lines: [
        ['schenk', "The certificate is valid, and you've proved that the times don't agree. That's everything the notice asks for."],
        ['', 'He pulls a lever. The gate to the lighthouse swings open.'],
        ['schenk', "Please go up together, all three of you. There was a light on up there earlier, and I'd like to know who it was."],
      ],
    },
    {
      id: 'e_ankunft', if: { all: ['D', { in: 'leuchtturm' }] }, effects: [{ set: 'e_ankunft' }, { goto: 'leuchtturm', who: 'all' }],
      lines: [
        ['mara', "So this is Old Pier 4, the address on the parcel. But there's nobody here who could sign for it."],
        ['bodo', 'Department IV worked here until April. My department. Somebody has used the room since then.'],
        ['ada', 'Look at the clocks: three of them, and each shows a different time. And the calendar beside them says Friday.'],
        ['ada', "We have three pieces of evidence for what really happened tonight. Let's put them in order."],
      ],
    },
  ],

  goals: [
    { id: 'z_paket', text: 'Get the parcel on the bench out of the rain', until: 'p_paket' },
    { id: 'z_plan', text: "Find out what's going on tonight: look at the timetable beside the door", until: 'p_fahrplan' },
    { id: 'z_telefon', text: 'Answer the ringing telephone', if: 'p_klingelt', until: 'P' },
    { id: 'z_a1', text: 'Mara: find out where the parcel was meant to go', if: 'P', until: 'A1' },
    { id: 'z_a2', text: 'Bodo: find out who uses the stamp on the parcel', if: 'A1', until: 'A2' },
    { id: 'z_b1', text: 'Ada: repair the test module, so that the radio message can be decoded', if: 'P', until: 'b_ein' },
    { id: 'z_b2', text: 'Ada: decode the radio message and get it on tape as proof', if: 'b_ein', until: 'B2' },
    { id: 'z_c1', text: 'Bodo: find out at the Harbour Gate how we can get to the lighthouse', if: 'P', until: 'C1' },
    { id: 'z_c2a', text: 'For the watchman: get a maintenance certificate from Miss Tidemann', if: 'C1', until: 'C2' },
    { id: 'z_c2b', text: "For the watchman: get proof that the official times don't agree", if: 'C1', until: 'B2' },
    { id: 'z_d', text: 'Show the watchman the certificate and the tape', if: { all: ['C1', 'B2', 'C2'] }, until: 'D' },
    { id: 'z_turm', text: 'Go up to the lighthouse, all three together', if: 'D', until: 'e_ankunft' },
    { id: 'z_e1', text: 'Put the evidence in the order in which it really happened', if: 'e_ankunft', until: 'e_uhren' },
    { id: 'z_e2', text: 'Set the calendar drum to the right day', if: 'e_uhren', until: 'e_rolle' },
    { id: 'z_e3', text: 'Find the false entry in the Shift Log', if: 'e_rolle', until: 'E' },
  ],

  insights: [
    { id: 'i_plan', flag: 'p_fahrplan', text: 'The ferry Henriette arrived at 22:35, as she always does. Somebody has pasted a strip over it that says 00:35, which would be tomorrow.' },
    { id: 'i_etikett', flag: 'a_etikett', text: 'The parcel was meant for Old Pier 4. Somebody crossed that out and wrote “Tomorrow” underneath. Stamp: oval, double rim, NZ 4.' },
    { id: 'i_a1', flag: 'A1', text: 'Old Pier 4 is the lighthouse. Only the street name has disappeared.' },
    { id: 'i_a2', flag: 'A2', text: 'The register says the parcel arrived on Thursday at 23:20 and was delivered on Friday at 00:15. But Friday hasn’t begun. The stamp NZ 4 belonged to Department IV, Bodo’s old department.' },
    { id: 'i_modul', flag: 'b_modul', text: 'The test module needs a new plug with three pins. The old one snapped off, and its pins were left in the socket.' },
    { id: 'i_blatt', flag: 'b_blatt', text: 'The plug for the test module has a crescent-shaped notch.' },
    { id: 'i_schutz', flag: 'b_schutz', text: 'With the gap in its edge covered, the music cassette can be recorded over.' },
    { id: 'i_signal', flag: 'b_signal', text: 'The radio message came from the Harbour Office tonight at 21:10. It reports a transfer, a handover, and carries Friday’s date.' },
    { id: 'i_c1', flag: 'C1', text: 'The watchman lets us through if we bring a maintenance certificate and proof that the official times don’t agree.' },
    { id: 'i_c2', flag: 'C2', text: 'We have the maintenance certificate. It was issued in the name of Department IV, which was closed in April.' },
    { id: 'i_uhren', flag: 'e_uhren', text: 'First the radio message, then the ferry, then the parcel: it all happened on Thursday.' },
    { id: 'i_rolle', flag: 'e_rolle', text: 'Somebody set the calendar in the lighthouse to Friday by hand.' },
    { id: 'i_e', flag: 'E', text: 'The Shift Log records a delivery that hasn’t happened, with the NZ 4 stamp that should have been destroyed. The paper comes from the Town Hall.' },
  ],

  hints: [
    { id: 'h_p', question: "What's going on tonight?", if: '!P', until: 'P', stages: ['There are two things to look at on Harbour Square: something on the bench, and something beside the door.', 'Take the parcel off the bench and look at the timetable beside the door.', 'As Mara, take the parcel. Then look at the timetable. After that the telephone rings: use it.'] },
    { id: 'h_a1', question: 'Where was the parcel meant to go?', if: 'P', until: 'A1', stages: ['There is a paper sleeve with an address under the string.', 'Mara may open the sleeve. The drawing inside is see-through, so it can be laid on top of a map.', "Open the parcel in Mara's bag. Use the address card on the old harbour map in the Lost Property Office and slide it until pier and lighthouse match."] },
    { id: 'h_a2', question: 'Who uses the stamp on the parcel?', if: 'A1', until: 'A2', stages: ['Everything that arrives is entered in the stamp register at the Lost Property Office, with its stamp.', 'Bodo can read the register. Two stamps look alike, so compare the rim and the number.', 'As Bodo, look at the stamp register and choose the entry with the same stamp as the parcel. It has a red frame now. Then ask Miss Tidemann about NZ 4.'] },
    { id: 'h_b1', question: 'How do we get the test module working?', if: 'P', until: 'b_ein', stages: ['Two things are missing: a new plug, and a socket without broken pins in it.', 'The number of pins is on the module, the notch on the device sheet. For the broken pins, look for a tool that is made for pulling out thin, stuck things. Another trade uses one every day.', 'Take the tweezers from the fish stall on Harbour Square, give them to Ada and use them on the test module. Then take the plug with three pins and a crescent from the parts drawers and use it there too.'] },
    { id: 'h_b2', question: 'What does the radio message say, and how do we keep it?', if: 'b_ein', until: 'B2', stages: ['First decode it with the test module and the Signal Codebook. Then record it.', 'If the record button jumps back up, look at the edge of the cassette. The gap has to be covered with something flat and sticky. Something fresh was pasted up on Harbour Square tonight.', 'Set the test module to Harbour Office, Friday, Transfer. As Bodo, take the strip off the timetable and give it to Ada. Use the strip with the cassette, then the cassette with the recorder.'] },
    { id: 'h_c1', question: 'How do we get to the lighthouse?', if: 'P', until: 'C1', stages: ['The way leads through the Harbour Gate, and somebody guards it.', 'A notice beside the gate says what you need. Bodo understands such notices. The watchman can be asked as well.', 'As Bodo, look at the access notice and talk to the watchman about the gate.'] },
    { id: 'h_c2', question: 'Where do we get the maintenance certificate?', if: 'C1', until: 'C2', stages: ['Miss Tidemann in the Lost Property Office issues certificates.', 'She needs to know which department is responsible, and she wants proof that the address exists. Mara has kept an old receipt.', "First have Bodo ask about the NZ 4 stamp. Then give Miss Tidemann Mara's old delivery receipt. On the form, Bodo chooses Department IV and time discrepancy."] },
    { id: 'h_d', question: 'How do we convince the watchman?', if: { all: ['C1', { any: ['B2', 'C2'] }] }, until: 'D', stages: ['He wants to see two things: a certificate, and proof about the times.', 'Ada has recorded the radio message. Bodo gets the certificate from Miss Tidemann.', "Give Schenk the recorded radio message and the maintenance certificate. The order doesn't matter."] },
    { id: 'h_e1', question: 'What do the three clocks need?', if: 'D', until: 'e_uhren', stages: ['One piece of evidence belongs under each clock: tape, timetable and register entry.', 'What counts is when something really happened. Times that were pasted over or added later don’t count.', "First Ada's tape at 21:10, then the timetable at 22:35, and last the register entry at 23:20."] },
    { id: 'h_e2', question: 'Which day belongs on the calendar drum?', if: 'e_uhren', until: 'e_rolle', stages: ['All three pieces of evidence name the same day.', 'The drum says Friday, but it all happened on Thursday.', 'Set the drum to THU and 11.'] },
    { id: 'h_e3', question: "Which entry in the Shift Log can't be true?", if: 'e_rolle', until: 'E', stages: ['You have evidence for three of the entries.', 'One entry describes something that lies in the future.', 'Choose the entry for Fri 12 Nov, 00:15.'] },
  ],
};
