import type { Dialogue } from '../../core/types';

export const dialogues: Dialogue[] = [
  {
    npc: 'matthes',
    greet: [['matthes', 'What is it now? I’ve got a counter to clear before I can go home.'], 'We’ve got a few questions about the crates.', ['matthes', 'Ask, then. I can listen while I work.']],
    again: [['matthes', 'More questions? Go on, I’m listening.']],
    topics: [
      {
        id: 'mt_mappe', text: 'Are there any old freight slips for the crates?', prio: 9, until: 'c_auftrag', if: { all: [{ is: 'mara' }, { mode: 'standard' }, '!c_mappe'] },
        effects: [{ set: 'c_auftrag' }, { gain: 'k4-brot', who: 'mara' }],
        lines: [
          ['mara', 'Do these crates come often?'],
          ['matthes', 'Every November, for fifteen years. There’s a yellow freight slip each time, and I keep them all in a folder.'],
          ['mara', 'Can I see that folder? It might tell us where they’re really from.'],
          ['matthes', 'You can have it if you do something for me. You’re a courier, aren’t you?'],
          ['matthes', 'Take this herring roll to Dr. Quast, through the green door. Bring me his receipt, and the folder’s yours.'],
        ],
      },
      {
        id: 'mt_mappe_kurz', text: 'Are there any old freight slips for the crates?', prio: 9, until: 'c_mappe', if: { all: [{ is: 'mara' }, { mode: 'entspannt' }] },
        effects: [{ set: 'c_mappe' }, { lose: 'k4-brot' }, { lose: 'k4-quittung' }, { gain: 'k4-mappe', who: 'mara' }],
        lines: [
          ['mara', 'Do these crates come often?'],
          ['matthes', 'Every November, for fifteen years. There’s a yellow freight slip each time, and I keep them all.'],
          ['mara', 'Can I see them? They might tell us where the crates are really from.'],
          ['matthes', 'Here’s the folder. Hold the slips up to my lamp, they’re thin enough to see through.'],
        ],
      },
      {
        id: 'mt_brot', text: 'Where was that roll going again?', prio: 6, until: 'c_mappe', if: { all: ['c_auftrag', { is: 'mara' }, { mode: 'standard' }] },
        lines: ['Where was that roll going again?', ['matthes', 'To Dr. Quast in the Harbour Accounts, through the green door. Bring me his receipt and you’ll get the folder.']],
      },
      {
        id: 'mt_waage', text: 'May we use the scales?', prio: 8, until: 'a_waage', if: { all: [{ is: 'bodo' }, { mode: 'standard' }] },
        lines: [
          ['bodo', 'Might we use your scales? We’d like to weigh the three crates on the conveyor.'],
          ['matthes', 'Not without a piece of paper. Last year a tourist weighed himself on them and wanted a discount.'],
          ['bodo', 'What sort of paper would you need?'],
          ['matthes', 'Something official that says you’re allowed to handle measuring equipment. With a stamp.'],
        ],
      },
      {
        id: 'mt_waage_kurz', text: 'May we use the scales?', prio: 8, until: 'a_waage', if: { all: [{ is: 'bodo' }, { mode: 'entspannt' }] },
        effects: [{ set: 'a_waage' }],
        lines: [
          ['bodo', 'Might we use your scales for the three crates? I have a maintenance certificate for measuring equipment.'],
          ['matthes', 'Go ahead. The pointer’s been stuck since my father serviced them with a hammer, so use the brass weights.'],
        ],
      },
      {
        id: 'mt_luke', text: 'Please open the roof hatch.', prio: 10, until: 'd_luke', if: 'D',
        lines: ['Would you open the roof hatch, please? We need to bring crate 17 in with the crane.', ['matthes', 'In this rain? Then show me in writing that something’s wrong with those crates.']],
      },
      {
        id: 'mt_kisten', text: 'What do you know about the crates?', prio: 7, until: 'EIS',
        lines: [
          'What do you know about the crates?',
          ['matthes', 'They came in at five to eleven tonight, by crane, same as every November. The Harbour Office rents the space and pays on time.'],
          'And do you know what’s inside?',
          ['matthes', 'Lamps, it says on the label. I’ve never opened one, they’re sealed.'],
        ],
      },
      {
        id: 'mt_quast', text: 'Who’s in the Harbour Accounts?', prio: 6, until: 'EIS',
        lines: [
          'Who’s still in the Harbour Accounts at this hour?',
          ['matthes', 'Dr. Quast, the Head of the Harbour Office. He works here one night a year, and it’s always the night the crates come.'],
          ['matthes', 'If you want papers about the crates, ask him. He’s polite, and he answers if you ask properly.'],
        ],
      },
      {
        id: 'mt_kalt', text: 'Why is there water coming out of the cold store?', prio: 5, until: 'EIS',
        lines: ['Why is there water coming out of your cold store?', ['matthes', 'It’s defrosting. The Harbour Office wants that every year, right after the crates come, and nobody’s ever told me why.']],
      },
      {
        id: 'mt_gelb', text: 'Why are the freight slips yellow?', prio: 4,
        lines: [
          'Why are the freight slips yellow?',
          ['matthes', 'Every delivery has three copies. White is for the office, yellow is for my warehouse, and the third one I’ve never seen.'],
          'So who gets the third copy?',
          ['matthes', 'Somebody along the way, I suppose. It never came to me, so I never asked.'],
        ],
      },
      {
        id: 'mt_morgen', text: 'Are you open tomorrow?', prio: 1,
        lines: ['Are you open tomorrow?', ['matthes', 'Tomorrow’s been cancelled, so I don’t know. The fish won’t wait for the Town Hall to make up its mind.']],
      },
      {
        id: 'mt_eis', text: 'How long have you been selling the Harbour Office ice?', prio: 9, if: 'EIS',
        lines: [
          'How long have you been selling the Harbour Office ice?',
          ['matthes', 'Since 1979. Forty-one blocks every November, and my order book always has the same signature, with a loop on the Q.'],
          ['matthes', 'They said it was for cooling. I never asked what.'],
        ],
      },
    ],
  },
  {
    npc: 'quast',
    greet: [['', 'He stands up, buttons his jacket and sits down again.'], ['quast', 'How can one be of help?'], 'We’re here about the forty-one crates in the Fish Hall.', ['quast', 'Then questions may be asked. They will be answered, if they are put correctly.']],
    again: [['quast', 'Please. What else would you like to know about the crates?']],
    topics: [
      {
        id: 'qu_liste', text: 'Ask to inspect the files: freight manifest', prio: 10, until: 'a_liste', if: { all: [{ is: 'bodo' }, 'a_band'] },
        effects: [{ set: 'a_liste' }, { gain: 'k4-frachtliste', who: 'bodo' }],
        lines: [
          ['bodo', 'I should like to inspect the freight manifest for consignment 41/78.'],
          ['quast', 'With the correct case number, and politely. That is granted.'],
          ['bodo', 'Just like that?'],
          ['quast', 'Anybody may see it who asks for it. In fifteen years nobody has.'],
          ['', 'He passes the manifest across the desk. Forty-one lamps, each with its own weight.'],
        ],
      },
      {
        id: 'qu_kisten', text: 'What’s in the crates?', prio: 8, until: 'EIS',
        lines: ['What’s in the crates?', ['quast', 'Forty-one navigation-aid lamps, according to the manifest.'], 'And has anybody looked inside?', ['quast', 'That was never applied for.']],
      },
      {
        id: 'qu_karte', text: 'We need a driver card for the crane.', prio: 9, until: 'b_karte', if: { all: [{ is: 'ada' }, '!b_streifen', { mode: 'standard' }] },
        lines: [['ada', 'I’d like to read the crane recorder. For that I need a driver card.'], ['quast', 'The cards are in the cabinet on the wall. Number two may be borrowed.'], ['ada', 'Number one’s missing.'], ['quast', 'Number one is in use tonight.']],
      },
      {
        id: 'qu_freitag', text: 'Who cancelled Friday?', prio: 6, until: 'EIS',
        lines: ['Friday was cancelled because of these crates. Who decided that?', ['quast', 'It was decided.'], 'Yes, but by whom?', ['', 'He looks at his pencils and doesn’t answer.']],
      },
      {
        id: 'qu_spaet', text: 'Why are you still at work?', prio: 5, until: 'EIS',
        lines: ['It’s half past two in the morning. Why are you still at work?', ['quast', 'The crates come once a year. One stays until they have been put into storage.'], 'They were in storage by eleven.', ['quast', 'Then it has taken a little longer this year.']],
      },
      {
        id: 'qu_klee', text: 'My resignation is a mistake.', prio: 7, until: 'EIS', if: { is: 'bodo' },
        lines: [['bodo', 'Dr. Quast, the files say I resigned as custodian of case 41/78. I never did.'], ['quast', 'Your resignation was very much regretted, Mr Klee.'], ['bodo', 'I didn’t write it. So who did?'], ['quast', 'A signed letter was received. More is not known here.']],
      },
      {
        id: 'qu_foto', text: 'Who’s the young man in the photo?', prio: 4, until: 'EIS',
        lines: ['Who’s the young man in the photo behind you?', ['quast', 'That was my third day at work, in December 1978. The crates had just arrived.'], 'You look happy in it.', ['quast', 'It was taken at five to twelve. At five to twelve, yes.']],
      },
      {
        id: 'qu_brot', text: 'Did you like the herring?', prio: 2, if: { all: ['c_brot', { is: 'mara' }] },
        lines: ['Was the herring roll all right?', ['quast', 'It was eaten with gratitude. Please tell Mrs Matthes.']],
      },
      {
        id: 'qu_gewicht', text: 'Present the weighing record', prio: 10, until: 'q_gewicht', if: { all: [{ any: ['s_frei', 'q_ankunft'] }, { has: 'k4-protokoll' }] }, effects: [{ set: 'q_gewicht' }],
        lines: [['quast', 'Three crates, thirty-three kilos each. In all those years, that was never noticed.'], ['bodo', 'Because nobody ever weighed them.'], ['quast', 'No. Every November it was expected that somebody would.']],
      },
      {
        id: 'qu_kran', text: 'Present the crane strip', prio: 10, until: 'q_kran', if: { all: [{ any: ['s_frei', 'q_ankunft'] }, { has: 'k4-kranstreifen' }] }, effects: [{ set: 'q_kran' }],
        lines: [['quast', 'Card 1, at 24:50. The crate was supposed to be dropped into the harbour.'], ['ada', 'But you left it hanging there.'], ['quast', 'It was looked at for a while. Then tea was made instead.']],
      },
      {
        id: 'qu_eis', text: 'Present the freight slip from 1978', prio: 10, until: 'q_eis', if: { has: 'k4-slip' }, effects: [{ set: 'q_eis' }],
        lines: [
          ['', 'The slip from crate 17 is lying on the desk, dry and legible. Quast reads it for a long time.'],
          ['quast', 'It was the third day at work. The handwriting was still neat.'], ['mara', 'It says “Entered by: H. Quast”. That’s you.'], ['quast', 'That is the name on it. Yes.'],
        ],
      },
      {
        id: 'qu_vermerk', text: 'Complete the handling note', prio: 11, until: 'E', if: 'Q', panel: 'k4-vermerk',
        lines: [['quast', 'Three sentences, three names. The stamps are on the desk, and a name may be used more than once.']],
      },
      {
        id: 'qu_warum', text: 'Why didn’t you let go of the crate?', prio: 8, if: 'q_kran', until: 'E',
        lines: ['Why didn’t you let go of the crate?', ['quast', 'It is the only crate left from the beginning. When it was hanging there, it could not be done.']],
      },
      {
        id: 'qu_tee', text: 'And now?', prio: 9, if: 'E',
        lines: ['What will you do now?', ['quast', 'Wait until morning, as I do every year. Please close the door gently.']],
      },
    ],
  },
  {
    npc: 'mara',
    greet: ['Mara?', ['mara', 'What is it? I want to know who resigned for Bodo, so I can finally hand over this parcel.']],
    again: [['mara', 'Go on.']],
    topics: [
      { id: 'ma4_paket', text: 'Can’t you just give Bodo the parcel?', prio: 5, lines: ['The parcel’s for Bodo, and he’s standing here. Can’t you just give it to him?', ['mara', 'It’s for the custodian of case 41/78, and on paper he’s resigned. If he signs now, anybody can say it was never delivered.']] },
      { id: 'ma4_kisten', text: 'What do you make of the crates?', prio: 4, until: 'EIS', lines: ['What do you make of the crates?', ['mara', 'They’ve got old numbers on new wood, and the same delivery comes every November. I’d ask Mrs Matthes for older papers.']] },
      { id: 'ma4_eis', text: 'So it’s ice.', prio: 6, if: 'EIS', lines: ['So there’s ice in there. No lamps.', ['mara', 'And somebody’s written “forty-one lamps” every year. The slip in the ice should tell us who.']] },
    ],
  },
  {
    npc: 'bodo',
    greet: ['Bodo?', ['bodo', 'Yes? I’d like to start with those three crates on the conveyor.']],
    again: [['bodo', 'Yes? What can I do?']],
    topics: [
      { id: 'bo4_78', text: 'Were you there in 1978?', prio: 5, until: 'EIS', lines: ['Were you there when the lamps came?', ['bodo', 'I was. I checked all forty-one crates for Department IV and put my seal on them, on 27 December 1978.'], ['bodo', 'After that the files said “in delivery”, and I believed the files. I never went to look.']] },
      { id: 'bo4_siegel', text: 'Can’t we just break one open?', prio: 4, until: 'EIS', lines: ['Can’t we just break one of the crates open?', ['bodo', 'These have this year’s Harbour Office seal, and only the person who put it on may break it. If one still had my own seal from 1978, I could open that.']] },
      { id: 'bo4_stift', text: 'What’s indelible pencil?', prio: 5, if: 'EIS', until: 's_frei', lines: ['What’s the matter with indelible pencil?', ['bodo', 'It can’t be rubbed out, so offices used it for everything. But if it lies in water, it turns violet and runs.']] },
      { id: 'bo4_quast', text: 'How well do you know Quast?', prio: 6, lines: ['How well do you know Quast?', ['bodo', 'We had offices next to each other for twelve years. He was always polite, and I’ve only just noticed that he never says “I”.']] },
    ],
  },
  {
    npc: 'ada',
    greet: ['Ada?', ['ada', 'Hm? I’m thinking about that cold store.']],
    again: [['ada', 'Yes?']],
    topics: [
      { id: 'ad4_kalt', text: 'Why would you keep lamps cold?', prio: 5, until: 'EIS', lines: ['Why would you keep lamps cold?', ['ada', 'You wouldn’t, they’d rust. Whatever’s in those crates has to stay cold, and I’d start with the temperature recorder in there.']] },
      { id: 'ad4_kran', text: 'Can you drive the crane?', prio: 6, until: 'd_kran', lines: ['Can you drive the crane?', ['ada', 'I’ve never driven one. But it’s three levers, and its recorder shows how it moved last time.']] },
      { id: 'ad4_eis', text: 'How do we get the slip out of the ice?', prio: 6, if: 'EIS', until: 's_frei', lines: ['How do we get the slip out of the ice?', ['ada', 'Warm it up, but let the water run off. Mrs Matthes’ fish lies on ice all day, and it isn’t swimming.']] },
    ],
  },
];
