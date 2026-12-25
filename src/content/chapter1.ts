import type { Content, Rule } from '../core/types';
import { dialogues } from './dialogues';
import { combine, fallbacks, handover, reactions } from './lines';
import { panels } from './panels';
import { rooms } from './rooms';

// Fortschrittsflags: P Prolog · A1 A2 Paket · B1 B2 Signal · C1 C2 Nachweis · D Tor · E Schichtbuch.
// Kleinbuchstaben sind Zwischenschritte, '~' ist reine Kosmetik.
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
    ["", "Nebelhafen. Thursday, 11 November 1993, 23:47. Rain rattles against a parcel on the bench."],
    ["mara", "Nine-ten bus tomorrow. One way. My sister’s made up the spare bed. Last round done."],
    ["bodo", "I'd read the notice before celebrating."],
    ["mara", "'Tomorrow is cancelled.' Very funny."],
    ["bodo", "I was summoned for eight. First time they’ve asked me back since I retired."],
    ["mara", "Is that parcel yours?"],
    ["bodo", "No. I didn't touch it. There's no receipt."],
    ["mara", "Someone’s waiting for it. I'll get it out of the rain."],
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
    { id: 'paket', name: 'Parcel', look: { alle: 'Sealed and tied with string. A dispatch sleeve is tucked under the string.' } },
    { id: 'lieferbeleg', name: 'Old delivery receipt', look: { mara: "From June: light bulbs to Old Pier 4. I keep everything that's been signed.", bodo: 'Date, place, signature. A perfect document.', ada: 'Light bulbs, Old Pier 4, June. Somebody signed for them.' } },
    { id: 'adresskarte', name: 'Address card on tracing paper', look: { mara: 'A triangular pier, a lighthouse, an old road marking. You can see through it. This belongs on a map.', alle: 'Tracing paper with a pier and a lighthouse. Mara knows which street that was.' } },
    { id: 'leerkassette', name: 'Cassette “Washing-Up Hits, Volume 2”', look: { ada: 'Can be recorded over. Should be recorded over.', alle: "Ada says you're allowed to record over it. Encouraged, even." } },
    { id: 'steckmodul', name: 'Test plug', look: { alle: 'Three teeth, crescent-shaped notch. It fits the test module.' } },
    { id: 'kassette', name: 'Recorded radio message', look: { ada: 'Received Thursday, 21:10. Sent for Friday. And very quietly behind it: washing-up music.', alle: 'The radio message. Received tonight at 21:10, dated tomorrow.' } },
    { id: 'nachweis', name: 'Maintenance Certificate 23-b', look: { bodo: 'Stamped, numbered, hole-punched. I could frame it.', alle: "Department IV, time discrepancy. It looks so genuine it's almost suspicious." } },
  ],

  rules: [
    // ---------------------------------------------------------------- Prolog
    { id: 'zettel_lesen', verb: 'ansehen', on: 'zettel', doc: 'zettel', lines: ['“Tomorrow is cancelled. Town Hall.” In ballpoint pen.'] },
    { id: 'zettel_nehmen', verb: 'nehmen', on: 'zettel', lines: ["That stays where it is. Otherwise nobody will know tomorrow that it isn't happening."] },
    {
      id: 'paket_nehmen', verb: 'nehmen', on: 'paket_bank', if: { is: 'mara' },
      effects: [{ set: 'p_paket' }, { gain: 'paket', who: 'mara' }],
      lines: ["Courier's rule number one: get it out of the rain before you worry about the paperwork."],
    },
    { id: 'paket_nehmen_andere', verb: 'nehmen', on: 'paket_bank', lines: ["I'm not touching that without a receipt. Mara is allowed to."] },
    { id: 'paket_bank_oeffnen', verb: 'oeffnen', on: 'paket_bank', lines: ['Not out here in the rain.'] },
    {
      id: 'fahrplan_erst', verb: 'ansehen', on: 'fahrplan', if: '!p_fahrplan', doc: 'fahrplan',
      effects: [{ set: 'p_fahrplan' }],
      lines: [
        ['', 'Ferry “Henriette”, arrival 22:35. A fresh strip of paper is stuck over it: 00:35.'],
        "The Henriette's already here. According to this new slip, she won't arrive until tomorrow.",
      ],
    },
    { id: 'fahrplan_mara', verb: 'ansehen', on: 'fahrplan', if: { is: 'mara' }, doc: 'fahrplan', lines: ["Old time: 22:35. Pasted over: 00:35. The glue's still soft."] },
    { id: 'fahrplan_bodo', verb: 'ansehen', on: 'fahrplan', if: { is: 'bodo' }, doc: 'fahrplan', lines: ["Pasted over without an official initial. That isn't a timetable any more, it's an allegation."] },
    { id: 'fahrplan_ada', verb: 'ansehen', on: 'fahrplan', doc: 'fahrplan', lines: ['Two hours out. Even my alarm clock does better than that.'] },
    {
      id: 'telefon_mara', verb: 'benutzen', on: 'telefon', if: { all: ['p_klingelt', '!P', { is: 'mara' }] }, effects: [{ set: 'P' }],
      lines: [
        ['mara', 'Harbour Square, telephone box.'],
        ['ada', 'Voss, Radio Workshop. Is that the harbour office?'],
        ['mara', "No. They've cancelled tomorrow."],
        ['ada', "Odd. My receiver’s just logged a message dated tomorrow."],
        ['bodo', "The notice, the timetable, the signal. We have three different stories."],
        ['mara', "I was finished for the night."],
        ['ada', "So was I."],
        ['bodo', 'Then this is a rather unfortunate coincidence.'],
        ['mara', "All right. Let's find where this parcel belongs."],
      ],
    },
    {
      id: 'telefon_bodo', verb: 'benutzen', on: 'telefon', if: { all: ['p_klingelt', '!P'] }, effects: [{ set: 'P' }],
      lines: [
        ['bodo', 'Klee. Formerly of Nebelhafen council. Good evening.'],
        ['ada', "Voss, Radio Workshop. Is that the harbour office?"],
        ['bodo', "In the broadest sense. They've cancelled tomorrow."],
        ['ada', "Odd. My receiver’s just logged a message dated tomorrow."],
        ['bodo', "The notice, the timetable, the signal. We have three different stories."],
        ['mara', "I was finished for the night."],
        ['ada', "So was I."],
        ['bodo', 'Then this is a rather unfortunate coincidence.'],
        ['mara', "All right. Let's find where this parcel belongs."],
      ],
    },
    { id: 'telefon_reden', verb: 'reden', on: 'telefon', if: { all: ['p_klingelt', '!P'] }, lines: ["I'd have to pick up first if I wanted to talk."] },
    { id: 'telefon_tot', verb: 'benutzen', on: 'telefon', lines: ['No dialling tone. Just rain, slightly quieter.'] },
    // Die verschlossene Tür sagt immer, was noch fehlt. Mit dem Paket in der Tasche führt sie selbst weiter.
    ...(['benutzen', 'oeffnen'] as const).flatMap((verb): Rule[] => [
      { id: `tuer_ohne_paket_${verb}`, verb, on: 'tuer_fundbuero', if: { all: ['!p_paket', '!P'] }, lines: [['', 'Locked, though the lights are on inside.'], ['mara', "Then they'll open for something that needs handing in. Like that parcel on the bench. I can't leave it in the rain anyway."]] },
      {
        id: `tuer_fahrplan_${verb}`, verb, on: 'tuer_fundbuero', if: { all: ['!p_fahrplan', '!P'] }, doc: 'fahrplan',
        effects: [{ set: 'p_fahrplan' }],
        lines: [
          ['', 'Still locked. The timetable hangs right beside the door. Somebody has pasted a fresh strip of paper over one line.'],
          ['mara', "The Henriette, 22:35. Now it says 00:35, tomorrow. But she's tied up over there. She's been in for an hour."],
          ['bodo', 'So the notice says there is no tomorrow, and the timetable has already moved something into it.'],
        ],
      },
      { id: `tuer_telefon_${verb}`, verb, on: 'tuer_fundbuero', if: '!P', lines: [['mara', "Nobody's coming to the door. But the telephone box is ringing, so somebody is awake."]] },
    ]),
    { id: 'tuer_klingel', verb: 'benutzen', on: 'schalter_aussen', lines: ['It rings. Somebody inside says: “Closed.”'] },

    // ---------------------------------------------------------------- A: Paket
    {
      id: 'paket_tasche', verb: 'oeffnen', on: 'paket', if: { all: [{ is: 'mara' }, '!a_etikett'] }, doc: 'etikett',
      effects: [{ set: 'a_etikett' }, { gain: 'adresskarte', who: 'mara' }],
      lines: [
        "I'm allowed to read the sleeve. The parcel itself stays closed. Courier's rule number two.",
        ['', '“Old Pier 4” has been crossed out. Underneath it just says “Tomorrow”. Tucked into the sleeve is an address card on tracing paper.'],
        'That street disappeared from the new map. Lost Property still has the old one.',
      ],
    },
    { id: 'paket_etikett', verb: 'ansehen', on: 'paket', if: 'a_etikett', doc: 'etikett', lines: ['Old Pier 4, crossed out. New destination: Tomorrow. And that oval stamp next to it.'] },
    { id: 'paket_zu', verb: 'oeffnen', on: 'paket', if: { is: 'mara' }, lines: ['The parcel stays closed. Rule number two still applies the second time.'] },
    { id: 'paket_bodo', verb: 'oeffnen', on: 'paket', lines: ["Privacy of the post. That's for Mara or a judge."] },
    { id: 'paket_an_bodo', verb: 'geben', on: 'bodo', item: 'paket', lines: [['bodo', "Better not. If I carry it, it becomes an official matter, and those wait until tomorrow. There isn't one."], ['mara', "Fine. My round, my parcel. You help me find out where it's going."]] },
    { id: 'paket_an_ada', verb: 'geben', on: 'ada', item: 'paket', lines: [['ada', "I'd have it open in a minute. That's why you should keep it."], ['mara', 'Good point.']] },
    { id: 'karte_auflegen', verb: 'benutzen', on: 'karte', item: 'adresskarte', panel: 'karte' },
    { id: 'register_ansehen', verb: 'ansehen', on: 'register', panel: 'stempel' },
    { id: 'register_benutzen', verb: 'benutzen', on: 'register', panel: 'stempel' },
    { id: 'register_oeffnen', verb: 'oeffnen', on: 'register', panel: 'stempel' },
    { id: 'klingeln', verb: 'benutzen', on: 'klingel', lines: [['tidemann', 'That was once too often.']] },
    {
      id: 'kater_ausschuss', verb: 'ansehen', on: 'kater', if: { all: [{ is: 'bodo' }, { with: 'mara' }] },
      lines: [['bodo', 'He slept through the third committee meeting.'], ['mara', 'The cat?'], ['bodo', 'No, the committee.']],
    },
    { id: 'kater_nehmen', verb: 'nehmen', on: 'kater', lines: ["He makes himself heavy. It's his entire defence, and it works."] },
    { id: 'kater_reden', verb: 'reden', on: 'kater', lines: ["One ear turns. That's all the information there is tonight."] },
    { id: 'archiv_betreten', verb: 'benutzen', on: 'archiv', lines: [['tidemann', 'Files only.']] },
    { id: 'archiv_oeffnen', verb: 'oeffnen', on: 'archiv', lines: [['tidemann', 'Files only.']] },
    { id: 'schrank_oeffnen', verb: 'oeffnen', on: 'schrank', lines: [['tidemann', 'Hands off “Miscellaneous”.']] },
    { id: 'ofen_oeffnen', verb: 'oeffnen', on: 'ofen', lines: ["Ashes. On top, a scrap of paper: “…struck from…” The rest can't be read."] },

    // ---------------------------------------------------------------- B: Signal
    {
      id: 'modul_ansehen', verb: 'ansehen', on: 'pruefmodul', if: { all: [{ is: 'ada' }, '!b_ein'] },
      effects: [{ set: 'b_modul' }],
      lines: [['', 'The display reads “Test circuit open”. Three broken-off teeth are stuck in the socket.'], 'Three teeth, no plug. Somebody went home early.'],
    },
    { id: 'modul_signal', verb: 'ansehen', on: 'pruefmodul', if: { all: [{ is: 'ada' }, 'b_ein', '!b_signal'] }, panel: 'signal' },
    { id: 'modul_signal_benutzen', verb: 'benutzen', on: 'pruefmodul', if: { all: ['b_ein', '!b_signal'] }, panel: 'signal' },
    { id: 'modul_fertig', verb: 'ansehen', on: 'pruefmodul', if: 'b_signal', lines: ['Harbour Office, Friday, Transfer. Received Thursday, 21:10.'] },
    { id: 'modul_andere', verb: 'ansehen', on: 'pruefmodul', lines: ["Buttons, dials, a socket. That's Ada's native language."] },
    { id: 'modul_dunkel', verb: 'benutzen', on: 'pruefmodul', if: '!b_ein', lines: ["Stays dark. The test circuit's open. There's a plug missing."] },
    {
      id: 'blatt_lesen', verb: 'ansehen', on: 'geraeteblatt', if: { is: 'ada' }, doc: 'geraeteblatt',
      effects: [{ set: 'b_blatt' }],
      lines: ["“Only close the test circuit with a crescent-shaped notch.” Somebody's underlined that. Probably me."],
    },
    { id: 'blatt_andere', verb: 'ansehen', on: 'geraeteblatt', lines: ['A circuit diagram. Or a knitting pattern. Ada will know.'] },
    {
      id: 'kalender_lesen', verb: 'ansehen', on: 'kalender', if: { is: 'ada' }, doc: 'kalender',
      effects: [{ set: 'b_kalender' }],
      lines: ['Signal Codebook 1993. Every sender, every day and every message has its own pulse pattern.'],
    },
    { id: 'kalender_andere', verb: 'ansehen', on: 'kalender', doc: 'kalender', lines: ['Dots and dashes, neatly sorted. Ada should take a look at this.'] },
    { id: 'fach_schliessen', verb: 'oeffnen', on: 'schubladen', if: '~fach', effects: [{ clear: '~fach' }], lines: ['Shut. A tidy drawer is half a spare part.'] },
    { id: 'fach_leer', verb: 'oeffnen', on: 'schubladen', if: { all: ['B1', { is: 'ada' }] }, effects: [{ set: '~fach' }], lines: ["Only plugs for machines that don't exist any more."] },
    { id: 'fach_oeffnen', verb: 'oeffnen', on: 'schubladen', panel: 'stecker' },
    { id: 'fach_benutzen', verb: 'benutzen', on: 'schubladen', if: '!B1', panel: 'stecker' },
    { id: 'fach_ansehen', verb: 'ansehen', on: 'schubladen', if: { all: ['!B1', { is: 'ada' }] }, panel: 'stecker' },
    { id: 'fach_ansehen_andere', verb: 'ansehen', on: 'schubladen', lines: ['Five drawers, all labelled “Important”.'] },
    {
      id: 'modul_einsetzen', verb: 'benutzen', on: 'pruefmodul', item: 'steckmodul', if: { all: [{ is: 'ada' }, '!b_ein'] },
      effects: [{ set: 'b_ein' }, { lose: 'steckmodul' }],
      lines: ["Click. That's the sound of somebody being right.", ['', 'The test module lights up. Three lights are flashing: sender, day, message.']],
    },
    { id: 'modul_einsetzen_andere', verb: 'benutzen', on: 'pruefmodul', item: 'steckmodul', lines: ["Ada does that herself. She's said so twice."] },
    { id: 'radio_signal', verb: 'benutzen', on: 'radio', if: '!b_signal', panel: 'signal' },
    { id: 'radio_hoeren', verb: 'ansehen', on: 'radio', if: { all: [{ is: 'ada' }, '!b_signal'] }, lines: ['Three groups of pulses, over and over. I can only read them through the test module.'] },
    { id: 'radio_danach', verb: 'ansehen', on: 'radio', if: 'b_signal', lines: ['Quiet. Whoever that was has said what they wanted to say.'] },
    { id: 'radio_andere', verb: 'ansehen', on: 'radio', lines: ['It crackles in rhythm. Ada calls that a conversation.'] },
    { id: 'radio_aus', verb: 'benutzen', on: 'radio', lines: ['Just static now. And a dance tune, somewhere.'] },
    {
      id: 'aufnehmen', verb: 'benutzen', on: 'rekorder', item: 'leerkassette', if: { all: [{ is: 'ada' }, 'b_signal'] },
      effects: [{ set: 'B2' }, { lose: 'leerkassette' }, { gain: 'kassette', who: 'ada' }],
      lines: [
        ['', 'The tape is running. Three groups of pulses, then the time of reception.'],
        ['ada', 'Logged at 21:10. So the message was here before the day it claims to come from.'],
        ['ada', 'If nobody believes the signal, they can listen to it themselves. Preferably not all of side B.'],
      ],
    },
    { id: 'aufnehmen_frueh', verb: 'benutzen', on: 'rekorder', item: 'leerkassette', if: { is: 'ada' }, lines: ["I could record the static. I've already got an album of that."] },
    { id: 'aufnehmen_andere', verb: 'benutzen', on: 'rekorder', item: 'leerkassette', lines: ['The only person Ada lets near the recorder is Ada.'] },
    {
      id: 'kiste_bodo', verb: 'oeffnen', on: 'kiste_funk', if: { is: 'bodo' },
      lines: ["Oh. It wasn't even locked. I'll have to get used to this."],
    },
    { id: 'kiste_andere', verb: 'oeffnen', on: 'kiste_funk', lines: ['Cables. Under them, cables. Right at the bottom, a very short cable.'] },
    { id: 'tee_nehmen', verb: 'nehmen', on: 'tee', lines: ["That's a listed monument in here."] },

    // ---------------------------------------------------------------- C: Nachweis
    {
      id: 'schild_bodo', verb: 'ansehen', on: 'schild', if: { is: 'bodo' }, doc: 'schild',
      effects: [{ set: 'c_schild' }],
      lines: ['Two conditions, neatly numbered: a certificate from the department responsible for navigation aids, and evidence of a time discrepancy.', 'At last, a notice that knows what it wants.'],
    },
    { id: 'schild_andere', verb: 'ansehen', on: 'schild', doc: 'schild', lines: ['Five little pictures and a great deal of small print. Bodo reads this sort of thing to fall asleep.'] },
    {
      id: 'beleg_abgeben', verb: 'geben', on: 'tidemann', item: 'lieferbeleg', if: { all: ['A2', 'C1', { mode: 'standard' }] },
      effects: [{ set: 'c_beleg' }, { lose: 'lieferbeleg' }],
      lines: [
        ['tidemann', 'Light bulbs, June, Old Pier 4. Signed for.'],
        ['tidemann', "Then the address does exist. I'll restore it as a historical address. Mr Klee can have his form now."],
      ],
    },
    { id: 'beleg_frueh', verb: 'geben', on: 'tidemann', item: 'lieferbeleg', lines: [['tidemann', 'A fine receipt. What is it for?'], "I'd like to know that too. I'll hang on to it."] },

    // ---------------------------------------------------------------- D: Tor
    {
      id: 'zeit_geben', verb: 'geben', on: 'schenk', item: 'kassette', if: { all: ['C1', '!d_zeit'] }, effects: [{ set: 'd_zeit' }],
      lines: [
        ['', 'Schenk opens the window just far enough to borrow the tape, and listens right to the end.'],
        ['schenk', "Received tonight at ten past nine, dated tomorrow. Those times don't agree. That's evidence."],
        ['schenk', "The music isn't."],
      ],
    },
    {
      id: 'nachweis_geben', verb: 'geben', on: 'schenk', item: 'nachweis', if: { all: ['C1', '!d_nachweis'] }, effects: [{ set: 'd_nachweis' }],
      lines: [['schenk', "A genuine 23-b. I haven't seen one since training."], ['schenk', 'Give me a moment.']],
    },
    { id: 'zeit_nochmal', verb: 'geben', on: 'schenk', item: 'kassette', if: 'd_zeit', lines: [['schenk', "I know that tape. I can't get the chorus out of my head."]] },
    { id: 'nachweis_nochmal', verb: 'geben', on: 'schenk', item: 'nachweis', if: 'd_nachweis', lines: [['schenk', "I've seen that. I can't be moved by it twice."]] },
    { id: 'zeit_frueh', verb: 'geben', on: 'schenk', item: 'kassette', lines: [['schenk', 'First the question, then the proof. Ask me about the gate. And one of you should read the notice.']] },
    { id: 'nachweis_frueh', verb: 'geben', on: 'schenk', item: 'nachweis', lines: [['schenk', 'First the question, then the proof. Ask me about the gate. And one of you should read the notice.']] },
    { id: 'glocke_laeuten', verb: 'benutzen', on: 'glocke', lines: [['schenk', "That was one ring. One doesn't mean anything."]] },
    { id: 'kisten_oeffnen', verb: 'oeffnen', on: 'kisten', lines: ["Empty. But the bottom's dry. Something was in here not long ago."] },

    // ---------------------------------------------------------------- E: Leuchtturm
    { id: 'uhren_ansehen', verb: 'ansehen', on: 'uhren', if: '!e_uhren', panel: 'uhren' },
    { id: 'uhren_benutzen', verb: 'benutzen', on: 'uhren', panel: 'uhren' },
    { id: 'uhren_fertig', verb: 'ansehen', on: 'uhren', lines: ['21:10, 22:35, 23:20. Three clocks, one Thursday.'] },
    { id: 'rolle_ansehen', verb: 'ansehen', on: 'rolle', if: '!e_rolle', panel: 'rolle' },
    { id: 'rolle_benutzen', verb: 'benutzen', on: 'rolle', panel: 'rolle' },
    { id: 'rolle_fertig', verb: 'ansehen', on: 'rolle', lines: ['Thursday, 11 November. For as long as it lasts.'] },
    { id: 'buch_ansehen', verb: 'ansehen', on: 'buch', panel: 'buch' },
    { id: 'buch_benutzen', verb: 'benutzen', on: 'buch', panel: 'buch' },
    { id: 'buch_oeffnen', verb: 'oeffnen', on: 'buch', panel: 'buch' },
    { id: 'briefe_nehmen', verb: 'nehmen', on: 'briefe', lines: ['Not addressed to us. Not yet.'] },
    { id: 'klingel_turm', verb: 'benutzen', on: 'klingel_turm', lines: ["The note fades away over the water. Nobody comes. That's reassuring."] },
  ],

  triggers: [
    {
      id: 'klingelt', if: { all: ['p_paket', 'p_fahrplan'] }, effects: [{ set: 'p_klingelt' }],
      lines: [['', 'The telephone in the box is ringing.'], ['bodo', 'That line was disconnected in April.'], ['mara', "Then somebody's gone to some trouble."]],
    },
    {
      id: 'prolog_ende', if: 'P', effects: [{ unlock: 'ada' }, { discover: 'funkwerkstatt' }, { discover: 'fundbuero' }],
      lines: [['', 'The lock on the Lost Property Office clicks.'], ['tidemann', "The door's open. The counter is not."]],
    },
    { id: 'c1', if: { all: ['c_schild', 'c_schenk'] }, effects: [{ set: 'C1' }] },
    {
      id: 'd', if: { all: ['d_zeit', 'd_nachweis'] }, effects: [{ set: 'D' }, { discover: 'leuchtturm' }],
      lines: [
        ['schenk', "The certificate is valid and the discrepancy is documented. I'm afraid I can't detain you any longer."],
        ['', 'The maintenance gate springs open.'],
        ['schenk', "I'd rather all three of you went. One to look, one to listen, one to sign."],
      ],
    },
    {
      id: 'e_ankunft', if: { all: ['D', { in: 'leuchtturm' }] }, effects: [{ set: 'e_ankunft' }, { goto: 'leuchtturm', who: 'all' }],
      lines: [
        ['mara', "Old Pier 4. We've found the address. Now I need somebody to accept the parcel and sign for it."],
        ['bodo', 'Department IV. I put in a request for a chair here in 1971.'],
        ['ada', 'Three clocks, and none of them trusts the others.'],
      ],
    },
  ],

  goals: [
    { id: 'z_paket', text: 'Find out who the parcel on the bench belongs to', until: 'p_paket' },
    { id: 'z_plan', text: 'Check the timetable', until: 'p_fahrplan' },
    { id: 'z_telefon', text: 'Answer the telephone', if: 'p_klingelt', until: 'P' },
    { id: 'z_a1', text: 'Mara: find the crossed-out address', if: 'P', until: 'A1' },
    { id: 'z_a2', text: 'Bodo: identify the stamp on the parcel', if: 'A1', until: 'A2' },
    { id: 'z_b1', text: 'Ada: get the test module working', if: 'P', until: 'b_ein' },
    { id: 'z_b2', text: 'Ada: read the signal and record it', if: 'b_ein', until: 'B2' },
    { id: 'z_c1', text: 'Find out at the Harbour Gate what the watchman requires', if: 'P', until: 'C1' },
    { id: 'z_c2a', text: 'Evidence 1 for Schenk: a maintenance certificate from the department for navigation aids', if: 'C1', until: 'C2' },
    { id: 'z_c2b', text: 'Evidence 2 for Schenk: a documented time discrepancy', if: 'C1', until: 'B2' },
    { id: 'z_d', text: 'Show Schenk both pieces of evidence', if: { all: ['C1', 'B2', 'C2'] }, until: 'D' },
    { id: 'z_turm', text: 'All three of us go to the lighthouse', if: 'D', until: 'e_ankunft' },
    { id: 'z_e1', text: 'Put the three pieces of evidence in the right order', if: 'e_ankunft', until: 'e_uhren' },
    { id: 'z_e2', text: 'Set the calendar drum right', if: 'e_uhren', until: 'e_rolle' },
    { id: 'z_e3', text: 'Find the false entry in the Shift Log', if: 'e_rolle', until: 'E' },
  ],

  insights: [
    { id: 'i_plan', flag: 'p_fahrplan', text: 'The Henriette tied up at 22:35. A fresh strip of paper claims 00:35.' },
    { id: 'i_etikett', flag: 'a_etikett', text: 'The parcel was meant for Old Pier 4. Somebody crossed that out and wrote “Tomorrow” underneath. Stamp: oval, double rim, NZ 4.' },
    { id: 'i_a1', flag: 'A1', text: 'Old Pier 4 is the lighthouse.' },
    { id: 'i_a2', flag: 'A2', text: 'Register: received Thu 11 Nov, 23:20. Delivered Fri 12 Nov, 00:15, which is tomorrow. NZ 4 belonged to Department IV, Navigation Aids.' },
    { id: 'i_modul', flag: 'b_modul', text: 'The test module is missing a plug with three teeth.' },
    { id: 'i_blatt', flag: 'b_blatt', text: 'The test circuit needs a crescent-shaped notch.' },
    { id: 'i_signal', flag: 'b_signal', text: "Tonight at 21:10 the Harbour Office reported a transfer. The message carries Friday's date." },
    { id: 'i_c1', flag: 'C1', text: 'Schenk requires a maintenance certificate and evidence of a time discrepancy, in either order.' },
    { id: 'i_c2', flag: 'C2', text: 'Certificate 23-b is valid. It was authorised by a department that no longer exists.' },
    { id: 'i_uhren', flag: 'e_uhren', text: 'Radio message, ferry, register: it all happened on Thursday.' },
    { id: 'i_rolle', flag: 'e_rolle', text: 'Somebody set the lighthouse to Friday by hand.' },
    { id: 'i_e', flag: 'E', text: "The Shift Log contains an entry for something that hasn't happened yet, with the missing NZ 4 stamp." },
  ],

  hints: [
    { id: 'h_p', question: "What's going on tonight?", if: '!P', until: 'P', stages: ["Two things in the square don't agree with the clock.", 'Take a closer look at the parcel on the bench and at the timetable.', 'Take the parcel with Mara, look at the timetable, then use the ringing telephone.'] },
    { id: 'h_a1', question: 'Where was the parcel meant to go?', if: 'P', until: 'A1', stages: ['The parcel has more than one address.', 'Mara may open the dispatch sleeve. What she finds is see-through.', "Open the parcel in Mara's inventory. Use the address card on the harbour map in the Lost Property Office and slide it over the pier and the lighthouse."] },
    { id: 'h_a2', question: 'What does the stamp mean?', if: 'A1', until: 'A2', stages: ['The two oval stamps look alike.', 'Compare the rim and the final digit.', 'As Bodo, find the register entry that matches the label. It now has a red frame. Then ask Miss Tidemann about NZ 4.'] },
    { id: 'h_b1', question: 'Why does the test module stay dark?', if: 'P', until: 'b_ein', stages: ["The module tells you what it's missing.", 'Count the teeth at the test module and look up the notch on the device sheet.', 'As Ada, take the plug with three teeth and a crescent from the parts drawers and use it with the test module.'] },
    { id: 'h_b2', question: 'What does the signal say?', if: 'b_ein', until: 'B2', stages: ["A signal on its own isn't enough.", 'Check in the Signal Codebook which code belongs to the harbour.', 'Set the test module to Harbour Office, Friday, Transfer. Then use the cassette with the recorder.'] },
    { id: 'h_c1', question: 'How do we get through the gate?', if: 'P', until: 'C1', stages: ['The answer is hanging at the Harbour Gate.', 'Someone who likes notices should read the notice. And somebody should ask the watchman.', 'Look at the access notice with Bodo and ask Schenk about the gate.'] },
    { id: 'h_c2', question: 'Where do we get the maintenance certificate?', if: 'C1', until: 'C2', stages: ['Which certificate does Schenk require?', 'Bodo knows the old name of the department.', "First have Bodo clear up the NZ 4 stamp. Then give Miss Tidemann Mara's old delivery receipt and enter Department IV and time discrepancy on the form."] },
    { id: 'h_d', question: 'How do we convince Schenk?', if: { all: ['C1', { any: ['B2', 'C2'] }] }, until: 'D', stages: ['Schenk only believes what he can check.', 'He wants two things: one from Ada, one from Bodo.', "Give Schenk the cassette with Ada and the maintenance certificate with Bodo. The order doesn't matter."] },
    { id: 'h_e1', question: 'What should the three clocks show?', if: 'D', until: 'e_uhren', stages: ['Every clock is waiting for a piece of evidence.', "What counts is when something happened. A time pasted over it or added later doesn't.", "First Ada's tape at 21:10, then the timetable at 22:35, and last the register at 23:20."] },
    { id: 'h_e2', question: 'What day is it?', if: 'e_uhren', until: 'e_rolle', stages: ['All three pieces of evidence agree.', 'The drum is set to tomorrow. Everything happened today.', 'Set the drum to THU 11.'] },
    { id: 'h_e3', question: "What's wrong in the Shift Log?", if: 'e_rolle', until: 'E', stages: ['You can prove three of the entries.', "One describes something that can't have happened yet.", 'Mark the entry for Fri 12 Nov, 00:15.'] },
  ],
};
