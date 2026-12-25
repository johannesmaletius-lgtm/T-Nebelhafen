import type { CharId, Condition, Content, Line, Rule } from '../../core/types';
import { dialogues } from './dialogues';
import { combine, fallbacks, handover } from './lines';
import { BODO_RUFEN, JUERGENS_SIGNS, READY, TIDEMANN_SIGNS, panels } from './panels';
import { rooms } from './rooms';

// Flags: a_ Bodo · b_/B Ada · c_/C Mara · d_ the two offices check · D objection recorded · E end.

const look = (id: string, on: string, doc: string, c?: Condition, lines?: Line[], item?: string): Rule =>
  ({ id, verb: 'ansehen', on, doc, ...(c ? { if: c } : {}), ...(lines ? { lines } : {}), ...(item ? { item } : {}) });
/** First look: the document. Once it has been read and the puzzle is open, looking again opens the puzzle. */
const study = (id: string, on: string, doc: string, panel: string, ready: string, who: CharId, done: string, c?: Condition): Rule[] => [
  { id: `${id}_weiter`, verb: 'ansehen', on, panel, if: { all: [ready, { is: who }, `~sah_${id}`, `!${done}`] } },
  { id: `${id}_lesen`, verb: 'ansehen', on, doc, effects: [{ set: `~sah_${id}` }], ...(c ? { if: c } : {}) },
];
/** Working on something opens its puzzle, or says what is still missing. */
const work = (id: string, on: string, panel: string, c?: Condition, verbs: Rule['verb'][] = ['benutzen']): Rule[] =>
  verbs.map((verb) => ({ id: `${id}_${verb}`, verb, on, panel, ...(c ? { if: c } : {}) }));

const PAPERS_CLOSED: Line[] = ['Two sheets of paper, face down. One of them must be the resignation.', ['juergens', 'I may only show those to the person they’re about. Mr Klee has to ask me himself.']];
const LAMP_FULL: Condition = { all: ['b_l1', 'b_l2'] };
const sheets = (item: string, mine: string, other: string, text: Line[]): Rule[] => [
  { id: `licht_${item}_auf`, verb: 'benutzen', on: 'leselampe', item, if: { all: ['b_glas', other, { is: 'ada' }] }, effects: [{ set: mine }, { lose: item }], lines: text, panel: 'p5_light' },
  { id: `licht_${item}_voll`, verb: 'benutzen', on: 'leselampe', item, if: { all: ['b_glas', other] }, effects: [{ set: mine }, { lose: item }], lines: [...text, 'Now both sheets are there. Ada has the best eye for lining them up.'] },
  { id: `licht_${item}`, verb: 'benutzen', on: 'leselampe', item, if: 'b_glas', effects: [{ set: mine }, { lose: item }], lines: text },
  { id: `licht_${item}_heiss`, verb: 'benutzen', on: 'leselampe', item, lines: ['Better not. The paper would lie on the hot bulb, so it needs something flat and clear in between.'] },
];
const CAT_MOVES: Line[] = [
  ['', 'The cat lifts his head. He gets up, stretches, walks over and curls up on the warm blanket.'],
  'And there’s the register. Now Mara can write her extract.',
];

const rules: Rule[] = [
  // ---------------------------------------------------------------- Lobby
  look('rota', 'rota', 'rota', undefined, [['', 'According to this sheet it’s still Thursday, and will be until somebody says otherwise.']]),

  // ---------------------------------------------------------------- Personnel
  ...study('p118', 'p118', 'p118', 'p5_papers', 'a_akten', 'bodo', 'a_papers', 'a_akten'),
  ...study('r118', 'r118', 'r118', 'p5_papers', 'a_akten', 'bodo', 'a_papers', 'a_akten'),
  { id: 'p118_zu', verb: 'ansehen', on: 'p118', lines: PAPERS_CLOSED },
  { id: 'r118_zu', verb: 'ansehen', on: 'r118', lines: PAPERS_CLOSED },
  { id: 'r118_einspruch', verb: 'benutzen', on: 'r118', if: { all: [...READY.all, '!D'] }, panel: 'p5_bundle' },
  ...work('p118', 'p118', 'p5_papers'),
  ...work('r118', 'r118', 'p5_papers'),
  { id: 'p118_mit', verb: 'benutzen', on: 'p118', item: 'k5-r118', panel: 'p5_papers' },
  ...study('notiz', 'notizwand', 'minuten', 'p5_order', 'c_reg', 'mara', 'c_zeit'),
  ...work('notiz', 'notizwand', 'p5_order'),
  { id: 'tel_ende', verb: 'benutzen', on: 'telefon', if: { all: ['D', '!E'] }, effects: [{ goto: 'personalamt', who: 'all' }, { set: 'E' }],
    lines: [
      ['tidemann', 'Tidemann, Lost Property. I hear the resignation is on hold until Thursday ends.'],
      'Yes. And we don’t know who decides when that is.',
      ['tidemann', 'Then ask Edda Böhm. She used to look after the relay, the machine that sends the time to every clock in town.'],
      ['ada', 'So if somebody stopped Thursday from ending, she’d know how it’s done.'],
      ['mara', 'Will she talk to us at half past three in the morning?'],
      ['bodo', 'She was a technician. She’ll only ask why we didn’t come sooner.'],
      ['juergens', 'Mr Klee, one more thing. Until there’s been a hearing, please don’t sign for anything.'],
      ['bodo', 'I won’t. Not even with a full stop.'],
    ] },
  { id: 'tel_ab', verb: 'ansehen', on: 'telefon', if: { all: ['D', '!E'] }, lines: ['The telephone is ringing, and Mrs Jürgens is still writing. One of us should answer it.'] },
  { id: 'tel_an', verb: 'ansehen', on: 'telefon', lines: ['The office telephone. We don’t need to ring anyone, everybody we want to ask is a short walk away.'] },
  { id: 'tel_nein', verb: 'benutzen', on: 'telefon', lines: [['juergens', 'Please leave the line free. Whoever you want to ask tonight, they’re a short walk away.']] },

  // The frame is lent, and the glass is what counts: Ada levers it out with the steel strip from W-19.
  { id: 'bild_weg', verb: 'ansehen', on: 'bild', if: 'b_rahmen', lines: ['Mrs Jürgens’s landscape, leaning there without its frame. She’ll get it back.'] },
  { id: 'bild_an', verb: 'ansehen', on: 'bild', lines: ['A small landscape in a brass frame. The glass in front of it is so clean you hardly notice it.'] },
  ...(['nehmen', 'benutzen'] as const).flatMap((verb): Rule[] => [
    { id: `bild_fertig_${verb}`, verb, on: 'bild', if: 'b_rahmen', lines: ['We’ve got the frame already. The picture stays with Mrs Jürgens.'] },
    { id: `bild_${verb}`, verb, on: 'bild', if: { all: ['b_w19', { is: 'ada' }] }, effects: [{ set: 'b_rahmen' }, { gain: 'k5-rahmen', who: 'ada' }], lines: [
      ['ada', 'Mrs Jürgens, may I borrow this frame? I need to shine a light through two papers.'],
      ['juergens', 'That’s my sister’s view of the lighthouse. The picture stays here, but you may borrow the frame.'],
      ['', 'She slides the picture out from the top. The glass stays in, held by four bent pins.'],
    ] },
    { id: `bild_wer_${verb}`, verb, on: 'bild', if: 'b_w19', lines: [['juergens', 'That’s a private picture. What do you need it for?'], 'Ada could explain that better. She’s the one who wants to compare the papers.'] },
    { id: `bild_nein_${verb}`, verb, on: 'bild', lines: [['juergens', 'Please leave that where it is. It’s my own, and it has nothing to do with Mr Klee.']] },
  ]),
  { id: 'glas_raus', verb: 'benutzen', on: 'k5-rahmen', item: 'k5-streifen', effects: [{ lose: 'k5-rahmen' }, { lose: 'k5-streifen' }, { gain: 'k5-glas' }], lines: [
    ['', 'The steel strip fits under the bent pins. One after the other they give way, and the glass slides out.'],
    'A clear, flat piece of glass, and it doesn’t mind heat. That’s what the lamp was missing.',
  ] },

  // ---------------------------------------------------------------- Records
  look('guide', 'karussell', 'leitfaden'),
  { id: 'glas_lampe', verb: 'benutzen', on: 'leselampe', item: 'k5-glas', effects: [{ set: 'b_glas' }, { lose: 'k5-glas' }], lines: [
    ['', 'The shade tips right over, and the lamp shines at the ceiling. The glass lies across it like a small table.'],
    'Light from below, and nothing gets burnt. Now the two papers can go on top.',
  ] },
  { id: 'rad_fertig', verb: 'benutzen', on: 'karussell', if: 'b_w19', lines: ['We’ve got W-19, the paper we were looking for. We don’t need the wheel again.'] },
  ...work('rad', 'karussell', 'p5_index'),
  { id: 'mappe_c', verb: 'ansehen', on: 'mappe', doc: 'mappe', if: { all: ['c_zeit', '!C'] }, effects: [{ set: 'C' }], lines: [
    ['', 'The folder says: only the custodian may sign. The council minutes name him: Bodo Klee, until the case is closed.'],
    'So the resignation is the only paper that stands between the parcel and a signature.',
  ] },
  look('mappe_an', 'mappe', 'mappe', '!c_zeit', ['The custodian’s name is in the council minutes. They hang on the notice board in Personnel.']),
  look('mappe_da', 'mappe', 'mappe'),
  ...sheets('k5-w19', 'b_l1', 'b_l2', [['', 'W-19, the lamp request, goes on the lamp. The light shines right through the paper.']]),
  ...sheets('k5-r118', 'b_l2', 'b_l1', [['', 'The copy of the resignation goes on the lamp. The paper is thin enough to see through.']]),
  { id: 'licht_fertig', verb: 'ansehen', on: 'leselampe', if: 'B', lines: ['The two sheets on the lamp, with one coffee ring between them. That’s what we have to show Mrs Jürgens and Miss Tidemann.'] },
  { id: 'licht_zu', verb: 'benutzen', on: 'leselampe', if: 'B', lines: ['We’ve compared the signatures already. Now two offices have to check the result.'] },
  ...work('licht', 'leselampe', 'p5_light', LAMP_FULL, ['ansehen', 'benutzen']),
  { id: 'licht_glas', verb: 'ansehen', on: 'leselampe', if: 'b_glas', lines: ['The lamp shines up through the glass. The lamp request and the resignation belong on top, one over the other.'] },
  { id: 'licht_an', verb: 'ansehen', on: 'leselampe', lines: ['A strong reading lamp, and its shade tips right over. Then it would shine upwards, but there’s nothing over the hot bulb to lay a paper on.'] },
  ...work('licht_leer', 'leselampe', 'p5_light'),

  // ---------------------------------------------------------------- Lost Property
  { id: 'ausgang_kater', verb: 'ansehen', on: 'ausgang', if: '!c_kater', lines: ['The outgoing register. It says who was given which paper, but the cat is asleep on top of it.', ['tidemann', 'Don’t lift him. Last time he held on with his claws, and half of August was gone.']] },
  ...study('ausgang', 'ausgang', 'ausgang', 'p5_register', 'c_kater', 'mara', 'c_reg'),
  ...work('ausgang', 'ausgang', 'p5_register'),
  { id: 'klingel', verb: 'benutzen', on: 'klingel', lines: [['', 'Ping.'], ['tidemann', 'Yes, I can see you. What would you like to know?']] },
  { id: 'kater_an', verb: 'reden', on: 'kater', lines: ['“Would you mind?” He opens one eye and closes it again. Asking nicely won’t do it.'] },
  ...(['nehmen', 'benutzen'] as const).map((verb): Rule => ({ id: `kater_${verb}`, verb, on: 'kater', lines: [['', 'He purrs, and digs his claws into the register cards.'], ['tidemann', 'Leave him, please. He’ll go by himself when he finds a warmer place.']] })),
  { id: 'kater_lass', verb: 'nehmen', on: 'kater_sessel', lines: ['No, we’ll leave him where he is. It took enough trouble to get him there.'] },
  // Blanket from the cold armchair, warmed at the stove, back on the armchair. The cat follows the warmth.
  { id: 'decke_fertig', verb: 'nehmen', on: 'sessel', if: 'c_kater', lines: ['The blanket is taken. By the cat.'] },
  { id: 'decke_da', verb: 'nehmen', on: 'sessel', if: { any: [{ has: 'k5-plaid', who: 'any' }, { has: 'k5-decke', who: 'any' }] }, lines: ['We’ve already taken one of the blankets. One is enough.'] },
  { id: 'decke_nehmen', verb: 'nehmen', on: 'sessel', if: 'c_kopie', effects: [{ gain: 'k5-plaid' }], lines: ['I’ll take one of the blankets. Thick wool, but cold from the draught.'] },
  { id: 'decke_noch', verb: 'nehmen', on: 'sessel', lines: ['A woollen blanket, but none of us is cold yet. First we should ask Miss Tidemann about Bodo’s papers.'] },
  { id: 'decke_ofen', verb: 'benutzen', on: 'ofen', item: 'k5-plaid', effects: [{ lose: 'k5-plaid' }, { gain: 'k5-decke' }], lines: [['', 'A minute against the stove, and the wool is properly warm.'], 'Thick wool holds the heat for a good while. Now, where would a cat like to find this?'] },
  { id: 'decke_leicht', verb: 'benutzen', on: 'sessel', item: 'k5-plaid', if: { mode: 'entspannt' }, effects: [{ lose: 'k5-plaid' }, { set: 'c_kater' }], lines: [['', 'First a minute against the stove, until the wool is warm. Then the blanket goes on the armchair.'], ...CAT_MOVES] },
  { id: 'decke_kalt', verb: 'benutzen', on: 'sessel', item: 'k5-plaid', lines: ['The blanket goes on the seat, and the cat doesn’t even look up. It’s as cold as the armchair, so I’ll take it back.'] },
  { id: 'decke_warm', verb: 'benutzen', on: 'sessel', item: 'k5-decke', effects: [{ lose: 'k5-decke' }, { set: 'c_kater' }], lines: [['', 'The warm blanket goes on the seat of the armchair.'], ...CAT_MOVES] },

  // ---------------------------------------------------------------- The comparison sheet is checked twice
  { id: 'gib_tide', verb: 'geben', on: 'tidemann', item: 'k5-comparison', if: { all: ['c_reg', '!d_tide'] }, effects: [{ set: 'd_tide' }], lines: TIDEMANN_SIGNS },
  { id: 'gib_tide_erst', verb: 'geben', on: 'tidemann', item: 'k5-comparison', if: '!c_reg', lines: [['tidemann', 'First I want it in writing which copy I handed out. Miss Fink can take that from the outgoing register.']] },
  { id: 'gib_tide_fertig', verb: 'geben', on: 'tidemann', item: 'k5-comparison', lines: [['tidemann', 'I’ve signed that already. Now Mrs Jürgens has to check it too.']] },
  { id: 'gib_juer', verb: 'geben', on: 'juergens', item: 'k5-comparison', if: { all: ['!d_juer', { any: [{ is: 'bodo' }, { with: 'bodo' }] }] }, effects: [{ set: 'd_juer' }], lines: JUERGENS_SIGNS },
  { id: 'gib_juer_ruf', verb: 'geben', on: 'juergens', item: 'k5-comparison', if: '!d_juer', effects: [{ goto: 'personalamt', who: 'bodo' }, { set: 'd_juer' }], lines: BODO_RUFEN },
  { id: 'gib_juer_fertig', verb: 'geben', on: 'juergens', item: 'k5-comparison', lines: [['juergens', 'I’ve signed that already. Keep it safe, we’ll need it for the objection.']] },
  look('sheet', 'k5-comparison', 'vergleich'),
  look('r118_item', 'k5-r118', 'r118'),
  look('w19_item', 'k5-w19', 'w19'),

  // ---------------------------------------------------------------- The parcel stays shut and stays with Mara
  { id: 'paket_auf', verb: 'oeffnen', on: 'paket', lines: ['No. Only the custodian of 41/78 may open it, and officially Bodo has just resigned.'] },
  { id: 'paket_bodo', verb: 'geben', on: 'bodo', item: 'paket', lines: [['bodo', 'Not yet, please. I’d have to sign for it, and officially I’ve resigned as custodian.'], ['mara', 'Then it stays with me.']] },
  { id: 'paket_ada', verb: 'geben', on: 'ada', item: 'paket', lines: [['ada', 'It isn’t for me. I’d only take it apart.'], ['mara', 'Then it stays with me.']] },
];

export const content: Content = {
  id: 'nebelhafen-k5',
  end: 'E',
  start: {
    room: 'k2-foyer',
    active: 'bodo',
    unlocked: ['mara', 'bodo', 'ada'],
    discovered: ['k2-foyer', 'personalamt', 'registratur', 'fundbuero'],
    inventory: { mara: ['paket'], bodo: ['nachweis'], ada: ['kassette'] },
    rooms: { mara: 'k2-foyer', bodo: 'k2-foyer', ada: 'k2-foyer' },
  },
  intro: [
    ['', 'Town Hall Lobby, twenty-five past three in the morning. Mara, Bodo and Ada have come straight from the Fish Hall.'],
    ['mara', 'So. We opened one of the forty-one crates, and there was no lamp in it. Just ice.'],
    ['ada', 'And on paper those lamps have been “in delivery” since 1978. That’s case 41/78, and it was never closed.'],
    ['bodo', 'I ought to know. When my department was shut down, I was made custodian of that case.'],
    ['mara', 'That’s who my parcel is for. The custodian of 41/78. So sign for it, Bodo, and we can open it.'],
    ['bodo', 'I can’t. There’s a letter upstairs that says I’ve resigned as custodian. It has my signature on it, and I never wrote it.'],
    ['ada', 'Then let’s find out how your name got there.'],
    ['bodo', 'Mrs Jürgens in Personnel has the letter. That’s up the stairs. And Mr Rux here sees everything that’s delivered at night.'],
  ],
  rooms,
  items: [
    { id: 'paket', name: 'Sealed parcel', look: {
      mara: 'The parcel for the custodian of case 41/78. That’s Bodo, but he can’t sign for it while that letter stands.',
      bodo: 'Addressed to the custodian of 41/78. I believe that’s me, and now I have to prove it.',
      ada: 'Sealed, and from the ferry. We open it when Bodo is allowed to sign, not before.',
    } },
    { id: 'nachweis', name: 'Maintenance Certificate 23-b', look: {
      mara: 'The certificate that got us through the harbour gate. It’s for repairs, so it won’t help with a letter.',
      bodo: 'My certificate for repairs to harbour equipment. It opened the gate tonight, but it proves nothing about my signature.',
      ada: 'It allows repairs on harbour equipment. Nobody has asked us to repair anything here.',
    } },
    { id: 'kassette', name: 'Cassette with the radio message', look: {
      mara: 'Ada’s recording from Thursday evening. Somebody at the Harbour Office was already talking about Friday.',
      bodo: 'The radio message from Thursday at 21:10. It’s evidence about the date, not about my letter.',
      ada: 'The Harbour Office, Thursday, 21:10, sending Friday’s date. That’s for later. First, the letter.',
    } },
    { id: 'k5-r118', name: 'Copy of the resignation, R-118', look: 'R-118.' },
    { id: 'k5-w19', name: 'Lamp request from 1987, W-19', look: 'W-19.' },
    { id: 'k5-streifen', name: 'Flat steel strip', look: {
      alle: 'It held W-19 in its file. Thin, stiff steel: it would fit under almost anything.',
    } },
    { id: 'k5-rahmen', name: 'Brass picture frame', look: {
      alle: 'The glass is still in it. Four bent pins hold it, and they’re too stiff for fingers.',
    } },
    { id: 'k5-glas', name: 'Pane of glass', look: {
      alle: 'Clear, flat, and big enough for a signature. Light goes straight through it, and heat doesn’t hurt it.',
    } },
    { id: 'k5-plaid', name: 'Woollen blanket', look: {
      alle: 'Thick wool, cold from the draught. Wool warms up quickly and stays warm.',
    } },
    { id: 'k5-decke', name: 'Warm blanket', look: {
      alle: 'Warm from the stove, right through. Anyone would want to lie down on it.',
    } },
    { id: 'k5-comparison', name: 'Comparison sheet', look: 'Two papers, one image.' },
  ],
  actors: [
    { id: 'mara', name: 'Mara' },
    { id: 'bodo', name: 'Bodo' },
    { id: 'ada', name: 'Ada' },
    { id: 'rux', name: 'Alwin Rux' },
    { id: 'juergens', name: 'Helene Jürgens' },
    { id: 'tidemann', name: 'Miss Tidemann' },
  ],
  rules,
  dialogues,
  panels,
  triggers: [
    // Saves from before the glass and the cat: whoever is past that point stays past it.
    { id: 'alt_glas', if: { all: ['b_l1', 'b_l2', '!b_glas'] }, effects: [{ set: 'b_glas' }] },
    { id: 'alt_kater', if: { all: ['c_reg', '!c_kater'] }, effects: [{ set: 'c_kater' }] },
    { id: 'streifen', if: { all: ['b_w19', '!b_glas'] }, effects: [{ gain: 'k5-streifen', who: 'ada' }], lines: [['', 'A flat steel strip held the sheet in its file. Ada pockets that as well.']] },
    // First time in each room: where are we, what do we want here, who can help.
    { id: 'raum_personal', if: { in: 'personalamt' }, lines: [
      ['', 'The Personnel Office. The town keeps a file here on everyone who has ever worked for it.'],
      ['juergens', 'Good evening. Helene Jürgens, Personnel. If this is about Mr Klee’s resignation, I have it here.'],
      ['', 'Two sheets of paper lie face down on her desk.'],
    ] },
    { id: 'raum_records', if: { in: 'registratur' }, lines: [
      ['', 'The Records Office. Old files from every department, and a big brass wheel that finds them.'],
      'Nobody on duty. If that signature was taken from an older paper, the paper should be in here.',
    ] },
    { id: 'raum_fund', if: { in: 'fundbuero' }, lines: [
      ['', 'The Lost Property Office. Miss Tidemann also looks after the papers of departments that have been closed.'],
      'If anyone borrowed a paper with that signature on it, she’ll have written it down.',
    ] },
    { id: 'bereit', if: { all: [...READY.all, '!D'] }, lines: [['', 'That’s everything Mrs Jürgens asked for. Now Bodo has to go to her and object in person.']] },
  ],
  hints: [
    { id: 'h_akten', question: 'What is Bodo supposed to have signed?', if: '!D', until: 'a_akten', stages: [
      'The resignation is in the Personnel Office, up the stairs from the lobby.', 'Mrs Jürgens only shows it to the person it’s about.', 'As Bodo, go to the Personnel Office and tell Mrs Jürgens: “I understand I’ve resigned.”'] },
    { id: 'h_papers', question: 'Do Bodo’s two papers say the same?', if: 'a_akten', until: 'a_papers', stages: [
      'P-118 and R-118 are on Mrs Jürgens’s desk. Compare them line by line.', 'What ends, and when? And look at the very end of the signature.', 'As Bodo, use one of the two sheets. Mark name, department and staff number only. The other three are different.'] },
    { id: 'h_rux', question: 'How did the resignation get into the building?', if: '!D', until: 'a_zeuge', stages: [
      'Everything that’s delivered at night passes the porter’s booth in the lobby.', 'Ask Mr Rux about papers for Personnel, then ask for it in writing. Keep what he saw apart from what he supposes.', 'Choose: “A closed blue folder came in on Wednesday.” He didn’t see what was in it, or who sent it.'] },
    { id: 'h_index', question: 'Where was the signature copied from?', if: 'a_akten', until: 'b_w19', stages: [
      'Read R-118 closely. Part of an older form shows along the bottom edge.', 'The edge gives department, year and form. The index wheel in the Records Office finds the file, and its guide explains the letters.', 'As Ada, set the index wheel to Maintenance, 87, IV.'] },
    { id: 'h_glas', question: 'How can we shine a light through two papers?', if: 'b_w19', until: 'b_glas', stages: [
      'The reading lamp in the Records Office can be tipped to shine upwards. The papers just mustn’t touch the hot bulb.', 'You need something flat and clear to lay over it. There’s some on Mrs Jürgens’s desk, in front of a picture.', 'As Ada, take the framed picture in Personnel. Use the steel strip with the frame, then use the pane of glass with the reading lamp.'] },
    { id: 'h_licht', question: 'How can we prove that the signature is a copy?', if: 'b_glas', until: 'B', stages: [
      'Lay the two papers on top of each other, on the lit glass.', 'Ada found W-19, and Bodo was given the copy of R-118. Both belong on the reading lamp.', 'Use W-19 and R-118 with the reading lamp. As Ada, move the top sheet until ring, torn hole and corners meet, then choose “Replacing a lamp”.'] },
    { id: 'h_kopie', question: 'Who was given a copy of Bodo’s old papers?', if: '!D', until: 'c_kopie', stages: [
      'Somebody hands out copies of old papers, and keeps a list.', 'That’s Miss Tidemann in the Lost Property Office, across the square.', 'Ask Miss Tidemann whether anyone wanted a paper with the name Klee on it.'] },
    { id: 'h_kater', question: 'How do we get the cat off the register?', if: 'c_kopie', until: 'c_kater', stages: [
      'He can’t be lifted, but he sleeps wherever it’s warmest.', 'The armchair would be a good place if it weren’t so cold. There are blankets on it, and there’s a hot stove in the room.', 'Take a blanket from the armchair, use it with the stove, then use the warm blanket with the armchair.'] },
    { id: 'h_reg', question: 'What does the outgoing register say?', if: 'c_kater', until: 'c_reg', stages: [
      'Miss Tidemann wants the extract written by Mara.', 'Only what the register says counts, not what we suspect. Look for the line with W-19.', 'As Mara, use the outgoing register: 10 Nov, W-19, one working copy, the Harbour Office, none stated.'] },
    { id: 'h_zeit', question: 'What happened to case 41/78 this year?', if: 'c_reg', until: 'c_zeit', stages: [
      'The council minutes hang on the notice board in the Personnel Office.', 'Ask what had to happen first. Nobody can keep a case he hasn’t been given yet.', 'As Mara, use the notice board: 41/78 is entered, Department IV is dissolved, Bodo retires, a copy of W-19 goes out, Bodo’s resignation.'] },
    { id: 'h_sign', question: 'Who may sign for case 41/78?', if: 'c_zeit', until: 'C', stages: [
      'The case has its own folder. It’s on the desk in the Records Office.', 'The folder wants a named person. The council minutes from April name one.', 'Read the case folder 41/78 in the Records Office.'] },
    { id: 'h_tide', question: 'Who can confirm the original?', if: 'B', until: 'd_tide', stages: [
      'The office that handed out the copy knows its own paper.', 'That’s Miss Tidemann. She wants Mara’s extract from the register first.', 'Take the comparison sheet to the Lost Property Office and give it to Miss Tidemann.'] },
    { id: 'h_juer', question: 'Who can confirm the resignation?', if: 'B', until: 'd_juer', stages: [
      'The office that keeps the resignation has to check the comparison too.', 'That’s Mrs Jürgens in Personnel. She does it only with Bodo there.', 'Take the comparison sheet to the Personnel Office and give it to Mrs Jürgens. She rings for Bodo if he isn’t there.'] },
    { id: 'h_buendel', question: 'How does Bodo object?', if: READY, until: 'D', stages: [
      'Bodo has to tell Mrs Jürgens himself.', 'For each claim, pick the paper that proves it. The resignation itself proves nothing.', 'From top to bottom: P-118, comparison sheet, W-19, register extract, Rux’s statement.'] },
    { id: 'h_telefon', question: 'Who is ringing?', if: 'D', until: 'E', stages: [
      'Something in the Personnel Office is ringing.', 'It’s the telephone on the side table by the back door.', 'Use the telephone in the Personnel Office.'] },
  ],
  goals: [
    { id: 'z_akten', text: 'See the letter that says Bodo has resigned. Personnel Office.', until: 'a_akten' },
    { id: 'z_papers', text: 'Compare Bodo’s retirement (P-118) with the resignation (R-118). Personnel Office.', if: 'a_akten', until: 'a_papers' },
    { id: 'z_rux', text: 'Ask the night porter who brought the letter, and get it in writing. Lobby.', until: 'a_zeuge' },
    { id: 'z_index', text: 'Find the paper Bodo’s signature was copied from. Records Office.', if: 'a_akten', until: 'b_w19' },
    { id: 'z_glas', text: 'Find a way to shine a light through two papers at once. Reading lamp, Records Office.', if: 'b_w19', until: 'b_glas' },
    { id: 'z_licht', text: 'Lay the lamp request and the resignation on top of each other on the lit glass. Records Office.', if: 'b_glas', until: 'B' },
    { id: 'z_kopie', text: 'Find out who was given a copy of Bodo’s old papers. Lost Property Office.', until: 'c_kopie' },
    { id: 'z_kater', text: 'Get the cat off the outgoing register. Lost Property Office.', if: 'c_kopie', until: 'c_kater' },
    { id: 'z_reg', text: 'Mara writes an extract from the outgoing register. Lost Property Office.', if: 'c_kater', until: 'c_reg' },
    { id: 'z_zeit', text: 'Work out what happened to case 41/78 this year. Notice board, Personnel Office.', if: 'c_reg', until: 'c_zeit' },
    { id: 'z_sign', text: 'Find out who may sign for case 41/78. Case folder, Records Office.', if: 'c_zeit', until: 'C' },
    { id: 'z_tide', text: 'Have Miss Tidemann check the comparison. Lost Property Office.', if: 'B', until: 'd_tide' },
    { id: 'z_juer', text: 'Have Mrs Jürgens check the comparison, with Bodo there. Personnel Office.', if: 'B', until: 'd_juer' },
    { id: 'z_einspruch', text: 'Bodo objects to the resignation. Personnel Office.', if: READY, until: 'D' },
    { id: 'z_telefon', text: 'Answer the telephone in the Personnel Office.', if: 'D', until: 'E' },
  ],
  insights: [
    { id: 'i_akten', flag: 'a_akten', text: 'The letter R-118 says Bodo resigns as custodian of case 41/78 when Thursday ends. The signature on it is a copy. An older form shows faintly along the lower edge.' },
    { id: 'i_papers', flag: 'a_papers', text: 'P-118 says Bodo retired in June but stays custodian of 41/78. R-118 contradicts that, and its signature has no full stop. That’s a reason to look further, not proof.' },
    { id: 'i_blau', flag: 'a_blau', text: 'Mr Rux took in one delivery for Personnel on Wednesday after 23:00, a closed blue folder.' },
    { id: 'i_zeuge', flag: 'a_zeuge', text: 'Mr Rux has written down what he saw: the folder and the time. He didn’t see what was inside, or who sent it.' },
    { id: 'i_w19', flag: 'b_w19', text: 'W-19 is a request from 1987 for a new harbour lamp. It has Bodo’s real signature on it, with a coffee ring around the name and a torn punch hole.' },
    { id: 'i_bild', flag: 'B', text: 'The signature on the resignation is a photocopy of the one on W-19: same coffee ring, same tear. Bodo signed for a lamp, not for a resignation.' },
    { id: 'i_reg', flag: 'c_reg', text: 'On 10 November the Harbour Office was given one copy of W-19. The register doesn’t say why, or who collected it.' },
    { id: 'i_zeit', flag: 'c_zeit', text: 'Bodo has been custodian of 41/78 since April and kept the case when he retired in June. The copy of W-19 was fetched one day before he supposedly gave it up.' },
    { id: 'i_sign', flag: 'C', text: 'Only the custodian may sign for 41/78, and that’s Bodo. The resignation is the only paper that says otherwise.' },
    { id: 'i_tide', flag: 'd_tide', text: 'Miss Tidemann has signed the comparison: two papers, one image. She issued the copy of W-19 herself.' },
    { id: 'i_juer', flag: 'd_juer', text: 'Mrs Jürgens has signed the comparison: two papers, one image. Who made it, she can’t say.' },
    { id: 'i_ende', flag: 'D', text: 'The resignation is on hold until there’s a hearing. It would take effect when Thursday ends, and officially it’s still Thursday.' },
    { id: 'i_edda', flag: 'E', text: 'Edda Böhm used to look after the relay that sends the time to the town’s clocks. She may know why it’s still Thursday.' },
  ],
  reactions: [
    { item: 'paket', on: 'tidemann', line: 'Miss Tidemann looks at the parcel. “That isn’t lost. It’s for whoever may sign for 41/78.”' },
    { item: 'paket', on: 'rux', line: '“I can’t take that in,” says Rux. “It’s for a named person, and it needs a signature.”' },
    { item: 'paket', on: 'juergens', line: '“I can’t sign for that,” says Mrs Jürgens. “Only the custodian can. Let’s settle first who that is.”' },
    { item: 'nachweis', on: 'rux', line: '“Very nice,” says Rux. “But you don’t need a certificate in here. I’ve already let you in.”' },
    { item: 'nachweis', on: 'juergens', line: '“A genuine 23-b, correctly filled in,” says Mrs Jürgens. “But it’s for repairs. It doesn’t say who signed the letter.”' },
    { item: 'kassette', on: 'tidemann', line: '“I look after paper,” says Miss Tidemann. “Keep that safe, you’ll need it when somebody asks about the date.”' },
    { item: 'kassette', on: 'juergens', line: '“That’s about the date,” says Mrs Jürgens. “I need something about the signature.”' },
    { item: 'k5-r118', on: 'rux', line: '“I only saw a closed folder,” says Rux. “I can’t say whether that was in it.”' },
    { item: 'k5-r118', on: 'tidemann', line: '“I never handed that out,” says Miss Tidemann. “But the signature looks like one I’ve got in my papers.”' },
    { item: 'k5-r118', on: 'karussell', line: 'We know this one already. The wheel should find the older paper it was made from.' },
    { item: 'k5-w19', on: 'juergens', line: '“A lamp request,” says Mrs Jürgens. “If the signature came from here, show me the two on top of each other. In writing.”' },
    { item: 'k5-w19', on: 'tidemann', line: '“That’s the one I copied,” says Miss Tidemann. “Coffee ring and all.”' },
    { item: 'k5-w19', on: 'tasse', line: 'It’s got one coffee ring already. We need that one, not a second one.' },
    { item: 'k5-comparison', on: 'rux', line: '“Two papers, one image,” Rux reads. “I can’t judge that. Mrs Jürgens and Miss Tidemann can.”' },
    { item: 'k5-r118', on: 'k5-w19', line: 'Side by side they look alike, but that proves nothing. They’d have to lie on top of each other, with light behind them.' },
    // Good ideas that don't work, and why.
    { item: 'k5-w19', on: 'fenster_amt', line: 'Holding papers against a window is a good trick in daylight. At this hour there’s no light behind it.' },
    { item: 'k5-r118', on: 'fenster_amt', line: 'Good idea, but it’s dark outside. We need a light behind the paper.' },
    { item: 'k5-w19', on: 'ofen', line: 'There’s light in there, but there’s fire as well. This is the only original.' },
    { item: 'k5-streifen', on: 'bild', line: 'The strip would fit under the pins of that frame. But not here on her desk, so Ada should ask for the frame first.' },
    { item: 'k5-streifen', on: 'leselampe', line: 'The lamp works, there’s nothing to lever open. It only needs something flat and clear on top.' },
    { item: 'k5-streifen', on: 'paket', line: 'It would open the parcel in a second. That’s exactly why it stays away from it.' },
    { item: 'k5-streifen', on: 'kater', line: 'Under a cat? He has claws, and he’d win.' },
    { item: 'k5-rahmen', on: 'leselampe', line: 'The brass edge would keep the two papers from lying flat. The glass alone would do it.' },
    { item: 'k5-rahmen', on: 'k5-w19', line: 'It would look nice in there, but we want to compare it, not hang it up.' },
    { item: 'k5-rahmen', on: 'tidemann', line: '“That isn’t lost,” says Miss Tidemann. “That’s Mrs Jürgens’s. She’ll want it back.”' },
    { item: 'k5-glas', on: 'k5-w19', line: 'Glass over the paper only makes it shiny. The light has to come from underneath.' },
    { item: 'k5-glas', on: 'k5-r118', line: 'That’s half of it. Without a strong light underneath, one sheet still hides the other.' },
    { item: 'k5-glas', on: 'fenster_amt', line: 'Glass in front of glass, and the dark behind it. We need a lamp.' },
    { item: 'k5-glas', on: 'juergens', line: '“Keep it until you’ve finished,” says Mrs Jürgens. “And please don’t polish it with your sleeve.”' },
    { item: 'k5-plaid', on: 'kater', line: 'Now he’s covered up and even more comfortable. I’ll take it off him again, he should want to leave.' },
    { item: 'k5-plaid', on: 'heizung', line: 'The radiator is only lukewarm. A blanket would take all night on that.' },
    { item: 'k5-plaid', on: 'tidemann', line: '“I’m not cold,” says Miss Tidemann. “I sit next to the stove.”' },
    { item: 'k5-plaid', on: 'leselampe', line: 'Wool on a hot bulb starts to smoke. There must be a better place to warm it.' },
    { item: 'k5-decke', on: 'kater', line: 'He loves it, and settles down for the night. It has to be warm somewhere else, not here.' },
    { item: 'k5-decke', on: 'ausgang', line: 'If the warm blanket lies on the register, the cat stays on the register. It belongs somewhere else.' },
    { item: 'k5-decke', on: 'ofen', line: 'It’s warm enough. Any longer and it’ll scorch.' },
    { item: 'k5-decke', on: 'rux', line: '“That’s kind,” says Rux. “But if I get too comfortable, I’ll miss the next blue folder.”' },
  ],
  fallbacks,
  combine,
  handover,
};
