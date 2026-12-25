import type { Dialogue, Line } from '../../core/types';

/** Mara und Bodo. Wird durch Geben und durch Reden erreicht. */
export const schluss: Line[] = [
  ['mara', 'To the custodian of case 41/78, former Department IV. That’s you.'],
  ['bodo', 'That was me.'],
  ['mara', 'Sign here.'],
  ['', 'Bodo takes the pen. He puts it to the paper. Then he takes it away again.'],
  ['bodo', 'I can’t. On paper I’ve resigned as custodian. If I accepted it, I’d be acting without authority.'],
  ['mara', 'We’re standing in the belly of a ship. It’s gone twenty-five o’clock. Who’s going to notice?'],
  ['bodo', 'I am.'],
  ['mara', 'I’ve been delivering for nine years. Most people sign without looking.'],
  ['mara', 'You could simply have signed.'],
  ['bodo', 'You could simply have opened it.'],
  ['mara', 'No. I don’t make exceptions for myself.'],
  ['bodo', 'Most people do.'],
  ['bodo', 'Forty-one crates were turned into people. And I was turned into an empty chair.'],
  ['', 'Mara puts the parcel back in her bag. More carefully than usual.'],
  ['mara', 'Courier’s rule three: it’s delivered when the right person signs. I’ll wait until you’re him again.'],
  ['bodo', 'That may take a while.'],
  ['mara', 'There’s plenty of Thursday left. Come on. We’ll start with the crates.'],
  ['mara', 'The Fish Hall, then.'],
];

export const dialogues: Dialogue[] = [
  // ---------------------------------------------------------------- Boysen auf der Brücke
  {
    npc: 'boysen',
    greet: [['boysen', 'Stop right there! There’s nobody here!'], 'We can see you.', ['boysen', 'Then look the other way! I’m still at sea!']],
    again: [['boysen', 'Well? Come in and shut the door, there’s a draught!']],
    topics: [
      {
        id: 'bs_ankunft', text: 'Why aren’t you allowed to talk?', prio: 10, until: 'a_frage',
        effects: [{ set: 'a_frage' }],
        lines: [
          'Why aren’t you allowed to talk?',
          ['boysen', 'Because I haven’t arrived! The Harbour Office radioed: arrival 00:35. No shore leave before that, and no answers!'],
          'It’s ten past twenty-five.',
          ['boysen', 'Exactly! After 23:59 we got 24:00. Nought-something never came. I’ve been waiting for hours for a time that isn’t happening!'],
          'So how does one arrive?',
          ['boysen', 'It’s in the Harbour Regulations, down on the pier! I can’t go and look. I’m not allowed off the ship!'],
        ],
      },
      {
        id: 'bs_kalender', text: 'Have you got any tide tables?', prio: 8, until: 'a_kalender',
        if: { all: ['a_ordnung', { any: [{ mode: 'standard' }, { is: 'mara' }, { is: 'ada' }] }] },
        lines: ['Have you got any tide tables?', ['boysen', 'In the lounge, in with the brochures! Nobody else reads them. Too exciting, the plot keeps going up and down!']],
      },
      {
        id: 'bs_kalender_kurz', text: 'Have you got any tide tables?', prio: 8, until: 'a_kalender',
        if: { all: ['a_ordnung', { is: 'bodo' }, { mode: 'entspannt' }] },
        effects: [{ set: 'a_kalender' }, { gain: 'k3-tidenkalender', who: 'bodo' }],
        lines: ['Have you got any tide tables?', ['boysen', 'Here! You didn’t get them from me, though. I’m not here!']],
      },
      {
        id: 'bs_auf', text: 'We’ve worked it out.', prio: 12, until: 'D', if: { all: ['A', 'L', 'S'] },
        effects: [{ set: 'D' }],
        lines: [
          'You arrived at 22:35. Your passengers travel as freight. And at 22:50 the ship started getting lighter.',
          ['boysen', 'Fifteen years! Fifteen years I’ve been waiting for somebody to do the sums!'],
          ['boysen', 'I’m not allowed to tell you anything. But I can confirm every word!'],
          ['', 'She throws a lever. Down in the lounge, a bolt springs open.'],
          ['boysen', 'The door’s open. Down to the hold, all three of you! I’ll just get my lamp!'],
        ],
      },
      {
        id: 'bs_laderaum', text: 'Can we go into the hold?', prio: 7, until: 'D', if: { all: ['A', { any: ['!L', '!S'] }] },
        lines: [
          'Can we go into the hold?',
          ['boysen', 'With pleasure! As soon as you tell me who travelled and when the ship was emptied!'],
          'But you know that.',
          ['boysen', 'Of course I know! I’m not allowed to tell you. Only to confirm!'],
        ],
      },
      {
        id: 'bs_passagiere', text: 'Where are your passengers?', prio: 6, if: '!A',
        lines: ['Where are your passengers?', ['boysen', 'What passengers? What ship?'], ['', 'Behind her, the ship’s horn sounds.'], ['boysen', 'That was the wind!']],
      },
      {
        id: 'bs_passagiere_da', text: 'Where are your passengers?', prio: 6, if: 'A', until: 'D',
        lines: [
          'Where are your passengers?',
          ['boysen', 'Forty-one items! Quiet lot. Nobody seasick, nobody at the window, nobody in the toilet!'],
          'Items?',
          ['boysen', 'Did I say items? I can’t discuss passengers. It’s confidential!'],
        ],
      },
      {
        id: 'bs_paket', text: 'Do you recognise this parcel?', prio: 5, if: { is: 'mara' }, until: 'D',
        lines: [
          'Do you recognise this parcel?',
          ['boysen', 'Never seen it!'],
          ['', 'She grins so widely that her scarf slips.'],
          ['boysen', 'Cargo first, then the post! Otherwise it all gets mixed up!'],
        ],
      },
      {
        id: 'bs_klee', text: 'Have we met?', prio: 5, if: { is: 'bodo' },
        lines: [
          'Have we met?',
          ['boysen', 'Klee! Department IV! You got me a lamp for the fairway buoy in 1971! In three days!'],
          ['bodo', 'Four. There was a public holiday in the middle.'],
          ['boysen', 'And now they say you’ve walked out on the old files. You! You don’t even walk on the grass!'],
        ],
      },
      {
        id: 'bs_lot', text: 'Your echo sounder’s been tampered with.', prio: 5, if: { is: 'ada' }, until: 's_echo',
        lines: ['Your echo sounder’s been tampered with.', ['boysen', 'It’s like that after every clean! Set it however you need it. The depth’s on a sign down on the quay!']],
      },
      {
        id: 'bs_jahre', text: 'Have you been on this route long?', prio: 2,
        lines: ['Have you been on this route long?', ['boysen', 'Fifteen years! Once a year I’m fully booked. Always in November!'], 'And the rest of the time?', ['boysen', 'The rest of the time I carry people. They’re noisier!']],
      },
    ],
  },
  // ---------------------------------------------------------------- Boysen im Laderaum
  {
    npc: 'kapitaenin',
    greet: [['boysen', 'Right! Nobody’ll disturb us down here. You ask, I’ll confirm!']],
    again: [['boysen', 'Go on! I’ve got fifteen years saved up!']],
    topics: [
      {
        id: 'bl_paket', text: 'Who’s this parcel for?', prio: 12, until: 'z_absender', if: { all: ['z_block', { is: 'mara' }] },
        effects: [{ set: 'z_absender' }, { goto: 'k3-laderaum', who: 'all' }],
        lines: [
          'Now the post. Who’s this parcel for?',
          ['boysen', 'I packed that myself! I couldn’t leave the ship, so it went ashore with the crane tonight, in the last compartment!'],
          ['mara', 'And who’s supposed to get it?'],
          ['boysen', 'Whoever looks after case 41/78, Department IV, Old Pier 4. In person! That’s what I wrote on it, until somebody crossed it out!'],
          ['mara', 'What’s in it?'],
          ['boysen', 'The recipient will know once he’s signed for it. Until then it’s cargo.'],
          ['', 'For the first time, it’s quiet in the hold. They all look at Bodo.'],
          ['ada', 'I’m going to have a look at the pump. A very close look.'],
        ],
      },
      {
        id: 'bl_paket_andere', text: 'Who’s the parcel for?', prio: 9, until: 'z_absender', if: { all: ['z_block', { any: [{ is: 'bodo' }, { is: 'ada' }] }] },
        lines: ['Who’s the parcel for?', ['boysen', 'I’ll tell the one who’s delivering it! Mara, come over here!']],
      },
      {
        id: 'bl_gewusst', text: 'You’ve known all along.', prio: 7, if: 'z_kran',
        lines: [
          'You’ve known all along.',
          ['boysen', 'Fifteen years! Forty-one crates every November, each with a name and a ticket!'],
          'And you never said anything?',
          ['boysen', 'On paper they’re passengers. I’m not allowed to contradict the paper. But nobody’s ever stopped me writing them seat cards!'],
        ],
      },
      {
        id: 'bl_kisten', text: 'What’s in the crates?', prio: 5, if: 'z_kran',
        lines: ['What’s in the crates?', ['boysen', 'I can tell you where they went! I can’t tell you what’s inside a sealed crate. Never asked!']],
      },
      {
        id: 'bl_bestaetigung', text: 'Did you confirm the delivery?', prio: 8, if: { all: ['z_block', { is: 'bodo' }] },
        lines: [
          'Did you confirm delivery 41/78?',
          ['boysen', '“Delivered in full, no objections”? That’s what they wanted! I only confirm what’s true: off my ship at 22:50. Nothing else!'],
          ['bodo', 'A storage slip comes in three copies.'],
          ['boysen', 'Klee. Ask me that again when you can sign for it.'],
          ['', 'It’s the first thing she’s said quietly.'],
        ],
      },
      {
        id: 'bl_land', text: 'Don’t you want to go ashore at last?', prio: 2,
        lines: ['Don’t you want to go ashore at last?', ['boysen', 'I’ve only just arrived! Let me enjoy it for a minute!']],
      },
      {
        id: 'bl_kran', text: 'Who worked the crane?', prio: 4,
        lines: ['Who worked the crane?', ['boysen', 'A man in a hat. Said good evening, unloaded, said good evening. Very polite! I didn’t like it one bit!']],
      },
    ],
  },
  // ---------------------------------------------------------------- Die drei untereinander
  {
    npc: 'mara',
    greet: ['Mara?', ['mara', 'Yes. Keep it down, or somebody’ll ask to see my seat card.']],
    again: [['mara', 'I’m listening.']],
    topics: [
      { id: 'ma3_unheimlich', text: 'Does this place give you the creeps too?', prio: 5, until: 'l_namen',
        lines: ['Does this place give you the creeps too?', ['mara', 'Forty-one people, no luggage. I worry about anybody who travels with only a toothbrush. This lot haven’t even got that.']] },
      { id: 'ma3_grete', text: 'What about Greta Barrel?', prio: 6, if: 'l_namen', until: 'D',
        lines: ['What about Greta Barrel?', ['mara', 'Green, stocky, lives just outside the harbour entrance. I’ve waved to her.']] },
      { id: 'ma3_paket', text: 'Why don’t you just open it?', prio: 3, until: 'z_absender',
        lines: ['Why don’t you just open the parcel?', ['mara', 'Courier’s rule two. I haven’t got many rules. They have to last.']] },
      { id: 'ma3_nacht', text: 'How long have you been up?', prio: 1,
        lines: ['How long have you been up?', ['mara', 'Since yesterday. And yesterday’s today. Best not to ask.']] },
    ],
  },
  {
    npc: 'bodo',
    greet: ['Bodo?', ['bodo', 'Present. Unlike forty-one others.']],
    again: [['bodo', 'Yes, please?']],
    topics: [
      { id: 'bo3_uebergabe', text: 'Sign here.', prio: 12, until: 'E', if: { all: ['z_absender', { is: 'mara' }, { in: 'k3-laderaum' }] },
        effects: [{ set: 'E' }], lines: schluss },
      { id: 'bo3_sache', text: 'What does the notice still need?', prio: 6, until: 'z_block',
        lines: ['What does the cancellation notice still need?', ['bodo', 'Confirmation from the ship. Without that, delivery 41/78 is only a claim with a case number.']] },
      { id: 'bo3_ruecktritt', text: 'What do you make of your resignation?', prio: 5, until: 'E',
        lines: ['What do you make of your resignation?', ['bodo', 'I’ve read it three times. There isn’t a single mistake in it. That’s what hurts.']] },
      { id: 'bo3_ankommen', text: 'Can’t a ship simply arrive?', prio: 5, if: 'a_frage', until: 'A',
        lines: ['Can you forbid a ship to arrive?', ['bodo', 'No. You can only give her a time that doesn’t exist. It’s more elegant. And worse.']] },
      { id: 'bo3_see', text: 'Do you like boats?', prio: 1,
        lines: ['Do you like boats?', ['bodo', 'At the quay, very much.']] },
    ],
  },
  {
    npc: 'ada',
    greet: ['Ada?', ['ada', 'Here. The ship hums at 50 hertz, if you’re interested.']],
    again: [['ada', 'Hm?']],
    topics: [
      { id: 'ad3_schiff', text: 'What does the ship say?', prio: 6, until: 'S',
        lines: ['What does the ship say?', ['ada', 'People forget. Machines write it down. Echo sounder, hatch, engine. Three recorders, and they’ve never compared notes.']] },
      { id: 'ad3_leicht', text: 'How does a ship get lighter?', prio: 6, if: 'S', until: 'D',
        lines: ['How does a ship get lighter?', ['ada', 'You take something out. Passengers leave one at a time. This went in steps.']] },
      { id: 'ad3_boysen', text: 'What do you think of the captain?', prio: 3, if: 'a_frage',
        lines: ['What do you think of the captain?', ['ada', 'Volume’s too high. Clean signal, though.']] },
      { id: 'ad3_muede', text: 'Are you tired?', prio: 1,
        lines: ['Are you tired?', ['ada', 'I’ll find out tomorrow. So not for a while.']] },
    ],
  },
];
