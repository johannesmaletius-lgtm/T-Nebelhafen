import type { Line, Panel } from '../../core/types';

type Wrong = Panel['wrong'][number];
/** One reply for each wrong option of a field. */
const miss = (field: string, options: string[], line: Line): Wrong[] => options.map((o) => ({ when: { [field]: o }, lines: [line] }));

const STAMP = [{ id: 'verified', label: 'Verified' }, { id: 'assumption', label: 'Assumption' }, { id: 'rumour', label: 'Rumour' }];

export const panels: Panel[] = [
  // ---------------------------------------------------------------- A: what can be printed
  {
    id: 'claims',
    title: 'Six claims',
    intro: 'People have been phoning the Gazette all night. Stamp each claim. The board says where it came from, and that is what counts.',
    room: 'k8-gazette',
    if: 'a_board',
    denied: [{ if: '!a_board', lines: ["I’d only be guessing. The board says where each claim came from, so I’ll read that first."] }],
    fields: [
      { id: 'crates', label: 'Forty-one crates are on the passenger list.', options: STAMP },
      { id: 'missing', label: 'Forty-one people are missing.', options: STAMP },
      { id: 'arrival', label: 'The Henriette tied up at 22:35.', options: STAMP },
      { id: 'cover', label: 'Somebody is covering up an old loss.', options: STAMP },
      { id: 'copied', label: "The Harbour Office copied Mr Klee’s signature.", options: STAMP },
      { id: 'denmark', label: 'Friday has been sold to Denmark.', options: STAMP },
    ],
    solution: { crates: 'verified', missing: 'rumour', arrival: 'verified', cover: 'assumption', copied: 'assumption', denmark: 'rumour' },
    wrong: [
      ...miss('crates', ['assumption', 'rumour'], ['ruth', "Crates on a passenger list: I’ve got both sheets in the tray, same names, same order. What more would you like, a photograph?"]),
      ...miss('missing', ['verified'], ['ruth', "Forty-one people missing, and not one family has rung? That came from a caller’s sister."]),
      ...miss('missing', ['assumption'], ['ruth', "An assumption has to lean on something. The missing people lean on a caller’s sister."]),
      ...miss('arrival', ['assumption', 'rumour'], ['ruth', "The arrival is in the captain’s log, written on the spot. I don’t get better than that at half past five."]),
      ...miss('cover', ['verified'], ['ruth', "Covering up: who says so, on which sheet? I’d believe it. I can’t print what I’d believe."]),
      ...miss('cover', ['rumour'], ['ruth', "Nobody phoned in the cover-up, that’s my own pencil. It fits the papers and I can’t prove it."]),
      ...miss('copied', ['verified'], ['ruth', 'The signature was copied, yes. By whom, nobody saw. They only borrowed the form.']),
      ...miss('copied', ['rumour'], ['ruth', "The copied signature is more than talk. They did borrow the form, it just doesn’t say what they did with it."]),
      ...miss('denmark', ['verified', 'assumption'], ['ruth', "Denmark hasn’t confirmed. I’m not going to ring them."]),
    ],
    otherwise: [['ruth', 'One of those has the wrong stamp on it. Ask each time: is there a sheet of paper, or only a voice?']],
    done: 'A1',
    lines: [
      ['ruth', 'Good. Two I can print, two I can go on asking about, and two I can enjoy at home.'],
      'So the cover-up stays out of the paper.',
      ['ruth', "Until somebody shows me proof. I was wrong in print once, about a bakery, and I still can’t go in."],
      ['ruth', "Now the message that announced all this. Miss Voss recorded it, didn’t she? I’d like to hear that tape."],
    ],
  },
  // ---------------------------------------------------------------- Together
  {
    id: 'schedule',
    title: 'Press schedule',
    intro: 'Two presses, four slots each. The audit copy contains our corrected story, so it can only run after it. The closure notice goes in the HOLD tray.',
    room: 'k8-gazette',
    if: { all: ['A', 'B', 'C'] },
    denied: [
      { if: '!A', lines: [['ruth', "Leave the press for now. I don’t know yet what I can print. First the board, then the tape."]] },
      { if: '!B', lines: [['ruth', "Leave the press for now. I’ve got a story and nobody in it who saw anything. I need the three witnesses."]] },
      { if: '!C', lines: [['ruth', 'Leave the press for now. The closure notice is still in the pile, and I need a reason to hold it back.']] },
    ],
    fields: [{ id: 'plan', label: 'Schedule', options: [{ id: 'held', label: 'Three jobs run, the notice is on hold' }, { id: 'all', label: 'All four jobs run' }] }],
    solution: { plan: 'held' },
    wrong: [{ when: { plan: 'all' }, lines: [['ruth', "Four jobs don’t fit, and one of them isn’t approved. I’ve put the closure notice on hold, so you should too."]] }],
    otherwise: [['ruth', "That doesn’t fit yet."]],
    done: 'P',
    lines: [
      ['', 'Behind the door something heavy begins to turn. The cup on the desk rattles along.'],
      ['ruth', 'The news on one press, your story on the other. And the closure notice stays in the tray, where it can think.'],
      ['ruth', 'The first proof is coming up in the goods lift. Part of it was set from the Harbour Office bulletin before you got here, so read it carefully.'],
    ],
  },
  {
    id: 'proof',
    title: 'Proof sheet',
    intro: 'The first print of page one. Part of it still comes from the Harbour Office. Tap a line to change it, and leave alone what is right.',
    room: 'k8-gazette',
    if: { all: ['P', { is: 'bodo' }] },
    denied: [
      { if: { any: [{ is: 'mara' }, { is: 'ada' }] }, lines: ["There’s a line about Bodo on this page. He should be the one with the pencil."] },
      { if: '!P', lines: ['The goods lift is empty. Nothing has been printed yet.'] },
    ],
    fields: [
      { id: 'arrival', label: 'Arrival', options: [{ id: 'late', label: 'The Henriette arrived at 00:35' }, { id: 'never', label: 'The Henriette never arrived' }, { id: 'log', label: 'The Henriette tied up at 22:35' }] },
      { id: 'aboard', label: 'On board', options: [{ id: 'people', label: 'with forty-one passengers.' }, { id: 'lamps', label: 'with forty-one lighthouse lamps.' }, { id: 'crates', label: 'with forty-one crates, recorded as passengers.' }] },
      { id: 'custody', label: 'Custody', options: [{ id: 'resigned', label: 'Mr Klee resigned voluntarily from custody of 41/78.' }, { id: 'none', label: 'Mr Klee never resigned from anything.' }, { id: 'contested', label: "Mr Klee’s resignation from custody of 41/78 is contested." }] },
      { id: 'audit', label: 'Diary', options: [{ id: 'eight', label: 'State audit of consignment 41/78: today, 08:00.' }, { id: 'off', label: 'State audit of consignment 41/78: cancelled.' }] },
      { id: 'date', label: 'Page date', options: [{ id: 'fri', label: 'Friday, 12 November 1993' }, { id: 'thu', label: 'Thursday, 11 November 1993, 30:00' }] },
    ],
    solution: { arrival: 'log', aboard: 'crates', custody: 'contested', audit: 'eight', date: 'fri' },
    wrong: [
      ...miss('arrival', ['late'], ['ruth', '00:35 is what somebody glued over the timetable. What did the captain write in her log?']),
      ...miss('arrival', ['never'], ['ruth', 'Never arrived? You can see her from my window.']),
      ...miss('aboard', ['people'], ['ruth', 'Forty-one passengers. Then your watchman must have been looking the other way for a long time.']),
      ...miss('aboard', ['lamps'], ['ruth', 'Has anybody seen a lamp? One crate was opened, and it dripped.']),
      ...miss('custody', ['resigned'], ['bodo', '"Voluntarily". The signature is a copy of one I gave for a lamp repair in 1987. Nobody asked me a second time.']),
      { when: { custody: 'none' }, lines: [['bodo', "If you say that I didn’t resign, you’re going further than the record. It only shows a copied signature from an older form."], ['ruth', 'Then what does the record let me say?']] },
      ...miss('audit', ['off'], ['ruth', 'The state inspection cancels its own appointments, and it has not cancelled this one.']),
      ...miss('date', ['thu'], ['ruth', "The Gazette carries the date on which people read it. It’s on my calendar, if you’re unsure."]),
    ],
    otherwise: [['ruth', 'Something on that page still comes from the Harbour Office.']],
    done: 'D',
    effects: [{ gain: 'k8-proof', who: 'bodo' }],
    lines: [
      ['ruth', "Then I’ll say that the resignation is contested. No more than that."],
      ['bodo', 'No more than that. Thank you.'],
      ['ruth', 'And the headline? The setter would love "Forty-one missing".'],
      ['mara', 'We already got that wrong once. Print what we can prove.'],
      ['ruth', "That’s a smaller headline."],
      ['bodo', 'It is a larger correction. "Forty-one names, no passengers."'],
      ['', 'Ruth strikes out the old headline and writes the new one next to it. Mara looks at her bus ticket, and then at the page again.'],
      ['ada', 'Are you in a hurry?'],
      ['mara', "A quarter of an hour won’t make this true. Reading it twice might."],
      ['ruth', "There’s a woman on the bench down on the square, with a briefcase. State inspection, she checks the Harbour Office at eight."],
      ['ruth', "If I were you, I’d let her read this before anybody else explains it to her."],
    ],
  },
];
