import type { Dialogue } from '../core/types';

export const dialogues: Dialogue[] = [
  {
    npc: 'tidemann',
    greet: [
      ['tidemann', "Good evening. The office is open, but the counter is closed. We're reviewing our opening hours tonight."],
      "Then may we ask you something all the same? It's about a parcel.",
      ['tidemann', 'You may ask. I just may not hand anything out until I know what day it is.'],
    ],
    again: [['tidemann', 'Yes? What else would you like to know?']],
    topics: [
      {
        id: 'tm_stempel', text: 'Who uses the NZ 4 stamp?', prio: 9, until: 'A2',
        if: { all: ['A1', { is: 'bodo' }, { any: ['a_stempel', { mode: 'entspannt' }] }] },
        effects: [{ set: 'A2' }],
        lines: [
          ['bodo', "Our parcel has an NZ 4 stamp, and so does this entry in your register. Whose stamp is that?"],
          ['tidemann', "It means “delivered later”. Only Department IV used it, navigation aids. That was your department, Mr Klee."],
          ['bodo', 'We were closed in April, and the stamp was supposed to be destroyed. Who wrote this entry?'],
          ['tidemann', "I don't know. I booked the parcel in myself at 23:20. Then my pen was missing. When I had found another one, somebody had added “delivered at 00:15”."],
          ['bodo', "Delivered after midnight, on a day that's cancelled. And the parcel was outside on a bench. How did it get there?"],
          ['tidemann', 'Perhaps somebody wanted an honest courier to find it, Mr Klee.'],
          ['bodo', 'Department IV worked in the lighthouse. If the stamp is still in use, we should look there.'],
        ],
      },
      {
        id: 'tm_beleg', text: 'We need a maintenance certificate for the lighthouse.', prio: 8, until: 'c_beleg',
        if: { all: ['A2', 'C1', { is: 'bodo' }, { mode: 'standard' }] },
        effects: [{ set: 'c_gefragt' }],
        lines: [
          ['bodo', 'The watchman only lets us up to the lighthouse with a maintenance certificate. The address is Old Pier 4.'],
          ['tidemann', "Old Pier isn't on the list of streets any more. I can't issue a certificate for an address that doesn't exist."],
          ['bodo', 'And if I can prove that something was delivered there this year?'],
          ['tidemann', 'Then it exists. Bring me a signed receipt, and you may fill in the form.'],
        ],
      },
      {
        id: 'tm_formular', text: 'Fill in the form for the certificate', prio: 9, until: 'C2', if: { all: ['c_beleg', { is: 'bodo' }, { mode: 'standard' }] },
        panel: 'formular',
        lines: [['tidemann', 'Form 23-b. Two questions: which department is responsible, and why does the lighthouse need maintenance?']],
      },
      {
        id: 'tm_nachweis_kurz', text: 'We need a maintenance certificate for the lighthouse.', prio: 9, until: 'C2',
        if: { all: ['A2', 'C1', { is: 'bodo' }, { mode: 'entspannt' }] },
        effects: [{ set: 'C2' }, { gain: 'nachweis', who: 'bodo' }],
        lines: [
          ['bodo', "The watchman wants a maintenance certificate for the lighthouse. Department IV is responsible, and the reason is a time discrepancy: the official times don't agree tonight."],
          ['tidemann', "That's complete and correct. I'm not used to that."],
          ['tidemann', 'Here is your certificate, form 23-b. The watchman will accept it.'],
        ],
      },
      {
        id: 'tm_beleg_mara', text: 'We need a maintenance certificate for the lighthouse.', prio: 7, until: 'C2',
        if: { all: ['A2', 'C1', { any: [{ is: 'mara' }, { is: 'ada' }] }] },
        lines: ['The watchman wants a maintenance certificate before he lets us up to the lighthouse.', ['tidemann', "Then Mr Klee should apply for it. It was his department, so he knows what to write."]],
      },
      {
        id: 'tm_oeffnung', text: 'When does the counter open again?', prio: 3,
        lines: ['When does the counter open again?', ['tidemann', "Tomorrow at eight. But tomorrow has been cancelled, so I'm reviewing what that means for our opening hours."], 'And what does it mean?', ['tidemann', "That I can't go home."]],
      },
      {
        id: 'tm_morgen', text: 'Who cancelled tomorrow?', prio: 4,
        lines: ['Who decided that tomorrow is cancelled?', ['tidemann', 'The Town Hall, according to the notice. I only heard somebody sticking it to the door.'], 'Did they give a reason?', ['tidemann', "No. I asked for one in writing. The answer is due tomorrow."]],
      },
      {
        id: 'tm_paket', text: 'Do you know this parcel?', prio: 5, if: { has: 'paket' }, until: 'A2',
        lines: ['This parcel was outside on the bench, in the rain. Do you know it?', ['tidemann', 'I booked it in myself tonight. How it got onto the bench is something I would rather not put in writing.'], ['tidemann', "You'll find the entry in the register here on the counter, under small freight. Look for the same stamp."]],
      },
      {
        id: 'tm_klee', text: 'What does my personnel file say?', prio: 2, if: { is: 'bodo' },
        lines: [['bodo', "The Town Hall wants to see me about my personnel file. You've got a copy here. What does it say?"], ['tidemann', 'That you have resigned, Mr Klee.'], ['bodo', "I retired in June, with cake. I never resigned from anything."], ['tidemann', "It has been signed. But I can't read by whom."]],
      },
      {
        id: 'tm_sehen', text: 'Have you been here all evening?', prio: 1, if: { any: [{ is: 'mara' }, { is: 'ada' }] },
        lines: ['Have you been sitting here all evening?', ['tidemann', 'Since eight this morning. I only left the counter once, to look for my pen.'], ['tidemann', "It hasn't turned up. And in exactly those few minutes, somebody was at my register."]],
      },
    ],
  },
  {
    npc: 'schenk',
    greet: [
      ['schenk', "Good evening. This is the Harbour Gate, and it's closed. The way behind it leads to the lighthouse."],
      "That's exactly where we need to go.",
      ['schenk', "Then you'll need permission. I'm only the watchman."],
    ],
    again: [['schenk', "The gate is still closed. What can I do for you?"]],
    topics: [
      {
        id: 'sk_tor', text: 'What do we need to get through the gate?', prio: 9, until: 'D',
        effects: [{ set: 'c_schenk' }],
        lines: [
          'What do we need, so that you can let us through to the lighthouse?',
          ['schenk', 'Two things. A maintenance certificate, and proof that something is wrong up there: that the official times don\'t agree.'],
          ['schenk', "The certificate comes from Miss Tidemann in the Lost Property Office. The proof you'll have to find yourselves."],
          ['schenk', "It's all on the notice beside the gate. I'd let you in without it, but then I'd be the one who has to explain it."],
        ],
      },
      {
        id: 'sk_zeit', text: 'Play him the recorded radio message', prio: 10, until: 'd_zeit', if: { all: ['C1', { has: 'kassette' }] },
        effects: [{ set: 'd_zeit' }],
        lines: [
          "You wanted proof that the times don't agree. Please listen to this.",
          ['', 'Schenk takes the cassette through the window, puts it in his player and listens to the end.'],
          ['schenk', "Received tonight at ten past nine, but dated tomorrow. Those times don't agree. That will do as proof."],
          ['schenk', 'You can have it back. The music at the end was nice, too.'],
        ],
      },
      {
        id: 'sk_nachweis', text: 'Show him the maintenance certificate', prio: 10, until: 'd_nachweis', if: { all: ['C1', { has: 'nachweis' }] },
        effects: [{ set: 'd_nachweis' }],
        lines: [
          'Here is the maintenance certificate for the lighthouse, from Miss Tidemann.',
          ['schenk', "Form 23-b. I haven't seen one of those since the department was closed."],
          ['schenk', "Stamped and signed. That's in order."],
        ],
      },
      {
        id: 'sk_uhr', text: 'Why has your clock stopped?', prio: 5,
        lines: ['Your clock says 23:45, and it has stopped.', ['schenk', "It has run without a fault for years. Then tonight, two minutes before that notice went up, it stopped."], 'Do you think the two are connected?', ['schenk', "I think a clock doesn't stop at exactly the right moment on its own."]],
      },
      {
        id: 'sk_faehre', text: 'Who got off the ferry tonight?', prio: 4,
        lines: ['You can see the ferry from here. Who got off the Henriette tonight?', ['schenk', 'Nobody. She tied up at 22:35 and the ramp came down. I kept an eye on it, and not one person walked off.'], "But there are forty-one names on the passenger list.", ['schenk', "I know. That's why I counted twice."]],
      },
      {
        id: 'sk_nacht', text: 'Did you notice anything else tonight?', prio: 3,
        lines: ['Did you notice anything else tonight?', ['schenk', 'There was a light on in the lighthouse, and nobody has worked there since April. It went out, and a bit later it was on again.'], "Didn't you go and look?", ['schenk', "I'd have needed a maintenance certificate."]],
      },
    ],
  },
  {
    npc: 'mara',
    greet: ['Mara, have you got a moment?', ['mara', "Of course. What is it?"]],
    again: [['mara', 'Yes?']],
    topics: [
      { id: 'ma_paket', text: 'What do you think about the parcel?', prio: 5, if: 'p_paket',
        lines: ['What do you make of this parcel?', ['mara', "Somebody sent it to a real address, and somebody else wrote “Tomorrow” over it. As if it should never arrive."], ['mara', "I've been delivering for nine years, and I've never lost a parcel. I won't start on my last night."]] },
      { id: 'ma_oeffnen', text: "Why don't you just open it?", prio: 3, if: 'p_paket',
        lines: ["Why don't you just open the parcel? Then we'd know more.", ['mara', "Because it isn't ours. If I open other people's post, I'm no better than whoever crossed out the address."]] },
      { id: 'ma_bus', text: "Are you really leaving tomorrow?", prio: 4,
        lines: ['Are you really leaving tomorrow?', ['mara', "Ten past nine, to my sister's. She has already made up the spare bed."], ['mara', "But if tomorrow is cancelled, the bus is too. So I'd like to know who decides that."]] },
      { id: 'ma_ende', text: 'What do you expect in the lighthouse?', prio: 6, if: { all: ['D', '!e_ankunft'] },
        lines: ['What do you expect up there in the lighthouse?', ['mara', "Somebody who will sign for this parcel. And if there's nobody there, then at least the person who switched the light on."]] },
    ],
  },
  {
    npc: 'bodo',
    greet: ['Bodo, can I ask you something?', ['bodo', 'Please do. Hardly anybody has asked me anything since June.']],
    again: [['bodo', 'Yes, what else?']],
    topics: [
      { id: 'bo_warten', text: 'Why are you out here so late?', prio: 5, until: 'P',
        lines: ['Why are you out here so late?', ['bodo', "I couldn't sleep. At eight I'm supposed to be at the Town Hall, about my personnel file."], 'Is something wrong with it?', ['bodo', "They write that I resigned. But I retired in June, quite properly. I'd like to know who invented that."]] },
      { id: 'bo_morgen', text: 'Can the Town Hall cancel a day?', prio: 4,
        lines: ['Can the Town Hall simply cancel a day?', ['bodo', "It can cancel everything that's supposed to happen on it: post, buses, appointments. After that, there isn't much left of a day."], ['bodo', 'In thirty years it was never done. Somebody must have a very good reason. Or a very bad one.']] },
      { id: 'bo_stempel', text: 'How do you tell stamps apart?', prio: 6, if: 'a_etikett', until: 'A2',
        lines: ['There is a stamp on the parcel. How do you tell stamps apart?', ['bodo', 'By three things: the shape, the rim and the number. If all three match, it was the same stamp.'], ['bodo', 'Every stamp that is used here is in the register in the Lost Property Office. I can compare them there.']] },
      { id: 'bo_streifen', text: 'May we take that strip off the timetable?', prio: 7, if: { all: ['p_fahrplan', '!b_streifen'] },
        lines: ['The strip with the wrong time on the timetable: may we take it off?', ['bodo', "Nobody has signed it, so it isn't an official notice. I can take it down with a clear conscience."]] },
      { id: 'bo_abteilung', text: 'What did Department IV do?', prio: 6, if: 'A2',
        lines: ['What did Department IV do?', ['bodo', 'Navigation aids: buoys, lamps, the lighthouse. There were three of us, and I was there for thirty years.'], ['bodo', 'It was closed in April, and in June I retired. If somebody is still using our stamp, I want to know who.']] },
    ],
  },
  {
    npc: 'ada',
    greet: ['Ada, have you got a minute?', ['ada', 'Yes, go ahead.']],
    again: [['ada', 'Yes?']],
    topics: [
      { id: 'ad_signal', text: 'What exactly did you receive?', prio: 6, until: 'B2',
        lines: ['What exactly did you receive tonight?', ['ada', 'An official radio message, at ten past nine. Three groups of pulses: who is sending, for which day, and what about.'], ['ada', "I recognised the pattern for Friday straight away. The rest I need to decode with the test module."]] },
      { id: 'ad_pins', text: 'What do you need for the test module?', prio: 7, if: { all: ['b_modul', '!b_kontakte', '!b_ein', { mode: 'standard' }] },
        lines: ["What do you need to repair the test module?", ['ada', "A plug, I've probably got one of those in the parts drawers. And something to get the broken pins out: long, thin, with a firm grip."], ['ada', "My pliers are too thick. I'd need the sort of thing you use to pull out splinters, only bigger."]] },
      { id: 'ad_schutz', text: 'What do you need for the recording?', prio: 7, if: { all: ['b_signal', '!b_schutz', '!B2', { mode: 'standard' }] },
        lines: ['What do you still need for the recording?', ['ada', "My only cassette has a gap in its edge, where the little tab was snapped off. With that gap, the recorder refuses to record."], ['ada', "Something flat has to be stuck over it. A bit of paper would do, as long as it sticks."]] },
      { id: 'ad_band', text: 'What does the tape prove?', prio: 6, if: 'B2',
        lines: ['What does your tape prove?', ['ada', "That the Harbour Office reported a handover at 21:10 today, and dated it tomorrow. They knew in advance what the paperwork would say."], ['ada', "What was handed over, I don't know yet."]] },
      { id: 'ad_turm', text: 'Where did the message come from?', prio: 4,
        lines: ['Can you tell where the message was sent from?', ['ada', "From the direction of the lighthouse. But the Harbour Office signed it, and nobody has worked in the lighthouse since April."], ['ada', "So either my aerial is wrong, or somebody was up there tonight."]] },
      { id: 'ad_warum', text: 'Why are you helping us?', prio: 1,
        lines: ['Why are you helping us?', ['ada', "Because I listen to official messages every night, and I've always believed them. If this one is false, I'd like to know which others were."]] },
    ],
  },
];
