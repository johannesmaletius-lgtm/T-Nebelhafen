import type { Panel } from '../../core/types';

const ANKUNFT = [{ id: 'frueh', label: 'too early' }, { id: 'punkt', label: 'eight sharp' }, { id: 'spaet', label: 'too late' }];

export const panels: Panel[] = [
  // ---------------------------------------------------------------- the hearing
  {
    id: 'aussage1',
    title: 'First statement',
    intro: 'One of these three sentences isn’t true. Pick it, and pick the thing that proves it.',
    room: 'k5-ratssaal',
    fields: [
      { id: 'satz', label: 'Sentence', options: [
        { id: 's1', label: 'The notice that cancels Friday went up at 23:47 on Thursday.' },
        { id: 's2', label: 'Before that, the Harbour Office had no plans for case 41/78.' },
        { id: 's3', label: 'Since then, the official clock has stayed on Thursday.' },
      ] },
      { id: 'beleg', label: 'Evidence', options: [
        { id: 'kassette', label: 'Tape, Exhibit 1' },
        { id: 'stempel', label: 'NZ 4 stamp' },
        { id: 'rosa', label: 'Pink copies' },
        { id: 'quittung', label: 'Delivery receipt' },
      ] },
    ],
    solution: { satz: 's2', beleg: 'kassette' },
    wrong: [
      { when: { satz: 's1' }, lines: [['bodo', 'That one is true. I read the notice myself, and 23:47 was written on it.']] },
      { when: { satz: 's3' }, lines: [['mara', 'That one is true. It has been Thursday all night, that’s the whole problem.']] },
    ],
    otherwise: [['sommer', 'I have my doubts about that sentence too. But this doesn’t show me what the Harbour Office was planning.']],
    done: 'F1',
    lines: [
      ['ada', 'This is a radio message from the Harbour Office. My receiver logged it on Thursday at 21:10: “Friday, transfer”.'],
      ['sommer', 'Transfer of what?'],
      ['bodo', 'Of case 41/78. On Friday it was to be handed to my old department, which closed in April.'],
      ['ada', 'So nobody would have been there to ask what was in the crates.'],
      ['', 'Ms Sommer listens to the tape right to the end. There’s half a song about washing-up on it as well.'],
      ['sommer', 'So the Harbour Office had plans, two and a half hours before the notice. I’ll write that down.'],
      ['quast', 'The work was carried out in a forward-looking manner.'],
    ],
  },
  {
    id: 'verlustmeldung',
    title: 'Loss report',
    intro: 'Tap a line to change it. For once, every line should simply be true.',
    room: 'k5-ratssaal',
    if: { all: ['G', { is: 'bodo' }] },
    denied: [
      { if: { any: [{ is: 'mara' }, { is: 'ada' }] }, lines: ['The loss report is Bodo’s to write. He’s been waiting fifteen years for it.'] },
      { if: '!G', lines: ['One can only report a loss when somebody has admitted that there was one.'] },
    ],
    fields: [
      { id: 'zeichen', label: 'Reference', options: [{ id: 'r118', label: 'R-118' }, { id: 'w19', label: 'IV/87/W-19' }, { id: 'v4178', label: '41/78' }] },
      { id: 'vorfall', label: 'Original incident', options: [{ id: 'keiner', label: 'none on file' }, { id: 'nov93', label: '11 Nov 1993' }, { id: 'dez78', label: '29 Dec 1978' }] },
      { id: 'sache', label: 'What happened', options: [{ id: 'zugestellt', label: '41 lamps, delivered' }, { id: 'morgen', label: '41 lamps, delivery tomorrow' }, { id: 'verloren', label: '41 lamps, lost before receipt by Department IV' }] },
      { id: 'alt', label: 'Older entries saying “delivered”', options: [{ id: 'bleiben', label: 'remain valid' }, { id: 'geprueft', label: 'are under review' }, { id: 'zurueck', label: 'are withdrawn' }] },
      { id: 'heute', label: 'Loss officially recorded', options: [{ id: 'morgen', label: 'tomorrow' }, { id: 'don11', label: 'Thu 11 Nov 1993' }, { id: 'fre12', label: 'Fri 12 Nov 1993' }] },
    ],
    solution: { zeichen: 'v4178', vorfall: 'dez78', sache: 'verloren', alt: 'zurueck', heute: 'fre12' },
    wrong: [
      { when: { sache: 'zugestellt' }, lines: [['bodo', '“Delivered” is exactly the word that got us here. They were lost.']] },
      { when: { sache: 'morgen' }, lines: [['bodo', '“Tomorrow” is what it has said for fifteen years. Not even once more.']] },
      { when: { heute: 'morgen' }, lines: [['mara', 'If you write “tomorrow” on that, I’m going home.']] },
      { when: { zeichen: 'r118' }, lines: [['bodo', 'R-118 is the number of my resignation. I may be a loss, but not this one.']] },
      { when: { zeichen: 'w19' }, lines: [['bodo', 'W-19 is the request that my signature was copied from. That was one lamp, and this is about the other forty-one.']] },
      { when: { vorfall: 'keiner' }, lines: [['sommer', 'There is one on file, since a few minutes ago. The lamps were lost on 29 December 1978.']] },
      { when: { vorfall: 'nov93' }, lines: [['bodo', 'On Thursday it was only covered up. The ice broke fifteen years earlier.']] },
      { when: { alt: 'bleiben' }, lines: [['sommer', 'Something can’t be lost and delivered at the same time. At least not on one sheet.']] },
      { when: { alt: 'geprueft' }, lines: [['bodo', 'They have been under review for years. I think we can finish that sentence.']] },
      { when: { heute: 'don11' }, lines: [['sommer', 'That’s only what the clock on the wall says. Please write down the day it really is.']] },
    ],
    otherwise: [['bodo', 'Nearly. One line is still being polite instead of true.']],
    done: 'L',
    lines: [
      ['bodo', 'Forty-one lamps, lost in 1978. Now it’s on paper, and it’s true.'],
      ['sommer', 'Do you agree that the entries saying “delivered” were wrong, Dr Quast?'],
      ['quast', 'I do.'],
      ['', 'He signs. It takes him a moment to find the line for his own name.'],
      ['bodo', 'It’s five lines long. I thought it would be longer.'],
      ['quast', 'So did I. For fifteen years.'],
      ['sommer', 'It arrives a little late, so it needs the stamp for late deliveries. That’s your part, Mr Klee.'],
    ],
  },
  // ---------------------------------------------------------------- Ada
  {
    id: 'tagesrad',
    title: 'Day wheel',
    intro: 'The hour wheel drives the date movement. Pick a day wheel and how it is coupled, then turn the crank and watch. The plaque on the frame says what the movement has to do.',
    room: 'k5-uhrenboden',
    if: { is: 'ada' },
    denied: [{ if: { any: [{ is: 'mara' }, { is: 'bodo' }] }, lines: ['The clockwork, and everything in it meshes with everything else. Ada should do that, she’d get her hand back.'] }],
    fields: [
      { id: 'rad', label: 'Day wheel', options: [12, 24, 32, 48].map((z) => ({ id: `z${z}`, label: `${z} teeth` })) },
      { id: 'kupplung', label: 'Coupling', options: [
        { id: 'direkt', label: 'Meshed directly' },
        { id: 'zwischen', label: 'Through an idler wheel' },
        { id: 'vorgelege', label: 'Through a 2:1 reduction' },
      ] },
    ],
    solution: { rad: 'z24', kupplung: 'direkt' },
    wrong: [
      { when: { kupplung: 'zwischen' }, lines: [['ada', 'The wheel runs the same way as the hour wheel. The pawl just rattles and no plate ever drops.']] },
      { when: { kupplung: 'vorgelege' }, lines: [['ada', 'Half as fast, and the same way round as the hour wheel. The pawl won’t take it.']] },
      { when: { rad: 'z12' }, lines: [['ada', 'A new day every twelve hours. Lunch would be tomorrow.']] },
      { when: { rad: 'z32' }, lines: [['ada', 'That’s what somebody fitted. Thursday lasts until eight on Friday morning.']] },
      { when: { rad: 'z48' }, lines: [['ada', 'Two days to a day. The Town Hall would love it.']] },
    ],
    otherwise: [['ada', 'The plate has to drop at midnight, and the pawl has to catch.']],
    done: 'a_rad',
    lines: [
      ['', 'Twenty-four teeth, meshed directly. The pawl clicks and the plate drops at midnight.'],
      ['ada', 'The one in there had eight teeth too many. That’s why the whole town has had Thursday until breakfast.'],
      ['ada', 'I’ll keep it disengaged until we send the signal. Otherwise Thursday is over before the hearing is.'],
      ['ada', 'Now the clock can change the day. It only needs a FRIDAY plate to change to.'],
    ],
  },
  {
    id: 'zeit',
    title: 'Eight sharp',
    intro: 'Light, radio and bell each take a different time to get going. Pull every trigger far enough forward for all three to arrive together.',
    room: 'k5-laterne',
    if: { all: [{ is: 'ada' }, { any: ['a_glocke', { mode: 'entspannt' }] }] },
    denied: [
      { if: { any: [{ is: 'mara' }, { is: 'bodo' }] }, lines: ['A desk with three triggers, for light, radio and bell. That’s Ada’s department.'] },
      { if: '!a_glocke', lines: ['The desk says how long everything takes to start: lamp 4 seconds, transmitter 2 seconds. For the bell it only says “see nameplate”.', 'That must be next to the bell, up in the clock loft of the Town Hall.'] },
    ],
    fields: [
      { id: 'licht', label: 'Lighthouse', options: ANKUNFT },
      { id: 'funk', label: 'Radio', options: ANKUNFT },
      { id: 'glocke', label: 'Town Hall bell', options: ANKUNFT },
    ],
    solution: { licht: 'punkt', funk: 'punkt', glocke: 'punkt' },
    wrong: [
      { when: { licht: 'spaet', funk: 'spaet', glocke: 'spaet' }, lines: [['ada', 'Everything’s late. Whatever takes long has to start early.']] },
      { when: { licht: 'punkt', funk: 'punkt' }, lines: [['ada', 'Light and radio are spot on. The bell’s still out of step.']] },
      { when: { licht: 'punkt', glocke: 'punkt' }, lines: [['ada', 'Light and bell are spot on. The radio isn’t yet.']] },
      { when: { funk: 'punkt', glocke: 'punkt' }, lines: [['ada', 'Radio and bell are spot on. The light isn’t yet.']] },
    ],
    otherwise: [['ada', 'The marks show when each of them arrives. All three have to land on the line.']],
    done: 'a_zeit',
    // The test shows that the bell has no clapper, also to whoever hasn't been up in the clock loft yet (relaxed).
    effects: [{ gain: 'k5-taste', who: 'ada' }, { set: 'a_glocke' }],
    lines: [
      ['ada', 'Four, two and seven seconds before eight. Three triggers, and it all arrives in one moment.'],
      ['schenk', 'One man used to do that by himself. He had to run very fast.'],
      ['ada', 'I’ll put all of it on one remote key. It reaches as far as the council chamber.'],
      ['', 'She tries it, very briefly. The lamp works and the transmitter works, but there isn’t a sound from the bell.'],
      ['ada', 'It swings, but it can’t strike, because its clapper is missing. Without a clapper the captain won’t notice a thing.'],
    ],
  },
];
