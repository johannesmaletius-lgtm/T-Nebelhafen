import type { Line, Panel } from '../../core/types';

const ANKUNFT = [{ id: 'frueh', label: 'too early' }, { id: 'punkt', label: 'eight sharp' }, { id: 'spaet', label: 'too late' }];
const BELEGE = [
  { id: 'kassette', label: 'Tape, Exhibit 1' },
  { id: 'stempel', label: 'NZ 4 stamp' },
  { id: 'rosa', label: 'Pink copies' },
  { id: 'quittung', label: 'Delivery receipt' },
];
const BEFUND = [
  { id: 'lampen', label: '41 navigation-aid lamps' },
  { id: 'leute', label: '41 people' },
  { id: 'dez78', label: 'Fri 29 Dec 1978' },
  { id: 'nov93', label: 'Thu 11 Nov 1993' },
  { id: 'kiste17', label: 'Crate 17 and its recovery note' },
  { id: 'liste', label: 'The passenger list' },
];
const SIGNALE = [{ id: 'licht', label: 'Lighthouse' }, { id: 'funk', label: 'Radio' }, { id: 'glocke', label: 'Town Hall bell' }, { id: 'anzeige', label: 'Official display' }];

interface Aussage {
  id: string;
  title: string;
  if?: string;
  denied: Line[];
  saetze: [string, string, string];
  /** What there is to say about the two true sentences; null for the false one. */
  stimmt: (Line | null)[];
  falsch: 0 | 1 | 2;
  beleg: string;
  daneben: Line;
  done: string;
  lines: Line[];
}
const aussage = (a: Aussage): Panel => ({
  id: a.id,
  title: a.title,
  intro: 'One of the three sentences isn’t true. Underline it and put the evidence next to it.',
  room: 'k5-ratssaal',
  ...(a.if ? { if: a.if, denied: [{ if: `!${a.if}`, lines: a.denied }] } : {}),
  fields: [
    { id: 'satz', label: 'Sentence', options: a.saetze.map((label, i) => ({ id: `s${i + 1}`, label })) },
    { id: 'beleg', label: 'Evidence', options: BELEGE },
  ],
  solution: { satz: `s${a.falsch + 1}`, beleg: a.beleg },
  wrong: a.stimmt.flatMap((l, i) => (l ? [{ when: { satz: `s${i + 1}` }, lines: [l] }] : [])),
  otherwise: [a.daneben],
  done: a.done,
  lines: a.lines,
});
const ONE_AT_A_TIME: Line[] = ['One at a time. Ms Sommer is still writing.'];

export const panels: Panel[] = [
  // ---------------------------------------------------------------- the hearing
  aussage({
    id: 'aussage1',
    title: 'First statement',
    denied: [],
    saetze: ['The cancellation of Friday was posted at 23:47.', 'It was not known at the Harbour Office before then.', 'Friday was then removed from the display.'],
    stimmt: [['bodo', '23:47 is correct. That’s when the notice was up. It’s still on my mind.'], null, ['mara', 'It was removed all right. Nobody’s arguing about that. That’s the whole problem.']],
    falsch: 1,
    beleg: 'kassette',
    daneben: ['sommer', 'I have my doubts about that sentence too. But this doesn’t tell me what the Harbour Office knew beforehand.'],
    done: 'F1',
    lines: [
      ['ada', 'This was received at 21:10. The sender identified itself as the Harbour Office. It announced a transfer for tomorrow.'],
      ['sommer', 'That contradicts the recorded sequence. Do we have the original?'],
      ['ada', 'Here. The receiver recorded the time independently.'],
      ['', 'Ms Sommer listens to the tape right to the end. Including the washing-up music.'],
      ['sommer', 'Two and a half hours earlier. Noted.'],
      ['quast', 'The work was carried out in a forward-looking manner.'],
    ],
  }),
  aussage({
    id: 'aussage2',
    title: 'Second statement',
    if: 'F1',
    denied: ONE_AT_A_TIME,
    saetze: ['Deliveries under 41/78 were closed with the NZ 4 stamp.', 'That stamp belonged to Department IV.', 'It was not used after the department closed in April.'],
    stimmt: [['mara', 'They were closed with it. I’ve been looking at that oval mark all night.'], ['bodo', 'Oval, double rim. That was ours. There’s nothing wrong with that sentence.'], null],
    falsch: 2,
    beleg: 'stempel',
    daneben: ['sommer', 'Yes, something is wrong there. And where has the stamp been since April?'],
    done: 'F2',
    lines: [
      ['bodo', 'NZ 4. It was used on this November’s entry, and the stamp was in your office.'],
      ['', 'A brief pause. Rux’s pencil waits.'],
      ['quast', 'The stamp was retained for older matters.'],
      ['sommer', 'Then it was retained and used. I’ll note that.'],
    ],
  }),
  aussage({
    id: 'aussage3',
    title: 'Third statement',
    if: 'F2',
    denied: ONE_AT_A_TIME,
    saetze: ['The white delivery notes no longer exist.', 'The yellow ones name Department IV as recipient.', 'There are no further copies of the completed delivery.'],
    stimmt: [['mara', 'They don’t. The stove in the Lost Property Office was warm all night.'], ['bodo', 'They really do say that. It’s the paper that was wrong, not this sentence.'], null],
    falsch: 2,
    beleg: 'rosa',
    daneben: ['sommer', 'White and yellow. I’m missing a colour. Do you have it?'],
    done: 'F3',
    lines: [
      ['mara', 'There are fifteen. We delivered them properly this morning.'],
      ['', 'Bodo lays fifteen pink sheets on the table. One for each year.'],
      ['bodo', 'Pink, the ship’s copy. In each one the actual delivery is still due tomorrow.'],
      ['bodo', 'And at the bottom there are two initials. H. Q.'],
      ['', 'Nobody says anything. Even the clock holds back.'],
      ['quast', 'Those are mine.'],
      ['sommer', 'Thank you. That’s the first sentence this morning with a person in it.'],
      ['sommer', 'I don’t want anyone’s theory for the moment. I want to know what the documents establish.'],
    ],
  }),
  {
    id: 'befund',
    title: 'What exactly was lost?',
    intro: 'Ms Sommer has three columns. Give her the thing, the day and the source. The other cards belong to the story that was told afterwards.',
    room: 'k5-ratssaal',
    if: 'F3',
    denied: [{ if: '!F3', lines: ['First the statements, then the findings.'] }],
    fields: [
      { id: 'was', label: 'What was lost?', options: BEFUND },
      { id: 'wann', label: 'When was it lost?', options: BEFUND },
      { id: 'womit', label: 'Which source shows it?', options: BEFUND },
    ],
    solution: { was: 'lampen', wann: 'dez78', womit: 'kiste17' },
    wrong: [
      { when: { was: 'leute' }, lines: [['sommer', 'Were forty-one people affected by this incident?'], ['ada', 'No. Forty-one names on a reused list. The captain confirmed a freight run.']] },
      { when: { womit: 'liste' }, lines: [['mara', 'The list only shows that somebody typed forty-one names off some cargo tags. What came up out of the water?']] },
      { when: { wann: 'nov93' }, lines: [['bodo', 'Yesterday it was only declared delivered. It had been gone for fifteen years by then.']] },
      { when: { was: 'kiste17' }, lines: [['sommer', 'One crate came back. That’s how we know. I’m asking what was in all of them.']] },
    ],
    otherwise: [['sommer', 'A thing, a day, a source. In that order, please.']],
    done: 'F4',
    lines: [
      ['sommer', 'Forty-one lamps, lost on 29 December 1978. Shown by the recovery note for crate 17.'],
      ['sommer', 'And nobody recorded it, because that afternoon did not officially take place.'],
      ['bodo', 'Which leaves R-118. The resignation with my signature on it.'],
      ['ada', 'Same coffee ring as W-19. Same torn corner. It’s a copy.'],
      ['bodo', 'I signed W-19 in 1987. For a new lamp. Not for a new life.'],
      ['quast', 'It was copied. I copied it.'],
      ['', 'Rux writes that down. In normal-sized letters.'],
      ['sommer', 'And what happened to the lamps, Dr Quast?'],
    ],
  },
  {
    id: 'verlustmeldung',
    title: 'Loss report',
    intro: 'Tap a line to change it. For once, every line should simply be true.',
    room: 'k5-ratssaal',
    if: { all: ['G', { is: 'bodo' }] },
    denied: [
      { if: { any: [{ is: 'mara' }, { is: 'ada' }] }, lines: ['A loss report. Bodo’s been waiting fifteen years to write this one.'] },
      { if: '!G', lines: ['One can only report a loss once somebody has said that there was one.'] },
    ],
    fields: [
      { id: 'zeichen', label: 'Reference', options: [{ id: 'r118', label: 'R-118' }, { id: 'w19', label: 'IV/87/W-19' }, { id: 'v4178', label: '41/78' }] },
      { id: 'vorfall', label: 'Original incident', options: [{ id: 'keiner', label: 'none on file' }, { id: 'nov93', label: '11 Nov 1993' }, { id: 'dez78', label: '29 Dec 1978' }] },
      { id: 'sache', label: 'What happened', options: [{ id: 'zugestellt', label: '41 lamps, delivered' }, { id: 'morgen', label: '41 lamps, delivery tomorrow' }, { id: 'verloren', label: '41 lamps, lost before receipt by Department IV' }] },
      { id: 'alt', label: 'Earlier “delivered” entries', options: [{ id: 'bleiben', label: 'remain valid' }, { id: 'geprueft', label: 'are under review' }, { id: 'zurueck', label: 'are withdrawn' }] },
      { id: 'heute', label: 'Loss officially recorded', options: [{ id: 'morgen', label: 'tomorrow' }, { id: 'don11', label: 'Thu 11 Nov 1993' }, { id: 'fre12', label: 'Fri 12 Nov 1993' }] },
    ],
    solution: { zeichen: 'v4178', vorfall: 'dez78', sache: 'verloren', alt: 'zurueck', heute: 'fre12' },
    wrong: [
      { when: { sache: 'zugestellt' }, lines: [['bodo', 'Delivered. That is exactly the word that got us here.']] },
      { when: { sache: 'morgen' }, lines: [['bodo', 'No. Not even once more.']] },
      { when: { heute: 'morgen' }, lines: [['mara', 'If you write “tomorrow” on that, I’m going home.']] },
      { when: { zeichen: 'r118' }, lines: [['bodo', 'R-118 is my resignation. I may be a loss, but not this one.']] },
      { when: { zeichen: 'w19' }, lines: [['bodo', 'W-19 was one lamp, in 1987. This is about the other forty-one.']] },
      { when: { vorfall: 'keiner' }, lines: [['sommer', 'There is one on file. Since a few minutes ago.']] },
      { when: { vorfall: 'nov93' }, lines: [['bodo', 'That’s when it was covered up. The ice broke fifteen years earlier.']] },
      { when: { alt: 'bleiben' }, lines: [['sommer', 'Something can’t be lost and delivered at the same time. Not on one sheet.']] },
      { when: { alt: 'geprueft' }, lines: [['bodo', 'They have been under review since 1985. I think we can finish that sentence.']] },
      { when: { heute: 'don11' }, lines: [['sommer', 'The display isn’t a witness. Please write down the day it really is.']] },
    ],
    otherwise: [['bodo', 'Nearly. One line is still being polite.']],
    done: 'L',
    lines: [
      ['bodo', 'There was a loss in 1978. We’ve got the date, the consignment and the person responsible. Let’s put it in the right column.'],
      ['sommer', 'Do you agree that the completed-delivery entries are incorrect, Dr Quast?'],
      ['quast', 'I do.'],
      ['', 'He signs. It takes him a moment to find the line for his own name.'],
      ['bodo', 'It’s five lines long. I thought it would be longer.'],
      ['quast', 'So did I. For fifteen years.'],
    ],
  },
  // ---------------------------------------------------------------- Mara
  {
    id: 'ansage',
    title: 'Three last notices',
    intro: 'Three people need to know when it’s really Friday. Who will notice which signal? One of these won’t help anybody.',
    room: 'k5-ratssaal',
    if: { all: ['n_schenk', 'n_matthes', 'n_boysen', { is: 'mara' }] },
    denied: [
      { if: { any: [{ is: 'bodo' }, { is: 'ada' }] }, lines: ['Mara has been round to see them. She knows who notices what.'] },
      { if: { any: ['!n_schenk', '!n_matthes', '!n_boysen'] }, lines: ['I can’t write that yet. I should ask Schenk, Matthes and Captain Boysen first how they’d notice that it’s eight.'] },
    ],
    fields: [
      { id: 'schenk', label: 'Schenk, in the lantern room', options: SIGNALE },
      { id: 'matthes', label: 'Hilke Matthes, at the stall', options: SIGNALE },
      { id: 'boysen', label: 'Captain Boysen, on the quay', options: SIGNALE },
    ],
    solution: { schenk: 'licht', matthes: 'funk', boysen: 'glocke' },
    wrong: [
      ...(['schenk', 'matthes', 'boysen'] as const).map((who) => ({ when: { [who]: 'anzeige' }, lines: [['mara', 'The official display? That’s the one thing in town nobody’s been able to rely on since midnight.']] as Line[] })),
      { when: { schenk: 'licht' }, lines: [['mara', 'Schenk and the light, that’s right. Now who can’t hear anything over that generator?']] },
      { when: { matthes: 'funk' }, lines: [['mara', 'Matthes and her radio, that’s right. The other two are the wrong way round.']] },
      { when: { boysen: 'glocke' }, lines: [['mara', 'The bell for the captain, that’s right. The other two are the wrong way round.']] },
    ],
    otherwise: [['mara', 'They’d all three be waiting for the wrong thing. What did they tell me?']],
    done: 'N',
    lines: [
      ['mara', 'Light for Schenk, radio for Matthes, bell for the captain.'],
      ['', 'Mara pins up the third sheet and looks into her bag. Then she turns it upside down.'],
      ['mara', 'Empty. I don’t think I’ve ever seen the bottom of it before.'],
    ],
  },
  // ---------------------------------------------------------------- Ada
  {
    id: 'tagesrad',
    title: 'Day wheel',
    intro: 'The small wheel drives the big one. When the big one has turned once, the weekday plate drops. The plaque on the frame says how often that should happen.',
    room: 'k5-uhrenboden',
    if: { is: 'ada' },
    denied: [{ if: { any: [{ is: 'mara' }, { is: 'bodo' }] }, lines: ['Everything in there meshes with everything else. I’d rather not put my hand in. Ada?'] }],
    fields: [{ id: 'rad', label: 'Day wheel', options: [20, 24, 30, 32].map((z) => ({ id: `z${z}`, label: `${z} teeth` })) }],
    solution: { rad: 'z24' },
    wrong: [
      { when: { rad: 'z20' }, lines: [['ada', 'The day ends at twenty hundred. There’d be a majority for that. It’s still wrong.']] },
      { when: { rad: 'z30' }, lines: [['ada', 'Thirty hours. The plate would drop at six in the morning. Just missed is also a different day.']] },
      { when: { rad: 'z32' }, lines: [['ada', 'That’s how it was installed. Thursday lasts until 32:00. That’s eight o’clock on Friday morning.']] },
    ],
    otherwise: [['ada', 'Count the teeth. That’s all there is to it.']],
    done: 'a_rad',
    lines: [
      ['', 'The wheel with twenty-four teeth runs as if it had never been away.'],
      ['ada', 'Eight teeth too many, and the whole town had a Thursday until breakfast.'],
      ['ada', 'Filed clean, oiled properly. Lovely work. Unfortunately.'],
      ['ada', 'It won’t engage until the signal comes. Otherwise Thursday’s over before the hearing is.'],
    ],
  },
  {
    id: 'zeit',
    title: 'Eight sharp',
    intro: 'Light, radio and bell each take a different time to get going. Pull every trigger far enough forward for all three to arrive together.',
    room: 'k5-laterne',
    if: { all: [{ is: 'ada' }, { any: ['a_glocke', { mode: 'entspannt' }] }] },
    denied: [
      { if: { any: [{ is: 'mara' }, { is: 'bodo' }] }, lines: ['Three levers, three colours. That’s Ada’s department.'] },
      { if: '!a_glocke', lines: ['Lamp 4 seconds, transmitter 2 seconds. That’s on the desk. For the bell it says: “see there”.', '“There” means the clock loft in the Town Hall. That’s where it hangs.'] },
    ],
    fields: [
      { id: 'licht', label: 'Lighthouse', options: ANKUNFT },
      { id: 'funk', label: 'Radio', options: ANKUNFT },
      { id: 'glocke', label: 'Town Hall bell', options: ANKUNFT },
    ],
    solution: { licht: 'punkt', funk: 'punkt', glocke: 'punkt' },
    wrong: [
      { when: { licht: 'spaet', funk: 'spaet', glocke: 'spaet' }, lines: [['ada', 'Everything’s late. If it takes long, it has to start early.']] },
      { when: { licht: 'punkt', funk: 'punkt' }, lines: [['ada', 'Light and radio are spot on. The bell’s still out of step.']] },
      { when: { licht: 'punkt', glocke: 'punkt' }, lines: [['ada', 'Light and bell are spot on. The radio isn’t yet.']] },
      { when: { funk: 'punkt', glocke: 'punkt' }, lines: [['ada', 'Radio and bell are spot on. The light isn’t yet.']] },
    ],
    otherwise: [['ada', 'The marks show what arrives when. All three have to land on the line.']],
    done: 'a_zeit',
    effects: [{ gain: 'k5-taste', who: 'ada' }],
    lines: [
      ['ada', 'Four, two, seven. Three triggers, one moment.'],
      ['schenk', 'One man used to do that by himself. He had to run very fast.'],
      ['ada', 'I’ll put everything on the remote key. It’ll reach as far as the council chamber.'],
    ],
  },
];
