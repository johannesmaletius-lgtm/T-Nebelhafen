import { combine, fallbacks, handover } from '../../content/lines';
import type { Condition, Content, Line, Rule } from '../../core/types';
import { ZUSTELLUNG, dialogues } from './dialogues';
import { panels } from './panels';
import { rooms } from './rooms';

// Flags: b_ Bodo · m_ Mara (lower case = step on the way) · B objection received · M pink copies read ·
// t_ Ada, T tape registered · Z evidence handed over, end of the chapter. '~' is cosmetic.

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
const NOT_HER_JOB: Line[] = [['sommer', 'I inspect. If I sign as well, somebody has to inspect me.']];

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
    ['', 'Officially Thursday 11 November 1993, 30:10. By every other clock it’s Friday, ten past six. The rain has stopped. Nobody applied for that.'],
    ['mara', 'Ten past thirty. I’ve had shorter Thursdays.'],
    ['ada', 'The Gazette is holding the page, and the hearing is at eight. Quast hasn’t admitted anything.'],
    ['sommer', 'He doesn’t have to, yet. So far I can only ask him about rumours.'],
    ['sommer', 'I need a formal objection, the original documents, signed for, and a tape with a proper label.'],
    ['bodo', 'The objection is mine to write. I never thought I would have to prove I was still responsible for something I’d stopped being paid for.'],
    ['mara', 'And I’ve got the parcel. It’s the first delivery I’ve ever had where finding the address was the easy part.'],
    ['bodo', 'Then we do it properly.'],
    ['ada', 'Through the proper channels. All of them. I’ll see to the tape.'],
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
    { id: 'paket', name: 'Parcel', look: { mara: 'Tied, sealed, unopened. Old Pier 4, custodian of case 41/78. The other label has come off, and I don’t miss it.', bodo: 'For the custodian of case 41/78. It reads oddly when that might be oneself.', ada: 'Paper. Tightly packed. Not a radio, sadly.' } },
    { id: 'nachweis', name: 'Maintenance Certificate 23-b', look: { bodo: 'Issued on 11 November under account 41/78. Authorised by me. I didn’t know how at the time, either.', alle: 'Account 41/78, issued on 11 November. Authorised: Klee. That’s today, then.' } },
    { id: 'k5-stempel', name: 'NZ 4 stamp', look: { bodo: 'Oval, double rim. Late delivery, Department IV. Dr Quast put it on the table without a word.', alle: 'The sixth stamp. It hasn’t been on its hook for a very long time.' } },
    { id: 'kassette', name: 'Time evidence on tape', look: { ada: 'Harbour Office, Thursday, 21:10. Header: Friday, transfer. After that, washing-up music.', alle: 'The message. At 21:10 the Harbour Office was already talking about Friday. Long before the notice on the door.' } },
    { id: 'k5-vordruck', name: 'Objection form, loose', look: 'Three sheets, two sheets of carbon paper.' },
    { id: 'k5-weiss', name: 'White copy', look: { bodo: 'The objection, first copy. White is for the authority. It has one section for a witness from the Town Hall.', alle: 'White is for the authority. Somebody from the Town Hall has to sign it.' } },
    { id: 'k5-gelb', name: 'Yellow copy', look: { bodo: 'The objection, second copy. Yellow is for the store. It has one section for a witness from the Fish Hall.', alle: 'Yellow is for the store. Somebody from the Fish Hall has to sign it.' } },
    { id: 'k5-rosa', name: 'Pink copy', look: { bodo: 'The objection, third copy. Pink is for the ship. It has one section for a witness from on board.', alle: 'Pink is for the ship. Somebody from the ferry has to sign it.' } },
    { id: 'k5-widerspruch', name: 'Objection, in triplicate', look: { bodo: 'Signed three times. By one who wants to go home, one who wants to sell and one who wants to sail.', alle: 'White, yellow, pink. All three signed.' } },
    { id: 'k9-quittung', name: 'Delivery receipt', look: { mara: 'Delivered, 06:40 actual time. “Bodo Klee.” With the full stop.', bodo: 'My signature. Written by me, today, on purpose. A fine feeling.', ada: 'One signature that only exists once. Rare tonight.' } },
    { id: 'k5-durchschlaege', name: 'Fifteen pink copies', look: { mara: 'So that’s what I was carrying. Fifteen years, and nobody asked about pink.', bodo: 'Delivery notes, third copy. Fifteen of them, neatly punched.', ada: 'Paper that has remembered for fifteen years who pressed down on it.' } },
  ],

  rules: [
    // ---------------------------------------------------------------- Harbour Square
    { id: 'fahrplan_lesen', verb: 'ansehen', on: 'fahrplan', doc: 'fahrplan', lines: ['Friday, departure nine o’clock. The line’s been crossed out, but you can still read it.'] },
    { id: 'telefon_heben', verb: 'benutzen', on: 'telefon', lines: ['A dialling tone. It sounds as if it’s been waiting for someone.'] },
    { id: 'aussen_klingel', verb: 'benutzen', on: 'schalter_aussen', lines: ['It rings. Somebody inside says: “Not yet.”'] },
    { id: 'moewe_nehmen', verb: 'nehmen', on: 'moewe', lines: ['She moves along one bollard. That’s the end of the conversation.'] },
    { id: 'fisch_nehmen', verb: 'nehmen', on: 'fischstand', lines: [['matthes', 'Pay first, sniff later.']] },
    { id: 'turm_benutzen', verb: 'benutzen', on: 'weg_turm', lines: ['Not now. Everything we need for the objection is down here.'] },

    // ---------------------------------------------------------------- Bodo: the objection
    {
      id: 'aushang_bodo', verb: 'ansehen', on: 'aushang', if: { is: 'bodo' }, doc: 'aushang', effects: [{ set: 'b_frist' }],
      lines: ['“Effective at the close of Thursday 11 November 1993.”', 'At the close. Somebody chose that wording with great care, and then somebody made Thursday longer.'],
    },
    { id: 'aushang_andere', verb: 'ansehen', on: 'aushang', doc: 'aushang', lines: ['Bodo’s resignation, officially. Bodo should read it himself. He always finds a door in these things.'] },
    {
      id: 'uhr_bodo', verb: 'ansehen', on: 'saaluhr', if: { is: 'bodo' }, effects: [{ set: 'b_uhr' }],
      lines: ['The hands say early morning. The plate underneath says: THU 11.', 'So officially it is still Thursday. The eleventh hasn’t closed. It’s still going.'],
    },
    { id: 'uhr_andere', verb: 'ansehen', on: 'saaluhr', lines: ['THU 11. The chamber clock follows the big one upstairs. Whatever that says goes in here.'] },
    { id: 'treppe_benutzen', verb: 'benutzen', on: 'treppe_uhr', lines: ['Not yet. Upstairs we can only change the clock. Down here we can change the file.'] },
    {
      id: 'nachweis_rux', verb: 'geben', on: 'rux', item: 'nachweis', if: { all: ['b_theorie', '!b_amt'] },
      effects: [{ set: 'b_amt' }, { gain: 'k5-vordruck', who: 'bodo' }],
      lines: [
        ['rux', 'Certificate 23-b. Account 41/78, issued today, the 11th of November. Authorised: Klee.'],
        ['bodo', 'I never understood that. Now it’s my best argument.'],
        ['rux', 'I’ll give you the forms. Three copies.'],
        ['bodo', 'Thank you. At last, something I know how to do.'],
        ['', 'Rux unlocks cupboard three: one form in triplicate and two sheets of carbon paper. All loose.'],
      ],
    },
    { id: 'nachweis_danach', verb: 'geben', on: 'rux', item: 'nachweis', if: 'b_amt', lines: [['rux', 'I’ve seen it. I’d believe you now even without a key.']] },
    { id: 'nachweis_frueh', verb: 'geben', on: 'rux', item: 'nachweis', lines: [['rux', 'A fine piece of paper. But according to the notice board, you’ve resigned. One thing first, then the other.']] },
    {
      id: 'vordruck_lesen', verb: 'ansehen', on: 'k5-vordruck', if: { is: 'bodo' }, doc: 'merkblatt', effects: [{ set: '~b_merk' }],
      lines: ['White authority, yellow store, pink ship. And the ink side down.', 'The council table is hard enough to press on.'],
    },
    { id: 'vordruck_andere', verb: 'ansehen', on: 'k5-vordruck', doc: 'merkblatt', lines: ['Five layers, one right order. Bodo’s eyes are probably getting damp as we speak.'] },
    { id: 'vordruck_tisch', verb: 'benutzen', on: 'ratstisch', item: 'k5-vordruck', panel: 'durchschlag' },
    { id: 'tisch_satz', verb: 'benutzen', on: 'ratstisch', if: { all: ['b_amt', '!b_satz'] }, panel: 'durchschlag' },
    ...['k5-weiss', 'k5-gelb', 'k5-rosa'].map((item): Rule => ({ id: `abschnitt_${item}`, verb: 'benutzen', on: 'ratstisch', item, if: '!b_teile', panel: 'abschnitte' })),
    { id: 'tisch_abschnitte', verb: 'benutzen', on: 'ratstisch', if: { all: ['b_satz', '!b_teile'] }, panel: 'abschnitte' },
    ...sign('rux', 'k5-weiss', 'b_weiss', 'rx_schreiben', 'rx_leer'),
    ...sign('matthes', 'k5-gelb', 'b_gelb', 'mt_schreiben', 'mt_leer'),
    ...sign('boysen', 'k5-rosa', 'b_rosa', 'by_schreiben', 'by_leer'),
    wrongCopy('rux', 'k5-gelb', 'Yellow is for the store. I am the authority. At night, at least.'),
    wrongCopy('rux', 'k5-rosa', 'Pink is for the ship. I get dizzy in the paternoster.'),
    wrongCopy('matthes', 'k5-weiss', 'White? The best I can do is wrap a herring in it. I take yellow.'),
    wrongCopy('matthes', 'k5-rosa', 'Pink is for the ship. The only pink thing here is the salmon.'),
    wrongCopy('boysen', 'k5-weiss', 'Too white! That’s one for the office! Haven’t you got anything in pink?'),
    wrongCopy('boysen', 'k5-gelb', 'Yellow means quarantine on board! Off to the store with it!'),
    ...['k5-weiss', 'k5-gelb', 'k5-rosa'].map((item): Rule => ({ id: `sommer_${item}`, verb: 'geben', on: 'sommer', item, lines: NOT_HER_JOB })),
    {
      id: 'stempeln', verb: 'benutzen', on: 'k5-widerspruch', item: 'k5-stempel', if: { all: [{ is: 'bodo' }, '!b_stempel'] }, effects: [{ set: 'b_stempel' }],
      lines: [['bodo', 'NZ 4. Late delivery, Department IV.'], ['', 'The impression is perfectly straight. Three times.'], ['bodo', 'For once it’s being used on something that is true.']],
    },
    { id: 'stempeln_nochmal', verb: 'benutzen', on: 'k5-widerspruch', item: 'k5-stempel', if: { is: 'bodo' }, lines: ['It’s stamped. Twice would be enthusiasm, and there’s no provision for that.'] },
    { id: 'stempeln_andere', verb: 'benutzen', on: 'k5-widerspruch', item: 'k5-stempel', lines: ['The stamp is Bodo’s job. I’d put it on crooked, just to see what happens.'] },
    {
      id: 'einreichen', verb: 'benutzen', on: 'eingang', item: 'k5-widerspruch', if: { all: [{ is: 'bodo' }, { any: ['b_stempel', { mode: 'entspannt' }] }] },
      effects: [{ set: 'B' }, { lose: 'k5-widerspruch' }],
      lines: [
        ['bodo', 'Objection to the cancellation of 12 November. Three copies, three signatures, one stamp.'],
        ['', 'Bodo lays it in the incoming tray. Then he straightens it.'],
        ['rux', 'Received on 11 November. Within the deadline.'],
        ['', 'Ms Sommer has come in without anybody hearing the door.'],
        ['sommer', 'The objection is now recorded. The disputed resignation won’t determine who may handle this case while we examine it.'],
        ['sommer', 'Mr Klee, you can accept the consignment documents.'],
        ['bodo', 'Limited custody of 41/78. Not employment.'],
        ['sommer', 'I had written exactly that.'],
        ['rux', 'I’ll ring the Gazette. Very quietly.'],
      ],
    },
    { id: 'einreichen_ohne', verb: 'benutzen', on: 'eingang', item: 'k5-widerspruch', if: { is: 'bodo' }, lines: ['Not yet. Without a stamp it isn’t an objection. It’s an opinion.'] },
    { id: 'einreichen_andere', verb: 'benutzen', on: 'eingang', item: 'k5-widerspruch', lines: ['It has to be lodged by the custodian. That’s Bodo. That’s rather the whole point.'] },
    { id: 'quittung_lesen', verb: 'ansehen', on: 'k9-quittung', doc: 'quittung', lines: ['One parcel, one recipient, one full stop. That’s how it’s done.'] },
    { id: 'nehmen_eingang', verb: 'nehmen', on: 'eingang', lines: [['rux', 'What’s in the tray stays in the tray.']] },

    // ---------------------------------------------------------------- Mara: the delivery
    { id: 'tide_sitzt', verb: 'ansehen', on: 'tidemann', if: '!M2', lines: ['Miss Tidemann, from the desk upwards. That’s as far as the office has ever gone.'] },
    { id: 'tide_steht', verb: 'ansehen', on: 'tidemann', lines: ['Miss Tidemann, standing. With a brooch. The counter suddenly looks smaller.'] },
    ...(['ansehen', 'benutzen', 'oeffnen'] as const).map((verb): Rule => ({ id: `band_register_${verb}`, verb, on: 'register', if: { all: ['t_frage', '!T', { is: 'ada' }] }, panel: 'etikett' })),
    { id: 'band_register', verb: 'benutzen', on: 'register', item: 'kassette', if: { all: ['t_frage', '!T'] }, panel: 'etikett' },
    { id: 'band_fertig', verb: 'benutzen', on: 'register', item: 'kassette', if: 'T', lines: ['Exhibit 1. It’s entered. Twice would be a cover version.'] },
    { id: 'register_ansehen', verb: 'ansehen', on: 'register', if: '!m_frei', panel: 'schieber' },
    { id: 'register_benutzen', verb: 'benutzen', on: 'register', panel: 'schieber' },
    { id: 'register_oeffnen', verb: 'oeffnen', on: 'register', panel: 'schieber' },
    { id: 'register_fertig', verb: 'ansehen', on: 'register', lines: ['“Delivered 12 Nov, 00:15.” Crossed out, with a ruler. A very friendly line.'] },
    {
      id: 'zustellen', verb: 'geben', on: 'bodo', item: 'paket', if: atCounter,
      effects: [{ set: 'M2' }, { lose: 'paket' }, { gain: 'paket', who: 'bodo' }, { gain: 'k9-quittung', who: 'mara' }],
      lines: ZUSTELLUNG,
    },
    { id: 'zustellen_amt', verb: 'geben', on: 'bodo', item: 'paket', if: { all: ['!M2', '!B'] }, lines: [['bodo', 'I mustn’t accept it. On paper I’ve as good as resigned.'], ['mara', 'Then sort out the paper. I’ll hold on to it in the meantime.']] },
    { id: 'zustellen_register', verb: 'geben', on: 'bodo', item: 'paket', if: { all: ['!M2', '!m_frei'] }, lines: [['bodo', 'According to the register I already have it. That entry has to go first.'], ['mara', 'Miss Tidemann. Of course.']] },
    { id: 'zustellen_ort', verb: 'geben', on: 'bodo', item: 'paket', if: '!M2', lines: [['bodo', 'Gladly. But at the counter in the Lost Property Office, against a signature. Otherwise it won’t count again.']] },
    { id: 'paket_ada', verb: 'geben', on: 'ada', item: 'paket', if: '!M2', lines: [['ada', 'Hasn’t got my name on it.'], ['mara', 'Just testing.']] },
    {
      id: 'paket_auf', verb: 'oeffnen', on: 'paket', if: { all: ['M2', { is: 'bodo' }, { in: 'fundbuero' }] }, doc: 'durchschlag',
      effects: [{ set: 'm_offen' }, { lose: 'paket' }, { gain: 'k5-durchschlaege', who: 'bodo' }],
      lines: [
        ['', 'String, seal, brown paper. Everything underneath is pink.'],
        ['bodo', 'Pink copies. Fifteen years’ worth.'],
        ['tidemann', 'The ship’s copy. Nobody ever asked the ship.'],
        ['bodo', 'One for every year. The captain kept them all.'],
        ['bodo', 'Three copies, normally.'],
        ['tidemann', 'Somebody kept the right one.'],
        ['bodo', 'I’ll have to go through these in peace.'],
      ],
    },
    { id: 'paket_auf_ort', verb: 'oeffnen', on: 'paket', if: { all: ['M2', { is: 'bodo' }] }, lines: ['Not standing up. I’ll open it at the counter in the Lost Property Office, in front of a witness.'] },
    { id: 'paket_auf_andere', verb: 'oeffnen', on: 'paket', if: 'M2', lines: ['That belongs to Bodo now. He should open it.'] },
    { id: 'paket_zu_mara', verb: 'oeffnen', on: 'paket', if: { is: 'mara' }, lines: ['I’ve gone all night without opening it. I’m not starting just outside the door.'] },
    { id: 'paket_zu', verb: 'oeffnen', on: 'paket', lines: ['The parcel stays shut until it has arrived.'] },
    { id: 'durch_ansehen', verb: 'ansehen', on: 'k5-durchschlaege', if: '!M', panel: 'blaetter' },
    { id: 'durch_benutzen', verb: 'benutzen', on: 'k5-durchschlaege', if: '!M', panel: 'blaetter' },
    { id: 'durch_oeffnen', verb: 'oeffnen', on: 'k5-durchschlaege', if: '!M', panel: 'blaetter' },
    { id: 'durch_fertig', verb: 'ansehen', on: 'k5-durchschlaege', doc: 'durchschlag', lines: ['“Delivery: tomorrow.” Fifteen times. And nobody ever signed for it.'] },
    { id: 'schrank_zu', verb: 'oeffnen', on: 'schrank', lines: [['tidemann', 'Hands off “Other”. Nothing leaves that drawer until the hearing has decided what day it is.']] },
    { id: 'klingel_leise', verb: 'benutzen', on: 'klingel', lines: ['The cloth swallows everything. All you can hear is that you tried.'] },
    { id: 'kater_nehmen', verb: 'nehmen', on: 'kater', lines: ['He makes himself heavy. He was lighter around midnight.'] },
    { id: 'archiv_rein', verb: 'benutzen', on: 'archiv', lines: ['Files only. I’ll come back when I am one.'] },
  ],

  triggers: [
    {
      id: 'zoegern', if: { all: ['b_amt', '!b_satz', { in: 'k5-ratssaal' }, { with: 'mara' }, { with: 'bodo' }] },
      lines: [
        ['', 'Bodo holds the forms above the table and doesn’t put them down. Mara lays the sealed parcel next to him, within reach. She keeps one hand on it.'],
        ['mara', 'I’m here when you’re ready.'],
      ],
    },
    {
      id: 'dreifach', if: { all: ['b_weiss', 'b_gelb', 'b_rosa'] }, effects: [{ set: 'b_drei' }, { gain: 'k5-widerspruch', who: 'bodo' }],
      lines: [['bodo', 'White, yellow, pink. Authority, store, ship. The objection is complete.'], ['bodo', 'It only needs a stamp. And as it happens, I have one.']],
    },
    {
      id: 'beide', if: { all: ['B', 'M', 'T'] }, effects: [{ set: 'bm' }],
      lines: [['bodo', 'The objection is in the tray, the originals are in my hand, and the tape has a label. Ms Sommer will want to see all of it together.'], ['mara', 'She’s in the council chamber. With an empty sheet of paper.']],
    },
  ],

  goals: [
    { id: 'z_b1', text: 'Bodo: get the objection forms from Rux in the council chamber', until: 'b_amt' },
    { id: 'z_b2', text: 'Bodo: write the objection in triplicate', if: 'b_amt', until: 'b_satz' },
    { id: 'z_b2b', text: 'Bodo: fill in what each witness actually saw, at the council table', if: 'b_satz', until: 'b_teile' },
    { id: 'z_b3w', text: 'White copy: a signature from the authority', if: 'b_teile', until: 'b_weiss' },
    { id: 'z_b3g', text: 'Yellow copy: a signature from the store', if: 'b_teile', until: 'b_gelb' },
    { id: 'z_b3r', text: 'Pink copy: a signature from the ship', if: 'b_teile', until: 'b_rosa' },
    { id: 'z_b4', text: 'Bodo: stamp the objection and put it in the incoming tray', if: 'b_drei', until: 'B' },
    { id: 'z_m1', text: 'Mara: deliver the parcel at the Lost Property Office', until: 'm_schon' },
    { id: 'z_m2', text: 'Mara: prove that the entry in the register is wrong', if: 'm_schon', until: 'm_frei' },
    { id: 'z_m3', text: 'Mara: hand Bodo the parcel at the counter, once he may accept it', if: 'm_frei', until: 'M2' },
    { id: 'z_m4', text: 'Bodo: open the parcel', if: 'M2', until: 'm_offen' },
    { id: 'z_m5', text: 'Bodo: leaf through the pink copies', if: 'm_offen', until: 'M' },
    { id: 'z_t1', text: 'Ada: ask Miss Tidemann how the tape can become evidence', until: 't_frage' },
    { id: 'z_t2', text: 'Ada: fill in the exhibit label for the tape', if: 't_frage', until: 'T' },
    { id: 'z_z', text: 'Take the evidence to Ms Sommer in the council chamber', if: 'bm', until: 'Z' },
  ],

  insights: [
    { id: 'i_frist', flag: 'b_frist', text: 'Bodo’s resignation takes effect “at the close of Thursday 11 November 1993”.' },
    { id: 'i_uhr', flag: 'b_uhr', text: 'Officially it’s still Thursday 11 November.' },
    { id: 'i_merk', flag: '~b_merk', text: 'Leaflet: white authority, yellow store, pink ship. Carbon paper with the ink side down.' },
    { id: 'i_teile', flag: 'b_teile', text: 'Each witness signs only what they saw: folder, crates, voyage.' },
    { id: 'i_b', flag: 'B', text: 'The objection has been received. Until it’s decided, Friday stands and Bodo may handle case 41/78.' },
    { id: 'i_schon', flag: 'm_schon', text: 'According to the register, the parcel was delivered on 12 Nov at 00:15. It never left Mara’s bag.' },
    { id: 'i_frei', flag: 'm_frei', text: '00:15 on Friday is 24:15 on Thursday. The entry has been crossed out.' },
    { id: 'i_t', flag: 'T', text: 'Exhibit 1: the tape. It shows what the Harbour Office announced and when, not who was sitting at the microphone.' },
    { id: 'i_m2', flag: 'M2', text: 'Receipt: parcel 41/78 delivered Fri 12 Nov, 06:40 actual time. Signed “Bodo Klee.”, with the full stop.' },
    { id: 'i_m', flag: 'M', text: 'Fifteen pink copies, 1979 to 1993: “Delivery: tomorrow”. Nobody ever signed for the lamps.' },
  ],

  hints: [
    { id: 'h_b1', question: 'How does Bodo get the forms?', if: '!b_amt', until: 'b_amt', stages: ['Rux only gives forms to the custodian whose case is affected. Is Bodo still that?', 'Read the notice board in the council chamber closely, then look at the chamber clock. Which day is official?', 'As Bodo, look at the notice board and the chamber clock. Ask Rux whether Thursday has ended yet. Then give him Maintenance Certificate 23-b.'] },
    { id: 'h_b2', question: 'How does the carbon stack go together?', if: 'b_amt', until: 'b_satz', stages: ['Carbon paper only has ink on one side.', 'The leaflet on the form gives the order of the colours. One sheet of carbon paper goes between each two copies.', 'Use the form with the council table. From the top: white, carbon paper ink side down, yellow, carbon paper ink side down, pink.'] },
    { id: 'h_b2b', question: 'What goes into the empty sections?', if: 'b_satz', until: 'b_teile', stages: ['Nobody signs for something they haven’t seen themselves.', 'Rux sat at the desk, Matthes has the store, Boysen was on the ship. One sentence is only a suspicion.', 'Use the council table as Bodo. White: blue folder. Yellow: forty-one crates and ice. Pink: the Henriette at 22:35.'] },
    { id: 'h_b3', question: 'Who signs the objection?', if: 'b_teile', until: 'B', stages: ['Every colour belongs to a different house.', 'Authority, store, ship: three people are still awake tonight, and all of them want their Friday back.', 'Give white to Rux in the council chamber, yellow to Matthes and pink to Boysen on Harbour Square. Then, as Bodo, use the stamp with the objection and put it in the incoming tray.'] },
    { id: 'h_m1', question: 'Why can’t Mara deliver the parcel?', if: '!m_frei', until: 'm_frei', stages: ['Miss Tidemann knows what the register says.', 'Midnight on Friday isn’t midnight on Thursday’s scale. The clock on the square shows ten past six and means 30:10.', 'As Mara, ask Miss Tidemann about the delivery and use the register. Slide midnight to 24 and choose “24:10 to 24:20, on the road”.'] },
    { id: 'h_m2', question: 'How does the parcel reach its address?', if: 'm_frei', until: 'M', stages: ['The recipient is known. He only has to be allowed to accept it.', 'As soon as Bodo’s objection is in the incoming tray, Mara and Bodo can meet at the counter in the Lost Property Office.', 'As Mara, give Bodo the parcel in the Lost Property Office. Open it as Bodo, look at the pink copies and choose “Delivery: tomorrow”.'] },
    { id: 'h_t', question: 'How does the tape become evidence?', if: '!T', until: 'T', stages: ['A tape without a label is just music.', 'Miss Tidemann registers exhibits. The label needs what was recorded, when it was received, and only what it really shows.', 'As Ada, speak to Miss Tidemann and use the register. Sender: Harbour Office. Received: Thu 11 Nov, 21:10. Announced: Friday, transfer. It shows that the Harbour Office knew before the notice went up.'] },
    { id: 'h_z', question: 'What does Ms Sommer need?', if: 'bm', until: 'Z', stages: ['She has four questions. Each one has exactly one source.', 'A time, a mark, an empty line and a permission. A rumour is none of these.', 'Speak to Ms Sommer in the council chamber. Announced: tape. Closed: stamp NZ 4. Signed for: fifteen pink copies. Who may speak: the received objection.'] },
  ],

  reactions: [
    { item: 'paket', on: 'boysen', line: '“Not to me!” she calls. “I’ve only just sent it off!”' },
    { item: 'paket', on: 'tidemann', line: '“It isn’t addressed to me,” she says. “I merely failed to notice it with great attention.”' },
    { item: 'paket', on: 'sommer', line: '“Thank you,” says Ms Sommer. “I can’t accept anything. Not even with string round it.”' },
    { item: 'paket', on: 'sommer_saal', line: '“The recipient first,” says Ms Sommer. “Then the inspector.”' },
    { item: 'paket', on: 'quast', line: 'He looks at the parcel for a long time. “It was not expected that it would be so small.”' },
    { item: 'paket', on: 'matthes', line: '“It isn’t fish,” she says. “I’d be able to smell it, even after a night like this.”' },
    { item: 'paket', on: 'rux', line: '“Deliveries at the back,” Rux whispers. “We haven’t got a back.”' },
    { item: 'paket', on: 'eingang', line: 'It doesn’t fit in the tray. And it doesn’t belong to the general public.' },
    { item: 'paket', on: 'register', line: 'According to the register, this isn’t in my hand at all. It feels as if it is.' },
    { item: 'k5-stempel', on: 'aushang', line: 'Stamp his own resignation? That would be the first time it was valid.' },
    { item: 'k5-stempel', on: 'stempelkarussell', line: 'Not back on its hook yet. It still has an appointment today.' },
    { item: 'k5-stempel', on: 'tidemann', line: '“Bring it back when it’s finished,” she says. “It knows where it lives.”' },
    { item: 'k5-stempel', on: 'kater', line: 'He isn’t a late delivery. He’s always been here.' },
    { item: 'k5-stempel', on: 'quast', line: '“Keep it,” he says. “It has been looked after for long enough.”' },
    { item: 'k5-stempel', on: 'rux', line: '“The post office has a stamp too,” Rux whispers. “I need something with a date on it.”' },
    { item: 'nachweis', on: 'aushang', line: 'On the left Bodo is leaving, on the right he’s still authorising things. Both on 11 November.' },
    { item: 'nachweis', on: 'sommer', line: '“Interesting,” says Ms Sommer. “Keep that until somebody asks for it.”' },
    { item: 'nachweis', on: 'tidemann', line: '“I issued that,” she says. “And you authorised it. So we’re both to blame.”' },
    { item: 'kassette', on: 'quast', line: '“Music,” he says. “It is not clear what that is supposed to establish.”' },
    { item: 'kassette', on: 'sommer', line: '“Save that for the hearing,” says Ms Sommer. “I don’t care for music out of doors.”' },
    { item: 'k5-vordruck', on: 'rux', line: '“Keep it,” Rux whispers. “And write quietly, please.”' },
    { item: 'k5-durchschlaege', on: 'ofen', line: 'That’s exactly how white got lost. No.' },
    { item: 'k5-durchschlaege', on: 'boysen', line: '“All fifteen!” she calls. “I knew somebody would need pink one day!”' },
    { item: 'k5-durchschlaege', on: 'quast', line: 'He doesn’t look at them. He looks at the edge of the table, very closely.' },
    { item: 'k5-widerspruch', on: 'sommer', line: '“In the incoming tray, please,” says Ms Sommer. “Otherwise I’ve only seen it.”' },
    { item: 'k5-widerspruch', on: 'quast', line: '“In the tray, please,” he says. “Everything must be in order.” He means it.' },
  ],
};
