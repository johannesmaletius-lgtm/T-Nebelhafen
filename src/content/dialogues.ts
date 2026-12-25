import type { Dialogue } from '../core/types';

export const dialogues: Dialogue[] = [
  {
    npc: 'tidemann',
    greet: [['tidemann', "The counter is closed. We're reviewing our opening hours."], "You're sitting behind it.", ['tidemann', "I'm reviewing them."]],
    again: [['tidemann', 'Still closed. Yes?']],
    topics: [
      {
        id: 'tm_stempel', text: 'What does the NZ 4 stamp mean?', prio: 9, until: 'A2',
        if: { all: ['A1', { is: 'bodo' }, { any: ['a_stempel', { mode: 'entspannt' }] }] },
        effects: [{ set: 'A2' }],
        lines: [
          ['bodo', 'Oval, double rim, NZ 4. What was stamped here?'],
          ['tidemann', 'Retrospective delivery, Department IV. Received 11 November, 23:20. Delivered on the 12th, at 00:15.'],
          ['bodo', "That's in the future."],
          ['tidemann', 'Hence retrospective. As seen from the day after tomorrow.'],
          ['bodo', 'Who wrote it?'],
          ['tidemann', "I honestly don't know. My pen was missing, and the entry was there when I found another one."],
          ['bodo', 'Department IV handled navigation aids. The lighthouse. That was my department.'],
        ],
      },
      {
        id: 'tm_beleg', text: 'We need a maintenance certificate.', prio: 8, until: 'c_beleg',
        if: { all: ['A2', 'C1', { is: 'bodo' }, { mode: 'standard' }] },
        effects: [{ set: 'c_gefragt' }],
        lines: [
          ['bodo', 'A maintenance certificate for Old Pier 4, please.'],
          ['tidemann', 'That address does not exist.'],
          ['bodo', 'And if something has been delivered there before?'],
          ['tidemann', "Then it would exist. With a receipt. It may be an old one, I'm used to that."],
        ],
      },
      {
        id: 'tm_formular', text: 'Fill in Form 23-b', prio: 9, until: 'C2', if: { all: ['c_beleg', { is: 'bodo' }, { mode: 'standard' }] },
        panel: 'formular',
        lines: [['tidemann', 'Two fields. Department and reason. Erasures count as forgery.']],
      },
      {
        id: 'tm_nachweis_kurz', text: 'We need a maintenance certificate.', prio: 9, until: 'C2',
        if: { all: ['A2', 'C1', { is: 'bodo' }, { mode: 'entspannt' }] },
        effects: [{ set: 'C2' }, { gain: 'nachweis', who: 'bodo' }],
        lines: [
          ['bodo', 'A maintenance certificate. Department IV, Navigation Aids. Reason: time discrepancy.'],
          ['tidemann', 'Complete, correct and at the first attempt. I feel quite faint.'],
          ['tidemann', "Certificate 23-b. It's valid from now, retrospectively from yesterday."],
        ],
      },
      {
        id: 'tm_beleg_mara', text: 'Bodo needs a maintenance certificate.', prio: 7, until: 'C2',
        if: { all: ['A2', 'C1', { any: [{ is: 'mara' }, { is: 'ada' }] }] },
        lines: [['tidemann', 'Then Mr Klee should apply for it. He knows the old designations. He is one himself.']],
      },
      {
        id: 'tm_oeffnung', text: 'When does the counter reopen?', prio: 3,
        lines: ['When will the review be finished?', ['tidemann', 'The review takes place during opening hours.'], 'And when are they?', ['tidemann', 'Under review.']],
      },
      {
        id: 'tm_morgen', text: 'Why is tomorrow cancelled?', prio: 4,
        lines: ['Why is tomorrow cancelled?', ['tidemann', 'An administrative irregularity.'], 'Which one?', ['tidemann', 'The form for it is dated tomorrow. You see the problem.']],
      },
      {
        id: 'tm_paket', text: 'Whose parcel is this?', prio: 5, if: { has: 'paket' }, until: 'A2',
        lines: ['This parcel was outside on the bench.', ['tidemann', "Then it isn't lost property. You knew where it was."], ['tidemann', 'It has been entered, though. In the register, under small freight.']],
      },
      {
        id: 'tm_klee', text: 'What does my file say?', prio: 2, if: { is: 'bodo' },
        lines: [['bodo', 'What does it actually say in my file?'], ['tidemann', 'Bodo Klee. Resigned.'], ['bodo', "I'm retired. I never resigned."], ['tidemann', "It's been signed."], ['bodo', 'By whom?'], ['tidemann', 'Illegible. So, somebody with authority.']],
      },
      {
        id: 'tm_sehen', text: 'Is there more of you?', prio: 1, if: { any: [{ is: 'mara' }, { is: 'ada' }] },
        lines: ['Do I ever get to see all of you?', ['tidemann', 'You are seeing the part that is responsible.']],
      },
    ],
  },
  {
    npc: 'schenk',
    greet: [['schenk', "You can go as far as the gate. You can't go through it."], "We're standing still.", ['schenk', "Then there's no problem."]],
    again: [['schenk', "Gate's shut. Window too. I'm listening."]],
    topics: [
      {
        id: 'sk_tor', text: 'How do we get through the gate?', prio: 9, until: 'D',
        effects: [{ set: 'c_schenk' }],
        lines: [
          'We need to go through the maintenance gate.',
          ['schenk', "With two papers, by all means. A maintenance certificate and some proof the times don't agree."],
          ['schenk', "In either order. I'm not a monster."],
          ['schenk', "The notice says exactly what they have to cover. I've never read it to the end."],
        ],
      },
      {
        id: 'sk_zeit', text: 'Play him the recorded signal', prio: 10, until: 'd_zeit', if: { all: ['C1', { has: 'kassette' }] },
        effects: [{ set: 'd_zeit' }],
        lines: [
          'Have a listen to this.',
          ['', 'Schenk opens the window just far enough to borrow the tape, and listens right to the end.'],
          ['schenk', "Received tonight at ten past nine, dated tomorrow. Those times don't agree. That's evidence."],
          ['schenk', "The music isn't."],
        ],
      },
      {
        id: 'sk_nachweis', text: 'Show him the maintenance certificate', prio: 10, until: 'd_nachweis', if: { all: ['C1', { has: 'nachweis' }] },
        effects: [{ set: 'd_nachweis' }],
        lines: [
          'The maintenance certificate. Department IV.',
          ['schenk', "A genuine 23-b. I haven't seen one since training."],
          ['schenk', 'Give me a moment.'],
        ],
      },
      {
        id: 'sk_uhr', text: "Your clock's stopped.", prio: 5,
        lines: ["Your clock's stopped.", ['schenk', 'Since 23:45.'], 'What happened at 23:45?', ['schenk', 'It stopped.'], ['schenk', "I reported it as a time discrepancy. That's enough to count as grounds for maintenance."]],
      },
      {
        id: 'sk_faehre', text: 'Who got off the ferry?', prio: 4,
        lines: ['Who got off the Henriette?', ['schenk', 'Nobody. She tied up at 22:35. I watched the ramp. It was very orderly.'], 'There are forty-one people on the list.', ['schenk', 'On the list, yes.']],
      },
      {
        id: 'sk_nacht', text: 'Quiet night otherwise?', prio: 1,
        lines: ['Quiet night otherwise?', ['schenk', "There was a light in the lighthouse earlier. Then there wasn't, for a bit. Then there was again."], 'Did you go and look?', ['schenk', "I haven't got a maintenance certificate."]],
      },
    ],
  },
  {
    npc: 'mara',
    greet: ['Mara?', ['mara', 'Yes. Keep it short, if you can.']],
    again: [['mara', "I'm listening."]],
    topics: [
      { id: 'ma_paket', text: 'What about the parcel?', prio: 5, if: 'p_paket',
        lines: ['What about the parcel?', ['mara', "Two addresses, neither of them right. Nine years I've been delivering. I'm not going to start taking things back tonight."]] },
      { id: 'ma_oeffnen', text: "Why don't you open it?", prio: 3, if: 'p_paket',
        lines: ["Why don't you just open it?", ['mara', "Because then everyone would know what's in it. And nobody would know where it belongs."]] },
      { id: 'ma_nacht', text: 'Do you always work nights?', prio: 1,
        lines: ['Do you always work nights?', ['mara', "People are home at night. They just don't open the door."]] },
      { id: 'ma_ende', text: 'What do you think is in the lighthouse?', prio: 6, if: { all: ['D', '!e_ankunft'] },
        lines: ['What do you think is in the lighthouse?', ['mara', 'A recipient. I hope.']] },
    ],
  },
  {
    npc: 'bodo',
    greet: ['Bodo?', ['bodo', 'Present.']],
    again: [['bodo', 'At your service. Officially, no longer. But still.']],
    topics: [
      { id: 'bo_warten', text: 'What are you waiting for out here?', prio: 5, until: 'P',
        lines: ['What are you waiting for out here?', ['bodo', 'Tomorrow. I had an appointment at eight.'], 'What about?', ['bodo', "According to my file I've resigned. I retired in June, so I'd rather like to know what from."]] },
      { id: 'bo_morgen', text: 'Can you just cancel a day?', prio: 4,
        lines: ['Can anyone actually cancel a day?', ['bodo', 'Half of one, in 1978. Because of the snow. But there was a hearing first.']] },
      { id: 'bo_stempel', text: 'Do you know about stamps?', prio: 6, if: 'a_etikett', until: 'A2',
        lines: ['Do you know about stamps?', ['bodo', 'Shape, rim, code. In that order they lie the least.']] },
      { id: 'bo_abteilung', text: 'What was Department IV?', prio: 6, if: 'A2',
        lines: ['What was Department IV?', ['bodo', 'Navigation aids. Buoys, lamps, the lighthouse. Formerly “Old Pier”. There were three of us, and we were never in the dark.']] },
      { id: 'bo_ordnung', text: 'Do you miss the office?', prio: 1,
        lines: ['Do you miss the office?', ['bodo', 'Only on weekdays.']] },
    ],
  },
  {
    npc: 'ada',
    greet: ['Ada?', ['ada', "Go ahead, I'm not soldering just now."]],
    again: [['ada', 'Hm?']],
    topics: [
      { id: 'ad_signal', text: 'What exactly did you hear?', prio: 6, until: 'B2',
        lines: ['What exactly did you hear?', ['ada', 'Three groups, cleanly sent. Sender, day, message.'], ['ada', 'My receiver says Friday. My calendar says Thursday. One of them is new here.']] },
      { id: 'ad_band', text: 'What does the tape prove?', prio: 6, if: 'B2',
        lines: ['What does the tape prove?', ['ada', "That something was reported as transferred at 21:10. I don't know what."], ['ada', 'I do know the message was here before the date it claims.']] },
      { id: 'ad_turm', text: 'Could the signal come from the lighthouse?', prio: 4,
        lines: ['Could the signal come from the lighthouse?', ['ada', "The direction's right. But nobody's worked there for years."], ['ada', "Or nobody who'd admit it."]] },
      { id: 'ad_schlaf', text: 'Do you ever sleep?', prio: 1,
        lines: ['Do you ever sleep?', ['ada', 'Between two frequencies.']] },
    ],
  },
];
