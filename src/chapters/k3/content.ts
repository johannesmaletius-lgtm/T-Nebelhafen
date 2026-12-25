import { CHARS, type CharId, type Content, type Rule } from '../../core/types';
import { dialogues, schluss } from './dialogues';
import { combine, fallbacks, handover, reactions } from './lines';
import { panels } from './panels';
import { rooms } from './rooms';

/** Sagt, dass ein nötiger Gegenstand bei einer anderen Figur liegt. */
const fehlt = (on: string, wer: CharId, bis: string, items: string[], text: string): Rule[] =>
  (['ansehen', 'benutzen'] as const).map((verb) => ({
    id: `${on}_fehlt_${verb}`, verb, on, lines: [text],
    if: { all: [{ is: wer }, `!${bis}`, { any: items.flatMap((has) => CHARS.filter((c) => c !== wer).map((who) => ({ has, who }))) }] },
  }));

// Fortschrittsflags: A Ankunft (Bodo) · L Liste (Mara) · S Schiff (Ada) · D Schott offen · E Schluss.
// Kleinbuchstaben sind Zwischenschritte, '~' ist reine Kosmetik.
export const content: Content = {
  id: 'nebelhafen-k3',
  end: 'E',
  start: {
    room: 'k3-anleger',
    active: 'mara',
    unlocked: ['mara', 'bodo', 'ada'],
    discovered: ['k3-anleger'],
    inventory: { mara: ['paket'], bodo: ['nachweis'], ada: ['kassette'] },
    rooms: { mara: 'k3-anleger', bodo: 'k3-anleger', ada: 'k3-anleger' },
  },
  intro: [
    ['', 'Pier 2. Officially still Thursday, 25:10.'],
    ['ada', 'Ten past twenty-five. It just says that, up there, as if it were a time.'],
    ['bodo', 'Friday has been cancelled, so Thursday carries on counting. It’s perfectly consistent.'],
    ['mara', 'There she is. Lights on, forty-one names on the passenger list. Nobody’s got off.'],
    ['bodo', 'The cancellation notice only lacks one thing now: confirmation from the ship.'],
    ['ada', 'Then let’s ask the ship.'],
  ],
  rooms,
  dialogues,
  panels,
  reactions,
  fallbacks,
  combine,
  handover,

  actors: [
    { id: 'mara', name: 'Mara' },
    { id: 'bodo', name: 'Bodo' },
    { id: 'ada', name: 'Ada' },
    { id: 'boysen', name: 'Swantje Boysen' },
    { id: 'ansage', name: 'Loudspeaker' },
  ],

  items: [
    { id: 'paket', name: 'Parcel', look: { mara: ['Old Pier 4, crossed out. “Tomorrow”, written across it. The knot on top is a sailor’s knot.', 'I’ve been delivering for nine years. This is the first one that’s come along with me.'], bodo: 'It bears my old stamp. That’s all I know. It’s all I’m allowed to know.', ada: 'Tied up with a sailor’s knot. Interesting.' } },
    { id: 'nachweis', name: 'Maintenance Certificate 23-b', look: { bodo: 'Still valid. One of us has to be.', alle: 'Bodo’s favourite piece of paper. He rarely lets it out of his sight.' } },
    { id: 'kassette', name: 'Time Evidence on Tape', look: { ada: 'Harbour Office, Friday, transfer. Received at 21:10. The ferry was still at sea.', alle: 'The radio message from 21:10. “Transfer.” We’re starting to get an idea of what.' } },
    { id: 'k3-tidenkalender', name: 'Tide Tables 1993', look: { bodo: 'High and low water for every day of the year. Including Friday. The sea hasn’t cancelled anything.', mara: 'Water up, water down. Bodo reads it like a thriller.', ada: 'A clean curve. High water today at 20:30, and falling ever since.' } },
    { id: 'k3-liste', name: 'Passenger List', look: { alle: 'Forty-one names.' } },
    { id: 'k3-echostreifen', name: 'Echo Sounder Strip', look: { ada: 'First the line sinks, then it jumps up in steps. There aren’t any times on it.', alle: 'A line on paper. Ada looks at it and sees a ship.' } },
    { id: 'k3-lukenstreifen', name: 'Hatch Motor Strip', look: { ada: 'The motor drew current twice: once to open, once to close. A long gap in between.', alle: 'Two humps on paper. Ada says that’s a door.' } },
  ],

  rules: [
    // ---------------------------------------------------------------- Paket: bleibt bei Mara
    { id: 'paket_schluss', verb: 'geben', on: 'bodo', item: 'paket', if: { all: ['z_absender', { is: 'mara' }, { in: 'k3-laderaum' }] }, effects: [{ set: 'E' }], lines: schluss },
    { id: 'paket_bodo', verb: 'geben', on: 'bodo', item: 'paket', lines: ['No. I’m keeping it until I know who it’s for.'] },
    { id: 'paket_ada', verb: 'geben', on: 'ada', item: 'paket', lines: ['No. Ada would check whether it hums.'] },
    { id: 'paket_boysen', verb: 'geben', on: 'boysen', item: 'paket', lines: [['boysen', 'Take that away! Once it’s sent, it’s sent!'], 'You sent this?', ['boysen', 'I never said that! I’m barely even here!']] },
    { id: 'paket_kapitaenin', verb: 'geben', on: 'kapitaenin', item: 'paket', lines: [['boysen', 'Not to me! I don’t take returns!']] },
    { id: 'paket_oeffnen', verb: 'oeffnen', on: 'paket', lines: ['Courier’s rule two. It stays shut.'] },

    // ---------------------------------------------------------------- Bodo: Ankunft
    { id: 'fahrplan', verb: 'ansehen', on: 'fahrplan', if: { is: 'bodo' }, doc: 'fahrplan', lines: ['Departs Süderholm 21:05, crossing time ninety minutes. You don’t need a paper strip for that. You need arithmetic.'] },
    { id: 'fahrplan_andere', verb: 'ansehen', on: 'fahrplan', doc: 'fahrplan', lines: ['Another strip: 00:35. Today hasn’t got one of those.'] },
    { id: 'ordnung', verb: 'ansehen', on: 'hafenordnung', if: { is: 'bodo' }, doc: 'hafenordnung', effects: [{ set: 'a_ordnung' }], lines: ['So it has to be announced, but only with evidence. And in case of doubt, the tide decides.', 'Paragraph three is the best one. The ship isn’t evidence, because she isn’t here yet.'] },
    { id: 'ordnung_andere', verb: 'ansehen', on: 'hafenordnung', doc: 'hafenordnung', effects: [{ set: 'a_ordnung' }], lines: ['A ship’s here once somebody says so out loud. And proves the time. That’s Bodo’s department.'] },
    { id: 'staender_nehmen', verb: 'nehmen', on: 'staender', if: { all: ['!a_kalender', { is: 'bodo' }] }, effects: [{ set: 'a_kalender' }, { gain: 'k3-tidenkalender', who: 'bodo' }], lines: ['Between “Discover Süderholm” and “Discover Süderholm Again” there’s a set of tide tables. I’ll take those.'] },
    { id: 'staender_ansehen', verb: 'ansehen', on: 'staender', if: '!a_kalender', lines: ['Brochures from 1986. And behind them, this year’s tide tables. Somebody could take those.'] },
    { id: 'staender_benutzen', verb: 'benutzen', on: 'staender', if: { all: ['!a_kalender', { is: 'bodo' }] }, effects: [{ set: 'a_kalender' }, { gain: 'k3-tidenkalender', who: 'bodo' }], lines: ['There’s a set of tide tables tucked in with the brochures. I’ll take those.'] },
    { id: 'staender_nehmen_andere', verb: 'nehmen', on: 'staender', if: '!a_kalender', lines: ['Tide tables. I’ll leave them for Bodo. He deserves some excitement too.'] },
    { id: 'staender_leer', verb: 'ansehen', on: 'staender', lines: ['Brochures about Süderholm. “Peace, space, nothing moving.” You can tell they tried.'] },
    { id: 'staender_nichts', verb: 'nehmen', on: 'staender', lines: ['The rest is from 1986. Even the recycling wouldn’t have it.'] },
    ...fehlt('dalben', 'bodo', 'a_tide', ['k3-tidenkalender'], 'Somebody else has got the tide tables in their pocket. I won’t calculate without them.'),
    { id: 'dalben_item', verb: 'benutzen', on: 'dalben', item: 'k3-tidenkalender', panel: 'dalben' },
    { id: 'dalben_benutzen', verb: 'benutzen', on: 'dalben', panel: 'dalben' },
    { id: 'dalben_fertig', verb: 'ansehen', on: 'dalben', if: 'a_tide', lines: ['The mark belongs to 22:35. The water has signed for it.'] },
    { id: 'dalben_ansehen', verb: 'ansehen', on: 'dalben', panel: 'dalben' },
    { id: 'kasten_fertig', verb: 'ansehen', on: 'ansagekasten', if: 'A', lines: ['The little lamp’s gone out. The voice sounds like Miss Tidemann’s. No emphasis and no mistakes.'] },
    { id: 'kasten_ansehen', verb: 'ansehen', on: 'ansagekasten', panel: 'ansage' },
    { id: 'kasten_benutzen', verb: 'benutzen', on: 'ansagekasten', panel: 'ansage' },

    // ---------------------------------------------------------------- Mara: Liste
    { id: 'liste_nehmen', verb: 'nehmen', on: 'liste', if: { is: 'mara' }, effects: [{ set: 'l_liste' }, { gain: 'k3-liste', who: 'mara' }], doc: 'liste', lines: ['“Barrel, Greta.” “Beacon, Jens.” “Buoy, Ingo.” Forty-one names, all in the same handwriting.', 'And a remark next to each one, as if somebody had watched them bathing.'] },
    { id: 'liste_nehmen_bodo', verb: 'nehmen', on: 'liste', if: { is: 'bodo' }, lines: ['Forty-one names of complete strangers. That’s delivery work. That’s Mara’s field.'] },
    { id: 'liste_nehmen_ada', verb: 'nehmen', on: 'liste', lines: ['Forty-one names. Mara remembers those for a living. I remember frequencies.'] },
    { id: 'liste_lesen_mara', verb: 'ansehen', on: 'k3-liste', if: { is: 'mara' }, doc: 'liste', lines: ['Greta Barrel, green and stocky. That’s either very rude or very accurate.'] },
    { id: 'liste_lesen', verb: 'ansehen', on: 'k3-liste', doc: 'liste', lines: ['Forty-one names. Mara’s got a memory for names.'] },
    { id: 'seekarte_fertig', verb: 'ansehen', on: 'seekarte', if: 'l_namen', lines: ['Barrel, Beacon, Buoy. All present. Just not on board.'] },
    ...fehlt('seekarte', 'mara', 'l_namen', ['k3-liste'], 'Somebody else has got the passenger list. I need it here in my hand.'),
    { id: 'seekarte_ansehen', verb: 'ansehen', on: 'seekarte', panel: 'seekarte' },
    { id: 'seekarte_benutzen', verb: 'benutzen', on: 'seekarte', panel: 'seekarte' },
    { id: 'seekarte_item', verb: 'benutzen', on: 'seekarte', item: 'k3-liste', panel: 'seekarte' },
    { id: 'tarif', verb: 'ansehen', on: 'tariftafel', if: { is: 'mara' }, doc: 'tariftafel', effects: [{ set: 'l_tarif' }], lines: ['Adults, children, dogs, bicycles, single crates. Crates are the cheapest. They don’t complain, either.'] },
    { id: 'tarif_andere', verb: 'ansehen', on: 'tariftafel', doc: 'tariftafel', effects: [{ set: 'l_tarif' }], lines: ['Five fares. A dog costs less than a bicycle. It’s harder to lean against a wall, though.'] },
    {
      id: 'kasse_kurz', verb: 'ansehen', on: 'kasse', if: { all: ['!l_kasse', 'l_liste', { is: 'mara' }, { mode: 'entspannt' }] }, effects: [{ set: 'l_kasse' }],
      lines: ['DM 168.10 for forty-one tickets. That’s 4.10 each.', 'Nobody travels for 4.10, not on this fare board. Not even a dog. What travels for 4.10 is a crate.', ['', 'At the bottom of the till receipt there’s a case number: 41/78.']],
    },
    {
      id: 'kasse_kurz_benutzen', verb: 'benutzen', on: 'kasse', if: { all: ['!l_kasse', 'l_liste', { is: 'mara' }, { mode: 'entspannt' }] }, effects: [{ set: 'l_kasse' }],
      lines: ['DM 168.10 divided by forty-one. The till says 4.10 each.', 'Nobody travels for 4.10, not on this fare board. Not even a dog. What travels for 4.10 is a crate.', ['', 'At the bottom of the till receipt there’s a case number: 41/78.']],
    },
    { id: 'kasse_fertig', verb: 'ansehen', on: 'kasse', if: 'l_kasse', lines: ['Forty-one times fare S. The till never claimed they were people.'] },
    { id: 'kasse_ansehen', verb: 'ansehen', on: 'kasse', panel: 'kasse' },
    { id: 'kasse_benutzen', verb: 'benutzen', on: 'kasse', panel: 'kasse' },
    { id: 'kasse_oeffnen', verb: 'oeffnen', on: 'kasse', lines: ['A hundred and sixty-eight marks and ten pfennigs, all in coins. Who pays something like that with the right change?'] },
    { id: 'karten_nehmen', verb: 'nehmen', on: 'baenke', lines: ['Then there’d be forty. And somebody would count.'] },
    { id: 'baenke_reden', verb: 'reden', on: 'baenke', lines: ['“Good evening.”', ['', 'Forty-one seat cards say nothing.']] },
    { id: 'baenke_setzen', verb: 'benutzen', on: 'baenke', lines: ['They’re all reserved. I’d rather stand.'] },

    // ---------------------------------------------------------------- Ada: das Schiff erinnert sich
    { id: 'lot_fertig', verb: 'ansehen', on: 'echolot', if: 's_echo', lines: ['One line, calm and sharp. That’s what honesty looks like.'] },
    { id: 'lot_ansehen', verb: 'ansehen', on: 'echolot', panel: 'echolot' },
    { id: 'lot_benutzen', verb: 'benutzen', on: 'echolot', panel: 'echolot' },
    { id: 'schalt_leer', verb: 'oeffnen', on: 'schaltkasten', if: 's_luke', lines: ['The roller’s empty. The strip’s in better hands.'] },
    {
      id: 'schalt_oeffnen', verb: 'oeffnen', on: 'schaltkasten', if: { is: 'ada' }, effects: [{ set: 's_luke' }, { gain: 'k3-lukenstreifen', who: 'ada' }],
      lines: ['Four screws, four seconds.', 'The recorder on the hatch motor. It drew current twice tonight. The hatch was open, and then it was shut again.'],
    },
    { id: 'schalt_andere', verb: 'oeffnen', on: 'schaltkasten', lines: ['Screwed shut. Ada’s got the right screwdriver for every screw. And for every wrong one, too.'] },
    { id: 'schalt_benutzen', verb: 'benutzen', on: 'schaltkasten', lines: ['The red lever opens the cargo hatch. Or closes it. I’d like to know when somebody last did either.'] },
    { id: 'schalt_ansehen', verb: 'ansehen', on: 'schaltkasten', if: { all: [{ is: 'ada' }, '!s_luke'] }, lines: ['A recorder for the current in the hatch motor. Today’s strip ought to be behind that cover.'] },
    { id: 'schalt_ansehen_andere', verb: 'ansehen', on: 'schaltkasten', lines: ['A grey box with a red lever. A needle’s been drawing humps on paper. That’s one for Ada.'] },
    { id: 'logbuch', verb: 'ansehen', on: 'logbuch', if: { is: 'ada' }, doc: 'logbuch', effects: [{ set: 's_log' }], lines: ['Tied up at 22:35, with a jolt. Every recorder on board will have felt that. I can line up times with it.'] },
    { id: 'logbuch_andere', verb: 'ansehen', on: 'logbuch', doc: 'logbuch', effects: [{ set: 's_log' }], lines: ['Tied up at 22:35, with a good hard jolt. Ada ought to know that.'] },
    { id: 'logbuch_oeffnen', verb: 'oeffnen', on: 'logbuch', doc: 'logbuch', effects: [{ set: 's_log' }], lines: ['Tied up at 22:35, with a good hard jolt. No entry after that.'] },
    { id: 'tisch_fertig', verb: 'ansehen', on: 'schreiberpult', if: 'S', lines: ['Three strips, one ruler, one time: 22:50.'] },
    ...fehlt('schreiberpult', 'ada', 'S', ['k3-echostreifen', 'k3-lukenstreifen'], 'I need both strips here on the desk. Somebody else has got one of them.'),
    { id: 'tisch_ansehen', verb: 'ansehen', on: 'schreiberpult', panel: 'streifen' },
    { id: 'tisch_benutzen', verb: 'benutzen', on: 'schreiberpult', panel: 'streifen' },
    { id: 'tisch_echo', verb: 'benutzen', on: 'schreiberpult', item: 'k3-echostreifen', panel: 'streifen' },
    { id: 'tisch_luke', verb: 'benutzen', on: 'schreiberpult', item: 'k3-lukenstreifen', panel: 'streifen' },
    { id: 'funk_ada', verb: 'ansehen', on: 'funkgeraet', if: { is: 'ada' }, lines: ['Last contact: Harbour Office, 22:20. That’s when somebody gave her 00:35. Before she’d even tied up.'] },
    { id: 'funk', verb: 'ansehen', on: 'funkgeraet', lines: ['There’s static on the Harbour Office’s channel. The Harbour Office is probably static too.'] },
    { id: 'rad_drehen', verb: 'benutzen', on: 'steuerrad', lines: [['boysen', 'Hands off that wheel! I’ve failed to arrive once tonight already!']] },
    { id: 'glocke_laeuten_k3', verb: 'benutzen', on: 'glocke_k3', lines: [['', 'It goes “pff”.'], ['boysen', 'Not until I’m here! We’re doing this properly!']] },
    { id: 'nock_oeffnen', verb: 'oeffnen', on: 'nock', lines: [['boysen', 'That stays shut! One step out there and I’ve arrived without permission!']] },
    { id: 'buero_oeffnen', verb: 'oeffnen', on: 'buero', lines: ['Shut. There’s a note in the window: “Back in a minute.” The paper’s gone yellow.'] },
    { id: 'umriss_reden', verb: 'reden', on: 'umriss', lines: ['Hello up there!', ['boysen', 'There’s nobody here!'], 'That sounded like somebody.'] },
    { id: 'moewe_reden', verb: 'reden', on: 'moewe', lines: ['She screams back, once. That’s the clearest conversation I’ve had all night.'] },
    { id: 'leine', verb: 'benutzen', on: 'poller', lines: ['Then she really wouldn’t be here yet. Better not.'] },

    // ---------------------------------------------------------------- Laderaum
    { id: 'abdruecke_fertig', verb: 'ansehen', on: 'abdruecke', if: 'z_kran', lines: ['Five times eight, plus one. Greta Barrel must have stood right at the front. She seems the type.'] },
    { id: 'abdruecke_ansehen', verb: 'ansehen', on: 'abdruecke', panel: 'kran' },
    { id: 'abdruecke_benutzen', verb: 'benutzen', on: 'abdruecke', panel: 'kran' },
    { id: 'block_fertig', verb: 'ansehen', on: 'block', if: 'z_block', lines: ['To: Fish Hall, Bay E-7. In graphite, but valid.'] },
    { id: 'block_ansehen', verb: 'ansehen', on: 'block', panel: 'block' },
    { id: 'block_benutzen', verb: 'benutzen', on: 'block', panel: 'block' },
    { id: 'block_nehmen', verb: 'nehmen', on: 'block', lines: ['It’s screwed to the desk. The pencil’s tied on. They’ve learned from experience.'] },
    { id: 'pumpe_benutzen', verb: 'benutzen', on: 'pumpe', lines: [['', 'It gurgles. The last bit of water disappears.'], ['boysen', 'Thank you! I usually have to do that myself, every November!']] },
  ],

  triggers: [
    {
      id: 'salon', if: { in: 'k3-salon' },
      lines: [
        ['', 'There are forty-one seat cards along the benches. The luggage rack is empty. Not one cushion has been sat on.'],
        'Hello?',
        ['', 'The ship’s loudspeaker crackles.'],
        ['boysen', 'This is nobody speaking! There’s nobody on board, either!'],
        'That came from the wheelhouse.',
      ],
    },
    { id: 'l_fertig', if: { all: ['l_namen', 'l_kasse'] }, effects: [{ set: 'L' }], lines: [['mara', 'They’re named like buoys and they travel like crates. These passengers were never going to ask for sandwiches.']] },
    { id: 'alle_drei', if: { all: ['A', 'L', 'S', '!D'] }, lines: ['She’s arrived, the fares are paid and the ship’s been emptied. That’s enough for a word with the captain.'] },
    {
      id: 'laderaum', if: { all: ['D', { in: 'k3-laderaum' }] }, effects: [{ set: 'z_da' }, { goto: 'k3-laderaum', who: 'all' }],
      lines: [
        ['', 'The hold is empty. There are rectangles on the wet floor. A lot of rectangles.'],
        ['bodo', 'Forty-one. I counted twice.'],
        ['ada', 'The rain’s only coming in under the hatch. The floor’s wet everywhere, though.'],
        ['boysen', 'Go on, then! Work it out! I’m bursting here!'],
      ],
    },
  ],

  goals: [
    { id: 'z3_salon', text: 'Go aboard the Henriette and find somebody', until: 'a_frage' },
    { id: 'z3_ordnung', text: 'Read in the Harbour Regulations when a ship counts as arrived', if: 'a_frage', until: 'a_ordnung' },
    { id: 'z3_tide', text: 'Bodo: prove the real arrival time with the tide', if: { all: ['a_frage', 'a_ordnung'] }, until: 'a_tide' },
    { id: 'z3_ansage', text: 'Bodo: announce the arrival', if: 'a_tide', until: 'A' },
    { id: 'z3_liste', text: 'Mara: find out who’s on the passenger list', until: 'l_namen' },
    { id: 'z3_kasse', text: 'Mara: check which fare the passengers paid', if: 'l_liste', until: 'l_kasse' },
    { id: 'z3_echo', text: 'Ada: get the echo sounder to talk', until: 's_echo' },
    { id: 'z3_luke', text: 'Ada: find out when the cargo hatch was last open', if: 's_echo', until: 's_luke' },
    { id: 'z3_streifen', text: 'Ada: read off at the recorder desk when the ship got lighter', if: { all: ['s_echo', 's_luke'] }, until: 'S' },
    { id: 'z3_boysen', text: 'Tell the captain what we know', if: { all: ['A', 'L', 'S'] }, until: 'D' },
    { id: 'z3_laderaum', text: 'Go through the green door into the hold', if: 'D', until: 'z_da' },
    { id: 'z3_kran', text: 'Work out how the prints on the floor were made', if: 'z_da', until: 'z_kran' },
    { id: 'z3_block', text: 'Bodo: make the writing on the pad readable', if: 'z_kran', until: 'z_block' },
    { id: 'z3_paket', text: 'Mara: ask Boysen about the parcel', if: 'z_block', until: 'z_absender' },
    { id: 'z3_uebergabe', text: 'Mara: give Bodo the parcel', if: 'z_absender', until: 'E' },
  ],

  insights: [
    { id: 'i3_frage', flag: 'a_frage', text: 'Captain Boysen isn’t allowed to arrive before 00:35. The official Thursday never gets to that time.' },
    { id: 'i3_ordnung', flag: 'a_ordnung', text: 'A ship has arrived once her arrival has been announced, with a time that’s been proved. In case of doubt, the tide decides.' },
    { id: 'i3_tide', flag: 'a_tide', text: 'The paint on the mooring post proves it: the Henriette tied up at 22:35.' },
    { id: 'i3_liste', flag: 'l_liste', text: 'There are forty-one names on the passenger list, all in one handwriting.' },
    { id: 'i3_tarif', flag: 'l_tarif', text: 'Fares in DM: A adults 12.30. C children 6.20. D dogs 4.20. B bicycles 5.40. S single crate 4.10.' },
    { id: 'i3_namen', flag: 'l_namen', text: 'The passengers are named like sea marks. Their seats are the numbers on the chart.' },
    { id: 'i3_kasse', flag: 'l_kasse', text: 'What was paid for was forty-one single crates, case 41/78. No passengers.' },
    { id: 'i3_log', flag: 's_log', text: 'According to the log, the ship was tied up at 22:35, with a good hard jolt.' },
    { id: 'i3_s', flag: 'S', text: 'At 22:50 the ship began to get lighter: five big steps and one small one.' },
    { id: 'i3_kran', flag: 'z_kran', text: 'The passengers were crates. The crane lifted eight at a time, five times. One went on the handcart.' },
    { id: 'i3_block', flag: 'z_block', text: 'Storage slip: 41 crates, 22:50, to the Fish Hall, Bay E-7.' },
    { id: 'i3_absender', flag: 'z_absender', text: 'Boysen sent the parcel to the custodian of case 41/78. That’s Bodo.' },
    { id: 'i3_e', flag: 'E', text: 'On paper Bodo has resigned as custodian, so he can’t accept the parcel. Not yet.' },
  ],

  hints: [
    { id: 'h3_a1', question: 'How does a ship arrive if she isn’t allowed to be here?', if: { any: ['!a_frage', '!a_ordnung'] }, until: 'a_tide', stages: ['There’s somebody on that ship. You can hear them.', 'The captain in the wheelhouse can tell you why she mustn’t talk. The rule for it is posted on the pier.', 'Go through the lounge to the wheelhouse and ask Swantje Boysen why she isn’t allowed to talk. Then read the Harbour Regulations on the pier.'] },
    { id: 'h3_a2', question: 'How do you prove the real arrival time?', if: { all: ['a_frage', 'a_ordnung'] }, until: 'a_tide', stages: ['The ship left a mark when she tied up, and the water’s been falling ever since.', 'Bodo needs the tide tables from the lounge. The paint on the mooring post fits two times, but only one of them is after she left at 21:05.', 'With Bodo, take the tide tables from the brochure rack. Use the mooring post with him and set the time to 22:35.'] },
    { id: 'h3_a3', question: 'How do you announce an arrival?', if: 'a_tide', until: 'A', stages: ['The box by the loudspeaker mast only knows single words.', 'The Harbour Regulations give the order: the ship, the fact, the time. The hours come before the minutes.', 'With Bodo, use the announcement box: The Henriette, arrived, at, twenty-two, thirty-five.'] },
    { id: 'h3_l1', question: 'Who are the passengers?', if: '!l_namen', until: 'l_namen', stages: ['The names sound as if you’ve read them before. Just not on a doorbell.', 'Mara should compare the passenger list from the lounge with the chart in the wheelhouse. The remarks don’t describe faces.', 'With Mara, take the list in the lounge and use the chart in the wheelhouse. Greta is the green barrel, Ingo the red ball, Jens the wooden frame, Lotte the scruffy branch, Anders the tall red pole, Eva the light.'] },
    { id: 'h3_l2', question: 'What did the passengers pay?', if: 'l_liste', until: 'l_kasse', stages: ['DM 168.10 isn’t much for forty-one people.', 'The fare board in the lounge explains the letters on the till. You already know how many tickets there were.', 'Read the fare board in the lounge. Then use the till with Mara: fare S, 41 tickets.'] },
    { id: 'h3_s1', question: 'What does the echo sounder know?', if: '!s_echo', until: 's_echo', stages: ['The picture’s blurred because somebody’s been at the controls.', 'The range has to suit the depth at the quay. It’s on a sign on the pier: 4 metres.', 'With Ada, use the echo sounder in the wheelhouse. Range 5 m, gain in the middle, then print.'] },
    { id: 'h3_s2', question: 'When did the ship get lighter?', if: 's_echo', until: 'S', stages: ['One strip on its own hasn’t got a time. Several strips remember the same jolt.', 'There’s a recorder in the hatch control box in the lounge, too. And the log says when the ship tied up.', 'With Ada, open the hatch control box, read the log and use the recorder desk in the wheelhouse. All the jolts go to 22:35, the ruler to 22:50.'] },
    { id: 'h3_d', question: 'How do we get into the hold?', if: { all: ['A', 'L', 'S'] }, until: 'z_da', stages: ['Boysen isn’t allowed to tell you anything. She can confirm all of it, though.', 'You know when she arrived, who travelled and when the ship was emptied. Tell her.', 'Talk to Boysen in the wheelhouse: “We’ve worked it out.” Then go through the green door in the lounge.'] },
    { id: 'h3_z1', question: 'How did the passengers get off the ship?', if: 'z_da', until: 'z_kran', stages: ['Count the compartments in the crane frame.', 'Five frames of eight make forty. That leaves the print with the cart tracks.', 'Put the frame down flat on A1, E1, B3 and A5. Turn it and put it upright on F3.'] },
    { id: 'h3_z2', question: 'Where did the crates go?', if: 'z_kran', until: 'z_block', stages: ['The top sheet’s missing. The one underneath felt every word.', 'Bodo’s got a soft pencil. It will bring up the grooves in the writing pad.', 'With Bodo, use the writing pad, shade every line and choose “To: Fish Hall, Bay E-7”.'] },
    { id: 'h3_z3', question: 'Who’s the parcel for?', if: 'z_block', until: 'E', stages: ['Boysen wanted to talk about the cargo first and the post afterwards.', 'Mara should ask her now. The recipient is closer than you’d think.', 'With Mara, talk to Boysen about the parcel. Then give the parcel to Bodo.'] },
  ],
};
