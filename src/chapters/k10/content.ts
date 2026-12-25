import { combine, fallbacks, handover } from '../../content/lines';
import type { Condition, Content, Line, Rule } from '../../core/types';
import { dialogues, toHearing } from './dialogues';
import { panels } from './panels';
import { rooms } from './rooms';

// Flags: F1 first statement · f_zwei asked about the stamp, f_eintrag register read, F2 stamp shown · F3 pink copies · F4 what was lost ·
// G Quast's account · L loss report signed · V stamped, case closed · a_ Ada · a_glocke the bell: seven seconds, no clapper · b_schnur string,
// b_kloeppel tied, a_kloeppel hung · A clock, bell and signal ready · n_ Mara, N everybody outside knows · E Friday. '~' is cosmetic.
// Every flag that can be set at any time doubles the full search in content.test.ts, so new ones hang on the chain they belong to.

const withCall = panels.map((p) => (['aussage1', 'verlustmeldung'].includes(p.id) ? { ...p, effects: [...(p.effects ?? []), ...toHearing] } : p));
/** Same answer whether the thing is used on somebody or handed over. */
const both = (r: Omit<Rule, 'verb'>): Rule[] => [{ ...r, verb: 'benutzen' }, { ...r, id: `${r.id}_gib`, verb: 'geben' }];
const all = (...c: Condition[]): Condition => ({ all: c });
const BODO: Condition = { is: 'bodo' };
const EASY: Condition = { mode: 'entspannt' };

// ---------------------------------------------------------------- the stamp, in front of witnesses
const REGISTER: Line[] = [
  'Every stamp mark in town is in here. The last two with NZ 4 are from April and from Thursday, at 23:20.',
  'In April the outer ring is whole. On Thursday there’s a small gap in it.',
];
const SHOWN: Line[] = [
  ['', 'Bodo stamps a clean page of Rux’s minutes. NZ 4, and in the outer ring of the mark there’s a small gap.'],
  ['bodo', 'My stamp has a nick in it. In the register, Thursday’s entry has the same gap.'],
  ['bodo', 'The last entry I made myself is from April. There the ring is still whole.'],
  ['sommer', 'So the stamp was used again after April, and it was this one.'],
  ['', 'A brief pause. Rux’s pencil waits.'],
  ['quast', 'It was kept in my office. It was also used there.'],
  ['sommer', 'Then I’ll write down both.'],
];

// ---------------------------------------------------------------- the clapper
const NO_CLAPPER: Condition = all('a_glocke', '!a_kloeppel', '!A');
const EMPTY: Line[] = ['But inside there’s only an empty hook, the clapper is missing. It can swing as long as it likes, nobody will hear it.'];
const TIED: Line[] = [
  ['', 'Bodo ties the string to the handle of the stamp. The brass foot hangs at the bottom and swings.'],
  ['bodo', 'Something heavy, on something that swings. That’s all a clapper is.'],
];
const HUNG: Line[] = [
  ['', 'Bodo knots the string to the empty hook. The stamp hangs in the middle of the bell and swings a little.'],
  ['bodo', 'On Thursday it was used to cancel Friday. At eight it can ring it in.'],
];
/** Attempts with the string or the finished clapper that make sense, but not here. */
const tried = (item: string, on: string, lines: Line[]): Rule[] => both({ id: `${item}_${on}`, on, item, if: '!E', lines });

// ---------------------------------------------------------------- Friday
const friday = (stamp: boolean): Line[] => [
  ['ada', 'The sun says it’s eight o’clock on Friday. Now the clock can say it too.'],
  ['', 'Click. The bell gets its signal first, then the lamp, then the transmitter, and they all arrive at once.'],
  ['', 'The lighthouse stands still and points at the town. One long tone comes from every kitchen radio.'],
  ...(stamp
    ? ([['', 'And high above the Town Hall the NZ 4 stamp strikes the bell. Eight times.'], ['bodo', 'It struck Friday out. Now it has rung it in.']] as Line[])
    : ([['', 'And high above the Town Hall the bell strikes. Eight times.']] as Line[])),
  ['', 'In the chamber clock a plate drops. THU turns into FRI, and eleven turns into twelve.'],
  ['schenk', 'The light’s standing still. Eight o’clock, and my clock at the gate is going again.'],
  ['matthes', 'Friday! Plaice, fresh today!'],
  ['boysen', 'I felt that in my boots! We cast off at nine, by the timetable!'],
  ['rux', 'End of shift.'],
  ['', 'He says it at normal volume. Everybody turns round.'],
  ['ada', 'Last night I only wanted to know who was sending. Now I know: me.'],
  ['mara', 'For the first time tonight, I don’t have anything to deliver.'],
  ['bodo', 'I haven’t got anything left to sign.'],
  ['', 'Miss Tidemann unfolds a new notice: “Friday will take place after all. Opening hours as usual.”'],
  ['tidemann', 'Subject to the usual exceptions.'],
  ['bodo', 'Your bus to your sister’s goes at ten past nine, Miss Fink. I can walk you to the stop.'],
  ['mara', 'You’ll get wet.'],
  ['bodo', 'It appears to have stopped raining.'],
  ['', 'Mara looks out of the window for rather a long time.'],
  ['mara', 'All right. I’ll send you a postcard.'],
  ['ada', 'Put the right date on it.'],
  ['bodo', 'And don’t use a form.'],
  ['mara', 'Promise.'],
];

export const content: Content = {
  id: 'nebelhafen-k10',
  end: 'E',
  start: {
    room: 'k5-ratssaal',
    active: 'bodo',
    unlocked: ['mara', 'bodo', 'ada'],
    discovered: rooms.map((r) => r.id),
    inventory: { mara: ['k9-quittung'], bodo: ['k5-stempel', 'k5-durchschlaege'], ada: ['kassette'] },
    rooms: { mara: 'k5-ratssaal', bodo: 'k5-ratssaal', ada: 'k5-ratssaal' },
  },
  intro: [
    ['', 'The council chamber, ten past seven in the morning. The Harbour Office has cancelled Friday, so officially it’s still Thursday.'],
    ['sommer', 'I’m the state inspector, and this is the hearing in case 41/78. In 1978 forty-one harbour lamps vanished, and nobody reported it.'],
    ['sommer', 'Bodo Klee is in charge of that case. Dr Quast runs the Harbour Office, and he cancelled Friday so that nobody would look into it.'],
    ['quast', 'Three statements have been prepared.'],
    ['sommer', 'Then we’ll check them, Mr Klee. When the case is closed, there’s no reason left to cancel Friday.'],
    ['ada', 'I repair radios, so a clock can’t be that hard. Somebody tampered with the one up here, or it would have been Friday hours ago.'],
    ['mara', 'I’m the courier, and my bus ticket to my sister’s says Friday. I’ll ask the people outside how they’d notice that it’s Friday.'],
    ['bodo', 'Then I’ll stay with the paperwork. Somebody has to enjoy it.'],
  ],
  rooms,
  dialogues,
  panels: withCall,
  fallbacks,
  combine,
  handover,

  actors: [
    { id: 'mara', name: 'Mara' },
    { id: 'bodo', name: 'Bodo' },
    { id: 'ada', name: 'Ada' },
    { id: 'sommer', name: 'Ms Sommer' },
    { id: 'tidemann', name: 'Miss Tidemann' },
    { id: 'rux', name: 'Rux' },
    { id: 'quast', name: 'Dr Quast' },
    { id: 'matthes', name: 'Matthes' },
    { id: 'boysen', name: 'Boysen' },
    { id: 'schenk', name: 'Schenk' },
  ],

  items: [
    { id: 'k9-quittung', name: 'Delivery receipt', look: { mara: 'The receipt for my last parcel, delivered at 06:40. Signed “Bodo Klee.”, with the full stop.', bodo: 'My signature on Mara’s receipt. Written by me, today, on purpose.', ada: 'The receipt for Mara’s parcel. That signature is a real one, not a copy.' } },
    { id: 'k5-stempel', name: 'NZ 4 stamp', look: { bodo: 'The stamp of my old department, for late deliveries. The foot is solid brass, and there’s a nick in the rim that wasn’t there in April.', alle: 'The stamp of Bodo’s old department. The foot is solid brass, so it’s heavier than it looks, and there’s a nick in the rim.' } },
    { id: 'kassette', name: 'Tape, Exhibit 1', look: { ada: 'A radio message from the Harbour Office: “Friday, transfer”. Received on Thursday at 21:10, before they cancelled Friday.', alle: 'Ada’s tape of a radio message. On Thursday at 21:10 the Harbour Office announced “Friday, transfer”.' } },
    { id: 'k5-durchschlaege', name: 'Fifteen pink copies', look: { bodo: 'The ship’s copies of fifteen delivery notes for case 41/78. “Delivery: tomorrow”, and nobody ever signed for the lamps.', alle: 'Fifteen years of delivery notes for the lost lamps. Every one of them says “tomorrow”.' } },
    { id: 'k5-freitag', name: 'Friday plate', look: { ada: 'FRI, made of tin, with two holes for the hooks. It belongs in the clock loft, between Thursday and Saturday.', alle: 'A Friday made of tin, for the Town Hall clock. It’s lighter than you’d think.' } },
    { id: 'k5-taste', name: 'Remote key', look: { ada: 'One press, and the desk in the lighthouse sets off light, radio and bell. It reaches as far as the council chamber.', alle: 'Ada’s remote key, a box with a red button. I’d rather she pressed it.' } },
    { id: 'k10-schnur', name: 'Parcel string', look: 'A good length of parcel string. It would hold a crate, but it weighs nothing by itself.' },
    { id: 'k10-kloeppel', name: 'Stamp on a string', look: { bodo: 'The NZ 4 stamp on a length of parcel string, with solid brass at the bottom. It swings rather well.', alle: 'Bodo’s stamp on a length of parcel string. It swings, and it’s heavy.' } },
  ],

  rules: [
    // ---------------------------------------------------------------- Harbour Square
    { id: 'fahrplan_frei', verb: 'ansehen', on: 'fahrplan', if: 'E', doc: 'fahrplan_frei', lines: ['The ferry sails on Friday at nine. Somebody has rubbed out the line through it.'] },
    { id: 'fahrplan_lesen', verb: 'ansehen', on: 'fahrplan', doc: 'fahrplan', lines: ['The ferry was meant to sail on Friday at nine. It’s still crossed out.'] },
    { id: 'uhr_e', verb: 'ansehen', on: 'uhr_platz', if: 'E', lines: ['Eight o’clock on Friday. Just the one time, for everybody.'] },
    { id: 'uhr_a', verb: 'ansehen', on: 'uhr_platz', if: 'A', lines: ['One minute to eight. Officially it’s still Thursday, and the clock is waiting for the signal.'] },
    { id: 'uhr_frueh', verb: 'ansehen', on: 'uhr_platz', lines: ['The hands say ten past seven. The Town Hall calls it Thursday, 31:10.'] },
    { id: 'telefon_heben', verb: 'benutzen', on: 'telefon', lines: ['A dialling tone, and nobody on the line. For the first time tonight, that’s good news.'] },
    { id: 'aussen_klingel', verb: 'benutzen', on: 'schalter_aussen', if: '!E', lines: ['It rings. Inside, a cat jumps down from a chair and climbs up again.'] },
    { id: 'moewe_nehmen', verb: 'nehmen', on: 'moewe', lines: ['The seagull looks at my hand, then at the ferry. She already has plans.'] },
    { id: 'fisch_nehmen', verb: 'nehmen', on: 'fischstand', lines: [['matthes', 'That’s for sale, not for picking up. And not before it’s Friday.']] },
    { id: 'aushang_e', verb: 'ansehen', on: 'aushang', if: 'E', lines: ['There’s a new notice on top. “Friday will take place after all. Opening hours as usual.”'] },
    { id: 'aushang_lesen', verb: 'ansehen', on: 'aushang', doc: 'antraege', lines: ['Friday is cancelled and B. Klee has resigned from the case, but both notices are suspended. If this hearing goes wrong, they count again.'] },

    // ---------------------------------------------------------------- the hearing
    { id: 'quittung_lesen', verb: 'ansehen', on: 'k9-quittung', doc: 'quittung', lines: ['One parcel, one recipient, one real signature. That’s how a delivery is done.'] },
    { id: 'saaluhr_e', verb: 'ansehen', on: 'saaluhr', if: 'E', lines: ['FRI 12. I could look at it all day, now that there is one.'] },
    { id: 'saaluhr_a', verb: 'ansehen', on: 'saaluhr', if: 'A', lines: ['One minute to eight, and the plate still says THU 11. It’s only waiting for the signal.'] },
    { id: 'saaluhr_frueh', verb: 'ansehen', on: 'saaluhr', lines: ['Ten past seven in the morning, but the plate says THU 11. It follows the big clock in the loft above.'] },
    // Does last night's entry come from this stamp? Bodo shows it in front of everybody.
    { id: 'register_luecke', verb: 'ansehen', on: 'register', if: all('f_zwei', '!F2'), effects: [{ set: 'f_eintrag' }, { set: '~f_register' }], lines: REGISTER },
    // Whoever looked before the question came up doesn't have to come back: the note counts as well.
    { id: 'register_lesen', verb: 'ansehen', on: 'register', effects: [{ set: '~f_register' }], lines: REGISTER },
    { id: 'register_stempel', verb: 'benutzen', on: 'register', item: 'k5-stempel', if: all(BODO, 'f_zwei', '!F2'), effects: [{ set: 'f_eintrag' }, { set: '~f_register' }],
      lines: ['I hold the stamp next to Thursday’s mark. There’s a nick in the rim, exactly where the mark has a gap.', 'Ms Sommer has to see that herself. I’ll make a fresh mark on the council table, in front of everybody.'] },
    ...(['ratstisch', 'rux'] as const).flatMap((on): Rule[] => [
      ...both({ id: `vorfuehren_${on}`, on, item: 'k5-stempel', if: all(BODO, 'f_zwei', '!F2', { any: ['f_eintrag', '~f_register'] }), effects: [{ set: 'f_eintrag' }, { set: 'F2' }, ...toHearing], lines: SHOWN }),
      ...both({ id: `abdruck_${on}`, on, item: 'k5-stempel', if: all(BODO, 'f_zwei', '!F2'), lines: [
        ['', 'Bodo stamps a clean page of Rux’s minutes. In the outer ring of the mark there’s a small gap.'],
        ['sommer', 'I can see it. But what do I compare it with?'],
        ['bodo', 'With Thursday’s entry in the stamp register. It’s in the Lost Property Office, and I should have looked at it first.'],
      ] }),
      ...both({ id: `vorfuehren_${on}_andere`, on, item: 'k5-stempel', if: all('f_zwei', '!F2'), lines: ['It’s the stamp of Bodo’s department. He should show it himself, where everybody can see it.'] }),
      ...both({ id: `vorfuehren_${on}_frueh`, on, item: 'k5-stempel', if: '!F2', lines: ['Nobody has asked about the stamp yet. First Dr Quast should say what he has to say about it.'] }),
      ...both({ id: `vorfuehren_${on}_fertig`, on, item: 'k5-stempel', if: '!L', lines: ['Its mark is in the minutes already, with the gap in it. Once is enough.'] }),
    ]),
    { id: 'tisch_bericht', verb: 'benutzen', on: 'ratstisch', if: all('G', '!L'), panel: 'verlustmeldung' },
    { id: 'tisch_frueh', verb: 'benutzen', on: 'ratstisch', if: '!G', lines: ['The form for a loss report is ready. But first somebody has to admit that there was a loss.'] },
    { id: 'verlust_lesen', verb: 'ansehen', on: 'verlust', doc: 'verlust', lines: ['Five true lines and a signature, but no stamp yet. It looks smaller than fifteen years.'] },
    {
      id: 'verlust_stempeln', verb: 'benutzen', on: 'verlust', item: 'k5-stempel', if: BODO, effects: [{ set: 'V' }, ...toHearing],
      lines: [
        ['bodo', 'Loss report, forty-one harbour lamps. Received fifteen years after the loss.'],
        ['', 'He stamps it. The mark is as straight as all the others, gap and all, and this time it’s true.'],
        ['bodo', 'Late delivery, that’s exactly what this stamp is for. And now we can stop delivering it.'],
        ['quast', 'Thank you, Mr Klee.'],
        ['bodo', 'You’re still owed half a day. The 29th of December, from twelve o’clock.'],
        ['quast', 'It will be …'],
        ['quast', 'I will take it.'],
        ['sommer', 'Case 41/78 is closed. So there’s no reason left to cancel Friday, and you may change the clock.'],
        ['sommer', 'I’m finished with the stamp as well, Mr Klee. You can keep it.'],
        ['bodo', 'My department is closed, and now the case is too. It hasn’t got anything left to stamp.'],
      ],
    },
    { id: 'verlust_andere', verb: 'benutzen', on: 'verlust', item: 'k5-stempel', lines: ['Only the person in charge of the case can accept it. Bodo should do the stamping.'] },
    { id: 'verlust_nehmen', verb: 'nehmen', on: 'verlust', lines: ['The report stays on the table until it’s stamped. It has been missing for long enough.'] },

    // ---------------------------------------------------------------- Ada: wheel, plate, signal
    {
      id: 'tafel_lesen', verb: 'ansehen', on: 'werktafel', if: { is: 'ada' }, doc: 'werktafel', effects: [{ set: '~a_tafel' }],
      lines: ['The small wheel has twelve teeth and turns twice a day. The big one turns once, so I know how many teeth it needs.'],
    },
    { id: 'tafel_andere', verb: 'ansehen', on: 'werktafel', doc: 'werktafel', lines: ['The maintenance plaque for the clock, all teeth and turns. Ada reads that the way other people read a menu.'] },
    { id: 'werk_ansehen', verb: 'ansehen', on: 'uhrwerk', if: '!a_rad', panel: 'tagesrad' },
    { id: 'werk_benutzen', verb: 'benutzen', on: 'uhrwerk', panel: 'tagesrad' },
    { id: 'werk_oeffnen', verb: 'oeffnen', on: 'uhrwerk', panel: 'tagesrad' },
    { id: 'werk_fertig', verb: 'ansehen', on: 'uhrwerk', lines: ['The clockwork, with twenty-four teeth on the big wheel again. It’s only waiting for the signal.'] },
    { id: 'bank_benutzen', verb: 'benutzen', on: 'werkbank', if: all({ is: 'ada' }, '!a_rad'), lines: ['The spare wheels for the clock. I’ll try them straight in the clockwork.'] },
    { id: 'blaetter_voll', verb: 'ansehen', on: 'blaetter', if: 'a_blech', lines: ['The weekday plates, Monday to Sunday, all there. Friday is a little shinier than the rest.'] },
    { id: 'blaetter_luecke', verb: 'ansehen', on: 'blaetter', if: { is: 'ada' }, lines: ['The weekday plates. MON, TUE, WED, THU, then two empty hooks, then SAT.', 'Somebody handed Friday in at the Lost Property Office. Miss Tidemann decides when it comes out again.'] },
    { id: 'blaetter_andere', verb: 'ansehen', on: 'blaetter', lines: ['The weekday plates of the Town Hall clock. Friday is missing, there are only two empty hooks.'] },
    ...(['oeffnen', 'benutzen'] as const).flatMap((verb): Rule[] => [
      { id: `schrank_${verb}`, verb, on: 'schrank', if: all('a_fund', '!a_da', { is: 'ada' }), effects: [{ set: 'a_da' }, { gain: 'k5-freitag', who: 'ada' }], lines: ['Here it is, tag R-11: one weekday, tin. Now it has to go back on its hooks in the clock loft.', ['', 'The drawer closes with a click that sounds almost satisfied.']] },
      { id: `schrank_${verb}_andere`, verb, on: 'schrank', if: all('a_fund', '!a_da'), lines: ['The Friday plate is in there, and the drawer is open. Ada should take it, she knows which way up it goes.'] },
    ]),
    { id: 'schrank_leer', verb: 'oeffnen', on: 'schrank', if: 'a_da', lines: ['The drawer marked “Other” is empty now. That must be a first.'] },
    { id: 'schrank_zu', verb: 'oeffnen', on: 'schrank', lines: ['The drawer is locked. A slip on it says that only Miss Tidemann can release the Friday plate, and she’s at the hearing.'] },
    {
      id: 'blech_rein', verb: 'benutzen', on: 'blaetter', item: 'k5-freitag', if: { is: 'ada' }, effects: [{ set: 'a_blech' }, { lose: 'k5-freitag' }],
      lines: [['', 'Ada hangs FRI on the two empty hooks. It swings for a moment, then it’s still.'], 'Now there’s a day between Thursday and Saturday again. The clock only has to get there.'],
    },
    { id: 'blech_rein_andere', verb: 'benutzen', on: 'blaetter', item: 'k5-freitag', lines: ['If I hang it up the wrong way round, it’s my fault that there’s no Friday. That’s Ada’s job.'] },
    { id: 'pult_ansehen', verb: 'ansehen', on: 'pult', if: '!a_zeit', panel: 'zeit' },
    { id: 'pult_benutzen', verb: 'benutzen', on: 'pult', panel: 'zeit' },
    { id: 'pult_oeffnen', verb: 'oeffnen', on: 'pult', panel: 'zeit' },
    { id: 'pult_fertig', verb: 'ansehen', on: 'pult', lines: ['The trigger desk, set to four, two and seven seconds. The remote key sets off all three.'] },

    // ---------------------------------------------------------------- the bell without a clapper
    { id: 'schild_neu', verb: 'ansehen', on: 'schild_glocke', if: '!a_glocke', doc: 'schild_glocke', effects: [{ set: 'a_glocke' }],
      lines: ['Seven seconds from trigger to stroke, because the bell has to start swinging first. I’m like that in the morning.', ...EMPTY] },
    { id: 'schild_lesen', verb: 'ansehen', on: 'schild_glocke', doc: 'schild_glocke', lines: ['The nameplate of the hour bell. Seven seconds from trigger to stroke.'] },
    { id: 'glocke_neu', verb: 'ansehen', on: 'glocke_rathaus', if: all('!a_glocke', '!A'), effects: [{ set: 'a_glocke' }],
      lines: ['The hour bell of the Town Hall. The nameplate next to it says: seven seconds from trigger to stroke.', ...EMPTY] },
    { id: 'glocke_haengt', verb: 'ansehen', on: 'glocke_rathaus', if: 'a_kloeppel', lines: ['The hour bell. The NZ 4 stamp hangs inside it on a string, ready to strike.'] },
    { id: 'glocke_leer', verb: 'ansehen', on: 'glocke_rathaus', if: '!A', lines: ['The hour bell, with an empty hook inside. It needs something heavy, on something that swings.'] },
    { id: 'glocke_ansehen', verb: 'ansehen', on: 'glocke_rathaus', lines: ['The hour bell. It strikes when Ada gives the signal.'] },
    { id: 'glocke_neu_ziehen', verb: 'benutzen', on: 'glocke_rathaus', if: all('!a_glocke', '!A'), effects: [{ set: 'a_glocke' }],
      lines: ['I give the bell a push. The nameplate says it strikes after seven seconds, but there isn’t a sound.', ...EMPTY] },
    { id: 'glocke_stumm', verb: 'benutzen', on: 'glocke_rathaus', if: NO_CLAPPER, lines: ['It swings without a sound. Without a clapper it’s only a very heavy hat.'] },
    { id: 'glocke_ziehen', verb: 'benutzen', on: 'glocke_rathaus', lines: ['Not yet. If it rings too early, everybody’s awake and it still isn’t Friday.'] },

    ...(['nehmen', 'benutzen'] as const).flatMap((verb): Rule[] => [
      { id: `schnur_${verb}`, verb, on: 'schnur', if: all(BODO, NO_CLAPPER, '!b_schnur'), effects: [{ set: 'b_schnur' }, { gain: 'k10-schnur', who: 'bodo' }],
        lines: ['I’ll take a good length of the string. Now something can swing on it.'] },
      { id: `schnur_${verb}_andere`, verb, on: 'schnur', if: all(NO_CLAPPER, '!b_schnur'), lines: ['String is what the bell needs, but Bodo ties the better knots. He should fetch it himself.'] },
      { id: `schnur_${verb}_genug`, verb, on: 'schnur', if: 'b_schnur', lines: ['One length of string is cut off already, and that’s enough.'] },
      { id: `schnur_${verb}_wozu`, verb, on: 'schnur', lines: ['It’s good string. But at the moment there’s nothing to tie up.'] },
    ]),
    // The stamp may go once the hearing is finished with it.
    { id: 'stempel_schnur', verb: 'benutzen', on: 'schnur', item: 'k5-stempel', if: all(BODO, NO_CLAPPER, 'V', '!b_schnur'), effects: [{ set: 'b_schnur' }, { set: 'b_kloeppel' }, { lose: 'k5-stempel' }, { gain: 'k10-kloeppel', who: 'bodo' }], lines: TIED },
    { id: 'stempel_schnur_frueh', verb: 'benutzen', on: 'schnur', item: 'k5-stempel', if: all(NO_CLAPPER, '!V'), lines: ['It would swing nicely on that string. But the hearing still needs the stamp until the case is closed.'] },
    { id: 'stempel_schnur_da', verb: 'benutzen', on: 'schnur', item: 'k5-stempel', if: 'b_schnur', lines: ['One length of string is cut off already. It only has to be tied to the stamp.'] },
    { id: 'stempel_schnur_wozu', verb: 'benutzen', on: 'schnur', item: 'k5-stempel', lines: ['A stamp on a string would swing nicely. But at the moment there’s nothing that needs it.'] },
    { id: 'binden', verb: 'benutzen', on: 'k5-stempel', item: 'k10-schnur', if: all(BODO, 'V'), effects: [{ set: 'b_kloeppel' }, { lose: 'k5-stempel' }, { lose: 'k10-schnur' }, { gain: 'k10-kloeppel', who: 'bodo' }], lines: TIED },
    { id: 'binden_frueh', verb: 'benutzen', on: 'k5-stempel', item: 'k10-schnur', if: '!V', lines: ['Heavy enough, and it would swing. But the hearing still needs the stamp until the case is closed.'] },
    { id: 'binden_andere', verb: 'benutzen', on: 'k5-stempel', item: 'k10-schnur', lines: ['It’s Bodo’s stamp, and he ties the better knots. He should do it.'] },
    // Relaxed: with both things in his bag Bodo ties and hangs them in one go.
    ...(['k5-stempel', 'k10-schnur'] as const).map((item): Rule => (
      { id: `haengen_kurz_${item}`, verb: 'benutzen', on: 'glocke_rathaus', item, if: all(BODO, EASY, 'V', '!A', { has: 'k5-stempel' }, { has: 'k10-schnur' }), effects: [{ set: 'b_kloeppel' }, { set: 'a_kloeppel' }, { lose: 'k5-stempel' }, { lose: 'k10-schnur' }], lines: [...TIED, ...HUNG] })),
    { id: 'schnur_glocke', verb: 'benutzen', on: 'glocke_rathaus', item: 'k10-schnur', lines: ['The string holds on the hook, but it weighs nothing. Something heavy has to hang at the end of it.'] },
    { id: 'stempel_glocke_frueh', verb: 'benutzen', on: 'glocke_rathaus', item: 'k5-stempel', if: all('!V', '!A'), effects: [{ set: 'a_glocke' }], lines: ['There’s only an empty hook in there. The stamp is heavy enough to strike the bell, but the hearing needs it until the case is closed.'] },
    { id: 'stempel_glocke', verb: 'benutzen', on: 'glocke_rathaus', item: 'k5-stempel', if: '!A', effects: [{ set: 'a_glocke' }], lines: ['There’s only an empty hook in there. The stamp is heavy enough to strike the bell, but it has to hang on something.'] },
    { id: 'haengen', verb: 'benutzen', on: 'glocke_rathaus', item: 'k10-kloeppel', if: BODO, effects: [{ set: 'a_kloeppel' }, { lose: 'k10-kloeppel' }], lines: HUNG },
    { id: 'haengen_andere', verb: 'benutzen', on: 'glocke_rathaus', item: 'k10-kloeppel', lines: ['Bodo tied it, so he should hang it up. I’d only get the knot wrong.'] },
    ...tried('k10-schnur', 'gewichte', ['The clock weights are heavy enough for a clapper. But without them the clock stops, and then it never gets to Friday.']),
    ...tried('k10-schnur', 'werkbank', ['A gearwheel would be easy to tie on. But all those teeth would crack a bell from 1884.']),
    ...tried('k10-schnur', 'klingel', ['The counter bell on a string would swing. But it only says ding, and the captain has to feel it in her boots.']),
    ...tried('k10-schnur', 'uhrwerk', ['String between the gearwheels? Then it would stay Thursday for good.']),
    ...tried('k10-schnur', 'k5-freitag', ['Tin on a string only rattles. And Friday has its own two hooks, among the weekday plates.']),
    ...tried('k10-schnur', 'kater_stuhl', ['The cat opens one eye and looks at the end of the string. If I let go now, I won’t get it back.']),

    { id: 'linse_benutzen', verb: 'benutzen', on: 'linse', lines: [['schenk', 'Please don’t touch the lens. It leaves fingerprints, and you can see those for thirty kilometres.']] },
    { id: 'kater_nehmen', verb: 'nehmen', on: 'kater_stuhl', lines: ['The cat looks at me as if I had an appointment. I haven’t.'] },
    { id: 'klingel_leise', verb: 'benutzen', on: 'klingel', lines: ['It says ding. The cat opens one eye and closes it again.'] },
    { id: 'archiv_rein', verb: 'benutzen', on: 'archiv', lines: ['That’s Miss Tidemann’s archive. Everything the hearing needs is out here already.'] },

    // ---------------------------------------------------------------- Friday
    ...(['saaluhr', 'saalfenster'] as const).flatMap((on): Rule[] => [
      ...([true, false] as const).map((stamp): Rule => ({
        id: `taste_${on}${stamp ? '' : '_alt'}`, verb: 'benutzen', on, item: 'k5-taste', if: all('A', 'N', { is: 'ada' }, stamp ? 'a_kloeppel' : '!a_kloeppel'), effects: [{ set: 'E' }, { lose: 'k5-taste' }, ...toHearing], lines: friday(stamp),
      })),
      { id: `taste_${on}_notizen`, verb: 'benutzen', on, item: 'k5-taste', if: all('A', '!N'), lines: ['Not yet. Mara still has to tell Schenk, Matthes and the captain what to watch for, or they’ll miss it.'] },
      { id: `taste_${on}_andere`, verb: 'benutzen', on, item: 'k5-taste', if: 'A', lines: ['Ada should press that. She’s been working towards it all night.'] },
      { id: `taste_${on}_glocke`, verb: 'benutzen', on, item: 'k5-taste', if: all('V', 'a_rad', 'a_blech', '!a_kloeppel'), lines: ['Not yet. The Town Hall bell has no clapper, so the captain would wait for it in vain.'] },
      { id: `taste_${on}_blech`, verb: 'benutzen', on, item: 'k5-taste', if: 'V', lines: ['Not yet. The case is closed, but the Town Hall clock isn’t ready to show a Friday.'] },
      { id: `taste_${on}_frueh`, verb: 'benutzen', on, item: 'k5-taste', lines: ['Not yet. As long as the case is open, Friday is cancelled, whatever the clock says.'] },
    ]),
  ],

  triggers: [
    { id: 'erst_platz', if: all({ in: 'k5-hafenplatz' }, '!N', '!E'), lines: [
      ['', 'Harbour Square, just before sunrise. Matthes is setting up her fish stall, and Captain Boysen is waiting beside her ferry.'],
      'They both need it to be Friday. Somebody should ask them how they’d notice.',
    ] },
    { id: 'erst_fundbuero', if: all({ in: 'fundbuero' }, '!a_blech', '!E'), lines: [
      ['', 'The Lost Property Office. Miss Tidemann is at the hearing, so the cat has taken over her chair.'],
      'She left everything where it belongs: the stamp register, the parcels on the shelf and the filing cabinet.',
    ] },
    { id: 'erst_uhrenboden', if: all({ in: 'k5-uhrenboden' }, '!a_blech', '!E'), lines: [
      ['', 'The clock loft, above the council chamber. The Town Hall clock is driven from here, and the hour bell hangs next to it.'],
      'Somebody has tampered with the clock so that Thursday wouldn’t end. It has to be put right before it can show Friday.',
    ] },
    { id: 'erst_laterne', if: all({ in: 'k5-laterne' }, { any: ['!a_zeit', '!N'] }, '!E'), lines: [
      ['', 'The lantern room, at the top of the lighthouse. Next to the lamp are a transmitter and a desk with three triggers.'],
      ['', 'Schenk, the guard from the harbour gate, is standing at the window.'],
      'From up here you can reach the whole town at once, with light, radio and the Town Hall bell.',
    ] },
    { id: 'bescheid', if: all('n_schenk', 'n_matthes', 'n_boysen', '!N'), effects: [{ set: 'N' }], lines: [
      ['mara', 'Light for Schenk, radio for Matthes, bell for the captain. Now everybody knows what to wait for.'],
      ['', 'She looks into her bag. Then she turns it upside down.'],
      ['mara', 'Empty. I don’t think I’ve ever seen the bottom of it before.'],
    ] },
    { id: 'uhr_bereit', if: all('a_rad', 'a_blech', 'a_zeit', 'a_kloeppel', '!A'), effects: [{ set: 'A' }], lines: [
      ['', 'Wheel, plate, bell and signal are ready. One minute to eight.'],
      'As far as the clock is concerned, it can be Friday. The signal comes from the council chamber, with the remote key.',
    ] },
  ],

  goals: [
    { id: 'z_f', text: 'Hear Dr Quast’s first statement and check whether it’s true', until: 'F1' },
    { id: 'z_f2', text: 'Ask Dr Quast when the NZ 4 stamp was last used', if: all('F1', '!f_zwei'), until: 'F2' },
    { id: 'z_f2b', text: 'Bodo: show at the council table that Thursday’s entry was made with his stamp', if: 'f_zwei', until: 'F2' },
    { id: 'z_f3', text: 'Ask Dr Quast whether there are any papers left', if: 'F2', until: 'F3' },
    { id: 'z_f4', text: 'Tell Ms Sommer what was lost', if: 'F3', until: 'F4' },
    { id: 'z_g', text: 'Ask Dr Quast what happened to the lamps', if: 'F4', until: 'G' },
    { id: 'z_l', text: 'Bodo: write the loss report at the council table', if: 'G', until: 'L' },
    { id: 'z_v', text: 'Bodo: stamp the loss report on the table', if: 'L', until: 'V' },
    { id: 'z_a1', text: 'Ada: go up to the clock loft and make the day 24 hours long again', until: 'a_rad' },
    { id: 'z_a3', text: 'Ada: make light, radio and bell arrive together, up in the lighthouse', until: 'a_zeit' },
    { id: 'z_k0', text: 'Find out why the Town Hall bell makes no sound', if: all({ any: ['a_zeit', 'n_boysen'] }, '!a_glocke', '!A'), until: 'a_kloeppel' },
    { id: 'z_k1', text: 'Bodo: make a clapper for the Town Hall bell, something heavy that swings', if: all(NO_CLAPPER, '!b_kloeppel'), until: 'a_kloeppel' },
    { id: 'z_k2', text: 'Bodo: hang the stamp inside the Town Hall bell', if: 'b_kloeppel', until: 'a_kloeppel' },
    { id: 'z_a2', text: 'Ada: get the Friday plate released by Miss Tidemann and fetch it', if: 'V', until: 'a_da' },
    { id: 'z_a4', text: 'Ada: hang the Friday plate up in the clock loft', if: 'a_da', until: 'a_blech' },
    { id: 'z_n1', text: 'Mara: ask Schenk, Matthes and Captain Boysen how they’d notice that it’s Friday', until: 'N' },
    { id: 'z_e', text: 'Ada: use the remote key with the clock in the council chamber', if: all('A', 'N'), until: 'E' },
  ],

  insights: [
    { id: 'i_f1', flag: 'F1', text: 'The Harbour Office had plans for case 41/78 on Friday. It announced them at 21:10, before it cancelled the day.' },
    { id: 'i_eintrag', flag: '~f_register', text: 'Stamp register: the NZ 4 mark from April has a whole ring. The one from Thursday, 23:20, has a small gap in it.' },
    { id: 'i_f2', flag: 'F2', text: 'Thursday’s entry was made with Bodo’s old stamp. It was in Dr Quast’s office at the time.' },
    { id: 'i_f3', flag: 'F3', text: 'Fifteen pink copies, and nobody ever signed for the lamps. The initials on them are Dr Quast’s.' },
    { id: 'i_f4', flag: 'F4', text: 'Forty-one harbour lamps were lost on 29 December 1978. Nobody reported it, because that afternoon was cancelled.' },
    { id: 'i_w19', flag: 'F4', text: 'Bodo never resigned. His signature was copied from a request for a new lamp, from 1987.' },
    { id: 'i_g', flag: 'G', text: 'Dr Quast: “I never stole anything. I just never stopped explaining it.”' },
    { id: 'i_v', flag: 'V', text: 'Case 41/78 is closed. The lamps have been officially lost since today, and Friday isn’t cancelled any more.' },
    { id: 'i_tafel', flag: '~a_tafel', text: 'In the clock, the small wheel has 12 teeth and turns twice a day. The big wheel turns once.' },
    { id: 'i_rad', flag: 'a_rad', text: 'Somebody had fitted a wheel with 32 teeth to the clock. That’s why Thursday lasts until eight on Friday morning.' },
    { id: 'i_glocke', flag: 'a_glocke', text: 'The Town Hall bell takes 7 seconds from trigger to stroke. But the clapper is missing, there’s only an empty hook.' },
    { id: 'i_fund', flag: 'a_fund', text: 'Miss Tidemann has released the Friday plate. It’s in the filing cabinet in the Lost Property Office, marked “Other”.' },
    { id: 'i_n1', flag: 'n_schenk', text: 'Schenk is in the lantern room and never takes his eyes off the light.' },
    { id: 'i_n2', flag: 'n_matthes', text: 'Matthes can’t see or hear the Town Hall from her stall. But her radio is always on.' },
    { id: 'i_n3', flag: 'n_boysen', text: 'Captain Boysen feels the Town Hall bell in her boots. Last night it didn’t strike at all.' },
  ],

  hints: [
    { id: 'h_f', question: 'Is Dr Quast’s first statement true?', if: '!F1', until: 'F1', stages: ['Two of the three sentences are true. The third says that something wasn’t planned.', 'Something you’re carrying was recorded on Thursday evening, before the notice went up.', 'Ask Dr Quast for his first statement. Pick “Before that, the Harbour Office had no plans for case 41/78” and the tape.'] },
    { id: 'h_f2', question: 'How can Bodo show which stamp it was?', if: 'F1', until: 'F2', stages: ['Ask Dr Quast about the NZ 4 stamp. Then look at it closely, and at the marks it has left.', 'The stamp register in the Lost Property Office has a mark from April and one from Thursday. They aren’t quite the same.', 'Look at the stamp register in the Lost Property Office. Then, as Bodo, use the NZ 4 stamp with the council table.'] },
    { id: 'h_f4', question: 'What really happened to the lamps?', if: 'F2', until: 'G', stages: ['Dr Quast has one more statement, about the papers. Bodo has the answer to it in his bag.', 'When the pink copies are on the table, Ms Sommer wants to write down what was lost.', 'Ask Dr Quast whether there are any papers left. Tell Ms Sommer what was lost. Then ask Dr Quast what happened to the lamps.'] },
    { id: 'h_l', question: 'What goes into the loss report?', if: 'G', until: 'V', stages: ['Bodo writes it at the council table. Only true things, for once.', 'The reference is the number of the case. And the date at the bottom is the real one, not the one on the clock.', '41/78, 29 Dec 1978, lost before receipt, are withdrawn, Fri 12 Nov 1993. Then, as Bodo, use the NZ 4 stamp with the loss report.'] },
    { id: 'h_a1', question: 'Why doesn’t Thursday end?', if: '!a_rad', until: 'a_rad', stages: ['The Town Hall clock is driven from the clock loft, above the council chamber. Somebody has changed a wheel up there.', 'The plaque next to the clockwork says how often the wheels turn each day. Two turns times twelve teeth.', 'As Ada, look at the maintenance plaque in the clock loft, use the clockwork and fit the wheel with 24 teeth.'] },
    { id: 'h_a3', question: 'How do light, radio and bell arrive together?', if: '!a_zeit', until: 'a_zeit', stages: ['Each of them takes a different time to start.', 'Lamp and transmitter are written on the trigger desk. The bell has its nameplate in the clock loft.', 'As Ada, read the bell nameplate in the clock loft. Then set the trigger desk in the lantern room: light 4, radio 2, bell 7 seconds before.'] },
    { id: 'h_k', question: 'Why does the Town Hall bell make no sound?', if: all('!A', { any: ['a_zeit', 'n_boysen', 'a_glocke'] }), until: 'a_kloeppel', stages: ['Look at the hour bell in the clock loft. Rux knows where the missing part went.', 'A clapper is something heavy on something that swings. There’s string in the Lost Property Office, and Bodo carries something with a brass foot.', 'After the loss report is stamped: as Bodo, take string from the parcel shelf in the Lost Property Office, use it with the NZ 4 stamp and hang that in the hour bell.'] },
    { id: 'h_a2', question: 'Where is Friday?', if: all('a_rad', '!a_blech'), until: 'a_blech', stages: ['The clock can only show a day if there’s a plate for it. Friday’s was handed in at the Lost Property Office.', 'Miss Tidemann releases it as soon as the case is closed. She’s standing in the council chamber.', 'When the loss report is stamped, ask Miss Tidemann for the Friday plate. As Ada, open the filing cabinet in the Lost Property Office and use the plate with the weekday plates in the clock loft.'] },
    { id: 'h_n', question: 'How does everybody outside notice?', if: '!N', until: 'N', stages: ['Mara should ask each of them. They’ll say what they can see and hear from where they are.', 'Schenk is in the lantern room, Matthes and Captain Boysen are on Harbour Square.', 'As Mara, talk to Schenk, Matthes and Captain Boysen, and ask all three: “How would you notice that it’s Friday?”'] },
    { id: 'h_e', question: 'How does it become Friday?', if: all('A', 'N'), until: 'E', stages: ['Everything is ready. Somebody only has to set it off.', 'Ada has the remote key. The clock in the council chamber shows whether it works.', 'As Ada, use the remote key with the chamber clock.'] },
  ],

  reactions: [
    { item: 'k9-quittung', on: 'quast', line: '“Delivered,” he reads. He says it as if he’d only ever seen the word written down.' },
    { item: 'k9-quittung', on: 'sommer_saal', line: '“A receipt with a real signature on it,” says Ms Sommer. “I’d almost forgotten what they look like.”' },
    { item: 'k9-quittung', on: 'tidemann_saal', line: '“I was there,” she says. “I stood up for it.”' },
    { item: 'k9-quittung', on: 'boysen', line: '“It arrived!” she calls. “I told you it would, it only took fifteen years!”' },
    { item: 'k5-stempel', on: 'sommer_saal', line: '“Not on me, please,” says Ms Sommer. “On paper, where everybody can compare it.”' },
    { item: 'k5-stempel', on: 'tidemann_saal', line: '“Bring it back when it has finished,” she says. “It knows where it lives.”' },
    { item: 'k5-stempel', on: 'stempelkarussell', line: 'That’s its hook. But the stamp still has something to do today.' },
    { item: 'k5-stempel', on: 'quast', line: 'He looks at the stamp. Then he looks at the place on the table where it used to stand.' },
    { item: 'k5-stempel', on: 'aushang', line: 'These notices have had quite enough stamps already.' },
    { item: 'k5-stempel', on: 'k5-durchschlaege', line: 'They’ve been waiting for a signature for fifteen years. Another stamp won’t help.' },
    { item: 'k5-stempel', on: 'eingang', line: 'The objection in there is stamped already. The stamp is needed for something else today.' },
    { item: 'k5-stempel', on: 'gewichte', line: 'The stamp is heavy, but the clock has its two weights. It’s not the clock that’s missing something heavy.' },
    { item: 'k10-schnur', on: 'schrank', line: 'I could tie the drawer open. But Miss Tidemann would only untie it again.' },
    { item: 'k10-schnur', on: 'k5-durchschlaege', line: 'Tied up they’d look very tidy. But Ms Sommer still wants to leaf through them.' },
    { item: 'k10-schnur', on: 'moewe', line: 'The seagull would fly off with it, and the whole ball would follow.' },
    { item: 'k10-schnur', on: 'boysen', line: '“That’s not a rope!” she calls. “That’s a shoelace!”' },
    { item: 'k10-schnur', on: 'tidemann_saal', line: '“Parcel string,” she says. “As long as it ends up on something that gets delivered.”' },
    { item: 'k10-schnur', on: 'quast', line: 'He looks at the string for a while. “There is no parcel left to tie up,” he says.' },
    { item: 'k10-kloeppel', on: 'klingel', line: 'It works, the counter bell says ding. Now for the one that weighs as much as a horse.' },
    { item: 'k10-kloeppel', on: 'quast', line: 'He recognises the stamp. “It looks lighter like that,” he says.' },
    { item: 'k10-kloeppel', on: 'rux', line: '“That will be loud,” Rux whispers. “But I suppose at eight it may.”' },
    { item: 'k10-kloeppel', on: 'tidemann_saal', line: '“That isn’t how one returns a stamp,” she says. Then she checks the knot.' },
    { item: 'k10-kloeppel', on: 'sommer_saal', line: '“I’m not going to ask,” says Ms Sommer. “I’ll just listen at eight.”' },
    { item: 'k10-kloeppel', on: 'boysen', line: '“Now that’s a clapper!” she calls. “Hang it up, my boots are ready!”' },
    { item: 'k10-kloeppel', on: 'stempelkarussell', line: 'With the string on it, the stamp won’t fit on its hook any more. It has a better one waiting, in the bell.' },
    { item: 'k10-kloeppel', on: 'linse', line: 'Nothing that swings should come anywhere near a lens.' },
    { item: 'k10-kloeppel', on: 'uhrwerk', line: 'It goes in the bell, not in the clock. In there it would only stop everything again.' },
    { item: 'kassette', on: 'sender', line: 'Send the old message again? No, this time it should be Friday itself.' },
    { item: 'kassette', on: 'schenk', line: 'Schenk is humming the washing-up song before I’ve even got the tape out.' },
    { item: 'kassette', on: 'rux', line: '“With headphones, please,” Rux whispers.' },
    { item: 'k5-durchschlaege', on: 'boysen', line: '“All fifteen!” she calls. “I knew somebody would need pink one day!”' },
    { item: 'k5-durchschlaege', on: 'quast', line: 'He doesn’t look at them. He looks at the edge of the table, very closely.' },
    { item: 'k5-durchschlaege', on: 'ofen', line: 'Burn them? That’s what somebody did with the white ones.' },
    { item: 'k5-durchschlaege', on: 'eingang', line: 'They’ve been in enough trays. At the hearing they stay on the table.' },
    { item: 'k5-freitag', on: 'fahrplan', line: 'A Friday on the timetable won’t help. It has to go in the Town Hall clock.' },
    { item: 'k5-freitag', on: 'matthes', line: '“I’ll buy that off you,” she says. “Right now, in cash.”' },
    { item: 'k5-freitag', on: 'saaluhr', line: 'This clock only follows the big one. The plate goes in upstairs, in the clock loft.' },
    { item: 'k5-freitag', on: 'uhrwerk', line: 'Not between the gearwheels. It goes on the empty hooks, right next to them.' },
    { item: 'k5-freitag', on: 'glocke_rathaus', line: 'Tin would only rattle in there. Friday has its own two hooks, just below.' },
    { item: 'k5-freitag', on: 'quast', line: '“It would not have been right to throw it away,” he says. Then he says: “I couldn’t.”' },
    { item: 'k5-taste', on: 'schenk', line: '“Is that the sign?” asks Schenk. “Then I’ll keep looking at the light.”' },
  ],
};
