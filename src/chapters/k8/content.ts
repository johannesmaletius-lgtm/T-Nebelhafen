import type { Content } from '../../core/types';
import { TAPE, dialogues } from './dialogues';
import { combine, fallbacks, handover } from './lines';
import { panels } from './panels';
import { rooms } from './rooms';

// Flags: a_ what can be printed (Ada) · b_ witnesses (Bodo) · c_ closure notice (Mara) · A B C chain done ·
// P press schedule · D proof corrected · s_read inspector has read it · E hearing accepted.

export const content: Content = {
  id: 'nebelhafen-k8',
  end: 'E',
  start: {
    room: 'k8-gazette',
    active: 'mara',
    unlocked: ['mara', 'bodo', 'ada'],
    // They know the town by now, and Ruth has given them the café.
    discovered: rooms.map((r) => r.id),
    inventory: { mara: ['paket'], bodo: ['nachweis'], ada: ['kassette'] },
    rooms: { mara: 'k8-gazette', bodo: 'k8-gazette', ada: 'k8-gazette' },
  },
  intro: [
    ['', 'Officially it is Thursday, 11 November 1993, 29:35. By every wristwatch in the building it is Friday, 5:35.'],
    ['', 'The night desk of the Nebelhafen Gazette. Behind the teleprinter somebody is lying on the floor with a ribbon.'],
    ['ruth', "Ruth Seidel. I'd get up, but then I'd have to start again. Talk to the machine, I can hear you."],
    ['ruth', "I've got a space on the front page. That doesn't mean I have a story. What can you prove?"],
    ['mara', 'Forty-one people were supposed to have got off the ferry.'],
    ['ruth', 'Supposed to. Were they people?'],
    ['bodo', 'No. The names match the cargo tags.'],
    ['ruth', "Now that's a story. Show me both lists."],
    ['', "Bodo puts the night's copies in the tray on her desk. He squares the edges."],
    ['ruth', "And here's what the Harbour Office sent me: Friday is cancelled, all deliveries completed. For page one. I print that too, unless somebody gives me a reason."],
    ['ada', 'We might have one.'],
    ['ruth', 'Then bring me three things. What is true, who saw it, and why that notice should wait.'],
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
    { id: 'ruth', name: 'Ruth Seidel' },
    { id: 'tidemann', name: 'Miss Tidemann' },
    { id: 'schenk', name: 'Schenk' },
    { id: 'boysen', name: 'Boysen' },
    { id: 'matthes', name: 'Matthes' },
    { id: 'quast', name: 'Quast, by telephone' },
    { id: 'sommer', name: 'Ms Sommer' },
  ],

  items: [
    { id: 'paket', name: 'Parcel', look: { mara: "Tied, sealed, unopened. The label says \"Tomorrow\". It's the most reliable thing I've seen all night.", bodo: 'Addressed to the custodian of Department IV. That would be me, as soon as somebody believes it.', ada: 'Paper, tightly packed. No radio, unfortunately.' } },
    { id: 'nachweis', name: 'Certificate 23-b', look: { bodo: 'Lighthouse maintenance, Department IV. In order in every respect, and no use whatever to a newspaper.', alle: "Certificate 23-b. It got us through the harbour gate. It won't get us on to page one." } },
    { id: 'kassette', name: 'Time record on tape', look: 'The receiving slip is folded into the case.' },
    { id: 'k8-notes', name: "Ruth's notebook", look: 'One page each for Schenk, Boysen and Matthes.' },
    { id: 'k8-extract', name: 'Certified extract', look: '"Delivered, Fri 12 Nov, 00:15." Certified as written.' },
    { id: 'k8-proof', name: 'Corrected proof', look: 'Still damp. Nothing in it that nobody saw.' },
  ],

  rules: [
    // ---------------------------------------------------------------- Gazette Office
    { id: 'board_first', verb: 'ansehen', on: 'board', if: '!a_board', doc: 'board', effects: [{ set: 'a_board' }],
      lines: ['Six claims, phoned in overnight. Next to each one Ruth has noted where it came from.'] },
    { id: 'board_stamp', verb: 'ansehen', on: 'board', if: '!A1', panel: 'claims' },
    { id: 'board_done', verb: 'ansehen', on: 'board', doc: 'board', lines: ['Two verified, two assumptions, two rumours. The Danish one has been underlined for its own sake.'] },
    { id: 'board_use', verb: 'benutzen', on: 'board', panel: 'claims' },
    { id: 'tray_read', verb: 'ansehen', on: 'tray', doc: 'tray', lines: ["Our copies from tonight. The bridge log, the list, and the page about Bodo's signature."] },
    { id: 'tray_take', verb: 'nehmen', on: 'tray', lines: ["They stay in the tray. She can't print what we walk off with."] },
    { id: 'space_read', verb: 'ansehen', on: 'space', doc: 'layout', lines: ["The dummy for page one. There's a hole at the top right, about our size."] },
    { id: 'press_go', verb: 'ansehen', on: 'press', if: { all: ['A', 'B', 'C', '!P'] }, panel: 'schedule' },
    { id: 'press_use', verb: 'benutzen', on: 'press', if: '!P', panel: 'schedule' },
    { id: 'press_open', verb: 'oeffnen', on: 'press', if: '!P', panel: 'schedule' },
    { id: 'press_early', verb: 'ansehen', on: 'press', if: '!P', lines: ['The press room. On the door hangs a board with two presses and four slots each. Nothing is scheduled yet.'] },
    { id: 'press_done', verb: 'ansehen', on: 'press', lines: ['You can hear both presses through the wood. On the HOLD tray lies one single notice.'] },
    { id: 'press_done_use', verb: 'benutzen', on: 'press', lines: [['ruth', "Not in those shoes. It's ink all the way to the wall."]] },
    { id: 'lift_proof', verb: 'ansehen', on: 'lift', if: { all: ['P', '!D'] }, panel: 'proof', lines: ['A single sheet lies in the goods lift, still damp.'] },
    { id: 'lift_take', verb: 'nehmen', on: 'lift', if: { all: ['P', '!D'] }, panel: 'proof' },
    { id: 'lift_use', verb: 'benutzen', on: 'lift', if: { all: ['P', '!D'] }, panel: 'proof' },
    { id: 'lift_early', verb: 'ansehen', on: 'lift', if: '!P', lines: ['A goods lift. Paper goes down, proofs come up. At the moment it is thinking.'] },
    { id: 'lift_done', verb: 'ansehen', on: 'lift', lines: ['Empty again. The next one up will be the whole paper.'] },
    { id: 'lift_ride', verb: 'benutzen', on: 'lift', lines: [['ruth', "Paper only. We had a trainee in it once. He's in advertising now."]] },
    { id: 'tape_ada', verb: 'geben', on: 'ruth', item: 'kassette', if: { all: [{ is: 'ada' }, 'A1', '!a_tape'] }, panel: 'message', effects: [{ set: 'a_tape' }], lines: TAPE },
    { id: 'tape_ada_use', verb: 'benutzen', on: 'ruth', item: 'kassette', if: { all: [{ is: 'ada' }, 'A1', '!a_tape'] }, panel: 'message', effects: [{ set: 'a_tape' }], lines: TAPE },
    { id: 'tape_again', verb: 'geben', on: 'ruth', item: 'kassette', if: { all: [{ is: 'ada' }, 'a_tape', '!A'] }, panel: 'message' },
    { id: 'tape_soon', verb: 'geben', on: 'ruth', item: 'kassette', if: '!A1', lines: [['ruth', "In a minute. First the board. I've got six claims up there and I don't know which ones I believe."]] },
    { id: 'tape_done', verb: 'geben', on: 'ruth', item: 'kassette', if: 'A', lines: [['ruth', "Got it, thank you. The song has been in my head ever since."]] },
    { id: 'tape_other', verb: 'geben', on: 'ruth', item: 'kassette', lines: [['ruth', "From whoever recorded it, please. Miss Voss knows what the machine did."]] },
    { id: 'notes_ruth', verb: 'geben', on: 'ruth', item: 'k8-notes', panel: 'quotes' },
    { id: 'notes_desk', verb: 'benutzen', on: 'desk', item: 'k8-notes', panel: 'quotes' },
    { id: 'extract_ruth', verb: 'geben', on: 'ruth', item: 'k8-extract', if: { is: 'mara' }, panel: 'evidence' },
    { id: 'extract_other', verb: 'geben', on: 'ruth', item: 'k8-extract', lines: [['ruth', 'And where is the parcel it talks about? With Miss Fink. Then I need Miss Fink.']] },
    { id: 'parcel_ruth_c1', verb: 'geben', on: 'ruth', item: 'paket', if: { all: ['C1', '!C'] }, panel: 'evidence' },
    { id: 'parcel_ruth_c', verb: 'geben', on: 'ruth', item: 'paket', if: 'C', lines: [['ruth', "I've had it on my lap once. That's as far as my professional ethics go."]] },
    { id: 'parcel_ruth', verb: 'geben', on: 'ruth', item: 'paket', lines: [['ruth', "A parcel that says it isn't here? Show me who says so. In writing, from the register."]] },
    { id: 'cert_ruth', verb: 'geben', on: 'ruth', item: 'nachweis', lines: [['ruth', 'Lighthouse maintenance, approved. Lovely. Page six, if anything falls out.']] },
    { id: 'proof_ruth', verb: 'geben', on: 'ruth', item: 'k8-proof', lines: [['ruth', "I've read it. She hasn't. The bench, downstairs."]] },
    { id: 'cup_take', verb: 'nehmen', on: 'cup', lines: [['ruth', "Hands off the tea. I can hear porcelain from here."]] },
    { id: 'safe_open', verb: 'oeffnen', on: 'safe', lines: [['ruth', "Don't. The last one who opened it is still sorting."]] },

    // ---------------------------------------------------------------- What they carry
    { id: 'slip_read', verb: 'ansehen', on: 'kassette', doc: 'slip',
      lines: ['The receiving slip in the case. The first line comes from the receiver, the rest from the sender.'] },
    { id: 'notes_read', verb: 'ansehen', on: 'k8-notes', if: { all: ['b_schenk', 'b_boysen', 'b_matthes'] }, doc: 'notes', lines: ['Three pages, three sentences. Ruth can have it back now.'] },
    { id: 'extract_read', verb: 'ansehen', on: 'k8-extract', doc: 'extract', lines: ['It says "delivered". The signature line is empty.'] },
    { id: 'proof_read', verb: 'ansehen', on: 'k8-proof', doc: 'proof', lines: ['Every line has somebody behind it who was there.'] },
    { id: 'parcel_open', verb: 'oeffnen', on: 'paket', if: { is: 'mara' }, lines: ["It isn't addressed to me. I haven't opened it for thirty hours, I won't start just before the door."] },
    { id: 'parcel_bodo', verb: 'geben', on: 'bodo', item: 'paket', lines: [['bodo', 'Not yet. At the moment I am contested. If I sign now, it counts for nothing.'], ['mara', "Then I'll hang on to it."]] },
    { id: 'parcel_ada', verb: 'geben', on: 'ada', item: 'paket', lines: [['ada', "My name isn't on it."], ['mara', 'Just checking.']] },
    { id: 'notes_mara', verb: 'geben', on: 'mara', item: 'k8-notes', lines: [['bodo', 'She asked me to hold on to it. I take that sort of thing literally.']] },
    { id: 'notes_ada', verb: 'geben', on: 'ada', item: 'k8-notes', lines: [['bodo', 'She asked me to hold on to it. I take that sort of thing literally.']] },

    // ---------------------------------------------------------------- Harbour Square
    { id: 'timetable_read', verb: 'ansehen', on: 'timetable', doc: 'timetable', lines: ['Somebody has stuck 00:35 over the arrival. The strip is coming off.'] },
    { id: 'invoice_read', verb: 'ansehen', on: 'invoice', doc: 'invoice', lines: ["A paid invoice, clipped to the slate. Mrs Matthes likes people to see that she has been paid."] },
    { id: 'phone_use', verb: 'benutzen', on: 'quast', lines: ['Number four, Harbour Office. I only have to talk to it.'] },
    { id: 'folder_read', verb: 'ansehen', on: 'folder', doc: 'appointment', lines: [['sommer', 'Do read it. It is only secret if nobody asks.']] },
    { id: 'folder_take', verb: 'nehmen', on: 'folder', lines: [['sommer', "Reading, yes. Removing, no."]] },
    { id: 'proof_sommer', verb: 'geben', on: 'sommer', item: 'k8-proof', if: '!s_read', effects: [{ set: 's_read' }, { goto: 'k5-hafenplatz', who: 'all' }],
      lines: dialogues.find((d) => d.npc === 'sommer')!.topics.find((t) => t.id === 'so_proof')!.lines },
    { id: 'proof_again', verb: 'geben', on: 'sommer', item: 'k8-proof', lines: [['sommer', 'I have read it. Keep it, I may want to be reminded.']] },
    { id: 'parcel_sommer', verb: 'geben', on: 'sommer', item: 'paket', lines: [['sommer', "I accept nothing that is addressed to somebody else. You'd be surprised how often I have to say it."]] },
    { id: 'gull_take', verb: 'nehmen', on: 'gull', lines: ['She moves up one post. End of interview.'] },
    { id: 'stall_take', verb: 'nehmen', on: 'stall', lines: [['matthes', 'Pay first, then touch.']] },
    { id: 'shutter_use', verb: 'benutzen', on: 'shutter', lines: ['It rings. Inside, somebody says: "Not yet."'] },

    // ---------------------------------------------------------------- Lost Property Office
    { id: 'register_look', verb: 'ansehen', on: 'register', if: '!C1', panel: 'receipt' },
    { id: 'register_use', verb: 'benutzen', on: 'register', if: '!C1', panel: 'receipt' },
    { id: 'register_done', verb: 'ansehen', on: 'register', lines: ['"Delivered, Fri 12 Nov, 00:15." The ink is older than the time.'] },
    { id: 'register_take', verb: 'nehmen', on: 'register', lines: [['tidemann', 'The register does not leave the counter. I sometimes do. It never has.']] },
    { id: 'parcel_tidemann', verb: 'geben', on: 'tidemann', item: 'paket', if: { all: ['c_call', '!C1'] }, panel: 'receipt' },
    { id: 'bell_use', verb: 'benutzen', on: 'bell', lines: [['tidemann', 'I am sitting right here.'], 'I know.', ['tidemann', 'Then it works.']] },
    { id: 'cat_take', verb: 'nehmen', on: 'cat', lines: [['tidemann', 'Do you have proof of ownership?'], ['', 'The cat opens one eye. It has none either.']] },

    // ---------------------------------------------------------------- Dock Café
    { id: 'punch_use', verb: 'benutzen', on: 'punch', lines: ["Click. One coffee closer to a sea crossing."] },
    { id: 'counter_use', verb: 'benutzen', on: 'counter', lines: ['"Ten minutes!" calls the kitchen, before anybody has ordered.'] },
    { id: 'coats_take', verb: 'nehmen', on: 'coats', lines: ["They belong to somebody. In three days they'll belong to Miss Tidemann."] },
    { id: 'gangway_use', verb: 'benutzen', on: 'gangway', lines: ['The terrace. Four wet tables and a very good view of everything that has already happened.'] },
  ],

  triggers: [
    { id: 'three', if: { all: ['A', 'B', 'C', { in: 'k8-gazette' }] },
      lines: [['ruth', "What's true, who saw it, and why the notice waits. That's three. Well, look at that."], ['ruth', "Now it only has to fit on the machines. The schedule's on the press room door."]] },
  ],

  goals: [
    { id: 'g_a', text: 'What is true: sort out what the Gazette can print.', until: 'A' },
    { id: 'g_b', text: 'Who saw it: get three witnesses to stand by their own words.', until: 'B' },
    { id: 'g_c', text: 'Why it should wait: find a reason to hold the closure notice.', until: 'C' },
    { id: 'g_p', text: 'Set the press schedule on the press room door.', if: { all: ['A', 'B', 'C'] }, until: 'P' },
    { id: 'g_d', text: 'Correct the first proof. It is in the goods lift.', if: 'P', until: 'D' },
    { id: 'g_s', text: 'Show the proof to the state inspector on the square and ask for a hearing.', if: 'D', until: 'E' },
  ],

  insights: [
    { id: 'i_a1', flag: 'A1', text: 'On paper: 41 crates on the passenger list, arrival at 22:35. Only assumed: who copied the signature, and why.' },
    { id: 'i_a', flag: 'A', text: 'The message arrived on Thursday at 21:10 and called itself Friday. It was written ahead of time.' },
    { id: 'i_schenk', flag: 'b_schenk', text: 'Schenk saw the Henriette tie up at 22:35. Nobody came off the passenger gangway.' },
    { id: 'i_boysen', flag: 'b_boysen', text: 'Boysen made a freight trip: 41 crates, no passengers.' },
    { id: 'i_matthes', flag: 'b_matthes', text: 'Matthes received 41 sealed crates. She saw one opened, and it held ice.' },
    { id: 'i_call', flag: 'c_call', text: 'The Harbour Office says all deliveries are complete and points to the register of the Lost Property Office.' },
    { id: 'i_c1', flag: 'C1', text: 'The register has the parcel as "delivered, Fri 12 Nov, 00:15". Mara is still holding it, and nobody has signed.' },
    { id: 'i_c', flag: 'C', text: 'Ruth is holding the closure notice until someone can check the original.' },
    { id: 'i_d', flag: 'D', text: "The Gazette calls Bodo's resignation contested. That is what the record shows, and no more." },
    { id: 'i_s', flag: 's_read', text: 'Ms Sommer decides nothing in advance. She wants original records and verified authority.' },
    { id: 'i_e', flag: 'E', text: "Hearing on Fri 12 Nov at 08:00: Bodo's authority, his signature, the parcel, then the notice. His objection still has to be lodged." },
  ],

  hints: [
    { id: 'h_a1', question: 'What can the Gazette print?', if: '!A1', until: 'A1', stages: [
      'Ruth pins up everything that was phoned in during the night. It is on the wall above her desk.',
      'The board gives a source for every claim. A sheet of paper is something else than a caller, and something else again than a good guess.',
      'Look at the night desk board twice. Verified: crates on the list, arrival at 22:35. Assumption: covering up, copied signature. Rumour: missing people, Denmark.'] },
    { id: 'h_a2', question: 'What is the tape good for?', if: 'A1', until: 'A', stages: [
      'Ruth would like to hear it from the person who made the recording.',
      "The slip in the cassette case has two dates on it. One was printed by Ada's receiver, the other typed by the sender.",
      'As Ada, give Ruth the tape. Received Thu 21:10, header Fri 12 Nov, so it was written ahead of time.'] },
    { id: 'h_b1', question: 'Who can confirm the story?', if: '!b_notes', until: 'b_notes', stages: [
      'Ruth knows the names of three people who were there.',
      'She has nothing in writing from them. Ask her about it at the teleprinter.',
      'Talk to Ruth in the Gazette Office and ask "Who are your witnesses?" Bodo gets her notebook.'] },
    { id: 'h_b2', question: 'What did the witnesses really see?', if: 'b_notes', until: 'B', stages: [
      'Bodo has the notebook, so Bodo asks. One witness is in the Dock Café, two are on Harbour Square.',
      'Let them say what they saw themselves. A question that already contains the answer gets you nowhere with Schenk.',
      'As Bodo, talk to Schenk, Boysen and Matthes, then to Ruth. Schenk: passenger gangway. Boysen: freight trip. Matthes: the one crate she saw opened.'] },
    { id: 'h_c1', question: 'Is the closure notice true?', if: '!C1', until: 'C1', stages: [
      'Ruth asks people before she writes about them. The Harbour Office can be reached from Harbour Square.',
      'The Harbour Office refers to an entry in a register. Whoever has the parcel can compare the two.',
      'Ring from the telephone box and ask about the notice. Then, as Mara, ask Miss Tidemann for the entry. Identical: mark, address and the empty signature line.'] },
    { id: 'h_c2', question: 'How do we get Ruth to hold the notice?', if: 'C1', until: 'C', stages: [
      'Mara now has two things that contradict each other. Ruth should see both.',
      'Ruth wants their record, your evidence, and their answer when asked. Two of the five papers are about something else.',
      'As Mara, tell Ruth "This notice cannot run." Record: certified extract. Against it: sealed parcel. Asked: telephone answer.'] },
    { id: 'h_p', question: 'How does it all fit on the presses?', if: { all: ['A', 'B', 'C'] }, until: 'P', stages: [
      'The board hangs on the press room door. Four jobs are too many for eight slots.',
      'One of the jobs has been put on hold by Ruth. And the audit copy can only run after the story it contains.',
      'Notice into the HOLD tray. News on press A from slot 1. On press B the corrected story from slot 1, the audit copy from slot 3.'] },
    { id: 'h_d', question: 'What is wrong with the proof?', if: 'P', until: 'D', stages: [
      'The proof is in the goods lift. Bodo should read it, he is in it.',
      "Three lines come from the Harbour Office bulletin, two from Ruth's own diary. The copies in the tray help.",
      'As Bodo: tied up at 22:35, forty-one crates recorded as passengers, resignation contested. Leave the diary and the page date alone.'] },
    { id: 'h_s', question: 'How do we get a hearing?', if: 'D', until: 'E', stages: [
      'A woman with a dry coat is sitting on the bench on Harbour Square.',
      'Bodo has the proof. After that Ms Sommer wants an order of business, and her rules of procedure lie beside her.',
      "As Bodo, give Ms Sommer the proof. Then: Mr Klee's authority, the signature, the record, and the closure notice last."] },
  ],

  reactions: [
    { item: 'paket', on: 'schenk', line: '"I don\'t accept parcels," says Schenk. "Not even on my break."' },
    { item: 'paket', on: 'boysen', line: '"Not back to me!" she shouts. "I\'ve only just got rid of it!"' },
    { item: 'paket', on: 'matthes', line: '"No fish in there," she says. "After thirty hours I\'d know."' },
    { item: 'paket', on: 'tidemann', line: '"It is not lost," says Miss Tidemann. "You are holding on to it quite firmly."' },
    { item: 'paket', on: 'quast', line: "It doesn't go through the telephone. That would be convenient for everybody." },
    { item: 'paket', on: 'register', line: "According to the register, this isn't here. It's getting heavy for something that isn't here." },
    { item: 'paket', on: 'gull', line: 'No delivery to third parties. Least of all gulls.' },
    { item: 'paket', on: 'lift', line: "Paper only, says the sign. I'm not going to tell them what I think is in it." },
    { item: 'kassette', on: 'schenk', line: 'Schenk is humming the chorus before the tape has even left the case.' },
    { item: 'kassette', on: 'quast', line: "I'm not going to play the Harbour Office to the Harbour Office." },
    { item: 'kassette', on: 'sommer', line: '"Keep it for the hearing," says Ms Sommer. "I dislike music out of doors."' },
    { item: 'nachweis', on: 'schenk', line: '"The 23-b," says Schenk. "Nice to see it again."' },
    { item: 'nachweis', on: 'sommer', line: '"Interesting," says Ms Sommer. "Keep that until somebody asks for it."' },
    { item: 'nachweis', on: 'tidemann', line: '"I issued that," she says. "I should not wish to see it folded."' },
    { item: 'k8-notes', on: 'tidemann', line: '"I do not give statements," she says. "I give information, during opening hours."' },
    { item: 'k8-notes', on: 'quast', line: "He's been asked. He'd only say that it has been noted." },
    { item: 'k8-extract', on: 'tidemann', line: '"One copy is certified," she says. "Two would be a series."' },
    { item: 'k8-extract', on: 'quast', line: 'He knows what it says. That seems to be the difficulty.' },
    { item: 'k8-extract', on: 'register', line: 'Word for word the same. Neither of them is true, but they are very consistent.' },
    { item: 'k8-proof', on: 'boysen', line: '"FREIGHT!" she reads aloud. The whole square is now informed.' },
    { item: 'k8-proof', on: 'matthes', line: '"One crate opened," she reads. "Correct. You can sell me that tomorrow. Today."' },
    { item: 'k8-proof', on: 'schenk', line: 'He reads his sentence and nods. "That\'s all I saw," he says, quite proudly.' },
  ],
};
