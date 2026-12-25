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
    ['', 'Pier 2, Nebelhafen harbour. It’s the middle of the night, and the official clock shows 25:10.'],
    ['ada', 'My watch says ten past one on Friday morning. Why does that sign say twenty-five?'],
    ['bodo', 'Because the Town Hall has cancelled Friday. As long as that order stands, Thursday just keeps counting.'],
    ['mara', 'And we’ve seen the order. It’s based on one old delivery, number 41/78, which has been missing since 1978.'],
    ['bodo', 'It also needs a confirmation from this ferry, the Henriette, that the delivery has arrived. That page is missing.'],
    ['mara', 'So we ask on board what she really brought tonight. The list says forty-one passengers, but nobody has seen a single one get off.'],
    ['ada', 'There’s somebody in the wheelhouse. The gangway’s down, so let’s go and ask.'],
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
    { id: 'paket', name: 'Parcel', look: { mara: ['The parcel from Harbour Square. The address, Old Pier 4, is crossed out, and somebody has written “Tomorrow” over it.', 'It’s tied with a sailor’s knot. Perhaps somebody on this ship knows who sent it.'], bodo: 'Mara’s parcel. It carries the NZ 4 stamp, the old stamp of my department, and I’d like to know who still uses it.', ada: 'Mara’s parcel, tied with a sailor’s knot. So whoever packed it works on a boat.' } },
    { id: 'nachweis', name: 'Maintenance Certificate 23-b', look: { bodo: 'My certificate for the lighthouse, valid until I’m told otherwise. Here on the ship it won’t open anything.', alle: 'Bodo’s certificate, which got us into the lighthouse. He keeps it because it still has his real title on it.' } },
    { id: 'kassette', name: 'Time Evidence on Tape', look: { ada: 'The radio message I recorded at 21:10: “Harbour Office, Friday, transfer.” The ferry was still at sea then, so somebody knew what was coming.', alle: 'Ada’s recording of the message from 21:10, about a “transfer”. Whatever was transferred may have come on this ferry.' } },
    { id: 'k3-tidenkalender', name: 'Tide Tables 1993', look: { bodo: 'High and low water for every hour of this year. With this I can work out when the ferry left that paint on the mooring post.', mara: 'This year’s tide tables. Bodo wants them for the paint on the mooring post.', ada: 'High water was at 20:30 tonight, and it’s been falling since. Bodo can use that for the paint on the mooring post.' } },
    { id: 'k3-liste', name: 'Passenger List', look: { alle: 'Forty-one names.' } },
    { id: 'k3-echostreifen', name: 'Echo Sounder Strip', look: { ada: 'The depth under the ship. She sinks with the tide and then rises in steps, but the strip has no times on it.', alle: 'A paper strip from the echo sounder. Ada says it shows the ship getting lighter.' } },
    { id: 'k3-lukenstreifen', name: 'Hatch Motor Strip', look: { ada: 'The hatch motor ran twice, once to open and once to close. I need to know when, and this strip has no times either.', alle: 'A paper strip from the hatch motor. Ada says it shows the hatch opening and closing.' } },
  ],

  rules: [
    // ---------------------------------------------------------------- Paket: bleibt bei Mara
    { id: 'paket_schluss', verb: 'geben', on: 'bodo', item: 'paket', if: { all: ['z_absender', { is: 'mara' }, { in: 'k3-laderaum' }] }, effects: [{ set: 'E' }], lines: schluss },
    { id: 'paket_bodo', verb: 'geben', on: 'bodo', item: 'paket', lines: ['Not yet. I’ll hand this parcel over when I know who it’s meant for.'] },
    { id: 'paket_ada', verb: 'geben', on: 'ada', item: 'paket', lines: ['No, the parcel stays with me. I’m responsible for it until somebody signs.'] },
    { id: 'paket_boysen', verb: 'geben', on: 'boysen', item: 'paket', lines: [['boysen', 'Not to me! I don’t need it back!'], 'Back? So it was you who sent it?', ['boysen', 'First the cargo, then the post! Ask me again when you know what I carried!']] },
    { id: 'paket_kapitaenin', verb: 'geben', on: 'kapitaenin', item: 'paket', lines: [['boysen', 'Not to me! It took me long enough to get rid of it!'], 'Then I need to know who it’s for.'] },
    { id: 'paket_oeffnen', verb: 'oeffnen', on: 'paket', lines: ['No. It’s addressed to somebody, and until I know who that is, it stays shut.'] },

    // ---------------------------------------------------------------- Bodo: Ankunft
    { id: 'fahrplan', verb: 'ansehen', on: 'fahrplan', if: { is: 'bodo' }, doc: 'fahrplan', lines: ['The ferry left Süderholm at 21:05 and needs ninety minutes, so she was due here at 22:35.', 'But somebody has pasted a new time over that: 00:35. If we can prove the real one, we know who’s right.'] },
    { id: 'fahrplan_andere', verb: 'ansehen', on: 'fahrplan', doc: 'fahrplan', lines: ['The timetable says the ferry arrives at 22:35. Somebody has pasted 00:35 over it, like on the timetable in Harbour Square.'] },
    { id: 'ordnung', verb: 'ansehen', on: 'hafenordnung', if: { is: 'bodo' }, doc: 'hafenordnung', effects: [{ set: 'a_ordnung' }], lines: ['So a ship has arrived when it’s been announced over the loudspeaker, with a time that’s been proved.', 'And if there’s any doubt, the tide decides. The ferry left paint on that mooring post, so perhaps the tide can tell us when.'] },
    { id: 'ordnung_andere', verb: 'ansehen', on: 'hafenordnung', doc: 'hafenordnung', effects: [{ set: 'a_ordnung' }], lines: ['A ship counts as arrived when it’s announced over the loudspeaker, with a proved time. That’s a job for Bodo.'] },
    { id: 'staender_nehmen', verb: 'nehmen', on: 'staender', if: { all: ['!a_kalender', { is: 'bodo' }] }, effects: [{ set: 'a_kalender' }, { gain: 'k3-tidenkalender', who: 'bodo' }], lines: ['Behind the brochures there’s a copy of this year’s tide tables. With those I can work out when the ferry reached the pier.'] },
    { id: 'staender_ansehen', verb: 'ansehen', on: 'staender', if: '!a_kalender', lines: ['Brochures about the island of Süderholm, all from 1986. But behind them are this year’s tide tables, and Bodo could use those.'] },
    { id: 'staender_benutzen', verb: 'benutzen', on: 'staender', if: { all: ['!a_kalender', { is: 'bodo' }] }, effects: [{ set: 'a_kalender' }, { gain: 'k3-tidenkalender', who: 'bodo' }], lines: ['Behind the brochures there’s a copy of this year’s tide tables. With those I can work out when the ferry reached the pier.'] },
    { id: 'staender_nehmen_andere', verb: 'nehmen', on: 'staender', if: '!a_kalender', lines: ['There are tide tables behind the brochures. Bodo’s the one who can read them, so he should take them.'] },
    { id: 'staender_leer', verb: 'ansehen', on: 'staender', lines: ['Only the brochures are left. “Süderholm: peace, space, nothing moving.” They won’t help us tonight.'] },
    { id: 'staender_nichts', verb: 'nehmen', on: 'staender', lines: ['Just brochures from 1986. We’ve already got the tide tables.'] },
    ...fehlt('dalben', 'bodo', 'a_tide', ['k3-tidenkalender'], 'I need the tide tables to work out the time from this paint. One of the others is carrying them.'),
    { id: 'dalben_item', verb: 'benutzen', on: 'dalben', item: 'k3-tidenkalender', panel: 'dalben' },
    { id: 'dalben_benutzen', verb: 'benutzen', on: 'dalben', panel: 'dalben' },
    { id: 'dalben_fertig', verb: 'ansehen', on: 'dalben', if: 'a_tide', lines: ['The paint is level with the ferry’s rail at 22:35. That’s when she really tied up.'] },
    { id: 'dalben_ansehen', verb: 'ansehen', on: 'dalben', panel: 'dalben' },
    { id: 'kasten_fertig', verb: 'ansehen', on: 'ansagekasten', if: 'A', lines: ['The arrival’s been announced, so the captain may talk now. The recorded voice was Miss Tidemann’s, from the Lost Property Office.'] },
    { id: 'kasten_ansehen', verb: 'ansehen', on: 'ansagekasten', panel: 'ansage' },
    { id: 'kasten_benutzen', verb: 'benutzen', on: 'ansagekasten', panel: 'ansage' },

    // ---------------------------------------------------------------- Mara: Liste
    { id: 'liste_nehmen', verb: 'nehmen', on: 'liste', if: { is: 'mara' }, effects: [{ set: 'l_liste' }, { gain: 'k3-liste', who: 'mara' }], doc: 'liste', lines: ['Greta Barrel, Jens Beacon, Ingo Buoy: forty-one names, all in the same handwriting.', 'And the remarks are odd: “Green, stocky, flat on top.” Nobody describes a passenger like that, so what are they describing?'] },
    { id: 'liste_nehmen_bodo', verb: 'nehmen', on: 'liste', if: { is: 'bodo' }, lines: ['The list of tonight’s passengers. Mara finds people for a living, so she should have it.'] },
    { id: 'liste_nehmen_ada', verb: 'nehmen', on: 'liste', lines: ['The list of tonight’s passengers. Mara’s good with names and addresses, so I’ll leave it to her.'] },
    { id: 'liste_lesen_mara', verb: 'ansehen', on: 'k3-liste', if: { is: 'mara' }, doc: 'liste', lines: ['Surnames like Barrel, Buoy and Beacon, and remarks about shapes and colours. I’ve seen those words together before, on a sea chart.'] },
    { id: 'liste_lesen', verb: 'ansehen', on: 'k3-liste', doc: 'liste', lines: ['Forty-one passengers in one handwriting, with very strange remarks. Mara wants to compare them with something.'] },
    { id: 'seekarte_fertig', verb: 'ansehen', on: 'seekarte', if: 'l_namen', lines: ['Greta Barrel, Ingo Buoy and all the others, exactly where they belong. They were never on the ship.'] },
    ...fehlt('seekarte', 'mara', 'l_namen', ['k3-liste'], 'I want to compare this chart with the passenger list. One of the others is carrying it.'),
    { id: 'seekarte_ansehen', verb: 'ansehen', on: 'seekarte', panel: 'seekarte' },
    { id: 'seekarte_benutzen', verb: 'benutzen', on: 'seekarte', panel: 'seekarte' },
    { id: 'seekarte_item', verb: 'benutzen', on: 'seekarte', item: 'k3-liste', panel: 'seekarte' },
    { id: 'tarif', verb: 'ansehen', on: 'tariftafel', if: { is: 'mara' }, doc: 'tariftafel', effects: [{ set: 'l_tarif' }], lines: ['Adults pay 12.30, dogs 4.20, and a single crate of freight 4.10. With that I can check what the forty-one passengers were charged.'] },
    { id: 'tarif_andere', verb: 'ansehen', on: 'tariftafel', doc: 'tariftafel', effects: [{ set: 'l_tarif' }], lines: ['The fares: A for adults down to S for a single crate. The ticket till underneath uses the same letters.'] },
    {
      id: 'kasse_kurz', verb: 'ansehen', on: 'kasse', if: { all: ['!l_kasse', 'l_liste', { is: 'mara' }, { mode: 'entspannt' }] }, effects: [{ set: 'l_kasse' }],
      lines: ['Tonight’s receipt says DM 168.10 for forty-one tickets. That’s 4.10 each.', 'On the fare board, 4.10 is the price for a single crate. So they weren’t passengers, they were freight.', ['', 'At the bottom of the receipt there’s a number: 41/78, the old delivery from the Town Hall order.']],
    },
    {
      id: 'kasse_kurz_benutzen', verb: 'benutzen', on: 'kasse', if: { all: ['!l_kasse', 'l_liste', { is: 'mara' }, { mode: 'entspannt' }] }, effects: [{ set: 'l_kasse' }],
      lines: ['Tonight’s receipt says DM 168.10 for forty-one tickets. That’s 4.10 each.', 'On the fare board, 4.10 is the price for a single crate. So they weren’t passengers, they were freight.', ['', 'At the bottom of the receipt there’s a number: 41/78, the old delivery from the Town Hall order.']],
    },
    { id: 'kasse_fertig', verb: 'ansehen', on: 'kasse', if: 'l_kasse', lines: ['Forty-one times the fare for a single crate, booked under number 41/78. The till knew all along that they weren’t people.'] },
    { id: 'kasse_ansehen', verb: 'ansehen', on: 'kasse', panel: 'kasse' },
    { id: 'kasse_benutzen', verb: 'benutzen', on: 'kasse', panel: 'kasse' },
    { id: 'kasse_oeffnen', verb: 'oeffnen', on: 'kasse', lines: ['DM 168.10, counted out exactly. Whoever paid for forty-one passengers knew the price beforehand.'] },
    { id: 'karten_nehmen', verb: 'nehmen', on: 'baenke', lines: ['Forty-one seat cards, one for each name on the list. I’ll leave them where they are, so nobody can say we changed anything.'] },
    { id: 'baenke_reden', verb: 'reden', on: 'baenke', lines: ['Is anybody here?', ['', 'Forty-one reserved seats, and not a sound.']] },
    { id: 'baenke_setzen', verb: 'benutzen', on: 'baenke', lines: ['Every seat is reserved for somebody on the passenger list. I’d rather find out who they are first.'] },

    // ---------------------------------------------------------------- Ada: das Schiff erinnert sich
    { id: 'lot_fertig', verb: 'ansehen', on: 'echolot', if: 's_echo', lines: ['One clear line: she sinks with the tide and then rises in steps. That’s cargo leaving the ship.'] },
    { id: 'lot_ansehen', verb: 'ansehen', on: 'echolot', panel: 'echolot' },
    { id: 'lot_benutzen', verb: 'benutzen', on: 'echolot', panel: 'echolot' },
    { id: 'schalt_leer', verb: 'oeffnen', on: 'schaltkasten', if: 's_luke', lines: ['The box is empty. I’ve already got the strip from its recorder.'] },
    {
      id: 'schalt_oeffnen', verb: 'oeffnen', on: 'schaltkasten', if: { is: 'ada' }, effects: [{ set: 's_luke' }, { gain: 'k3-lukenstreifen', who: 'ada' }],
      lines: ['Four screws, and it’s open. There’s a recorder inside that writes down whenever the hatch motor runs.', 'It ran twice tonight, so the hatch was opened and closed again. I’ll take the strip and compare it with the echo sounder’s.'],
    },
    { id: 'schalt_andere', verb: 'oeffnen', on: 'schaltkasten', lines: ['The box for the cargo hatch, and it’s screwed shut. Ada has the tools for that.'] },
    { id: 'schalt_benutzen', verb: 'benutzen', on: 'schaltkasten', lines: ['The red lever moves the cargo hatch. Before anybody touches it, I want to know when it was last used, and the recorder inside will tell us.'] },
    { id: 'schalt_ansehen', verb: 'ansehen', on: 'schaltkasten', if: { all: [{ is: 'ada' }, '!s_luke'] }, lines: ['The control box for the cargo hatch. There’s a recorder inside that writes down every time the motor runs, so I should open it.'] },
    { id: 'schalt_ansehen_andere', verb: 'ansehen', on: 'schaltkasten', lines: ['The control box for the cargo hatch, with a paper recorder inside. If we want to know when the hatch was open, Ada should look in there.'] },
    { id: 'logbuch', verb: 'ansehen', on: 'logbuch', if: { is: 'ada' }, doc: 'logbuch', effects: [{ set: 's_log' }], lines: ['“22:35, tied up at Nebelhafen, with a good hard jolt.” Every recorder on board will have felt that.', 'So wherever a strip shows a jolt, it was 22:35. That gives me the time.'] },
    { id: 'logbuch_andere', verb: 'ansehen', on: 'logbuch', doc: 'logbuch', effects: [{ set: 's_log' }], lines: ['“22:35, tied up at Nebelhafen, with a good hard jolt.” After that the captain stopped writing. Ada can use that time.'] },
    { id: 'logbuch_oeffnen', verb: 'oeffnen', on: 'logbuch', doc: 'logbuch', effects: [{ set: 's_log' }], lines: ['“22:35, tied up at Nebelhafen, with a good hard jolt.” After that the captain stopped writing.'] },
    { id: 'tisch_fertig', verb: 'ansehen', on: 'schreiberpult', if: 'S', lines: ['The ship started to rise at 22:50. That’s when somebody unloaded her.'] },
    ...fehlt('schreiberpult', 'ada', 'S', ['k3-echostreifen', 'k3-lukenstreifen'], 'To read the time I need both strips, from the echo sounder and the hatch motor. One of the others is carrying one.'),
    { id: 'tisch_ansehen', verb: 'ansehen', on: 'schreiberpult', panel: 'streifen' },
    { id: 'tisch_benutzen', verb: 'benutzen', on: 'schreiberpult', panel: 'streifen' },
    { id: 'tisch_echo', verb: 'benutzen', on: 'schreiberpult', item: 'k3-echostreifen', panel: 'streifen' },
    { id: 'tisch_luke', verb: 'benutzen', on: 'schreiberpult', item: 'k3-lukenstreifen', panel: 'streifen' },
    { id: 'funk_ada', verb: 'ansehen', on: 'funkgeraet', if: { is: 'ada' }, lines: ['The last message came at 22:20: “Harbour Office to Henriette, new arrival time 00:35.” So they changed the time before she’d even tied up.'] },
    { id: 'funk', verb: 'ansehen', on: 'funkgeraet', lines: ['The ship’s radio, tuned to the Harbour Office. That’s how the captain got her new arrival time.'] },
    { id: 'rad_drehen', verb: 'benutzen', on: 'steuerrad', lines: [['boysen', 'Hands off the wheel, please! We’re tied up, and I’d like it to stay that way!']] },
    { id: 'glocke_laeuten_k3', verb: 'benutzen', on: 'glocke_k3', lines: [['', 'The bell only goes “pff”. There’s a handkerchief stuffed inside.'], ['boysen', 'That’s for arrivals! I’ll take the handkerchief out when I’ve arrived!']] },
    { id: 'nock_oeffnen', verb: 'oeffnen', on: 'nock', lines: [['boysen', 'Leave that shut! If I step outside, they’ll say I came ashore before my time!']] },
    { id: 'buero_oeffnen', verb: 'oeffnen', on: 'buero', lines: ['The Ferry Office is locked. A yellowed note in the window says “Back in a minute”, so we’ll have to ask on the ship.'] },
    { id: 'umriss_reden', verb: 'reden', on: 'umriss', lines: ['Hello! You up there in the wheelhouse!', ['boysen', 'There’s nobody here!'], 'Somebody’s there, and she doesn’t want to admit it. We’ll have to go up.'] },
    { id: 'moewe_reden', verb: 'reden', on: 'moewe', lines: ['The gull screams once and looks at the ferry. If she saw who unloaded it, she isn’t saying.'] },
    { id: 'leine', verb: 'benutzen', on: 'poller', lines: ['The ferry’s mooring line. If I undo it, the only witness we’ve got floats away.'] },

    // ---------------------------------------------------------------- Laderaum
    { id: 'abdruecke_fertig', verb: 'ansehen', on: 'abdruecke', if: 'z_kran', lines: ['Forty-one prints: five loads for the crane and one for the handcart. This is where the crates stood.'] },
    { id: 'abdruecke_ansehen', verb: 'ansehen', on: 'abdruecke', panel: 'kran' },
    { id: 'abdruecke_benutzen', verb: 'benutzen', on: 'abdruecke', panel: 'kran' },
    { id: 'block_fertig', verb: 'ansehen', on: 'block', if: 'z_block', lines: ['“To: Fish Hall, bay E-7.” That’s where we have to go next.'] },
    { id: 'block_ansehen', verb: 'ansehen', on: 'block', panel: 'block' },
    { id: 'block_benutzen', verb: 'benutzen', on: 'block', panel: 'block' },
    { id: 'block_nehmen', verb: 'nehmen', on: 'block', lines: ['The pad’s screwed to the desk. We’ll have to read it here.'] },
    { id: 'pumpe_benutzen', verb: 'benutzen', on: 'pumpe', lines: [['', 'The pump gurgles and pulls up a little water.'], ['boysen', 'Thank you! I have to do that every year after this trip!']] },
  ],

  triggers: [
    {
      id: 'salon', if: { in: 'k3-salon' },
      lines: [
        ['', 'The passenger lounge of the Henriette. There are forty-one seat cards on the benches, and every seat is empty.'],
        'No coats, no bags, not even a wet footprint. It looks as if nobody ever sat here.',
        ['', 'The ship’s loudspeaker crackles.'],
        ['boysen', 'This is nobody speaking! There’s nobody on board!'],
        'That came from the wheelhouse, at the end of the passage. The passenger list is hanging here by the desk, so we can look at both.',
      ],
    },
    {
      id: 'bruecke', if: { all: [{ in: 'k3-bruecke' }, '!a_frage'] },
      lines: [
        ['', 'The wheelhouse. A woman in a captain’s coat ducks behind the chart table, much too late.'],
        'That must be the captain. If anybody knows what happened to the forty-one passengers, she does.',
      ],
    },
    { id: 'l_fertig', if: { all: ['l_namen', 'l_kasse'] }, effects: [{ set: 'L' }], lines: [['mara', 'The names come off a chart, and the fare is for crates. So there never were any passengers, only forty-one pieces of freight.']] },
    { id: 'alle_drei', if: { all: ['A', 'L', 'S', '!D'] }, lines: ['Now we know when the ship arrived, who the passengers were and when she was unloaded. We should tell the captain, and she can confirm it.'] },
    {
      id: 'laderaum', if: { all: ['D', { in: 'k3-laderaum' }] }, effects: [{ set: 'z_da' }, { goto: 'k3-laderaum', who: 'all' }],
      lines: [
        ['', 'The hold of the Henriette. It’s empty, and the floor is wet.'],
        ['mara', 'So this is where the crates stood. But they’re gone, and we don’t know where to.'],
        ['bodo', 'They’ve left prints on the floor, forty-one of them. If we understand how they were unloaded, we may find out where they went.'],
        ['boysen', 'Go on, have a look! I’ll confirm everything that’s true!'],
      ],
    },
  ],

  goals: [
    { id: 'z3_salon', text: 'Go aboard the Henriette and ask who was on her tonight', until: 'a_frage' },
    { id: 'z3_ordnung', text: 'Read the Harbour Regulations on the pier: when does a ship count as arrived?', if: 'a_frage', until: 'a_ordnung' },
    { id: 'z3_tide', text: 'Bodo: use the tide to prove when the ferry really arrived', if: { all: ['a_frage', 'a_ordnung'] }, until: 'a_tide' },
    { id: 'z3_ansage', text: 'Bodo: announce the arrival, so the captain may talk', if: 'a_tide', until: 'A' },
    { id: 'z3_liste', text: 'Mara: find out who the forty-one passengers are', until: 'l_namen' },
    { id: 'z3_kasse', text: 'Mara: find out what the forty-one passengers paid', if: 'l_liste', until: 'l_kasse' },
    { id: 'z3_echo', text: 'Ada: get a clear picture from the echo sounder in the wheelhouse', until: 's_echo' },
    { id: 'z3_luke', text: 'Ada: find out when the cargo hatch was last open', if: 's_echo', until: 's_luke' },
    { id: 'z3_streifen', text: 'Ada: read off at the recorder desk when the ship was unloaded', if: { all: ['s_echo', 's_luke'] }, until: 'S' },
    { id: 'z3_boysen', text: 'Tell the captain what we’ve worked out', if: { all: ['A', 'L', 'S'] }, until: 'D' },
    { id: 'z3_laderaum', text: 'Go through the green door into the hold', if: 'D', until: 'z_da' },
    { id: 'z3_kran', text: 'Find out how the forty-one crates were unloaded', if: 'z_da', until: 'z_kran' },
    { id: 'z3_block', text: 'Bodo: find out from the writing pad where the crates went', if: 'z_kran', until: 'z_block' },
    { id: 'z3_paket', text: 'Mara: ask Captain Boysen who the parcel is for', if: 'z_block', until: 'z_absender' },
    { id: 'z3_uebergabe', text: 'Mara: give Bodo the parcel', if: 'z_absender', until: 'E' },
  ],

  insights: [
    { id: 'i3_frage', flag: 'a_frage', text: 'Captain Boysen may not talk before her official arrival at 00:35. With Friday cancelled, that time never comes.' },
    { id: 'i3_ordnung', flag: 'a_ordnung', text: 'A ship has arrived once it’s announced over the loudspeaker, with a proved time. If there’s doubt, the tide decides.' },
    { id: 'i3_tide', flag: 'a_tide', text: 'The paint on the mooring post proves that the Henriette tied up at 22:35, not at 00:35.' },
    { id: 'i3_liste', flag: 'l_liste', text: 'The passenger list has forty-one names in one handwriting, with remarks about shapes and colours.' },
    { id: 'i3_tarif', flag: 'l_tarif', text: 'Fares in DM: A adults 12.30. C children 6.20. D dogs 4.20. B bicycles 5.40. S single crate 4.10.' },
    { id: 'i3_namen', flag: 'l_namen', text: 'The forty-one names were copied from the sea chart. They’re buoys and beacons, not people.' },
    { id: 'i3_kasse', flag: 'l_kasse', text: 'Somebody paid the fare for forty-one crates of freight, under number 41/78. That’s the delivery missing since 1978.' },
    { id: 'i3_log', flag: 's_log', text: 'The log says the ship tied up at 22:35 with a hard jolt. Every recorder on board shows that jolt.' },
    { id: 'i3_s', flag: 'S', text: 'At 22:50 somebody began to unload the ship: five big loads and one small one.' },
    { id: 'i3_kran', flag: 'z_kran', text: 'The passengers were crates. The crane took five loads of eight, and the last crate went on the handcart.' },
    { id: 'i3_block', flag: 'z_block', text: 'The storage slip says the 41 crates went to the Fish Hall, bay E-7, at 22:50.' },
    { id: 'i3_absender', flag: 'z_absender', text: 'Captain Boysen sent the parcel. It’s for the person responsible for case 41/78, and that’s Bodo.' },
    { id: 'i3_e', flag: 'E', text: 'A forged letter says Bodo has resigned. Until that’s put right he can’t sign for the parcel.' },
  ],

  hints: [
    { id: 'h3_a1', question: 'How does a ship arrive if she isn’t allowed to be here?', if: { any: ['!a_frage', '!a_ordnung'] }, until: 'a_tide', stages: ['There’s somebody in the ferry’s wheelhouse. Go aboard and talk to them.', 'The captain can tell you why she may not talk. The rule she needs is on the board on the pier.', 'Go through the lounge to the wheelhouse and ask Swantje Boysen why she isn’t allowed to talk. Then read the Harbour Regulations on the pier.'] },
    { id: 'h3_a2', question: 'How do you prove the real arrival time?', if: { all: ['a_frage', 'a_ordnung'] }, until: 'a_tide', stages: ['The ferry left paint on the mooring post when she tied up, and the water has been falling ever since.', 'Bodo needs the tide tables from the lounge. The paint on the mooring post fits two times, but only one of them is after she left at 21:05.', 'With Bodo, take the tide tables from the brochure rack. Use the mooring post with him and set the time to 22:35.'] },
    { id: 'h3_a3', question: 'How do you announce an arrival?', if: 'a_tide', until: 'A', stages: ['The box on the lamp post by the ferry plays recorded words over the loudspeaker.', 'The Harbour Regulations give the order: the ship, the fact, the time. The hours come before the minutes.', 'With Bodo, use the announcement box: The Henriette, arrived, at, twenty-two, thirty-five.'] },
    { id: 'h3_l1', question: 'Who are the passengers?', if: '!l_namen', until: 'l_namen', stages: ['The remarks on the passenger list describe shapes and colours, not people.', 'Mara should compare the passenger list from the lounge with the sea chart in the wheelhouse.', 'With Mara, take the list in the lounge and use the chart in the wheelhouse. Greta is the green barrel, Ingo the red ball, Jens the wooden frame, Lotte the scruffy branch, Anders the tall red pole, Eva the light.'] },
    { id: 'h3_l2', question: 'What did the passengers pay?', if: 'l_liste', until: 'l_kasse', stages: ['The last receipt in the till says DM 168.10. That’s very little for forty-one people.', 'The fare board in the lounge explains the letters on the till. You already know how many tickets there were.', 'Read the fare board in the lounge. Then use the till with Mara: fare S, 41 tickets.'] },
    { id: 'h3_s1', question: 'What does the echo sounder know?', if: '!s_echo', until: 's_echo', stages: ['The echo sounder is set for the open sea, but the ship is in harbour.', 'The range has to suit the depth at the quay. It’s on a sign on the pier: 4 metres.', 'With Ada, use the echo sounder in the wheelhouse. Range 5 m, gain in the middle, then print.'] },
    { id: 'h3_s2', question: 'When did the ship get lighter?', if: 's_echo', until: 'S', stages: ['The strips have no times on them, but they all show the jolt when the ship tied up.', 'There’s a recorder in the hatch control box in the lounge, too. And the log says when the ship tied up.', 'With Ada, open the hatch control box, read the log and use the recorder desk in the wheelhouse. All the jolts go to 22:35, the ruler to 22:50.'] },
    { id: 'h3_d', question: 'How do we get into the hold?', if: { all: ['A', 'L', 'S'] }, until: 'z_da', stages: ['The captain may not tell you anything, but she may confirm what you’ve found out.', 'You know when she arrived, who travelled and when the ship was emptied. Tell her.', 'Talk to Boysen in the wheelhouse: “We’ve worked it out.” Then go through the green door in the lounge.'] },
    { id: 'h3_z1', question: 'How did the passengers get off the ship?', if: 'z_da', until: 'z_kran', stages: ['Look at the crane frame in the hold. It has eight compartments.', 'Five frames of eight make forty. That leaves the print with the cart tracks.', 'Put the frame down flat on A1, E1, B3 and A5. Turn it and put it upright on F3.'] },
    { id: 'h3_z2', question: 'Where did the crates go?', if: 'z_kran', until: 'z_block', stages: ['Somebody wrote the storage slip on the pad on the desk. The writing went through to the next sheet.', 'If Bodo shades that sheet with his soft pencil, the writing shows up.', 'With Bodo, use the writing pad, shade every line and choose “To: Fish Hall, Bay E-7”.'] },
    { id: 'h3_z3', question: 'Who’s the parcel for?', if: 'z_block', until: 'E', stages: ['The captain said: first the cargo, then the post. The cargo is done.', 'Mara should ask her now who the parcel is for, and then hand it over.', 'With Mara, talk to Boysen about the parcel. Then give the parcel to Bodo.'] },
  ],
};
