import { combine, fallbacks, handover } from '../../content/lines';
import type { Content, Effect, Rule } from '../../core/types';
import { dialogues } from './dialogues';
import { panels } from './panels';
import { rooms } from './rooms';

// Flags: F1–F3 statements · F4 findings · G Quast's account · L loss report signed · V stamped, case closed ·
// a_ Ada, A clock and signal ready · n_ Mara, N three notices up · E Friday. '~' is cosmetic.

/** Whoever has a line in the hearing is fetched for it. */
const toHearing: Effect[] = [{ goto: 'k5-ratssaal', who: 'all' }];
const withCall = panels.map((p) => (['aussage1', 'aussage3', 'befund', 'verlustmeldung'].includes(p.id) ? { ...p, effects: [...(p.effects ?? []), ...toHearing] } : p));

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
    ['', 'Officially Thursday 11 November 1993, 31:10. Behind the windows it’s getting light, without any instructions.'],
    ['sommer', 'Good morning. The hearing in case 41/78 is open. Dr Quast, would you like to say something?'],
    ['quast', 'Three statements have been prepared.'],
    ['sommer', 'Three. Good. And you three, please tell me when something isn’t true.'],
    ['ada', 'I’ll see to the clock in the meantime. It still thinks this is Thursday.'],
    ['sommer', 'Prepare it, please. But the display is only corrected once the case is closed.'],
    ['sommer', 'And when it changes, everybody should notice at the same moment. Schenk, Ms Matthes and the captain aren’t in this room.'],
    ['mara', 'I’ll tell them. I happen to have an empty bag.'],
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
    { id: 'k9-quittung', name: 'Delivery receipt', look: { mara: 'Delivered, 06:40 actual time. “Bodo Klee.” With the full stop.', bodo: 'My signature. Written by me, today, on purpose. A fine feeling.', ada: 'One signature that only exists once. Rare tonight.' } },
    { id: 'k5-stempel', name: 'NZ 4 stamp', look: { bodo: 'Late delivery, Department IV. It has closed a good many cases that weren’t closed. Perhaps it can manage one that is.', alle: 'Oval, double rim. Bodo holds it as if it might be frightened.' } },
    { id: 'kassette', name: 'Tape, Exhibit 1', look: { ada: 'Harbour Office. Received Thu 11 Nov, 21:10. Announced: Friday, transfer. Properly labelled.', alle: 'Exhibit 1. At 21:10 the Harbour Office was already announcing the transfer.' } },
    { id: 'k5-durchschlaege', name: 'Fifteen pink copies', look: { bodo: 'Delivery notes, third copy, 1979 to 1993. “Delivery: tomorrow.” Nobody ever signed for them.', alle: 'Fifteen years in pink. Every one of them says tomorrow.' } },
    { id: 'k5-freitag', name: 'Friday plate', look: { ada: 'FRI, two hooks, slightly scratched. Belongs in the clock loft, between Thursday and Saturday.', alle: 'A Friday made of tin. Lighter than you’d think.' } },
    { id: 'k5-taste', name: 'Remote key', look: { ada: 'Press once: light, radio, bell. Reaches from the Town Hall to the lighthouse.', alle: 'A red button. Ada’s got it. I find that reassuring.' } },
  ],

  rules: [
    // ---------------------------------------------------------------- Harbour Square
    { id: 'fahrplan_frei', verb: 'ansehen', on: 'fahrplan', if: 'E', doc: 'fahrplan_frei', lines: ['Friday, nine o’clock. Somebody’s rubbed the line out again. You can hardly see it.'] },
    { id: 'fahrplan_lesen', verb: 'ansehen', on: 'fahrplan', doc: 'fahrplan', lines: ['Friday, departure nine o’clock. Still crossed out. For now.'] },
    { id: 'uhr_e', verb: 'ansehen', on: 'uhr_platz', if: 'E', lines: ['Eight o’clock. Friday. Just the one time, for everybody.'] },
    { id: 'uhr_a', verb: 'ansehen', on: 'uhr_platz', if: 'A', lines: ['One minute to eight. Or 31:59. It’s waiting for Ada.'] },
    { id: 'uhr_frueh', verb: 'ansehen', on: 'uhr_platz', lines: ['Ten past seven. Or 31:10, officially. The hands don’t take sides.'] },
    { id: 'telefon_heben', verb: 'benutzen', on: 'telefon', lines: ['A dialling tone. Nobody on the line. For the first time tonight, that’s good news.'] },
    { id: 'aussen_klingel', verb: 'benutzen', on: 'schalter_aussen', if: '!E', lines: ['It rings. Inside, a cat jumps down from a chair and climbs up again.'] },
    { id: 'moewe_nehmen', verb: 'nehmen', on: 'moewe', lines: ['She looks at my hand. Then at the ferry. She’s already got plans.'] },
    { id: 'fisch_nehmen', verb: 'nehmen', on: 'fischstand', lines: [['matthes', 'Pay first, sniff later.']] },

    // ---------------------------------------------------------------- Mara: three notices
    { id: 'aushang_e', verb: 'ansehen', on: 'aushang', if: 'E', lines: ['There’s a new sheet on top. “Friday will take place after all. Opening hours as usual.”'] },
    { id: 'aushang_fertig', verb: 'ansehen', on: 'aushang', if: 'N', lines: ['Light for Schenk, radio for Matthes, bell for the captain. All three pinned up straight.'] },
    { id: 'aushang_ansage', verb: 'ansehen', on: 'aushang', if: { all: ['n_schenk', 'n_matthes', 'n_boysen', { is: 'mara' }] }, panel: 'ansage' },
    { id: 'aushang_benutzen', verb: 'benutzen', on: 'aushang', if: '!N', panel: 'ansage' },
    { id: 'aushang_lesen', verb: 'ansehen', on: 'aushang', doc: 'antraege', lines: [['mara', 'Three empty sheets. Schenk, Matthes, Captain Boysen. I need to ask them how they’d notice that it’s eight.']] },

    // ---------------------------------------------------------------- Bodo: the hearing
    { id: 'quittung_lesen', verb: 'ansehen', on: 'k9-quittung', doc: 'quittung', lines: ['One parcel, one recipient, one full stop. That’s how it’s done.'] },
    { id: 'saaluhr_e', verb: 'ansehen', on: 'saaluhr', if: 'E', lines: ['FRI 12. I could look at it all day. There is one now.'] },
    { id: 'saaluhr_a', verb: 'ansehen', on: 'saaluhr', if: 'A', lines: ['One minute to eight. The plate still says THU 11. It’s practically leaning forward.'] },
    { id: 'saaluhr_frueh', verb: 'ansehen', on: 'saaluhr', lines: ['Ten past seven, THU 11. The hands know better than the plate.'] },
    { id: 'tisch_bericht', verb: 'benutzen', on: 'ratstisch', if: { all: ['G', '!L'] }, panel: 'verlustmeldung' },
    { id: 'tisch_frueh', verb: 'benutzen', on: 'ratstisch', if: '!G', lines: ['The form for a loss report is ready. What’s missing is somebody who admits that there was a loss.'] },
    { id: 'verlust_lesen', verb: 'ansehen', on: 'verlust', doc: 'verlust', lines: ['Five true lines and a signature. It looks smaller than fifteen years.'] },
    {
      id: 'verlust_stempeln', verb: 'benutzen', on: 'verlust', item: 'k5-stempel', if: { is: 'bodo' }, effects: [{ set: 'V' }],
      lines: [
        ['bodo', 'Loss report, forty-one navigation-aid lamps. Received fifteen years after the loss.'],
        ['bodo', 'Late delivery. This is exactly what the stamp is for.'],
        ['', 'NZ 4. The impression is as straight as all the others. This time it’s also true.'],
        ['bodo', 'That’s the first proper report we’ve had for this case in fifteen years. We can stop delivering it now.'],
        ['quast', 'Thank you, Mr Klee.'],
        ['bodo', 'You’re still owed half a day. The 29th of December, from twelve o’clock. Take the afternoon off.'],
        ['quast', 'It will be …'],
        ['quast', 'I will.'],
        ['sommer', 'Case 41/78 is closed. R-118 is void, and there’s no longer any reason to cancel a Friday. The display may be corrected.'],
      ],
    },
    { id: 'verlust_andere', verb: 'benutzen', on: 'verlust', item: 'k5-stempel', lines: ['Only the custodian can accept it. Bodo should do the stamping.'] },
    { id: 'verlust_nehmen', verb: 'nehmen', on: 'verlust', lines: ['That stays there until it’s been accepted. He’s earned that much order.'] },

    // ---------------------------------------------------------------- Ada: wheel, plate, signal
    {
      id: 'tafel_lesen', verb: 'ansehen', on: 'werktafel', if: { is: 'ada' }, doc: 'werktafel', effects: [{ set: '~a_tafel' }],
      lines: ['Twelve teeth, twice a day. The big wheel, once. I can still do that in my head.'],
    },
    { id: 'tafel_andere', verb: 'ansehen', on: 'werktafel', doc: 'werktafel', lines: ['Teeth and turns. Ada reads this sort of thing the way other people read a menu.'] },
    { id: 'werk_ansehen', verb: 'ansehen', on: 'uhrwerk', if: '!a_rad', panel: 'tagesrad' },
    { id: 'werk_benutzen', verb: 'benutzen', on: 'uhrwerk', panel: 'tagesrad' },
    { id: 'werk_oeffnen', verb: 'oeffnen', on: 'uhrwerk', panel: 'tagesrad' },
    { id: 'werk_fertig', verb: 'ansehen', on: 'uhrwerk', lines: ['Twenty-four teeth, disengaged. It’s only waiting for the signal.'] },
    { id: 'bank_benutzen', verb: 'benutzen', on: 'werkbank', if: { all: [{ is: 'ada' }, '!a_rad'] }, lines: ['I’ll try the wheels straight in the clockwork.'] },
    { id: 'blaetter_voll', verb: 'ansehen', on: 'blaetter', if: 'a_blech', lines: ['Monday to Sunday, all present. Friday’s a little shinier than the rest.'] },
    { id: 'blaetter_luecke', verb: 'ansehen', on: 'blaetter', if: { is: 'ada' }, lines: ['MON, TUE, WED, THU. Then two empty hooks. Then SAT.', 'Friday’s in the Lost Property Office, tag R-11. Miss Tidemann decides when it comes out.'] },
    { id: 'blaetter_andere', verb: 'ansehen', on: 'blaetter', lines: ['Seven places, six weekdays. Ada should see to that.'] },
    ...(['oeffnen', 'benutzen'] as const).flatMap((verb): Rule[] => [
      { id: `schrank_${verb}`, verb, on: 'schrank', if: { all: ['a_fund', '!a_da', { is: 'ada' }] }, effects: [{ set: 'a_da' }, { gain: 'k5-freitag', who: 'ada' }], lines: ['Found, Lost, Both, Other. There it is. R-11, tin, one weekday.', ['', 'The drawer closes with a click that sounds almost satisfied.']] },
      { id: `schrank_${verb}_andere`, verb, on: 'schrank', if: { all: ['a_fund', '!a_da'] }, lines: ['A weekday, unlocked and unattended. Ada should take that. She knows which way up it goes.'] },
    ]),
    { id: 'schrank_leer', verb: 'oeffnen', on: 'schrank', if: 'a_da', lines: ['“Other” is empty now. That’ll be a first.'] },
    { id: 'schrank_zu', verb: 'oeffnen', on: 'schrank', lines: ['“Other” is locked. There’s a slip on it: “R-11. Release by Miss Tidemann only.” In the council chamber, then.'] },
    {
      id: 'blech_rein', verb: 'benutzen', on: 'blaetter', item: 'k5-freitag', if: { is: 'ada' }, effects: [{ set: 'a_blech' }, { lose: 'k5-freitag' }],
      lines: ['FRI. Fits.', ['', 'The plate swings for a moment. Then it hangs still, between Thursday and Saturday.']],
    },
    { id: 'blech_rein_andere', verb: 'benutzen', on: 'blaetter', item: 'k5-freitag', lines: ['One weekday hung the wrong way round, and it’d be my fault. That’s Ada’s job.'] },
    {
      id: 'schild_glocke', verb: 'ansehen', on: 'schild_glocke', if: { is: 'ada' }, doc: 'schild_glocke', effects: [{ set: 'a_glocke' }],
      lines: ['Seven seconds before the hammer lands. It needs a run-up. Like me in the morning.'],
    },
    { id: 'schild_glocke_andere', verb: 'ansehen', on: 'schild_glocke', doc: 'schild_glocke', lines: ['Seconds. Ada collects those.'] },
    { id: 'pult_ansehen', verb: 'ansehen', on: 'pult', if: '!a_zeit', panel: 'zeit' },
    { id: 'pult_benutzen', verb: 'benutzen', on: 'pult', panel: 'zeit' },
    { id: 'pult_oeffnen', verb: 'oeffnen', on: 'pult', panel: 'zeit' },
    { id: 'pult_fertig', verb: 'ansehen', on: 'pult', lines: ['Four, two, seven. It’s all on the remote key.'] },
    { id: 'glocke_ziehen', verb: 'benutzen', on: 'glocke_rathaus', lines: ['Not yet. Ring it once too early, and everyone’s awake except Friday.'] },
    { id: 'linse_benutzen', verb: 'benutzen', on: 'linse', lines: [['schenk', 'Don’t touch. It leaves fingerprints, and you can see those for thirty kilometres.']] },
    { id: 'kater_nehmen', verb: 'nehmen', on: 'kater_stuhl', lines: ['He looks at me as if I had an appointment. I haven’t.'] },
    { id: 'klingel_leise', verb: 'benutzen', on: 'klingel', lines: ['Ding. The cat opens one eye and closes it again. Service, of a kind.'] },
    { id: 'archiv_rein', verb: 'benutzen', on: 'archiv', lines: ['Files only. I’ll come back when I am one.'] },

    // ---------------------------------------------------------------- Friday
    ...(['saaluhr', 'saalfenster'] as const).flatMap((on): Rule[] => [
      {
        id: `taste_${on}`, verb: 'benutzen', on, item: 'k5-taste', if: { all: ['A', 'N', { is: 'ada' }] }, effects: [{ set: 'E' }, { lose: 'k5-taste' }, ...toHearing],
        lines: [
          ['ada', 'The real clock says eight o’clock, Friday. The official display’s about to agree.'],
          ['', 'Click. The bell goes first, then the light, then the radio. And they all arrive at once.'],
          ['', 'The lighthouse stands still and points at the town. One long tone from every kitchen radio. Above the Town Hall it strikes eight.'],
          ['', 'In the chamber clock, a plate drops. THU turns into FRI. Eleven turns into twelve.'],
          ['schenk', 'The light’s stopped. Eight o’clock. My gate is going again.'],
          ['matthes', 'Friday! Plaice! Fresh today!'],
          ['boysen', 'Felt that in my boots! Cast off at nine! By the timetable!'],
          ['rux', 'End of shift.'],
          ['', 'He says it at normal volume. Everybody turns round.'],
          ['ada', 'Last night I only wanted to know who was sending. Now I know. Me.'],
          ['mara', 'For the first time tonight, I don’t have anything to deliver.'],
          ['bodo', 'I haven’t got anything left to sign.'],
          ['', 'Miss Tidemann unfolds a new notice: “Friday will take place after all. Opening hours as usual.”'],
          ['tidemann', 'Subject to the usual exceptions.'],
          ['bodo', 'Your bus. Nine-ten. I can walk you to the stop.'],
          ['mara', 'You’ll get wet.'],
          ['bodo', 'It appears to have stopped.'],
          ['', 'Mara looks out of the window for rather a long time.'],
          ['mara', 'All right. I’ll send you a postcard.'],
          ['ada', 'Put the right date on it.'],
          ['bodo', 'And don’t use a form.'],
          ['mara', 'Promise.'],
        ],
      },
      { id: `taste_${on}_notizen`, verb: 'benutzen', on, item: 'k5-taste', if: { all: ['A', '!N'] }, lines: ['Not yet. If Schenk, Matthes and the captain don’t know what to watch for, half the town will sleep through Friday.'] },
      { id: `taste_${on}_andere`, verb: 'benutzen', on, item: 'k5-taste', if: 'A', lines: ['Ada should press that. She’s been working towards it all night.'] },
      { id: `taste_${on}_blech`, verb: 'benutzen', on, item: 'k5-taste', if: 'V', lines: ['Not yet. The case is closed, but the clock isn’t ready. It can’t drop a plate it hasn’t got.'] },
      { id: `taste_${on}_frueh`, verb: 'benutzen', on, item: 'k5-taste', lines: ['Not yet. It can only strike eight once everything in here has been said and stamped.'] },
    ]),
  ],

  triggers: [
    { id: 'uhr_bereit', if: { all: ['a_rad', 'a_blech', 'a_zeit'] }, effects: [{ set: 'A' }], lines: [['ada', 'Wheel, plate, signal. As far as I’m concerned, it can be Friday.']] },
  ],

  goals: [
    { id: 'z_f', text: 'Ask Dr Quast for his three statements and check them', until: 'F3' },
    { id: 'z_f4', text: 'Tell Ms Sommer what was lost, and when', if: 'F3', until: 'F4' },
    { id: 'z_g', text: 'Ask Dr Quast what happened to the lamps', if: 'F4', until: 'G' },
    { id: 'z_l', text: 'Bodo: write the loss report at the council table', if: 'G', until: 'L' },
    { id: 'z_v', text: 'Bodo: accept the loss report with the stamp', if: 'L', until: 'V' },
    { id: 'z_a1', text: 'Ada: put a normal day back into the clockwork, up in the loft', until: 'a_rad' },
    { id: 'z_a3', text: 'Ada: line up light, radio and bell in the lantern room', until: 'a_zeit' },
    { id: 'z_a2', text: 'Ada: fetch the Friday plate, tag R-11', if: 'V', until: 'a_da' },
    { id: 'z_a4', text: 'Ada: hang Friday back among the weekday plates', if: 'a_da', until: 'a_blech' },
    { id: 'z_n1', text: 'Mara: ask Schenk, Matthes and Captain Boysen how they’ll notice that it’s Friday', until: 'N' },
    { id: 'z_e', text: 'Ada: send the signal from the council chamber', if: { all: ['A', 'N'] }, until: 'E' },
  ],

  insights: [
    { id: 'i_f1', flag: 'F1', text: 'The Harbour Office announced the transfer at 21:10, long before the notice.' },
    { id: 'i_f2', flag: 'F2', text: 'The NZ 4 stamp was in Dr Quast’s office and was still being used.' },
    { id: 'i_f3', flag: 'F3', text: 'Fifteen pink copies, never signed for. The initials are Dr Quast’s.' },
    { id: 'i_f4', flag: 'F4', text: 'Lost: 41 navigation-aid lamps, on Fri 29 Dec 1978. Shown by the recovery note for crate 17. Nobody went missing.' },
    { id: 'i_w19', flag: 'F4', text: 'R-118 is void: the signature was copied from W-19, a request for a new lamp in 1987.' },
    { id: 'i_g', flag: 'G', text: 'Dr Quast: “I never stole anything. I just never stopped explaining it.”' },
    { id: 'i_v', flag: 'V', text: 'Consignment 41/78 has been officially lost since today. At last.' },
    { id: 'i_tafel', flag: '~a_tafel', text: 'The hour wheel has 12 teeth and turns twice a day. The day wheel turns once.' },
    { id: 'i_rad', flag: 'a_rad', text: 'There was a wheel with 32 teeth in the clockwork. That’s why Thursday lasts until eight on Friday morning.' },
    { id: 'i_glocke', flag: 'a_glocke', text: 'Town Hall bell: 7 seconds run-up.' },
    { id: 'i_fund', flag: 'a_fund', text: 'Miss Tidemann has released R-11. Bottom drawer in the Lost Property Office, marked “Other”.' },
    { id: 'i_n1', flag: 'n_schenk', text: 'Schenk never takes his eyes off the light. No bell, no radio.' },
    { id: 'i_n2', flag: 'n_matthes', text: 'Matthes has the radio on by the scales. No light, no bell.' },
    { id: 'i_n3', flag: 'n_boysen', text: 'Captain Boysen feels the Town Hall bell in her boots. No radio, no light.' },
  ],

  hints: [
    { id: 'h_f', question: 'Which sentences aren’t true?', if: '!F3', until: 'F3', stages: ['Two sentences in each statement are true. The third denies something that you’re carrying.', 'A tape from Thursday evening, a stamp from somebody’s office, a pile of pink.', 'Speak to Dr Quast three times. “It was not known before then”: tape. “Not used after April”: stamp. “No further copies”: pink copies.'] },
    { id: 'h_f4', question: 'What exactly was lost?', if: 'F3', until: 'F4', stages: ['One thing, one day, one source. Rumours and lists from this week don’t belong there.', 'What did the crates contain in 1978, and what came back out of the harbour?', 'Speak to Ms Sommer. Lost: 41 navigation-aid lamps. When: Fri 29 Dec 1978. Source: crate 17 and its recovery note. Then ask Dr Quast what happened to the lamps.'] },
    { id: 'h_l', question: 'What goes into the loss report?', if: 'G', until: 'V', stages: ['Bodo writes it at the council table. Only true things, for once.', 'The case number is the one on every delivery note. And the date at the bottom is the real one, not the one on the display.', '41/78 · 29 Dec 1978 · lost before receipt · are withdrawn · Fri 12 Nov 1993. Then, as Bodo, use the NZ 4 stamp with the loss report.'] },
    { id: 'h_a1', question: 'Why doesn’t Thursday end?', if: '!a_rad', until: 'a_rad', stages: ['The Town Hall clock stands above the council chamber. Somebody has been tinkering up there.', 'The plaque by the clockwork says how often the wheels turn each day. Two turns times twelve teeth.', 'As Ada, look at the maintenance plaque in the clock loft, use the clockwork and fit the wheel with 24 teeth.'] },
    { id: 'h_a3', question: 'How does everything arrive at once?', if: '!a_zeit', until: 'a_zeit', stages: ['Every machine takes a different time before anything happens.', 'Lamp and transmitter are written on the trigger desk. The bell has its nameplate in the clock loft.', 'As Ada, read the bell nameplate in the clock loft. Then set the trigger desk in the lantern room: light 4, radio 2, bell 7 seconds before.'] },
    { id: 'h_a2', question: 'Where’s Friday?', if: { all: ['a_rad', '!a_blech'] }, until: 'a_blech', stages: ['The date can only drop when there’s a plate to drop. It’s in the Lost Property Office, tag R-11.', 'Miss Tidemann releases it as soon as the case is closed. She’s standing in the council chamber.', 'After the loss report has been stamped, ask Miss Tidemann for the Friday plate. As Ada, open the filing cabinet in the Lost Property Office and use the plate with the weekday plates.'] },
    { id: 'h_n', question: 'Who notices which signal?', if: '!N', until: 'N', stages: ['Mara should ask each of them. They’ll say what they can hear and see, and what they can’t.', 'Schenk is in the lantern room, Matthes and Captain Boysen are on Harbour Square.', 'Ask all three as Mara, then use the notice board in the council chamber. Schenk: light. Matthes: radio. Boysen: bell.'] },
    { id: 'h_e', question: 'How does it become Friday?', if: { all: ['A', 'N'] }, until: 'E', stages: ['Everything is ready. Somebody just has to set it off.', 'Ada has the remote key. The chamber clock shows whether it works.', 'As Ada, use the remote key with the chamber clock.'] },
  ],

  reactions: [
    { item: 'k9-quittung', on: 'quast', line: '“Delivered,” he reads. He says the word as if he’d only ever seen it written down.' },
    { item: 'k9-quittung', on: 'sommer_saal', line: '“A receipt with a recipient on it,” says Ms Sommer. “I’d almost forgotten what they look like.”' },
    { item: 'k9-quittung', on: 'tidemann_saal', line: '“I was there,” she says. “I stood up for it.”' },
    { item: 'k9-quittung', on: 'boysen', line: '“Arrived!” she calls. “I told you it’d arrive! Fifteen years, but it arrived!”' },
    { item: 'k5-stempel', on: 'tidemann_saal', line: '“Bring it back when it’s finished,” she says. “It knows where it lives.”' },
    { item: 'k5-stempel', on: 'stempelkarussell', line: 'Not back on its hook yet. It still has an appointment upstairs.' },
    { item: 'k5-stempel', on: 'quast', line: 'He looks at the stamp. Then at the place on the table where it isn’t any more.' },
    { item: 'k5-stempel', on: 'aushang', line: 'R-118 has had quite enough stamps already.' },
    { item: 'kassette', on: 'sender', line: 'Send it again? No. This time it should be Friday itself.' },
    { item: 'kassette', on: 'schenk', line: 'Schenk is humming the chorus before the tape even comes out.' },
    { item: 'kassette', on: 'rux', line: '“Headphones, please,” Rux whispers.' },
    { item: 'k5-durchschlaege', on: 'boysen', line: '“All fifteen!” she calls. “I knew somebody would need pink one day!”' },
    { item: 'k5-durchschlaege', on: 'ofen', line: 'That’s exactly how white got lost. No.' },
    { item: 'k5-durchschlaege', on: 'eingang', line: 'They’ve been in enough trays. They can stay on the table.' },
    { item: 'k5-freitag', on: 'fahrplan', line: 'A Friday on the timetable won’t help. It has to go in the clock.' },
    { item: 'k5-freitag', on: 'matthes', line: '“I’ll buy that off you,” she says. “Right now, cash.”' },
    { item: 'k5-freitag', on: 'saaluhr', line: 'The chamber clock only follows along. The plate goes in upstairs, in the loft.' },
    { item: 'k5-freitag', on: 'uhrwerk', line: 'Not between the teeth. Among the weekday plates, right next to it.' },
    { item: 'k5-freitag', on: 'quast', line: '“It would not have been right to throw it away,” he says. And then: “I couldn’t.”' },
    { item: 'k5-taste', on: 'schenk', line: '“Is that the sign?” asks Schenk. “I’ll keep looking at the light, then.”' },
  ],
};
