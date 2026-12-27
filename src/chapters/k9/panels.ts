import type { Panel } from '../../core/types';

const FOLGEN = [['weiss', 'gelb', 'rosa'], ['weiss', 'rosa', 'gelb'], ['gelb', 'weiss', 'rosa'], ['gelb', 'rosa', 'weiss'], ['rosa', 'weiss', 'gelb'], ['rosa', 'gelb', 'weiss']]
  .map((f) => ({ id: f.join('-'), label: f.map((x) => ({ weiss: 'White', gelb: 'Yellow', rosa: 'Pink' })[x]).join(', ') }));
/** Notebook extracts and papers already established in Chapters 2–7. */
export const WITNESS_SOURCES = [
  { id: 'rux', kind: 'Statement · Alwin Rux', title: 'The blue folder', text: 'It came to my desk in a blue folder. I saw the delivery, not anybody putting pen to the resignation.' },
  { id: 'matthes', kind: 'Statement · Hilke Matthes', title: 'The opened crates', text: 'Forty-one came in sealed. I cut open number 8. Ice. You opened number 17 here as well; ice again. I can’t vouch for the other crates.' },
  { id: 'boysen', kind: 'Statement · Swantje Boysen', title: 'The crossing', text: 'Tied up at 22:35. Forty-one crates. No passengers aboard. Nobody gets on my ship without me knowing.' },
  { id: 'notice', kind: 'Town Hall · Notice R-118', title: 'The resignation on file', text: 'Signed B. Klee (copy). Contested on 11 Nov 1993, H. Jürgens, Personnel Office.' },
  { id: 'manifest', kind: 'Consignment 41/78 · Freight manifest', title: 'Declared contents', text: 'No. 8: one navigation-aid lamp, 18 kg. Status: in delivery.' },
  { id: 'slip', kind: 'Consignment 41/78 · Original freight slip', title: 'Crate 17, 29 Dec 1978', text: 'One navigation-aid lamp. Status: in delivery. Entered by H. Quast, trainee.' },
  { id: 'passengers', kind: 'Henriette · Passenger list', title: 'Forty-one names', text: '41 names in one hand. Seats and remarks are entered as if they were travellers.' },
  { id: 'fare', kind: 'Henriette · Till and fare board', title: 'The fare actually paid', text: 'DM 168.10 for 41 tickets, or DM 4.10 each. Fare S: a single crate of freight.' },
  { id: 'tag', kind: 'Brass tag · scratched 29 Dec 1978', title: 'Empty, W. N.', text: 'Case 41/78, crate 17. “EMPTY”, signed W. N. This dates to 1978.' },
  { id: 'timetable', kind: 'Henriette · Corrected timetable', title: 'The arrival', text: 'Thu 11 Nov: arrival 22:35. Friday 09:00 crossed out. No entries about the load.' },
] as const;
export const WITNESS_CASES = [
  { id: 'weiss', title: 'The resignation', copy: 'White · authority', question: 'Does the name on the filed notice establish who signed it?', witness: 'rux', papers: ['notice'], correct: 'receipt', claims: [
    { id: 'signed', label: 'The copy proves Bodo signed the resignation.' },
    { id: 'forged', label: 'The porter proves somebody forged Bodo’s signature.' },
    { id: 'receipt', label: 'The folder arrived, but who actually signed is not established.' },
  ] },
  { id: 'gelb', title: 'The cargo', copy: 'Yellow · store', question: 'What does opening the crates establish about the declared cargo?', witness: 'matthes', papers: ['manifest', 'slip'], correct: 'one', claims: [
    { id: 'all-ice', label: 'All forty-one crates must have contained ice.' },
    { id: 'one', label: 'At least one crate declared as a lamp contained ice. The others cannot all be certified.' },
    { id: 'all-lamps', label: 'The written declaration proves that the shipment consisted of lamps.' },
  ] },
  { id: 'rosa', title: 'The passengers', copy: 'Pink · ship', question: 'What can be established about the forty-one names?', witness: 'boysen', papers: ['passengers', 'fare'], correct: 'cargo', claims: [
    { id: 'passengers', label: 'The list proves forty-one people travelled.' },
    { id: 'culprit', label: 'The captain knows who invented the names and why.' },
    { id: 'cargo', label: 'The captain counted crates, not passengers. The names are not evidence of travellers.' },
  ] },
] as const;
export type WitnessCaseId = typeof WITNESS_CASES[number]['id'];
/** The two-source proof is order independent. Equivalent corroborating papers
 * share a canonical proof class; unrelated records cannot substitute for them. */
export const witnessBasis = (id: WitnessCaseId, chosen: Iterable<string>): 'supported' | 'weak' => {
  const row = WITNESS_CASES.find(x => x.id === id)!;
  const pair = new Set(chosen);
  return pair.size === 2 && pair.has(row.witness) && row.papers.some(p => pair.has(p)) ? 'supported' : 'weak';
};

// Each pair is unordered: the player may select either evidence line first.
export const DELIVERY_FIELDS = [
  { id: 'datum', label: 'Date' }, { id: 'stueck', label: 'Contents' },
  { id: 'gewicht', label: 'Weight' }, { id: 'zustellung', label: 'Delivery' },
  { id: 'vermerk', label: 'Captain’s note' }, { id: 'name', label: 'Issued by' },
  { id: 'empfang', label: 'Received by' },
];
export const deliveryPair = (ids: Iterable<string>): string => [...ids].sort().join('-');
const pairs = DELIVERY_FIELDS.flatMap((f, i) => DELIVERY_FIELDS.slice(i + 1).map((g) => ({
  id: deliveryPair([f.id, g.id]), label: f.label + ' + ' + g.label,
})));

export const panels: Panel[] = [
  // ---------------------------------------------------------------- Bodo
  {
    id: 'durchschlag',
    title: 'In triplicate',
    intro: 'Three sheets, two of carbon paper, one pen. Put the stack in the order the leaflet asks for, then write.',
    room: 'k5-ratssaal',
    if: { all: ['b_amt', { is: 'bodo' }] },
    denied: [
      { if: { any: [{ is: 'mara' }, { is: 'ada' }] }, lines: ['Stacking forms and carbon paper is Bodo’s trade. I’ll leave it to him.'] },
      { if: '!b_amt', lines: ['The table is good to write on. But first I need the form from Rux.'] },
    ],
    fields: [
      { id: 'folge', label: 'Sheets from top to bottom', options: FOLGEN },
      { id: 'lage', label: 'Carbon paper', options: [{ id: 'dazwischen', label: 'one between each two sheets' }, { id: 'daneben', label: 'somewhere else' }] },
      { id: 'farbe', label: 'Ink side', options: [{ id: 'unten', label: 'down' }, { id: 'oben', label: 'up' }] },
    ],
    solution: { folge: 'weiss-gelb-rosa', lage: 'dazwischen', farbe: 'unten' },
    wrong: [
      { when: { lage: 'daneben' }, lines: [['bodo', 'One sheet of carbon paper goes between each two copies. Otherwise I’m only writing on the table.']] },
      { when: { farbe: 'oben' }, lines: [['bodo', 'The top page is perfect, and the bottom page is a very expensive blank sheet. The ink side has to face down.']] },
      { when: { folge: 'weiss-rosa-gelb' }, lines: [['bodo', 'It’s all legible, but pink is for the ship. And the ship always gets the bottom sheet.']] },
      { when: { folge: 'rosa-weiss-gelb' }, lines: [['bodo', 'Pink on top? That one is for the ship, and it belongs at the bottom.']] },
      { when: { folge: 'rosa-gelb-weiss' }, lines: [['bodo', 'That’s exactly upside down. White belongs on top and pink at the bottom.']] },
    ],
    otherwise: [['bodo', 'Yellow on top? White is the original, so white goes on top.']],
    done: 'b_satz',
    effects: [{ lose: 'k5-vordruck' }, { gain: 'k5-weiss', who: 'bodo' }, { gain: 'k5-gelb', who: 'bodo' }, { gain: 'k5-rosa', who: 'bodo' }],
    lines: [
      ['', '“Objection to the cancellation of Friday 12 November 1993.” Three times, and legible every time.'],
      ['bodo', 'White for the authority, yellow for the store, pink for the ship. Each copy needs a witness from its own house.'],
      ['bodo', 'There’s an empty section for that. Before I bother anybody, I’ll write in what each of them really saw, here at the table.'],
    ],
  },
  {
    id: 'abschnitte',
    title: 'Only what you saw',
    intro: 'The objection cannot turn suspicions into facts. For each disputed claim, pair a witness’s own observation with a relevant paper from our investigation, then write the narrowest conclusion they can sign. No guess about guilt belongs on these copies.',
    room: 'k5-ratssaal',
    if: { all: ['b_satz', { is: 'bodo' }] },
    denied: [
      { if: { any: [{ is: 'mara' }, { is: 'ada' }] }, lines: ['It’s Bodo’s objection. He should write in what the witnesses saw.'] },
      { if: '!b_satz', lines: ['First we need three copies to write on.'] },
    ],
    fields: WITNESS_CASES.flatMap(row => [
      { id: row.id, label: row.title, options: row.claims.map(x => ({ id: x.id, label: x.label })) },
      { id: `${row.id}_basis`, label: `${row.title}: evidence`, options: [{ id: 'supported', label: 'Relevant independent witness and paper' }, { id: 'weak', label: 'Insufficient evidence' }] },
    ]),
    solution: { weiss: 'receipt', weiss_basis: 'supported', gelb: 'one', gelb_basis: 'supported', rosa: 'cargo', rosa_basis: 'supported' },
    wrong: [
      { when: { weiss: 'signed' }, lines: [['bodo', 'A copy has a name, but a name is not an eyewitness to the signature.']] },
      { when: { weiss: 'forged' }, lines: [['bodo', 'Not seeing a signature is different from seeing a forgery. I will not accuse on that basis.']] },
      { when: { gelb: 'all-ice' }, lines: [['bodo', 'Two opened crates do not establish the contents of all forty-one.']] },
      { when: { gelb: 'all-lamps' }, lines: [['bodo', 'Written contents and the contents we saw are not the same thing.']] },
      { when: { rosa: 'passengers' }, lines: [['bodo', 'The list is a record of names, not an actual headcount.']] },
      { when: { rosa: 'culprit' }, lines: [['bodo', 'Seeing who was on the ship does not tell us who made the list.']] },
      { when: { weiss_basis: 'weak' }, lines: [['bodo', 'There should be both a firsthand account of the folder and the document whose signature we are questioning.']] },
      { when: { gelb_basis: 'weak' }, lines: [['bodo', 'The cargo claim needs a firsthand account of an opened crate and its declaration. The old empty tag is from another date.']] },
      { when: { rosa_basis: 'weak' }, lines: [['bodo', 'An arrival time says nothing about who was aboard. We need the actual count and a relevant record of the supposed passengers or their fares.']] },
    ],
    otherwise: [['bodo', 'One conclusion still goes beyond the observation and the paper that supports it.']],
    done: 'b_teile',
    lines: [
      ['bodo', 'The folder was received, but Rux didn’t witness the signature. We found ice in the opened crates, not all forty-one.'],
      ['bodo', 'And the captain counted cargo, not passengers. That will stand up at the hearing.'],
      ['bodo', 'Whether the Harbour Office knew about the lamps, none of them saw. We’ll ask that at the hearing.'],
    ],
  },
  // ---------------------------------------------------------------- Mara
  {
    id: 'schieber',
    title: 'Time slide',
    intro: 'Mara’s log counts Thursday on past midnight, the register counts Friday from 0. Slide Friday to where it belongs, then say where the parcel was at 00:15.',
    room: 'fundbuero',
    if: { all: ['m_schon', { is: 'mara' }] },
    denied: [
      { if: { any: [{ is: 'bodo' }, { is: 'ada' }] }, lines: ['“Parcel 41/78, delivered 12 Nov, 00:15.” Only Mara knows where the parcel was then.'] },
      { if: '!m_schon', lines: ['“Parcel 41/78, delivered 12 Nov, 00:15.” But I’ve got it here, so I’d better ask Miss Tidemann about that.'] },
    ],
    fields: [
      { id: 'stunde', label: 'Midnight is at', options: [23, 24, 25, 26, 27, 28, 29].map((h) => ({ id: String(h), label: `${h}:00` })) },
      { id: 'ort', label: 'Delivery log', options: [
        { id: 'platz', label: '23:47 to 24:10 – Harbour Square and lighthouse' },
        { id: 'weg', label: '24:10 to 24:20 – on the road, parcel in my bag' },
        { id: 'rathaus', label: '24:20 to 25:10 – Town Hall' },
        { id: 'faehre', label: '25:10 to 26:30 – Pier 2' },
        { id: 'halle', label: '26:30 to 27:25 – Fish Hall' },
      ] },
    ],
    solution: { stunde: '24', ort: 'weg' },
    wrong: [
      { when: { stunde: '23' }, lines: [['mara', 'Midnight at twenty-three? Then Friday would have begun an hour too early.']] },
      { when: { stunde: '29' }, lines: [['mara', 'Midnight at twenty-nine? Then it would be ten past one now, and the clock on the square says ten past six.']] },
      { when: { stunde: '24' }, lines: [['mara', 'The slide is right. So 00:15 is 24:15 in my log, and I only have to look that up.']] },
    ],
    otherwise: [['mara', 'The clock on the square says ten past six, and the Town Hall calls that 30:10. The slide has to agree with that.']],
    done: 'm_frei',
    lines: [
      ['mara', '00:15 is 24:15 in my log. I was on the road to the Town Hall then, with the parcel in my bag.'],
      ['tidemann', 'If there is a Friday, you were still on the road. If there isn’t one, it has no quarter past midnight either.'],
      ['mara', 'So the entry is wrong either way.'],
      ['', 'Miss Tidemann crosses it out, with a ruler.'],
      ['tidemann', 'Now you may deliver the parcel here at my counter. As soon as the Town Hall admits that Mr Klee is in charge of the case.'],
    ],
  },
  {
    id: 'blaetter',
    title: 'Fifteen pink sheets',
    intro: 'Pin the oldest sheet beside a later one. Compare the loading and unloading measurements, then mark the two entries needed to prove whether the lamps were ever delivered. Decide what Bodo can put before the hearing.',
    room: 'fundbuero',
    if: { all: ['m_offen', { is: 'bodo' }] },
    denied: [
      { if: { any: [{ is: 'mara' }, { is: 'ada' }] }, lines: ['They were sent to the person in charge of case 41/78. Bodo should be the one to read them.'] },
      { if: { any: [{ in: 'k5-hafenplatz' }, { in: 'k5-ratssaal' }] }, lines: ['I’ll read these at the counter in the Lost Property Office, sitting down, with a lamp.'] },
    ],
    fields: [
      { id: 'fahrt', label: 'Compare the two weight records', options: [
        { id: 'gleich', label: 'Exactly the same quantities loaded and unloaded on both trips.' },
        { id: 'verlust', label: 'Both unloading weights are lower, but the losses differ.' },
        { id: 'zunahme', label: 'One trip gained weight between loading and unloading.' },
      ] },
      { id: 'beleg', label: 'Two pieces of evidence for the handover', options: pairs },
      { id: 'schluss', label: 'Conclusion', options: [
        { id: 'kopie', label: 'The records show only a single voyage copied fifteen times.' },
        { id: 'offen', label: 'Repeated freight records, but no documented delivery of the lamps.' },
        { id: 'erledigt', label: 'The records document completed delivery of the lamps.' },
      ] },
    ],
    solution: { fahrt: 'verlust', beleg: 'empfang-zustellung', schluss: 'offen' },
    wrong: [
      { when: { fahrt: 'gleich' }, lines: [['bodo', 'Subtract the unloaded weight from the loaded weight on each sheet. Do the two differences really agree?']] },
      { when: { fahrt: 'zunahme' }, lines: [['bodo', 'Look at each pair of measurements in the order they were taken. Loading comes before unloading.']] },
      { when: { schluss: 'kopie' }, lines: [['bodo', 'A copy would repeat the same measurements. These sheets contain different figures, and the captain’s observations change with them.']] },
      { when: { schluss: 'erledigt' }, lines: [['bodo', 'A scheduled handover is not a completed handover. What would a real recipient have left on the paper?']] },
    ],
    otherwise: [['bodo', 'The freight figures describe the journey. For the handover, I need its promised status and an acknowledgement from a recipient.']],
    done: 'M',
    lines: [
      ['bodo', '“Delivery: tomorrow.” 1979, 1987, 1993, on every single sheet.'],
      ['tidemann', 'And who has signed under “Received by”?'],
      ['bodo', 'Nobody. In fifteen years not one person has signed for the lamps.'],
      ['tidemann', 'So for fifteen years they have been arriving tomorrow.'],
      ['bodo', 'And last night tomorrow was cancelled. After that nobody would ever have asked again.'],
      ['', 'At the bottom of each sheet there are two small initials. Bodo holds one up to the lamp and lowers it again.'],
      ['bodo', 'I’d rather ask about those at the hearing.'],
    ],
  },
];
