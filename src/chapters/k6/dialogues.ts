import type { Dialogue, Line } from '../../core/types';

/** Handing over a paper and talking about it lead to the same scene. */
export const VERMERK: Line[] = [
  ['rux', '“I request that it be looked at. Hands stay in pockets.”'],
  ['rux', 'That’s Mrs Böhm’s writing. She once told me off for breathing near the pendulum.'],
  ['rux', 'It says “only valid together with a maintenance certificate”. She thinks of everything.'],
];
export const NACHWEIS: Line[] = [
  ['bodo', 'Maintenance Certificate 23-b. Department IV, Navigation Aids.'],
  ['rux', 'Department IV closed in April.'],
  ['bodo', 'It did. The certificate is valid until revoked, and there is nobody left who could revoke it.'],
  ['rux', 'That’s a very good rule. I’ll remember it.'],
];

export const dialogues: Dialogue[] = [
  {
    npc: 'edda',
    greet: [['', 'Behind the kitchen door a kettle is filled.'], ['edda', 'Come in, sit down. I can hear you perfectly well from here.']],
    again: [['edda', 'Go on. I’m only waiting for water.']],
    topics: [
      {
        id: 'ed_start', text: 'Sorry about the hour. We need your help.', prio: 9, until: 'P',
        effects: [{ set: 'P' }, { discover: 'k6-relay' }, { goto: 'k6-flat', who: 'all' }],
        lines: [
          ['', 'The other two have come up the stairs as well. They wipe their feet without being asked.'],
          ['edda', 'About time. I’ve been knocking on that pipe since 1986. Two short, one long. It’s on the card.'],
          ['ada', 'That was you? I thought it was the heating.'],
          ['edda', 'It was about the heating. What’s wrong?'],
          ['ada', 'I received a message on Thursday saying it was Friday. Everyone seems to be having a very different Thursday.'],
          ['edda', 'Your receiver has a clock. The message has a date field. Which one did you check?'],
          ['ada', 'Both. They disagree.'],
          ['edda', 'Good. That’s better than deciding the universe is wrong before you’ve checked your equipment.'],
          ['edda', 'There are three places to look: your receiver, my old relay station, and the clock loft in the Town Hall. Any order you like. The relay key is on the hook by the stairs. Nobody ever asked for it back.'],
        ],
      },
      {
        id: 'ed_frage', text: 'What should we check on the receiver?', prio: 5, if: 'P', until: 'a_zeit',
        lines: ['What exactly should we check on the receiver?', ['edda', 'It writes its own log on a second roll. Lay the tape next to it and see what the two agree on.'], ['edda', 'Ada should do it. She’s been listening to that set for seven years. So have I. The floor is thin.']],
      },
      {
        id: 'ed_bank', text: 'The receipt is confirmed. The Friday is only in the header.', prio: 8, if: 'a_zeit', until: 'a_bank',
        effects: [{ set: 'a_bank' }, { goto: 'k6-flat', who: 'all' }],
        lines: [
          'Thursday, 21:10, is on both rolls. The Friday is only in the header.',
          ['edda', 'Then don’t believe me either. Try it. The four grey boxes on the desk are my bench. It isn’t connected to anything except itself.'],
          ['edda', 'It needs three people. One watches the clock, one takes the slip, one has the switch. That’s why I haven’t used it in seven years.'],
          ['bodo', 'I shall watch the clock.'],
          ['mara', 'Slips are mine.'],
          ['ada', 'Switch.'],
        ],
      },
      {
        id: 'ed_relais', text: 'What will we find in the relay station?', prio: 4, if: 'P', until: 'b_fach',
        lines: ['What will we find in the relay station?', ['edda', 'Paper. Every message that goes through the harbour leaves a sheet there, whoever sends it. They retired me. They forgot to retire the sheets.'], ['edda', 'They’re filed with an index wheel. If you’ve got somebody who enjoys that sort of thing, bring him.'], ['bodo', 'I have been brought.']],
      },
      {
        id: 'ed_vermerk', text: 'How do we get into the clock loft?', prio: 6, if: 'P', until: 'c_vermerk',
        effects: [{ set: 'c_vermerk' }, { gain: 'k6-vermerk', who: 'bodo' }],
        lines: [
          'How do we get into the clock loft?',
          ['edda', 'By asking. Alwin Rux lets anybody in who has the right paper. I looked after that display for twenty-five years. I’m allowed to be worried about it.'],
          ['', 'A sheet of paper comes through the gap under the door, followed by a pen, which is wanted back.'],
          ['edda', 'An inspection note. You look, you count, you touch nothing. It goes with a maintenance certificate.'],
          ['bodo', 'I happen to have one with me.'],
          ['edda', 'Of course you do.'],
        ],
      },
      {
        id: 'ed_kaputt', text: 'Could a broken clock have done all this?', prio: 5, if: 'A', until: 'S',
        lines: ['Could one broken clock have done all this?', ['edda', 'Which one? The receiver keeps time. Your watches keep time. A broken clock is wrong by itself. It doesn’t get a second machine to agree with it.'], ['ada', 'And it doesn’t type “TRANSFER”.'], ['edda', 'That too.']],
      },
      {
        id: 'ed_stempel', text: 'The log is signed with a stamp, NZ 4.', prio: 5, if: 'b_fach', until: 'S',
        lines: ['The log is signed with a stamp. NZ 4.', ['edda', 'Then you know which stamp it was. I’ve never seen a stamp get up at a quarter to midnight.'], ['bodo', 'Whoever used it wanted it to look like an office.'], ['edda', 'Write down the stamp. Leave the name blank. Blank is a perfectly good finding.']],
      },
      {
        id: 'ed_mantel', text: 'Is that your coat in the workshop?', prio: 2, if: 'P',
        lines: ['Is that your coat down in the workshop?', ['edda', 'It is. I went upstairs for a cup of tea and found I’d retired.'], ['ada', 'I’ve told everybody my predecessor vanished in 1986.'], ['edda', 'I’m on the doorbell.']],
      },
      {
        id: 'ed_ruhe', text: 'Why did you stop working?', prio: 1, if: 'P',
        lines: ['Why did you stop working?', ['edda', 'They wanted the display to follow the rota. I said a clock follows the day. We parted on good terms. They kept the clock, I kept the manuals.']],
      },
      {
        id: 'ed_befund', text: 'We have all three findings.', prio: 9, if: 'D', until: 'S', panel: 'befund',
        lines: [['ada', 'Bench test, relay sheet, loft inventory.'], ['edda', 'Then sort them for me. What was measured, what was only declared, and what did somebody change with their own hands?']],
      },
      {
        id: 'ed_notiz', text: 'What should the note say?', prio: 9, if: 'S', until: 'E', panel: 'vermerk',
        lines: [['edda', 'What you know, and what you’re going to do. In that order. Most reports in this town do it the other way round.']],
      },
      {
        id: 'ed_ende', text: 'Thank you, Edda.', prio: 9, if: 'E',
        lines: ['Thank you, Edda.', ['edda', 'Come and see me when it’s Friday. Officially, I mean. I’ll be in either way.']],
      },
    ],
  },
  {
    npc: 'rux',
    greet: [['rux', 'Good evening. Or good morning. Either way, softly.']],
    again: [['rux', 'Yes? Softly, please.']],
    topics: [
      {
        id: 'rx_treppe', text: 'We’d like to see the clock loft.', prio: 6, if: { any: ['!c_zettel', '!c_schein'] }, until: 'c_uhr',
        lines: ['We’d like to have a look at the clock loft.', ['rux', 'I’d like that too, for you. But the loft is for authorised maintenance.'], ['rux', 'I need two things. Somebody who knows the clock has to ask for an inspection. And there has to be a maintenance certificate.'], ['rux', 'Then I’m not letting you in. Then the rule is.']],
      },
      {
        id: 'rx_vermerk', text: 'Edda Böhm asks for an inspection.', prio: 8, if: { all: ['c_vermerk', { has: 'k6-vermerk' }] }, until: 'c_zettel',
        effects: [{ set: 'c_zettel' }, { lose: 'k6-vermerk' }],
        lines: VERMERK,
      },
      {
        id: 'rx_nachweis', text: 'I have a maintenance certificate.', prio: 7, if: { all: ['P', { is: 'bodo' }, { has: 'nachweis' }] }, until: 'c_schein',
        effects: [{ set: 'c_schein' }],
        lines: NACHWEIS,
      },
      {
        id: 'rx_buch', text: 'What’s still missing?', prio: 9, if: { all: ['c_zettel', 'c_schein'] }, until: 'c_uhr', panel: 'uhren',
        lines: ['Is anything still missing?', ['rux', 'The key book. The insurance wants real times. And all I’ve got tonight is the rota.'], ['rux', 'I’ve been writing in pencil since midnight.']],
      },
      {
        id: 'rx_schritte', text: 'Was anybody up there tonight?', prio: 3, until: 'E',
        lines: ['Was anybody up in the loft tonight?', ['rux', 'The third step creaked at about half past eleven. And again just before midnight.'], 'Who was it?', ['rux', 'I heard a step. I’d be guessing at the person, and it’s too late at night for that.']],
      },
      {
        id: 'rx_schicht', text: 'How long is your shift?', prio: 2, until: 'E',
        lines: ['How long is your shift?', ['rux', 'Until the end of the day.'], ['mara', 'And when’s that?'], ['rux', 'I asked. They said they’d let me know in good time.']],
      },
      {
        id: 'rx_ende', text: 'It’s Friday, Mr Rux.', prio: 5, if: 'E',
        lines: ['It’s Friday, Mr Rux.', ['rux', 'I know. I’ve got it in the key book. Please don’t tell the display.']],
      },
    ],
  },
  {
    npc: 'mara',
    greet: ['Mara?', ['mara', 'Yes. Still me, still the parcel.']],
    again: [['mara', 'What is it?']],
    topics: [
      { id: 'ma_paket', text: 'How’s the parcel?', prio: 3, until: 'E', lines: ['How’s the parcel?', ['mara', 'Dry, sealed and addressed. It’s the only thing tonight that hasn’t changed its story.']] },
      { id: 'ma_uhr', text: 'What does your watch say?', prio: 2, until: 'E', lines: ['What does your watch say?', ['mara', 'Twenty past four. It cost nine marks and it’s never once consulted a rota.']] },
      { id: 'ma_ende', text: 'Fish Hall?', prio: 4, if: 'E', lines: ['The Fish Hall, then?', ['mara', 'She opens at five. The real five. Fish don’t read notices.']] },
    ],
  },
  {
    npc: 'bodo',
    greet: ['Bodo?', ['bodo', 'At your disposal.']],
    again: [['bodo', 'Yes, please?']],
    topics: [
      { id: 'bo_karte', text: 'Do you know an Edda Böhm?', prio: 6, until: 'p_adresse', lines: ['Miss Tidemann said to ask Edda Böhm. Do you know her?', ['bodo', 'By her signature. If there is an old notice with her initials in here, I could tell you more.'], ['ada', 'There’s a card on the wall. Next to the wiring plan.']] },
      { id: 'bo_donnerstag', text: 'Can an office just make Thursday longer?', prio: 3, if: 'P', until: 'E', lines: ['Can an office just make a Thursday longer?', ['bodo', 'On paper, an office can do nearly anything. That is why I always liked to keep a window in the room.']] },
      { id: 'bo_ruhestand', text: 'Do you miss it?', prio: 1, until: 'E', lines: ['Do you miss the office?', ['bodo', 'I retired in June. Since then I have had one single file, and it has kept me up all night. So, no. And yes.']] },
      { id: 'bo_ende', text: 'Why not turn it back now?', prio: 4, if: 'E', lines: ['Why can’t we just turn it back?', ['bodo', 'Because then we would have done what they did. For better reasons, with the same screwdriver.']] },
    ],
  },
  {
    npc: 'ada',
    greet: ['Ada?', ['ada', 'Listening.']],
    again: [['ada', 'Go ahead.']],
    topics: [
      { id: 'ad_boehm', text: 'Where does Edda Böhm live?', prio: 6, until: 'p_adresse', lines: ['Where do we find Edda Böhm?', ['ada', 'No idea. She built this place, and all I’ve got is her handwriting. There’s an old card on the wall. Show it to Bodo, he reads that sort of thing.']] },
      { id: 'ad_schritte', text: 'You never noticed someone upstairs?', prio: 4, if: 'p_adresse', until: 'E', lines: ['Seven years, and you never noticed that someone lives upstairs?', ['ada', 'I heard footsteps. I put them down to the building.'], 'Every day?', ['ada', 'It’s an old building.']] },
      { id: 'ad_weiss', text: 'What do we actually know?', prio: 3, if: 'P', until: 'S', lines: ['What do we actually know?', ['ada', 'That my receiver has a clock and that a message can claim anything. The rest I’d like to measure first.']] },
      { id: 'ad_ende', text: 'So what day is it?', prio: 4, if: 'E', lines: ['So what day is it?', ['ada', 'Friday, 12 November. Measured. Declared is still Thursday.']] },
    ],
  },
];
