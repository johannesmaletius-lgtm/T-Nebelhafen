import type { Line, Panel } from '../../core/types';

const YES_NO = [{ id: 'yes', label: 'identical' }, { id: 'no', label: 'different' }];
const SEEN = [{ id: 'seen', label: 'Seen' }, { id: 'not', label: 'Not seen' }];
const opts = (o: Record<string, string>) => Object.entries(o).map(([id, label]) => ({ id, label }));

export const CARDS = {
  p118: { title: 'P-118', src: 'Personnel', text: 'Bodo retires, but keeps case 41/78' },
  r118: { title: 'R-118', src: 'Personnel', text: 'The resignation, with a copied signature' },
  w19: { title: 'W-19, original', src: 'Records', text: 'Bodo’s request for a new lamp, 1987' },
  vergleich: { title: 'Comparison sheet', src: 'Ada, checked twice', text: 'Both signatures on top of each other' },
  auszug: { title: 'Register extract', src: 'Lost Property', text: 'One copy of W-19 handed out, 10 Nov' },
  rux: { title: 'Rux’s statement', src: 'Lobby', text: 'What he took in on Wednesday night' },
} as const;
const cards = Object.entries(CARDS).map(([id, c]) => ({ id, label: c.title }));

export const MINUTES = {
  winter: { src: 'Case folder', title: '41/78 is entered', text: 'Forty-one lamps, “in delivery”. The case is opened.' },
  april: { src: 'Minutes', title: 'Department IV is dissolved', text: 'Bodo is made custodian of 41/78.' },
  juni: { src: 'Minutes', title: 'Bodo retires', text: 'He stays custodian of 41/78.' },
  kopie: { src: 'Outgoing register', title: 'A copy of W-19 goes out', text: 'Handed out to the Harbour Office.' },
  r118: { src: 'R-118', title: 'Bodo’s resignation', text: 'He is no longer to be custodian when Thursday ends.' },
} as const;
const minutes = Object.entries(MINUTES).map(([id, c]) => ({ id, label: c.title }));

const statement = (id: string, label: string) => ({ id, label, options: SEEN });

/** Everything the objection rests on. */
export const READY = { all: ['a_papers', 'a_zeuge', 'C', 'd_tide', 'd_juer'] };

/** Miss Tidemann and Mrs Jürgens each check the comparison. */
export const TIDEMANN_SIGNS: Line[] = [
  ['tidemann', 'The left one is W-19, the lamp request. That’s the paper I copied for the Harbour Office on the tenth.'],
  ['tidemann', 'The right one is the resignation. The words are different, but the signature and the coffee ring are the same picture.'],
  'Would you sign that?',
  ['tidemann', 'That these are two papers and one image? Yes. Anything more would be guessing.'],
  ['', 'She signs on the first line. The second is for Mrs Jürgens in Personnel.'],
];
export const JUERGENS_SIGNS: Line[] = [
  ['juergens', 'A lamp request from 1987, and the resignation. The same coffee ring around both signatures.'],
  ['juergens', 'Nobody spills coffee that accurately twice.'],
  ['bodo', 'I hardly managed it once.'],
  ['juergens', 'Two papers, one copied image. That I can certify, but not who did it.'],
  ['', 'She checks it a second time. Then she signs.'],
];
/** Bodo isn't in the room yet: she rings for him. */
export const BODO_RUFEN: Line[] = [
  ['juergens', 'It’s Mr Klee’s signature, so I’ll only do it with Mr Klee in the room.'],
  ['', 'She rings for him, and a minute later Bodo is standing at the desk.'],
  ...JUERGENS_SIGNS,
];

export const panels: Panel[] = [
  // ---------------------------------------------------------------- Bodo
  {
    id: 'p5_papers',
    title: 'Two papers, one name',
    intro: 'On the left P-118, Bodo’s retirement in June. On the right R-118, the resignation. Mark every detail that is exactly the same on both.',
    room: 'personalamt',
    if: { all: ['a_akten', { is: 'bodo' }] },
    denied: [
      { if: '!a_akten', lines: [['juergens', 'I may only show those to the person they’re about. Mr Klee has to ask me himself.']] },
      { if: { any: [{ is: 'mara' }, { is: 'ada' }] }, lines: ['Bodo should compare these. He knows which one he really signed.'] },
    ],
    fields: [
      { id: 'name', label: 'Name', options: YES_NO },
      { id: 'dept', label: 'Department', options: YES_NO },
      { id: 'nr', label: 'Staff number', options: YES_NO },
      { id: 'was', label: 'What ends', options: YES_NO },
      { id: 'wann', label: 'When', options: YES_NO },
      { id: 'zug', label: 'Signature', options: YES_NO },
    ],
    solution: { name: 'yes', dept: 'yes', nr: 'yes', was: 'no', wann: 'no', zug: 'no' },
    wrong: [
      { when: { zug: 'yes' }, lines: [['bodo', 'Look at the very end of the signature. On one of them there’s something after my name.']] },
      { when: { was: 'yes' }, lines: [['bodo', 'No. P-118 ends my job, and R-118 ends my custody of one old case.']] },
      { when: { wann: 'yes' }, lines: [['bodo', 'No. One says June, the other says November.']] },
      { when: { name: 'no' }, lines: [['bodo', 'The name is the same on both. That is me.']] },
      { when: { dept: 'no' }, lines: [['bodo', 'Department IV is on both sheets. That was mine, Navigation Aids.']] },
      { when: { nr: 'no' }, lines: [['bodo', 'Number 118 is on both. That’s my staff number.']] },
    ],
    otherwise: [['bodo', 'I’ll go line by line, and mark only what’s exactly the same.']],
    done: 'a_papers',
    lines: [
      ['bodo', 'The name, the department and the number are the same. The rest isn’t.'],
      ['bodo', 'P-118 says I retired in June but stayed custodian of 41/78. R-118 says I gave that up as well, and I never did.'],
      ['bodo', 'And there’s no full stop. I’ve always put one after my name.'],
      ['juergens', 'A missing full stop isn’t proof, Mr Klee. But it’s a good reason to look further.'],
      ['bodo', 'There’s some older print along the bottom edge of R-118. Perhaps my name was copied from another paper.'],
      ['juergens', 'Then you’ll find that paper in the Records Office. Try the index wheel.'],
    ],
  },
  {
    id: 'p5_testimony',
    title: 'What Mr Rux saw',
    intro: 'Five sentences, two stamps. Stamp only what he saw with his own eyes as “Seen”.',
    room: 'k2-foyer',
    if: { all: ['a_blau', { is: 'bodo' }] },
    denied: [
      { if: '!a_blau', lines: ['First somebody ought to ask him what happened.'] },
      { if: { any: [{ is: 'mara' }, { is: 'ada' }] }, lines: ['Bodo should take this down. He won’t add anything.'] },
    ],
    fields: [
      statement('s1', 'One delivery for Personnel came in after 23:00 on Wednesday.'),
      statement('s2', 'It was a blue folder.'),
      statement('s3', 'There was a resignation inside.'),
      statement('s4', 'Mr Klee had signed it.'),
      statement('s5', 'It was an internal request.'),
    ],
    solution: { s1: 'seen', s2: 'seen', s3: 'not', s4: 'not', s5: 'not' },
    wrong: [
      { when: { s1: 'not' }, lines: [['rux', 'But I did. One delivery, and I had just opened the biscuits.']] },
      { when: { s2: 'not' }, lines: [['rux', 'It was blue. I’ll stand by blue.']] },
      { when: { s3: 'seen' }, lines: [['rux', 'It was closed. I open doors. Folders are a different grade.']] },
      { when: { s4: 'seen' }, lines: [['rux', 'I saw the folder. Nobody signed it on my counter.']] },
      { when: { s5: 'seen' }, lines: [['rux', 'Blue usually means internal. “Usually” isn’t something I saw.']] },
    ],
    otherwise: [['bodo', 'One sentence at a time. Did he see it, or did he conclude it?']],
    done: 'a_zeuge',
    lines: [
      ['rux', 'Folder seen. Contents not seen. Signature not seen. That’s a very short statement.'],
      ['bodo', 'It’s an excellent one. Your name, the time, and nothing else, please.'],
      ['rux', 'People usually want me to have seen more.'],
      ['bodo', 'I know. Thank you for not obliging them.'],
    ],
  },
  // ---------------------------------------------------------------- Ada
  {
    id: 'p5_index',
    title: 'Index wheel',
    intro: 'The wheel finds a file by case type, year and department. All three are printed faintly along the bottom edge of R-118, the resignation.',
    room: 'registratur',
    if: { is: 'ada' },
    denied: [
      { if: { is: 'mara' }, lines: ['It finds old files, but it’s fiddly. Ada is good with machines, she should turn it.'] },
      { if: { is: 'bodo' }, lines: ['The index wheel finds old files. I never got the knack of it, but Ada will.'] },
    ],
    fields: [
      { id: 'typ', label: 'Case type', options: opts({ p: 'Pension', w: 'Maintenance', r: 'Resignation', d: 'Delivery' }) },
      { id: 'jahr', label: 'Year', options: opts({ j93: '93', j78: '78', j91: '91', j87: '87' }) },
      { id: 'abt', label: 'Department', options: opts({ ii: 'II', vii: 'VII', iv: 'IV' }) },
    ],
    solution: { typ: 'w', jahr: 'j87', abt: 'iv' },
    wrong: [
      { when: { abt: 'ii' }, lines: [['ada', 'Department II is Harbour Dues. Bodo worked in Department IV, Navigation Aids.']] },
      { when: { abt: 'vii' }, lines: [['ada', 'Department VII is Parks and Cemeteries. The edge of R-118 names a different one.']] },
      { when: { jahr: 'j78' }, lines: [['ada', '1978 is when the lamps were sent. The edge of R-118 gives a different year.']] },
      { when: { jahr: 'j93' }, lines: [['ada', '1993 is the resignation itself. The print along its edge is older than that.']] },
      { when: { jahr: 'j91' }, lines: [['ada', 'Not 1991. The year is printed on the bottom edge of R-118.']] },
      { when: { typ: 'p' }, lines: [['ada', 'P is for Pension. The edge says Form W, and the guide explains the letters.']] },
      { when: { typ: 'r' }, lines: [['ada', 'R is for Resignation, and we’ve got that one already. The edge says Form W.']] },
      { when: { typ: 'd' }, lines: [['ada', 'Not Delivery. The edge says Form W, and the guide explains the letters.']] },
    ],
    otherwise: [['ada', 'The wheel turns, but no drawer opens. I need type, year and department from the bottom edge of R-118.']],
    done: 'b_w19',
    effects: [{ gain: 'k5-w19', who: 'ada' }],
    lines: [
      ['', 'A drawer slides open. Inside is one sheet: W-19, from 1987.'],
      ['ada', 'It’s a request for a new lamp at the harbour entrance, signed by Bodo. With a full stop, and with a coffee ring around his name.'],
      ['ada', 'There was a brown ring around the signature on the resignation, too. Maybe it’s the same one.'],
      ['ada', 'To be sure, I’d have to lay the two papers on top of each other, with light shining through from below.'],
    ],
  },
  {
    id: 'p5_light',
    title: 'Against the light',
    intro: 'W-19, the lamp request, lies underneath. Slide the resignation on top until the stain, the tear and the printed corners meet.',
    room: 'registratur',
    if: { all: ['b_l1', 'b_l2', { is: 'ada' }] },
    denied: [
      { if: { all: ['b_l1', 'b_l2'] }, lines: ['Both sheets are on the lamp. Ada has the best eye for lining them up.'] },
      { if: 'b_l1', lines: ['W-19, the lamp request, is on the lamp. Now it needs the copy of the resignation on top.'] },
      { if: 'b_l2', lines: ['The copy of the resignation is on the lamp. We still need the older paper it was made from.'] },
      { if: '!b_l1', lines: ['With light from below, we could compare two papers here. We need the resignation, and the paper its signature came from.'] },
    ],
    fields: [
      { id: 'lage', label: 'Position', options: opts({ genau: 'exactly on top', daneben: 'beside it' }) },
      { id: 'zweck', label: 'So what did Bodo really sign for, in 1987?', options: opts({ custody: 'Giving up custody of 41/78', lampe: 'Replacing a lamp', rente: 'Retiring', kopie: 'Handing out a copy' }) },
    ],
    solution: { lage: 'genau', zweck: 'lampe' },
    wrong: [
      { when: { lage: 'daneben' }, lines: [['ada', 'They don’t lie exactly on top of each other yet. The coffee ring is the easiest mark to follow.']] },
      { when: { zweck: 'custody' }, lines: [['ada', 'That’s what the resignation says. But the signature is older than that, so read the words on W-19.']] },
      { when: { zweck: 'rente' }, lines: [['ada', 'He retired in 1993, and he signed this in 1987. Read the words on W-19.']] },
      { when: { zweck: 'kopie' }, lines: [['ada', 'The copy was made this week. I mean what Bodo signed for in 1987, and that’s written on W-19.']] },
    ],
    otherwise: [['ada', 'The dark text is W-19. It says what he signed for.']],
    done: 'B',
    effects: [{ goto: 'registratur', who: 'mara' }, { goto: 'registratur', who: 'bodo' }, { gain: 'k5-comparison', who: 'ada' }],
    lines: [
      ['', 'Ada calls the others over.'],
      ['ada', 'Look at the ring around the name. Same stain, same torn hole, same corners. It isn’t just the same handwriting, it’s the same image.'],
      ['mara', 'So someone copied Bodo’s signature from a lamp request and put it on a resignation.'],
      ['bodo', 'I asked for a light. I never asked to leave anything.'],
      ['bodo', 'And they cut it a little short. That’s where my full stop went.'],
      ['ada', 'I’ll write this down. Mrs Jürgens wants it checked by her, and by the office that handed out the copy.'],
    ],
  },
  // ---------------------------------------------------------------- Mara
  {
    id: 'p5_register',
    title: 'Extract from the register',
    intro: 'Mara has written down what they suspect. Change each line until it says only what’s in the register.',
    room: 'fundbuero',
    if: { all: ['c_kopie', { is: 'mara' }] },
    denied: [
      { if: '!c_kopie', lines: [['tidemann', 'You may read that. But tell me first what you’re looking for.']] },
      { if: { any: [{ is: 'bodo' }, { is: 'ada' }] }, lines: ['Mara should write this. She writes receipts for a living, and Miss Tidemann asked for her.'] },
    ],
    fields: [
      { id: 'datum', label: 'Date', options: opts({ n11: '11 Nov', n9: '9 Nov', n10: '10 Nov' }) },
      { id: 'papier', label: 'Paper', options: opts({ r118: 'R-118', w19: 'W-19', p118: 'P-118', w07: 'W-07' }) },
      { id: 'was', label: 'What went out', options: opts({ orig: 'the original', drei: 'three copies', one: 'one working copy' }) },
      { id: 'an', label: 'Issued to', options: opts({ pers: 'Personnel', hafen: 'the Harbour Office', mann: 'a man with a folder' }) },
      { id: 'zweck', label: 'Purpose', options: opts({ rueck: 'for a resignation', aendern: 'to be altered', nichts: 'none stated' }) },
    ],
    solution: { datum: 'n10', papier: 'w19', was: 'one', an: 'hafen', zweck: 'nichts' },
    wrong: [
      { when: { papier: 'r118' }, lines: [['tidemann', 'The resignation was never here. I handed out an older paper.']] },
      { when: { papier: 'p118' }, lines: [['tidemann', 'Someone asked for P-118, but I didn’t hand it out. Read the next line.']] },
      { when: { papier: 'w07' }, lines: [['tidemann', 'W-07 is about a buoy, and it came back the same day.']] },
      { when: { datum: 'n11' }, lines: [['tidemann', 'On the eleventh I only handed out an umbrella.']] },
      { when: { datum: 'n9' }, lines: [['tidemann', 'The ninth is the line above. That was a different paper.']] },
      { when: { was: 'orig' }, lines: [['tidemann', 'The original stayed here. I handed out a copy.']] },
      { when: { was: 'drei' }, lines: [['tidemann', 'Not three. The register says how many.']] },
      { when: { an: 'pers' }, lines: [['tidemann', 'It ended up in Personnel. But that isn’t whom I gave it to.']] },
      { when: { an: 'mann' }, lines: [['tidemann', 'I hand papers out to offices. The register names one.']] },
      { when: { zweck: 'rueck' }, lines: [['tidemann', 'You may suspect that. But does the register say so?']] },
      { when: { zweck: 'aendern' }, lines: [['tidemann', 'Nobody told me that. Read the small print under the table.']] },
    ],
    otherwise: [['tidemann', 'Go line by line, please. The register is right next to you.']],
    done: 'c_reg',
    lines: [
      ['tidemann', '“10 November, W-19, one copy, to the Harbour Office. Purpose: none stated.” That is exactly what I know.'],
      ['mara', 'So the Harbour Office had Bodo’s old signature one day before he supposedly resigned.'],
      ['tidemann', 'That is your conclusion. It isn’t in my register, so it isn’t in your extract.'],
      ['mara', 'Fair enough. Now I need the rest of the story: who has been looking after 41/78 all year?'],
      ['tidemann', 'That was decided in the council. The minutes hang on the notice board in Personnel.'],
    ],
  },
  {
    id: 'p5_order',
    title: 'What happened to 41/78',
    intro: 'Five things happened to case 41/78, the missing lamps. Put them in order, oldest first.',
    room: 'personalamt',
    if: { all: ['c_reg', { is: 'mara' }] },
    denied: [
      { if: '!c_reg', lines: ['The council minutes from April and June are here, but nothing for the autumn. Miss Tidemann’s register might tell us what happened then.'] },
      { if: { any: [{ is: 'bodo' }, { is: 'ada' }] }, lines: ['Mara has the extract from the register. She should put this together.'] },
    ],
    fields: [1, 2, 3, 4, 5].map((n) => ({ id: `p${n}`, label: `Place ${n}`, options: minutes })),
    solution: { p1: 'winter', p2: 'april', p3: 'juni', p4: 'kopie', p5: 'r118' },
    wrong: [
      { when: { p5: 'kopie' }, lines: [['mara', 'The resignation already has the copied signature on it. So the copy must have been fetched before.']] },
      { when: { p1: 'april' }, lines: [['mara', 'In April Bodo was given the case. So it must have been opened before that.']] },
      { when: { p1: 'juni' }, lines: [['mara', 'When Bodo retired he kept the case. So he must have had it already.']] },
      { when: { p2: 'juni' }, lines: [['mara', 'In June Bodo keeps the case. So he must have been given it before that.']] },
      { when: { p1: 'winter', p2: 'april', p3: 'juni' }, lines: [['mara', 'Up to June that’s right. Now the two things from November.']] },
    ],
    otherwise: [['mara', 'That can’t be right. The lamps were sent in 1978, and that’s the oldest thing here.']],
    done: 'c_zeit',
    lines: [
      ['mara', 'So Bodo was given the case in April, and he kept it when he retired in June.'],
      ['mara', 'Then somebody fetched a copy of his signature, and a day later he’s supposed to have given it all up.'],
      ['juergens', 'If the resignation is false, he’s still the custodian. But what a custodian may sign, you’d have to look up.'],
      ['mara', 'Where?'],
      ['juergens', 'In the case folder, 41/78. It’s on the desk in the Records Office.'],
    ],
  },
  {
    id: 'p5_sign',
    title: 'Who may sign for 41/78?',
    intro: 'Three strips, one sentence. The case folder says how a custodian is named and what ends it. The minutes say who.',
    room: 'registratur',
    if: { all: ['c_zeit', { is: 'mara' }] },
    denied: [
      { if: '!c_zeit', lines: ['“For the name, see the minutes.” They’re on the notice board in Personnel, and they stop in June.'] },
      { if: { any: [{ is: 'bodo' }, { is: 'ada' }] }, lines: ['Mara needs a recipient who can sign. Let her work this out.'] },
    ],
    fields: [
      { id: 'wer', label: 'May sign', options: opts({ hafen: 'Harbour Office', boysen: 'Captain Boysen', bodo: 'Bodo Klee', tide: 'Miss Tidemann' }) },
      { id: 'grund', label: 'Because of', options: opts({ stempel: 'the NZ 4 stamp', notiz: 'the handling note', april: 'the April minutes', brauch: 'long habit' }) },
      { id: 'bis', label: 'Until', options: opts({ juni: '30 June', rente: 'he retires', zu: 'the case is closed', dienst: 'office hours end' }) },
    ],
    solution: { wer: 'bodo', grund: 'april', bis: 'zu' },
    wrong: [
      { when: { wer: 'hafen' }, lines: [['mara', 'They’d like to. The folder wants a named person, and an office hasn’t got a name.']] },
      { when: { wer: 'boysen' }, lines: [['mara', 'She brings it. If the one who brings it signs for it, I’m out of a job.']] },
      { when: { wer: 'tide' }, lines: [['mara', 'She’d do it properly. But nobody named her.']] },
      { when: { grund: 'stempel' }, lines: [['mara', 'A stamp says that something was stamped. It doesn’t name anybody.']] },
      { when: { grund: 'notiz' }, lines: [['mara', 'The handling note says what was seen tonight. It doesn’t appoint anyone.']] },
      { when: { grund: 'brauch' }, lines: [['mara', 'That’s how the crates got here. It’s not how you become a custodian.']] },
      { when: { bis: 'juni' }, lines: [['mara', 'On 30 June he stopped working. Item 2 of the minutes: the custody remains.']] },
      { when: { bis: 'rente' }, lines: [['mara', 'He has retired. There was cake. The custody stayed.']] },
      { when: { bis: 'dienst' }, lines: [['mara', 'Then it would have ended every day at five.']] },
    ],
    otherwise: [['mara', 'A person, a reason, an end. One of them doesn’t match the folder.']],
    done: 'C',
    lines: [
      ['mara', 'Bodo Klee. By the April minutes. Until the case is closed, or he gives it up himself.'],
      ['mara', 'So there’s exactly one sheet of paper between my parcel and a signature. R-118.'],
      ['mara', 'Best address I’ve had all night, and he isn’t allowed to open the door yet.'],
    ],
  },
  // ---------------------------------------------------------------- Together
  {
    id: 'p5_bundle',
    title: 'Bodo objects',
    intro: 'Five claims, and one paper to prove each. One of the six papers proves nothing.',
    room: 'personalamt',
    if: { all: [...READY.all, { is: 'bodo' }] },
    denied: [
      { if: READY, lines: [['juergens', 'The objection has to come from Mr Klee himself. It’s his name.']] },
      { if: { any: ['!d_tide', '!d_juer'] }, lines: [['juergens', 'I still need the comparison of the signatures. Checked by me, and by Miss Tidemann at Lost Property.']] },
      { if: '!C', lines: [['juergens', 'I still need to know who may sign for 41/78. It’s in the case folder in the Records Office.']] },
      { if: { any: ['!a_papers', '!a_zeuge'] }, lines: [['juergens', 'I still need two things: P-118 and R-118 compared, and a statement from Mr Rux in the lobby.']] },
    ],
    fields: [
      { id: 'amt', label: 'Bodo is still custodian of 41/78', options: cards },
      { id: 'bild', label: 'Both signatures are the same image', options: cards },
      { id: 'zweck', label: 'Bodo really signed for a lamp', options: cards },
      { id: 'weg', label: 'Somebody was given a copy of it', options: cards },
      { id: 'nacht', label: 'A folder reached Personnel that night', options: cards },
    ],
    solution: { amt: 'p118', bild: 'vergleich', zweck: 'w19', weg: 'auszug', nacht: 'rux' },
    wrong: [
      { when: { amt: 'r118' }, lines: [['juergens', 'R-118 says the opposite. Which paper made you custodian when you retired?']] },
      { when: { bild: 'r118' }, lines: [['juergens', 'R-118 shows only one of the signatures. Which paper shows both?']] },
      { when: { zweck: 'r118' }, lines: [['juergens', 'R-118 doesn’t mention a lamp. Which paper does?']] },
      { when: { weg: 'r118' }, lines: [['juergens', 'R-118 doesn’t say where the copy came from. Who writes down what’s handed out?']] },
      { when: { nacht: 'r118' }, lines: [['juergens', 'R-118 can’t tell us how it got here. Who was at the door that night?']] },
      { when: { bild: 'w19', zweck: 'vergleich' }, lines: [['bodo', 'Those two are the wrong way round. W-19 is the lamp request, and Ada’s sheet compares both signatures.']] },
      { when: { weg: 'rux', nacht: 'auszug' }, lines: [['bodo', 'Those two are the wrong way round. Mr Rux saw the folder arrive, and the register shows the copy going out.']] },
      { when: { amt: 'p118' }, lines: [['juergens', 'You’ve shown that you were custodian. Now look at the others again.']] },
    ],
    otherwise: [['juergens', 'Let’s start at the top. Which paper says that you’re still custodian?']],
    done: 'D',
    effects: [{ goto: 'personalamt', who: 'mara' }, { goto: 'personalamt', who: 'ada' }],
    lines: [
      ['', 'Mara and Ada come in as Bodo lays down the last sheet. Mrs Jürgens writes for a while, then reads it out.'],
      ['juergens', '“The two images are identical reproductions of the W-19 approval, not independent signatures.”'],
      ['juergens', '“R-118 challenged. Custody status pending formal objection and hearing.”'],
      ['mara', 'So Bodo hasn’t resigned?'],
      ['juergens', 'The letter is contested. It’s on hold until there’s a hearing, and until then he can’t sign for your parcel either.'],
      ['bodo', 'I used to think being in the right column made you safe. I was very good at columns.'],
      ['mara', 'You aren’t a column.'],
      ['ada', 'We can show where the copy came from. Not yet who made it.'],
      ['juergens', 'And you haven’t got long. The resignation takes effect when Thursday ends.'],
      ['ada', 'It’s already Friday on my watch.'],
      ['juergens', 'The official display still says Thursday.'],
      ['bodo', 'Then we need to find out who decides when Thursday ends.'],
      ['bodo', 'But Mara, you’ve got a bus to catch in the morning. Ada and I could take over from here.'],
      ['mara', 'You need someone who saw what happened tonight. I’m staying until we have that.'],
      ['', 'The telephone on the desk rings.'],
    ],
  },
];
