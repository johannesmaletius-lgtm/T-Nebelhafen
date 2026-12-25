import type { Line, Panel, PanelField } from '../../core/types';

const CRATE = (id: string, label: string, crates: [number, number][]): PanelField => ({ id, label, options: crates.map(([n, y]) => ({ id: `c${n}`, label: `${n} · ${y}` })) });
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
    intro: 'Behind each storage bill is a list of the crates: number, and the year the crate was made. Is any crate still the original? Pull the strips until the very same crate stands in all three windows.',
    room: 'k4-fischhalle',
    if: 'a_dockets',
    denied: [{ if: '!a_dockets', lines: ['Those are Mrs Matthes’ books. I’ll ask her before I read them.'] }],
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
      'Crate 17, made in 1978. It’s on the list in 1979, in 1987 and tonight, and every other crate has been replaced.',
      ['matthes', 'Good crate, that.'],
      'And every bill ends with the same word: “pending”. So the delivery was never finished.',
      ['matthes', 'They paid me for the shelf and they paid me for the ice. Nobody ever paid for a van.'],
    ],
  },

  // ---------------------------------------------------------------- B · Nissen
  {
    id: 'archive',
    title: 'Fifteen Years on Paper',
    intro: 'What happened on 29 December 1978? Six cards from the two folders and from Nissen. Put the five records in order, leave out the one nobody can prove, then answer the question below.',
    room: 'k7-dispatch',
    if: { all: ['b_memory', 'b_log', 'b_memos'] },
    denied: [
      { if: '!b_log', lines: ['First I should read the blue folder on this desk. That’s the quay log of 1978.'] },
      { if: '!b_memos', lines: ['I haven’t read the brown folder yet, the office post. It’s part of the same day.'] },
      { if: '!b_memory', lines: ['Before I put this in order, I should ask Nissen which part of it he saw himself.'] },
    ],
    fields: [{ id: 'record', label: 'Reconstruction', options: [{ id: 'consistent', label: 'Five records in order, recovery and notice undecided' }, { id: 'open', label: 'Unfinished' }] }],
    solution: { record: 'consistent' },
    wrong: [],
    otherwise: ['The records don’t support that yet.'],
    done: 'b_board',
    lines: [
      'The lamps came in that morning and were lost in the afternoon. Then the afternoon was cancelled, and in 1979 the case was copied into the new year.',
      ['nissen', 'And which came first, the empty crate or the memorandum?'],
      'Nobody wrote it down, so it stays open.',
      ['nissen', 'Good. I’d have signed that.'],
      ['nissen', 'If you want to know how long a case has been open, use the wheel on the wall. It still turns.'],
    ],
  },
  {
    id: 'years',
    title: 'Index Wheel, Case 41/78',
    intro: 'The wheel shows how long a case has been open. Outside: the year the delivery failed. Middle: the year it was first carried forward, that is, copied into the next year. Inside: years open by 1993.',
    room: 'k7-dispatch',
    if: 'b_board',
    denied: [{ if: '!b_board', lines: ['An index wheel, it shows how long a case has been open. First I need to know when this one began, and that’s in the folders on the desk.'] }],
    fields: [
      { id: 'lost', label: 'Failed', options: YEARS },
      { id: 'first', label: 'Carried on', options: YEARS },
      { id: 'open', label: 'Years open', options: [1, 14, 15, 16, 41].map((n) => ({ id: `n${n}`, label: String(n) })) },
    ],
    solution: { lost: 'y1978', first: 'y1979', open: 'n15' },
    wrong: [
      { when: { lost: 'y1979' }, lines: ['1979 is the first bill after the loss. The quay log is older.'] },
      { when: { lost: 'y1977' }, lines: ['In 1977 nothing had been ordered yet. The case is called 41/78 for a reason.'] },
      { when: { lost: 'y1987' }, lines: ['1987 is one of Mrs Matthes’ bills. By then the case was an old one.'] },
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
      'Lost in 1978, copied since 1979, and open for fifteen years.',
      ['nissen', 'And every year the paper says “tomorrow”, more or less.'],
      ['nissen', 'I kept thinking somebody would come and ask. I should have gone and told.'],
      'You kept the folders.',
      ['nissen', 'Yes. Well. Somebody has to keep something.'],
    ],
  },

  // ---------------------------------------------------------------- C · Tidemann
  {
    id: 'copies',
    title: 'One Delivery, Three Copies',
    intro: 'The rule book says: “One copy stays with the authority, one stays with the store, one travels with the ship.” Read what is printed on each form in the trays. Two of the five have nothing to do with a delivery.',
    room: 'k5-fundbuero',
    if: 'c_rule',
    denied: [{ if: '!c_rule', lines: ['Forms in five colours. I should ask Miss Tidemann what they’re for before I touch them.'] }],
    fields: [
      { id: 'authority', label: 'Authority: answers for the delivery', options: COPIES },
      { id: 'store', label: 'Store: has the goods on its shelf', options: COPIES },
      { id: 'ship', label: 'Ship: carried the goods', options: COPIES },
    ],
    solution: { authority: 'white', store: 'yellow', ship: 'pink' },
    wrong: [
      ...each(['authority', 'store', 'ship'], 'blue', [['tidemann', 'That is for umbrellas. A delivery is something else, though it may also be wet.']]),
      ...each(['authority', 'store', 'ship'], 'grey', [['tidemann', 'The carbon is what a copy is made with. It has never been a copy itself, and I expect it has feelings about that.']]),
      { when: { authority: 'yellow' }, lines: [['tidemann', 'It says “shelf and date”. I have a counter, the shelf is at Mrs Matthes’.']] },
      { when: { authority: 'pink' }, lines: [['tidemann', 'It says “departure and arrival”. This office does neither.']] },
      { when: { store: 'pink' }, lines: [['tidemann', 'A store stays where it is. That form expects to go to sea.']] },
      { when: { store: 'white' }, lines: [['tidemann', 'It says “until the recipient has signed”. That is the office’s worry, the store only has the goods.']] },
    ],
    otherwise: [['tidemann', 'Read the printed line. The colour is only there for people in a hurry.']],
    done: 'c_match',
    lines: [
      ['tidemann', 'Correct. White to the office, yellow to the store, pink to the ship.'],
      'So there should be three copies of 41/78, in three different places.',
      ['tidemann', 'It saves having to ask what happened.'],
      ['tidemann', 'I have this year’s white one. If you bring me the yellow one from Mrs Matthes’ Fish Hall, we can see whether they agree.'],
    ],
  },
  {
    id: 'mark',
    title: 'The Ring in the Corner',
    intro: 'This year’s white copy of 41/78 lies on a pane of glass over the desk lamp. Lay the yellow copy exactly on top of it and look at the ring that is printed across the corners.',
    room: 'k5-fundbuero',
    if: { all: ['c_match', { has: 'k7-yellow' }] },
    denied: [
      { if: '!c_yellow', lines: ['The white copy is here, and it needs the yellow one from the Fish Hall. Mrs Matthes will only give that to a courier, so Mara should fetch it.'] },
      { if: 'c_yellow', lines: ['I haven’t got the yellow copy on me. Whoever is carrying it should lay it down here.'] },
    ],
    fields: [
      { id: 'lage', label: 'Position', options: [{ id: 'genau', label: 'exact' }, { id: 'schief', label: 'askew' }] },
      { id: 'copy', label: 'Two thirds of the ring are there. Whose copy carries the last third?', options: [{ id: 'authority', label: 'The authority’s' }, { id: 'store', label: 'The store’s' }, { id: 'ship', label: 'The ship’s' }] },
    ],
    solution: { lage: 'genau', copy: 'ship' },
    wrong: [
      { when: { copy: 'authority' }, lines: [['tidemann', 'The authority’s copy is the white one. It is already on the glass.']] },
      { when: { copy: 'store' }, lines: [['tidemann', 'The store’s copy is yellow. You brought it yourself.']] },
    ],
    otherwise: ['The corners don’t meet yet.'],
    done: 'c_mark',
    effects: [{ lose: 'k7-yellow' }],
    lines: [
      ['tidemann', 'The two copies agree. “Delivery: pending”, on both of them.'],
      'And the last third of the ring is on the ship’s copy.',
      ['tidemann', 'That one has never been in this building, captains keep theirs. Captain Boysen is on Pier 2.'],
      ['tidemann', 'I shall keep these two together. They have waited long enough to meet.'],
    ],
  },

  // ---------------------------------------------------------------- D · together
  {
    id: 'finding',
    title: 'Finding on Case 41/78',
    intro: 'The Harbour Office has already filled in this form, and it claims more than anybody can show. Change each line until our records support it.',
    room: 'k5-fundbuero',
    if: { all: ['s_da', { is: 'bodo' }] },
    denied: [
      { if: { any: [{ is: 'mara' }, { is: 'ada' }] }, lines: ['This one is for Bodo. He’s in charge of case 41/78, and he won’t write down more than he knows.'] },
      { if: '!s_da', lines: ['Not yet. First we need the storage bills, the quay log and the three copies.'] },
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
      { when: { day: 'stolen' }, lines: [['ada', '“Stolen” needs a thief. All we have is snow and an entry in the log.']] },
      { when: { day: 'arrived' }, lines: [['tidemann', 'The second entry in the quay log says they did not. I would not contradict a quay clerk.']] },
      { when: { crate: 'full' }, lines: [['bodo', 'Mr Nissen had his arm in it. There was no lamp.']] },
      { when: { crate: 'gone' }, lines: [['bodo', 'It was recovered, and it has been on Mrs Matthes’ lists every year since.']] },
      { when: { notice: 'before' }, lines: [['bodo', 'The memorandum mentions the failed delivery. One can only mention what has already happened.']] },
      { when: { notice: 'crate' }, lines: [['bodo', 'Neither paper has a time on it. I must not know more than the paper.']] },
      { when: { forms: 'lamps' }, lines: [['ada', 'They prove that somebody wrote “41” fifteen times. A form isn’t a lamp.']] },
      { when: { forms: 'who' }, lines: [['bodo', 'There is a stamp and no name. I will not put a name where there is none.']] },
      { when: { open: 'nothing' }, lines: [['mara', 'If it’s clear, tell me where forty-one lamps are.']] },
      { when: { open: 'if' }, lines: [['bodo', 'There was a delivery. It was received that morning, and that much is in the log.']] },
    ],
    otherwise: [['bodo', 'One line still claims more than we can show.']],
    done: 'd_finding',
    lines: [
      ['bodo', 'Case 41/78 began as a lost delivery in 1978. Since then the forms have only repeated it, and that is how one hides a loss: one keeps it up to date.'],
      ['bodo', 'I initialled forms like these, years ago. I knew the shape of the file better than I knew what was in it.'],
      ['mara', 'You know now.'],
      ['bodo', 'Then we object before the auditor closes the case, and my name goes on it. Even if somebody asks what my department did.'],
      ['ada', 'We have enough to ask the right questions. We haven’t got enough to accuse anybody.'],
      ['mara', 'And who do we ask them in front of?'],
      ['tidemann', 'If you want somebody outside this office to hear those questions, I know a person at the Gazette, our newspaper.'],
    ],
  },
];
