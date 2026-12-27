import { combine, fallbacks, handover } from '../../content/lines';
import type { Condition, Content, Line, Rule } from '../../core/types';
import { EINTRAG, TINTE, ZUSTELLUNG, dialogues } from './dialogues';
import { panels } from './panels';
import { rooms } from './rooms';

// Flags: b_ Bodo · m_ Mara (lower case = step on the way) · B objection received · M pink copies read ·
// t_ Ada, T tape registered · Z evidence handed over, end of the chapter. '~' is cosmetic.
// Ink: b_trocken the stamp is dry · b_glas Matthes filled a jar · b_tinte it is on the stamp · b_stempel objection stamped.
// Tape: t_frage what evidence needs · t_schutz nobody can record over it.

/** A copy given to the wrong house. */
const wrongCopy = (npc: string, item: string, line: string): Rule => ({ id: `${npc}_${item}`, verb: 'geben', on: npc, item, lines: [[npc, line]] });
/** Giving a copy does the same as asking for the signature, including the refusal of an empty section. */
const sign = (npc: string, item: string, flag: string, full: string, empty: string): Rule[] => {
  const topics = dialogues.find((d) => d.npc === npc)!.topics;
  const lines = (id: string): Line[] => topics.find((t) => t.id === id)!.lines!;
  return [
    { id: `sign_${npc}`, verb: 'geben', on: npc, item, if: 'b_teile', effects: [{ set: flag }, { lose: item }], lines: lines(full) },
    { id: `sign_${npc}_empty`, verb: 'geben', on: npc, item, lines: lines(empty) },
  ];
};
const atCounter: Condition = { all: ['B', 'm_frei', '!M2', { is: 'mara' }, { in: 'fundbuero' }] };
/** Only while the stamp is dry: clever places to look for ink. */
const DRY: Condition = { all: ['b_trocken', '!b_tinte', '!b_stempel'] };
const dry = (on: string, lines: Line[]): Rule => ({ id: `trocken_${on}`, verb: 'benutzen', on, item: 'k5-stempel', if: DRY, lines });
/** Only while the hole in the cassette is glued shut: clever tools for it. */
const LOCK: Condition = { all: ['t_frage', '!t_schutz', '!T'] };
const pointed = (on: string, lines: Line[]): Rule => ({ id: `spitz_${on}`, verb: 'benutzen', on, item: 'kassette', if: LOCK, lines });
/** People take a thing with Give and with Use. */
const give = (r: Rule): Rule => ({ ...r, id: `${r.id}_gib`, verb: 'geben' });
const both = (r: Rule): Rule[] => [r, give(r)];
const topic = (npc: string, id: string): Line[] => dialogues.find((d) => d.npc === npc)!.topics.find((t) => t.id === id)!.lines!;
const NOT_HER_JOB: Line[] = [['sommer', 'Those are for witnesses. If the inspector signs as well, somebody has to inspect me.']];

const EINGEFAERBT: Line[] = [
  ['', 'Bodo dabs the cuttlefish ink onto the rubber, one corner at a time.'],
  ['bodo', 'Black and permanent. It smells of low tide, but the rules only mention the colour.'],
];
const GESTEMPELT: Line[] = [
  ['', 'Bodo stamps all three copies: NZ 4, oval, double rim, and perfectly straight.'],
  ['bodo', 'All night we’ve seen this mark on deliveries that never happened. Now it’s on something that’s true.'],
];
const SPITZE: Line[] = [
  ['', 'Ada sets the steel tip of the umbrella on the paper strip and leans on it. The paper gives way with a crack.'],
  ['ada', 'The hole is open. Any machine can play this tape now, but none of them can record over it.'],
];

export const content: Content = {
  id: 'nebelhafen-k9',
  end: 'Z',
  start: {
    room: 'k5-hafenplatz',
    active: 'mara',
    unlocked: ['mara', 'bodo', 'ada'],
    // By now the three of them know the town. Every way is open.
    discovered: rooms.map((r) => r.id),
    inventory: { mara: ['paket'], bodo: ['nachweis', 'k5-stempel'], ada: ['kassette'] },
    rooms: { mara: 'k5-hafenplatz', bodo: 'k5-hafenplatz', ada: 'k5-hafenplatz' },
  },
  intro: [
    ["", "Harbour Square, ten past six. The sky is beginning to lighten."],
    ["sommer", "I’ve read the Gazette’s proof. I hold a hearing at eight. I need originals now, not a newspaper."],
    ["bodo", "My department’s case 41/78. Forty-one lamps, never received. Apparently I’m supposed to have resigned from it."],
    ["mara", "Would you believe I can carry this parcel all over town and still be forbidden to make one delivery?"],
    ["sommer", "File the objection, Mr Klee. Then you can accept it in front of a witness."],
    ["ada", "And my recording?"],
    ["sommer", "Register it with Miss Tidemann. If I can ask questions about the original tape, I will."],
    ["mara", "Right. One delivery. Then I’m finally a former courier."],
  ],
  rooms,
  dialogues,
  panels,
  fallbacks,
  combine,
  handover,

  actors: [
    { id: 'mara', name: 'Mara' },
    { id: 'bodo', name: 'Bodo' },
    { id: 'ada', name: 'Ada' },
    { id: 'sommer', name: 'Ms Sommer' },
    { id: 'tidemann', name: 'Miss Tidemann' },
    { id: 'rux', name: 'Rux' },
    { id: 'quast', name: 'Dr Quast' },
    { id: 'matthes', name: 'Matthes' },
    { id: 'boysen', name: 'Boysen' },
  ],

  items: [
    { id: 'paket', name: 'Parcel', look: { mara: 'Tied, sealed, unopened. It’s for the custodian of case 41/78 at Old Pier 4, the person in charge of the lost lamps.', bodo: 'For the custodian of case 41/78. It reads oddly when that might be oneself.', ada: 'Mara’s parcel. It weighs as much as a stack of paper, so it isn’t a radio.' } },
    { id: 'nachweis', name: 'Maintenance Certificate 23-b', look: { bodo: 'It got us into the lighthouse last night. Case 41/78, Thursday 11 November, approved by me.', alle: 'It got us into the lighthouse last night. Case 41/78, Thursday 11 November, approved: Klee.' } },
    { id: 'k5-stempel', name: 'NZ 4 stamp', look: { bodo: 'The stamp of my old department, Department IV. Somebody went on using it after we closed, until Dr Quast handed it to me.', alle: 'The stamp of Bodo’s old department. Oval, double rim, and it says NZ 4.' } },
    { id: 'kassette', name: 'Radio message on tape', look: { ada: 'A radio message from the Harbour Office: “Friday, transfer”. Received on Thursday at 21:10, long before they cancelled Friday.', alle: 'Ada’s tape of a radio message. On Thursday at 21:10 the Harbour Office announced “Friday, transfer”.' } },
    { id: 'k9-tinte', name: 'Jar of cuttlefish ink', look: { bodo: 'Cuttlefish ink, black and permanent. It only has to get onto the rubber of the stamp.', alle: 'Cuttlefish ink from Matthes’ barrel. It never washes out, as you can see from her cuffs.' } },
    { id: 'k5-vordruck', name: 'Objection form, loose', look: 'Three loose sheets and two sheets of carbon paper. They still have to be stacked.' },
    { id: 'k5-weiss', name: 'White copy', look: { bodo: 'The objection, first copy. White is for the authority, so a witness from the Town Hall signs it.', alle: 'Bodo’s objection, first copy. White is for the authority, so somebody from the Town Hall has to sign.' } },
    { id: 'k5-gelb', name: 'Yellow copy', look: { bodo: 'The objection, second copy. Yellow is for the store, so a witness from the Fish Hall signs it.', alle: 'Bodo’s objection, second copy. Yellow is for the store, so somebody from the Fish Hall has to sign.' } },
    { id: 'k5-rosa', name: 'Pink copy', look: { bodo: 'The objection, third copy. Pink is for the ship, so a witness from on board signs it.', alle: 'Bodo’s objection, third copy. Pink is for the ship, so somebody from the ferry has to sign.' } },
    { id: 'k5-widerspruch', name: 'Objection, in triplicate', look: { bodo: 'My objection, signed three times. By one who wants to go home, one who wants to sell and one who wants to sail.', alle: 'Bodo’s objection. White, yellow, pink, and all three copies are signed.' } },
    { id: 'k9-quittung', name: 'Delivery receipt', look: { mara: 'The receipt for the parcel, delivered at 06:40. Signed “Bodo Klee.”, with the full stop.', bodo: 'My signature on Mara’s receipt. Written by me, today, on purpose.', ada: 'The receipt for the parcel. That signature is a real one, not a copy.' } },
    { id: 'k5-durchschlaege', name: 'Fifteen pink copies', look: { mara: 'So that’s what I was carrying. Fifteen years of delivery notes for case 41/78.', bodo: 'The ship’s copies of fifteen delivery notes for case 41/78. Neatly punched.', ada: 'Carbon copies, one a year since 1979. They still show who pressed down on them.' } },
  ],

  rules: [
    // ---------------------------------------------------------------- Harbour Square
    { id: 'fahrplan_lesen', verb: 'ansehen', on: 'fahrplan', doc: 'fahrplan', lines: ['The ferry was meant to leave on Friday at nine. Somebody has crossed that out.'] },
    { id: 'telefon_heben', verb: 'benutzen', on: 'telefon', lines: ['A dialling tone. But nobody we need is on the telephone, they’re all here.'] },
    { id: 'aussen_klingel', verb: 'benutzen', on: 'schalter_aussen', lines: ['It rings. Inside, Miss Tidemann says: “The door is open, the counter isn’t.”'] },
    { id: 'moewe_nehmen', verb: 'nehmen', on: 'moewe', lines: ['The seagull moves along one bollard. She doesn’t want to be a witness.'] },
    { id: 'fisch_nehmen', verb: 'nehmen', on: 'fischstand', lines: [['matthes', 'That’s for sale, not for picking up. Pay first.']] },
    { id: 'turm_benutzen', verb: 'benutzen', on: 'weg_turm', lines: ['Not now. Everything Ms Sommer asked for is down here.'] },

    // ---------------------------------------------------------------- Bodo: the objection
    {
      id: 'aushang_bodo', verb: 'ansehen', on: 'aushang', if: { is: 'bodo' }, doc: 'aushang', effects: [{ set: 'b_frist' }],
      lines: ['My resignation from case 41/78. It takes effect “at the close of Thursday 11 November 1993”.', 'At the close of Thursday. Somebody chose that wording with great care, and then somebody made Thursday longer.'],
    },
    { id: 'aushang_andere', verb: 'ansehen', on: 'aushang', doc: 'aushang', lines: ['It says Bodo has resigned from case 41/78. He should read it himself, he always finds a door in these things.'] },
    {
      id: 'uhr_bodo', verb: 'ansehen', on: 'saaluhr', if: { is: 'bodo' }, effects: [{ set: 'b_uhr' }],
      lines: ['The hands say ten past six in the morning. But the plate underneath says THU 11.', 'So in this building Thursday the eleventh hasn’t closed. It’s still going.'],
    },
    { id: 'uhr_andere', verb: 'ansehen', on: 'saaluhr', lines: ['The chamber clock. The plate says THU 11, so in here it’s still Thursday.'] },
    { id: 'treppe_benutzen', verb: 'benutzen', on: 'treppe_uhr', lines: ['Not yet. Up there we can only change the clock, and first the files down here have to say Friday.'] },
    {
      id: 'nachweis_rux', verb: 'geben', on: 'rux', item: 'nachweis', if: { all: ['b_theorie', '!b_amt'] },
      effects: [{ set: 'b_amt' }, { gain: 'k5-vordruck', who: 'bodo' }],
      lines: [
        ['rux', 'A maintenance certificate for case 41/78, issued on Thursday the eleventh. Approved: Klee.'],
        ['bodo', 'It got us into the lighthouse last night. And it shows that I was in charge of the case on Thursday.'],
        ['rux', 'And officially it’s still Thursday. Then I may give you the form, in three copies.'],
        ['bodo', 'Thank you. At last, something I know how to do.'],
        ['', 'Rux unlocks a cupboard. The form is three loose sheets, with two sheets of carbon paper.'],
      ],
    },
    { id: 'nachweis_danach', verb: 'geben', on: 'rux', item: 'nachweis', if: 'b_amt', lines: [['rux', 'I’ve seen it, thank you. You have your form.']] },
    { id: 'nachweis_frueh', verb: 'geben', on: 'rux', item: 'nachweis', lines: [['rux', 'A certificate approved by you. But according to the notice board you’ve resigned, so first I need to know whether that still counts.']] },
    {
      id: 'vordruck_lesen', verb: 'ansehen', on: 'k5-vordruck', if: { is: 'bodo' }, doc: 'merkblatt', effects: [{ set: '~b_merk' }],
      lines: ['The leaflet says in which order the sheets go, and that the carbon paper lies ink side down.', 'I need something hard to write on. The council table will do.'],
    },
    { id: 'vordruck_andere', verb: 'ansehen', on: 'k5-vordruck', doc: 'merkblatt', lines: ['Three sheets, two of carbon paper, and a leaflet that says how to stack them. Bodo will love this.'] },
    { id: 'vordruck_tisch', verb: 'benutzen', on: 'ratstisch', item: 'k5-vordruck', panel: 'durchschlag' },
    { id: 'tisch_satz', verb: 'benutzen', on: 'ratstisch', if: { all: ['b_amt', '!b_satz'] }, panel: 'durchschlag' },
    ...['k5-weiss', 'k5-gelb', 'k5-rosa'].map((item): Rule => ({ id: `abschnitt_${item}`, verb: 'benutzen', on: 'ratstisch', item, if: '!b_teile', panel: 'abschnitte' })),
    { id: 'tisch_abschnitte', verb: 'benutzen', on: 'ratstisch', if: { all: ['b_satz', '!b_teile'] }, panel: 'abschnitte' },
    ...sign('rux', 'k5-weiss', 'b_weiss', 'rx_schreiben', 'rx_leer'),
    ...sign('matthes', 'k5-gelb', 'b_gelb', 'mt_schreiben', 'mt_leer'),
    ...sign('boysen', 'k5-rosa', 'b_rosa', 'by_schreiben', 'by_leer'),
    wrongCopy('rux', 'k5-gelb', 'Yellow is for the store. I’m the authority, and mine is the white one.'),
    wrongCopy('rux', 'k5-rosa', 'Pink is for the ship. I’m the authority, and mine is the white one.'),
    wrongCopy('matthes', 'k5-weiss', 'White is for the Town Hall. All I could do with it is wrap a herring.'),
    wrongCopy('matthes', 'k5-rosa', 'Pink is for the ship. The only pink thing on this stall is the salmon.'),
    wrongCopy('boysen', 'k5-weiss', 'White’s for the office! Haven’t you got anything in pink?'),
    wrongCopy('boysen', 'k5-gelb', 'Yellow’s for the store! On a ship, yellow means quarantine!'),
    ...['k5-weiss', 'k5-gelb', 'k5-rosa'].map((item): Rule => ({ id: `sommer_${item}`, verb: 'geben', on: 'sommer', item, lines: NOT_HER_JOB })),
    {
      id: 'stempeln', verb: 'benutzen', on: 'k5-widerspruch', item: 'k5-stempel', if: { all: [{ is: 'bodo' }, 'b_tinte', '!b_stempel'] }, effects: [{ set: 'b_stempel' }],
      lines: GESTEMPELT,
    },
    { id: 'stempeln_nochmal', verb: 'benutzen', on: 'k5-widerspruch', item: 'k5-stempel', if: 'b_stempel', lines: ['All three copies are stamped. Now the objection belongs in the incoming tray.'] },
    {
      id: 'stempeln_trocken', verb: 'benutzen', on: 'k5-widerspruch', item: 'k5-stempel', if: { all: [{ is: 'bodo' }, '!b_trocken'] }, effects: [{ set: 'b_trocken' }],
      lines: [['', 'Bodo presses the stamp down on the white copy. The paper stays white.'], ['bodo', 'It has run dry. I need ink, and it has to be the sort that nobody can wash off a file.']],
    },
    { id: 'stempeln_noch_trocken', verb: 'benutzen', on: 'k5-widerspruch', item: 'k5-stempel', if: { is: 'bodo' }, lines: ['The stamp is still dry. It needs black ink that doesn’t wash off.'] },
    { id: 'stempeln_andere', verb: 'benutzen', on: 'k5-widerspruch', item: 'k5-stempel', lines: ['Stamping is Bodo’s job. It has to be done by the person in charge of the case.'] },
    // Ink straight from the sea: ask for it, reach for it or dip the stamp.
    ...(['benutzen', 'nehmen'] as const).map((verb): Rule => ({
      id: `fass_${verb}`, verb, on: 'fass', if: { all: [{ is: 'bodo' }, 'b_trocken', '!b_glas'] }, effects: [{ set: 'b_glas' }, { gain: 'k9-tinte' }],
      lines: [['matthes', 'Hands out of my barrel! What do you want with my cuttlefish?'], ['bodo', 'It’s their ink I need. My stamp has run dry.'], ...TINTE],
    })),
    {
      id: 'fass_stempel', verb: 'benutzen', on: 'fass', item: 'k5-stempel', if: { all: [{ is: 'bodo' }, 'b_trocken', '!b_glas'] }, effects: [{ set: 'b_glas' }, { gain: 'k9-tinte' }],
      lines: [['matthes', 'Not in there, you’ll squash them! Is it the ink you’re after?'], ['bodo', 'It is. My stamp has run dry.'], ...TINTE],
    },
    ...both({
      id: 'matthes_stempel', verb: 'benutzen', on: 'matthes', item: 'k5-stempel', if: { all: [{ is: 'bodo' }, 'b_trocken', '!b_glas'] }, effects: [{ set: 'b_glas' }, { gain: 'k9-tinte' }],
      lines: topic('matthes', 'mt_tinte'),
    }),
    { id: 'fass_stempel_glas', verb: 'benutzen', on: 'fass', item: 'k5-stempel', if: { all: ['b_glas', '!b_tinte'] }, lines: ['There’s a jar of the ink already. That’s tidier than dipping the stamp in the barrel.'] },
    { id: 'fass_zu', verb: 'nehmen', on: 'fass', lines: [['matthes', 'Hands out of my barrel. They squirt ink, and you’ll never get it out of that coat.']] },
    { id: 'fass_zu_benutzen', verb: 'benutzen', on: 'fass', lines: [['matthes', 'Hands out of my barrel. They squirt ink, and you’ll never get it out of that coat.']] },
    {
      id: 'tinte_kurz', verb: 'benutzen', on: 'k5-stempel', item: 'k9-tinte', if: { all: [{ is: 'bodo' }, { mode: 'entspannt' }, { has: 'k5-widerspruch' }] },
      effects: [{ set: 'b_tinte' }, { set: 'b_stempel' }, { lose: 'k9-tinte' }], lines: [...EINGEFAERBT, ...GESTEMPELT],
    },
    { id: 'tinte_stempel', verb: 'benutzen', on: 'k5-stempel', item: 'k9-tinte', if: { is: 'bodo' }, effects: [{ set: 'b_tinte' }, { lose: 'k9-tinte' }], lines: EINGEFAERBT },
    { id: 'tinte_papier', verb: 'benutzen', on: 'k5-widerspruch', item: 'k9-tinte', lines: ['Ink straight on the paper only makes a blot. It has to go on the stamp first.'] },
    dry('ofen', ['Soot is black, but it would come off on the first finger. The mark has to last.']),
    dry('gully', ['Rainwater would only make the rubber wet. It needs something black.']),
    ...both(dry('tidemann', [['tidemann', 'My ink pad is red, and red is for lost property. An objection in red would be a lost objection.']])),
    ...both(dry('rux', topic('rux', 'rx_tinte').slice(1))),
    {
      id: 'einreichen', verb: 'benutzen', on: 'eingang', item: 'k5-widerspruch', if: { all: [{ is: 'bodo' }, 'b_stempel'] },
      effects: [{ set: 'B' }, { lose: 'k5-widerspruch' }],
      lines: [
        ['bodo', 'Objection to the cancellation of 12 November. Three copies, three signatures, one stamp.'],
        ['', 'Bodo lays it in the incoming tray. Then he straightens it.'],
        ['rux', 'Received on Thursday 11 November. Within the deadline.'],
        ['', 'Ms Sommer has come in without anybody hearing the door.'],
        ['sommer', 'It’s recorded. Until I’ve decided about it, neither your resignation nor the cancellation of Friday counts.'],
        ['sommer', 'So you are in charge of case 41/78, Mr Klee. You may accept the parcel.'],
        ['bodo', 'In charge of 41/78. Not employed.'],
        ['sommer', 'I had written exactly that.'],
        ['rux', 'I’ll ring the Gazette and tell them. Very quietly.'],
      ],
    },
    { id: 'einreichen_ohne', verb: 'benutzen', on: 'eingang', item: 'k5-widerspruch', if: { is: 'bodo' }, lines: ['Without the stamp of my department it isn’t an objection. It’s an opinion.'] },
    { id: 'einreichen_andere', verb: 'benutzen', on: 'eingang', item: 'k5-widerspruch', lines: ['It’s Bodo’s objection, so Bodo has to put it in the tray himself.'] },
    { id: 'quittung_lesen', verb: 'ansehen', on: 'k9-quittung', doc: 'quittung', lines: ['One parcel, one recipient, one real signature. That’s how a delivery is done.'] },
    { id: 'nehmen_eingang', verb: 'nehmen', on: 'eingang', lines: [['rux', 'Please don’t. What’s in the tray has been received, and it stays there.']] },

    // ---------------------------------------------------------------- Mara: the delivery
    { id: 'tide_sitzt', verb: 'ansehen', on: 'tidemann', if: '!M2', lines: ['Miss Tidemann, who runs the Lost Property Office. Nobody has ever seen her stand up.'] },
    { id: 'tide_steht', verb: 'ansehen', on: 'tidemann', lines: ['Miss Tidemann, standing. The counter suddenly looks smaller.'] },
    // ---------------------------------------------------------------- Ada: the tape
    { id: 'band_fertig', verb: 'benutzen', on: 'register', item: 'kassette', if: 'T', lines: ['The tape is in the register already, as Exhibit 1.'] },
    ...['register', 'tidemann'].flatMap((on): Rule[] => [
      ...both({ id: `band_${on}`, verb: 'benutzen', on, item: 'kassette', if: { all: [{ is: 'ada' }, 't_schutz', '!T'] }, effects: [{ set: 'T' }], lines: topic('tidemann', 'tm_etikett') }),
      ...both({ id: `band_offen_${on}`, verb: 'benutzen', on, item: 'kassette', if: LOCK, lines: [['tidemann', 'Not as long as somebody can record over it. Everything pointed in here is either a pencil or an umbrella, I’m afraid.']] }),
      ...both({ id: `band_frage_${on}`, verb: 'benutzen', on, item: 'kassette', if: { all: [{ is: 'ada' }, '!t_frage'] }, effects: [{ set: 't_frage' }], lines: topic('tidemann', 'tm_band') }),
    ]),
    {
      id: 'schirm_kurz', verb: 'benutzen', on: 'schirme', item: 'kassette', if: { all: [{ is: 'ada' }, LOCK, { mode: 'entspannt' }] }, effects: [{ set: 't_schutz' }, { set: 'T' }],
      lines: [...SPITZE, ...EINTRAG],
    },
    { id: 'schirm_spitze', verb: 'benutzen', on: 'schirme', item: 'kassette', if: { all: [{ is: 'ada' }, LOCK] }, effects: [{ set: 't_schutz' }], lines: SPITZE },
    { id: 'schirm_fertig', verb: 'benutzen', on: 'schirme', item: 'kassette', if: { any: ['t_schutz', 'T'] }, lines: ['The hole in the cassette is open already. The umbrella has done its bit.'] },
    { id: 'schirm_frueh', verb: 'benutzen', on: 'schirme', item: 'kassette', if: { is: 'ada' }, lines: ['A steel tip and a cassette don’t go well together. First I’ll ask Miss Tidemann what she needs for evidence.'] },
    { id: 'schirm_idee', verb: 'benutzen', on: 'schirme', if: { all: [{ is: 'ada' }, LOCK] }, lines: ['One of them ends in a steel tip, as thin as a nail. The cassette would have to come to the umbrella, not the other way round.'] },
    { id: 'schirm_trocken', verb: 'benutzen', on: 'schirme', lines: ['It has stopped raining. For once nobody needs an umbrella.'] },
    { id: 'schirm_nehmen', verb: 'nehmen', on: 'schirme', lines: [['tidemann', 'Those have been reported lost. You may only take one if you were the one who lost it.']] },
    pointed('kater', ['The cat has eighteen thin, pointed claws. He isn’t lending any of them.']),
    pointed('ofen', ['Heat would melt the glue. It would melt the cassette first.']),
    pointed('stempelkarussell', ['Stamps are flat at the end that counts. The hole needs something pointed.']),
    pointed('k5-stempel', ['The stamp is as broad as my thumb. The hole needs something thin and pointed.']),
    pointed('klingel', ['The knob on the bell is round. The hole needs something thin and pointed.']),
    ...both(pointed('matthes', [['matthes', 'A fish bone is too bendy for that. You want something made of steel.']])),
    { id: 'register_ansehen', verb: 'ansehen', on: 'register', if: '!m_frei', panel: 'schieber' },
    { id: 'register_benutzen', verb: 'benutzen', on: 'register', panel: 'schieber' },
    { id: 'register_oeffnen', verb: 'oeffnen', on: 'register', panel: 'schieber' },
    { id: 'register_fertig', verb: 'ansehen', on: 'register', lines: ['“Delivered 12 Nov, 00:15.” Miss Tidemann has crossed it out, with a ruler.'] },
    {
      id: 'zustellen', verb: 'geben', on: 'bodo', item: 'paket', if: atCounter,
      effects: [{ set: 'M2' }, { lose: 'paket' }, { gain: 'paket', who: 'bodo' }, { gain: 'k9-quittung', who: 'mara' }],
      lines: ZUSTELLUNG,
    },
    { id: 'zustellen_amt', verb: 'geben', on: 'bodo', item: 'paket', if: { all: ['!M2', '!B'] }, lines: [['bodo', 'I mustn’t accept it yet. On paper I’ve resigned, and my objection isn’t in the tray.'], ['mara', 'Then I’ll hold on to it until it is.']] },
    { id: 'zustellen_register', verb: 'geben', on: 'bodo', item: 'paket', if: { all: ['!M2', '!m_frei'] }, lines: [['bodo', 'According to the register in the Lost Property Office I already have it. That entry has to go first.'], ['mara', 'Then I’ll talk to Miss Tidemann.']] },
    { id: 'zustellen_ort', verb: 'geben', on: 'bodo', item: 'paket', if: '!M2', lines: [['bodo', 'Gladly, but at the counter in the Lost Property Office, in front of a witness. Otherwise it won’t count.']] },
    { id: 'paket_ada', verb: 'geben', on: 'ada', item: 'paket', if: '!M2', lines: [['ada', 'It hasn’t got my name on it.'], ['mara', 'Just testing.']] },
    {
      id: 'paket_auf', verb: 'oeffnen', on: 'paket', if: { all: ['M2', { is: 'bodo' }, { in: 'fundbuero' }] }, doc: 'durchschlag',
      effects: [{ set: 'm_offen' }, { lose: 'paket' }, { gain: 'k5-durchschlaege', who: 'bodo' }],
      lines: [
        ['', 'Bodo lays the parcel flat. The knot comes loose at last. Brown paper folds open under the lamplight.'],
        ['bodo', 'Oh.'],
        ['', 'One pink sheet. Beneath it another. He lifts the whole bundle, and the corner slips free like the pages of a book.'],
        ['tidemann', 'Nineteen seventy-nine? Mr Klee, have a look at the next one.'],
        ['bodo', 'The ship’s copies. Three copies to a delivery, and the harbour office forgot the one it couldn’t retrieve.'],
        ['tidemann', 'Fifteen years, all in this brown paper.'],
        ['bodo', 'Captain Boysen, you really did keep a record.'],
        ['tidemann', 'Put them in order here. I’ll fetch the lamp.'],
      ],
    },
    { id: 'paket_auf_ort', verb: 'oeffnen', on: 'paket', if: { all: ['M2', { is: 'bodo' }] }, lines: ['Not here. I’ll open it at the counter in the Lost Property Office, in front of a witness.'] },
    { id: 'paket_auf_andere', verb: 'oeffnen', on: 'paket', if: 'M2', lines: ['That belongs to Bodo now. He should open it.'] },
    { id: 'paket_zu_mara', verb: 'oeffnen', on: 'paket', if: { is: 'mara' }, lines: ['It isn’t addressed to me. I’ve gone all night without opening it, and I’m not starting now.'] },
    { id: 'paket_zu', verb: 'oeffnen', on: 'paket', lines: ['It stays shut until Bodo has signed for it.'] },
    { id: 'durch_ansehen', verb: 'ansehen', on: 'k5-durchschlaege', if: '!M', panel: 'blaetter' },
    { id: 'durch_benutzen', verb: 'benutzen', on: 'k5-durchschlaege', if: '!M', panel: 'blaetter' },
    { id: 'durch_oeffnen', verb: 'oeffnen', on: 'k5-durchschlaege', if: '!M', panel: 'blaetter' },
    { id: 'durch_fertig', verb: 'ansehen', on: 'k5-durchschlaege', doc: 'durchschlag', lines: ['“Delivery: tomorrow”, fifteen years running. And nobody ever signed for the lamps.'] },
    { id: 'schrank_zu', verb: 'oeffnen', on: 'schrank', lines: [['tidemann', 'Please leave that shut. What is in there stays there until the hearing has decided what day it is.']] },
    { id: 'klingel_leise', verb: 'benutzen', on: 'klingel', lines: ['The cloth muffles it. All you can hear is that somebody tried.'] },
    { id: 'kater_nehmen', verb: 'nehmen', on: 'kater', lines: ['The cat makes himself heavy. He has no plans before Friday.'] },
    { id: 'archiv_rein', verb: 'benutzen', on: 'archiv', lines: ['That’s Miss Tidemann’s archive. Everything we need is on the counter.'] },
  ],

  triggers: [
    // The first time in a room: where are we, what do we want here, who is here?
    {
      id: 'erst_fundbuero', if: { all: [{ in: 'fundbuero' }, '!M2'] },
      lines: [
        ['', 'The Lost Property Office. Whatever turns up in Nebelhafen goes into the register on the counter, and Miss Tidemann keeps the register.'],
        'The parcel and the tape both have to get past her. She goes by the rules, but she goes by all of them.',
      ],
    },
    {
      id: 'erst_saal', if: { all: [{ in: 'k5-ratssaal' }, '!B'] },
      lines: [
        ['', 'The council chamber in the Town Hall. This is where the hearing will be held at eight.'],
        ['', 'Rux, the night porter, is minding the forms. Beside him sits Dr Quast, who runs the Harbour Office and cancelled Friday.'],
        'The objection goes into the incoming tray on the table. First there has to be one.',
      ],
    },
    {
      id: 'zoegern', if: { all: ['b_amt', '!b_satz', { in: 'k5-ratssaal' }, { with: 'mara' }, { with: 'bodo' }] },
      lines: [
        ['', 'Bodo holds the form above the table and doesn’t put it down. An objection needs his name on it, and he has only just got that back.'],
        ['', 'Mara lays the sealed parcel within his reach. She keeps one hand on it.'],
        ['mara', 'I’m here when you’re ready.'],
      ],
    },
    {
      id: 'dreifach', if: { all: ['b_weiss', 'b_gelb', 'b_rosa'] }, effects: [{ set: 'b_drei' }, { gain: 'k5-widerspruch', who: 'bodo' }],
      lines: [['bodo', 'White, yellow, pink. All three witnesses have signed.'], ['bodo', 'Now it needs the stamp of my old department. And as it happens, I have it with me.']],
    },
    {
      id: 'trocken_leicht', if: { all: ['b_drei', '!b_trocken', '!b_stempel', '!B', { mode: 'entspannt' }] }, effects: [{ set: 'b_trocken' }],
      lines: [['', 'Bodo tries the stamp on the back of his hand. It leaves no mark.'], ['bodo', 'It has run dry. I need ink, and it has to be the sort that nobody can wash off a file.']],
    },
    {
      id: 'beide', if: { all: ['B', 'M', 'T'] }, effects: [{ set: 'bm' }],
      lines: [['bodo', 'The objection is in the tray, the parcel is open, and the tape is registered. That’s everything Ms Sommer asked for.'], ['mara', 'Then let’s take it to her. She’s in the council chamber.']],
    },
  ],

  goals: [
    { id: 'z_b1', text: 'Bodo: get the objection form from Rux, the night porter, in the council chamber', until: 'b_amt' },
    { id: 'z_b2', text: 'Bodo: write the objection in triplicate at the council table', if: 'b_amt', until: 'b_satz' },
    { id: 'z_b2b', text: 'Bodo: fill in what each witness actually saw, at the council table', if: 'b_satz', until: 'b_teile' },
    { id: 'z_b3w', text: 'White copy: get a signature from the Town Hall', if: 'b_teile', until: 'b_weiss' },
    { id: 'z_b3g', text: 'Yellow copy: get a signature from the Fish Hall', if: 'b_teile', until: 'b_gelb' },
    { id: 'z_b3r', text: 'Pink copy: get a signature from the ferry', if: 'b_teile', until: 'b_rosa' },
    { id: 'z_b4', text: 'Bodo: stamp the objection with the NZ 4 stamp', if: { all: ['b_drei', '!b_trocken', '!b_stempel'] }, until: 'B' },
    { id: 'z_b4t', text: 'Bodo: get black, permanent ink onto the dry stamp', if: { all: ['b_trocken', '!b_tinte', '!b_stempel'] }, until: 'B' },
    { id: 'z_b4s', text: 'Bodo: stamp the objection, the stamp has ink again', if: { all: ['b_tinte', '!b_stempel'] }, until: 'B' },
    { id: 'z_b5', text: 'Bodo: put the stamped objection in the incoming tray', if: 'b_stempel', until: 'B' },
    { id: 'z_m1', text: 'Mara: have the parcel delivered at the Lost Property Office', until: 'm_schon' },
    { id: 'z_m2', text: 'Mara: show Miss Tidemann where the parcel really was at 00:15', if: 'm_schon', until: 'm_frei' },
    { id: 'z_m3', text: 'Mara: hand Bodo the parcel at the counter, once his objection is lodged', if: 'm_frei', until: 'M2' },
    { id: 'z_m4', text: 'Bodo: open the parcel', if: 'M2', until: 'm_offen' },
    { id: 'z_m5', text: 'Bodo: go through the pink copies at the counter', if: 'm_offen', until: 'M' },
    { id: 'z_t1', text: 'Ada: ask Miss Tidemann to accept the tape as evidence', until: 't_frage' },
    { id: 'z_t2', text: 'Ada: open the glued hole in the cassette, so that nobody can record over it', if: { all: ['t_frage', '!t_schutz'] }, until: 'T' },
    { id: 'z_t3', text: 'Ada: have Miss Tidemann register the tape', if: 't_schutz', until: 'T' },
    { id: 'z_z', text: 'Take the documents to Ms Sommer in the council chamber', if: 'bm', until: 'Z' },
  ],

  insights: [
    { id: 'i_frist', flag: 'b_frist', text: 'Bodo’s resignation takes effect “at the close of Thursday 11 November 1993”.' },
    { id: 'i_uhr', flag: 'b_uhr', text: 'The plate on the chamber clock still says Thursday 11 November. So that Thursday hasn’t closed.' },
    { id: 'i_merk', flag: '~b_merk', text: 'Copying leaflet: white for the authority on top, yellow for the store, pink for the ship. Carbon paper with the ink side down.' },
    { id: 'i_teile', flag: 'b_teile', text: 'Rux received the folder but did not witness a signature. Matthes saw ice in opened crates; that cannot certify all forty-one. Boysen counted crates, not passengers. The documents support these limits.' },
    { id: 'i_trocken', flag: 'b_trocken', text: 'The NZ 4 stamp has run dry. It needs black ink that doesn’t wash off.' },
    { id: 'i_glas', flag: 'b_glas', text: 'Cuttlefish ink is black and never washes out. Matthes has filled a jar with it.' },
    { id: 'i_b', flag: 'B', text: 'The objection has been received. Until it’s decided, Friday isn’t cancelled and Bodo is in charge of case 41/78.' },
    { id: 'i_schon', flag: 'm_schon', text: 'According to the register, the parcel was delivered on 12 Nov at 00:15. In fact it never left Mara’s bag.' },
    { id: 'i_frei', flag: 'm_frei', text: '00:15 on Friday is 24:15 on Thursday, and Mara was on the road then. The false entry has been crossed out.' },
    { id: 'i_schutz', flag: 't_frage', text: 'A tape is only evidence if nobody can record over it. The little hole that locks a cassette is glued shut on this one.' },
    { id: 'i_t', flag: 'T', text: 'Exhibit 1, Ada’s tape: the Harbour Office announced “Friday, transfer” on Thursday at 21:10, before it cancelled Friday. It doesn’t say who spoke.' },
    { id: 'i_m2', flag: 'M2', text: 'Bodo has accepted the parcel for case 41/78, on Fri 12 Nov at 06:40. Signed “Bodo Klee.”, with the full stop.' },
    { id: 'i_m', flag: 'M', text: 'Fifteen pink copies, 1979 to 1993. Each one says “Delivery: tomorrow”, and nobody ever signed for the lamps.' },
  ],

  hints: [
    { id: 'h_b1', question: 'How does Bodo get the form?', if: '!b_amt', until: 'b_amt', stages: ['Rux may only give it to the person in charge of case 41/78. Is Bodo still that?', 'His resignation counts from the end of Thursday. The notice board and the chamber clock next to it say whether that has come.', 'As Bodo, look at the notice board and the chamber clock. Ask Rux whether Thursday has ended yet. Then give him the maintenance certificate.'] },
    { id: 'h_b2', question: 'How does the carbon stack go together?', if: 'b_amt', until: 'b_satz', stages: ['Carbon paper only has ink on one side.', 'The leaflet on the form gives the order of the colours. One sheet of carbon paper goes between each two copies.', 'Use the form with the council table. From the top: white, carbon paper ink side down, yellow, carbon paper ink side down, pink.'] },
    { id: 'h_b2b', question: 'What goes into the empty sections?', if: 'b_satz', until: 'b_teile', stages: ['A statement tells you what someone saw; a document tells you what was recorded. They are not always the same thing.', 'A copied signature is not a witnessed signature. The two opened crates cannot prove the contents of forty-one. An arrival time cannot prove who was aboard.', 'At the council table: Rux + resignation notice, folder received but signer unknown. Matthes + freight manifest or crate 17’s original slip, at least one declared lamp crate contained ice, not all certified. Boysen + passenger list or fare receipt, crates rather than passengers.'] },
    { id: 'h_b3', question: 'Who signs the objection?', if: 'b_teile', until: 'b_drei', stages: ['Every colour belongs to a different house.', 'Authority, store, ship: three people who are still awake, and all of them want their Friday back.', 'Give the white copy to Rux in the council chamber, the yellow one to Matthes and the pink one to Boysen on Harbour Square.'] },
    { id: 'h_b4', question: 'What does the objection still need?', if: 'b_drei', until: 'B', stages: ['The mark of Bodo’s department, and then it has to be received.', 'The stamp has run dry, and so has the Town Hall’s ink pad. Somebody on Harbour Square has black cuffs that never come clean.', 'As Bodo, use the NZ 4 stamp with the objection. Ask Matthes for cuttlefish ink, use the ink with the stamp, then the stamp with the objection. Put the objection in the incoming tray.'] },
    { id: 'h_m1', question: 'Why can’t Mara deliver the parcel?', if: '!m_frei', until: 'm_frei', stages: ['Miss Tidemann knows what the register says.', 'The register counts Friday from midnight, Mara’s log counts Thursday on past 24:00. The clock on the square shows ten past six and means 30:10.', 'As Mara, ask Miss Tidemann about the delivery and use the register. Slide midnight to 24 and choose “24:10 to 24:20, on the road”.'] },
    { id: 'h_m2', question: 'How does the parcel reach its address?', if: 'm_frei', until: 'm_offen', stages: ['The parcel is for Bodo. He only has to be allowed to accept it.', 'As soon as Bodo’s objection is in the incoming tray, Mara and Bodo can meet at the counter in the Lost Property Office.', 'As Mara, give Bodo the parcel in the Lost Property Office. Open it as Bodo and look at the pink copies.'] },
    { id: 'h_m3', question: 'What do the pink copies prove?', if: 'm_offen', until: 'M', stages: ['A freight record is not a signed delivery receipt. Compare the earliest and a later note.', 'Subtract the unloaded weight from the loaded weight on both sheets. Then find the promise of delivery and the recipient’s acknowledgement.', 'Pin 1979 and turn to a later year. Choose the differing losses, mark Delivery and Received by, then conclude the freight was repeatedly recorded but the lamps have no documented delivery.'] },
    { id: 'h_t', question: 'How does the tape become evidence?', if: '!T', until: 'T', stages: ['Evidence mustn’t change any more. Ask Miss Tidemann what that means for a tape.', 'The glued hole in the cassette needs something thin, pointed and made of steel. In the Lost Property Office there are things that nobody came back for.', 'As Ada, ask Miss Tidemann about the tape. Use the cassette with the umbrella stand, then tell Miss Tidemann that nobody can record over it now.'] },
    { id: 'h_z', question: 'What does Ms Sommer need?', if: 'bm', until: 'Z', stages: ['She asked for three things, and now we have them.', 'She is sitting at the table in the council chamber with an empty sheet of paper.', 'Talk to Ms Sommer in the council chamber and say: “We have the documents for the hearing.”'] },
  ],

  reactions: [
    { item: 'paket', on: 'boysen', line: '“Not to me!” she calls. “I’ve only just sent it off!”' },
    { item: 'paket', on: 'tidemann', line: '“I can’t accept it,” she says. “Ask me about delivering it.”' },
    { item: 'paket', on: 'sommer', line: '“Mr Klee has to sign for that first,” says Ms Sommer. “Then I may look at it.”' },
    { item: 'paket', on: 'sommer_saal', line: '“First the recipient,” says Ms Sommer. “Then the inspector.”' },
    { item: 'paket', on: 'quast', line: 'He looks at the parcel for a long time. “It was not expected that it would be so small.”' },
    { item: 'paket', on: 'matthes', line: '“That isn’t fish,” she says. “I’d smell it, even after a night like this.”' },
    { item: 'paket', on: 'rux', line: '“Not for the Town Hall,” Rux whispers. “It says Old Pier 4.”' },
    { item: 'paket', on: 'eingang', line: 'The tray is for paper. The parcel goes to Bodo, against a signature.' },
    { item: 'paket', on: 'register', line: 'According to the register, this parcel isn’t in my hand at all. It feels as if it is.' },
    { item: 'k5-stempel', on: 'aushang', line: 'If I stamped that resignation, it would look genuine. Not a good idea.' },
    { item: 'k5-stempel', on: 'stempelkarussell', line: 'That’s its hook. But first the stamp has a job to do.' },
    { item: 'k5-stempel', on: 'tidemann', line: '“It belongs on my carousel,” she says. “Bring it back when you’ve finished with it.”' },
    { item: 'k5-stempel', on: 'kater', line: 'The NZ 4 stamp is for deliveries. The cat was always here.' },
    { item: 'k5-stempel', on: 'quast', line: '“Keep it,” he says. “It has been looked after for long enough.”' },
    { item: 'k5-stempel', on: 'rux', line: '“A stamp says nothing about who’s in charge,” Rux whispers. “I need something with a name and a date on it.”' },
    { item: 'k9-tinte', on: 'aushang', line: 'I could black out the resignation. But then it’s still there, only darker.' },
    { item: 'k9-tinte', on: 'saaluhr', line: 'I could paint over THU. Underneath it would still be Thursday.' },
    { item: 'k9-tinte', on: 'eingang', line: 'A jar of ink isn’t an objection. It belongs on the stamp.' },
    { item: 'k9-tinte', on: 'rux', line: '“My ink pad has a hole in it,” Rux whispers. “Put it straight on the stamp.”' },
    { item: 'k9-tinte', on: 'quast', line: 'Dr Quast pulls back his cuffs. “That does not wash out,” he says.' },
    { item: 'k9-tinte', on: 'tidemann', line: '“In here everything is stamped in red,” she says. “Black is for the Town Hall.”' },
    { item: 'k9-tinte', on: 'matthes', line: '“No returns,” says Matthes. “Not once it’s squirted.”' },
    { item: 'k9-tinte', on: 'boysen', line: '“Lovely and black!” she calls. “My first log was written with that, and you can still read it!”' },
    { item: 'k9-tinte', on: 'kater', line: 'The cat is ginger. If I open this near him, he’ll be black.' },
    { item: 'k9-tinte', on: 'nachweis', line: 'The certificate is fine as it is. A black stain would only make it look suspicious.' },
    { item: 'nachweis', on: 'aushang', line: 'The notice says Bodo has resigned. The certificate shows he was still in charge of the same case, on the same Thursday.' },
    { item: 'nachweis', on: 'sommer', line: '“So Mr Klee was still in charge on Thursday,” says Ms Sommer. “Mr Rux should see that.”' },
    { item: 'nachweis', on: 'tidemann', line: '“I issued that last night,” she says. “It’s the porter who needs to see it now.”' },
    { item: 'kassette', on: 'quast', line: '“Music,” he says. “It is not clear what that is supposed to prove.”' },
    { item: 'kassette', on: 'sommer', line: '“It has to be registered first,” says Ms Sommer. “Miss Tidemann does that.”' },
    { item: 'k5-vordruck', on: 'rux', line: '“That’s yours now,” Rux whispers. “Write it at the table, but quietly.”' },
    { item: 'k5-durchschlaege', on: 'ofen', line: 'Burn them? That’s what somebody did with the white ones.' },
    { item: 'k5-durchschlaege', on: 'boysen', line: '“All fifteen!” she calls. “I knew somebody would need pink one day!”' },
    { item: 'k5-durchschlaege', on: 'quast', line: 'He doesn’t look at them. He looks at the edge of the table, very closely.' },
    { item: 'k5-widerspruch', on: 'sommer', line: '“In the incoming tray, please,” says Ms Sommer. “It only counts once it’s in there.”' },
    { item: 'k5-widerspruch', on: 'quast', line: '“In the tray, please,” says Dr Quast. “Everything must be in order.”' },
  ],
};
