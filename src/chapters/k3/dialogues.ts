import type { Dialogue, Line } from '../../core/types';

/** Mara und Bodo. Wird durch Geben und durch Reden erreicht. */
export const schluss: Line[] = [
  ['mara', 'So this parcel is for whoever looks after case 41/78. That was your department, Bodo, so it’s for you.'],
  ['bodo', 'It was my department. Yes.'],
  ['mara', 'Then sign here, and it’s delivered.'],
  ['', 'Bodo takes the pen and puts it to the receipt. Then he lifts it off again.'],
  ['bodo', 'I can’t. There’s a letter at the Town Hall that says I’ve resigned, and until it’s withdrawn I’m nobody’s custodian.'],
  ['mara', 'You never wrote that letter. And there are four of us in the bottom of a ship at one in the morning, so who’s going to notice?'],
  ['bodo', 'I am.'],
  ['mara', 'Nine years I’ve been doing this. Most people sign without even looking.'],
  ['bodo', 'And you’ve carried that parcel around all night without looking inside. You could have.'],
  ['mara', 'No. I don’t make exceptions for myself.'],
  ['bodo', 'Then you understand me.'],
  ['bodo', 'They turned forty-one crates into people, on paper. And they turned me into an empty chair.'],
  ['', 'Mara puts the parcel back in her bag, more carefully than usual.'],
  ['mara', 'It’s delivered when the right person signs for it. So I’ll keep it until you’re allowed to be him again.'],
  ['bodo', 'That may take a while.'],
  ['mara', 'Then we start with what we can prove. The crates went to the Fish Hall, bay E-7.'],
  ['mara', 'Come on. Let’s see what somebody’s been shipping for fifteen years. To the Fish Hall.'],
];

export const dialogues: Dialogue[] = [
  // ---------------------------------------------------------------- Boysen auf der Brücke
  {
    npc: 'boysen',
    greet: ['Are you the captain of this ferry?', ['boysen', 'Swantje Boysen, captain of the Henriette for fifteen years! Come in and shut the door, there’s a draught!']],
    again: [['boysen', 'Back again? What have you found out?']],
    topics: [
      {
        id: 'bs_ankunft', text: 'Why do you say you’re still at sea?', prio: 10, until: 'a_frage',
        effects: [{ set: 'a_frage' }],
        lines: [
          'Your ship’s tied up at the pier. Why do you say you’re still at sea?',
          ['boysen', 'Because the Harbour Office radioed me a new arrival time: 00:35! Until then I may not go ashore, and I may not answer questions!'],
          'But it’s already past one in the morning.',
          ['boysen', 'Not on the official clock! That went from 23:59 to 24:00, so 00:35 never came, and it never will!'],
          'So they’ve given you a time that doesn’t exist, and you have to keep quiet. How can a ship arrive anyway?',
          ['boysen', 'It’s in the Harbour Regulations, on the board down on the pier! Read it for me, I’m not allowed off the ship!'],
        ],
      },
      {
        id: 'bs_kalender', text: 'Have you got any tide tables?', prio: 8, until: 'a_kalender',
        if: { all: ['a_ordnung', { any: [{ mode: 'standard' }, { is: 'mara' }, { is: 'ada' }] }] },
        lines: ['The regulations say the tide can prove a time. Have you got any tide tables?', ['boysen', 'This year’s are down in the lounge, in the rack with the brochures! Let Bodo have them, he’s the one who can read them!']],
      },
      {
        id: 'bs_kalender_kurz', text: 'Have you got any tide tables?', prio: 8, until: 'a_kalender',
        if: { all: ['a_ordnung', { is: 'bodo' }, { mode: 'entspannt' }] },
        effects: [{ set: 'a_kalender' }, { gain: 'k3-tidenkalender', who: 'bodo' }],
        lines: ['The regulations say the tide can prove a time. Have you got any tide tables?', ['boysen', 'Here, take mine! And have a look at the mooring post by the bow, I left some paint on it!']],
      },
      {
        id: 'bs_auf', text: 'We’ve worked it out.', prio: 12, until: 'D', if: { all: ['A', 'L', 'S'] },
        effects: [{ set: 'D' }],
        lines: [
          'You tied up at 22:35. Your forty-one passengers paid the fare for crates, and at 22:50 somebody started unloading them.',
          ['boysen', 'Yes! For fifteen years I’ve been waiting for somebody to work that out!'],
          'Why didn’t you just tell us?',
          ['boysen', 'Because the Harbour Office’s papers say “passengers”, and I may not contradict them! But if you say it first, I may confirm it!'],
          ['', 'She pulls a lever. Below, in the lounge, the bolt on the green door springs back.'],
          ['boysen', 'That’s the door to the hold, where they stood! Go down and see for yourselves, I’ll bring the lamp!'],
        ],
      },
      {
        id: 'bs_laderaum', text: 'Can we see the hold?', prio: 7, until: 'D', if: { all: ['A', { any: ['!L', '!S'] }] },
        lines: [
          'You’ve arrived now, so you can talk. Can we see the hold?',
          ['boysen', 'Gladly, but I may only confirm things, not tell them! So you tell me two things first!'],
          'Which two?',
          ['boysen', 'Who travelled with me, and when the ship was emptied! The passenger list is in the lounge, and my instruments are right here!'],
        ],
      },
      {
        id: 'bs_passagiere', text: 'Where are your forty-one passengers?', prio: 6, if: '!A',
        lines: ['There are forty-one names on your list. Where are they all?', ['boysen', 'I can’t answer that! I haven’t arrived yet!'], ['', 'She points down towards the lounge, where the list hangs. Then she looks out of the window and whistles.'], 'She can’t say it. But she wants us to read that list.'],
      },
      {
        id: 'bs_passagiere_da', text: 'Where are your forty-one passengers?', prio: 6, if: 'A', until: 'D',
        lines: [
          'There are forty-one names on your list. Where are they all?',
          ['boysen', 'Gone ashore, all forty-one items! Lovely quiet crossing, not one of them was seasick!'],
          'Items?',
          ['boysen', 'Did I say items? Compare those names with my chart, and look at what they paid!'],
        ],
      },
      {
        id: 'bs_paket', text: 'Do you recognise this parcel?', prio: 5, if: { is: 'mara' }, until: 'D',
        lines: [
          'Somebody left this parcel in Harbour Square tonight. It’s tied with a sailor’s knot, so do you recognise it?',
          ['', 'She looks at the knot and grins so widely that her scarf slips.'],
          ['boysen', 'I might! But the cargo comes first, and then the post, or you won’t understand why it matters!'],
        ],
      },
      {
        id: 'bs_klee', text: 'Have we met?', prio: 5, if: { is: 'bodo' },
        lines: [
          'You look familiar, Captain. Have we met?',
          ['boysen', 'Bodo Klee, from Department IV, Navigation Aids! In 1971 you got me a new lamp for the fairway buoy, in three days!'],
          ['bodo', 'Four days. There was a public holiday in between.'],
          ['boysen', 'And now they say you’ve resigned and left a delivery unfinished! You don’t even walk on the grass!'],
          ['bodo', 'I didn’t resign, either. That’s one of the things we’re here to put right.'],
        ],
      },
      {
        id: 'bs_lot', text: 'What’s wrong with your echo sounder?', prio: 5, if: { is: 'ada' }, until: 's_echo',
        lines: ['Your echo sounder shows nothing but snow. What’s wrong with it?', ['boysen', 'Nothing! It’s set for the open sea, and we’re in harbour! How deep it is here is written on a sign on the quay!'], 'So the range is too big. That I can fix.'],
      },
      {
        id: 'bs_jahre', text: 'How often do you carry passengers like these?', prio: 2,
        lines: ['Is it always this quiet on board?', ['boysen', 'Once a year, every November, I’m fully booked! Always forty-one, always the same names, for fifteen years!'], 'Fifteen years ago was 1978. That’s when delivery 41/78 went missing.'],
      },
    ],
  },
  // ---------------------------------------------------------------- Boysen im Laderaum
  {
    npc: 'kapitaenin',
    greet: [['boysen', 'This is where they stood, all forty-one of them! Tell me what you find, and I’ll confirm it!']],
    again: [['boysen', 'Found something? Then tell me!']],
    topics: [
      {
        id: 'bl_paket', text: 'Who’s this parcel for?', prio: 12, until: 'z_absender', if: { all: ['z_block', { is: 'mara' }] },
        effects: [{ set: 'z_absender' }, { goto: 'k3-laderaum', who: 'all' }],
        lines: [
          'You said cargo first, then the post. We’ve done the cargo, so who’s this parcel for?',
          ['boysen', 'I packed it myself! I couldn’t go ashore, so tonight I put it in the crane frame, on top of the last crates!'],
          ['mara', 'So you’re the sender. And who should have got it?'],
          ['boysen', 'The person responsible for case 41/78, at Department IV, Old Pier 4! That’s what I wrote on it, before somebody crossed it out!'],
          ['mara', 'What’s in it?'],
          ['boysen', 'He’ll know that when he’s signed for it. Until then it’s sealed post.'],
          ['', 'Mara looks at the label, and then at Bodo. Case 41/78 was his.'],
          ['ada', 'I’ll go and look at that pump again. You two talk.'],
        ],
      },
      {
        id: 'bl_paket_andere', text: 'Who’s Mara’s parcel for?', prio: 9, until: 'z_absender', if: { all: ['z_block', { any: [{ is: 'bodo' }, { is: 'ada' }] }] },
        lines: ['You know something about Mara’s parcel. Who’s it for?', ['boysen', 'I’ll tell the one who’s delivering it! Mara should ask me herself!']],
      },
      {
        id: 'bl_pumpe', text: 'How do you get the water out of here?', prio: 9, until: 'z_pumpe', if: { all: ['!z_kran', { mode: 'standard' }] },
        lines: ['There’s water all over the floor. How do you get it out?', ['boysen', 'With the pump! But the crank sticks every year, and I’ve never moved it with my bare hands either!'], 'So what do you do?', ['boysen', 'I go up on the pier and borrow something long! Tonight I couldn’t, I hadn’t arrived!']],
      },
      {
        id: 'bl_pumpe_kurz', text: 'How do you get the water out of here?', prio: 9, until: 'z_pumpe', if: { all: ['!z_kran', { mode: 'entspannt' }] },
        lines: ['There’s water all over the floor. How do you get it out?', ['boysen', 'With the pump! The crank’s too short, so I slip the drawbar of the luggage cart over it!'], 'The cart up on the pier?', ['boysen', 'That one! The bar’s hollow, it fits like a glove!']],
      },
      {
        id: 'bl_gewusst', text: 'Why did you never report this?', prio: 7, if: 'z_kran',
        lines: [
          'You’ve carried crates with people’s names for fifteen years. Why did you never report it?',
          ['boysen', 'I did, every single year! The answer was always the same form: “Passengers received, no objections”!'],
          'So nobody at the Harbour Office wanted to know.',
          ['boysen', 'One person did, very much! He wanted to know whether I’d told anybody else!'],
        ],
      },
      {
        id: 'bl_kisten', text: 'What’s in the crates?', prio: 5, if: 'z_kran',
        lines: ['What was in those crates?', ['boysen', 'I don’t know! They come aboard sealed, and a captain doesn’t open sealed freight!'], 'Then we’ll have to find the crates themselves.'],
      },
      {
        id: 'bl_bestaetigung', text: 'Will you confirm the delivery?', prio: 8, if: { all: ['z_block', { is: 'bodo' }] },
        lines: [
          'The order that cancels Friday needs your confirmation that delivery 41/78 has arrived. Did you give it?',
          ['boysen', 'They sent me one ready to sign: “Delivered in full, no objections”! I sent it back!'],
          ['bodo', 'What would you be willing to sign?'],
          ['boysen', 'Only what’s true: forty-one crates, off my ship at 22:50, to the Fish Hall! Nobody has delivered anything!'],
          ['bodo', 'Then the order has a hole in it. A storage slip comes in three copies, though, so who has the ship’s copy?'],
          ['boysen', 'Ask me that again, Klee, on the day you’re allowed to sign for it.'],
          ['', 'It’s the first thing she’s said quietly.'],
        ],
      },
      {
        id: 'bl_land', text: 'You’ve arrived. Why are you still on board?', prio: 2,
        lines: ['You’ve arrived now. Don’t you want to go ashore?', ['boysen', 'In a minute! I’ve waited hours to arrive, so let me enjoy it!']],
      },
      {
        id: 'bl_kran', text: 'Who unloaded the crates?', prio: 4,
        lines: ['Who worked the crane tonight?', ['boysen', 'A man in a hat! He said good evening, unloaded forty-one crates and said good evening again!'], 'Did you know him?', ['boysen', 'It was dark and he kept the hat on! But he knew exactly where everything stood!']],
      },
    ],
  },
  // ---------------------------------------------------------------- Die drei untereinander
  {
    npc: 'mara',
    greet: ['Mara?', ['mara', 'I’m here. What have you got?']],
    again: [['mara', 'Yes?']],
    topics: [
      { id: 'ma3_unheimlich', text: 'What do you think happened to the passengers?', prio: 5, until: 'l_namen',
        lines: ['Forty-one names and nobody got off. What do you think happened to them?', ['mara', 'I don’t know, and I don’t like it. I want that passenger list from the lounge, and then I want to know who these people are.']] },
      { id: 'ma3_grete', text: 'So who is Greta Barrel?', prio: 6, if: 'l_namen', until: 'D',
        lines: ['So who is Greta Barrel, if she isn’t a passenger?', ['mara', 'A green buoy outside the harbour. Somebody took forty-one names off a sea chart, because the list had to be filled in.'], ['mara', 'I was really worried about her.']] },
      { id: 'ma3_paket', text: 'Why don’t you open the parcel?', prio: 3, until: 'z_absender',
        lines: ['The parcel might explain everything. Why don’t you just open it?', ['mara', 'Because it isn’t mine. If I open one, nobody in this town can trust me with the next.']] },
      { id: 'ma3_nacht', text: 'Will you still catch your bus?', prio: 1,
        lines: ['You wanted to be on the bus at ten past nine. Will you still catch it?', ['mara', 'Only if there’s a Friday for it to leave on. That’s why I’m standing on a ferry at one in the morning.']] },
    ],
  },
  {
    npc: 'bodo',
    greet: ['Bodo?', ['bodo', 'Yes. I was just going through it all again in my head.']],
    again: [['bodo', 'What can I do?']],
    topics: [
      { id: 'bo3_uebergabe', text: 'This parcel is for you. Sign here.', prio: 12, until: 'E', if: { all: ['z_absender', { is: 'mara' }, { in: 'k3-laderaum' }] },
        effects: [{ set: 'E' }], lines: schluss },
      { id: 'bo3_sache', text: 'Remind me what we need from this ship.', prio: 6, until: 'z_block',
        lines: ['Remind me. What do we need from this ship?', ['bodo', 'The order that cancels Friday claims that delivery 41/78 is complete. Only the ship can confirm that, so we ask what she really brought.']] },
      { id: 'bo3_ruecktritt', text: 'Are you all right, about that letter?', prio: 5, until: 'E',
        lines: ['There’s a letter that says you’ve resigned, with your name forged on it. Are you all right?', ['bodo', 'I read it three times, looking for a mistake. Whoever wrote it knew exactly how I write, and that hurts more than the forgery.']] },
      { id: 'bo3_ankommen', text: 'Can they really stop a ship arriving?', prio: 5, if: 'a_frage', until: 'A',
        lines: ['Can the Harbour Office really stop a ship from arriving?', ['bodo', 'It can’t forbid it. But it gave her a time that never comes, and that keeps the captain quiet just as well.'], ['bodo', 'So we prove when she really arrived, and have it announced.']] },
      { id: 'bo3_see', text: 'Do you like boats?', prio: 1,
        lines: ['All those years in Navigation Aids. You must like boats.', ['bodo', 'I like them very much, as long as they’re tied up.']] },
    ],
  },
  {
    npc: 'ada',
    greet: ['Ada?', ['ada', 'Listening. To you, and to the generator.']],
    again: [['ada', 'Hm?']],
    topics: [
      { id: 'ad3_schiff', text: 'How can we find out when the ship was unloaded?', prio: 6, until: 'S',
        lines: ['The captain won’t say when the ship was unloaded. Can we find out without her?', ['ada', 'The ship recorded it herself. The echo sounder in the wheelhouse and the hatch motor in the lounge both write on paper strips.'], ['ada', 'One strip could be wrong. If I can read the two together, I’ll believe it.']] },
      { id: 'ad3_leicht', text: 'How does a strip of paper prove cargo?', prio: 6, if: 'S', until: 'D',
        lines: ['How do you know it was cargo, and not people leaving?', ['ada', 'People walk off one by one, so the ship would rise slowly. She rose in five jumps of the same size, and that’s a crane.']] },
      { id: 'ad3_boysen', text: 'What do you think of the captain?', prio: 3, if: 'a_frage',
        lines: ['Do you believe the captain?', ['ada', 'She’s told us exactly what she isn’t allowed to say. That’s more honest than most answers I’ve had tonight.']] },
      { id: 'ad3_muede', text: 'Are you tired?', prio: 1,
        lines: ['It’s past one. Are you tired?', ['ada', 'Yes. But the signal I heard tonight said “transfer”, and I think we’re standing where it happened.']] },
    ],
  },
];
