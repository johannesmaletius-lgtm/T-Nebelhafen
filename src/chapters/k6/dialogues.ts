import type { Dialogue, Line } from '../../core/types';

/** Handing over a paper and talking about it lead to the same scene. */
export const VERMERK: Line[] = [
  ['rux', '“I request that the display be looked at. Hands stay in pockets.” That’s Mrs Böhm’s writing.'],
  ['rux', 'She once told me off for breathing near the pendulum.'],
  ['rux', '“Only valid together with a maintenance certificate.” She thinks of everything.'],
];
export const NACHWEIS: Line[] = [
  ['bodo', 'Maintenance Certificate 23-b. It allows me to look after anything in this harbour that measures, points or shines.'],
  ['rux', 'It’s from Department IV, Navigation Aids. They were closed in April.'],
  ['bodo', 'They were. But it is valid until revoked, and nobody is left who could revoke it.'],
  ['rux', 'That’s a very good rule. I’ll remember it.'],
];
const BEFUND: Line[] = [
  ['ada', 'My receiver and all our watches agree. The message came on Thursday at 21:10, and now it’s Friday, 04:20.'],
  ['edda', 'That was measured. What did somebody only claim?'],
  ['bodo', 'The Friday at the top of the message. And the rota in the Town Hall, which counts Thursday on to 28:20.'],
  ['edda', 'And what did somebody change with their own hands?'],
  ['mara', 'The date on the message at 21:10, and the display at 23:45. And the wheel in the clock loft.'],
  ['edda', 'So what has actually stopped?'],
  ['mara', 'Nothing on my watch.'],
  ['ada', 'Only the official display. Why somebody wants that would be a guess, so I’ll leave it out.'],
  ['edda', 'Good. Now write it down, before somebody explains it to you.'],
  ['edda', 'There’s paper on the desk. The gentleman has nice handwriting.'],
];

export const dialogues: Dialogue[] = [
  {
    npc: 'edda',
    greet: [['edda', 'Come in and sit down. I’m making tea, but I can hear you perfectly well from the kitchen.']],
    again: [['edda', 'Go on, I’m listening. The water isn’t boiling yet.']],
    topics: [
      {
        id: 'ed_start', text: 'Sorry about the hour. We need your help.', prio: 9, until: 'P',
        effects: [{ set: 'P' }, { discover: 'k6-relay' }, { goto: 'k6-flat', who: 'all' }],
        lines: [
          'Sorry about the hour, Mrs Böhm. We need your help.',
          ['', 'The other two have come up the stairs as well. They wipe their feet without being asked.'],
          ['edda', 'About time. I’ve been knocking on that pipe since 1986, two short and one long, like it says on the card.'],
          ['ada', 'That was you? I thought it was the heating.'],
          ['edda', 'It was about the heating. So, what’s wrong?'],
          ['ada', 'On Thursday evening my receiver got a message that said it was Friday. Since then the Town Hall has cancelled Friday.'],
          ['edda', 'Your receiver has a clock, and a message has a date field. Which of the two did you check?'],
          ['ada', 'Both. They disagree.'],
          ['edda', 'Good. That’s better than deciding the universe is wrong before you’ve checked your equipment.'],
          ['edda', 'Look in three places: your receiver, my old relay station, and the clock loft above the Town Hall. Start wherever you like.'],
          ['edda', 'The relay station is along the quay. The key is on the hook by the stairs, nobody ever asked for it back.'],
        ],
      },
      {
        id: 'ed_frage', text: 'What should we check on the receiver?', prio: 5, if: 'P', until: 'a_zeit',
        lines: ['What should we check on the receiver?', ['edda', 'It writes its own log, on a small roll behind the flap on the left. That tells you when a message came in, whatever the message claims.'], ['edda', 'Let Ada look. She’s been listening to that set for seven years, and through this floor so have I.']],
      },
      {
        id: 'ed_bank', text: 'The receiver wrote down Thursday, 21:10.', prio: 8, if: 'a_zeit', until: 'a_bank',
        effects: [{ set: 'a_bank' }, { goto: 'k6-flat', who: 'all' }],
        lines: [
          'The receiver’s own log says Thursday, 21:10. The Friday is only in the header, the line the sender fills in.',
          ['edda', 'Then find out how a Friday gets in there. The four grey boxes on the desk are my test bench.'],
          ['edda', 'It sends a message from one box to the next and to nobody else. It takes three people, so I haven’t used it in seven years.'],
          ['bodo', 'I shall watch the clock.'],
          ['mara', 'I’ll take the printed slips.'],
          ['ada', 'Then I’ve got the switch.'],
        ],
      },
      {
        id: 'ed_relais', text: 'What will we find in the relay station?', prio: 4, if: 'P', until: 'b_fach',
        lines: ['What will we find in the relay station?', ['edda', 'Paper. Every message in the harbour passes through there and leaves a log sheet, whoever sends it.'], ['edda', 'The sheets are filed with an index wheel. If you’ve got somebody who enjoys that sort of thing, send him.'], 'We have one.'],
      },
      {
        // A second, gentler clue for the blank half. The first one hangs on the wall of the relay station.
        id: 'ed_leer', text: 'Half of the log sheet is blank.', prio: 7, if: 'b_haelfte', until: 'b_tee',
        lines: ['We’ve got the missing half of the log sheet, but it’s blank.', ['edda', 'Blank, or was the pen dry? A dry pen still scratches the paper.'], ['edda', 'Look at page 4 of my manual. I made that note with a dry pen, and I could only read it after I’d had an accident with my cup.']],
      },
      {
        id: 'ed_vermerk', text: 'How do we get into the clock loft?', prio: 6, if: 'P', until: 'c_vermerk',
        effects: [{ set: 'c_vermerk' }, { gain: 'k6-vermerk', who: 'bodo' }, { goto: 'k6-flat', who: 'bodo' }],
        lines: [
          'How do we get into the clock loft?',
          ['edda', 'By asking Alwin Rux, the night porter in the Town Hall. He lets anybody in who has the right paper.'],
          ['edda', 'I looked after that display for twenty-five years, so I’m allowed to be worried about it.'],
          ['', 'A sheet of paper is pushed out under the kitchen door. The pen that follows it is wanted back.'],
          ['edda', 'That’s a request for an inspection. You look, you count and you touch nothing. It needs a maintenance certificate to go with it.'],
          ['bodo', 'I happen to have one with me.'],
          ['edda', 'Of course you do.'],
        ],
      },
      {
        id: 'ed_kaputt', text: 'Could a broken clock have done all this?', prio: 5, if: 'A', until: 'S',
        lines: ['Could one broken clock have done all this?', ['edda', 'No. A broken clock is wrong all by itself, it doesn’t get a second machine to agree with it.'], ['edda', 'And it certainly doesn’t type the word “TRANSFER”.']],
      },
      {
        id: 'ed_stempel', text: 'The log sheet has a stamp instead of a name.', prio: 5, if: 'b_fach', until: 'S',
        lines: ['The log sheet has a stamp instead of a name: NZ 4.', ['edda', 'Then you know which stamp it was. I’ve never seen a stamp get up by itself at a quarter to midnight.'], ['edda', 'Write down the stamp and leave the name blank. Blank is a perfectly good finding.']],
      },
      {
        id: 'ed_mantel', text: 'Is that your coat in the workshop?', prio: 2, if: 'P',
        lines: ['Is that your coat down in the workshop?', ['edda', 'It is. I went upstairs for a cup of tea in 1986 and found I’d retired.'], ['edda', 'I hear people say I vanished. I’m on the doorbell.']],
      },
      {
        id: 'ed_ruhe', text: 'Why did you stop working?', prio: 1, if: 'P',
        lines: ['Why did you stop working?', ['edda', 'They wanted the clock to show whatever the office had planned. I said a clock follows the day.'], ['edda', 'We parted on good terms. They kept the clock and I kept the manuals.']],
      },
      {
        id: 'ed_befund', text: 'We’ve looked in all three places.', prio: 9, if: 'D', until: 'S',
        effects: [{ set: 'S' }, { goto: 'k6-flat', who: 'all' }],
        lines: ['We’ve looked in all three places.', ['edda', 'Then tell me what you know, and how you know it. Start with what was measured.'], ...BEFUND],
      },
      {
        id: 'ed_notiz', text: 'What should the note say?', prio: 9, if: 'S', until: 'E', panel: 'vermerk',
        lines: ['What should the note say?', ['edda', 'What you know, and what you’re going to do, in that order. Most reports in this town do it the other way round.']],
      },
      {
        id: 'ed_ende', text: 'Thank you, Edda.', prio: 9, if: 'E',
        lines: ['Thank you, Edda.', ['edda', 'Come and see me when it’s Friday. Officially, I mean, I’ll be in either way.']],
      },
    ],
  },
  {
    npc: 'rux',
    greet: [['rux', 'Good evening. Or good morning, but softly either way.']],
    again: [['rux', 'Yes? Softly, please.']],
    topics: [
      {
        id: 'rx_treppe', text: 'We’d like to see the clock loft.', prio: 6, if: { any: ['!c_zettel', '!c_schein'] }, until: 'c_uhr',
        lines: ['We’d like to have a look at the clock loft.', ['rux', 'The loft is for authorised maintenance only. I need two papers for that.'], ['rux', 'One is a request for an inspection, from somebody who knows the clock. The other is a maintenance certificate.'], ['rux', 'With those two it isn’t me who lets you in, it’s the rule.']],
      },
      {
        id: 'rx_vermerk', text: 'Edda Böhm asks for an inspection.', prio: 8, if: { all: ['c_vermerk', { has: 'k6-vermerk' }] }, until: 'c_zettel',
        effects: [{ set: 'c_zettel' }, { lose: 'k6-vermerk' }],
        lines: ['Edda Böhm asks for an inspection of the clock. Here’s her request.', ...VERMERK],
      },
      {
        id: 'rx_nachweis', text: 'I have a maintenance certificate.', prio: 7, if: { all: ['P', { is: 'bodo' }, { has: 'nachweis' }] }, until: 'c_schein',
        effects: [{ set: 'c_schein' }],
        lines: NACHWEIS,
      },
      {
        id: 'rx_buch', text: 'What’s still missing?', prio: 9, if: { all: ['c_zettel', 'c_schein'] }, until: 'c_uhr', panel: 'uhren',
        lines: ['You’ve got both papers. Is anything still missing?', ['rux', 'Only the key book. For the insurance I have to enter real times, and all I’ve got tonight is the official rota.'], ['rux', 'I’ve been writing in pencil since midnight.']],
      },
      {
        id: 'rx_schritte', text: 'Was anybody up in the loft tonight?', prio: 3, until: 'E',
        lines: ['Was anybody up in the clock loft tonight?', ['rux', 'The third step creaked at about half past eleven, and again just before midnight.'], 'Who was it?', ['rux', 'I heard a step, not a name. I’d only be guessing, and it’s too late at night for that.']],
      },
      {
        id: 'rx_schicht', text: 'How long is your shift?', prio: 2, until: 'E',
        lines: ['How long is your shift?', ['rux', 'Until the end of the day.'], 'And when’s that?', ['rux', 'I asked. They said they’d let me know in good time.']],
      },
      {
        id: 'rx_ende', text: 'It’s Friday, Mr Rux.', prio: 5, if: 'E',
        lines: ['It’s Friday, Mr Rux.', ['rux', 'I know, it’s in the key book. Please don’t tell the display.']],
      },
    ],
  },
  {
    npc: 'mara',
    greet: ['Mara?', ['mara', 'Yes. Still me, still the parcel.']],
    again: [['mara', 'What is it?']],
    topics: [
      { id: 'ma_paket', text: 'How’s the parcel?', prio: 3, until: 'E', lines: ['How’s the parcel?', ['mara', 'Dry, sealed and addressed. It’s the only thing tonight that hasn’t changed its story.']] },
      { id: 'ma_uhr', text: 'What does your watch say?', prio: 2, until: 'E', lines: ['What does your watch say?', ['mara', 'Twenty past four. It cost nine marks and it’s never once looked at a rota.']] },
      { id: 'ma_ende', text: 'Where to now?', prio: 4, if: 'E', lines: ['Where to now?', ['mara', 'The Fish Hall. Hilke Matthes opens at five, the real five, because fish don’t read notices.']] },
    ],
  },
  {
    npc: 'bodo',
    greet: ['Bodo?', ['bodo', 'At your disposal.']],
    again: [['bodo', 'Yes, please?']],
    topics: [
      { id: 'bo_karte', text: 'Do you know an Edda Böhm?', prio: 6, until: 'p_adresse', lines: ['Miss Tidemann said to ask Edda Böhm. Do you know her?', ['bodo', 'Only by her signature. If anything in here has her initials on it, show it to me, and I can tell you more.'], 'There’s an old card on the wall, left of the wiring plan.'] },
      { id: 'bo_donnerstag', text: 'Can an office just make Thursday longer?', prio: 3, if: 'P', until: 'E', lines: ['Can an office just make a Thursday longer?', ['bodo', 'On paper an office can do nearly anything. That is why I always liked to have a window in the room.']] },
      { id: 'bo_ruhestand', text: 'Do you miss the office?', prio: 1, until: 'E', lines: ['Do you miss the office?', ['bodo', 'I retired in June, and since then I have had one single file. It has kept me up all night, so no, and yes.']] },
      { id: 'bo_ende', text: 'Why not turn the clock back now?', prio: 4, if: 'E', lines: ['Why can’t we just turn the clock back?', ['bodo', 'Because then we would have done what they did. For better reasons, but with the same screwdriver.']] },
    ],
  },
  {
    npc: 'ada',
    greet: ['Ada?', ['ada', 'Listening.']],
    again: [['ada', 'Go ahead.']],
    topics: [
      { id: 'ad_boehm', text: 'Where does Edda Böhm live?', prio: 6, until: 'p_adresse', lines: ['Where do we find Edda Böhm?', ['ada', 'No idea. All I’ve got from her is this workshop, her coat, and an old card next to the wiring plan.'], ['ada', 'Show the card to Bodo. He knows the people who used to work for the harbour.']] },
      { id: 'ad_schritte', text: 'You never noticed someone upstairs?', prio: 4, if: 'p_adresse', until: 'E', lines: ['Seven years, and you never noticed that someone lives upstairs?', ['ada', 'I heard footsteps. I put them down to the building.'], 'Every day?', ['ada', 'It’s an old building.']] },
      { id: 'ad_weiss', text: 'What do we actually know?', prio: 3, if: 'P', until: 'S', lines: ['What do we actually know?', ['ada', 'That a message can claim any date it likes. Who set the wrong one, and how, is what we’re trying to find out.']] },
      { id: 'ad_ende', text: 'So what day is it?', prio: 4, if: 'E', lines: ['So what day is it?', ['ada', 'Friday, 12 November, and I’ve measured it. It’s only the Town Hall that still says Thursday.']] },
    ],
  },
];
