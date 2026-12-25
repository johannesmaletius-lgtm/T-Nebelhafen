import type { Condition, Content, Line, Rule } from '../../core/types';
import { NACHWEIS, VERMERK, dialogues } from './dialogues';
import { combine, fallbacks, handover } from './lines';
import { panels } from './panels';
import { rooms } from './rooms';

// Flags: P Edda found · a_ message and receiver · b_ relay station (b_haelfte torn half found, b_kanne flask open,
// b_tee half readable, b_passt halves joined, b_ganz both) · c_ Town Hall · A B C chain finished ·
// D all three together · S told to Edda · E note signed. '~' is cosmetic.

/** An object that opens a puzzle with every sensible verb and has its own words once it is solved. */
const puzzle = (on: string, panel: string, after: Line[], verbs: Rule['verb'][] = ['ansehen', 'benutzen'], more: Partial<Rule> = {}): Rule[] => {
  const done = panels.find((p) => p.id === panel)!.done;
  return verbs.flatMap((verb): Rule[] => [
    { id: `${on}_${verb}`, verb, on, if: `!${done}`, panel },
    { id: `${on}_${verb}_done`, verb, on, lines: after, ...more },
  ]);
};
const only = (who: 'mara' | 'bodo' | 'ada', ...more: Condition[]): Condition => ({ all: [{ is: who }, ...more] });
const HANDS: Line[] = ['No. Look, count and touch nothing, that’s what Edda’s note says, and we signed up to it.'];
const EMPFANG: Line[] = [
  ['ada', 'There’s a flap on the left that I’ve never opened. Behind it is a second roll, and the receiver has been writing on it for years.'],
  ['ada', '“Received Thursday 11 November, 21:10.” That’s the receiver’s own clock, and it agrees with my watch.'],
  ['ada', 'The Friday is only in the header, the top line of the message. The sender fills that in.'],
  ['ada', 'So the receiver is right, and the Friday was sent to me. I should tell Edda.'],
];
const STAPEL: Condition = { all: ['b_fach', '!b_haelfte', '!B', { has: 'k6-protokoll' }] };
const HAELFTE: Line[] = [
  'The top sheet is only half a sheet, and its torn edge looks just like the one on our log sheet. This could be the missing half.',
  'There’s nothing written on it. But I can feel scratches, row after row, as if the pen had been dry.',
];
const KANNE: Line[] = [
  'Black tea, very strong, and still warm.',
  'This station has been closed since 1986. So somebody was in here on Thursday evening, and stayed long enough to need a flask.',
];
const TEE: Line[] = [
  'A little tea, spread out with one finger. The smooth paper stays pale, but the scratches soak it up and turn dark brown.',
  '“21:10, date in the header set by hand: FRI.” The pen was dry, so nobody could see what it had written.',
];

/** Tapping an item and then a person means “use”. For a person that is the same as giving. */
const handOver = (people: string[], rules: Rule[]): Rule[] =>
  rules.flatMap((r) => (r.verb === 'geben' && people.includes(r.on) ? [r, { ...r, id: `${r.id}_use`, verb: 'benutzen' as const }] : [r]));

export const content: Content = {
  id: 'nebelhafen-k6',
  end: 'E',
  start: {
    room: 'funkwerkstatt',
    active: 'mara',
    unlocked: ['mara', 'bodo', 'ada'],
    discovered: ['funkwerkstatt', 'k2-foyer'],
    inventory: { mara: ['paket'], bodo: ['nachweis'], ada: ['kassette'] },
    rooms: { mara: 'funkwerkstatt', bodo: 'funkwerkstatt', ada: 'funkwerkstatt' },
  },
  intro: [
    ['', 'The Radio Workshop on the quay. By every watch in town it is twenty past four on Friday morning, 12 November 1993.'],
    ['', 'The Town Hall has cancelled Friday and simply goes on counting Thursday. Officially it is 28:20.'],
    ['ada', 'It began with a message on that receiver over there. It came in on Thursday evening, and it was dated Friday.'],
    ['mara', 'And since then nobody may sign for my parcel, because it’s for “tomorrow”. I’d like to know who puts a wrong date on things.'],
    ['bodo', 'Miss Tidemann at the Lost Property Office said: “Ask Edda Böhm. She’ll know what a wrong date looks like.”'],
    ['ada', 'Edda Böhm had this workshop before me, and that’s her coat on the hook. She left in 1986, and I don’t know where she lives now.'],
    ['mara', 'Then let’s look round. Somebody who labels every wire will have written down her address as well.'],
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
    { id: 'edda', name: 'Edda Böhm' },
    { id: 'rux', name: 'Alwin Rux' },
  ],

  items: [
    { id: 'paket', name: 'Parcel', look: { mara: 'My parcel, addressed to “tomorrow”. It stays shut until the right person may sign for it.', bodo: 'The parcel, unopened. It has shown more patience tonight than the rest of us.', ada: 'Mara’s parcel. It’s paper, by the weight, and it doesn’t tick, I checked.' } },
    { id: 'nachweis', name: 'Maintenance Certificate 23-b', look: { bodo: 'My maintenance certificate from Department IV, Navigation Aids. Valid until revoked, a phrase I have come to love.', alle: 'Bodo’s maintenance certificate. It lets him look after anything that measures, points or shines, and he carries it like a photograph.' } },
    { id: 'kassette', name: 'Tape of the message', look: 'The message from Thursday evening, on tape.' },
    { id: 'k6-vermerk', name: 'Inspection note', look: 'Edda’s request to have the display looked at.' },
    { id: 'k6-protokoll', name: 'Log sheet', look: 'The log sheet from the relay station.' },
    { id: 'k6-haelfte', name: 'Torn half of a sheet', look: 'The torn top half of the log sheet.' },
    { id: 'k6-karte', name: 'Loft inventory, copied', look: 'Three parts, three tags.' },
  ],

  rules: handOver(['rux'], [
    // ---------------------------------------------------------------- Radio Workshop
    {
      id: 'karte_bodo', verb: 'ansehen', on: 'wandkarte', if: only('bodo', '!p_adresse'), doc: 'wandkarte',
      effects: [{ set: 'p_adresse' }, { discover: 'k6-flat' }],
      lines: [
        ['bodo', 'E. Böhm, maintenance. Harbour Row 3, first floor.'],
        ['bodo', 'The card is from 1980, but she never handed in a change of address. So it still holds.'],
        ['mara', 'And what number is this house?'],
        ['ada', 'Three.'],
        ['', 'All three look at the ceiling.'],
        ['ada', 'I’ve been hearing footsteps up there for seven years. I put them down to the building.'],
      ],
    },
    { id: 'karte_andere', verb: 'ansehen', on: 'wandkarte', if: '!p_adresse', doc: 'wandkarte', lines: ['“Receiver faults: report to E. Böhm, Harbour Row 3.” That’s an address, but the card is from 1980.', 'Bodo should look at it. He knows who worked for the harbour and who moved away.'] },
    { id: 'karte_fertig', verb: 'ansehen', on: 'wandkarte', doc: 'wandkarte', lines: ['Harbour Row 3, first floor. The answer was hanging here all along, one floor too low.'] },
    { id: 'karte_nehmen', verb: 'nehmen', on: 'wandkarte', lines: ['It stays on the wall. It’s the only thing in here that’s still correct.'] },
    { id: 'treppe_bekannt', verb: 'ansehen', on: 'treppe_hoch', if: 'P', lines: ['The stairs up to Edda Böhm’s flat.'] },

    // The receiver keeps its own log. Ada reads it, the paper shows both dates next to each other.
    ...(['ansehen', 'benutzen', 'oeffnen'] as const).map((verb): Rule => ({
      id: `radio_ada_${verb}`, verb, on: 'radio', if: only('ada', 'P', '!a_zeit'), doc: 'empfang', effects: [{ set: 'a_zeit' }], lines: EMPFANG,
    })),
    ...(['radio', 'rekorder'] as const).map((on): Rule => ({
      id: `kassette_${on}`, verb: 'benutzen', on, item: 'kassette', if: only('ada', 'P', '!a_zeit'), doc: 'empfang', effects: [{ set: 'a_zeit' }], lines: EMPFANG,
    })),
    { id: 'radio_fertig', verb: 'ansehen', on: 'radio', if: 'a_zeit', doc: 'empfang', lines: ['The receiver’s own clock wrote down Thursday, 21:10. The Friday only came with the message.'] },
    { id: 'radio_edda', verb: 'ansehen', on: 'radio', if: 'P', lines: ['The receiver. Edda says it writes a log of its own behind a flap on the left, and Ada should be the one to open it.'] },
    { id: 'radio_frueh', verb: 'ansehen', on: 'radio', lines: ['The receiver. On Thursday at 21:10 it got a message from the Harbour Office that was dated Friday.', 'Edda Böhm built this set. She can tell us how to check it.'] },
    { id: 'radio_benutzen', verb: 'benutzen', on: 'radio', lines: ['Only static. Nobody has sent anything since Thursday evening.'] },
    { id: 'rekorder_ansehen', verb: 'ansehen', on: 'rekorder', lines: ['Ada’s cassette recorder. She taped the message with it, and she’s carrying the tape.'] },
    { id: 'kassette_lesen', verb: 'ansehen', on: 'kassette', if: { is: 'ada' }, lines: ['The message from Thursday, 21:10: Harbour Office, “Transfer”, dated Friday. “Transfer” means that something has been handed over.'] },
    { id: 'kassette_andere', verb: 'ansehen', on: 'kassette', lines: ['Ada’s tape. On Thursday at 21:10 the Harbour Office announced a transfer, dated Friday, so something was handed over before it could be.'] },
    { id: 'mantel_edda', verb: 'ansehen', on: 'mantel', if: 'P', lines: ['Edda’s coat. She went upstairs for tea in 1986 and didn’t need it for the stairs.'] },
    { id: 'mantel_ada', verb: 'ansehen', on: 'mantel', if: { is: 'ada' }, lines: ['Edda Böhm’s coat. She went out for a moment in 1986, and I dust it.'] },
    { id: 'mantel_andere', verb: 'ansehen', on: 'mantel', lines: ['Edda Böhm’s coat and cap, on the hook since 1986. They look as if she were coming straight back.'] },
    { id: 'mantel_nehmen', verb: 'nehmen', on: 'mantel', if: 'P', lines: [['', 'A voice comes through the ceiling.'], ['edda', 'Leave it. I might come down.']] },
    { id: 'heizung_bekannt', verb: 'ansehen', on: 'heizung', if: 'P', lines: ['The radiator. When it knocks, two short and one long, that’s Edda upstairs.'] },
    { id: 'heizung_klopfen', verb: 'benutzen', on: 'heizung', if: 'P', lines: ['I’ll knock on the pipe. Two short, one long.', ['', 'From above comes one short knock. That probably means “yes, dear”.']] },

    // ---------------------------------------------------------------- Edda's flat
    ...puzzle('pruefbank', 'abtest', ['Edda’s test bench. LOCAL prints the true date and MANUAL whatever you like, but the time of receipt never changes.']),
    { id: 'handbuch_lesen', verb: 'ansehen', on: 'handbuch', doc: 'handbuch', effects: [{ set: '~handbuch' }], lines: ['Edda’s relay manual, page 4: where the date at the top of a message comes from.', 'There’s a brown ring from a teacup on the page. The note inside it was written without ink, and the tea has made it readable.'] },
    { id: 'handbuch_nehmen', verb: 'nehmen', on: 'handbuch', lines: [['edda', 'Read it here, please. It gets homesick.']] },
    { id: 'tisch_notiz', verb: 'ansehen', on: 'schreibtisch', if: { all: ['S', '!E'] }, panel: 'vermerk' },
    { id: 'tisch_ansehen', verb: 'ansehen', on: 'schreibtisch', lines: ['A Harbour Office desk with paper, a good pen, and Edda’s test bench on it. It didn’t fit through the door, so it stayed with the flat.'] },
    { id: 'tisch_benutzen', verb: 'benutzen', on: 'schreibtisch', if: '!E', panel: 'vermerk' },
    { id: 'stuehle_setzen', verb: 'benutzen', on: 'stuehle', lines: ['If I sit down now, it’ll be Saturday before I get up.', ['edda', 'I heard that.']] },
    { id: 'uhr_edda', verb: 'benutzen', on: 'wanduhr', lines: [['edda', 'That one’s right. Leave it alone.']] },

    // ---------------------------------------------------------------- Relay station
    { id: 'codes_lesen', verb: 'ansehen', on: 'codetafel', doc: 'codetafel', effects: [{ set: '~codes' }], lines: ['The code table for the locker. Every sheet is filed by where its date came from, by shift, and by the day in the header.'] },
    { id: 'wahl_ansehen', verb: 'ansehen', on: 'wahlkasten', effects: [{ set: '~wahl' }], lines: ['The source selector decides where a message gets its date. Three lamps: LOCAL, SCHEDULE, MANUAL.', 'The third one is lit. Somebody set the date by hand, and nobody turned the switch back.'] },
    { id: 'wahl_benutzen', verb: 'benutzen', on: 'wahlkasten', lines: ['It’s still on the setting that was used on Thursday evening. I’d rather leave it as proof.'] },
    ...puzzle('schrank_r', 'register', ['The locker with the log sheets. The drawer for MANUAL, LATE, FRI is empty now, and Bodo has left a slip in it saying who has the sheet.'], ['ansehen', 'benutzen', 'oeffnen']),
    { id: 'mappe_ansehen', verb: 'ansehen', on: 'mappe', lines: ['The log binder is empty, apart from a note: “Finished sheets go in the locker. Blank ones go on the bundle, we write on the back.”'] },
    { id: 'mappe_auf', verb: 'oeffnen', on: 'mappe', lines: ['No sheets in it, only the note: “Finished sheets in the locker, blank ones on the bundle.”'] },

    // The torn sheet, part 1: somebody threw the top half on the scrap paper because it looked blank.
    // Only the bottom half shows what it is, so whoever carries that one finds it. Both halves are then in one hand.
    ...(['nehmen', 'benutzen', 'oeffnen'] as const).map((verb): Rule => ({ id: `stapel_${verb}`, verb, on: 'papierstapel', if: STAPEL, effects: [{ set: 'b_haelfte' }, { gain: 'k6-haelfte' }], lines: HAELFTE })),
    { id: 'stapel_kante', verb: 'benutzen', on: 'papierstapel', item: 'k6-protokoll', if: STAPEL, effects: [{ set: 'b_haelfte' }, { gain: 'k6-haelfte' }], lines: HAELFTE },
    { id: 'stapel_entspannt', verb: 'ansehen', on: 'papierstapel', if: { all: [STAPEL, { mode: 'entspannt' }] }, effects: [{ set: 'b_haelfte' }, { gain: 'k6-haelfte' }], lines: HAELFTE },
    { id: 'stapel_riss', verb: 'ansehen', on: 'papierstapel', if: STAPEL, lines: ['A bundle of blank paper, saved for writing on the back. The sheet on top is only half a sheet, and the torn edge is still white and fresh.'] },
    ...(['ansehen', 'nehmen', 'benutzen', 'oeffnen'] as const).map((verb): Rule => ({ id: `stapel_ohne_${verb}`, verb, on: 'papierstapel', if: { all: ['b_fach', '!b_haelfte', '!B'] }, lines: ['The sheet on top is torn in half, and the tear is fresh. Whoever has our log sheet should hold its edge against this one.'] })),
    { id: 'stapel_ansehen', verb: 'ansehen', on: 'papierstapel', lines: ['A bundle of blank paper, tied with string. Somebody saves it for writing on the back.'] },
    { id: 'stapel_rest', verb: 'nehmen', on: 'papierstapel', if: 'b_haelfte', lines: ['The rest of the bundle is blank on both sides. We’ve got the one sheet that matters.'] },
    { id: 'stapel_frueh', verb: 'nehmen', on: 'papierstapel', lines: ['Blank paper. The log sheets are in the locker, so that’s where I’d look first.'] },

    // Part 2: tea makes scratches readable. The flask here or Ada's old tea, before or after the halves are put together.
    { id: 'kanne_voll', verb: 'ansehen', on: 'thermos', if: 'b_kanne', lines: ['Half a flask of strong black tea, still warm. Somebody was in here on Thursday evening.'] },
    ...(['oeffnen', 'benutzen'] as const).map((verb): Rule => ({ id: `kanne_${verb}`, verb, on: 'thermos', if: '!b_kanne', effects: [{ set: 'b_kanne' }], lines: KANNE })),
    { id: 'kanne_trinken', verb: 'benutzen', on: 'thermos', lines: ['No, thank you. I don’t drink a stranger’s tea, and the last person who spilt some in here ruined a wall chart.'] },
    { id: 'kanne_nehmen', verb: 'nehmen', on: 'thermos', lines: ['The flask stays here. It’s the only thing that shows somebody was in the station on Thursday evening.'] },
    ...(['k6-haelfte', 'k6-protokoll'] as const).flatMap((item): Rule[] => {
      const blank: Condition = { all: item === 'k6-haelfte' ? ['!b_tee'] : ['!b_tee', 'b_passt'] };
      return [
        { id: `tee_kanne_${item}`, verb: 'benutzen', on: 'thermos', item, if: { all: [blank, { any: ['b_kanne', { mode: 'entspannt' }] }] }, effects: [{ set: 'b_tee' }, { set: 'b_kanne' }], lines: TEE },
        { id: `tee_zu_${item}`, verb: 'benutzen', on: 'thermos', item, if: blank, lines: ['The flask is still screwed shut. I want to know what’s in it before I put paper anywhere near it.'] },
        { id: `tee_glas_${item}`, verb: 'benutzen', on: 'tee', item, if: blank, effects: [{ set: 'b_tee' }], lines: [['ich', 'Ada’s old tea, cold and very strong.'], ...TEE] },
        ...(['thermos', 'tee'] as const).map((on): Rule => ({ id: `tee_genug_${on}_${item}`, verb: 'benutzen', on, item, if: 'b_tee', lines: ['One spoonful was enough. Any more, and the whole sheet will be as brown as the scratches.'] })),
      ];
    }),
    ...(['thermos', 'tee'] as const).map((on): Rule => ({ id: `tee_tinte_${on}`, verb: 'benutzen', on, item: 'k6-protokoll', lines: ['The bottom half is written in good ink, I can read every word. Tea would only blur it.'] })),

    // Part 3: the two halves.
    { id: 'haelften', verb: 'benutzen', on: 'k6-protokoll', item: 'k6-haelfte', if: 'b_tee', effects: [{ set: 'b_passt' }, { lose: 'k6-haelfte' }], lines: ['The torn edges fit, tooth for tooth. It’s one sheet.'] },
    { id: 'haelften_leer', verb: 'benutzen', on: 'k6-protokoll', item: 'k6-haelfte', effects: [{ set: 'b_passt' }, { lose: 'k6-haelfte' }], lines: ['The torn edges fit, tooth for tooth. It’s one sheet, but the top of it is still blank.', 'A pen has been over it, though, I can feel the scratches. If I could make those show up …'] },
    { id: 'protokoll_ganz', verb: 'ansehen', on: 'k6-protokoll', if: { any: ['b_ganz', 'B'] }, doc: 'protokoll', lines: ['Two entries: 21:10, the date on the message set by hand, and 23:45, the display overridden by hand. The stamp NZ 4 stands for both.'] },
    { id: 'protokoll_leer', verb: 'ansehen', on: 'k6-protokoll', if: 'b_passt', lines: ['The whole sheet, but only the bottom half can be read. The top half has nothing on it except scratches from a dry pen.'] },
    { id: 'protokoll_unten', verb: 'ansehen', on: 'k6-protokoll', doc: 'unten', lines: ['The bottom half of the log sheet: 23:45 and the stamp. The entry for 21:10 has been torn off.'] },
    { id: 'haelfte_oben', verb: 'ansehen', on: 'k6-haelfte', if: 'b_tee', doc: 'oben', lines: ['“21:10, date in the header set by hand: FRI.” The tea has turned every scratch brown.'] },
    { id: 'haelfte_leer', verb: 'ansehen', on: 'k6-haelfte', lines: ['Half a log sheet, torn off at the bottom. It’s blank, but there are rows of fine scratches in it, as if a dry pen had written on it.'] },
    ...puzzle('schreiber', 'folge', ['The shift recorder. Message, ferry, register, gate clock, notice: five events, and one line that never stops.']),

    // ---------------------------------------------------------------- Town Hall
    { id: 'rota_lesen', verb: 'ansehen', on: 'hausplan', doc: 'rota', effects: [{ set: '~rota' }], lines: ['The official rota. After midnight it doesn’t start a new day, it just goes on: 24:20, 25:10, 26:30, 28:20.'] },
    { id: 'vermerk_rux', verb: 'geben', on: 'rux', item: 'k6-vermerk', effects: [{ set: 'c_zettel' }, { lose: 'k6-vermerk' }], lines: VERMERK },
    { id: 'nachweis_rux', verb: 'geben', on: 'rux', item: 'nachweis', if: only('bodo', 'P', '!c_schein'), effects: [{ set: 'c_schein' }], lines: NACHWEIS },
    { id: 'nachweis_rux_frueh', verb: 'geben', on: 'rux', item: 'nachweis', if: only('bodo', '!P'), lines: [['rux', 'A maintenance certificate, very nice. What would you like to maintain?'], ['bodo', 'That we have yet to find out. We should speak to Edda Böhm first.']] },
    { id: 'nachweis_rux_nochmal', verb: 'geben', on: 'rux', item: 'nachweis', if: 'c_schein', lines: [['rux', 'I’ve seen the certificate. I’d know it anywhere now.']] },
    { id: 'nachweis_rux_andere', verb: 'geben', on: 'rux', item: 'nachweis', lines: [['rux', 'That certificate belongs to Mr Klee. I’d like to see it in Mr Klee’s hand, please.']] },
    { id: 'loge_buch', verb: 'benutzen', on: 'loge', if: '!c_uhr', panel: 'uhren' },
    { id: 'vermerk_lesen', verb: 'ansehen', on: 'k6-vermerk', doc: 'vermerk', lines: ['Edda’s request for an inspection of the clock, for Alwin Rux. “Hands stay in pockets”, so she’s met people before.'] },

    // ---------------------------------------------------------------- Clock Loft
    { id: 'inventar_lesen', verb: 'ansehen', on: 'werktafel', doc: 'inventar', effects: [{ set: '~inventar' }], lines: ['A list of what was changed on this clock: old wheel out, new wheel in, Friday plate removed.', 'Every part should have a tag. They’ve come off, and they’re in the tin on the workbench.'] },
    ...puzzle('schilder', 'schilder', ['One tag is left in the tin: “Next listed weekday”. That’s for Saturday, and Saturday can wait.'], ['ansehen', 'benutzen', 'nehmen', 'oeffnen']),
    { id: 'werk_finger', verb: 'benutzen', on: 'uhrwerk', lines: HANDS },
    { id: 'blaetter_finger', verb: 'benutzen', on: 'blaetter', lines: HANDS },
    { id: 'bank_finger', verb: 'benutzen', on: 'werkbank', lines: HANDS },
    { id: 'bank_nehmen', verb: 'nehmen', on: 'werkbank', lines: ['The old wheel was “retained”, not thrown away. It stays here until somebody is allowed to put it back.'] },
    { id: 'glocke_finger', verb: 'benutzen', on: 'glocke_rathaus', lines: ['One stroke, and the whole town is awake and asking what day it is. We haven’t got an answer they’d accept yet.'] },
    { id: 'inventar_kopie', verb: 'ansehen', on: 'k6-karte', doc: 'karte', lines: ['The copied list: the 24-hour wheel was kept, the 32-hour wheel is in, and Friday is at the Lost Property Office, R-11. We’ll need that one day.'] },

    // ---------------------------------------------------------------- Parcel
    { id: 'paket_auf', verb: 'oeffnen', on: 'paket', if: { is: 'mara' }, lines: ['No. It isn’t addressed to me, and I’m not that curious. I’m quite curious.'] },
    { id: 'paket_auf_andere', verb: 'oeffnen', on: 'paket', lines: ['The parcel stays shut until it has arrived.'] },
  ]),

  triggers: [
    {
      id: 'wohnung', if: { all: [{ in: 'k6-flat' }, '!P'] },
      lines: [['', 'A small flat full of office furniture, one floor above the workshop. In the kitchen somebody is filling a kettle, and the door is ajar.'], 'That must be Edda Böhm. I’ll say sorry for the hour and ask for her help.'],
    },
    {
      id: 'relais', if: { in: 'k6-relay' },
      lines: [['', 'The old relay station in the crane house. It was retired in 1986, but one small lamp on the wall is still lit.'], 'Every message in the harbour leaves a log sheet in here. I want the one for Thursday, 21:10, and I want to know who set the date.'],
    },
    {
      id: 'foyer_frueh', if: { all: [{ in: 'k2-foyer' }, '!P'] },
      lines: [['', 'The Town Hall lobby. The clock above the lift says twenty past four, the official rota beside it says 28:20.'], 'Only Rux is here, the night porter. We’re looking for Edda Böhm, and the last trace of her is in the workshop.'],
    },
    {
      id: 'foyer', if: { all: [{ in: 'k2-foyer' }, 'P', '!c_uhr'] },
      lines: [['', 'The Town Hall lobby. Alwin Rux, the night porter, looks up from his lodge.'], 'The clock loft is at the top of the stairs on the right. Edda wants us to look at the clock, so Rux has to let us up.'],
    },
    {
      id: 'loft', if: { in: 'k5-uhrenboden' },
      lines: [['', 'Sixty-seven steps, and one left out. Behind the big clock face the wheels are still working away at Thursday.'], 'Edda said: look, count, touch nothing. So what has been changed on this clock?'],
    },
    {
      id: 'ganz', if: { all: ['b_tee', 'b_passt'] }, effects: [{ set: 'b_ganz' }],
      lines: [
        'Now the log sheet is whole. At 21:10 somebody set the date to Friday, and at 23:45 somebody told the display to go on with Thursday.',
        'And nobody hid the top half. It looked blank, so it went on the scrap paper.',
        'The shift recorder in the relay station should show what happened between the two.',
      ],
    },
    {
      id: 'alles', if: { all: ['A', 'B', 'C'] }, effects: [{ set: 'D' }],
      lines: ['That’s all three places: the receiver, the relay station and the clock loft. Edda will want to hear it in one go.'],
    },
  ],

  goals: [
    { id: 'z_p1', text: 'Find out where Edda Böhm lives', until: 'p_adresse' },
    { id: 'z_p2', text: 'Take the stairs on the left of the workshop and talk to Edda', if: 'p_adresse', until: 'P' },
    { id: 'z_a1', text: 'Ada: look at the receiver’s own log in the workshop', if: 'P', until: 'a_zeit' },
    { id: 'z_a2', text: 'Tell Edda what the receiver wrote down', if: 'a_zeit', until: 'a_bank' },
    { id: 'z_a3', text: 'Ada: run the test on Edda’s bench', if: 'a_bank', until: 'A' },
    { id: 'z_b1', text: 'Bodo: find the log sheet for the 21:10 message in the old relay station, along the quay behind the workshop', if: 'P', until: 'b_fach' },
    { id: 'z_b3', text: 'Relay station: find the missing top half of the log sheet', if: { all: ['b_fach', '!B'] }, until: 'b_haelfte' },
    { id: 'z_b4', text: 'Make the blank half readable and put the log sheet back together', if: { all: ['b_haelfte', '!B'] }, until: 'b_ganz' },
    { id: 'z_b2', text: 'Mara: put Thursday evening in order at the shift recorder in the relay station', if: 'b_ganz', until: 'B' },
    { id: 'z_c1', text: 'Ask Edda for a way into the clock loft', if: 'P', until: 'c_vermerk' },
    { id: 'z_c2', text: 'Town Hall: give Rux the inspection note', if: 'c_vermerk', until: 'c_zettel' },
    { id: 'z_c3', text: 'Bodo: show Rux Maintenance Certificate 23-b', if: 'c_vermerk', until: 'c_schein' },
    { id: 'z_c4', text: 'Ada: put real times in Rux’s key book', if: { all: ['c_zettel', 'c_schein'] }, until: 'c_uhr' },
    { id: 'z_c5', text: 'Mara: match the loose tags in the clock loft', if: 'c_uhr', until: 'C' },
    { id: 'z_d', text: 'Tell Edda what we found in all three places', if: 'D', until: 'S' },
    { id: 'z_e', text: 'Bodo: write the note for the file at Edda’s desk', if: 'S', until: 'E' },
  ],

  insights: [
    { id: 'i_adresse', flag: 'p_adresse', text: 'Edda Böhm lives in Harbour Row 3, first floor. That is one floor above the Radio Workshop.' },
    { id: 'i_zeit', flag: 'a_zeit', text: 'Ada’s receiver has its own clock and wrote down: received Thu 11 Nov, 21:10. The Friday is only in the header, the line the sender fills in.' },
    { id: 'i_handbuch', flag: '~handbuch', text: 'Relay manual: LOCAL copies the clock, SCHEDULE copies the rota, MANUAL says whatever somebody has set by hand.' },
    { id: 'i_a', flag: 'A', text: 'Test: the source switch changes the date in the header. The time of receipt stays the same.' },
    { id: 'i_codes', flag: '~codes', text: 'Log sheets are filed by source, shift and header. LATE is 14:00 to 22:00.' },
    { id: 'i_wahl', flag: '~wahl', text: 'The source selector in the relay station still stands on MANUAL.' },
    { id: 'i_log', flag: 'b_fach', text: 'Log sheet, bottom half: at 23:45 the Town Hall display was overridden by hand, Thursday continued. Stamp NZ 4, no name.' },
    { id: 'i_kanne', flag: 'b_kanne', text: 'The tea in the flask is still warm. Somebody was in the closed relay station on Thursday evening.' },
    { id: 'i_ganz', flag: 'b_ganz', text: 'Log sheet, top half: at 21:10 the date in the header was set to FRI by hand. The pen was dry, so the entry was thrown away as blank paper.' },
    { id: 'i_b', flag: 'B', text: 'All on one Thursday: 21:10 message, 22:35 ferry, 23:20 register, 23:45 gate clock and display, 23:47 notice.' },
    { id: 'i_uhr', flag: 'c_uhr', text: 'Official 24:20 = actual Fri 00:20. Official 25:10 = actual Fri 01:10. Official 28:20 = actual Fri 04:20.' },
    { id: 'i_c', flag: 'C', text: 'The clock runs on a wheel with 32 divisions. The right one, with 24, is on the workbench. The Friday plate is at Lost Property, R-11.' },
    { id: 'i_s', flag: 'S', text: 'Measured: the receipt and the watches. Only claimed: the header and the rota. Changed by hand: the date at 21:10, the display at 23:45, the wheel.' },
    { id: 'i_e', flag: 'E', text: 'The display must not be put right yet. First the original records of case 41/78 are needed: 41 crates, “in delivery” since 1978.' },
  ],

  hints: [
    { id: 'h_p', question: 'Where is Edda Böhm?', if: '!P', until: 'P', stages: ['She worked in the Radio Workshop. Somebody will have written down where to find her.', 'There is a small old card on the wall, to the left of the wiring plan. Bodo knows former employees.', 'Look at the card on the wall with Bodo. Then take the stairs in the bottom left corner of the workshop and talk to Edda.'] },
    { id: 'h_a1', question: 'What did the receiver really write down?', if: 'P', until: 'a_zeit', stages: ['A message carries a date. The machine that receives it has a clock of its own.', 'The receiver in the workshop keeps its own log. It is Ada’s receiver.', 'Look at the receiver in the workshop with Ada.'] },
    { id: 'h_a2', question: 'How does a wrong date get into a message?', if: 'a_zeit', until: 'A', stages: ['Edda would rather see it tried than explained.', 'Tell Edda what the receiver wrote down. Then use the test bench on her desk with Ada: one test per setting.', 'Send a test on LOCAL, switch to MANUAL and send another. The answer is: the date in the header.'] },
    { id: 'h_b1', question: 'How do we find the sheet in the relay station?', if: 'P', until: 'b_fach', stages: ['The station files every message by three rings. A table on the wall explains them.', 'Read the code table and look at the source selector. In which shift is 21:10? And what did the header say?', 'Use the sheet locker with Bodo. Source MANUAL, shift LATE, header FRI.'] },
    { id: 'h_b3', question: 'What was on the top half of the log sheet?', if: { all: ['b_fach', '!B'] }, until: 'b_ganz', stages: ['Somebody thought the top half was blank. The note in the log binder says where blank paper goes.', 'A dry pen still scratches the paper. Look at what spilt tea has done to the drawing of the crane, and at what is standing on the desk below it.', 'With whoever carries the log sheet, take the torn sheet from the bundle. Open the thermos flask, use the torn sheet with it, then with the log sheet.'] },
    { id: 'h_b2', question: 'In what order did it happen?', if: 'b_ganz', until: 'B', stages: ['Two of the cards have a time on them. The others are counted from those.', 'Start with the message at 21:10. The ferry comes 1:25 later, the register 45 minutes after that. The gate clock is two minutes before the notice.', 'Use the shift recorder with Mara: message, ferry, register, gate clock, notice.'] },
    { id: 'h_c1', question: 'How do we get into the clock loft?', if: 'P', until: 'c_uhr', stages: ['Rux in the Town Hall lobby will let us up as soon as a rule says so.', 'Ask Edda about the clock loft. Give Rux her inspection note, and let Bodo show him the certificate. Then he needs real times: official time minus 24 hours.', 'Talk to Rux with Ada about what’s missing. 24:20 is 00:20, 25:10 is 01:10, 28:20 is 04:20.'] },
    { id: 'h_c2', question: 'Which tag belongs where?', if: 'c_uhr', until: 'C', stages: ['One wheel is running, one is resting, and one plate has gone.', 'The tin with the tags is on the right of the workbench. The wheel in the clock has numbers beyond 24.', 'Use the tin with Mara. Wheel in the clock: 32 divisions. Wheel on the bench: 24 divisions. Empty hooks: Lost Property, R-11.'] },
    { id: 'h_d', question: 'What do we do with all three findings?', if: 'D', until: 'S', stages: ['Somebody sent us to all three places and is waiting for an answer.', 'Edda is in her kitchen, one floor above the workshop.', 'Talk to Edda and tell her that you have looked in all three places.'] },
    { id: 'h_e', question: 'What should Bodo’s note say?', if: 'S', until: 'E', stages: ['Only one thing in town has really stopped. And nothing should be turned tonight.', 'If the display is put right now, the file stays wrong. So the file comes first.', 'Use the desk with Bodo. “Only the official display”, “the header and the display, by hand”, “touch nothing, find the original records”.'] },
  ],

  reactions: [
    // The blank half: clever ideas that don't work, each with a reason that points on.
    { item: 'k6-haelfte', on: 'fenster_r', line: 'Holding it against the window doesn’t help, it’s dark outside. I can see the harbour, but no writing.' },
    { item: 'k6-haelfte', on: 'fenster_w', line: 'It’s darker outside than in here, so nothing shines through. The scratches would need some colour in them.' },
    { item: 'k6-haelfte', on: 'fenster_funk', line: 'Each time the lighthouse comes round, I can see the scratches for a moment. They’re letters, but too fine to read.' },
    { item: 'k6-haelfte', on: 'heizung', line: 'Now it’s warm, and it’s still blank. This isn’t secret ink, it’s no ink at all.' },
    { item: 'k6-haelfte', on: 'wahlkasten', line: 'In the light of the little lamp, from the side, I can see rows of scratches. They’re too shallow to read.' },
    { item: 'k6-haelfte', on: 'schreiber', line: 'The recorder would write over it. I want to know what has been written on it already.' },
    { item: 'k6-haelfte', on: 'schrank_r', line: 'The bottom half came from in here. Putting this one back won’t tell us what was on it.' },
    { item: 'k6-haelfte', on: 'kranbild', line: 'Same kind of paper, same kind of scratches. But the chart has had tea spilt over it, so there you can see them.' },
    { item: 'k6-haelfte', on: 'handbuch', line: 'Edda’s note on page 4 was written with a dry pen too. That one can be read, because her teacup leaked.' },
    { item: 'k6-haelfte', on: 'stempel_edda', line: 'I know which of the three stamps she’d choose. “Really?”' },
    { item: 'k6-haelfte', on: 'edda', line: '“I’m not pouring good tea on paper,” she calls through the door. “Take some that’s been standing about.”' },
    { item: 'k6-haelfte', on: 'rux', line: '“A blank sheet,” whispers Rux. “The most discreet paper anybody has shown me tonight.”' },
    { item: 'k6-haelfte', on: 'kassette', line: 'The tape knows what was sent. The sheet knows who set the date, if I could read it.' },
    { item: 'k6-protokoll', on: 'schreiber', line: 'The recorder goes with the log sheet. But that takes a whole sheet, and Mara to read it.' },
    { item: 'k6-protokoll', on: 'edda', line: '“Bring me the receiver and the loft as well,” she says. “Then I’ll put my glasses on.”' },
    { item: 'k6-protokoll', on: 'rux', line: 'He reads “23:45, display overridden by hand” and whispers: “So that was the third step.”' },
    { item: 'paket', on: 'edda', line: '“It’s not for me,” she calls through the door. “I’d have heard it coming up the stairs.”' },
    { item: 'paket', on: 'rux', line: '“Please don’t put it down,” whispers Rux. “It looks as if it might thump.”' },
    { item: 'paket', on: 'pruefbank', line: 'The test bench only takes messages. A parcel would jam it.' },
    { item: 'paket', on: 'schilder', line: 'The parcel has a label already. It’s the only thing up here that does.' },
    { item: 'paket', on: 'thermos', line: 'No tea near the parcel. It’s the last thing tonight that’s still in one piece.' },
    { item: 'kassette', on: 'edda', line: '“I don’t need to hear the tape,” she says. “I need to know what your receiver wrote down.”' },
    { item: 'kassette', on: 'pruefbank', line: 'The bench makes its own messages. If we mixed in a real one, somebody might believe it.' },
    { item: 'kassette', on: 'schreiber', line: 'The recorder only knows paper. We’ve got the time from the tape anyway: 21:10.' },
    { item: 'kassette', on: 'rux', line: '“Does it have to be played?” asks Rux. He looks relieved when it doesn’t.' },
    { item: 'nachweis', on: 'edda', line: '“I can hear that’s a 23-b,” she says. “Show it to Rux in the Town Hall, he needs one.”' },
    { item: 'nachweis', on: 'thermos', line: 'Not near the certificate. It is valid until revoked, not until spilt on.', who: 'bodo' },
    { item: 'nachweis', on: 'uhrwerk', line: 'The certificate allows us to look at the clock. Nothing more was asked for.' },
    { item: 'nachweis', on: 'schrank_r', line: 'The locker isn’t interested in who we are. It wants source, shift and header.' },
    { item: 'k6-vermerk', on: 'edda', line: '“I wrote it, I know how it ends,” she says. “Take it to Rux in the Town Hall.”' },
    { item: 'k6-vermerk', on: 'loge', line: 'I should put it in Rux’s hand. He’d rather be given it than find it.' },
    { item: 'k6-karte', on: 'edda', line: '“Thirty-two divisions,” she says, after a while. “They never even asked whether it would fit.”' },
    { item: 'k6-karte', on: 'rux', line: '“R-11, Lost Property,” whispers Rux. “Then Miss Tidemann will have dusted it.”' },
  ],
};
