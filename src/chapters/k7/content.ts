import type { Content, Line, Rule, VerbId } from '../../core/types';
import { BEWEIS, INITIALEN, dialogues } from './dialogues';
import { combine, fallbacks, handover } from './lines';
import { panels } from './panels';
import { rooms } from './rooms';

// Flags: a_ Matthes (a_salz salt taken, a_frei tag out of the ice, a_marke tag readable) · b_ Nissen ·
// c_ Tidemann and Boysen (capital letter = chain finished) ·
// S everything found · s_da all three at the counter · d_finding written · E end. '~' is cosmetic.

/** The same panel by looking at, using or opening the object. */
const opens = (on: string, panel: string, extra: Partial<Rule> = {}, verbs: VerbId[] = ['ansehen', 'benutzen', 'oeffnen']): Rule[] =>
  verbs.map((verb) => ({ id: `${on}_${panel}_${verb}`, verb, on, panel, ...extra }));

const SALZ: Line[] = [
  'Could I have some of the coarse salt?',
  ['matthes', 'Help yourself. It’s the only thing on this counter that’s free.'],
];
const NIMM_SALZ = { effects: [{ set: 'a_salz' }, { gain: 'k7-salz', who: 'ada' }], lines: SALZ } satisfies Partial<Rule>;
const EIS: Line[] = [
  'Clear block ice, made from tap water, with a sawn edge. That’s the ice Mrs Matthes sells.',
  'But the bottom is cloudy, that’s meltwater that froze again. There’s something in it, dark, flat and round.',
  'If we wait, it’ll come out at about noon. I need something that gets rid of the ice faster.',
];

/** Tapping an item and then a person means “use”. For a person that is the same as giving. */
const handOver = (people: string[], rules: Rule[]): Rule[] =>
  rules.flatMap((r) => (r.verb === 'geben' && people.includes(r.on) ? [r, { ...r, id: `${r.id}_use`, verb: 'benutzen' as const }] : [r]));

export const content: Content = {
  id: 'nebelhafen-k7',
  end: 'E',
  start: {
    room: 'k4-fischhalle',
    active: 'mara',
    unlocked: ['mara', 'bodo', 'ada'],
    // The Dispatch Office opens only to someone who knocks with the case number.
    discovered: ['k4-fischhalle', 'k5-fundbuero', 'k3-anleger'],
    inventory: { mara: ['paket'], bodo: ['nachweis'], ada: ['kassette'] },
    rooms: { mara: 'k4-fischhalle', bodo: 'k4-fischhalle', ada: 'k4-fischhalle' },
  },
  intro: [
    ["", "Fish Hall. Five past five by a normal watch. The official clock reads 29:05."],
    ["matthes", "If you’re staying, don’t lean on the haddock."],
    ["mara", "We’re back for the old deliveries. One crate of ice and a batch of paperwork isn’t the whole story."],
    ["bodo", "At eight the auditor will ask what happened to the lamps. I’ve been responsible for that case without ever seeing them."],
    ["ada", "We need someone who was there in 1978, not someone who read about it afterwards."],
    ["matthes", "I kept the storage bills. Old Nissen kept the quay records. Try him, if you can get him to open the door."],
    ["bodo", "And Miss Tidemann keeps the copies. All right."],
    ["mara", "You’ve started saying “all right” again, Bodo. That’s better."],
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
    { id: 'matthes', name: 'Matthes' },
    { id: 'nissen', name: 'Nissen' },
    { id: 'tidemann', name: 'Miss Tidemann' },
    { id: 'boysen', name: 'Captain Boysen' },
  ],

  items: [
    { id: 'paket', name: 'Sealed parcel', look: { mara: 'My parcel, for the custodian of Department IV, so for whoever is in charge of its old case. It stays shut until he has signed for it.', bodo: 'Mara’s parcel, addressed to the custodian of my old department. Until the file agrees that I am he, I shall admire the string.', ada: 'Mara’s parcel, sealed. I could guess what’s in it, but a guess isn’t a delivery.' } },
    { id: 'nachweis', name: 'Maintenance Certificate 23-b', look: 'Bodo’s maintenance certificate from Department IV.' },
    { id: 'kassette', name: 'Recorded message', look: { ada: 'My tape. On Thursday at 21:10 the Harbour Office sent a message about a transfer on Friday, and then it cancelled Friday.', alle: 'Ada’s tape. On Thursday at 21:10 the Harbour Office sent a message about Friday, and then it cancelled Friday.' } },
    { id: 'k7-yellow', name: 'Yellow store copy 1993', look: { mara: 'The Fish Hall’s copy of the delivery form: case 41/78, 41 crates, “Delivery: pending”. I signed for it.', bodo: 'The store’s copy of the form. In the corner there is a third of a printed ring.', ada: 'The store’s copy. There’s a third of a ring printed in the corner, so it must line up with something.' } },
    { id: 'k7-salz', name: 'Bowl of coarse salt', look: 'A bowl of coarse salt from the fish counter.' },
    { id: 'k7-marke', name: 'Brass tag', look: 'A brass tag from the ice in crate 17.' },
  ],

  rules: handOver(['matthes', 'nissen', 'tidemann', 'boysen'], [
    // ---------------------------------------------------------------- Fish Hall
    ...opens('dockets', 'crates', { if: '!a_crate' }, ['ansehen', 'benutzen']),
    { id: 'dockets_asked', verb: 'oeffnen', on: 'dockets', if: '!a_dockets', lines: ['Those are Mrs Matthes’ books. I’ll ask her before I read them.'] },
    { id: 'dockets_invoice', verb: 'ansehen', on: 'dockets', if: 'a_invoice', doc: 'invoice', lines: ['This year’s ice invoice: forty-one blocks for the Harbour Office, paid. The line for the purpose is blank.'] },
    { id: 'dockets_ice', verb: 'ansehen', on: 'dockets', doc: 'dockets', lines: ['The storage bills: same case, same forty-one crates, same “pending”.', 'Now I’d like to know who bought the ice that’s in those crates. Mrs Matthes will know that.'] },
    { id: 'dockets_use', verb: 'benutzen', on: 'dockets', lines: ['The bills are sorted out, and Mrs Matthes would like her desk back.'] },
    { id: 'dockets_open', verb: 'oeffnen', on: 'dockets', doc: 'dockets', lines: ['Three storage bills, from 1979, 1987 and 1993. All three say the delivery is “pending”, not finished.'] },

    // The brass tag, part 1: something is frozen into the sample, and salt is quicker than waiting.
    ...(['ansehen', 'benutzen', 'oeffnen'] as const).map((verb): Rule => ({ id: `tub_ada_${verb}`, verb, on: 'tub', if: { all: [{ is: 'ada' }, '!a_ice', '!A'] }, effects: [{ set: 'a_ice' }], lines: EIS })),
    { id: 'tub_other', verb: 'ansehen', on: 'tub', if: { all: ['!a_ice', '!A'] }, lines: ['A lump of the ice from crate 17, in a wooden tub. Ada should look at it, she sees more in cold things.'] },
    { id: 'tub_other_use', verb: 'benutzen', on: 'tub', if: { all: ['!a_ice', '!A'] }, lines: ['I’d only warm it up. Ada knows what to look for.'] },
    { id: 'tub_dunkel', verb: 'ansehen', on: 'tub', if: { all: ['!a_frei', '!A'] }, lines: ['The ice from crate 17. Something dark, flat and round is frozen into the bottom of it.', 'It’s cold in here, so it won’t melt before noon.'] },
    { id: 'tub_leer', verb: 'ansehen', on: 'tub', lines: ['The rest of the ice from crate 17. There’s a neat round hole where the tag was.'] },
    { id: 'salz_eis', verb: 'benutzen', on: 'tub', item: 'k7-salz', if: '!a_frei', effects: [{ set: 'a_frei' }, { gain: 'k7-marke' }], lines: [
      'The salt goes on the cloudy part. It crackles, and the ice melts into a hole, just as it does on the fish counter.',
      'There it is: a brass tag, green all over. Something is stamped into it, but I can’t read it under all that.',
      'It must have come off inside the crate and frozen in. And I’ve still got half of the salt.',
    ] },
    { id: 'salz_eis_genug', verb: 'benutzen', on: 'tub', item: 'k7-salz', lines: ['The tag is out already. The rest of this ice can melt on its own.'] },
    { id: 'marke_eis', verb: 'benutzen', on: 'tub', item: 'k7-marke', lines: ['It’s spent a long time in there. I’m not putting it back.'] },
    { id: 'tub_hand', verb: 'benutzen', on: 'tub', if: { all: ['!a_frei', '!A'] }, lines: ['Hard as stone. With a knife or a hammer I’d damage whatever is in there.'] },
    { id: 'tub_use', verb: 'benutzen', on: 'tub', lines: ['We’ve got what was in there. The rest is only ice.'] },
    { id: 'tub_take', verb: 'nehmen', on: 'tub', lines: ['Evidence that melts belongs in a tub. It stays here.'] },

    // The salt goes straight to Ada: she is the one with the ice.
    { id: 'counter_entspannt', verb: 'ansehen', on: 'fh_counter', if: { all: [{ is: 'ada' }, 'a_ice', '!a_salz', '!A', { mode: 'entspannt' }] }, ...NIMM_SALZ, lines: ['Fish on crushed ice, with coarse salt scattered over it. Where the salt lies, the ice has melted into holes.', ...SALZ] },
    { id: 'counter_look', verb: 'ansehen', on: 'fh_counter', effects: [{ set: '~salz' }], lines: ['Cod, plaice and red gurnard on crushed ice, with coarse salt scattered over it. Where the salt lies, the ice has melted into holes.'] },
    ...(['nehmen', 'benutzen'] as const).map((verb): Rule => ({ id: `salz_${verb}`, verb, on: 'fh_counter', if: { all: [{ is: 'ada' }, 'a_ice', '!a_salz', '!A'] }, ...NIMM_SALZ })),
    { id: 'salz_frueh', verb: 'nehmen', on: 'fh_counter', if: { all: ['!a_ice', '!A'] }, lines: [['matthes', 'Fish is for customers who pay first. And if you want some salt, tell me what for.'], 'I can’t say yet.'] },
    { id: 'salz_genug', verb: 'nehmen', on: 'fh_counter', if: { any: ['a_salz', 'A'] }, lines: [['matthes', 'That’s enough salt. The rest is for the fish.']] },
    { id: 'salz_zurueck', verb: 'benutzen', on: 'fh_counter', item: 'k7-salz', lines: ['It came from here, and there’s plenty left. I want to see what it does to something else.'] },
    { id: 'scale_look', verb: 'ansehen', on: 'fh_scale', effects: [{ set: '~waage' }], lines: ['A brass scale, and the pan shines like new. Next to it there’s a wet rag with grains of coarse salt in it, so that’s how Mrs Matthes cleans it.'] },
    { id: 'scale_use', verb: 'benutzen', on: 'fh_scale', lines: [['matthes', 'It’s set for cod. Anything else I weigh by hand.']] },
    { id: 'cold_open', verb: 'oeffnen', on: 'fh_cold', lines: ['Crate 17 stays as we found it, and so does the ice in it. We’ve got a piece of it in the tub.'] },

    // Part 2: the same salt scours the brass. Both things are in the same bag.
    { id: 'salz_marke', verb: 'benutzen', on: 'k7-marke', item: 'k7-salz', if: '!a_marke', doc: 'marke', effects: [{ set: 'a_marke' }, { lose: 'k7-salz' }], lines: [
      'Wet salt and a bit of rubbing, and the green comes off. Now it’s as bright as the pan of the scale.',
      '“41/78, crate 17.” And on the back somebody has scratched: “29 Dec 1978. Empty. W. N.”',
      'So this crate was already empty in 1978, and somebody with the initials W. N. wrote it down.',
    ] },
    { id: 'marke_sauber', verb: 'ansehen', on: 'k7-marke', if: 'a_marke', doc: 'marke', lines: ['The tag of crate 17. On the back it says: “29 Dec 1978. Empty. W. N.”'] },
    { id: 'marke_gruen', verb: 'ansehen', on: 'k7-marke', lines: ['A brass tag, flat and round, with two nail holes. It’s green all over, and I can feel letters under it but I can’t read them.'] },
    { id: 'marke_reiben', verb: 'benutzen', on: 'k7-marke', if: '!a_marke', lines: ['I’ll rub it with my sleeve. Now the sleeve is green, and so is the tag.'] },
    { id: 'salz_look', verb: 'ansehen', on: 'k7-salz', if: 'a_frei', lines: ['The rest of the coarse salt, a bit wet by now. The grains are as rough as sand.'] },
    { id: 'salz_look_voll', verb: 'ansehen', on: 'k7-salz', lines: ['A bowl of coarse salt from the fish counter. It melts ice, and the grains are as rough as sand.'] },
    { id: 'marke_matthes', verb: 'geben', on: 'matthes', item: 'k7-marke', if: { all: ['a_marke', 'a_invoice', '!A'] }, effects: [{ set: 'A' }], lines: BEWEIS },
    { id: 'marke_matthes_frueh', verb: 'geben', on: 'matthes', item: 'k7-marke', if: { all: ['a_marke', '!a_invoice'] }, lines: [['matthes', 'Number 17, and empty? Then somebody has been buying my ice to put something in it.'], 'Who bought it? We should talk about that first, and about the crates it went into.'] },
    { id: 'marke_matthes_gruen', verb: 'geben', on: 'matthes', item: 'k7-marke', if: '!a_marke', lines: [['matthes', 'That’s brass under there. If my scale looked like that, I’d be ashamed.']] },
    { id: 'marke_nissen', verb: 'geben', on: 'nissen', item: 'k7-marke', if: { all: ['a_marke', 'b_told'] }, effects: [{ set: '~initialen' }], lines: INITIALEN },
    { id: 'marke_nissen_frueh', verb: 'geben', on: 'nissen', item: 'k7-marke', if: 'a_marke', lines: [['nissen', 'Where did you get that? First ask me about the winter of 1978, and then I’ll tell you whose writing it is.']] },

    // Once the tag is clean, nobody calls it green any more.
    { id: 'marke_log', verb: 'benutzen', on: 'log78', item: 'k7-marke', if: { all: ['a_marke', 'b_log'] }, effects: [{ set: '~marke_log' }], lines: ['The log says: “One crate recovered, label 17, empty.” And here is the label, with the same date on it.'] },
    { id: 'marke_boysen', verb: 'geben', on: 'boysen', item: 'k7-marke', if: 'a_marke', lines: [['boysen', 'Seventeen. I’ve carried that crate every November, and nobody ever told me it was the old one.']] },
    ...['fh_counter', 'fh_scale', 'lp_stove', 'do_coats', 'p_cart', 'log78'].flatMap((on) => (['benutzen', 'geben'] as const).flatMap((verb): Rule[] => [
      { id: `marke_klar_${verb}_${on}`, verb, on, item: 'k7-marke', if: { all: ['a_marke', '!A'] }, lines: ['The tag is clean, and I can read it. Now Mrs Matthes should see it.'] },
      { id: `marke_fertig_${verb}_${on}`, verb, on, item: 'k7-marke', if: 'a_marke', lines: ['The tag is clean, and we know what it says. That’s all I need from it.'] },
    ])),

    // ---------------------------------------------------------------- Bodo's letterhead and the bolted door
    { id: 'letter_bodo', verb: 'ansehen', on: 'nachweis', if: { is: 'bodo' }, doc: 'letterhead', effects: [{ set: 'b_letter' }], lines: ['My maintenance certificate, on the letterhead of my old department. Nobody ever reads the small print at the bottom.', '“Records before 1980: Dispatch Office, Pier 2. Harbour Inspector W. Nissen.” So he is the man to ask, and one has to knock.'] },
    { id: 'letter_other', verb: 'ansehen', on: 'nachweis', doc: 'letterhead', effects: [{ set: 'b_letter' }], lines: ['The small print names an Inspector Nissen at the Dispatch Office on Pier 2, for all records before 1980.', 'Bodo should knock there. It’s his old department.'] },
    { id: 'letter_open', verb: 'oeffnen', on: 'nachweis', doc: 'letterhead', effects: [{ set: 'b_letter' }], lines: ['It’s only one sheet. The interesting part is the small print: records before 1980 are at the Dispatch Office on Pier 2.'] },
    ...(['benutzen', 'oeffnen'] as const).map((verb): Rule => ({
      id: `knock_${verb}`, verb, on: 'p_office', if: { all: ['!b_open', 'b_letter', { is: 'bodo' }] }, effects: [{ set: 'b_open' }, { discover: 'k7-dispatch' }],
      lines: [
        ['', 'Bodo knocks twice. Inside, a chair moves.'],
        ['nissen', 'The Dispatch Office closed in 1980.'],
        ['bodo', 'Mr Nissen? Klee, Department IV. It concerns case 41/78.'],
        ['nissen', 'Say the number again.'],
        ['bodo', 'Forty-one, seventy-eight.'],
        ['', 'A bolt slides back. It takes its time.'],
        ['nissen', 'Come in. The door sticks, so lift it a little.'],
      ],
    })),
    ...(['benutzen', 'oeffnen'] as const).map((verb): Rule => ({
      id: `knock_early_${verb}`, verb, on: 'p_office', if: { all: ['!b_open', { is: 'bodo' }] },
      lines: ['Somebody is in there, but I would like to know whom to ask for before I knock.', 'Our old letterhead listed everybody. It is on Certificate 23-b, and I have that with me.'],
    })),

    // ---------------------------------------------------------------- Dispatch Office
    { id: 'log_early', verb: 'ansehen', on: 'log78', if: '!b_told', lines: ['A blue folder with “Quay log 1978” on it. It’s Nissen’s desk, so I should talk to him first.'] },
    { id: 'log_open_early', verb: 'oeffnen', on: 'log78', if: '!b_told', lines: [['nissen', 'Ask first, then read.']] },
    ...(['ansehen', 'oeffnen', 'benutzen'] as const).map((verb): Rule => ({ id: `log_${verb}`, verb, on: 'log78', if: 'b_told', doc: 'log78', effects: [{ set: 'b_log' }], lines: ['Three entries for 29 December. The crates came in, they never reached Department IV, and one crate was recovered empty.', 'Next to the first two it says “Read: W. Nissen”, and only the third one says “Seen”.'] })),
    { id: 'memos_early', verb: 'ansehen', on: 'memos', if: '!b_told', lines: ['A brown folder with the office post. It’s Nissen’s desk, so I should talk to him first.'] },
    { id: 'memos_open_early', verb: 'oeffnen', on: 'memos', if: '!b_told', lines: [['nissen', 'Ask first, then read.']] },
    ...(['ansehen', 'oeffnen', 'benutzen'] as const).map((verb): Rule => ({ id: `memos_${verb}`, verb, on: 'memos', if: 'b_told', doc: 'memos', effects: [{ set: 'b_memos' }], lines: ['Two papers. A memorandum cancels the afternoon of 29 December, and it mentions the failed delivery, so it was written after that.', 'The other one is a storage bill from 1979. The case was simply carried forward into the next year.'] })),
    ...opens('do_desk', 'archive', { if: '!b_board' }),
    { id: 'desk_done', verb: 'ansehen', on: 'do_desk', lines: ['The five records lie in order, and one question has been left open on purpose.'] },
    ...opens('do_wheel', 'years', { if: '!B' }),
    { id: 'wheel_done', verb: 'ansehen', on: 'do_wheel', lines: ['The index wheel says: failed 1978, carried on since 1979, open for fifteen years.'] },
    { id: 'board_look', verb: 'ansehen', on: 'do_board', doc: 'weather', lines: ['Tide tables, and between them the weather sheet for one single day, 29 December 1978. He has never taken it down.'] },
    { id: 'shutter_open', verb: 'oeffnen', on: 'do_shutter', lines: [['nissen', 'It goes neither up nor down. I’ve grown fond of that.']] },
    { id: 'drawers_open', verb: 'oeffnen', on: 'do_drawers', lines: ['Nothing but buoys, from 1979 onwards. The papers we need are on the desk.'] },
    { id: 'coats_take', verb: 'nehmen', on: 'do_coats', lines: [['nissen', 'The blue one stays. I’m still in it, on paper.']] },

    // ---------------------------------------------------------------- Lost Property Office
    ...opens('forms', 'copies', { if: '!c_match' }),
    { id: 'yellow_on_white', verb: 'benutzen', on: 'forms', item: 'k7-yellow', panel: 'mark' },
    { id: 'yellow_to_tidemann', verb: 'geben', on: 'tidemann', item: 'k7-yellow', panel: 'mark' },
    ...opens('forms', 'mark', { if: '!c_mark' }),
    ...opens('forms', 'finding', { if: { all: ['s_da', '!d_finding'] } }),
    { id: 'forms_done', verb: 'ansehen', on: 'forms', if: 'd_finding', lines: ['Bodo’s finding on case 41/78, signed. Miss Tidemann knows somebody at the newspaper who should see it.'] },
    { id: 'forms_c', verb: 'ansehen', on: 'forms', if: 'C', lines: ['The white copy and the yellow copy, side by side. The ship’s copy is with Captain Boysen, and there it stays for now.'] },
    { id: 'forms_look', verb: 'ansehen', on: 'forms', lines: ['The white copy and the yellow copy, side by side. The last third of the ring is on the ship’s copy, and Captain Boysen is on Pier 2.'] },
    { id: 'rulebook_look', verb: 'ansehen', on: 'rulebook', if: 'c_rule', doc: 'rulebook', lines: ['The rules for deliveries, section 3. The last sentence is underlined: it’s only complete when the recipient has signed.'] },
    { id: 'rulebook_open', verb: 'oeffnen', on: 'rulebook', if: 'c_rule', doc: 'rulebook', lines: ['Section 3, the rules for deliveries. The book falls open there by itself.'] },
    { id: 'rulebook_early', verb: 'ansehen', on: 'rulebook', lines: ['Forty volumes of rules. Miss Tidemann will know which one is about deliveries.'] },
    { id: 'bell_use', verb: 'benutzen', on: 'lp_bell', lines: [['tidemann', 'I am here. The bell is for when I am not here, and then it is no use either.']] },
    { id: 'cat_take', verb: 'nehmen', on: 'cat', lines: ['He makes himself heavier. It’s a gift.'] },
    { id: 'archive_use', verb: 'oeffnen', on: 'lp_archive', lines: [['tidemann', 'Files only, please. If you become one, I shall let you know.']] },

    // ---------------------------------------------------------------- Pier 2
    { id: 'timetable_look', verb: 'ansehen', on: 'p_timetable', doc: 'timetable', lines: ['The ferry timetable. Friday is crossed out, and underneath the captain has written that she’ll sail at nine either way.'] },
    { id: 'gangway_use', verb: 'benutzen', on: 'p_gangway', lines: [['boysen', 'Not at five in the morning, and not without a reason in writing.']] },

    // ---------------------------------------------------------------- the parcel stays shut
    { id: 'parcel_mara', verb: 'oeffnen', on: 'paket', if: { is: 'mara' }, lines: ['No. It has a recipient, and he hasn’t signed for it yet. That’s the whole job.'] },
    { id: 'parcel_bodo', verb: 'oeffnen', on: 'paket', if: { is: 'bodo' }, lines: ['Not before the file says who I am. After fifteen years one more signature is not too much to ask.'] },
    { id: 'parcel_ada', verb: 'oeffnen', on: 'paket', lines: ['It’s sealed, and I’m not the one who changes that.'] },
    { id: 'parcel_to_bodo', verb: 'geben', on: 'bodo', item: 'paket', lines: [['bodo', 'I may not accept it, not while the file says that I have resigned.'], ['mara', 'I know. I was only checking whether you’d weaken.']] },
    { id: 'parcel_to_ada', verb: 'geben', on: 'ada', item: 'paket', lines: [['ada', 'That’s not my name on it.'], ['mara', 'No. It’s still mine to carry.']] },
  ]),

  triggers: [
    {
      id: 'pier', if: { in: 'k3-anleger' },
      lines: [['', 'Pier 2, in the rain. The ferry is tied up, and its captain stands next to a hand cart.'], 'There’s a light on in the old Dispatch Office, and it’s been closed since 1980.'],
    },
    {
      id: 'dispatch', if: { in: 'k7-dispatch' },
      lines: [['', 'The old Dispatch Office. Two folders lie on the desk, and behind a half-closed shutter an old man is stirring his tea.'], 'That’s Walter Nissen. He was the harbour inspector in 1978, so he can tell us what happened to the lamps.'],
    },
    {
      id: 'fundbuero', if: { all: [{ in: 'k5-fundbuero' }, '!S', '!c_rule'] },
      lines: [['', 'The Lost Property Office, up on the hill. Miss Tidemann is standing behind the counter as if it were noon.'], 'She knows every rule about paper in this town. She can tell us which papers there must be for a delivery.'],
    },
    {
      id: 'ready', if: { all: ['A', 'B', 'C'] }, effects: [{ set: 'S' }],
      lines: ['That’s everything: the storage bills, the quay log and the copies. We should put it together at Miss Tidemann’s counter.'],
    },
    {
      id: 'meeting', if: { all: ['S', { in: 'k5-fundbuero' }] }, effects: [{ set: 's_da' }, { goto: 'k5-fundbuero', who: 'all' }],
      lines: [
        ['', 'All three are back at the Lost Property Office. Miss Tidemann has cleared everything off the counter.'],
        ['mara', 'So the lamps came in and were lost on the same day, and nobody ever said so.'],
        ['bodo', 'It says “pending” in 1979, in 1987 and in 1993, so nobody ever closed the case. A whole consignment that only exists on paper.'],
        ['ada', 'And because the paper says forty-one crates, somebody has to send forty-one crates every year. Full of ice.'],
        ['mara', 'And my parcel is addressed to whoever is in charge of all that. I’m still not opening it.'],
        ['bodo', 'Nobody’s asking you to. First the file has to admit that it is me.'],
        ['tidemann', 'Then write down what you know, Mr Klee, and leave a margin for the rest. The form is in the tray.'],
      ],
    },
  ],

  goals: [
    { id: 'g_a1', text: 'Fish Hall: ask Hilke Matthes about earlier deliveries of case 41/78', until: 'a_dockets' },
    { id: 'g_a2', text: 'Fish Hall: use the storage bills to find the crate that is still the original', if: 'a_dockets', until: 'a_crate' },
    { id: 'g_a3', text: 'Fish Hall: ask Matthes who bought the ice', if: 'a_crate', until: 'a_invoice' },
    { id: 'g_a4', text: 'Ada: examine the ice from crate 17 in the tub', if: '!A', until: 'a_ice' },
    { id: 'g_a6', text: 'Fish Hall: get the dark thing out of the ice', if: { all: ['a_ice', '!A'] }, until: 'a_frei' },
    { id: 'g_a7', text: 'Make the green brass tag readable', if: { all: ['a_frei', '!A'] }, until: 'a_marke' },
    { id: 'g_a5', text: 'Fish Hall: show Matthes the brass tag', if: { all: ['a_invoice', 'a_marke'] }, until: 'A' },
    { id: 'g_b1', text: 'Bodo: find out who kept the harbour records in 1978', until: 'b_letter' },
    { id: 'g_b5', text: 'Bodo: knock at the old Dispatch Office on Pier 2', if: 'b_letter', until: 'b_open' },
    { id: 'g_b2', text: 'Dispatch Office: ask Walter Nissen about 1978 and read both folders on the desk', if: 'b_open', until: 'b_memory' },
    { id: 'g_b6', text: 'Dispatch Office: read the brown folder on the desk', if: 'b_memory', until: 'b_memos' },
    { id: 'g_b3', text: 'Dispatch Office: put the records of 29 December 1978 in order at the desk', if: { all: ['b_memory', 'b_memos'] }, until: 'b_board' },
    { id: 'g_b4', text: 'Dispatch Office: back every claim on the index wheel with a paper', if: 'b_board', until: 'B' },
    { id: 'g_c1', text: 'Lost Property Office: ask Miss Tidemann which papers a delivery leaves behind', until: 'c_rule' },
    { id: 'g_c5', text: 'Lost Property Office: sort the forms in the trays', if: 'c_rule', until: 'c_match' },
    { id: 'g_c2', text: 'Mara: fetch the yellow copy from Hilke Matthes in the Fish Hall', if: 'c_match', until: 'c_yellow' },
    { id: 'g_c3', text: 'Lost Property Office: lay the yellow copy over the white one', if: 'c_yellow', until: 'c_mark' },
    { id: 'g_c4', text: 'Bodo: ask Captain Boysen on Pier 2 about the ship’s copies', if: 'c_mark', until: 'C' },
    { id: 'g_s', text: 'Bring everything to Miss Tidemann’s counter in the Lost Property Office', if: 'S', until: 's_da' },
    { id: 'g_d', text: 'Bodo: correct the form on case 41/78 at Miss Tidemann’s counter', if: 's_da', until: 'd_finding' },
    { id: 'g_e', text: 'Ask Miss Tidemann who she knows at the Gazette', if: 'd_finding', until: 'E' },
  ],

  insights: [
    { id: 'i_dockets', flag: 'a_dockets', text: 'Hilke Matthes has stored the crates of case 41/78 every November. Her bills prove that the shelf was paid for, nothing more.' },
    { id: 'i_crate', flag: 'a_crate', text: 'Crate 17, made in 1978, is on every list. All the others were replaced. It is always 41 crates, always “pending”.' },
    { id: 'i_invoice', flag: 'a_invoice', text: 'The Harbour Office buys 41 blocks of ice from Matthes every November. The invoice does not say what for.' },
    { id: 'i_ice', flag: 'a_ice', text: 'The ice in crate 17 is the ice Matthes sells. Something dark and round is frozen into the bottom of it.' },
    { id: 'i_marke', flag: 'a_marke', text: 'Brass tag of crate 17, scratched on the back: “29 Dec 1978. Empty. W. N.”' },
    { id: 'i_a', flag: 'A', text: 'Proved: Matthes sold the Harbour Office the ice, and crate 17 was already empty in 1978. Not proved: that she knew what the ice was for.' },
    { id: 'i_letter', flag: 'b_letter', text: 'Records before 1980: Dispatch Office on Pier 2, Inspector W. Nissen. Knock and state the case number.' },
    { id: 'i_told', flag: 'b_told', text: 'Nissen was sent home at noon on 29 December 1978 and fetched back to look at crate 17. It was empty.' },
    { id: 'i_log', flag: 'b_log', text: 'Quay log: 41 crates received in the morning, transfer failed in the afternoon, one crate recovered.' },
    { id: 'i_memos', flag: 'b_memos', text: 'The memorandum that cancels the afternoon mentions the failed delivery, so it was written afterwards. It has no time on it.' },
    { id: 'i_memory', flag: 'b_memory', text: 'Nissen saw the ice and crate 17. He only read about the 41 crates. Nobody knows what became of the other forty.' },
    { id: 'i_board', flag: 'b_board', text: 'Order: receipt, failed delivery, then crate 17 and the memorandum (nobody knows which came first), then the first copy in 1979.' },
    { id: 'i_b', flag: 'B', text: 'Case 41/78 failed in 1978, has been carried forward since 1979 and has been open for fifteen years.' },
    { id: 'i_match', flag: 'c_match', text: 'Three copies of every delivery: white for the authority, yellow for the store, pink for the ship.' },
    { id: 'i_mark', flag: 'c_mark', text: 'White and yellow carry two thirds of a printed ring. The last third is on the ship’s copy, which is not in the archive.' },
    { id: 'i_c', flag: 'C', text: 'Captain Boysen has the ship’s copies. She will show them only to the custodian, and the file says Bodo has resigned.' },
    { id: 'i_d', flag: 'd_finding', text: '41/78 began as a lost delivery in 1978. The yearly forms never prove that the lamps arrived.' },
  ],

  hints: [
    { id: 'h_a1', question: 'What do the old storage bills show?', if: '!a_crate', until: 'a_crate', stages: ['Hilke Matthes keeps her storage bills. She likes to be asked.', 'The three 1993 inspection notes each include crate 4. If it had not been replaced after 1987, three other crates would have been replaced in that period. But the stock count says only two.', 'Crates 9 and 33 were replaced by 1987; 4 and 23 after 1987. Put 17 in Original wood and check the reconstruction.'] },
    { id: 'h_a2', question: 'What is in the ice?', if: '!A', until: 'a_frei', stages: ['Ada should look at the ice from crate 17. It’s in the tub under the scale.', 'Look at the crushed ice on the fish counter. Something has been eating holes into it.', 'Look at the tub with Ada. Take some coarse salt from the fish counter with her and use it on the tub.'] },
    { id: 'h_a3', question: 'How do I read the brass tag?', if: { all: ['a_frei', '!A'] }, until: 'a_marke', stages: ['It’s brass under all that green. Other people in this harbour have brass that shines.', 'Look at the scale in the Fish Hall, and at what is lying next to it.', 'Use the bowl of salt with the brass tag in your bag. If two people carry them, one should hand it over.'] },
    { id: 'h_a4', question: 'What does the ice prove?', if: { all: ['a_marke', '!A'] }, until: 'A', stages: ['Somebody sold the ice, and she would like to know that as well.', 'Matthes has an invoice for the ice, and we have a tag from the ice.', 'Ask Matthes who bought the ice. Then talk to her about the tag, or give it to her.'] },
    { id: 'h_b1', question: 'Who remembers 1978?', if: '!b_open', until: 'b_open', stages: ['Department IV never took a name off its letterhead.', 'Bodo carries a sheet with that letterhead: Certificate 23-b. Read the small print, then go where it says.', 'Look at Maintenance Certificate 23-b. Then use the door of the Old Dispatch Office on Pier 2 with Bodo.'] },
    { id: 'h_b2', question: 'What did Nissen really see?', if: 'b_open', until: 'b_memory', stages: ['He keeps what he saw apart from what he only read. So does the blue folder.', 'Ask him about the winter first. He only lets you read the folders after that.', 'Ask Nissen about the winter of 1978, read the blue folder on the desk, then ask him which part he saw himself.'] },
    { id: 'h_b3', question: 'In which order did it happen?', if: 'b_memory', until: 'b_board', stages: ['One of the six cards is only something a man said on the quay.', 'The memorandum mentions the failed delivery, so it came later. The empty crate and the memorandum both have no time on them.', 'Read the blue and the brown folder, then use the desk: morning receipt, afternoon incident, recovery note, cancellation notice, first carry-forward. Which came first, recovery or notice: “Not established”.'] },
    { id: 'h_b4', question: 'What goes on the index wheel?', if: 'b_board', until: 'B', stages: ['Every claim needs a paper that can know it.', 'The quay log saw 1978, the bill in the brown folder is from 1979, only tonight’s delivery speaks for now.', 'Quay log, 1979 bill, tonight’s delivery, and no paper for the order to hide it.'] },
    { id: 'h_c1', question: 'How do the copies work?', if: '!c_match', until: 'c_match', stages: ['Miss Tidemann knows the rule and prefers it to be asked for.', 'Look past the colours and read the printed line on each form. The umbrella and the carbon don’t belong to a delivery.', 'Ask Miss Tidemann what papers a delivery leaves behind, then use the form trays: white to the authority, yellow to the store, pink to the ship.'] },
    { id: 'h_c2', question: 'Which copy is missing?', if: 'c_match', until: 'c_mark', stages: ['One white copy is in the Lost Property Office. Its yellow twin is kept beside the goods.', 'Matthes gives the yellow copy only to the courier. It belongs on top of the white one, frame on frame.', 'Ask Matthes for the yellow copy with Mara, use it on the form trays, push it until the frames meet, and choose “The ship’s”.'] },
    { id: 'h_c3', question: 'Who has the third copy?', if: 'c_mark', until: 'C', stages: ['Captains keep theirs.', 'Captain Boysen is on Pier 2. She only talks about it with the person in charge of the case.', 'Go to Pier 2 with Bodo and ask Captain Boysen whether the ship keeps its own copies.'] },
    { id: 'h_d', question: 'What can Bodo write down?', if: 'S', until: 'd_finding', stages: ['The form claims more than anyone has shown. Every line has to come down to what is on paper.', 'Ask of each line: which record says so? Where there is no name and no time, there is none in the finding either.', 'Use the form trays with Bodo. Received and not delivered onward; recovered empty; issued after the incident; repeat one unfinished delivery; still open: where the lamps went, and who kept the paper going.'] },
    { id: 'h_e', question: 'Who should hear about it?', if: 'd_finding', until: 'E', stages: ['Somebody outside the Harbour Office.', 'Miss Tidemann mentioned a newspaper.', 'Ask Miss Tidemann who she knows at the Gazette.'] },
  ],

  reactions: [
    // The salt: clever ideas that don't work, each with a reason that points on.
    { item: 'k7-salz', on: 'fh_scale', line: 'Mrs Matthes does that herself, with a wet rag and a bit of salt. That’s why the pan shines.' },
    { item: 'k7-salz', on: 'fh_cold', line: 'The Cold Store is full of ice, forty-one crates of it. I haven’t got that much salt.' },
    { item: 'k7-salz', on: 'fh_fish', line: 'They’re dry and salted already. That’s why they keep so long.' },
    { item: 'k7-salz', on: 'p_gangway', line: 'It’s only wet, not frozen. Salt helps against ice, not against rain.' },
    { item: 'k7-salz', on: 'cat', line: 'He sniffs at it and turns round. There’s no fish on it any more.' },
    { item: 'k7-salz', on: 'lp_stove', line: 'It would only crackle. The thing I want to melt is down at the Fish Hall.' },
    { item: 'k7-salz', on: 'do_shutter', line: 'The shutter isn’t frozen, it’s bent. Salt won’t help.' },
    { item: 'k7-salz', on: 'nissen', line: '“Not in the tea,” he says. “We scattered that on the quay in 1978, but there was more ice than salt.”' },
    { item: 'k7-salz', on: 'boysen', line: '“Good and coarse,” she says. “My deckhands scrub the ship’s brass with that.”' },
    { item: 'k7-salz', on: 'tidemann', line: '“Please keep it away from the paper,” says Miss Tidemann. “It draws the damp.”' },
    // The green tag
    { item: 'k7-marke', on: 'fh_counter', line: 'In the crushed ice it only gets wet again. It’s been wet for fifteen years, and that’s where the green comes from.' },
    { item: 'k7-marke', on: 'fh_scale', line: 'The same metal as the pan of the scale. But the pan shines, so somebody knows how to get the green off.' },
    { item: 'k7-marke', on: 'lp_stove', line: 'Now it’s warm and green. Heat doesn’t clean brass.' },
    { item: 'k7-marke', on: 'do_coats', line: 'Oilskin is far too smooth. To get this off, I’d need something rough.' },
    { item: 'k7-marke', on: 'p_cart', line: 'I could scrape it along the wheel, but then the letters would go as well. It has to be rougher than cloth and softer than iron.' },
    { item: 'k7-marke', on: 'cat', line: 'He pushes it with one paw. It’s not a mouse, so it’s not his department.' },
    { item: 'k7-marke', on: 'p_stack', line: 'These crates have paper labels. A brass tag means an old crate, and an important one.' },
    { item: 'k7-marke', on: 'log78', line: 'Perhaps the tag is mentioned in there. But first I’d have to be able to read what’s on it.' },
    { item: 'k7-marke', on: 'boysen', line: '“From one of my crates?” she asks. “If that were on my ship, a deckhand would be scrubbing it with salt.”' },
    { item: 'k7-marke', on: 'tidemann', line: '“Found, in the ice, in a crate,” says Miss Tidemann. “I have a form for two of those three.”' },
    { item: 'k7-marke', on: 'nissen', line: 'He holds it up to his lamp. “I can’t read that, it’s all green,” he says. “Clean it, and then show me again.”' },
    // What everybody carries from the start
    { item: 'paket', on: 'matthes', line: '“It isn’t fish,” she says. “I’d know by now.”' },
    { item: 'paket', on: 'nissen', line: '“A parcel for the custodian,” he says behind the shutter. “Then keep it shut until he’s allowed to be one.”' },
    { item: 'paket', on: 'tidemann', line: '“It is not addressed to me,” she says. “I have checked that twice, without touching it.”' },
    { item: 'paket', on: 'boysen', line: '“Don’t give it to me,” she says. “I’m a ferry, not a post office.”' },
    { item: 'paket', on: 'forms', line: 'The parcel doesn’t need another form. It needs a signature.' },
    { item: 'paket', on: 'fh_scale', line: 'If I weigh it, I’ll start guessing what’s in it. So no.' },
    { item: 'paket', on: 'cat', line: 'He sniffs at the parcel, considers sitting on it, and goes back to sleep.' },
    { item: 'nachweis', on: 'nissen', line: '“Department IV,” he says. “The same letterhead as in my day. They even kept the spelling mistake.”' },
    { item: 'nachweis', on: 'p_office', line: 'Holding the certificate up to the door won’t help. Knocking might.' },
    { item: 'nachweis', on: 'tidemann', line: '“Issued by me, approved by you, understood by neither of us,” says Miss Tidemann.' },
    { item: 'nachweis', on: 'matthes', line: '“Can I wrap fish in it?” she asks. “No? Then I don’t need it.”' },
    { item: 'nachweis', on: 'boysen', line: '“That’s for lighthouses,” she says. “I’m the one that moves.”' },
    { item: 'kassette', on: 'nissen', line: '“I had one of those machines,” he says. “It ate the ice reports of 1981.”' },
    { item: 'kassette', on: 'tidemann', line: 'Miss Tidemann only accepts spoken evidence once somebody has typed it.' },
    { item: 'kassette', on: 'p_sign', line: 'The display counts Thursday, the tape talks about Friday. And both come from the same office.' },
    { item: 'k7-yellow', on: 'boysen', line: '“That’s the store’s copy,” she says. “Mine don’t leave the ship because somebody shows me a yellow one.”' },
    { item: 'k7-yellow', on: 'matthes', line: '“Back already?” she asks. “You haven’t even lost it yet.”' },
    { item: 'k7-yellow', on: 'nissen', line: '“The store’s copy,” he says. “Lay it on the office’s copy at Miss Tidemann’s, the corners used to match.”' },
    { item: 'k7-yellow', on: 'dockets', line: 'It says the same as the bills. I want to compare it with the office’s copy, and that’s at Miss Tidemann’s.' },
  ],
};
