import type { Content, Rule, VerbId } from '../../core/types';
import { dialogues } from './dialogues';
import { combine, fallbacks, handover } from './lines';
import { panels } from './panels';
import { rooms } from './rooms';

// Flags: a_ Matthes · b_ Nissen · c_ Tidemann and Boysen (capital letter = chain finished) ·
// S everything found · s_da all three at the counter · d_finding written · E end. '~' is cosmetic.

/** The same panel by looking at, using or opening the object. */
const opens = (on: string, panel: string, extra: Partial<Rule> = {}, verbs: VerbId[] = ['ansehen', 'benutzen', 'oeffnen']): Rule[] =>
  verbs.map((verb) => ({ id: `${on}_${panel}_${verb}`, verb, on, panel, ...extra }));

export const content: Content = {
  id: 'nebelhafen-k7',
  end: 'E',
  start: {
    room: 'k4-fischhalle',
    active: 'mara',
    unlocked: ['mara', 'bodo', 'ada'],
    // The Dispatch Office opens only to someone who knocks with the case number.
    discovered: ['k4-fischhalle', 'k5-fundbuero', 'k3-anleger'],
    inventory: { mara: ['paket'], bodo: ['nachweis'], ada: ['kassette'] },
    rooms: { mara: 'k4-fischhalle', bodo: 'k4-fischhalle', ada: 'k4-fischhalle' },
  },
  intro: [
    ['', 'Officially it is Thursday, 11 November 1993, 29:05. By any ordinary watch it is five past five on Friday morning.'],
    ['mara', 'Forty-one crates, no lamps, and a file that says everything is on its way.'],
    ['ada', 'We know what’s in the crates tonight. We don’t know what was in them the first time.'],
    ['bodo', 'Case 41/78. Somebody received that delivery in 1978. Somebody must have written it down.'],
    ['mara', 'And somebody must have read it.'],
    ['bodo', 'I would not go that far.'],
    ['matthes', 'If you’re staying, don’t lean on the haddock.'],
    ['bodo', 'The storage bills, an eyewitness, and the copies. Three places to ask. The Gazette goes to press at six.'],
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
    { id: 'matthes', name: 'Matthes' },
    { id: 'nissen', name: 'Nissen' },
    { id: 'tidemann', name: 'Miss Tidemann' },
    { id: 'boysen', name: 'Captain Boysen' },
  ],

  items: [
    { id: 'paket', name: 'Sealed parcel', look: { mara: ['String, wax, brown paper. For the custodian of Department IV, Old Pier 4. It stays shut until he has signed.', 'Twenty-nine hours of Thursday, and the seal is still whole.'], bodo: 'Addressed to the custodian. Until the file agrees that I am he, I shall admire the string.', ada: 'Sealed. I could make a guess. A guess isn’t a delivery.' } },
    { id: 'nachweis', name: 'Maintenance Certificate 23-b', look: 'Department IV, issued 11 November 1993. Approved: Klee.' },
    { id: 'kassette', name: 'Recorded signal', look: { ada: 'Harbour Office, Thursday, 21:10: “Friday, takeover.” After that, washing-up music.', alle: 'Ada’s recording. Somebody at the Harbour Office was talking about Friday at ten past nine on Thursday evening.' } },
    { id: 'k7-yellow', name: 'Yellow store copy 1993', look: { mara: 'Consignment 41/78, 41 crates, “Delivery: pending”. I signed for it. Properly.', bodo: 'The store’s copy. A third of a ring is printed in the corner.', ada: 'Dashed border, one third of a ring in the corner. It’s meant to line up with something.' } },
  ],

  rules: [
    // ---------------------------------------------------------------- Fish Hall
    ...opens('dockets', 'crates', { if: '!a_crate' }, ['ansehen', 'benutzen']),
    { id: 'dockets_asked', verb: 'oeffnen', on: 'dockets', if: '!a_dockets', lines: ['Those are Ms Matthes’ books. I’ll ask her before I read them.'] },
    ...opens('dockets', 'invoice', { if: { all: ['a_invoice', '!A'] } }, ['ansehen', 'benutzen']),
    { id: 'dockets_ice', verb: 'ansehen', on: 'dockets', if: '!a_invoice', doc: 'dockets', lines: ['Same reference, same number, same “pending”. What else did the Harbour Office buy here? Ms Matthes would know.'] },
    { id: 'dockets_ice_use', verb: 'benutzen', on: 'dockets', if: '!a_invoice', lines: ['The crates are sorted out. Now I’d like to know who paid for the ice. That’s a question for Ms Matthes.'] },
    { id: 'dockets_done', verb: 'ansehen', on: 'dockets', doc: 'dockets', lines: ['1979, 1987, 1993. Three dockets and one delivery that never ended.'] },
    { id: 'dockets_done_use', verb: 'benutzen', on: 'dockets', lines: ['Everything on this desk has been stamped. Ms Matthes would like it back.'] },
    { id: 'dockets_open', verb: 'oeffnen', on: 'dockets', doc: 'dockets', lines: ['Three storage dockets, fourteen years apart.'] },
    {
      id: 'tub_ada', verb: 'ansehen', on: 'tub', if: { all: [{ is: 'ada' }, '!a_ice'] }, effects: [{ set: 'a_ice' }],
      lines: ['Block ice, clear, cut square. Thirty-three kilos when it was whole, like every other one.', 'Tap water. No salt, no fish, no glass.', 'That tells me what it is. It doesn’t tell me who knew.'],
    },
    { id: 'tub_ada_use', verb: 'benutzen', on: 'tub', if: { all: [{ is: 'ada' }, '!a_ice'] }, effects: [{ set: 'a_ice' }], lines: ['Clear block ice, tap water, no salt. The piece it was cut from weighed thirty-three kilos.', 'Written down, with the time. The actual time.'] },
    { id: 'tub_again', verb: 'ansehen', on: 'tub', if: 'a_ice', lines: ['Tap water, frozen in a block. A little less of it than before.'] },
    { id: 'tub_mara', verb: 'ansehen', on: 'tub', if: { is: 'mara' }, lines: ['A lump of ice from crate 17. Looks like ice to me. Ada should look at it, she sees more in cold things.'] },
    { id: 'tub_bodo', verb: 'ansehen', on: 'tub', lines: ['Exhibit A, melting. Ada should examine it while there is still something to examine.'] },
    { id: 'tub_use_again', verb: 'benutzen', on: 'tub', if: 'a_ice', lines: ['It has been measured. The rest of its evening is private.'] },
    { id: 'tub_use', verb: 'benutzen', on: 'tub', lines: ['I’d only warm it up. Ada knows what to look for.'] },
    { id: 'tub_take', verb: 'nehmen', on: 'tub', lines: ['Evidence that melts belongs in a tub. It stays here.'] },
    { id: 'scale_invoice', verb: 'ansehen', on: 'fh_scale', if: 'a_invoice', doc: 'invoice', lines: ['The carbon of this year’s ice invoice is on the spike. The line for the purpose is blank.'] },
    { id: 'scale_look', verb: 'ansehen', on: 'fh_scale', lines: ['An honest scale. Beside it a spike for invoices, all of them for fish at first sight.'] },
    { id: 'scale_use', verb: 'benutzen', on: 'fh_scale', lines: [['matthes', 'It’s set for cod. Anything else I weigh by hand.']] },
    { id: 'fish_take', verb: 'nehmen', on: 'fh_counter', lines: [['matthes', 'Pay first, then smell.']] },
    { id: 'cold_open', verb: 'oeffnen', on: 'fh_cold', lines: ['Crate 17 stays as it was found, and the ice in it stays frozen. We have a sample in the tub.'] },

    // ---------------------------------------------------------------- Bodo's letterhead and the bolted door
    { id: 'letter_bodo', verb: 'ansehen', on: 'nachweis', if: { is: 'bodo' }, doc: 'letterhead', effects: [{ set: 'b_letter' }], lines: ['Our letterhead. I used to know it by heart. Nobody reads the last line.', '“Records before 1980: Dispatch Office, Pier 2. Harbour Inspector W. Nissen.”'] },
    { id: 'letter_other', verb: 'ansehen', on: 'nachweis', doc: 'letterhead', effects: [{ set: 'b_letter' }], lines: ['The small print at the bottom names a Dispatch Office on Pier 2 and an Inspector Nissen. Bodo should knock there. It’s his department.'] },
    { id: 'letter_open', verb: 'oeffnen', on: 'nachweis', doc: 'letterhead', effects: [{ set: 'b_letter' }], lines: ['One sheet. The interesting part is the small print.'] },
    ...(['benutzen', 'oeffnen'] as const).map((verb): Rule => ({
      id: `knock_${verb}`, verb, on: 'p_office', if: { all: ['!b_open', 'b_letter', { is: 'bodo' }] }, effects: [{ set: 'b_open' }, { discover: 'k7-dispatch' }],
      lines: [
        ['', 'Bodo knocks twice. Inside, a chair moves.'],
        ['nissen', 'Dispatch closed in 1980.'],
        ['bodo', 'Mr Nissen? Klee, Department IV. It concerns case 41/78.'],
        ['nissen', 'Say the number again.'],
        ['bodo', 'Forty-one, seventy-eight.'],
        ['', 'A bolt slides back. It takes its time.'],
        ['nissen', 'The door sticks. Lift it a little.'],
      ],
    })),
    ...(['benutzen', 'oeffnen'] as const).map((verb): Rule => ({
      id: `knock_early_${verb}`, verb, on: 'p_office', if: { all: ['!b_open', { is: 'bodo' }] },
      lines: ['Somebody is in there. I would like to know whom to ask for before I knock. Our old letterhead listed everybody, and I have Certificate 23-b with me.'],
    })),

    // ---------------------------------------------------------------- Dispatch Office
    { id: 'log_early', verb: 'ansehen', on: 'log78', if: '!b_told', lines: ['1978, in blue. He is watching my hand. I should ask Mr Nissen first.'] },
    { id: 'log_open_early', verb: 'oeffnen', on: 'log78', if: '!b_told', lines: [['nissen', 'Ask first. Then read.']] },
    ...(['ansehen', 'oeffnen', 'benutzen'] as const).map((verb): Rule => ({ id: `log_${verb}`, verb, on: 'log78', if: 'b_told', doc: 'log78', effects: [{ set: 'b_log' }], lines: ['Three entries for one day. The first two he only read. The third one he signed.'] })),
    { id: 'memos_early', verb: 'ansehen', on: 'memos', if: '!b_told', lines: ['Office post, in brown. It’s his desk. I should ask Mr Nissen first.'] },
    { id: 'memos_open_early', verb: 'oeffnen', on: 'memos', if: '!b_told', lines: [['nissen', 'Ask first. Then read.']] },
    ...(['ansehen', 'oeffnen', 'benutzen'] as const).map((verb): Rule => ({ id: `memos_${verb}`, verb, on: 'memos', if: 'b_told', doc: 'memos', effects: [{ set: 'b_memos' }], lines: ['A memorandum that cancels an afternoon, and the first copy of a delivery that went on without it.'] })),
    ...opens('do_desk', 'archive', { if: '!b_board' }),
    { id: 'desk_done', verb: 'ansehen', on: 'do_desk', lines: ['Five records in a row, and one question left open on purpose.'] },
    ...opens('do_wheel', 'years', { if: '!B' }),
    { id: 'wheel_done', verb: 'ansehen', on: 'do_wheel', lines: ['1978, 1979, fifteen. The wheel has a pin in it now.'] },
    { id: 'board_look', verb: 'ansehen', on: 'do_board', doc: 'weather', lines: ['Tide tables with corrections in pencil. And the weather sheet for one particular day, still pinned up.'] },
    { id: 'shutter_open', verb: 'oeffnen', on: 'do_shutter', lines: [['nissen', 'It goes neither up nor down. I’ve grown fond of that.']] },
    { id: 'drawers_open', verb: 'oeffnen', on: 'do_drawers', lines: ['Buoys from 1979 onwards. What we need is already on the desk.'] },
    { id: 'coats_take', verb: 'nehmen', on: 'do_coats', lines: [['nissen', 'The blue one stays. I’m still in it, on paper.']] },

    // ---------------------------------------------------------------- Lost Property Office
    ...opens('forms', 'copies', { if: '!c_match' }),
    { id: 'yellow_on_white', verb: 'benutzen', on: 'forms', item: 'k7-yellow', panel: 'mark' },
    { id: 'yellow_to_tidemann', verb: 'geben', on: 'tidemann', item: 'k7-yellow', panel: 'mark' },
    ...opens('forms', 'mark', { if: '!c_mark' }),
    ...opens('forms', 'finding', { if: { all: ['s_da', '!d_finding'] } }),
    { id: 'forms_done', verb: 'ansehen', on: 'forms', if: 'd_finding', lines: ['The finding is on top. Five lines, and a margin.'] },
    { id: 'forms_look', verb: 'ansehen', on: 'forms', lines: ['White and yellow, side by side, and a ring with a gap in it. The missing third belongs to a ship. Captain Boysen is on Pier 2.'] },
    { id: 'rulebook_look', verb: 'ansehen', on: 'rulebook', if: 'c_rule', doc: 'rulebook', lines: ['Dispatch rules, section 3. The last sentence has been underlined, very neatly.'] },
    { id: 'rulebook_open', verb: 'oeffnen', on: 'rulebook', if: 'c_rule', doc: 'rulebook', lines: ['Section 3. It falls open there by itself.'] },
    { id: 'rulebook_early', verb: 'ansehen', on: 'rulebook', lines: ['Forty volumes of rules. Miss Tidemann will know which one is about deliveries.'] },
    { id: 'bell_use', verb: 'benutzen', on: 'lp_bell', lines: [['tidemann', 'I am here. The bell is for when I am not here, and then it is no use either.']] },
    { id: 'cat_take', verb: 'nehmen', on: 'cat', lines: ['He makes himself heavier. It’s a gift.'] },
    { id: 'archive_use', verb: 'oeffnen', on: 'lp_archive', lines: [['tidemann', 'Files only. If you become one, I shall let you know.']] },

    // ---------------------------------------------------------------- Pier 2
    { id: 'timetable_look', verb: 'ansehen', on: 'p_timetable', doc: 'timetable', lines: ['Friday is crossed out. Underneath, somebody has written in pencil and pressed hard.'] },
    { id: 'gangway_use', verb: 'benutzen', on: 'p_gangway', lines: [['boysen', 'Not at five in the morning, and not without a reason in writing.']] },

    // ---------------------------------------------------------------- the parcel stays shut
    { id: 'parcel_mara', verb: 'oeffnen', on: 'paket', if: { is: 'mara' }, lines: ['No. It has a recipient, and he hasn’t signed. That’s the whole job.'] },
    { id: 'parcel_bodo', verb: 'oeffnen', on: 'paket', if: { is: 'bodo' }, lines: ['Not before the file says who I am. After fifteen years one more signature is not too much to ask.'] },
    { id: 'parcel_ada', verb: 'oeffnen', on: 'paket', lines: ['Sealed is a state. I’m not changing it.'] },
    { id: 'parcel_to_bodo', verb: 'geben', on: 'bodo', item: 'paket', lines: [['bodo', 'I may not accept it. Not while the file says I resigned from the case.'], ['mara', 'I know. I was only checking whether you’d weaken.']] },
    { id: 'parcel_to_ada', verb: 'geben', on: 'ada', item: 'paket', lines: [['ada', 'Not my name on it.'], ['mara', 'No. Still mine to carry.']] },
  ],

  triggers: [
    {
      id: 'ready', if: { all: ['A', 'B', 'C'] }, effects: [{ set: 'S' }],
      lines: [['', 'The dockets, the quay log, the three copies. Three sets of notes, three pairs of wet shoes.'], ['bodo', 'I should like to put this in order. At Miss Tidemann’s counter, if nobody objects.']],
    },
    {
      id: 'meeting', if: { all: ['S', { in: 'k5-fundbuero' }] }, effects: [{ set: 's_da' }, { goto: 'k5-fundbuero', who: 'all' }],
      lines: [
        ['', 'Miss Tidemann has cleared the counter of everything except the counter.'],
        ['mara', 'They were meant to be transferred, but they never were.'],
        ['bodo', 'The office never closed the delivery. Look: “pending”, 1979, 1987, 1993. Fifteen years. An entire consignment sitting on paper.'],
        ['ada', 'White and yellow agree with each other. The crates don’t agree with either.'],
        ['mara', 'I’m still not opening the parcel.'],
        ['bodo', 'Nobody’s asking you to.'],
        ['tidemann', 'Then write down what you know, Mr Klee. And leave a margin for the rest. The form is in the tray.'],
      ],
    },
  ],

  goals: [
    { id: 'g_a1', text: 'Fish Hall: ask Hilke Matthes about earlier deliveries of 41/78', until: 'a_dockets' },
    { id: 'g_a2', text: 'Fish Hall: find the crate that is on every list', if: 'a_dockets', until: 'a_crate' },
    { id: 'g_a3', text: 'Fish Hall: ask Matthes who bought the ice', if: 'a_crate', until: 'a_invoice' },
    { id: 'g_a4', text: 'Ada: examine the ice sample in the tub', until: 'a_ice' },
    { id: 'g_a5', text: 'Fish Hall: check what the ice invoice proves', if: { all: ['a_invoice', 'a_ice'] }, until: 'A' },
    { id: 'g_b1', text: 'Bodo: find out who kept the harbour records in 1978', until: 'b_open' },
    { id: 'g_b2', text: 'Dispatch Office: hear Walter Nissen and read both folders', if: 'b_open', until: 'b_memory' },
    { id: 'g_b3', text: 'Dispatch Office: put the records of 29 December 1978 in order', if: 'b_memory', until: 'b_board' },
    { id: 'g_b4', text: 'Dispatch Office: set the index wheel for case 41/78', if: 'b_board', until: 'B' },
    { id: 'g_c1', text: 'Lost Property Office: learn how many copies a delivery has', until: 'c_match' },
    { id: 'g_c2', text: 'Mara: fetch the yellow copy from Ms Matthes', if: 'c_match', until: 'c_yellow' },
    { id: 'g_c3', text: 'Lost Property Office: lay the yellow copy over the white one', if: 'c_yellow', until: 'c_mark' },
    { id: 'g_c4', text: 'Bodo: ask Captain Boysen on Pier 2 about the ship’s copies', if: 'c_mark', until: 'C' },
    { id: 'g_s', text: 'Bring everything to Miss Tidemann’s counter', if: 'S', until: 's_da' },
    { id: 'g_d', text: 'Bodo: word the finding on case 41/78', if: 's_da', until: 'd_finding' },
    { id: 'g_e', text: 'Ask Miss Tidemann about the Gazette', if: 'd_finding', until: 'E' },
  ],

  insights: [
    { id: 'i_dockets', flag: 'a_dockets', text: 'Matthes has stored consignment 41/78 every November. Her bills prove the shelf was paid for, nothing more.' },
    { id: 'i_crate', flag: 'a_crate', text: 'Crate 17, made in 1978, is on every list. All the others were replaced. It is always 41 crates, always “pending”.' },
    { id: 'i_ice', flag: 'a_ice', text: 'Ada’s sample from crate 17: clear block ice, tap water, 33 kg.' },
    { id: 'i_a', flag: 'A', text: 'Proved: Matthes sold the Harbour Office the ice. Not proved: that she knew what it was for.' },
    { id: 'i_letter', flag: 'b_letter', text: 'Records before 1980: Dispatch Office on Pier 2, Inspector W. Nissen. Knock and state the case number.' },
    { id: 'i_told', flag: 'b_told', text: 'Nissen was sent home at noon on 29 December 1978 and fetched back to look at crate 17. It was empty.' },
    { id: 'i_log', flag: 'b_log', text: 'Quay log: 41 crates received in the morning, transfer failed in the afternoon, one crate recovered.' },
    { id: 'i_memos', flag: 'b_memos', text: 'The memorandum cancelling the afternoon refers to the incident, so it was issued afterwards. It has no time on it.' },
    { id: 'i_memory', flag: 'b_memory', text: 'Nissen saw the ice and crate 17. He only read about the 41 crates. Nobody knows what became of the other forty.' },
    { id: 'i_board', flag: 'b_board', text: 'Receipt, incident, then recovery and notice in unknown order, then the first copy in 1979.' },
    { id: 'i_b', flag: 'B', text: 'Failed in 1978, carried forward since 1979, open for fifteen years.' },
    { id: 'i_match', flag: 'c_match', text: 'Three copies: white for the authority, yellow for the store, pink for the ship.' },
    { id: 'i_mark', flag: 'c_mark', text: 'White and yellow carry two thirds of a printed ring. The last third is on the ship’s copy, which is not in the archive.' },
    { id: 'i_c', flag: 'C', text: 'Captain Boysen has the ship’s receipts. She will show them only to an authorised recipient. The file says Bodo is not one.' },
    { id: 'i_d', flag: 'd_finding', text: '41/78 began as a lost delivery in 1978. The yearly forms never prove that the lamps arrived.' },
  ],

  hints: [
    { id: 'h_a1', question: 'What do the old dockets show?', if: '!a_crate', until: 'a_crate', stages: ['Hilke Matthes keeps her storage bills. She likes to be asked.', 'A crate is the same only if its number and its year of make are the same. The years are burnt into the corners.', 'Ask Matthes about earlier years, then look at the desk with the dockets. Pull all three strips to 17 · 1978.'] },
    { id: 'h_a2', question: 'What does the ice prove?', if: 'a_crate', until: 'A', stages: ['Somebody sold it, and somebody should measure it.', 'Matthes has an invoice. Ada can examine the sample in the tub under the scale. After that, compare the two at the desk.', 'Ask Matthes about the block ice, look at the tub with Ada, then open the desk. Proved: she supplied it, the Harbour Office was the customer, the ice matches. Not proved: that she knew, and that there were lamps.'] },
    { id: 'h_b1', question: 'Who remembers 1978?', if: '!b_open', until: 'b_open', stages: ['Department IV never took a name off its letterhead.', 'Bodo carries a sheet with that letterhead: Certificate 23-b. Read the small print, then go where it says.', 'Look at Maintenance Certificate 23-b. Then use the door of the Old Dispatch Office on Pier 2 with Bodo.'] },
    { id: 'h_b2', question: 'What did Nissen really see?', if: 'b_open', until: 'b_memory', stages: ['He keeps what he saw apart from what he read. So does the blue log.', 'Look at who signed each entry. “Read” is a stamp of its own, and nobody signed for the other forty crates.', 'Ask Nissen about the winter, read the blue folder, then ask which part he saw. Saw it: the ice, crate 17. Read it later: the 41 crates. Does not know: the other forty, whether the lamps turned up.'] },
    { id: 'h_b3', question: 'In which order did it happen?', if: 'b_memory', until: 'b_board', stages: ['One of the six cards is only something a man said on the quay.', 'The memorandum refers to the incident, so it came later. The crate and the memorandum both have no time on them.', 'Read the blue and the brown folder, then use the archive desk: morning receipt, afternoon incident, recovery note, cancellation notice, first carry-forward. Which came first, recovery or notice: “Not established”.'] },
    { id: 'h_b4', question: 'How do I set the index wheel?', if: 'b_board', until: 'B', stages: ['The three rings ask for a beginning, a first repeat and a number of years.', 'The quay log has the first year, the copy in the brown folder the second. Then count from the failed delivery to 1993.', 'Set the index wheel to 1978, 1979 and 15.'] },
    { id: 'h_c1', question: 'How do the copies work?', if: '!c_match', until: 'c_match', stages: ['Miss Tidemann knows the rule and prefers it to be asked for.', 'Look past the colours and read the printed line on each form. The umbrella and the carbon don’t belong to a delivery.', 'Ask Miss Tidemann what happens to a delivery on paper, then use the form trays: white to the authority, yellow to the store, pink to the ship.'] },
    { id: 'h_c2', question: 'Which copy is missing?', if: 'c_match', until: 'c_mark', stages: ['One white copy is in the Lost Property Office. Its yellow twin is kept beside the goods.', 'Matthes hands the yellow copy only to the courier. It belongs on top of the white one, frame on frame.', 'Ask Matthes for the yellow copy with Mara, use it on the form trays, push it until the frames meet, and choose “The ship’s”.'] },
    { id: 'h_c3', question: 'Who has the third copy?', if: 'c_mark', until: 'C', stages: ['Captains keep theirs.', 'Captain Boysen is on Pier 2. She will talk about custody only with the person it concerns.', 'Go to Pier 2 with Bodo and ask Captain Boysen whether the ship keeps its own copies.'] },
    { id: 'h_d', question: 'What can Bodo write down?', if: 'S', until: 'd_finding', stages: ['The form claims more than anyone has shown. Every line has to come down to what is on paper.', 'Ask of each line: which record says so? Where there is no name and no time, there is none in the finding either.', 'Use the form trays with Bodo. Received and not delivered onward; recovered empty; issued after the incident; repeat one unfinished delivery; still open: where the lamps went, and who kept the paper going.'] },
    { id: 'h_e', question: 'Who should hear about it?', if: 'd_finding', until: 'E', stages: ['Somebody outside the Harbour Office.', 'Miss Tidemann mentioned a newspaper.', 'Ask Miss Tidemann whom she knows at the Gazette.'] },
  ],

  reactions: [
    { item: 'paket', on: 'matthes', line: '“It isn’t fish,” she says. “I’d know by now.”' },
    { item: 'paket', on: 'nissen', line: '“A parcel for the custodian,” says the voice behind the shutter. “Then keep it shut till he’s allowed to be one.”' },
    { item: 'paket', on: 'tidemann', line: '“It is not addressed to me,” she says. “I have checked that twice, without touching it.”' },
    { item: 'paket', on: 'boysen', line: '“Don’t give it to me,” she says. “I’ve only just got rid of it.”' },
    { item: 'paket', on: 'forms', line: 'It doesn’t need another form. It needs a signature.' },
    { item: 'paket', on: 'fh_scale', line: 'Weighing it would be the first step towards guessing. No.' },
    { item: 'paket', on: 'cat', line: 'He sniffs at it, considers sitting on it, and goes back to sleep.' },
    { item: 'paket', on: 'do_roll', line: 'The roll only knows how to count to forty-one.' },
    { item: 'nachweis', on: 'nissen', line: '“Navigation Aids,” he says. “Same letterhead. They even kept the spelling mistake.”' },
    { item: 'nachweis', on: 'p_office', line: 'Holding it up to the door won’t help. Knocking might.' },
    { item: 'nachweis', on: 'tidemann', line: '“Issued by me, approved by you, understood by neither of us,” says Miss Tidemann.' },
    { item: 'nachweis', on: 'matthes', line: '“Can I wrap fish in it?” she asks. “No? Then I don’t need it.”' },
    { item: 'nachweis', on: 'boysen', line: '“That’s for the lighthouse,” she says. “I’m the one that moves.”' },
    { item: 'kassette', on: 'nissen', line: '“I had one of those machines,” he says. “It ate the 1981 ice reports.”' },
    { item: 'kassette', on: 'boysen', line: '“Is that the washing-up song?” she asks. “I’ve had it in my head since Thursday. The short one.”' },
    { item: 'kassette', on: 'tidemann', line: 'Miss Tidemann accepts spoken evidence only once somebody has typed it.' },
    { item: 'kassette', on: 'p_sign', line: 'The display says 29:05. The tape says it was planned at 21:10. They ought to meet.' },
    { item: 'kassette', on: 'cat', line: 'He listens. He won’t testify.' },
    { item: 'k7-yellow', on: 'boysen', line: '“That’s the store’s,” she says. “Mine don’t leave the ship because somebody shows me a yellow one.”' },
    { item: 'k7-yellow', on: 'matthes', line: '“Already?” she says. “You haven’t even lost it yet.”' },
    { item: 'k7-yellow', on: 'nissen', line: '“The store’s copy,” he says. “Lay it on the office’s. The corners used to match.”' },
    { item: 'k7-yellow', on: 'dockets', line: 'It says the same as the dockets. It wants to be compared with the office’s copy, at Miss Tidemann’s.' },
  ],
};
