import type { Line, Panel, PanelField } from '../../core/types';

const CRATE = (id: string, label: string, crates: [number, number][]): PanelField => ({ id, label, options: crates.map(([n, y]) => ({ id: `c${n}`, label: `${n} · ${y}` })) });
const stamps = (options: PanelField['options'], rows: [string, string][]): PanelField[] => rows.map(([id, label]) => ({ id, label, options }));
const PROOF = [{ id: 'yes', label: 'Proved' }, { id: 'no', label: 'Not proved' }];
const WITNESS = [{ id: 'saw', label: 'Saw it' }, { id: 'read', label: 'Read it later' }, { id: 'unknown', label: 'Does not know' }];
const YEARS = [1977, 1978, 1979, 1987, 1993].map((y) => ({ id: `y${y}`, label: String(y) }));
const COPIES = [
  { id: 'white', label: 'White copy' }, { id: 'blue', label: 'Blue slip' }, { id: 'pink', label: 'Pink copy' },
  { id: 'grey', label: 'Grey carbon' }, { id: 'yellow', label: 'Yellow copy' },
];
const each = (ids: string[], value: string, lines: Line[]) => ids.map((id) => ({ when: { [id]: value }, lines }));

export const panels: Panel[] = [
  // ---------------------------------------------------------------- A · Matthes
  {
    id: 'crates',
    title: 'The Crate That Stayed',
    intro: 'Three crate lists for consignment 41/78: crate number and the year that crate was made. Pull the strips until the very same crate stands in all three windows.',
    room: 'k4-fischhalle',
    if: 'a_dockets',
    denied: [{ if: '!a_dockets', lines: ['Those are Ms Matthes’ books. I’ll ask her before I read them.'] }],
    // Years of make follow the replacement slips of chapter 4: crate 17 was the only one never replaced.
    fields: [
      CRATE('y1979', 'List of 1979', [[4, 1978], [9, 1979], [17, 1978], [23, 1978], [33, 1979]]),
      CRATE('y1987', 'List of 1987', [[23, 1987], [33, 1979], [4, 1983], [9, 1979], [17, 1978]]),
      CRATE('y1993', 'List of 1993', [[9, 1991], [17, 1978], [33, 1989], [4, 1983], [23, 1987]]),
    ],
    solution: { y1979: 'c17', y1987: 'c17', y1993: 'c17' },
    wrong: [
      { when: { y1979: 'c9', y1987: 'c9' }, lines: ['Crate 9 is the same in 1979 and 1987. In 1993 it has the same number and different wood.'] },
      { when: { y1979: 'c33', y1987: 'c33' }, lines: ['Crate 33 lasted until 1987. The one on this year’s list was made in 1989.'] },
      { when: { y1987: 'c4', y1993: 'c4' }, lines: ['Crate 4 is the same in 1987 and 1993, but the first one was made in 1978. It was replaced in between.'] },
      { when: { y1987: 'c23', y1993: 'c23' }, lines: ['Crate 23 is the same in 1987 and 1993. In 1979 the number was on an older crate.'] },
    ],
    otherwise: ['The windows show different crates. Same crate means same number and same year of make, on all three lists.'],
    done: 'a_crate',
    lines: [
      'Number 17, made in 1978. In 1979, in 1987 and tonight. Every other crate has been replaced.',
      ['matthes', 'Good crate, that.'],
      'Forty-one crates on every docket. And every year the same last word: “pending”.',
      ['matthes', 'They paid for the shelf and they paid for the ice. Nobody ever paid for a van.'],
    ],
  },
  {
    id: 'invoice',
    title: 'What an Invoice Knows',
    intro: 'The invoice says: “Block ice, clear. 41 blocks of 33 kg. Harbour Office. Paid. Purpose: —”. Ada’s note on the sample from crate 17 says: “Block ice, clear, 33 kg, tap water.” Stamp only what the two of them prove.',
    room: 'k4-fischhalle',
    if: { all: ['a_invoice', 'a_ice'] },
    denied: [
      { if: '!a_invoice', lines: ['Dockets, all in order. What did the Harbour Office buy here, apart from shelf space? Ms Matthes would know.'] },
      { if: '!a_ice', lines: ['One invoice and nothing to hold it against. Ada should look at the ice sample in the tub.'] },
    ],
    fields: stamps(PROOF, [
      ['sold', 'Hilke Matthes supplied block ice.'],
      ['paid', 'The Harbour Office was the customer.'],
      ['same', 'The ice in crate 17 matches the invoice.'],
      ['knew', 'Matthes knew what the ice was for.'],
      ['lamps', 'There were once lamps in these crates.'],
    ]),
    solution: { sold: 'yes', paid: 'yes', same: 'yes', knew: 'no', lamps: 'no' },
    wrong: [
      { when: { knew: 'yes' }, lines: [['matthes', 'It says “block ice”. The line for the purpose is blank. I noticed that. I didn’t fill it in.']] },
      { when: { lamps: 'yes' }, lines: [['ada', 'An ice invoice can’t prove a lamp. It can’t rule one out either.']] },
      { when: { same: 'no' }, lines: [['ada', 'Clear, block, thirty-three kilos. It matches on every point I could measure.']] },
      { when: { sold: 'no' }, lines: [['matthes', 'That’s my name at the top. I’d like the credit for the ice, at least.']] },
      { when: { paid: 'no' }, lines: [['matthes', '“Harbour Office. Paid.” They were always very quick with that.']] },
    ],
    otherwise: ['Stamp every line once. The paper has to say it, or it isn’t proved.'],
    done: 'A',
    lines: [
      ['matthes', 'So I sold ice.'],
      'You sold ice. That is all this proves.',
      ['matthes', 'I’ve never been so pleased to be boring.'],
    ],
  },

  // ---------------------------------------------------------------- B · Nissen
  {
    id: 'memory',
    title: 'Seen, Read, Not Known',
    intro: 'Walter Nissen wants his memory kept apart from the paperwork. Compare what he told you with who signed each entry in the blue log.',
    room: 'k7-dispatch',
    if: { all: ['b_told', 'b_log'] },
    denied: [
      { if: '!b_told', lines: ['He hasn’t told us anything yet. I should ask him about that winter first.'] },
      { if: '!b_log', lines: ['Without the blue log I can’t tell what he saw from what he read.'] },
    ],
    fields: stamps(WITNESS, [
      ['ice', 'The overflow quay was under ice.'],
      ['booked', 'Forty-one crates were booked in that morning.'],
      ['empty', 'Crate 17 came back empty.'],
      ['others', 'What became of the other forty crates.'],
      ['found', 'Whether the lamps ever turned up.'],
    ]),
    solution: { ice: 'saw', booked: 'read', empty: 'saw', others: 'unknown', found: 'unknown' },
    wrong: [
      { when: { ice: 'read' }, lines: [['nissen', 'Read about it? I fell on it.']] },
      { when: { ice: 'unknown' }, lines: [['nissen', 'I stood on that quay. Briefly, but I stood on it.']] },
      { when: { booked: 'saw' }, lines: [['nissen', 'I wasn’t on the quay that morning. Look at the date beside my name: the thirtieth.']] },
      { when: { booked: 'unknown' }, lines: [['nissen', 'I do know it. I read it the next day. That is a different sort of knowing, and it has its own stamp.']] },
      { when: { empty: 'read' }, lines: [['nissen', '“Seen and signed.” I had my arm in that crate up to the shoulder.']] },
      { when: { empty: 'unknown' }, lines: [['nissen', 'Number seventeen I will swear to. It’s the only one.']] },
      { when: { others: 'saw' }, lines: [['nissen', 'I saw one crate. I’ve been careful about that for fifteen years.']] },
      { when: { others: 'read' }, lines: [['nissen', 'Show me the line. I looked for it too.']] },
      { when: { found: 'saw' }, lines: [['nissen', 'I never saw a lamp. I heard a man talk about them.']] },
      { when: { found: 'read' }, lines: [['nissen', 'Nobody wrote that down. It was said on the quay, by someone with cold feet.']] },
    ],
    otherwise: [['nissen', 'Every line gets a stamp. If you’re unsure, there’s one for that.']],
    done: 'b_memory',
    lines: [
      ['nissen', 'Two things seen, one thing read, two things not known. That is my whole career on one sheet.'],
      ['nissen', 'Use it like that. Don’t let anybody promote the last two.'],
    ],
  },
  {
    id: 'archive',
    title: 'Fifteen Years on Paper',
    intro: 'Six cards from the folders and from Nissen. Put the five records in order, leave out the one nobody can prove, then answer the question below.',
    room: 'k7-dispatch',
    if: { all: ['b_memory', 'b_log', 'b_memos'] },
    denied: [
      { if: '!b_log', lines: ['First the blue folder. That’s the quay log.'] },
      { if: '!b_memos', lines: ['The brown folder is still unread. The office post belongs on this desk too.'] },
      { if: '!b_memory', lines: ['I need to know which of this Nissen saw himself. I should ask him.'] },
    ],
    fields: [{ id: 'record', label: 'Reconstruction', options: [{ id: 'consistent', label: 'Five records in order, recovery and notice undecided' }, { id: 'open', label: 'Unfinished' }] }],
    solution: { record: 'consistent' },
    wrong: [],
    otherwise: ['The records don’t support that yet.'],
    done: 'b_board',
    lines: [
      'Received in the morning, gone in the afternoon, cancelled on paper, carried into 1979.',
      ['nissen', 'And which came first, the crate or the memorandum?'],
      'Nobody wrote it down. So it stays open.',
      ['nissen', 'Good. I’d have signed that.'],
      ['nissen', 'The wheel on the wall still turns, if you want to know how long.'],
    ],
  },
  {
    id: 'years',
    title: 'Index Wheel, Case 41/78',
    intro: 'Three paper rings. Outside: the year the delivery failed. Middle: the year it was first carried forward. Inside: how many years it has been open by 1993.',
    room: 'k7-dispatch',
    if: 'b_board',
    denied: [{ if: '!b_board', lines: ['An index wheel for old cases. I need the order of events first, otherwise I’m only turning paper.'] }],
    fields: [
      { id: 'lost', label: 'Failed', options: YEARS },
      { id: 'first', label: 'Carried on', options: YEARS },
      { id: 'open', label: 'Years open', options: [1, 14, 15, 16, 41].map((n) => ({ id: `n${n}`, label: String(n) })) },
    ],
    solution: { lost: 'y1978', first: 'y1979', open: 'n15' },
    wrong: [
      { when: { lost: 'y1979' }, lines: ['1979 is the first docket after the loss. The quay log is older.'] },
      { when: { lost: 'y1977' }, lines: ['In 1977 nothing had been ordered yet. The case is called 41/78 for a reason.'] },
      { when: { lost: 'y1987' }, lines: ['1987 is one of Ms Matthes’ dockets. By then the case was an old one.'] },
      { when: { lost: 'y1993' }, lines: ['That’s this year’s copy. The outer ring wants the year it went wrong.'] },
      { when: { first: 'y1978' }, lines: ['Carried forward means copied into the next year. The copy in the brown folder has the date.'] },
      { when: { first: 'y1987' }, lines: ['By 1987 it had been copied for years. The first copy is in the brown folder.'] },
      { when: { first: 'y1993' }, lines: ['By 1993 it had been copied for years. The first copy is in the brown folder.'] },
      { when: { first: 'y1977' }, lines: ['Nobody can carry a case forward before it exists. I hope.'] },
      { when: { open: 'n14' }, lines: ['Fourteen is from the first copy until now. The delivery has been open since the year before that.'] },
      { when: { open: 'n41' }, lines: ['Forty-one is the crates.'] },
    ],
    otherwise: ['The inner ring counts from the failed delivery to 1993.'],
    done: 'B',
    lines: [
      '1978, 1979, and fifteen years up to now.',
      ['nissen', 'And every one of them says “tomorrow”, more or less.'],
      ['nissen', 'I kept thinking somebody would come and ask. I should have gone and told.'],
      'You kept the folders.',
      ['nissen', 'Yes. Well. Somebody has to keep something.'],
    ],
  },

  // ---------------------------------------------------------------- C · Tidemann
  {
    id: 'copies',
    title: 'One Delivery, Three Copies',
    intro: 'Rule book, section 3: “One copy stays with the authority, one stays with the store, one travels with the ship.” Read what is printed on each form in the tray. Two of them don’t belong here.',
    room: 'k5-fundbuero',
    if: 'c_rule',
    denied: [{ if: '!c_rule', lines: ['Forms in five colours. I’d better ask Miss Tidemann what they’re for before I touch them.'] }],
    fields: [
      { id: 'authority', label: 'Authority: answers for the delivery', options: COPIES },
      { id: 'store', label: 'Store: has the goods on its shelf', options: COPIES },
      { id: 'ship', label: 'Ship: carried the goods', options: COPIES },
    ],
    solution: { authority: 'white', store: 'yellow', ship: 'pink' },
    wrong: [
      ...each(['authority', 'store', 'ship'], 'blue', [['tidemann', 'That is for umbrellas. A delivery is something else, though it may also be wet.']]),
      ...each(['authority', 'store', 'ship'], 'grey', [['tidemann', 'The carbon is what the copy is made with. It has never been a copy. It has feelings about that, I expect.']]),
      { when: { authority: 'yellow' }, lines: [['tidemann', '“Shelf and date.” I have a counter. The shelf is at Ms Matthes’.']] },
      { when: { authority: 'pink' }, lines: [['tidemann', '“Departure and arrival.” This office does neither.']] },
      { when: { store: 'pink' }, lines: [['tidemann', 'A store stays where it is. That form expects to go to sea.']] },
      { when: { store: 'white' }, lines: [['tidemann', '“Until the recipient has signed.” That is the office’s worry. The store only has the goods.']] },
    ],
    otherwise: [['tidemann', 'Read the printed line. The colour is only there for people in a hurry.']],
    done: 'c_match',
    lines: [
      ['tidemann', 'A delivery has three copies. White to the office, yellow to the store, pink to the ship.'],
      'Three copies. Of course.',
      ['tidemann', 'It saves having to ask what happened.'],
      ['tidemann', 'I have this year’s white copy of 41/78. The earlier ones are not on their shelf. A yellow one beside it would be instructive.'],
    ],
  },
  {
    id: 'mark',
    title: 'The Ring in the Corner',
    intro: 'This year’s white copy of 41/78 lies on a pane of glass over the desk lamp. Lay the yellow copy exactly on top and look at the printed ring.',
    room: 'k5-fundbuero',
    if: { all: ['c_match', { has: 'k7-yellow' }] },
    denied: [
      { if: '!c_yellow', lines: ['The white copy is here. It needs the yellow one from the Fish Hall. Mara can fetch that, Ms Matthes only gives it to the courier.'] },
      { if: 'c_yellow', lines: ['I haven’t got the yellow copy on me. Whoever is carrying it should lay it down here.'] },
    ],
    fields: [
      { id: 'lage', label: 'Position', options: [{ id: 'genau', label: 'exact' }, { id: 'schief', label: 'askew' }] },
      { id: 'copy', label: 'Two thirds of the ring are there. Whose copy carries the last third?', options: [{ id: 'authority', label: 'The authority’s' }, { id: 'store', label: 'The store’s' }, { id: 'ship', label: 'The ship’s' }] },
    ],
    solution: { lage: 'genau', copy: 'ship' },
    wrong: [
      { when: { copy: 'authority' }, lines: [['tidemann', 'The authority’s copy is the white one. You are leaning on it.']] },
      { when: { copy: 'store' }, lines: [['tidemann', 'The store’s copy is yellow. You brought it yourself.']] },
    ],
    otherwise: ['The corners don’t meet yet.'],
    done: 'c_mark',
    effects: [{ lose: 'k7-yellow' }],
    lines: [
      ['tidemann', 'Same reference, same claim. “Delivery: pending”, twice.'],
      'And a third of the ring is missing.',
      ['tidemann', 'The ship’s copy. It has never been in this building. Captains keep theirs.'],
      ['tidemann', 'I shall keep both sheets together. They have waited long enough to meet.'],
    ],
  },

  // ---------------------------------------------------------------- D · together
  {
    id: 'finding',
    title: 'Finding on Case 41/78',
    intro: 'The form already has wording in it. It says rather more than the evidence does. Change each line until the records support it.',
    room: 'k5-fundbuero',
    if: { all: ['s_da', { is: 'bodo' }] },
    denied: [
      { if: { any: [{ is: 'mara' }, { is: 'ada' }] }, lines: ['This one is for Bodo. Case 41/78 is in his custody, and he won’t write down more than he knows.'] },
      { if: '!s_da', lines: ['Not yet. The dockets, the log and the three copies first.'] },
    ],
    fields: [
      { id: 'day', label: '29 Dec 1978', options: [
        { id: 'stolen', label: '41 lamps were stolen from the quay.' },
        { id: 'arrived', label: '41 lamps reached Department IV.' },
        { id: 'received', label: '41 crates were received and not delivered onward.' },
      ] },
      { id: 'crate', label: 'Crate 17', options: [
        { id: 'full', label: 'was recovered with its lamp.' },
        { id: 'empty', label: 'was recovered empty.' },
        { id: 'gone', label: 'was never recovered.' },
      ] },
      { id: 'notice', label: 'The notice', options: [
        { id: 'before', label: 'was issued before the incident.' },
        { id: 'crate', label: 'was issued before crate 17 was recovered.' },
        { id: 'after', label: 'was issued after the incident.' },
      ] },
      { id: 'forms', label: 'The yearly forms', options: [
        { id: 'lamps', label: 'prove that the lamps exist.' },
        { id: 'repeat', label: 'repeat one unfinished delivery, 1979 to 1993.' },
        { id: 'who', label: 'prove who hid the loss.' },
      ] },
      { id: 'open', label: 'Still open', options: [
        { id: 'nothing', label: 'Nothing. The case is clear.' },
        { id: 'honest', label: 'Where the lamps went, and who kept the paper going.' },
        { id: 'if', label: 'Whether there was a delivery at all.' },
      ] },
    ],
    solution: { day: 'received', crate: 'empty', notice: 'after', forms: 'repeat', open: 'honest' },
    wrong: [
      { when: { day: 'stolen' }, lines: [['ada', '“Stolen” needs a thief. We have snow and a log entry.']] },
      { when: { day: 'arrived' }, lines: [['tidemann', 'Entry 2 says they did not. I would not contradict a quay clerk.']] },
      { when: { crate: 'full' }, lines: [['bodo', 'Mr Nissen had his arm in it. There was no lamp.']] },
      { when: { crate: 'gone' }, lines: [['bodo', 'It was recovered, and it has been on every list since. Same wood.']] },
      { when: { notice: 'before' }, lines: [['bodo', 'The memorandum refers to entry 2. One can only refer to an entry that exists.']] },
      { when: { notice: 'crate' }, lines: [['bodo', 'Neither paper has a time on it. I must not know more than the paper.']] },
      { when: { forms: 'lamps' }, lines: [['ada', 'They prove somebody wrote “41” fifteen times. A form isn’t a lamp.']] },
      { when: { forms: 'who' }, lines: [['bodo', 'There is a stamp and no name. I will not put a name where there is none.']] },
      { when: { open: 'nothing' }, lines: [['mara', 'If it’s clear, tell me where forty-one lamps are.']] },
      { when: { open: 'if' }, lines: [['bodo', 'There was a delivery. It was received that morning. That much is signed.']] },
    ],
    otherwise: [['bodo', 'One line still claims more than we can show.']],
    done: 'd_finding',
    lines: [
      ['bodo', '41/78 began as a lost delivery in 1978. The repeated forms never prove that the lamps arrived. They show how a loss can be hidden by keeping it up to date.'],
      ['bodo', 'I initialled summaries like these, years ago. I knew the shape of the file better than I knew what was in it.'],
      ['mara', 'You know now.'],
      ['bodo', 'Then my name goes on the objection. Even if somebody asks about my department.'],
      ['ada', 'We have enough to ask the right questions. Not enough to make accusations.'],
      ['mara', 'And who do we ask them in front of?'],
      ['tidemann', 'If you want someone outside this office to hear those questions, I know somebody at the Gazette.'],
    ],
  },
];
