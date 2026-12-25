import type { Dialogue } from '../../core/types';

export const dialogues: Dialogue[] = [
  {
    npc: 'matthes',
    greet: [['matthes', 'Make it quick. The fish isn’t getting any younger.'], 'We’ve only got a few questions.', ['matthes', 'Questions are free. Answers depend.']],
    again: [['matthes', 'Yes? I can work while you talk.']],
    topics: [
      {
        id: 'mt_mappe', text: 'Are there any old freight slips for the crates?', prio: 9, until: 'c_auftrag', if: { all: [{ is: 'mara' }, { mode: 'standard' }, '!c_mappe'] },
        effects: [{ set: 'c_auftrag' }, { gain: 'k4-brot', who: 'mara' }],
        lines: [
          ['mara', 'Do you get these crates often?'],
          ['matthes', 'Every November. I keep the yellow slips, fifteen years of them. The folder’s as thick as a halibut.'],
          ['mara', 'Can I see it?'],
          ['matthes', 'I don’t give things away. I trade. You’re from the courier service, aren’t you?'],
          ['matthes', 'Herring roll, no onions, for Dr. Quast in the Harbour Accounts. Bring me the receipt and you can have the folder.'],
        ],
      },
      {
        id: 'mt_mappe_kurz', text: 'Are there any old freight slips for the crates?', prio: 9, until: 'c_mappe', if: { all: [{ is: 'mara' }, { mode: 'entspannt' }] },
        effects: [{ set: 'c_mappe' }, { lose: 'k4-brot' }, { lose: 'k4-quittung' }, { gain: 'k4-mappe', who: 'mara' }],
        lines: [
          ['mara', 'Do you get these crates often?'],
          ['matthes', 'Every November, for fifteen years. I keep all the yellow slips.'],
          ['mara', 'Can I see them?'],
          ['matthes', 'I usually trade. But you look as if you’ve carried enough for one night. Here.'],
        ],
      },
      {
        id: 'mt_brot', text: 'Where was that roll going again?', prio: 6, until: 'c_mappe', if: { all: ['c_auftrag', { is: 'mara' }, { mode: 'standard' }] },
        lines: ['Where was that roll going again?', ['matthes', 'To Dr. Quast, through the green door. And back here with a receipt. Without a receipt it was a present, and I don’t do presents.']],
      },
      {
        id: 'mt_waage', text: 'May we use the scales?', prio: 8, until: 'a_waage', if: { all: [{ is: 'bodo' }, { mode: 'standard' }] },
        lines: [
          ['bodo', 'Might we use your scales?'],
          ['matthes', 'Nobody touches my scales without a piece of paper. Last year a tourist weighed himself. Then he wanted a discount.'],
          ['bodo', 'Which piece of paper would do?'],
          ['matthes', 'One from the authorities. Calibration, maintenance, anything with a stamp.'],
        ],
      },
      {
        id: 'mt_waage_kurz', text: 'May we use the scales?', prio: 8, until: 'a_waage', if: { all: [{ is: 'bodo' }, { mode: 'entspannt' }] },
        effects: [{ set: 'a_waage' }],
        lines: [
          ['bodo', 'Might we use your scales? I have a maintenance certificate.'],
          ['matthes', 'Department IV. My father was the last one to service those scales. With a hammer. Go ahead.'],
        ],
      },
      {
        id: 'mt_luke', text: 'Please open the roof hatch.', prio: 10, until: 'd_luke', if: 'D',
        lines: ['Would you open the roof hatch, please?', ['matthes', 'In this rain? Give me a reason that costs money. In writing, if you can.']],
      },
      {
        id: 'mt_kisten', text: 'What do you know about the crates?', prio: 7, until: 'EIS',
        lines: [
          'What do you know about the crates?',
          ['matthes', 'I can tell you when they came in: five to eleven. They come at night, they pay on time, they don’t smell. I’ve never had better customers.'],
          'And what’s inside?',
          ['matthes', 'It’s written on them. Lamps. I didn’t open them. I sell fish, I believe what it says on the label.'],
        ],
      },
      {
        id: 'mt_quast', text: 'Who’s in the Harbour Accounts?', prio: 6, until: 'EIS',
        lines: [
          'Who’s still in the Harbour Accounts at this hour?',
          ['matthes', 'Dr. Quast, the Head of the Harbour Office. He works here one night a year. It’s always the night the crates come.'],
          ['matthes', 'Nice man. Eats a roll, says thank you, looks out of the window. He used to look less tired doing it.'],
        ],
      },
      {
        id: 'mt_kalt', text: 'Why is there water coming out of the cold store?', prio: 5, until: 'EIS',
        lines: ['Why is there water coming out of your cold store?', ['matthes', 'Defrosting. Official instructions, every year, the day after the delivery. I move the fish to the front and keep my mouth shut.']],
      },
      {
        id: 'mt_gelb', text: 'Why are the freight slips yellow?', prio: 4,
        lines: [
          'Why are the freight slips yellow?',
          ['matthes', 'White for the office, yellow for the warehouse. There’s a third copy, too. I’ve never seen it.'],
          'So who’s got it?',
          ['matthes', 'I’ve got a hall full of fish. I don’t ask about missing paper.'],
        ],
      },
      {
        id: 'mt_morgen', text: 'Are you open tomorrow?', prio: 1,
        lines: ['Are you open tomorrow?', ['matthes', 'Tomorrow’s cancelled. What’s fresh today will be matured the day after. That’s two marks extra.']],
      },
      {
        id: 'mt_eis', text: 'How long have you been selling the Harbour Office ice?', prio: 9, if: 'EIS',
        lines: [
          'How long have you been selling the Harbour Office ice?',
          ['matthes', 'Since 1979. Forty-one blocks, every November. It’s always the same name in the order book, with a loop on the Q.'],
          ['matthes', 'I thought they had a party.'],
        ],
      },
    ],
  },
  {
    npc: 'quast',
    greet: [['', 'He stands up, buttons his jacket and sits down again.'], ['quast', 'Good evening. It is seldom that anybody knocks at this hour.'], 'We didn’t knock.', ['quast', 'That was noticed. It will be overlooked.']],
    again: [['quast', 'Please. One is listening.']],
    topics: [
      {
        id: 'qu_liste', text: 'Ask to inspect the files: freight manifest', prio: 10, until: 'a_liste', if: { all: [{ is: 'bodo' }, 'a_band'] },
        effects: [{ set: 'a_liste' }, { gain: 'k4-frachtliste', who: 'bodo' }],
        lines: [
          ['bodo', 'I should like to inspect the freight manifest for consignment 41/78.'],
          ['quast', 'In person, with the case number and a “please” in the tone. That is granted.'],
          ['bodo', 'Just like that?'],
          ['quast', 'If one is asked correctly, one answers. It’s just that nobody ever asked.'],
          ['', 'He passes a list across the desk. Forty-one lines, forty-one weights.'],
        ],
      },
      {
        id: 'qu_kisten', text: 'What’s in the crates?', prio: 8, until: 'EIS',
        lines: ['What’s in the crates?', ['quast', 'Navigation-aid lamps are being delivered.'], 'Since when?', ['quast', 'Continuously.']],
      },
      {
        id: 'qu_karte', text: 'We need a driver card for the crane.', prio: 9, until: 'b_karte', if: { all: [{ is: 'ada' }, '!b_streifen', { mode: 'standard' }] },
        lines: [['ada', 'I need a driver card for the crane.'], ['quast', 'The cards are in the cabinet. Number two has not been missed since 1989.'], ['ada', 'And number one?'], ['quast', 'That one is in use.']],
      },
      {
        id: 'qu_freitag', text: 'Who cancelled Friday?', prio: 6, until: 'EIS',
        lines: ['Who cancelled Friday?', ['quast', 'It was decided.'], 'By whom?', ['quast', 'It was decided.'], ['', 'He looks at his pencils as he says it.']],
      },
      {
        id: 'qu_spaet', text: 'Why are you still at work?', prio: 5, until: 'EIS',
        lines: ['Why are you still at work?', ['quast', 'Once a year one waits until everything has been put into storage. Then one goes home.'], 'And then you sleep?', ['quast', 'That is the intention.']],
      },
      {
        id: 'qu_klee', text: 'My resignation is a mistake.', prio: 7, until: 'EIS', if: { is: 'bodo' },
        lines: [['bodo', 'Dr. Quast, I never resigned from those files.'], ['quast', 'Your resignation was very much regretted, Mr Klee.'], ['bodo', 'By me as well. When I heard about it.'], ['quast', 'A friendly tone was chosen. Care was taken over that.']],
      },
      {
        id: 'qu_foto', text: 'Who’s the young man in the photo?', prio: 4, until: 'EIS',
        lines: ['Who’s the young man in the photo?', ['quast', 'That was taken on my third day at work. At five to twelve.'], 'You look happy.', ['quast', 'At five to twelve. Yes.']],
      },
      {
        id: 'qu_brot', text: 'Did you like the herring?', prio: 2, if: { all: ['c_brot', { is: 'mara' }] },
        lines: ['Did you like the herring?', ['quast', 'It was eaten with gratitude.']],
      },
      {
        id: 'qu_gewicht', text: 'Present the weighing record', prio: 10, until: 'q_gewicht', if: { all: ['EIS', { has: 'k4-protokoll' }] }, effects: [{ set: 'q_gewicht' }],
        lines: [['quast', 'Three times thirty-three kilos. That was never noticed.'], ['bodo', 'It was never weighed.'], ['quast', 'No. One reckoned with it every year.']],
      },
      {
        id: 'qu_kran', text: 'Present the crane strip', prio: 10, until: 'q_kran', if: { all: ['EIS', { has: 'k4-kranstreifen' }] }, effects: [{ set: 'q_kran' }],
        lines: [['quast', '24:50, card 1. The crate was supposed to be let go.'], ['ada', 'It wasn’t, though.'], ['quast', 'No. It was looked at for a while. Then tea was made.']],
      },
      {
        id: 'qu_eis', text: 'Put the block of ice on the desk', prio: 10, until: 'q_eis', if: { all: ['EIS', { has: 'k4-eisblock' }] }, effects: [{ set: 'q_eis' }],
        lines: [
          ['', 'The block of ice is standing on the desk pad. Quast puts a sheet of blotting paper under it. Then a second one.'],
          ['quast', 'The handwriting was neater in those days.'], ['mara', 'That’s your name.'], ['quast', 'A name has been entered. Yes.'],
        ],
      },
      {
        id: 'qu_vermerk', text: 'Complete the handling note', prio: 11, until: 'E', if: 'Q', panel: 'k4-vermerk',
        lines: [['quast', 'The stamps are ready. Any name may be used more than once.']],
      },
      {
        id: 'qu_warum', text: 'Why didn’t you let go of the crate?', prio: 8, if: 'q_kran', until: 'E',
        lines: ['Why didn’t you let go of the crate?', ['quast', 'It is the only one that has been there from the beginning. It would have seemed … impolite.']],
      },
      {
        id: 'qu_tee', text: 'And now?', prio: 9, if: 'E',
        lines: ['And now?', ['quast', 'Now one waits. That’s something I can do well.']],
      },
    ],
  },
  {
    npc: 'mara',
    greet: ['Mara?', ['mara', 'Quickly. My questions are freezing up.']],
    again: [['mara', 'I’m listening.']],
    topics: [
      { id: 'ma4_paket', text: 'Just give Bodo the parcel.', prio: 5, lines: ['Just give Bodo the parcel.', ['mara', 'It’s for the custodian of case 41/78. On paper he’s resigned. I don’t do nearly-correct deliveries.']] },
      { id: 'ma4_kisten', text: 'What do you make of the crates?', prio: 4, until: 'EIS', lines: ['What do you make of the crates?', ['mara', 'New wood with old numbers. If something arrives every year, it’s never arrived.']] },
      { id: 'ma4_eis', text: 'So it’s ice.', prio: 6, if: 'EIS', lines: ['So it’s ice.', ['mara', 'I’ve delivered empty envelopes before. Never one that melted.']] },
    ],
  },
  {
    npc: 'bodo',
    greet: ['Bodo?', ['bodo', 'Present. And slightly undercooled.']],
    again: [['bodo', 'Yes, please?']],
    topics: [
      { id: 'bo4_78', text: 'Were you there in 1978?', prio: 5, until: 'EIS', lines: ['Were you there when the lamps came?', ['bodo', 'I checked the crates and sealed them. Forty-one of them. Then it snowed, and then the afternoon was cancelled.'], ['bodo', 'I never asked again. There was no provision for it.']] },
      { id: 'bo4_siegel', text: 'Can’t we just break one open?', prio: 4, until: 'EIS', lines: ['Can’t we just break one of the crates open?', ['bodo', 'An official seal may only be broken by the person who put it on. I recognise my own. There aren’t any here.']] },
      { id: 'bo4_quast', text: 'How well do you know Quast?', prio: 6, lines: ['How well do you know Quast?', ['bodo', 'Twelve years, door to door. He never shouted at anybody. He never said “I”, either. I’ve only just noticed that.']] },
    ],
  },
  {
    npc: 'ada',
    greet: ['Ada?', ['ada', 'Keep your voice down. The compressor’s talking.']],
    again: [['ada', 'Hm?']],
    topics: [
      { id: 'ad4_kalt', text: 'Why would you keep lamps cold?', prio: 5, until: 'EIS', lines: ['Why would you keep lamps cold?', ['ada', 'You wouldn’t. Lamps like it dry. This is anything but dry.']] },
      { id: 'ad4_kran', text: 'Can you drive the crane?', prio: 6, until: 'd_kran', lines: ['Can you drive the crane?', ['ada', 'Three levers. I’ve insulted radios with more buttons than that.']] },
      { id: 'ad4_eis', text: 'Can we save the ice?', prio: 6, if: 'EIS', lines: ['Can we save the ice?', ['ada', 'The key to the cooling’s gone. And you can’t make a copy of ice. The weighing record’s dry, though. So’s the strip.']] },
    ],
  },
];
