import type { Content } from '../../core/types';
import { dialogues } from './dialogues';
import { combine, fallbacks, handover, reactions } from './lines';
import { panels } from './panels';
import { rooms } from './rooms';

// Fortschrittsflags: A Gewicht · B Kälte und Kran · C Kiste 17 · D alles passt zusammen · EIS Kiste offen · Q Belege vorgelegt · E Vermerk.
// Kleinbuchstaben sind Zwischenschritte.
export const content: Content = {
  id: 'nebelhafen-k4',
  end: 'E',
  start: {
    room: 'k4-fischhalle',
    active: 'mara',
    unlocked: ['mara', 'bodo', 'ada'],
    discovered: ['k4-fischhalle'],
    inventory: { mara: ['paket'], bodo: ['nachweis'], ada: ['kassette'] },
    rooms: { mara: 'k4-fischhalle', bodo: 'k4-fischhalle', ada: 'k4-fischhalle' },
  },
  intro: [
    ['', 'Nebelhafen Fish Hall. Officially still Thursday, 26:30.'],
    ['matthes', 'We’re closed. Unless you’re buying.'],
    ['mara', 'We’re looking for forty-one crates.'],
    ['matthes', 'Then you’ve found them. Three on the conveyor, the rest in the cold store. Don’t lean on them, they belong to the Harbour Office.'],
    ['bodo', 'On paper they’ve got navigation-aid lamps in them.'],
    ['ada', 'Why would anybody put lamps in a cold store?'],
    ['matthes', 'Nobody’s ever asked me that. I’ve never asked anybody, either.'],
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
    { id: 'matthes', name: 'Hilke Matthes' },
    { id: 'quast', name: 'Dr. Quast' },
  ],

  items: [
    { id: 'paket', name: 'Parcel', look: { mara: 'For the custodian of case 41/78. He’s standing next to me and he isn’t allowed to take it.', bodo: 'It’s for me. According to the paperwork I’m no longer the person it’s for.', ada: 'It doesn’t rattle, it doesn’t tick. It’s waiting.' } },
    { id: 'nachweis', name: 'Maintenance Certificate 23-b', look: { bodo: 'Department IV, maintenance. Valid for anything that measures, points or shines.', alle: 'Stamped and punched. Bodo says it lets you maintain equipment.' } },
    { id: 'kassette', name: 'Time Evidence on Tape', look: { ada: 'Friday, transfer. It’s been transferred, all right. Forty-one times.', alle: 'The radio message from the Harbour Office. Sent at 21:10.' } },
    { id: 'k4-frachtliste', name: 'Freight Manifest', look: { alle: 'Forty-one lamps, forty-one different weights.' } },
    { id: 'k4-protokoll', name: 'Weighing Record', look: { bodo: 'Three times thirty-three kilos. With date, time and mild disbelief.', alle: '18, 41 and 27 kilos on paper. Three times 33 on the scales.' } },
    { id: 'k4-karte', name: 'Driver Card 2', look: { ada: 'Crane driver. Opens the crane recorder. The man himself has been on holiday since 1989.', alle: 'A metal card with a two on it.' } },
    { id: 'k4-kranstreifen', name: 'Crane Strip', look: { alle: 'One last trip at 24:50. With card 1.' } },
    { id: 'k4-brot', name: 'Herring Roll', look: { mara: 'For Dr. Quast, no onions. Courier’s rule four: no biting.', bodo: 'A herring on official business.', ada: 'No onions. The man’s being considerate. Of whom, though?' } },
    { id: 'k4-quittung', name: 'Receipt', look: { alle: '“One herring roll was received.” Signed: H. Quast, with a loop on the Q.' } },
    { id: 'k4-mappe', name: 'Folder of Freight Slips', look: { mara: 'Fifteen years on yellow paper. So thin you can see through it. I need a table and a light for this.', alle: 'Yellow slips, thin as onion skin. Mara wants to hold them up to the light.' } },
    { id: 'k4-eisblock', name: 'Block of Ice with Freight Slip', look: { alle: 'It’s dripping.' } },
    { id: 'k4-stempel', name: 'NZ 4 Stamp', look: { alle: 'Oval, double border, NZ 4. Kept for older matters, says Dr. Quast.' } },
  ],

  rules: [
    // ---------------------------------------------------------------- A: Gewicht
    {
      id: 'band_bodo', verb: 'ansehen', on: 'band', if: { all: [{ is: 'bodo' }, '!a_band'] }, effects: [{ set: 'a_band' }],
      lines: [
        ['', 'Three crates, numbers 8, 23 and 35. Each one has a label: “1 navigation-aid lamp. Weight: see freight manifest.”'],
        'Every navigation-aid lamp was built individually. No two weigh the same. That can be checked.',
        'I’ll need the freight manifest for that. One applies to the Harbour Accounts to inspect files.',
      ],
    },
    { id: 'band_nachher', verb: 'ansehen', on: 'band', if: 'EIS', lines: ['Number 8 is open. It’s dripping on the conveyor, the conveyor’s dripping on the floor, and the floor’s not saying anything.'] },
    { id: 'band_bodo2', verb: 'ansehen', on: 'band', if: { is: 'bodo' }, lines: ['Numbers 8, 23 and 35. Weight: see freight manifest.'] },
    { id: 'band_mara', verb: 'ansehen', on: 'band', if: { is: 'mara' }, lines: ['No sender, no stickers from along the way. These crates have done a lot of travelling and never been anywhere.'] },
    { id: 'band_ada', verb: 'ansehen', on: 'band', lines: ['Nothing rattles. A lamp in a box always rattles.'] },
    { id: 'band_oeffnen', verb: 'oeffnen', on: 'band', if: { is: 'bodo' }, lines: ['Harbour Office seal. Only the person who put it on may break it.'] },
    { id: 'band_oeffnen_mara', verb: 'oeffnen', on: 'band', if: { is: 'mara' }, lines: ['Somebody else’s shipment, somebody else’s seal. Not on my round.'] },
    { id: 'band_oeffnen2', verb: 'oeffnen', on: 'band', lines: ['I could. Bodo’s watching.'] },
    { id: 'band_nehmen', verb: 'nehmen', on: 'band', lines: ['Heavy. And colder than wood ought to be.'] },
    {
      id: 'liste_lesen', verb: 'ansehen', on: 'k4-frachtliste', doc: 'frachtliste', lines: ['Number 8: 18 kilos. Number 23: 41 kilos. Number 35: 27 kilos.'],
    },
    {
      id: 'nachweis_waage', verb: 'geben', on: 'matthes', item: 'nachweis', if: '!a_waage', effects: [{ set: 'a_waage' }],
      lines: [
        ['matthes', 'Maintenance, Department IV. For lamps and measuring equipment.'],
        ['matthes', 'My father was the last one to service those scales. With a hammer. Go ahead, they’re all yours.'],
      ],
    },
    { id: 'nachweis_waage2', verb: 'geben', on: 'matthes', item: 'nachweis', lines: [['matthes', 'I’ve seen that. Get weighing before I charge you rent.']] },
    {
      id: 'nachweis_an_waage', verb: 'benutzen', on: 'waage', item: 'nachweis', if: '!a_waage',
      lines: [['matthes', 'The scales can’t read. I can. Show me.']],
    },
    { id: 'waage_benutzen', verb: 'benutzen', on: 'waage', if: '!A', panel: 'k4-waage' },
    { id: 'liste_waage', verb: 'benutzen', on: 'waage', item: 'k4-frachtliste', if: '!A', panel: 'k4-waage' },
    { id: 'waage_ansehen', verb: 'ansehen', on: 'waage', if: { all: [{ is: 'bodo' }, '!A', 'a_waage', 'a_band', { has: 'k4-frachtliste' }] }, panel: 'k4-waage' },
    { id: 'waage_fertig', verb: 'benutzen', on: 'waage', lines: ['The beam’s still level. It’s got used to it.'] },
    { id: 'waage_look_bodo', verb: 'ansehen', on: 'waage', if: { is: 'bodo' }, lines: ['The pointer has been stuck for years. One weighs with the brass weights, there’s a beam underneath. No electricity, no opinion.'] },
    { id: 'waage_look_mara', verb: 'ansehen', on: 'waage', if: { is: 'mara' }, lines: ['The dial says zero. It has done for years. There’s a row of brass weights next to it.'] },
    { id: 'waage_look', verb: 'ansehen', on: 'waage', lines: ['Pointer’s broken, beam’s fine. With the weights, it’s the most honest machine in the hall.'] },

    // ---------------------------------------------------------------- B: Kälte und Kran
    {
      id: 'aggregat_ada', verb: 'ansehen', on: 'aggregat', if: { is: 'ada' }, effects: [{ set: 'b_takt' }],
      lines: [
        ['', 'Rating plate: “Defrosts itself for three minutes every two hours.” The switch next to it is set to “Manual”.'],
        'One small spike every two hours. The unit does that itself.',
        'The switch is another matter. Somebody turned that by hand and took the key.',
      ],
    },
    { id: 'aggregat_bodo', verb: 'ansehen', on: 'aggregat', if: { is: 'bodo' }, lines: ['A switch with no key. Somebody doesn’t want it to get cold again.'] },
    { id: 'aggregat_mara', verb: 'ansehen', on: 'aggregat', lines: ['The motor’s humming, but its heart isn’t in it.'] },
    { id: 'aggregat_benutzen', verb: 'benutzen', on: 'aggregat', if: { is: 'ada' }, lines: ['I can’t turn it back without the key. It’ll defrost until 30:00. After that the only thing left in here will be fish.'] },
    {
      id: 'entnahme_lesen', verb: 'ansehen', on: 'entnahme', doc: 'entnahme', effects: [{ set: 'b_zettel' }],
      lines: ['19:30, cod. 22:55, forty-one crates. Nobody else went in. According to the slip.'],
    },
    { id: 'temp_ansehen', verb: 'ansehen', on: 'schreiber_temp', if: '!b_scheibe', panel: 'k4-scheibe' },
    { id: 'temp_benutzen', verb: 'benutzen', on: 'schreiber_temp', panel: 'k4-scheibe' },
    { id: 'temp_fertig', verb: 'ansehen', on: 'schreiber_temp', lines: ['24:50: door open. 26:00: defrost. The needle’s still climbing.'] },
    {
      id: 'kasten_ansehen', verb: 'ansehen', on: 'kartenkasten',
      lines: [
        ['', 'Three hooks for the crane’s driver cards. “1 Head of Office”, “2 Crane driver”, “3 Visitors”.'],
        'Hook one’s empty.',
      ],
    },
    { id: 'kasten_karte', verb: 'nehmen', on: 'kartenkasten', if: { all: ['!b_karte', '!b_streifen', { is: 'ada' }] }, effects: [{ set: 'b_karte' }, { gain: 'k4-karte', who: 'ada' }],
      lines: ['Card 2. I’m borrowing it.', ['quast', 'That has been seen. No objection is raised.']] },
    { id: 'kasten_andere', verb: 'nehmen', on: 'kartenkasten', if: '!b_karte', lines: ['Driver cards for the crane. That’s Ada’s sort of licence.'] },
    { id: 'kasten_leer', verb: 'nehmen', on: 'kartenkasten', lines: ['Hook three’s for visitors. Visitors are only allowed to look.'] },
    { id: 'kasten_oeffnen', verb: 'oeffnen', on: 'kartenkasten', lines: ['It’s already open. Nothing’s hidden here, only filed.'] },
    {
      id: 'schreiber_karte', verb: 'benutzen', on: 'kranschreiber', item: 'k4-karte', if: { all: [{ is: 'ada' }, '!b_streifen'] }, doc: 'kranstreifen',
      effects: [{ set: 'b_streifen' }, { lose: 'k4-karte' }, { gain: 'k4-kranstreifen', who: 'ada' }],
      lines: [
        ['', 'The flap springs open. There’s already a card in the driver’s slot. It’s number one.'],
        'Forty-two trips. But there are only forty-one crates.',
        'The last one went up at 24:50. And then nothing. It was never set down.',
      ],
    },
    { id: 'schreiber_karte_andere', verb: 'benutzen', on: 'kranschreiber', item: 'k4-karte', lines: ['Ada should do that. She knows where to put her fingers.'] },
    {
      id: 'schreiber_kurz', verb: 'oeffnen', on: 'kranschreiber', if: { all: [{ is: 'ada' }, '!b_streifen', { mode: 'entspannt' }] }, doc: 'kranstreifen',
      effects: [{ set: 'b_streifen' }, { lose: 'k4-karte' }, { gain: 'k4-kranstreifen', who: 'ada' }],
      lines: [
        ['', 'The flap’s open a crack. There’s still a card in the driver’s slot. It’s number one.'],
        'Forty-two trips. But there are only forty-one crates.',
        'The last one went up at 24:50. And then nothing. It was never set down.',
      ],
    },
    { id: 'schreiber_offen', verb: 'ansehen', on: 'kranschreiber', if: 'b_streifen', lines: ['Flap open, strip out. Card 1’s still in there. So the crane will move.'] },
    { id: 'schreiber_kurz_look', verb: 'ansehen', on: 'kranschreiber', if: { all: [{ is: 'ada' }, { mode: 'entspannt' }] }, lines: ['It records every trip. The flap isn’t shut properly. I can open that.'] },
    { id: 'schreiber_look', verb: 'ansehen', on: 'kranschreiber', if: { is: 'ada' }, lines: ['It records every trip. The flap only opens with a driver card. They’ll be hanging wherever somebody’s in charge of the crane.'] },
    { id: 'schreiber_look2', verb: 'ansehen', on: 'kranschreiber', lines: ['A roll of paper behind glass that writes everything down. Bodo would like it. Ada can read it.'] },
    { id: 'schreiber_zu', verb: 'oeffnen', on: 'kranschreiber', if: '!b_streifen', lines: ['Shut. There’s a slot in the lid for a driver card.'] },
    { id: 'streifen_lesen', verb: 'ansehen', on: 'k4-kranstreifen', doc: 'kranstreifen', lines: ['Last trip, 24:50: rope up 5, right 3, jib out 2, rope down 1. Then nothing.'] },
    { id: 'anweisung_lesen', verb: 'ansehen', on: 'anweisung', doc: 'anweisung', lines: ['The labels on the levers are “to be replaced at a convenient moment”. That was in 1966.'] },
    { id: 'haken_c', verb: 'ansehen', on: 'haken', if: 'c_zettel', lines: ['There’s an old crate hanging from the crane, right out over the water. It’s got a seventeen on the side.'] },
    { id: 'haken_look', verb: 'ansehen', on: 'haken', lines: ['There’s a crate hanging from the crane, right out over the water. It’s turning slowly. I can’t read the number in the rain.'] },
    { id: 'haken_nehmen', verb: 'nehmen', on: 'haken', lines: ['There’s twelve metres of air in between. That’s what the levers are for.'] },
    { id: 'hebel_benutzen', verb: 'benutzen', on: 'hebel', panel: 'k4-kran' },
    { id: 'hebel_ansehen', verb: 'ansehen', on: 'hebel', if: { all: ['d_luke', '!d_kran', { is: 'ada' }] }, panel: 'k4-kran' },
    { id: 'hebel_ada', verb: 'ansehen', on: 'hebel', if: { is: 'ada' }, lines: ['Three levers, three movements. The labels have been rubbed smooth. You learn them by driving.'] },
    { id: 'hebel_look', verb: 'ansehen', on: 'hebel', lines: ['Three levers with no labels. This is where courage and qualifications part company.'] },

    // ---------------------------------------------------------------- C: Kiste 17
    {
      id: 'brot_geben', verb: 'geben', on: 'quast', item: 'k4-brot', effects: [{ set: 'c_brot' }, { lose: 'k4-brot' }, { gain: 'k4-quittung' }],
      lines: [
        'Delivery. Herring, no onions.',
        ['quast', 'That is very kind. Nothing else one has ordered tends to be brought at this hour.'],
        ['', 'He writes a receipt and reads it twice. Then he signs it, with a small loop on the Q.'],
        ['quast', 'The rest may be regarded as a tip.'],
      ],
    },
    {
      id: 'quittung_geben', verb: 'geben', on: 'matthes', item: 'k4-quittung', effects: [{ set: 'c_mappe' }, { lose: 'k4-quittung' }, { gain: 'k4-mappe' }],
      lines: [
        ['matthes', 'Signed for. You’re faster than my nephew, and he’s got a moped.'],
        ['matthes', 'Here’s the folder. Everything to do with crates for the last fifteen years. It isn’t in order. It’s all been paid for.'],
      ],
    },
    { id: 'mappe_tisch', verb: 'benutzen', on: 'packtisch', item: 'k4-mappe', if: '!c_zettel', panel: 'k4-zettel' },
    { id: 'mappe_lampe', verb: 'benutzen', on: 'lampe', item: 'k4-mappe', if: '!c_zettel', panel: 'k4-zettel' },
    { id: 'mappe_oeffnen_da', verb: 'oeffnen', on: 'k4-mappe', if: { all: [{ in: 'k4-fischhalle' }, '!c_zettel'] }, panel: 'k4-zettel' },
    { id: 'mappe_oeffnen', verb: 'oeffnen', on: 'k4-mappe', lines: ['Loose yellow sheets. I’ll use the packing table in the Fish Hall. There’s a light there.'] },
    { id: 'mappe_fertig', verb: 'benutzen', on: 'packtisch', item: 'k4-mappe', lines: ['I’ve seen it all. Forty numbers were replaced. One wasn’t.'] },
    { id: 'tisch_benutzen', verb: 'benutzen', on: 'packtisch', if: { all: [{ has: 'k4-mappe' }, '!c_zettel'] }, panel: 'k4-zettel' },
    {
      id: 'regal_platz', verb: 'ansehen', on: 'regal', if: { all: ['c_zettel', '!c_platz'] }, effects: [{ set: 'c_platz' }],
      lines: [
        ['', 'Rack after rack, and every space has a number. Sixteen. Eighteen.'],
        'Space seventeen’s empty. Frost all round it and a wet rectangle in the middle. Something was standing here until not long ago.',
      ],
    },
    { id: 'regal_danach', verb: 'ansehen', on: 'regal', if: 'c_platz', lines: ['Sixteen, gap, eighteen. The rack’s lost a tooth.'] },
    { id: 'regal_mara', verb: 'ansehen', on: 'regal', if: { is: 'mara' }, lines: ['Crates up to the ceiling, all numbered. New wood, old numbers. How old is anything in here?'] },
    { id: 'regal_bodo', verb: 'ansehen', on: 'regal', if: { is: 'bodo' }, lines: ['A complete rack. Nearly. I have a feeling there’s a gap, but I don’t yet know whether it matters.'] },
    { id: 'regal_ada', verb: 'ansehen', on: 'regal', lines: ['There are drops running down the crates. On the outside. From the inside.'] },
    { id: 'regal_oeffnen', verb: 'oeffnen', on: 'regal', lines: ['Every crate has a Harbour Office seal, 1993. Only the person who put it on may break it.'] },
    { id: 'regal_nehmen', verb: 'nehmen', on: 'regal', lines: ['Frozen solid. For now.'] },

    // ---------------------------------------------------------------- D: Luke, Kran, Kiste
    { id: 'luke_ansehen', verb: 'ansehen', on: 'luke', if: 'd_luke', lines: ['Open. It’s raining on the conveyor. Mrs Matthes will probably charge for that.'] },
    { id: 'luke_zu', verb: 'ansehen', on: 'luke', lines: ['Two steel flaps in the roof. Everything came in through there. Mrs Matthes has the crank on her belt.'] },
    { id: 'luke_oeffnen', verb: 'oeffnen', on: 'luke', if: '!d_luke', lines: [['matthes', 'Hands off. It gets cranked open when I see a reason.']] },
    {
      id: 'protokoll_geben', verb: 'geben', on: 'matthes', item: 'k4-protokoll', if: { all: ['D', '!d_luke'] }, effects: [{ set: 'd_luke' }],
      lines: [
        ['matthes', '18, 41, 27. And three times 33 on the scales.'],
        ['matthes', 'I charge rent by weight. If those papers are lying, they’ve been paying me too little for years. Or too much.'],
        ['matthes', 'Either way, I’m cross.'],
        ['', 'She puts the crank in the wall and turns it. The roof hatch opens above the conveyor. The rain comes in.'],
      ],
    },
    { id: 'protokoll_frueh', verb: 'geben', on: 'matthes', item: 'k4-protokoll', if: '!D', lines: [['matthes', 'Three times the same. Funny. Bring me one more reason and I’ll be angry.']] },
    { id: 'kiste_oeffnen', verb: 'oeffnen', on: 'kiste17', if: '!EIS', panel: 'k4-kiste' },
    { id: 'kiste_ansehen', verb: 'ansehen', on: 'kiste17', if: { all: [{ is: 'bodo' }, '!EIS'] }, panel: 'k4-kiste' },
    { id: 'kiste_benutzen', verb: 'benutzen', on: 'kiste17', if: '!EIS', panel: 'k4-kiste' },
    { id: 'kiste_look', verb: 'ansehen', on: 'kiste17', if: '!EIS', lines: ['Grey wood, old bands, a Department IV seal. Bodo’s looking at it as if it were a class reunion.'] },
    { id: 'kiste_offen', verb: 'ansehen', on: 'kiste17', lines: ['An old crate, an old slip and new ice. One of those three doesn’t belong.'] },

    // ---------------------------------------------------------------- Quast
    { id: 'eisblock_lesen', verb: 'ansehen', on: 'k4-eisblock', doc: 'eiszettel', lines: ['“Entered by: H. Quast, trainee.” The slip’s from 1978. The ice round it isn’t.'] },
    { id: 'eisblock_oeffnen', verb: 'oeffnen', on: 'k4-eisblock', lines: ['It’s doing that by itself.'] },
    {
      id: 'foto_nachher', verb: 'ansehen', on: 'foto', if: 'EIS', doc: 'foto',
      lines: ['“All here!” Forty-one crates, five to twelve. The files have been saying “in delivery” ever since.'],
    },
    { id: 'foto_ada', verb: 'ansehen', on: 'foto', if: { is: 'ada' }, doc: 'foto', lines: ['Odd place. There are bollards sticking out of the snow, but only on one side.'] },
    { id: 'foto_bodo', verb: 'ansehen', on: 'foto', if: { is: 'bodo' }, doc: 'foto', lines: ['The winter of 1978. I sealed those crates myself. The young man looks proud.'] },
    { id: 'foto_mara', verb: 'ansehen', on: 'foto', doc: 'foto', lines: ['Snow, crates, a young man in a hat that’s too big for him. The only picture in the room. It’s hanging right behind him. He never turns round.'] },
    { id: 'foto_nehmen', verb: 'nehmen', on: 'foto', lines: [['quast', 'It is requested that that be left where it is.']] },
    {
      id: 'gib_gewicht', verb: 'geben', on: 'quast', item: 'k4-protokoll', if: { all: ['EIS', '!q_gewicht'] }, effects: [{ set: 'q_gewicht' }],
      lines: [
        ['quast', 'Three times thirty-three kilos. That was never noticed.'],
        ['bodo', 'It was never weighed.'],
        ['quast', 'No. One reckoned with it every year.'],
      ],
    },
    {
      id: 'gib_kran', verb: 'geben', on: 'quast', item: 'k4-kranstreifen', if: { all: ['EIS', '!q_kran'] }, effects: [{ set: 'q_kran' }],
      lines: [
        ['quast', '24:50, card 1. The crate was supposed to be let go.'],
        ['ada', 'It wasn’t, though.'],
        ['quast', 'No. It was looked at for a while. Then tea was made.'],
      ],
    },
    {
      id: 'gib_eis', verb: 'geben', on: 'quast', item: 'k4-eisblock', if: { all: ['EIS', '!q_eis'] }, effects: [{ set: 'q_eis' }],
      lines: [
        ['', 'The block of ice is standing on the desk pad. Quast puts a sheet of blotting paper under it. Then a second one.'],
        ['quast', 'The handwriting was neater in those days.'],
        ['mara', 'That’s your name.'],
        ['quast', 'A name has been entered. Yes.'],
      ],
    },
    { id: 'gib_gewicht2', verb: 'geben', on: 'quast', item: 'k4-protokoll', if: 'q_gewicht', lines: [['quast', 'That has already been noted. It doesn’t get any lighter the second time.']] },
    { id: 'gib_kran2', verb: 'geben', on: 'quast', item: 'k4-kranstreifen', if: 'q_kran', lines: [['quast', 'The strip is known. It was caused, after all.']] },
    { id: 'gib_eis2', verb: 'geben', on: 'quast', item: 'k4-eisblock', if: 'q_eis', lines: [['quast', 'There’ll be none of it left before long. Please. There’s no rush.']] },
    { id: 'gib_gewicht_frueh', verb: 'geben', on: 'quast', item: 'k4-protokoll', lines: [['quast', 'Interesting. And what is concluded from that?'], 'I’d like to know that, too. I’ll keep it for now.'] },
    { id: 'gib_kran_frueh', verb: 'geben', on: 'quast', item: 'k4-kranstreifen', lines: [['quast', 'A trip at 24:50. That will be cleared up.'], 'I’m sure it will. Just not by itself.'] },
    {
      id: 'gib_paket', verb: 'geben', on: 'quast', item: 'paket',
      lines: [
        ['quast', 'This parcel was readdressed to tomorrow. So it can never be late.'],
        'Do you know what’s in it?',
        ['quast', 'That was not checked. Other people’s post is not opened.'],
      ],
    },
    { id: 'gib_nachweis', verb: 'geben', on: 'quast', item: 'nachweis', lines: [['quast', 'A 23-b, filled in completely. Work this good is seldom seen.'], ['', 'He gives it back. With both hands.']] },
    { id: 'gib_band', verb: 'geben', on: 'quast', item: 'kassette', lines: [['quast', 'The radio message was sent so that everything would be in order.'], ['quast', 'It was not anticipated that anybody would be listening.']] },
    { id: 'vermerk_benutzen', verb: 'benutzen', on: 'schreibmaschine', if: 'Q', panel: 'k4-vermerk' },
    { id: 'vermerk_ansehen', verb: 'ansehen', on: 'schreibmaschine', if: { all: ['Q', '!E'] }, panel: 'k4-vermerk' },
    { id: 'maschine_look', verb: 'ansehen', on: 'schreibmaschine', lines: ['A Triumph, well oiled. The “w” is the most worn. As in “was”.'] },
    { id: 'maschine_benutzen', verb: 'benutzen', on: 'schreibmaschine', lines: [['quast', 'It is still needed. It just isn’t clear yet what for.']] },
    { id: 'tee_nehmen_q', verb: 'nehmen', on: 'tee_quast', lines: [['quast', 'One likes to offer a cup. It usually stops at the cup.']] },
    { id: 'akten_oeffnen', verb: 'oeffnen', on: 'akten', lines: ['“Consignment 41/78, in delivery.” Fourteen binders. They all say the same thing, only more carefully each time.'] },
    { id: 'fische_nehmen', verb: 'nehmen', on: 'theke', lines: [['matthes', 'Four marks a pound. Looking was free.']] },
  ],

  triggers: [
    {
      id: 'b', if: { all: ['b_scheibe', 'b_streifen'] }, effects: [{ set: 'B' }],
      lines: [['ada', 'At 24:50 the cold store door opens. At 24:50 the crane moves.'], ['ada', 'Somebody went and fetched one single crate back out. And it’s still hanging there.']],
    },
    {
      id: 'c', if: { all: ['c_zettel', 'c_platz'] }, effects: [{ set: 'C' }],
      lines: [['mara', 'The one crate that matters is gone. That usually only happens to me with recipients.']],
    },
    {
      id: 'd', if: { all: ['A', 'B', 'C'] }, effects: [{ set: 'D' }],
      lines: [
        ['bodo', 'Three crates, three times the same weight. Those can’t be lamps.'],
        ['mara', 'Forty crates have been replaced. Only number seventeen is still the one from 1978.'],
        ['ada', 'And that one’s hanging from the crane, over the water.'],
        ['bodo', 'I sealed those crates myself in 1978. Whoever put the seal on may break it. Paragraph three.'],
        ['mara', 'Then let’s get it in here. Mrs Matthes will have to open the roof hatch.'],
      ],
    },
    {
      id: 'q_ankunft', if: { all: ['EIS', { in: 'k4-kontor' }] }, effects: [{ set: 'q_ankunft' }, { goto: 'k4-kontor', who: 'all' }],
      lines: [
        ['quast', 'It has been opened. One can hear it from here.'],
        ['bodo', 'Dr. Quast, we’ve got three pieces of evidence for you.'],
        ['quast', 'Please. All of them will be accepted.'],
        ['', 'He moves his teacup aside to make room.'],
      ],
    },
    {
      id: 'q', if: { all: ['q_gewicht', 'q_kran', 'q_eis'] }, effects: [{ set: 'Q' }],
      lines: [
        ['quast', 'Then it is presumably time for a handling note.'],
        ['', 'He winds in a sheet of paper and types three sentences. There isn’t a person in any of them.'],
        ['bodo', 'I can’t accept it like that. A handling note says who did it.'],
        ['quast', 'That was always left open.'],
        ['bodo', 'Then we’ll fill it in now.'],
      ],
    },
  ],

  goals: [
    { id: 'z_a1', text: 'Bodo: check whether the crates on the conveyor really have lamps in them', until: 'a_band' },
    { id: 'z_a2', text: 'Bodo: ask Dr. Quast to show you the freight manifest', if: 'a_band', until: 'a_liste' },
    { id: 'z_a3', text: 'Bodo: weigh the three crates', if: 'a_liste', until: 'A' },
    { id: 'z_b1', text: 'Ada: find out when the cold store door was open', until: 'b_scheibe' },
    { id: 'z_b2', text: 'Ada: read the crane recorder', until: 'b_streifen' },
    { id: 'z_c1', text: 'Mara: get the old freight slips from Mrs Matthes', until: 'c_mappe' },
    { id: 'z_c2', text: 'Mara: find out which crate is the oldest', if: 'c_mappe', until: 'c_zettel' },
    { id: 'z_c3', text: 'Look for crate 17 in the cold store', if: 'c_zettel', until: 'C' },
    { id: 'z_d1', text: 'Persuade Mrs Matthes to open the roof hatch', if: 'D', until: 'd_luke' },
    { id: 'z_d2', text: 'Ada: use the crane to bring crate 17 into the hall', if: 'd_luke', until: 'd_kran' },
    { id: 'z_d3', text: 'Bodo: open crate 17', if: 'd_kran', until: 'EIS' },
    { id: 'z_q0', text: 'Take the evidence to Dr. Quast in the Harbour Accounts', if: 'EIS', until: 'q_ankunft' },
    { id: 'z_q1', text: 'Give Dr. Quast all three pieces of evidence: weights, crane strip, block of ice', if: 'q_ankunft', until: 'Q' },
    { id: 'z_q2', text: 'Complete the handling note in the typewriter', if: 'Q', until: 'E' },
  ],

  insights: [
    { id: 'i_liste', flag: 'a_liste', text: 'According to the freight manifest every lamp weighs something different: No. 8 is 18 kilos, No. 23 is 41, No. 35 is 27.' },
    { id: 'i_a', flag: 'A', text: 'On the scales, each of the three crates weighs exactly 33 kilos.' },
    { id: 'i_takt', flag: 'b_takt', text: 'The cooling unit briefly defrosts itself every two hours. Tonight somebody set the switch to manual, and the key’s gone.' },
    { id: 'i_zettel', flag: 'b_zettel', text: 'Two visits to the cold store were signed in: 19:30 and 22:55.' },
    { id: 'i_scheibe', flag: 'b_scheibe', text: 'At 24:50 the door was open and nobody wrote it down. The cold store has been defrosting since 26:00.' },
    { id: 'i_streifen', flag: 'b_streifen', text: 'Last crane trip 24:50 with card 1: rope up 5, right 3, jib out 2, rope down 1. Never set down.' },
    { id: 'i_c', flag: 'c_zettel', text: 'Forty of the forty-one crates have been replaced since 1978. Only number 17 hasn’t.' },
    { id: 'i_platz', flag: 'c_platz', text: 'Space 17 in the cold store is empty, and the floor’s still wet.' },
    { id: 'i_eis', flag: 'EIS', text: 'Crates 8 and 17 have ice in them. Crate 17 also holds the freight slip of 29 Dec 1978, entered by H. Quast.' },
    { id: 'i_e', flag: 'E', text: 'Quast has signed for the ice and for crate 17. What became of the lamps in 1978 is still open. So is who resigned in Bodo’s name.' },
  ],

  hints: [
    { id: 'h_a1', question: 'Are those really lamps?', if: '!a_liste', until: 'a_liste', stages: ['You aren’t allowed to open the crates. You are allowed to compare them.', 'The labels say where the weights are listed. Bodo knows how one gets to see that sort of thing.', 'With Bodo, look at the crates on the conveyor. Then ask Dr. Quast in the Harbour Accounts to let you inspect the manifest.'] },
    { id: 'h_a2', question: 'How do we get to use the scales?', if: 'a_liste', until: 'A', stages: ['Mrs Matthes only lets people near the scales if they’ve got a piece of paper for it.', 'Bodo’s been carrying one around since the Lost Property Office. And with those scales, a weight only counts when the beam is level.', 'Give Mrs Matthes the maintenance certificate. Put on the weights 20, 10, 2 and 1 and record all three crates.'] },
    { id: 'h_b1', question: 'When was somebody in the cold store?', if: '!b_scheibe', until: 'b_scheibe', stages: ['The needle wrote everything down. Including what nobody signed in.', 'Rule out the spikes the unit makes itself, and the visits on the sign-in slip. One’s left over.', 'With Ada, look at the cooling unit and the sign-in slip. On the temperature recorder, mark 24:50 for the door and 26:00 for the rise.'] },
    { id: 'h_b2', question: 'What did the crane do?', if: '!b_streifen', until: 'b_streifen', stages: ['In the Crane Office, a roll of paper records every trip.', 'A driver card opens its flap. The cards are kept in the Harbour Accounts.', 'With Ada, take driver card 2 from the card cabinet in the Harbour Accounts and use it with the crane recorder. If the flap’s already open a crack, “Open” is enough.'] },
    { id: 'h_c1', question: 'How do we get the old freight slips?', if: '!c_mappe', until: 'c_mappe', stages: ['Mrs Matthes keeps everything and gives nothing away.', 'At this time of night she needs somebody to make a delivery. Mara makes deliveries.', 'With Mara, ask Mrs Matthes about the freight slips. If she gives you a roll, give it to Dr. Quast and take her the receipt.'] },
    { id: 'h_c2', question: 'Which crate is the oldest?', if: 'c_mappe', until: 'C', stages: ['The paper’s so thin that you can see through it.', 'Only stack the slips from consignment 41/78. Which number was never replaced? Then see where it’s kept.', 'Use the folder at the packing table, stack all seven slips marked 41/78 and choose 17. Then look at the crate racks in the cold store.'] },
    { id: 'h_d1', question: 'How do we get crate 17 in here?', if: 'D', until: 'd_luke', stages: ['The crane can only get into the hall through the roof.', 'Mrs Matthes wants a reason. She doesn’t joke about money or weights.', 'Give Mrs Matthes the weighing record.'] },
    { id: 'h_d2', question: 'How do you drive the crane?', if: 'd_luke', until: 'd_kran', stages: ['Try the levers. You can’t break anything.', 'The crane strip describes the way out. The way back is the other way round, and the lamp post is in between.', 'Rope up once, jib in twice, turn left three times, then rope down five times.'] },
    { id: 'h_d3', question: 'How does the crate open?', if: 'd_kran', until: 'EIS', stages: ['Force won’t do it. Looking will.', 'Always undo whatever’s right on top.', 'With Bodo: seal, rope, cross band, wooden batten, long band. Then the lid.'] },
    { id: 'h_q1', question: 'What do we tell Dr. Quast?', if: 'EIS', until: 'Q', stages: ['He won’t contradict you. He only wants it done properly.', 'Each of the three of you has a piece of evidence.', 'Give him the weighing record, the crane strip and the block of ice. The order doesn’t matter.'] },
    { id: 'h_q2', question: 'What’s missing from the handling note?', if: 'Q', until: 'E', stages: ['Three sentences, and there isn’t a person in any of them.', 'There’s a piece of evidence for each sentence, with a name or a number on it. You can use the same stamp more than once.', 'Stamp “H. Quast” three times.'] },
  ],
};
