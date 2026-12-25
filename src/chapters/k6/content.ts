import type { Condition, Content, Line, Rule } from '../../core/types';
import { NACHWEIS, VERMERK, dialogues } from './dialogues';
import { combine, fallbacks, handover } from './lines';
import { panels } from './panels';
import { rooms } from './rooms';

// Flags: P Edda found · a_ message and receiver · b_ relay station · c_ Town Hall · A B C chain finished ·
// D all three together · S findings sorted · E note signed. '~' is cosmetic.

/** An object that opens a puzzle with every sensible verb and has its own words once it is solved. */
const puzzle = (on: string, panel: string, after: Line[], verbs: Rule['verb'][] = ['ansehen', 'benutzen'], more: Partial<Rule> = {}): Rule[] => {
  const done = panels.find((p) => p.id === panel)!.done;
  return verbs.flatMap((verb): Rule[] => [
    { id: `${on}_${verb}`, verb, on, if: `!${done}`, panel },
    { id: `${on}_${verb}_done`, verb, on, lines: after, ...more },
  ]);
};
const only = (who: 'mara' | 'bodo' | 'ada', ...more: Condition[]): Condition => ({ all: [{ is: who }, ...more] });
const HANDS: Line[] = [['ada', 'Hands in pockets. We’re here to look.'], ['bodo', 'We have it in writing, even.']];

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
    ['', 'Officially Thursday, 11 November 1993, 28:20. Actually Friday, 04:20. The Radio Workshop has the light on for both.'],
    ['mara', 'Miss Tidemann said: “Ask Edda Böhm. She’ll know what a wrong date looks like.”'],
    ['bodo', 'She did not say where one asks Edda Böhm.'],
    ['ada', 'She had this workshop before me. She left in 1986. That’s her coat. That’s all I know.'],
    ['mara', 'Then somebody in here must have written down an address. People do.'],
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
    { id: 'paket', name: 'Parcel', look: { mara: 'Tied, sealed, addressed. I’ve had it since Thursday. The short one.', bodo: 'Unopened. It has shown more patience tonight than the rest of us.', ada: 'Paper, by the weight. It doesn’t tick. I checked.' } },
    { id: 'nachweis', name: 'Maintenance Certificate 23-b', look: { bodo: 'Department IV, Navigation Aids. Valid until revoked. A sentence I have come to love.', alle: 'Department IV, Navigation Aids. Bodo carries it like other people carry a photograph.' } },
    { id: 'kassette', name: 'Tape of the signal', look: 'The Harbour Office signal and its receipt tape.' },
    { id: 'k6-vermerk', name: 'Inspection note', look: 'Edda’s request to have the display looked at.' },
    { id: 'k6-protokoll', name: 'Override log', look: 'Two manual entries, one stamp.' },
    { id: 'k6-karte', name: 'Loft inventory, copied', look: 'Three parts, three tags.' },
  ],

  rules: [
    // ---------------------------------------------------------------- Radio Workshop
    {
      id: 'karte_bodo', verb: 'ansehen', on: 'wandkarte', if: only('bodo', '!p_adresse'), doc: 'wandkarte',
      effects: [{ set: 'p_adresse' }, { discover: 'k6-flat' }],
      lines: [
        ['bodo', 'E. Böhm. Edda Böhm, maintenance. She left in 1986, at her own request, with a very short letter.'],
        ['bodo', 'And her address never changed. Harbour Row 3, first floor.'],
        ['mara', 'What number is this?'],
        ['ada', 'Three.'],
        ['', 'All three look at the ceiling.'],
        ['ada', 'I’ve been hearing footsteps up there for seven years. I put it down to the building.'],
      ],
    },
    { id: 'karte_andere', verb: 'ansehen', on: 'wandkarte', if: '!p_adresse', doc: 'wandkarte', lines: ['An old card: “Receiver faults, report to E. Böhm.” Bodo should read this. He knows what happened to people after the card was written.'] },
    { id: 'karte_fertig', verb: 'ansehen', on: 'wandkarte', doc: 'wandkarte', lines: ['Harbour Row 3, first floor. The answer was hanging here all along, one floor too low.'] },
    { id: 'karte_nehmen', verb: 'nehmen', on: 'wandkarte', lines: ['It stays. It’s the only thing in here that’s still correct.'] },
    ...puzzle('radio', 'vergleich', ['Received Thursday, 21:10. The receiver and its log agree. Only the header says Friday.']),
    ...puzzle('rekorder', 'vergleich', ['The tape has been compared. It kept to the facts.']),
    { id: 'kassette_radio', verb: 'benutzen', on: 'radio', item: 'kassette', if: '!a_zeit', panel: 'vergleich' },
    { id: 'kassette_rekorder', verb: 'benutzen', on: 'rekorder', item: 'kassette', if: '!a_zeit', panel: 'vergleich' },
    { id: 'kassette_lesen', verb: 'ansehen', on: 'kassette', doc: 'empfang', lines: ['Received Thursday, 21:10. Header: Friday. Both on the same strip of paper, a finger’s width apart.'] },
    { id: 'mantel_edda', verb: 'ansehen', on: 'mantel', if: 'P', lines: ['Edda’s coat. She went upstairs for tea in 1986 and didn’t need it for the stairs.'] },
    { id: 'mantel_ada', verb: 'ansehen', on: 'mantel', if: { is: 'ada' }, lines: ['My predecessor’s. Went out for a moment. 1986. I dust it.'] },
    { id: 'mantel_andere', verb: 'ansehen', on: 'mantel', lines: ['A coat and a cap on a hook, as if somebody were coming straight back.'] },
    { id: 'mantel_nehmen', verb: 'nehmen', on: 'mantel', if: 'P', lines: [['edda', 'Leave it. I might come down.'], ['', 'The voice comes through the ceiling.']] },
    { id: 'heizung_klopfen', verb: 'benutzen', on: 'heizung', if: 'P', lines: ['Two short, one long.', ['', 'From above: one short. That probably means “yes, dear”.']] },

    // ---------------------------------------------------------------- Edda's flat
    ...puzzle('pruefbank', 'abtest', ['LOCAL gives a true header. MANUAL gives whatever you like. The receipt doesn’t care.']),
    { id: 'handbuch_lesen', verb: 'ansehen', on: 'handbuch', doc: 'handbuch', effects: [{ set: '~handbuch' }], lines: ['Open at page 4. The page has been open at page 4 for a while.'] },
    { id: 'handbuch_nehmen', verb: 'nehmen', on: 'handbuch', lines: [['edda', 'Read it here. It gets homesick.']] },
    { id: 'tisch_notiz', verb: 'ansehen', on: 'schreibtisch', if: { all: ['S', '!E'] }, panel: 'vermerk' },
    { id: 'tisch_ansehen', verb: 'ansehen', on: 'schreibtisch', lines: ['A Harbour Office desk. It didn’t fit through the door, so the flat was let around it.'] },
    { id: 'tisch_benutzen', verb: 'benutzen', on: 'schreibtisch', if: '!E', panel: 'vermerk' },
    { id: 'stuehle_setzen', verb: 'benutzen', on: 'stuehle', lines: ['If I sit down now, it’ll be Saturday.', ['edda', 'I heard that.']] },
    { id: 'uhr_edda', verb: 'benutzen', on: 'wanduhr', lines: [['edda', 'That one’s right. Leave it alone.']] },

    // ---------------------------------------------------------------- Relay station
    { id: 'codes_lesen', verb: 'ansehen', on: 'codetafel', doc: 'codetafel', effects: [{ set: '~codes' }], lines: ['Source, shift, header. That’s how the sheets in the locker are filed.'] },
    { id: 'wahl_ansehen', verb: 'ansehen', on: 'wahlkasten', effects: [{ set: '~wahl' }], lines: ['Three lamps: LOCAL, SCHEDULE, MANUAL. The third one is lit.', 'It keeps its last setting. Nobody turned it back.'] },
    { id: 'wahl_benutzen', verb: 'benutzen', on: 'wahlkasten', lines: ['Better not. It’s the only thing in here still telling us what happened.'] },
    ...puzzle('schrank_r', 'register', ['The drawer for MANUAL, LATE, FRI is empty now. Bodo left a slip in it, saying who has the sheet.'], ['ansehen', 'benutzen', 'oeffnen']),
    ...puzzle('schreiber', 'folge', ['Signal, ferry, register, override, notice. One line, one evening.']),
    { id: 'mappe_ansehen', verb: 'ansehen', on: 'mappe', if: '!b_fach', lines: ['Empty, apart from one note: “Sheets are in the locker. Set the wheel. Please don’t shake it.”'] },
    { id: 'mappe_voll', verb: 'ansehen', on: 'mappe', lines: ['Empty. It holds the place for sheets that are in the locker, and the locker holds the sheets. It’s a relationship.'] },
    { id: 'protokoll_lesen', verb: 'ansehen', on: 'k6-protokoll', doc: 'protokoll', lines: ['21:10 and 23:45. Both by hand, both with NZ 4 where a name should be.'] },

    // ---------------------------------------------------------------- Town Hall
    { id: 'rota_lesen', verb: 'ansehen', on: 'hausplan', doc: 'rota', effects: [{ set: '~rota' }], lines: ['Thursday, continued. 24:20, 25:10, 26:30, 28:20.'] },
    { id: 'vermerk_rux', verb: 'geben', on: 'rux', item: 'k6-vermerk', effects: [{ set: 'c_zettel' }, { lose: 'k6-vermerk' }], lines: VERMERK },
    { id: 'nachweis_rux', verb: 'geben', on: 'rux', item: 'nachweis', if: only('bodo', 'P', '!c_schein'), effects: [{ set: 'c_schein' }], lines: NACHWEIS },
    { id: 'nachweis_rux_frueh', verb: 'geben', on: 'rux', item: 'nachweis', if: only('bodo', '!P'), lines: [['rux', 'A certificate. Very nice. What would you like to maintain?'], ['bodo', 'That we have yet to find out. We should speak to Edda Böhm first.']] },
    { id: 'nachweis_rux_nochmal', verb: 'geben', on: 'rux', item: 'nachweis', if: 'c_schein', lines: [['rux', 'I’ve seen it. I’d know it anywhere now.']] },
    { id: 'nachweis_rux_andere', verb: 'geben', on: 'rux', item: 'nachweis', lines: [['rux', 'That belongs to Mr Klee. I’d like to see it in Mr Klee’s hand, please.']] },
    { id: 'loge_buch', verb: 'benutzen', on: 'loge', if: '!c_uhr', panel: 'uhren' },
    { id: 'vermerk_lesen', verb: 'ansehen', on: 'k6-vermerk', doc: 'vermerk', lines: ['“Looked at. Hands stay in pockets.” She’s met people before.'] },

    // ---------------------------------------------------------------- Clock Loft
    { id: 'inventar_lesen', verb: 'ansehen', on: 'werktafel', doc: 'inventar', effects: [{ set: '~inventar' }], lines: ['Old wheel, new wheel, Friday removed. The tags that belong to them are in the tin on the bench.'] },
    ...puzzle('schilder', 'schilder', ['One tag left: “Next listed weekday”. That’s for Saturday. Saturday can wait.'], ['ansehen', 'benutzen', 'nehmen', 'oeffnen']),
    { id: 'werk_finger', verb: 'benutzen', on: 'uhrwerk', lines: HANDS },
    { id: 'blaetter_finger', verb: 'benutzen', on: 'blaetter', lines: HANDS },
    { id: 'bank_finger', verb: 'benutzen', on: 'werkbank', lines: HANDS },
    { id: 'bank_nehmen', verb: 'nehmen', on: 'werkbank', lines: ['“Retained”, not “abandoned”. It stays until somebody is allowed to put it back.'] },
    { id: 'glocke_finger', verb: 'benutzen', on: 'glocke_rathaus', lines: ['One pull, and the whole town is awake and asking what day it is. We don’t have an answer they’d accept yet.'] },
    { id: 'inventar_kopie', verb: 'ansehen', on: 'k6-karte', doc: 'karte', lines: ['24 divisions kept, 32 installed, and Friday is at Lost Property, R-11. We’ll need that one day.'] },

    // ---------------------------------------------------------------- Parcel
    { id: 'paket_auf', verb: 'oeffnen', on: 'paket', if: { is: 'mara' }, lines: ['No. It isn’t addressed to me, and I’m not that curious. I’m quite curious.'] },
    { id: 'paket_auf_andere', verb: 'oeffnen', on: 'paket', lines: ['It stays shut until it’s arrived.'] },
  ],

  triggers: [
    {
      id: 'relais', if: { in: 'k6-relay' },
      lines: [['', 'The door sticks, then gives way. The old crane house smells of dust, valves and cold coffee.'], ['', 'Retired in 1986, says a plate by the door. One small lamp on the wall hasn’t been told.']],
    },
    { id: 'loft', if: { in: 'k5-uhrenboden' }, lines: [['', 'Sixty-seven steps, and one left out. Above the council chamber the Town Hall clock works away at Thursday.']] },
    {
      id: 'alles', if: { all: ['A', 'B', 'C'] }, effects: [{ set: 'D' }],
      lines: [['ada', 'Bench, relay, loft. That’s all three.'], ['mara', 'Then let’s take it to Edda. In one delivery.']],
    },
  ],

  goals: [
    { id: 'z_p1', text: 'Find out where Edda Böhm lives', until: 'p_adresse' },
    { id: 'z_p2', text: 'Take the stairs on the left of the workshop and talk to Edda', if: 'p_adresse', until: 'P' },
    { id: 'z_a1', text: 'Ada: compare the tape with the receiver’s own log', if: 'P', until: 'a_zeit' },
    { id: 'z_a2', text: 'Tell Edda what the receiver recorded', if: 'a_zeit', until: 'a_bank' },
    { id: 'z_a3', text: 'Ada: run the test on Edda’s bench', if: 'a_bank', until: 'A' },
    { id: 'z_b1', text: 'Bodo: find the sheet for the 21:10 signal in the old relay station, along the quay behind the workshop', if: 'P', until: 'b_fach' },
    { id: 'z_b2', text: 'Mara: put the evening in order at the shift recorder', if: 'b_fach', until: 'B' },
    { id: 'z_c1', text: 'Ask Edda for a way into the clock loft', if: 'P', until: 'c_vermerk' },
    { id: 'z_c2', text: 'Give Rux the inspection note', if: 'c_vermerk', until: 'c_zettel' },
    { id: 'z_c3', text: 'Bodo: show Rux Maintenance Certificate 23-b', if: 'c_vermerk', until: 'c_schein' },
    { id: 'z_c4', text: 'Ada: put real times in Rux’s key book', if: { all: ['c_zettel', 'c_schein'] }, until: 'c_uhr' },
    { id: 'z_c5', text: 'Mara: match the loose tags in the clock loft', if: 'c_uhr', until: 'C' },
    { id: 'z_d', text: 'Show Edda all three findings', if: 'D', until: 'S' },
    { id: 'z_e', text: 'Bodo: write the note for the file at Edda’s desk', if: 'S', until: 'E' },
  ],

  insights: [
    { id: 'i_adresse', flag: 'p_adresse', text: 'Edda Böhm lives in Harbour Row 3, first floor. That is one floor above the Radio Workshop.' },
    { id: 'i_zeit', flag: 'a_zeit', text: 'Ada’s receiver recorded the signal on Thu 11 Nov, 21:10, on two separate rolls. The Friday is only in the header.' },
    { id: 'i_handbuch', flag: '~handbuch', text: 'Relay manual: LOCAL copies the clock, SCHEDULE copies the rota, MANUAL says whatever somebody has set by hand.' },
    { id: 'i_a', flag: 'A', text: 'Test: the source switch changes the date in the header. The time of receipt stays the same.' },
    { id: 'i_codes', flag: '~codes', text: 'Relay sheets are filed by source, shift and header. LATE is 14:00 to 22:00.' },
    { id: 'i_wahl', flag: '~wahl', text: 'The source selector in the relay station still stands on MANUAL.' },
    { id: 'i_log', flag: 'b_fach', text: 'Override log: 21:10 header set by hand. 23:45 manual display override, Thursday continued. Stamp NZ 4, no name.' },
    { id: 'i_b', flag: 'B', text: 'All on one Thursday: 21:10 signal, 22:35 ferry, 23:20 register, 23:45 gate clock and override, 23:47 notice.' },
    { id: 'i_uhr', flag: 'c_uhr', text: 'Official 24:20 = actual Fri 00:20. Official 25:10 = actual Fri 01:10. Official 28:20 = actual Fri 04:20.' },
    { id: 'i_c', flag: 'C', text: 'The clock runs on a wheel with 32 divisions. The right one, with 24, is on the workbench. The Friday plate is at Lost Property, R-11.' },
    { id: 'i_s', flag: 'S', text: 'Measured: the receipt and the watches. Declared: the header and the rota. Changed on purpose: the display and the wheel.' },
    { id: 'i_e', flag: 'E', text: 'The display must not be put right yet. First the original records of 41/78 are needed.' },
  ],

  hints: [
    { id: 'h_p', question: 'Where is Edda Böhm?', if: '!P', until: 'P', stages: ['She worked in the Radio Workshop. Somebody will have written down where to find her.', 'There is a small old card on the wall, to the left of the wiring plan. Bodo knows former employees.', 'Look at the card on the wall with Bodo. Then take the stairs in the bottom left corner of the workshop and talk to Edda.'] },
    { id: 'h_a1', question: 'What did the receiver really record?', if: 'P', until: 'a_zeit', stages: ['A message carries a date. The machine that receives it has a clock of its own.', 'The receiver in the workshop keeps its own log. Ada can lay the tape next to it.', 'Look at the receiver with Ada. Circle day received, time received and signal strength. Leave out the header and the message.'] },
    { id: 'h_a2', question: 'What does the switch change?', if: 'a_zeit', until: 'A', stages: ['Edda would rather see it tried than explained.', 'Tell Edda what the receiver recorded. Then use the test bench on her desk with Ada: one test per setting.', 'Send a test on LOCAL, switch to MANUAL and send another. The answer is: the date in the header.'] },
    { id: 'h_b1', question: 'How do we find the sheet in the relay station?', if: 'P', until: 'b_fach', stages: ['The station files every message by three rings. A table on the wall explains them.', 'Read the code table and look at the source selector. In which shift is 21:10? And what did the header say?', 'Use the sheet locker with Bodo. Source MANUAL, shift LATE, header FRI.'] },
    { id: 'h_b2', question: 'In what order did it happen?', if: 'b_fach', until: 'B', stages: ['Two of the cards have a time on them. The others are counted from those.', 'Start with the signal at 21:10. The ferry comes 1:25 later, the register 45 minutes after that. The gate clock is two minutes before the notice.', 'Use the shift recorder with Mara: signal, ferry, register, gate clock, notice.'] },
    { id: 'h_c1', question: 'How do we get into the clock loft?', if: 'P', until: 'c_uhr', stages: ['Rux in the Town Hall lobby will let us up as soon as a rule says so.', 'Ask Edda about the clock loft. Give Rux her inspection note, and let Bodo show him the certificate. Then he needs real times. Official minus 24 hours.', 'Talk to Rux with Ada about what’s missing. 24:20 is 00:20, 25:10 is 01:10, 28:20 is 04:20.'] },
    { id: 'h_c2', question: 'Which tag belongs where?', if: 'c_uhr', until: 'C', stages: ['One wheel is running, one is resting, and one plate has gone.', 'The tin with the tags is on the right of the workbench. The wheel in the clock has numbers beyond 24.', 'Use the tin with Mara. Wheel in the clock: 32 divisions. Wheel on the bench: 24 divisions. Empty hooks: Lost Property, R-11.'] },
    { id: 'h_d', question: 'What do we tell Edda?', if: 'D', until: 'S', stages: ['She wants to know how we know each thing.', 'An instrument measures. A header or a rota only declares. A wheel or an override is somebody’s work.', 'Measured: receipt, 04:20. Declared: header, rota. Changed on purpose: display at 23:45, 32 divisions.'] },
    { id: 'h_e', question: 'What should Bodo’s note say?', if: 'S', until: 'E', stages: ['Only one thing in town has really stopped. And nothing should be turned tonight.', 'If the display is put right now, the file stays wrong. So the file comes first.', 'Use the desk with Bodo. “Only the official display”, “the header and the display, by hand”, “touch nothing, find the original records”.'] },
  ],

  reactions: [
    { item: 'paket', on: 'edda', line: '“Not for me,” she calls through the door. “I’d have heard it coming up the stairs.”' },
    { item: 'paket', on: 'rux', line: '“Please don’t put it down,” whispers Rux. “It looks as if it might thump.”' },
    { item: 'paket', on: 'pruefbank', line: 'The bench only takes messages. This would jam it.' },
    { item: 'paket', on: 'schilder', line: 'It has a label. It’s the only thing up here that does.' },
    { item: 'kassette', on: 'edda', line: '“I don’t need to hear it,” she says. “I need to know what your receiver wrote down.”' },
    { item: 'kassette', on: 'pruefbank', line: 'The bench makes its own messages. Mixing in a real one is how rumours start.' },
    { item: 'kassette', on: 'schreiber', line: 'The recorder only knows paper. We’ve got the time from the tape anyway: 21:10.' },
    { item: 'kassette', on: 'rux', line: '“Does it have to be played?” asks Rux. He looks relieved when it doesn’t.' },
    { item: 'nachweis', on: 'edda', line: '“The 23-b,” she says. “I can hear the paper. Good stock.”' },
    { item: 'nachweis', on: 'uhrwerk', line: 'It allows us to look. The wheel hasn’t asked for anything else.' },
    { item: 'nachweis', on: 'schrank_r', line: 'The locker isn’t interested in who we are. It wants source, shift and header.' },
    { item: 'k6-vermerk', on: 'edda', line: '“I wrote it,” she says. “I know how it ends. Take it to Rux.”' },
    { item: 'k6-vermerk', on: 'loge', line: 'Rux would rather be given it than find it.' },
    { item: 'k6-protokoll', on: 'edda', line: '“Bring me the loft and the bench as well,” she says. “Then I’ll put my glasses on.”' },
    { item: 'k6-protokoll', on: 'rux', line: 'He reads “23:45, manual display override” and whispers: “So that was the third step.”' },
    { item: 'k6-karte', on: 'edda', line: '“Thirty-two,” she says, after a while. “They never even asked whether it would fit.”' },
    { item: 'k6-karte', on: 'rux', line: '“R-11,” whispers Rux. “Miss Tidemann will have dusted it.”' },
  ],
};
