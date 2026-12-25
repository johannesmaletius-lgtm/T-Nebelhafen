import type { Line, Panel } from '../../core/types';

const YES_NO = [{ id: 'yes', label: 'identical' }, { id: 'no', label: 'different' }];
const SEEN = [{ id: 'seen', label: 'Seen' }, { id: 'not', label: 'Not seen' }];
const opts = (o: Record<string, string>) => Object.entries(o).map(([id, label]) => ({ id, label }));

export const CARDS = {
  p118: { title: 'P-118', src: 'Personnel', text: 'Retirement and custody, June 1993' },
  r118: { title: 'R-118', src: 'Personnel', text: 'Resignation, signed “(copy)”' },
  w19: { title: 'W-19, original', src: 'Records', text: 'Approval for a new lamp, 1987' },
  vergleich: { title: 'Comparison sheet', src: 'Ada, checked twice', text: 'Ring, tear and corners' },
  auszug: { title: 'Register extract', src: 'Lost Property', text: 'One working copy issued' },
  rux: { title: 'Rux’s statement', src: 'Lobby', text: 'What he saw, and what he didn’t' },
} as const;
const cards = Object.entries(CARDS).map(([id, c]) => ({ id, label: c.title }));

export const MINUTES = {
  winter: { src: 'Case folder', title: '41/78 is entered', text: '“In delivery.” Department IV still has nine staff and a kettle.' },
  april: { src: 'Minutes', title: 'Department IV is dissolved', text: 'Mr Klee looks up and is given 41/78.' },
  juni: { src: 'Minutes', title: 'Mr Klee retires', text: 'He gives back his keys. 41/78 stays with him. Cake.' },
  kopie: { src: 'Outgoing register', title: 'A copy of W-19 goes out', text: 'One, for the Harbour Office.' },
  r118: { src: 'R-118', title: 'Custody is supposed to end', text: '“At the close of Thursday.”' },
} as const;
const minutes = Object.entries(MINUTES).map(([id, c]) => ({ id, label: c.title }));

const statement = (id: string, label: string) => ({ id, label, options: SEEN });

/** Everything the objection rests on. */
export const READY = { all: ['a_papers', 'a_zeuge', 'C', 'd_tide', 'd_juer'] };

/** Miss Tidemann and Mrs Jürgens each check the comparison. */
export const TIDEMANN_SIGNS: Line[] = [
  ['tidemann', 'The left one is mine. W-19, original, with ring. That ring has annoyed me since 1987.'],
  ['tidemann', 'The right one isn’t mine. Other words. Same picture.'],
  'Would you sign that?',
  ['tidemann', 'That these are two papers and one image? Yes. After that I’d be guessing.'],
  ['', 'She signs on the first line. She doesn’t offer the second.'],
];
export const JUERGENS_SIGNS: Line[] = [
  ['juergens', 'W-19, a lamp. R-118, a custody. The same ring on both.'],
  ['juergens', 'Nobody spills coffee that accurately twice.'],
  ['bodo', 'I hardly managed it once.'],
  ['juergens', 'Two documents, one reproduced image. That I can certify. Who did it, I can’t.'],
  ['', 'She checks it a second time. Then she signs.'],
];
/** Bodo isn't in the room yet: she rings for him. */
export const BODO_RUFEN: Line[] = [
  ['juergens', 'Not over Mr Klee’s head. It’s his name on the glass.'],
  ['', 'She rings for him. Bodo is at the desk before she has put the receiver down.'],
  ...JUERGENS_SIGNS,
];

export const panels: Panel[] = [
  // ---------------------------------------------------------------- Bodo
  {
    id: 'p5_papers',
    title: 'Two papers, one name',
    intro: 'P-118 and R-118, side by side. Circle every detail that is identical on both. What is left over is the quarrel.',
    room: 'personalamt',
    if: { all: ['a_akten', { is: 'bodo' }] },
    denied: [
      { if: '!a_akten', lines: [['juergens', 'Those are personnel papers. They come out for the person named in them.']] },
      { if: { any: [{ is: 'mara' }, { is: 'ada' }] }, lines: ['Bodo should do this one. He knows what he signed.'] },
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
      { when: { zug: 'yes' }, lines: [['bodo', 'Nearly. Look at the very end of the name. On one of them I stop. On the other I just run out.']] },
      { when: { was: 'yes' }, lines: [['bodo', 'One ends my service. The other ends my custody of a single old case. Those are two different goodbyes.']] },
      { when: { wann: 'yes' }, lines: [['bodo', 'June and November. Even in this building those are different months.']] },
      { when: { name: 'no' }, lines: [['bodo', 'No, that’s me on both. I’m quite sure about the name.']] },
      { when: { dept: 'no' }, lines: [['bodo', 'Department IV on both sheets. That much they copied correctly.']] },
      { when: { nr: 'no' }, lines: [['bodo', '118 on both. I’ve had that number longer than my coat.']] },
    ],
    otherwise: [['bodo', 'Line by line, left and right. Circle only what is the same.']],
    done: 'a_papers',
    lines: [
      ['bodo', 'The name is mine, the department was mine, and 118 is still my number. After that the papers part company.'],
      ['juergens', 'One ends your service, in June. The other ends your custody of the outstanding case, when Thursday closes.'],
      ['bodo', 'Retired, yes. Relieved of 41/78, no. I never signed that.'],
      ['bodo', 'And there’s no full stop. I’ve signed that way since my first day. They used to say it made my name look like the end of a sentence.'],
      ['juergens', 'That isn’t enough by itself, Mr Klee.'],
      ['bodo', 'Quite right. It’s only a reason to look.'],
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
    intro: 'Three rings: case type, year, department. The older print along the edge of R-118 has all three. The brass guide says what the letters mean.',
    room: 'registratur',
    if: { is: 'ada' },
    denied: [
      { if: { is: 'mara' }, lines: ['Three rings, one click, and a machine that sulks when you’re wrong. Ada would like this.'] },
      { if: { is: 'bodo' }, lines: ['I always had to turn it four times. Ada will hear where it catches.'] },
    ],
    fields: [
      { id: 'typ', label: 'Case type', options: opts({ p: 'Pension', w: 'Maintenance', r: 'Resignation', d: 'Delivery' }) },
      { id: 'jahr', label: 'Year', options: opts({ j93: '93', j78: '78', j91: '91', j87: '87' }) },
      { id: 'abt', label: 'Department', options: opts({ ii: 'II', vii: 'VII', iv: 'IV' }) },
    ],
    solution: { typ: 'w', jahr: 'j87', abt: 'iv' },
    wrong: [
      { when: { abt: 'ii' }, lines: [['ada', 'Department II is Harbour Dues. They never signed for anything in their lives.']] },
      { when: { abt: 'vii' }, lines: [['ada', 'Department VII, Parks and Cemeteries. The edge of the copy says something else.']] },
      { when: { jahr: 'j78' }, lines: [['ada', '1978 is the consignment. I want the paper the signature came from. Same digits, other way round.']] },
      { when: { jahr: 'j93' }, lines: [['ada', '1993 is where R-118 is filed. The print along its edge is older than that.']] },
      { when: { jahr: 'j91' }, lines: [['ada', 'Nothing with a coffee ring in 1991. They must have had saucers.']] },
      { when: { typ: 'p' }, lines: [['ada', 'P is for Pension. That’s how he left. The edge says Form W.']] },
      { when: { typ: 'r' }, lines: [['ada', 'That’s the resignation again. I need what’s underneath it.']] },
      { when: { typ: 'd' }, lines: [['ada', 'Deliveries. Mara would enjoy it. But the edge says Form W.']] },
    ],
    otherwise: [['ada', 'The wheel clicks, but no drawer opens. The edge of R-118 has the reference.']],
    done: 'b_w19',
    effects: [{ gain: 'k5-w19', who: 'ada' }],
    lines: [
      ['', 'A drawer slides out by a hand’s breadth. Department IV, 1987, Maintenance, W-19.'],
      ['ada', '“Approval to replace a navigation-aid lamp. Bodo Klee.” With a full stop. And a coffee ring.'],
      ['ada', 'The top punch hole is torn as well. This paper has had a life.'],
      ['ada', 'Now I want R-118 next to it. On glass, with a lamp underneath.'],
    ],
  },
  {
    id: 'p5_light',
    title: 'Against the light',
    intro: 'W-19 lies on the glass. The copy of R-118 lies on top and can be moved. Look for marks that belong to neither text.',
    room: 'registratur',
    if: { all: ['b_l1', 'b_l2', { is: 'ada' }] },
    denied: [
      { if: { all: ['b_l1', 'b_l2'] }, lines: ['Both sheets are on the glass. Ada has the eye for this.'] },
      { if: 'b_l1', lines: ['W-19 is on the glass. Bodo has the copy of R-118. It’s missing on top.'] },
      { if: 'b_l2', lines: ['The copy of R-118 is on the glass. There’s nothing underneath to compare it with yet.'] },
      { if: '!b_l1', lines: ['A strong lamp and a sheet of glass. It wants two papers, one on top of the other.'] },
    ],
    fields: [
      { id: 'lage', label: 'Position', options: opts({ genau: 'exactly on top', daneben: 'beside it' }) },
      { id: 'zweck', label: 'So what was this signature given for, in 1987?', options: opts({ custody: 'Giving up custody of 41/78', lampe: 'Replacing a lamp', rente: 'Retiring', kopie: 'Handing out a copy' }) },
    ],
    solution: { lage: 'genau', zweck: 'lampe' },
    wrong: [
      { when: { lage: 'daneben' }, lines: [['ada', 'Not on top of each other yet. The ring is the easiest mark to follow.']] },
      { when: { zweck: 'custody' }, lines: [['ada', 'That’s what the new words say. In 1987 nobody had given him 41/78 to give up.']] },
      { when: { zweck: 'rente' }, lines: [['ada', 'He retired in 1993. This ink is six years older.']] },
      { when: { zweck: 'kopie' }, lines: [['ada', 'The copying came later. Read the words that belong to the original, the dark ones.']] },
    ],
    otherwise: [['ada', 'The dark text is the original. What was it for?']],
    done: 'B',
    effects: [{ goto: 'registratur', who: 'mara' }, { goto: 'registratur', who: 'bodo' }, { gain: 'k5-comparison', who: 'ada' }],
    lines: [
      ['', 'Ada calls the others over.'],
      ['ada', 'Look at this ring around the name. Same stain, same tear. Even the fibres line up. It’s the same image, not just the same handwriting.'],
      ['mara', 'Someone cut the signature out of a lamp maintenance form and put it on a resignation.'],
      ['bodo', 'The old request was for a light. It wasn’t a request to leave anything.'],
      ['bodo', 'And they trimmed it a little short. My full stop is still on the lamp.'],
      ['ada', 'I’ll write down what’s on the glass. It needs two people to check it who aren’t us.'],
    ],
  },
  // ---------------------------------------------------------------- Mara
  {
    id: 'p5_register',
    title: 'Extract from the register',
    intro: 'Mara’s first draft is what everyone in the lobby assumes. Change each line until it says only what the register says.',
    room: 'fundbuero',
    if: { all: ['c_kopie', { is: 'mara' }] },
    denied: [
      { if: '!c_kopie', lines: [['tidemann', 'The register is open to inspection. To people who have asked.']] },
      { if: { any: [{ is: 'bodo' }, { is: 'ada' }] }, lines: ['Mara writes receipts for a living. This is one.'] },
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
      { when: { papier: 'r118' }, lines: [['tidemann', 'R-118 has never crossed this counter. Read the line, not the rumour.']] },
      { when: { papier: 'p118' }, lines: [['tidemann', 'P-118 stayed where it was. The applicant was told to write. I hear he did.']] },
      { when: { papier: 'w07' }, lines: [['tidemann', 'W-07 was a buoy. It went out and came back. Unlike some people.']] },
      { when: { datum: 'n11' }, lines: [['tidemann', 'On the eleventh there was one umbrella.']] },
      { when: { datum: 'n9' }, lines: [['tidemann', 'The ninth is the line above. Use a ruler if it helps.']] },
      { when: { was: 'orig' }, lines: [['tidemann', 'I do not hand out originals for that. I handed out one copy.']] },
      { when: { was: 'drei' }, lines: [['tidemann', 'One. Had they asked for three, I’d have been less surprised.']] },
      { when: { an: 'pers' }, lines: [['tidemann', 'Where it ended up is one thing. Whom I issued it to is written here.']] },
      { when: { an: 'mann' }, lines: [['tidemann', 'I issue to offices. Whether there was a man attached isn’t recorded.']] },
      { when: { zweck: 'rueck' }, lines: [['tidemann', 'Is that written there? Then it won’t be written here either.']] },
      { when: { zweck: 'aendern' }, lines: [['tidemann', 'Had anyone stated that, I would have remembered the conversation.']] },
    ],
    otherwise: [['tidemann', 'Line by line. The register is right next to you.']],
    done: 'c_reg',
    lines: [
      ['tidemann', '“10 November. W-19. One working copy. Harbour Office. No purpose stated.” That is exactly what I know.'],
      ['mara', 'It doesn’t say who collected it.'],
      ['tidemann', 'No. It’s very clear about not saying it.'],
      ['tidemann', 'I’ll stamp your extract. It’s the first one in years without an opinion in it.'],
    ],
  },
  {
    id: 'p5_order',
    title: 'What happened to 41/78',
    intro: 'Five slips for the notice board, oldest at the top. The minutes have dates. For the rest, ask what had to exist first.',
    room: 'personalamt',
    if: { all: ['c_reg', { is: 'mara' }] },
    denied: [
      { if: '!c_reg', lines: ['Minutes from April and June. The autumn is missing. The outgoing register at Lost Property would fill that gap.'] },
      { if: { any: [{ is: 'bodo' }, { is: 'ada' }] }, lines: ['Mara has the extract. She should pin it up.'] },
    ],
    fields: [1, 2, 3, 4, 5].map((n) => ({ id: `p${n}`, label: `Place ${n}`, options: minutes })),
    solution: { p1: 'winter', p2: 'april', p3: 'juni', p4: 'kopie', p5: 'r118' },
    wrong: [
      { when: { p5: 'kopie' }, lines: [['mara', 'The resignation has the signature on it. So somebody had to fetch the signature first.']] },
      { when: { p1: 'april' }, lines: [['mara', 'You can’t hand somebody a case that hasn’t been opened yet. 41/78 is older than April.']] },
      { when: { p1: 'juni' }, lines: [['mara', 'He was allowed to keep the case when he retired. So he already had it.']] },
      { when: { p2: 'juni' }, lines: [['mara', 'In June he keeps 41/78. For that, somebody has to have given it to him.']] },
      { when: { p1: 'winter', p2: 'april', p3: 'juni' }, lines: [['mara', 'Down to June it’s right. Now the November ones.']] },
    ],
    otherwise: [['mara', 'That doesn’t add up. The consignment is the oldest thing here. Then the department, then the man.']],
    done: 'c_zeit',
    lines: [
      ['mara', 'Department gone in April, Bodo gone in June, copy out in November. And 41/78 stays open the whole way down.'],
      ['juergens', 'Nobody ever closed it. We only closed everything around it.'],
      ['mara', 'Then somebody still has to be able to sign for it.'],
      ['juergens', 'That will be in the case folder. Records Office, on the desk.'],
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
    title: 'The objection',
    intro: 'Five claims, six papers. Put each paper where it proves something. One proves nothing but itself.',
    room: 'personalamt',
    if: { all: [...READY.all, { is: 'bodo' }] },
    denied: [
      { if: READY, lines: [['juergens', 'The objection has to come from the person concerned. That’s Mr Klee.']] },
      { if: { any: ['!d_tide', '!d_juer'] }, lines: [['juergens', 'I’d need the comparison first. Checked by me, and by the office that issued the copy.']] },
      { if: '!C', lines: [['juergens', 'And who holds 41/78, if you please? From the case folder, not from memory.']] },
      { if: { any: ['!a_papers', '!a_zeuge'] }, lines: [['juergens', 'Still missing: the two papers compared, and a statement from whoever took the folder in.']] },
    ],
    fields: [
      { id: 'amt', label: 'Bodo holds 41/78 until it is closed', options: cards },
      { id: 'bild', label: 'Two papers carry one and the same image', options: cards },
      { id: 'zweck', label: 'He really signed for a lamp', options: cards },
      { id: 'weg', label: 'A copy left the archive on 10 November', options: cards },
      { id: 'nacht', label: 'A blue folder came to Personnel that night', options: cards },
    ],
    solution: { amt: 'p118', bild: 'vergleich', zweck: 'w19', weg: 'auszug', nacht: 'rux' },
    wrong: [
      { when: { amt: 'r118' }, lines: [['juergens', 'R-118 is what you’re objecting to. It can’t be its own witness.']] },
      { when: { bild: 'r118' }, lines: [['juergens', 'A copied signature alone proves only that there’s a copier. Who compared it with something?']] },
      { when: { zweck: 'r118' }, lines: [['juergens', 'R-118 doesn’t mention a lamp. That is rather the point.']] },
      { when: { weg: 'r118' }, lines: [['juergens', 'R-118 says “(copy)”. It doesn’t say when that copy was fetched, or where.']] },
      { when: { nacht: 'r118' }, lines: [['juergens', 'The paper didn’t see itself arrive. Someone at the door did.']] },
      { when: { bild: 'w19', zweck: 'vergleich' }, lines: [['bodo', 'Those two are the wrong way round. The sheet compares. The original only wants a lamp.']] },
      { when: { weg: 'rux', nacht: 'auszug' }, lines: [['bodo', 'Mr Rux saw the folder arrive. The register saw the copy leave. The other way round, please.']] },
      { when: { amt: 'p118' }, lines: [['juergens', 'The custody is proven. Look again at the others: who compared, who issued, who saw?']] },
    ],
    otherwise: [['juergens', 'Start with the custody. Which paper gave it to you, and says for how long?']],
    done: 'D',
    effects: [{ goto: 'personalamt', who: 'mara' }, { goto: 'personalamt', who: 'ada' }],
    lines: [
      ['', 'Mara and Ada come in as the last sheet goes on the pile. Mrs Jürgens writes. It takes a while. She reads it out.'],
      ['juergens', '“The two images are identical reproductions of the W-19 approval, not independent signatures. R-118 challenged. Custody status pending formal objection and hearing.”'],
      ['mara', 'You didn’t write those words, Bodo.'],
      ['bodo', 'I know. We needed to make it possible for her to know.'],
      ['bodo', 'I used to think being in the right column made you safe. I was very good at columns.'],
      ['mara', 'You aren’t a column.'],
      ['ada', 'We can show where the copy came from. Not yet who made it.'],
      ['juergens', 'I’ll mark the later document as contested. I can’t change the custody designation myself, but there’s a proper procedure.'],
      ['mara', 'There always is.'],
      ['juergens', 'The resignation takes effect when Thursday ends.'],
      ['ada', 'It’s already Friday on my watch.'],
      ['juergens', 'The official display still says Thursday.'],
      ['bodo', 'Then we need to establish which Thursday they’re using.'],
      ['bodo', 'Mara, you’ve got a bus. Ada could take over from here.'],
      ['mara', 'You don’t need another person carrying things for you. You need someone who saw what happened. I’m staying until we have that.'],
      ['', 'The telephone rings.'],
    ],
  },
];
