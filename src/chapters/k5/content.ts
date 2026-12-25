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

const PAPERS_CLOSED: Line[] = ['Two sheets, face down.', ['juergens', 'Personnel papers. They’re turned over for the person named in them.']];
const LAMP_FULL: Condition = { all: ['b_l1', 'b_l2'] };
const sheets = (item: string, mine: string, other: string, text: Line[]): Rule[] => [
  { id: `licht_${item}_auf`, verb: 'benutzen', on: 'leselampe', item, if: { all: [other, { is: 'ada' }] }, effects: [{ set: mine }, { lose: item }], lines: text, panel: 'p5_light' },
  { id: `licht_${item}_voll`, verb: 'benutzen', on: 'leselampe', item, if: other, effects: [{ set: mine }, { lose: item }], lines: [...text, 'Both on the glass. Ada has the eye for the rest.'] },
  { id: `licht_${item}`, verb: 'benutzen', on: 'leselampe', item, effects: [{ set: mine }, { lose: item }], lines: text },
];

const rules: Rule[] = [
  // ---------------------------------------------------------------- Lobby
  look('rota', 'rota', 'rota', undefined, [['', 'Nobody has signed it. Everybody keeps to it.']]),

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
      ['tidemann', 'Lost Property. Closed.'],
      'You rang us, Miss Tidemann.',
      ['tidemann', 'Yes. Ask Edda Böhm. She maintained the relay before it was handed over. She’ll know what a wrong date looks like.'],
      'How did you know what we were about to ask?',
      ['tidemann', 'Everyone asks about the date in the end. Most people take longer.'],
      ['ada', 'A relay. Finally a witness with a back panel.'],
      ['mara', 'Does she take visitors at half past three?'],
      ['bodo', 'She was a technician. She’ll be annoyed that we didn’t come at two.'],
      ['juergens', 'Mr Klee. Until there’s been a hearing, please don’t sign for anything.'],
      ['bodo', 'I shan’t. I’ll keep my full stop in my pocket.'],
    ] },
  { id: 'tel_ab', verb: 'ansehen', on: 'telefon', if: { all: ['D', '!E'] }, lines: ['It’s ringing. Mrs Jürgens is still writing. Somebody ought to answer it.'] },
  { id: 'tel_an', verb: 'ansehen', on: 'telefon', lines: ['Black, heavy, and connected to everyone who isn’t in the room.'] },
  { id: 'tel_nein', verb: 'benutzen', on: 'telefon', lines: [['juergens', 'Internal calls only, please. And only if they’re shorter than the walk.']] },

  // ---------------------------------------------------------------- Records
  look('guide', 'karussell', 'leitfaden'),
  { id: 'rad_fertig', verb: 'benutzen', on: 'karussell', if: 'b_w19', lines: ['W-19 is out. There’s no need to wake the others.'] },
  ...work('rad', 'karussell', 'p5_index'),
  ...study('mappe', 'mappe', 'mappe', 'p5_sign', 'c_zeit', 'mara', 'C'),
  ...work('mappe', 'mappe', 'p5_sign'),
  ...sheets('k5-w19', 'b_l1', 'b_l2', [['', 'W-19 goes on the glass, face up. The lamp makes the paper glow.']]),
  ...sheets('k5-r118', 'b_l2', 'b_l1', [['', 'The certified copy of R-118 goes on the glass. It’s thin enough to see through.']]),
  { id: 'licht_fertig', verb: 'ansehen', on: 'leselampe', if: 'B', lines: ['Two sheets, one ring. It’s hard to see anything else now.'] },
  { id: 'licht_zu', verb: 'benutzen', on: 'leselampe', if: 'B', lines: ['We’ve seen what there was to see. The lamp may stay on.'] },
  ...work('licht', 'leselampe', 'p5_light', LAMP_FULL, ['ansehen', 'benutzen']),
  { id: 'licht_an', verb: 'ansehen', on: 'leselampe', lines: ['A strong lamp and a glass plate. Two sheets on top of each other, and you’d see through both.'] },
  ...work('licht_leer', 'leselampe', 'p5_light'),

  // ---------------------------------------------------------------- Lost Property
  ...study('ausgang', 'ausgang', 'ausgang', 'p5_register', 'c_kopie', 'mara', 'c_reg', 'c_kopie'),
  { id: 'ausgang_zu', verb: 'ansehen', on: 'ausgang', lines: ['“Outgoing.” Two boxes of cards, no dust.', ['tidemann', 'Open to inspection. By people who have a question.']] },
  ...work('ausgang', 'ausgang', 'p5_register'),
  { id: 'klingel', verb: 'benutzen', on: 'klingel', lines: [['', 'Ping.'], ['tidemann', 'I heard you come in.']] },
  { id: 'kater_an', verb: 'reden', on: 'kater', lines: ['No statement. He was asleep at the time.'] },

  // ---------------------------------------------------------------- The comparison sheet is checked twice
  { id: 'gib_tide', verb: 'geben', on: 'tidemann', item: 'k5-comparison', if: { all: ['c_reg', '!d_tide'] }, effects: [{ set: 'd_tide' }], lines: TIDEMANN_SIGNS },
  { id: 'gib_tide_erst', verb: 'geben', on: 'tidemann', item: 'k5-comparison', if: '!c_reg', lines: [['tidemann', 'First the register, then the opinion. Miss Fink can write the extract.']] },
  { id: 'gib_tide_fertig', verb: 'geben', on: 'tidemann', item: 'k5-comparison', lines: [['tidemann', 'I’ve signed that. It hasn’t become any truer since.']] },
  { id: 'gib_juer', verb: 'geben', on: 'juergens', item: 'k5-comparison', if: { all: ['!d_juer', { any: [{ is: 'bodo' }, { with: 'bodo' }] }] }, effects: [{ set: 'd_juer' }], lines: JUERGENS_SIGNS },
  { id: 'gib_juer_ruf', verb: 'geben', on: 'juergens', item: 'k5-comparison', if: '!d_juer', effects: [{ goto: 'personalamt', who: 'bodo' }, { set: 'd_juer' }], lines: BODO_RUFEN },
  { id: 'gib_juer_fertig', verb: 'geben', on: 'juergens', item: 'k5-comparison', lines: [['juergens', 'Checked and signed. I keep my copy, you keep yours.']] },
  look('sheet', 'k5-comparison', 'vergleich'),
  look('r118_item', 'k5-r118', 'r118'),
  look('w19_item', 'k5-w19', 'w19'),

  // ---------------------------------------------------------------- The parcel stays shut and stays with Mara
  { id: 'paket_auf', verb: 'oeffnen', on: 'paket', lines: ['No. Somebody has to sign for it first, and tonight nobody is allowed to.'] },
  { id: 'paket_bodo', verb: 'geben', on: 'bodo', item: 'paket', lines: [['bodo', 'Not yet, please. I’d have to sign for it, and at the moment I’ve resigned.'], ['mara', 'Then it stays with me.']] },
  { id: 'paket_ada', verb: 'geben', on: 'ada', item: 'paket', lines: [['ada', 'I’d only want to X-ray it.'], ['mara', 'Then it stays with me.']] },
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
    ['', 'Town Hall Lobby. The clock says twenty-five past three. The rota beside the booth says 27:25.'],
    ['mara', 'One crate of ice, forty-one lamps on paper, and one parcel nobody is allowed to sign for.'],
    ['bodo', 'I would be allowed to. If I hadn’t resigned.'],
    ['ada', 'Did you resign?'],
    ['bodo', 'I retired. In June. There was cake. Somebody has added a second farewell without telling me.'],
    ['mara', 'Then let’s look at the paper. And at what it was made from.'],
  ],
  rooms,
  items: [
    { id: 'paket', name: 'Sealed parcel', look: {
      mara: 'Old Pier 4, for tomorrow. It stays shut until the right person signs.',
      bodo: 'Addressed to the custodian of 41/78. I may or may not have met him.',
      ada: 'It doesn’t tick, it doesn’t hum, and it isn’t ours.',
    } },
    { id: 'nachweis', name: 'Maintenance Certificate 23-b', look: {
      mara: 'Valid from now, retrospectively from yesterday. The only paper tonight that has opened a gate.',
      bodo: 'Department IV, time discrepancy. Stamped, numbered and punched. The punch hole is in one piece, I’m glad to say.',
      ada: 'It certifies that the time is wrong. It’s the most accurate form in the building.',
    } },
    { id: 'kassette', name: 'Cassette', look: {
      mara: 'The voice that called it Friday a few hours too early.',
      bodo: 'On Thursday evening it announced Friday. By now it would almost be right.',
      ada: 'Received Thursday, 21:10. Says it’s Friday. I’m keeping it for someone who knows relays.',
    } },
    { id: 'k5-r118', name: 'Certified copy of R-118', look: 'R-118.' },
    { id: 'k5-w19', name: 'Lamp request W-19', look: 'W-19.' },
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
    { id: 'bereit', if: { all: [...READY.all, '!D'] }, lines: [['', 'That is everything Mrs Jürgens asked for. Only Bodo still has to say it out loud, in Personnel.']] },
  ],
  hints: [
    { id: 'h_akten', question: 'What is Bodo supposed to have signed?', if: '!D', until: 'a_akten', stages: [
      'Personnel papers are shown to one person only.', 'That person is Bodo. Mrs Jürgens is up the stairs.', 'As Bodo, go to the Personnel Office and tell Mrs Jürgens: “I understand I’ve resigned.”'] },
    { id: 'h_papers', question: 'Do the two papers say the same?', if: 'a_akten', until: 'a_papers', stages: [
      'Read P-118 and R-118 on the desk. What ends, and when?', 'Name, department and number agree. Then look at the very end of the signature.', 'As Bodo, use one of the two sheets. Circle name, department and staff number only. What ends, when, and the signature without its full stop are different.'] },
    { id: 'h_rux', question: 'How did R-118 get into the building?', if: '!D', until: 'a_zeuge', stages: [
      'Everything passes one window on its way in.', 'Ask Mr Rux about papers for Personnel, then ask for a statement. What did he see, and what does he merely suppose?', 'As Bodo: the late delivery and the blue folder are “Seen”. Resignation, signature and internal request are “Not seen”.'] },
    { id: 'h_index', question: 'Where does the signature come from?', if: 'a_akten', until: 'b_w19', stages: [
      'Look at R-118 closely. Something older has been copied along with the name.', 'The lower edge shows department, year and form. The index guide in the Records Office explains the letter.', 'As Ada, set the index wheel to Maintenance, 87, IV.'] },
    { id: 'h_licht', question: 'How can two papers be compared exactly?', if: 'b_w19', until: 'B', stages: [
      'Side by side isn’t enough. They should lie on top of each other.', 'The reading lamp in the Records Office has a glass plate. Ada has W-19, Bodo has the copy of R-118.', 'Use W-19 and R-118 with the reading lamp. As Ada, move the copy until ring, torn hole and corners meet. The signature was given for replacing a lamp.'] },
    { id: 'h_kopie', question: 'Who had access to Bodo’s old papers?', if: '!D', until: 'c_reg', stages: [
      'Copies are handed out over a counter, and the counter keeps a register.', 'Ask Miss Tidemann. Then Mara writes an extract that contains nothing but the entry.', 'As Mara, use the outgoing register: 10 Nov, W-19, one working copy, the Harbour Office, purpose none stated.'] },
    { id: 'h_zeit', question: 'What happened to 41/78 this year?', if: 'c_reg', until: 'c_zeit', stages: [
      'The notice board in the Personnel Office has minutes, but nothing for the autumn.', 'The consignment is the oldest entry. A department has to close before its last man can retire from it. A signature has to be fetched before it can be pasted.', 'As Mara, use the notice board: 41/78 entered, Department IV dissolved, Mr Klee retires, copy of W-19, custody supposed to end.'] },
    { id: 'h_sign', question: 'Who may sign for 41/78?', if: 'c_zeit', until: 'C', stages: [
      'There’s a case folder on the desk in the Records Office.', 'The folder wants a named person. The minutes name one, and say what his retirement does not change.', 'As Mara, use the case folder: Bodo Klee, because of the April minutes, until the case is closed.'] },
    { id: 'h_tide', question: 'Who checks the comparison first?', if: 'B', until: 'd_tide', stages: [
      'The office that issued the copy should recognise its own original.', 'That is Miss Tidemann. She wants the register extract settled first, and Mara writes that.', 'Take the comparison sheet to the Lost Property Office and give it to Miss Tidemann. Anyone may carry it.'] },
    { id: 'h_juer', question: 'Who checks the comparison second?', if: 'B', until: 'd_juer', stages: [
      'The office that keeps R-118 has to look at it too.', 'Mrs Jürgens checks it, but only with Bodo in the room.', 'Take the comparison sheet to the Personnel Office. Bring Bodo along, or ask Mrs Jürgens and let her ring for him.'] },
    { id: 'h_buendel', question: 'How does the objection get on file?', if: READY, until: 'D', stages: [
      'Mrs Jürgens has everything. She needs the person concerned.', 'As Bodo, tell her you object. Each claim wants the paper that proves it. R-118 proves only itself.', 'Custody: P-118. Same image: comparison sheet. Lamp: W-19. Copy left the archive: register extract. Blue folder: Rux’s statement.'] },
    { id: 'h_telefon', question: 'And now?', if: 'D', until: 'E', stages: [
      'Something in the Personnel Office is making a noise.', 'The telephone on the desk.', 'Use the telephone in the Personnel Office.'] },
  ],
  goals: [
    { id: 'z_akten', text: 'See the resignation Bodo is supposed to have signed. Personnel Office.', until: 'a_akten' },
    { id: 'z_papers', text: 'Compare P-118 and R-118.', if: 'a_akten', until: 'a_papers' },
    { id: 'z_rux', text: 'Get a statement from the night porter: what came in for Personnel?', until: 'a_zeuge' },
    { id: 'z_index', text: 'Find the paper Bodo’s signature was taken from. Records Office.', if: 'a_akten', until: 'b_w19' },
    { id: 'z_licht', text: 'Lay W-19 and R-118 on top of each other, against the light.', if: 'b_w19', until: 'B' },
    { id: 'z_kopie', text: 'Find out who was given a copy of Bodo’s papers. Lost Property Office.', until: 'c_reg' },
    { id: 'z_zeit', text: 'Pin up what happened to 41/78 in the right order. Notice board, Personnel.', if: 'c_reg', until: 'c_zeit' },
    { id: 'z_sign', text: 'Establish who may sign for 41/78. Case folder, Records Office.', if: 'c_zeit', until: 'C' },
    { id: 'z_tide', text: 'Have Miss Tidemann check the comparison.', if: 'B', until: 'd_tide' },
    { id: 'z_juer', text: 'Have Mrs Jürgens check the comparison, with Bodo present.', if: 'B', until: 'd_juer' },
    { id: 'z_einspruch', text: 'Bodo objects to his resignation. Personnel Office.', if: READY, until: 'D' },
    { id: 'z_telefon', text: 'Answer the telephone.', if: 'D', until: 'E' },
  ],
  insights: [
    { id: 'i_akten', flag: 'a_akten', text: 'R-118 says Bodo gives up custody of outstanding files at the close of Thu 11 Nov 1993. Signed “(copy)”.' },
    { id: 'i_papers', flag: 'a_papers', text: 'P-118: retired on 30 June 1993, custody of 41/78 continues until the case is closed. R-118 contradicts that, and its signature has no full stop. A reason to compare, not proof.' },
    { id: 'i_blau', flag: 'a_blau', text: 'Rux: a blue folder came in for Personnel on Wednesday 10 Nov, after 23:00.' },
    { id: 'i_zeuge', flag: 'a_zeuge', text: 'Rux’s statement separates what he saw (folder, time) from what he didn’t (contents, signature, sender).' },
    { id: 'i_w19', flag: 'b_w19', text: 'W-19, Department IV, 1987: approval to replace a navigation-aid lamp. Original with coffee ring, torn punch hole and Bodo’s signature.' },
    { id: 'i_bild', flag: 'B', text: 'The signature on R-118 is a reproduction of the one on W-19: same ring, same tear, same three corners. It was given for a lamp.' },
    { id: 'i_reg', flag: 'c_reg', text: 'Outgoing register: 10 Nov 1993, W-19, one working copy, issued to the Harbour Office, no purpose stated. It doesn’t say who collected it.' },
    { id: 'i_zeit', flag: 'c_zeit', text: 'Department IV dissolved in April, Bodo retired in June, copy of W-19 issued in November. 41/78 was never closed.' },
    { id: 'i_sign', flag: 'C', text: 'Only the named custodian may sign for 41/78: Bodo Klee, by the April minutes. R-118 is the only paper that says otherwise.' },
    { id: 'i_tide', flag: 'd_tide', text: 'Miss Tidemann confirms: two papers, one image. She issued the copy of W-19.' },
    { id: 'i_juer', flag: 'd_juer', text: 'Mrs Jürgens certifies: two documents, one reproduced image. Not who did it.' },
    { id: 'i_ende', flag: 'D', text: 'R-118 is marked as contested. Custody is pending until a formal objection and a hearing. It would take effect when Thursday ends, and officially Thursday hasn’t.' },
    { id: 'i_edda', flag: 'E', text: 'Edda Böhm maintained the relay. She knows what a wrong date looks like.' },
  ],
  reactions: [
    { item: 'paket', on: 'tidemann', line: '“You’re still holding it,” says Miss Tidemann. “So it isn’t lost.”' },
    { item: 'paket', on: 'rux', line: '“I’m not allowed to accept anything after midnight,” says Rux. “Or before. It’s still Thursday.”' },
    { item: 'paket', on: 'juergens', line: '“Unless there’s a person in there, that isn’t Personnel.”' },
    { item: 'nachweis', on: 'rux', line: '“Very nice,” says Rux. “But I’ve already let you in.”' },
    { item: 'nachweis', on: 'juergens', line: '“A genuine 23-b,” says Mrs Jürgens. “Correctly filled in. You’d be surprised how that moves me.”' },
    { item: 'kassette', on: 'tidemann', line: '“I file paper,” says Miss Tidemann. “What a cassette says depends on the machine.”' },
    { item: 'kassette', on: 'juergens', line: '“Has it got a staff number? Then I can’t open a file for it.”' },
    { item: 'k5-r118', on: 'rux', line: '“I saw a folder,” says Rux. “If that was inside it, I’m sorry.”' },
    { item: 'k5-r118', on: 'tidemann', line: '“That didn’t come from here,” says Miss Tidemann. “Part of it may have.”' },
    { item: 'k5-r118', on: 'karussell', line: 'It’s filed already. We’re looking for the paper it was made from.' },
    { item: 'k5-w19', on: 'juergens', line: '“A lamp,” says Mrs Jürgens. “Show me the two on top of each other, and in writing.”' },
    { item: 'k5-w19', on: 'tidemann', line: '“With ring,” says Miss Tidemann. “Yes. Put it back when you’ve finished.”' },
    { item: 'k5-w19', on: 'tasse', line: 'One ring is enough for a lifetime.' },
    { item: 'k5-comparison', on: 'rux', line: '“Two papers, one picture,” Rux reads. “I only saw one folder.”' },
    { item: 'k5-r118', on: 'k5-w19', line: 'Held up side by side they look alike. For certain, they’d have to lie on top of each other, with light behind them.' },
  ],
  fallbacks,
  combine,
  handover,
};
