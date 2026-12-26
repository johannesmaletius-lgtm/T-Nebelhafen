import type { Content, Line } from '../../core/types';
import { HOLD, HOLD_EFFECTS, JAM, NOT_YET, QUOTES, QUOTES_EFFECTS, TAPE, dialogues } from './dialogues';
import { combine, fallbacks, handover } from './lines';
import { panels } from './panels';
import { rooms } from './rooms';

// Flags: a_ what can be printed (Ada) · b_ witnesses (Bodo) · c_ closure notice (Mara) · A B C chain done ·
// P press schedule · D proof corrected · s_read inspector has read it · E hearing accepted.
// Object puzzles: pencil winds the tape back (a_jam, a_wound) · carbon paper under the notebook page (b_copy, b_carbon) ·
// blotting paper read in a dark window (c_when, c_blatt, c_mirror).

const ada = { is: 'ada' } as const;
const bodo = { is: 'bodo' } as const;
const mara = { is: 'mara' } as const;
const BLATT = 'k8-loeschblatt';
const KOHLE = 'k8-kohle';
/** The dark window turns the blotting paper the right way round. */
const MIRROR: Line[] = [
  'The room is reflected in the dark glass. So is the sheet, and now the writing runs the right way.',
  '"Parcel, custodian of Department IV. Delivered, Friday 12 November, 00:15."',
  'And in the corner, in Miss Tidemann’s writing: "Changed Thursday, 20:00." So the delivery was written down four hours before it happened.',
];
const WIND: Line[] = ['The pencil fits the little toothed wheel exactly. A few turns, and the loops go back in.'];

export const content: Content = {
  id: 'nebelhafen-k8',
  end: 'E',
  start: {
    room: 'k8-gazette',
    active: 'mara',
    unlocked: ['mara', 'bodo', 'ada'],
    // They know the town by now, and Ruth has given them the café.
    discovered: rooms.map((r) => r.id),
    inventory: { mara: ['paket'], bodo: ['nachweis'], ada: ['kassette'] },
    rooms: { mara: 'k8-gazette', bodo: 'k8-gazette', ada: 'k8-gazette' },
  },
  intro: [
    ["", "Nebelhafen Gazette, 05:35. The official day has not changed."],
    ["", "Ruth Seidel looks up from the ribbon she’s been trying to thread. Ink on both thumbs."],
    ["ruth", "If that’s the ribbon man, you’re an hour late. If not, what have you got for me?"],
    ["mara", "Forty-one people who were forty-one crates. A parcel that’s delivered, except I’ve been carrying it all night."],
    ["ruth", "That’s either a front page or three corrections. The Harbour Office wants its closure notice on page one."],
    ["bodo", "They can’t prove that notice."],
    ["ruth", "Neither can you prove it’s false just by saying so. Show me what we know, who saw it, and why that notice should wait."],
    ["ada", "Fair enough. Then could you tell me what your tape machine is doing under there?"],
  ],
  rooms,
  dialogues,
  panels,
  fallbacks,
  combine,
  handover,

  actors: [
    { id: 'mara', name: 'Mara' },
    { id: 'bodo', name: 'Bodo' },
    { id: 'ada', name: 'Ada' },
    { id: 'ruth', name: 'Ruth Seidel' },
    { id: 'tidemann', name: 'Miss Tidemann' },
    { id: 'schenk', name: 'Schenk' },
    { id: 'boysen', name: 'Boysen' },
    { id: 'matthes', name: 'Matthes' },
    { id: 'quast', name: 'Quast, by telephone' },
    { id: 'sommer', name: 'Ms Sommer' },
  ],

  items: [
    { id: 'paket', name: 'Parcel', look: { mara: "Tied, sealed, unopened, and the label says \"Tomorrow\". It’s for the custodian of Department IV, and that is Bodo, if he is allowed to sign.", bodo: 'Addressed to the custodian of Department IV. That is me, but the Harbour Office says that I resigned.', ada: 'Paper, tightly packed. No radio, unfortunately.' } },
    { id: 'nachweis', name: 'Certificate 23-b', look: { bodo: 'Certificate 23-b, a permit for lighthouse maintenance. It got us through the harbour gate, but it proves nothing to a newspaper.', alle: "Certificate 23-b, Bodo’s permit for lighthouse maintenance. It got us through the harbour gate. It won’t get us on to page one." } },
    { id: 'kassette', name: 'Message on tape', look: 'The message from the Harbour Office, recorded last night. The receiving slip is folded into the case.' },
    { id: 'k8-notes', name: "Ruth’s notebook", look: 'One page each for Schenk, Boysen and Matthes. They have to say it themselves, and sign it.' },
    { id: KOHLE, name: 'Carbon paper', look: 'Carbon paper, used once. Put it between two sheets, and whatever you write on the top one appears on the one below.' },
    { id: 'k8-extract', name: 'Certified extract', look: '"Delivered, Fri 12 Nov, 00:15." Certified as written.' },
    { id: BLATT, name: 'Blotting paper', look: 'Blotting paper from the delivery register.' },
    { id: 'k8-proof', name: 'Corrected proof', look: 'Still damp. Nothing in it that nobody saw.' },
  ],

  rules: [
    // ---------------------------------------------------------------- Gazette Office
    { id: 'board_first', verb: 'ansehen', on: 'board', if: '!a_board', doc: 'board', effects: [{ set: 'a_board' }],
      lines: ['Six claims that people phoned in tonight. Next to each one Ruth has noted who says so.', 'She needs to know which of them she can print. We can sort them for her.'] },
    { id: 'board_stamp', verb: 'ansehen', on: 'board', if: '!A1', panel: 'claims' },
    { id: 'board_done', verb: 'ansehen', on: 'board', doc: 'board', lines: ['Two verified, two assumptions, two rumours. The Danish one has been underlined for its own sake.'] },
    { id: 'board_use', verb: 'benutzen', on: 'board', panel: 'claims' },
    { id: 'tray_read', verb: 'ansehen', on: 'tray', doc: 'tray', lines: ["Our copies from tonight: the ferry’s log, the passenger list, and the page about Bodo’s signature."] },
    { id: 'tray_take', verb: 'nehmen', on: 'tray', lines: ["They stay in the tray. She can’t print what we walk off with."] },
    { id: 'space_read', verb: 'ansehen', on: 'space', doc: 'layout', lines: ["The plan for page one. There’s an empty space at the top right, about the size of our story."] },
    { id: 'press_go', verb: 'ansehen', on: 'press', if: { all: ['A', 'B', 'C', '!P'] }, panel: 'schedule' },
    { id: 'press_use', verb: 'benutzen', on: 'press', if: '!P', panel: 'schedule' },
    { id: 'press_open', verb: 'oeffnen', on: 'press', if: '!P', panel: 'schedule' },
    { id: 'press_early', verb: 'ansehen', on: 'press', if: '!P', lines: ['The press room. On the door hangs a board with two presses and four slots each. Nothing is scheduled yet.'] },
    { id: 'press_done', verb: 'ansehen', on: 'press', lines: ['You can hear both presses through the wood. On the HOLD tray lies one single notice.'] },
    { id: 'press_done_use', verb: 'benutzen', on: 'press', lines: [['ruth', "Not in those shoes. It’s ink all the way to the wall."]] },
    { id: 'lift_proof', verb: 'ansehen', on: 'lift', if: { all: ['P', '!D'] }, panel: 'proof', lines: ['A single sheet lies in the goods lift, still damp.'] },
    { id: 'lift_take', verb: 'nehmen', on: 'lift', if: { all: ['P', '!D'] }, panel: 'proof' },
    { id: 'lift_use', verb: 'benutzen', on: 'lift', if: { all: ['P', '!D'] }, panel: 'proof' },
    { id: 'lift_early', verb: 'ansehen', on: 'lift', if: '!P', lines: ['A goods lift. Paper goes down, proofs come up. At the moment it is thinking.'] },
    { id: 'lift_done', verb: 'ansehen', on: 'lift', lines: ['Empty again. The next one up will be the whole paper.'] },
    { id: 'lift_ride', verb: 'benutzen', on: 'lift', lines: [['ruth', "Paper only. We had a trainee in it once. He’s in advertising now."]] },
    // Tape: the machine eats it, a pencil winds it back.
    { id: 'tape_ada', verb: 'geben', on: 'ruth', item: 'kassette', if: { all: [ada, 'A1', '!a_jam', '!a_tape'] }, effects: [{ set: 'a_jam' }], lines: JAM },
    { id: 'tape_ada_use', verb: 'benutzen', on: 'ruth', item: 'kassette', if: { all: [ada, 'A1', '!a_jam', '!a_tape'] }, effects: [{ set: 'a_jam' }], lines: JAM },
    { id: 'tape_desk', verb: 'benutzen', on: 'desk', item: 'kassette', if: { all: [ada, 'A1', '!a_jam', '!a_tape'] }, effects: [{ set: 'a_jam' }], lines: JAM },
    { id: 'tape_wind_short', verb: 'benutzen', on: 'pencils', item: 'kassette', if: { all: [ada, 'a_jam', '!a_wound', '!a_tape', { mode: 'entspannt' }] }, effects: [{ set: 'a_wound' }, { set: 'a_tape' }], lines: [...WIND, ...TAPE] },
    { id: 'tape_wind', verb: 'benutzen', on: 'pencils', item: 'kassette', if: { all: [ada, 'a_jam', '!a_wound', '!a_tape'] }, effects: [{ set: 'a_wound' }], lines: [...WIND, ['ruth', 'With a pencil? I have written with that for nine years.'], 'It should run now.'] },
    { id: 'tape_play', verb: 'geben', on: 'ruth', item: 'kassette', if: { all: [ada, 'a_wound', '!a_tape'] }, effects: [{ set: 'a_tape' }], lines: TAPE },
    { id: 'tape_play_use', verb: 'benutzen', on: 'ruth', item: 'kassette', if: { all: [ada, 'a_wound', '!a_tape'] }, effects: [{ set: 'a_tape' }], lines: TAPE },
    { id: 'tape_play_desk', verb: 'benutzen', on: 'desk', item: 'kassette', if: { all: [ada, 'a_wound', '!a_tape'] }, effects: [{ set: 'a_tape' }], lines: TAPE },
    { id: 'tape_loops', verb: 'geben', on: 'ruth', item: 'kassette', if: { all: ['a_jam', '!a_tape', '!a_wound'] }, lines: [['ruth', "Not with the tape hanging out, it’ll eat the rest as well. Wind it back first."]] },
    { id: 'tape_loops_desk', verb: 'benutzen', on: 'desk', item: 'kassette', if: { all: ['a_jam', '!a_tape', '!a_wound'] }, lines: ["The loops have to go back in first. The little toothed wheel turns, but my finger is too thick."] },
    { id: 'tape_soon', verb: 'geben', on: 'ruth', item: 'kassette', if: '!A1', lines: [['ruth', "In a minute. First the board. I’ve got six claims up there and I don’t know which ones I can print."]] },
    { id: 'tape_question', verb: 'geben', on: 'ruth', item: 'kassette', if: { all: [ada, 'a_tape', '!A'] }, lines: [['ruth', "I’ve heard it. Now tell me when it reached you."]] },
    { id: 'tape_done', verb: 'geben', on: 'ruth', item: 'kassette', if: 'A', lines: [['ruth', "I’ve got it, thank you. The washing-up song has been in my head ever since."]] },
    { id: 'tape_other', verb: 'geben', on: 'ruth', item: 'kassette', lines: [['ruth', 'From Miss Voss, please. She recorded it, so she can tell me what her machine did.']] },
    { id: 'pencil_take_jam', verb: 'nehmen', on: 'pencils', if: { all: ['a_jam', '!a_wound', '!a_tape'] }, lines: [['ruth', 'Use one if you like, but it stays on the desk.']] },
    { id: 'pencil_take', verb: 'nehmen', on: 'pencils', lines: [['ruth', 'They stay on the desk. I had forty of them in spring.']] },

    // Notebook: Mrs Matthes wants a copy, carbon paper makes one.
    { id: 'basket_short', verb: 'nehmen', on: 'basket', if: { all: [bodo, { has: 'k8-notes' }, '!b_carbon', '!b_kohle', { mode: 'entspannt' }] }, effects: [{ set: 'b_kohle' }, { set: 'b_carbon' }],
      lines: ['Carbon paper, used once. I shall put it in the notebook, under the page for Mrs Matthes.', 'Whatever I write on top will be on the sheet below as well.'] },
    { id: 'basket_take', verb: 'nehmen', on: 'basket', if: { all: [bodo, 'b_notes', '!b_kohle', '!b_carbon'] }, effects: [{ set: 'b_kohle' }, { gain: KOHLE }],
      lines: ['A sheet of carbon paper, used once. That is still good for a copy.', ['ruth', 'Blue side down. The other way round you only write on the wrong page.']] },
    { id: 'basket_bodo', verb: 'nehmen', on: 'basket', if: { all: ['b_notes', '!b_kohle', '!b_carbon'] }, lines: ['The carbon paper is still good. Bodo has the notebook, so he should take it.'] },
    { id: 'basket_early', verb: 'nehmen', on: 'basket', if: { all: ['!b_kohle', '!b_carbon'] }, lines: ["The carbon paper is still good for a copy. But so far there’s nothing to copy."] },
    { id: 'basket_again', verb: 'nehmen', on: 'basket', lines: ['The rest is headlines. They all end with a question mark.'] },
    { id: 'notes_carbon', verb: 'benutzen', on: 'k8-notes', item: KOHLE, if: bodo, effects: [{ set: 'b_carbon' }, { lose: KOHLE }],
      lines: ['Blue side down, under the page for Mrs Matthes. Now everything I write is there twice.'] },
    { id: 'notes_ruth', verb: 'geben', on: 'ruth', item: 'k8-notes', if: { all: [bodo, 'b_schenk', 'b_boysen', 'b_matthes'] }, effects: QUOTES_EFFECTS, lines: [['ruth', 'Read them to me. My hands are full of ribbon.'], ...QUOTES] },
    { id: 'notes_desk', verb: 'benutzen', on: 'desk', item: 'k8-notes', if: { all: [bodo, 'b_schenk', 'b_boysen', 'b_matthes'] }, effects: QUOTES_EFFECTS, lines: [['ruth', 'Read them to me. My hands are full of ribbon.'], ...QUOTES] },
    { id: 'notes_early', verb: 'geben', on: 'ruth', item: 'k8-notes', lines: [['ruth', 'There are still empty pages in it. I need all three: Schenk, Boysen and Matthes.']] },

    // Closure notice: the parcel, the entry, and the sheet that shows when it was written.
    { id: 'blatt_ruth', verb: 'geben', on: 'ruth', item: BLATT, if: { all: [mara, 'c_mirror'] }, effects: HOLD_EFFECTS, lines: HOLD },
    { id: 'blatt_ruth_early', verb: 'geben', on: 'ruth', item: BLATT, if: '!c_mirror', lines: [['ruth', "That’s blotting paper. There’s writing on it, but it’s the wrong way round. I can’t print what I can’t read."]] },
    { id: 'extract_ruth', verb: 'geben', on: 'ruth', item: 'k8-extract', if: { all: [mara, 'c_mirror', { has: BLATT }] }, effects: HOLD_EFFECTS, lines: HOLD },
    { id: 'extract_early', verb: 'geben', on: 'ruth', item: 'k8-extract', if: mara, lines: NOT_YET },
    { id: 'extract_other', verb: 'geben', on: 'ruth', item: 'k8-extract', lines: [['ruth', 'And where is the parcel it talks about? With Miss Fink. Then I need Miss Fink.']] },
    { id: 'parcel_ruth_hold', verb: 'geben', on: 'ruth', item: 'paket', if: { all: ['C1', 'c_mirror', '!C', { has: BLATT }] }, effects: HOLD_EFFECTS, lines: HOLD },
    { id: 'parcel_ruth_c1', verb: 'geben', on: 'ruth', item: 'paket', if: { all: ['C1', '!C'] }, lines: NOT_YET },
    { id: 'parcel_ruth_c', verb: 'geben', on: 'ruth', item: 'paket', if: 'C', lines: [['ruth', "I’ve had it on my desk once. That’s as far as my professional ethics go."]] },
    { id: 'parcel_ruth', verb: 'geben', on: 'ruth', item: 'paket', lines: [['ruth', 'So this parcel has not been delivered. Then ask the Harbour Office why their notice says that it has.']] },
    { id: 'mirror_gazette', verb: 'benutzen', on: 'window', item: BLATT, doc: 'blatt_mirror', effects: [{ set: 'c_mirror' }], lines: MIRROR },
    { id: 'mirror_lost', verb: 'benutzen', on: 'lost_window', item: BLATT, doc: 'blatt_mirror', effects: [{ set: 'c_mirror' }], lines: MIRROR },
    { id: 'blatt_read_done', verb: 'ansehen', on: BLATT, if: 'c_mirror', doc: 'blatt_mirror', lines: ['I know what it says now: the delivery for midnight was written down before eight in the evening.'] },
    { id: 'blatt_read', verb: 'ansehen', on: BLATT, doc: 'blatt', lines: ['Every line from the register has left its ink on it, back to front. I can make out a number, and not much else.'] },
    { id: 'cert_ruth', verb: 'geben', on: 'ruth', item: 'nachweis', lines: [['ruth', 'Lighthouse maintenance, approved. Lovely. Page six, if anything falls out.']] },
    { id: 'proof_ruth', verb: 'geben', on: 'ruth', item: 'k8-proof', lines: [['ruth', "I’ve read it. She hasn’t. The bench, downstairs."]] },
    { id: 'cup_take', verb: 'nehmen', on: 'cup', lines: [['ruth', "Hands off the tea. I can hear porcelain from here."]] },
    { id: 'safe_open', verb: 'oeffnen', on: 'safe', lines: [['ruth', "Don’t. The last one who opened it is still sorting."]] },

    // ---------------------------------------------------------------- What they carry
    { id: 'slip_read', verb: 'ansehen', on: 'kassette', doc: 'slip',
      lines: ['The receiving slip in the case. The first line comes from the receiver, the rest from the sender.'] },
    { id: 'notes_read', verb: 'ansehen', on: 'k8-notes', if: { all: ['b_schenk', 'b_boysen', 'b_matthes'] }, doc: 'notes', lines: ['Three pages, three signatures. Ruth can have it back now.'] },
    { id: 'extract_read', verb: 'ansehen', on: 'k8-extract', doc: 'extract', lines: ['It says "delivered". The signature line is empty.'] },
    { id: 'proof_read', verb: 'ansehen', on: 'k8-proof', doc: 'proof', lines: ['Every line has somebody behind it who was there.'] },
    { id: 'parcel_open', verb: 'oeffnen', on: 'paket', if: { is: 'mara' }, lines: ["It isn’t addressed to me. I’ve carried it all night without opening it, and I won’t start now."] },
    { id: 'parcel_bodo', verb: 'geben', on: 'bodo', item: 'paket', lines: [['bodo', 'Not yet. The Harbour Office says that I resigned, so my signature would count for nothing.'], ['mara', "Then I’ll hang on to it."]] },
    { id: 'parcel_ada', verb: 'geben', on: 'ada', item: 'paket', lines: [['ada', "My name isn’t on it."], ['mara', 'Just checking.']] },
    { id: 'notes_mara', verb: 'geben', on: 'mara', item: 'k8-notes', lines: [['bodo', 'She asked me to hold on to it. I take that sort of thing literally.']] },
    { id: 'notes_ada', verb: 'geben', on: 'ada', item: 'k8-notes', lines: [['bodo', 'She asked me to hold on to it. I take that sort of thing literally.']] },

    // ---------------------------------------------------------------- Harbour Square
    { id: 'timetable_read', verb: 'ansehen', on: 'timetable', doc: 'timetable', lines: ['Somebody has stuck 00:35 over the arrival. The strip is coming off.'] },
    { id: 'invoice_read', verb: 'ansehen', on: 'invoice', doc: 'invoice', lines: ["A paid invoice, clipped to the slate. Mrs Matthes likes people to see that she has been paid."] },
    { id: 'phone_use', verb: 'benutzen', on: 'quast', lines: ['Number four, Harbour Office. I only have to talk to it.'] },
    { id: 'folder_read', verb: 'ansehen', on: 'folder', doc: 'appointment', lines: [['sommer', 'Do read it. It is only secret if nobody asks.']] },
    { id: 'folder_take', verb: 'nehmen', on: 'folder', lines: [['sommer', "Reading, yes. Removing, no."]] },
    { id: 'proof_sommer', verb: 'geben', on: 'sommer', item: 'k8-proof', if: '!s_read', effects: [{ set: 's_read' }, { goto: 'k5-hafenplatz', who: 'all' }],
      lines: dialogues.find((d) => d.npc === 'sommer')!.topics.find((t) => t.id === 'so_proof')!.lines },
    { id: 'proof_again', verb: 'geben', on: 'sommer', item: 'k8-proof', lines: [['sommer', 'I have read it. Keep it, I may want to be reminded.']] },
    { id: 'parcel_sommer', verb: 'geben', on: 'sommer', item: 'paket', lines: [['sommer', "I accept nothing that is addressed to somebody else. You’d be surprised how often I have to say it."]] },
    { id: 'gull_take', verb: 'nehmen', on: 'gull', lines: ['She moves up one post. End of interview.'] },
    { id: 'stall_take', verb: 'nehmen', on: 'stall', lines: [['matthes', 'Pay first, then touch.']] },
    { id: 'shutter_use', verb: 'benutzen', on: 'shutter', lines: ['It rings. Inside, somebody says: "Not yet."'] },

    // ---------------------------------------------------------------- Lost Property Office
    { id: 'register_early', verb: 'ansehen', on: 'register', if: '!C1', lines: ['The delivery register. Every parcel in town is written down in it, with a time and a signature.', [ 'tidemann', 'It is my book. You may ask me about it.']] },
    { id: 'register_done', verb: 'ansehen', on: 'register', lines: ['"Delivered, Fri 12 Nov, 00:15." There is fresh blotting paper next to it, without a single line on it.'] },
    { id: 'register_use', verb: 'benutzen', on: 'register', lines: [['tidemann', 'Only I write in this book. At least that is how it was until yesterday.']] },
    { id: 'register_take', verb: 'nehmen', on: 'register', lines: [['tidemann', 'The register does not leave the counter. I sometimes do. It never has.']] },
    { id: 'parcel_tidemann', verb: 'geben', on: 'tidemann', item: 'paket', if: { all: ['c_call', '!C1'] }, effects: [{ set: 'C1' }, { gain: 'k8-extract', who: 'mara' }],
      lines: dialogues.find((d) => d.npc === 'tidemann')!.topics.find((t) => t.id === 'tm_entry')!.lines },
    { id: 'stove_take', verb: 'nehmen', on: 'stove', if: { all: [mara, 'c_when', '!c_blatt'] }, effects: [{ set: 'c_blatt' }, { gain: BLATT }],
      lines: ['The old blotting paper from the register. It is full of ink, line on top of line.', ['tidemann', 'Mind your coat. The ink still rubs off.']] },
    { id: 'stove_mara', verb: 'nehmen', on: 'stove', if: { all: ['c_when', '!c_blatt'] }, lines: ['The old blotting paper. It is about the parcel, so Mara should take it.'] },
    { id: 'stove_early', verb: 'nehmen', on: 'stove', if: '!c_blatt', lines: ['Old blotting paper, for lighting the fire. As far as I know, I have no use for it.'] },
    { id: 'stove_done', verb: 'nehmen', on: 'stove', lines: ['Only the stove is left. It stays.'] },
    { id: 'bell_use', verb: 'benutzen', on: 'bell', lines: [['tidemann', 'I am sitting right here.'], 'I know.', ['tidemann', 'Then it works.']] },
    { id: 'cat_take', verb: 'nehmen', on: 'cat', lines: [['tidemann', 'Do you have proof of ownership?'], ['', 'The cat opens one eye. It has none either.']] },

    // ---------------------------------------------------------------- Dock Café
    { id: 'punch_use', verb: 'benutzen', on: 'punch', lines: ["Click. One coffee closer to a sea crossing."] },
    { id: 'counter_use', verb: 'benutzen', on: 'counter', lines: ['"Ten minutes!" calls the kitchen, before anybody has ordered.'] },
    { id: 'panes_blatt', verb: 'benutzen', on: 'panes', item: BLATT, lines: ["The glass is fogged up, so there’s nothing to see in it. A dark window that’s clear would do."] },
    // Schenk carries spare hexagonal pencils: a second, equally credible route through the tape puzzle.
    ...(['geben', 'benutzen'] as const).map((verb) => ({
      id: 'schenk_wind_' + verb, verb, on: 'schenk', item: 'kassette',
      if: { all: [ada, 'a_jam', '!a_wound', '!a_tape'] }, effects: [{ set: 'a_wound' }],
      lines: [['schenk', 'Ah. Happens every Thursday. Hold the tape steady.'], ['', 'He takes a hexagonal pencil from his pocket and passes it to Ada.'],
        ...WIND, ['ada', 'Good as new. Nearly. Thanks.'], ['schenk', 'Take it back to Ruth. And tell her I want my pencil back next week.']] as Line[],
    })),
    { id: 'schenk_tape', verb: 'geben', on: 'schenk', item: 'kassette', if: { all: ['a_jam', '!a_wound', '!a_tape'] }, lines: [['schenk', 'Oh dear. That wants a pencil. Through the little wheel, and then turn. Ask Ada, I’ll lend her mine.']] },
    { id: 'coats_take', verb: 'nehmen', on: 'coats', lines: ["They belong to somebody. In three days they’ll belong to Miss Tidemann."] },
    { id: 'gangway_use', verb: 'benutzen', on: 'gangway', lines: ['It only leads to the terrace. Four wet tables and a very good view of everything that has already happened.'] },
  ],

  triggers: [
    { id: 'in_square', if: { in: 'k5-hafenplatz' },
      lines: [['', "Harbour Square, just before dawn. The ferry Henriette lies at the quay, and the first stall is already open."], "Captain Boysen and Mrs Matthes from the fish hall are both here. They were there when the ferry came in.", 'And the old telephone box still reaches the Harbour Office.'] },
    { id: 'in_lost', if: { in: 'k5-fundbuero' },
      lines: [['', 'The Lost Property Office. Miss Tidemann sits behind the counter, although she is officially closed.'], 'She keeps the delivery register. If a parcel was delivered in this town, it says so in there.'] },
    { id: 'in_cafe', if: { in: 'k8-cafe' },
      lines: [['', 'The Dock Café used to be the waiting room for the ferry. At this hour there is one guest.'], 'Schenk, the night watchman. He was at the quay when the ferry came in.'] },
    { id: 'three', if: { all: ['A', 'B', 'C', { in: 'k8-gazette' }] },
      lines: [['ruth', "What is true, who saw it, and why the notice has to wait. That’s all three."], ['ruth', "Now it has to fit on the machines. The schedule is on the press room door."]] },
  ],

  goals: [
    { id: 'g_a', text: 'What is true: sort the claims on the board, then play Ruth the message on tape.', until: 'A' },
    { id: 'g_b', text: 'Who saw it: get signed statements from Schenk, Boysen and Matthes.', until: 'B' },
    { id: 'g_c', text: 'Why it should wait: find out whether the closure notice can be true.', until: 'C' },
    { id: 'g_p', text: 'Set the press schedule on the press room door.', if: { all: ['A', 'B', 'C'] }, until: 'P' },
    { id: 'g_d', text: 'Correct the first proof. It is in the goods lift.', if: 'P', until: 'D' },
    { id: 'g_s', text: 'Show the proof to the state inspector on Harbour Square and ask for a hearing.', if: 'D', until: 'E' },
  ],

  insights: [
    { id: 'i_a1', flag: 'A1', text: 'On paper: 41 crates on the passenger list, arrival at 22:35. Only assumed: who copied the signature, and why.' },
    { id: 'i_a', flag: 'A', text: 'The message arrived on Thursday at 21:10 and called itself Friday. It was written ahead of time.' },
    { id: 'i_schenk', flag: 'b_schenk', text: 'Schenk saw the Henriette tie up at 22:35. Nobody came off the passenger gangway.' },
    { id: 'i_boysen', flag: 'b_boysen', text: 'Boysen made a freight trip: 41 crates, no passengers.' },
    { id: 'i_matthes', flag: 'b_matthes', text: 'Matthes received 41 sealed crates. She saw one opened, and it held ice.' },
    { id: 'i_call', flag: 'c_call', text: 'The Harbour Office says all deliveries are complete and points to the register of the Lost Property Office.' },
    { id: 'i_c1', flag: 'C1', text: 'The register has the parcel as "delivered, Fri 12 Nov, 00:15". Mara is still holding it, and nobody has signed.' },
    { id: 'i_when', flag: 'c_when', text: 'Miss Tidemann did not write the entry. It was in the book before eight, and the old blotting paper would show it.' },
    { id: 'i_mirror', flag: 'c_mirror', text: 'The delivery "Friday, 00:15" was already in the register on Thursday before 20:00.' },
    { id: 'i_c', flag: 'C', text: 'Ruth is holding the closure notice until someone can check the original.' },
    { id: 'i_d', flag: 'D', text: "The Gazette calls Bodo’s resignation contested. That is what the record shows, and no more." },
    { id: 'i_s', flag: 's_read', text: 'Ms Sommer decides nothing in advance. She wants original records and verified authority.' },
    { id: 'i_e', flag: 'E', text: "Hearing on Fri 12 Nov at 08:00. First Bodo’s authority, then his signature, then the parcel, and the notice last. He still has to lodge his objection." },
  ],

  hints: [
    { id: 'h_a1', question: 'What can the Gazette print?', if: '!A1', until: 'A1', stages: [
      'Ruth pins up everything that people phone in during the night. The board hangs above her desk.',
      'The board says where each claim comes from. A sheet of paper is one thing, a caller another, and a good guess is a third.',
      'Look at the night desk board twice. Verified: crates on the list, arrival at 22:35. Assumption: cover-up, copied signature. Rumour: missing people, Denmark.'] },
    { id: 'h_a2', question: 'How do we play Ruth the tape?', if: { all: ['A1', '!a_tape'] }, until: 'a_tape', stages: [
      'Ada recorded the message, so she should give Ruth the tape. The machine on the desk is not gentle with tapes.',
      'The tape has to be wound back by hand. Ruth’s desk or Schenk’s pocket might supply something six-sided.',
      'As Ada, give Ruth the tape. When it jams, use the tape on the cup of pencils on the desk, then give it to Ruth again.'] },
    { id: 'h_a3', question: 'When was the message sent?', if: 'a_tape', until: 'A', stages: [
      'Ruth wants to know when Ada recorded it. The voice on the tape is no help with that.',
      "The slip in the cassette case has two dates. One was printed by Ada’s receiver, the other was typed by the sender.",
      'As Ada, talk to Ruth: "It arrived on Thursday, at 21:10."'] },
    { id: 'h_b1', question: 'Who can confirm the story?', if: '!b_notes', until: 'b_notes', stages: [
      'Ruth knows three people who were there when the ferry came in.',
      'She has nothing in writing from them. Ask her about it.',
      'Talk to Ruth in the Gazette Office and ask "Who saw the ferry come in?" Bodo gets her notebook.'] },
    { id: 'h_b2', question: 'What did the witnesses see?', if: 'b_notes', until: 'B', stages: [
      'Bodo has the notebook, so Bodo asks. Schenk is in the Dock Café, Boysen and Matthes are on Harbour Square.',
      'Ask what they saw themselves. A question that already contains the answer gets you nowhere with Schenk.',
      'As Bodo, talk to Schenk, Boysen and Matthes. When all three have signed, give Ruth the notebook.'] },
    { id: 'h_b3', question: 'How does Mrs Matthes get her copy?', if: 'b_copy', until: 'b_carbon', stages: [
      'She wants the same page, written with the same pen, in one go. A newspaper office does that every day.',
      'There is carbon paper in the waste-paper basket in the Gazette Office. It belongs under the page.',
      "Take the carbon paper from the basket. As Bodo, use it on Ruth’s notebook, then talk to Mrs Matthes again."] },
    { id: 'h_c1', question: 'Is the closure notice true?', if: '!C1', until: 'C1', stages: [
      'Ruth asks people before she writes about them. You can reach the Harbour Office from the telephone box on Harbour Square.',
      'The Harbour Office says that the delivery is in a register. Miss Tidemann keeps it, and Mara has the parcel.',
      'Ring from the telephone box and ask about the notice. Then, as Mara, ask Miss Tidemann about the parcel.'] },
    { id: 'h_c2', question: 'When was the entry written?', if: 'C1', until: 'c_mirror', stages: [
      'Miss Tidemann knows more about that entry than what it says. Ask her.',
      'The ink is on the old blotting paper, but back to front. Something in a room with a lamp shows things the other way round.',
      'Take the blotting paper from the stove. Use it on the dark window, here or in the Gazette Office.'] },
    { id: 'h_c3', question: 'How do we get Ruth to hold the notice?', if: 'c_mirror', until: 'C', stages: [
      'Ruth needs to see what speaks against the notice. Mara has the parcel.',
      'She also needs the blotting paper. It shows that the entry was written too early.',
      'As Mara, give Ruth the blotting paper in the Gazette Office.'] },
    { id: 'h_p', question: 'How does it all fit on the presses?', if: { all: ['A', 'B', 'C'] }, until: 'P', stages: [
      'The schedule hangs on the press room door. Four jobs are too many for eight slots.',
      'Ruth has put one of the jobs on hold. And the audit copy can only run after the story it contains.',
      'Notice into the HOLD tray. News on press A from slot 1. On press B the corrected story from slot 1, the audit copy from slot 3.'] },
    { id: 'h_d', question: 'What is wrong with the proof?', if: 'P', until: 'D', stages: [
      'The proof is in the goods lift. Bodo should read it, because it mentions him.',
      "Three lines come from the Harbour Office bulletin, two from Ruth’s own diary. The copies in the tray help.",
      'As Bodo: tied up at 22:35, forty-one crates recorded as passengers, resignation contested. Leave the diary and the page date alone.'] },
    { id: 'h_s', question: 'How do we get a hearing?', if: 'D', until: 'E', stages: [
      'Ms Sommer, the state inspector, is sitting on the bench on Harbour Square.',
      'Bodo has the proof. Then she wants to know what has to be settled first, and her rules lie next to her on the bench.',
      'As Bodo, give Ms Sommer the proof. Then say: "First: who is the custodian?"'] },
  ],

  reactions: [
    { item: 'paket', on: 'schenk', line: '"I don’t accept parcels," says Schenk. "Not even on my break."' },
    { item: 'paket', on: 'boysen', line: '"Not back to me!" she shouts. "I’ve only just got rid of it!"' },
    { item: 'paket', on: 'matthes', line: '"No fish in there," she says. "After thirty hours I’d know."' },
    { item: 'paket', on: 'tidemann', line: '"It is not lost," says Miss Tidemann. "You are holding on to it quite firmly."' },
    { item: 'paket', on: 'quast', line: "It doesn’t go through the telephone. That would be convenient for everybody." },
    { item: 'paket', on: 'register', line: "According to the register, this isn’t here. It’s getting heavy for something that isn’t here." },
    { item: 'paket', on: 'gull', line: 'No delivery to third parties. Least of all gulls.' },
    { item: 'paket', on: 'lift', line: "Paper only, says the sign. I’m not going to tell them what I think is in it." },
    { item: 'kassette', on: 'schenk', line: 'Schenk is humming the chorus before the tape has even left the case.' },
    { item: 'kassette', on: 'quast', line: "I’m not going to play the Harbour Office to the Harbour Office." },
    { item: 'kassette', on: 'sommer', line: '"Keep it for the hearing," says Ms Sommer. "I dislike music out of doors."' },
    { item: 'kassette', on: 'punch', line: 'That would let the light in. It needs winding, not holes.' },
    { item: 'kassette', on: 'cup', line: "Tea doesn’t help tape. I know that from experience, and so does the experience." },
    { item: 'kassette', on: 'k8-notes', line: 'A notebook has pages. The little wheel needs something with edges.' },
    { item: BLATT, on: 'stove', line: "It would burn very well. That’s exactly why it shouldn’t go back there." },
    { item: BLATT, on: 'desk', line: 'I hold it under the lamp. The paper is too thick, the light only shows me more ink the wrong way round.' },
    { item: BLATT, on: 'cup', line: 'Wet, it would only turn into a blue puddle.' },
    { item: BLATT, on: 'k8-extract', line: "It could be the same line. One runs from left to right and the other doesn’t." },
    { item: BLATT, on: 'register', line: 'The two fit on top of each other. But I still have to read it backwards.' },
    { item: BLATT, on: 'tidemann', line: '"I took it out at eight," she says. "I have never learned to read it from this side."' },
    { item: BLATT, on: 'drain', line: 'There is a reflection in the wet stones, but it moves too much to read.' },
    { item: KOHLE, on: 'matthes', line: '"I don’t want the carbon paper," says Mrs Matthes. "I want a copy of what I sign."' },
    { item: KOHLE, on: 'k8-extract', line: 'A copy of a certified copy. Miss Tidemann would notice, and I should have to explain it.' },
    { item: KOHLE, on: 'paket', line: "It leaves blue fingerprints. This parcel has no marks on it, and it’s staying that way." },
    { item: KOHLE, on: 'ruth', line: '"Under the page, blue side down," says Ruth. "That’s all there is to it."' },
    { item: KOHLE, on: 'window', line: 'Blue paper against a black window. Nothing to see.' },
    { item: 'nachweis', on: 'schenk', line: '"The 23-b," says Schenk. "Nice to see it again."' },
    { item: 'nachweis', on: 'sommer', line: '"Interesting," says Ms Sommer. "Keep that until somebody asks for it."' },
    { item: 'nachweis', on: 'tidemann', line: '"I issued that," she says. "I should not wish to see it folded."' },
    { item: 'k8-notes', on: 'tidemann', line: '"I do not give statements," she says. "I give information, during opening hours."' },
    { item: 'k8-notes', on: 'quast', line: "He’s been asked. He’d only say that it has been noted." },
    { item: 'k8-extract', on: 'tidemann', line: '"One copy is certified," she says. "Two would be a series."' },
    { item: 'k8-extract', on: 'quast', line: 'He knows what it says. That seems to be the difficulty.' },
    { item: 'k8-extract', on: 'register', line: 'Word for word the same. Neither of them is true, but they are very consistent.' },
    { item: 'k8-proof', on: 'boysen', line: '"FREIGHT!" she reads aloud. The whole square is now informed.' },
    { item: 'k8-proof', on: 'matthes', line: '"One crate opened," she reads. "Correct. You can sell me that tomorrow. Today."' },
    { item: 'k8-proof', on: 'schenk', line: 'He reads his sentence and nods. "That’s all I saw," he says, quite proudly.' },
  ],
};
