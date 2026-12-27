import type { Panel } from '../../core/types';

const FOLGEN = [['weiss', 'gelb', 'rosa'], ['weiss', 'rosa', 'gelb'], ['gelb', 'weiss', 'rosa'], ['gelb', 'rosa', 'weiss'], ['rosa', 'weiss', 'gelb'], ['rosa', 'gelb', 'weiss']]
  .map((f) => ({ id: f.join('-'), label: f.map((x) => ({ weiss: 'White', gelb: 'Yellow', rosa: 'Pink' })[x]).join(', ') }));
const TEILE = [
  { id: 'mappe', label: 'The resignation came in a blue folder. The porter did not see it signed.' },
  { id: 'kisten', label: 'Forty-one sealed crates came into the store. The one we opened contained ice.' },
  { id: 'fahrt', label: 'The Henriette tied up at 22:35 with forty-one crates and no passengers.' },
  { id: 'wusste', label: 'The Harbour Office knew all along that the lamps were gone.' },
];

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
    intro: 'Each copy has room for one sentence. Give every witness what they saw with their own eyes; one sentence is left over.',
    room: 'k5-ratssaal',
    if: { all: ['b_satz', { is: 'bodo' }] },
    denied: [
      { if: { any: [{ is: 'mara' }, { is: 'ada' }] }, lines: ['It’s Bodo’s objection. He should write in what the witnesses saw.'] },
      { if: '!b_satz', lines: ['First we need three copies to write on.'] },
    ],
    fields: [
      { id: 'weiss', label: 'White copy · Authority · Alwin Rux, porter', options: TEILE },
      { id: 'gelb', label: 'Yellow copy · Store · Hilke Matthes, fish hall', options: TEILE },
      { id: 'rosa', label: 'Pink copy · Ship · Swantje Boysen, captain', options: TEILE },
    ],
    solution: { weiss: 'mappe', gelb: 'kisten', rosa: 'fahrt' },
    wrong: [
      { when: { weiss: 'wusste' }, lines: [['bodo', 'Mr Rux was at his desk. He can’t have seen what the Harbour Office knew.']] },
      { when: { gelb: 'wusste' }, lines: [['bodo', 'Mrs Matthes saw crates. She can’t have seen what the Harbour Office knew.']] },
      { when: { rosa: 'wusste' }, lines: [['bodo', 'The captain may well think so, and loudly. But she didn’t see it.']] },
      { when: { weiss: 'mappe' }, lines: [['bodo', 'The porter’s sentence is right. The other two have each other’s.']] },
      { when: { gelb: 'kisten' }, lines: [['bodo', 'The store is right. But who saw the folder arrive, and who saw the ship arrive?']] },
      { when: { rosa: 'fahrt' }, lines: [['bodo', 'The voyage is right. Now who was at the desk, and who was in the store?']] },
    ],
    otherwise: [['bodo', 'They’d all be signing for somebody else’s evening. Rux was at the desk, Matthes in the store, Boysen on the ship.']],
    done: 'b_teile',
    lines: [
      ['bodo', 'Rux saw the folder, Matthes the crates, Boysen the voyage. They can sign that with a clear conscience.'],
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
