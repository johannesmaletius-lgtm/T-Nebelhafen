import type { Content } from '../../core/types';
import { dialogues } from './dialogues';
import { combine, fallbacks, handover, reactions } from './lines';
import { panels } from './panels';
import { rooms } from './rooms';

// Fortschrittsflags: A Gewicht · B Kälte und Kran · C Kiste 17 · D alles passt zusammen · EIS Kiste offen · s_frei Zettel aufgetaut · Q Belege vorgelegt · E Vermerk.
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
    ['', 'Nebelhafen Fish Hall, 26:30. That’s half past two in the morning: Friday has been cancelled, so Thursday keeps counting.'],
    ['bodo', 'The ferry sent its cargo here. Forty-one crates, consignment 41/78, “in delivery” since 1978.'],
    ['ada', 'That’s the delivery somebody cancelled Friday for. I want to know what’s in it.'],
    ['mara', 'And I’ve got a parcel for Bodo that he may not sign for, because on paper he’s resigned. Whoever wrote that may have signed for these crates, too.'],
    ['matthes', 'We’re closed. I’m Hilke Matthes, this is my hall, and there’s no fish before morning.'],
    ['mara', 'We don’t want fish. We’re here about the forty-one crates.'],
    ['matthes', 'Three on the conveyor, the rest in the cold store. They belong to the Harbour Office and they’re sealed, so hands off.'],
    ['ada', 'The papers say they’re lamps for buoys and lighthouses. Nobody keeps lamps in a cold store.'],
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
    { id: 'paket', name: 'Parcel', look: { mara: 'Addressed to the custodian of case 41/78, which is Bodo. He can’t sign for it while the files say he’s resigned.', bodo: 'It’s addressed to the custodian of case 41/78. That’s me, but the files say I’ve resigned.', ada: 'Mara’s sealed parcel for Bodo. It doesn’t rattle and it doesn’t tick, and she won’t open it.' } },
    { id: 'nachweis', name: 'Maintenance Certificate 23-b', look: { bodo: 'From my old department, Department IV, navigation aids. It lets me service anything that measures, points or shines.', alle: 'Bodo’s certificate from Department IV. With this he may service lamps and measuring equipment.' } },
    { id: 'kassette', name: 'Time Evidence on Tape', look: { ada: 'The Harbour Office radio message I taped: “Friday, transfer.” It was sent at 21:10, before the crates had even arrived.', alle: 'Ada’s tape of the Harbour Office radio message: “Friday, transfer.” Sent on Thursday at 21:10.' } },
    { id: 'k4-frachtliste', name: 'Freight Manifest', look: { alle: 'The Harbour Office list for consignment 41/78. Forty-one lamps, each with a different weight.' } },
    { id: 'k4-protokoll', name: 'Weighing Record', look: { bodo: 'My record: three crates, 33 kilos each. The manifest says 18, 41 and 27, so the manifest is wrong.', alle: 'Three crates weighed: 33 kilos each. The manifest says 18, 41 and 27.' } },
    { id: 'k4-karte', name: 'Driver Card 2', look: { ada: 'The crane driver’s card. It should open the recorder in the Crane Office.', alle: 'A metal card with a two on it, for the crane. Ada knows what it opens.' } },
    { id: 'k4-kranstreifen', name: 'Crane Strip', look: { alle: 'The crane’s own record. The last trip was at 24:50, with driver card 1, and the load was never set down.' } },
    { id: 'k4-brot', name: 'Herring Roll', look: { mara: 'A herring roll for Dr. Quast in the Harbour Accounts, no onions. Mrs Matthes wants a receipt for it.', bodo: 'A herring roll for Dr. Quast. Mara is to deliver it and bring back a receipt.', ada: 'A herring roll for Dr. Quast in the Harbour Accounts. No onions, so he’s considerate.' } },
    { id: 'k4-quittung', name: 'Receipt', look: { alle: '“One herring roll was received.” Signed H. Quast, with a loop on the Q. Mrs Matthes will swap it for her folder.' } },
    { id: 'k4-mappe', name: 'Folder of Freight Slips', look: { mara: 'The yellow freight slips for the crates, thin enough to see through. I need a table and a strong light.', alle: 'The yellow freight slips for the crates, thin as onion skin. Mara wants to hold them up to a strong light.' } },
    { id: 'k4-eisblock', name: 'Piece of Ice with Freight Slip', look: { alle: 'The old slip from crate 17, frozen into a piece of ice.' } },
    { id: 'k4-sieb', name: 'Draining Tray', look: { alle: 'Mrs Matthes’ tray for wet fish. It’s full of holes, so whatever’s in it doesn’t lie in its own water.' } },
    { id: 'k4-eisschale', name: 'Ice in the Draining Tray', look: { alle: 'The ice with the slip, in the draining tray. The water can run off now, so all it needs is warmth and a place where it may drip.' } },
    { id: 'k4-slip', name: 'Freight Slip from 1978', look: { alle: 'The slip from crate 17: “Entered by: H. Quast, trainee.”' } },
    { id: 'k4-stempel', name: 'NZ 4 Stamp', look: { alle: 'Oval, double border, NZ 4: the stamp on Mara’s parcel. It belongs to the custodian of the old files.' } },
  ],

  rules: [
    // ---------------------------------------------------------------- A: Gewicht
    {
      id: 'band_bodo', verb: 'ansehen', on: 'band', if: { all: [{ is: 'bodo' }, '!a_band'] }, effects: [{ set: 'a_band' }],
      lines: [
        ['', 'Three sealed crates, numbers 8, 23 and 35. Each label says: “1 navigation-aid lamp. Weight: see freight manifest.”'],
        'Every one of those lamps was made by hand, and no two weigh the same. So we needn’t open the crates, we can weigh them.',
        'I need the freight manifest to compare. That’s kept in the Harbour Accounts, through the green door.',
      ],
    },
    { id: 'band_nachher', verb: 'ansehen', on: 'band', if: 'EIS', lines: ['Number 8, the one Mrs Matthes ripped open. Ice inside, just like crate 17.'] },
    { id: 'band_bodo2', verb: 'ansehen', on: 'band', if: { is: 'bodo' }, lines: ['Crates 8, 23 and 35. I want to know whether they weigh what the freight manifest says.'] },
    { id: 'band_mara', verb: 'ansehen', on: 'band', if: { is: 'mara' }, lines: ['Three crates that came off the ferry tonight. No sender and no route stickers, so nobody can say where they’ve been.'] },
    { id: 'band_ada', verb: 'ansehen', on: 'band', lines: ['Supposed to be a lamp in each. I’ve knocked on all three and nothing rattles.'] },
    { id: 'band_oeffnen', verb: 'oeffnen', on: 'band', if: { is: 'bodo' }, lines: ['That’s this year’s Harbour Office seal. Only the person who put it on may break it, so we’ll have to find out from the outside.'] },
    { id: 'band_oeffnen_mara', verb: 'oeffnen', on: 'band', if: { is: 'mara' }, lines: ['Sealed by the Harbour Office. I don’t open other people’s post, even when it’s this big.'] },
    { id: 'band_oeffnen2', verb: 'oeffnen', on: 'band', lines: ['There’s an official seal on it, and Bodo’s watching. We’ll have to look for another way in.'] },
    { id: 'band_nehmen', verb: 'nehmen', on: 'band', lines: ['Too heavy to carry. And the wood’s much colder than it should be.'] },
    {
      id: 'liste_lesen', verb: 'ansehen', on: 'k4-frachtliste', doc: 'frachtliste', lines: ['The three on the conveyor: number 8 should weigh 18 kilos, number 23 should weigh 41, number 35 should weigh 27.'],
    },
    {
      id: 'nachweis_waage', verb: 'geben', on: 'matthes', item: 'nachweis', if: '!a_waage', effects: [{ set: 'a_waage' }],
      lines: [
        ['matthes', 'A maintenance certificate for measuring equipment, with a stamp. That’ll do.'],
        ['matthes', 'The scales are yours. The pointer’s been stuck since my father serviced them with a hammer, so use the brass weights.'],
      ],
    },
    { id: 'nachweis_waage2', verb: 'geben', on: 'matthes', item: 'nachweis', lines: [['matthes', 'I’ve seen your certificate. The scales are free, go ahead.']] },
    {
      id: 'nachweis_an_waage', verb: 'benutzen', on: 'waage', item: 'nachweis', if: '!a_waage',
      lines: [['matthes', 'Show that to me, not to the scales. I decide who uses them.']],
    },
    { id: 'waage_benutzen', verb: 'benutzen', on: 'waage', if: '!A', panel: 'k4-waage' },
    { id: 'liste_waage', verb: 'benutzen', on: 'waage', item: 'k4-frachtliste', if: '!A', panel: 'k4-waage' },
    { id: 'waage_ansehen', verb: 'ansehen', on: 'waage', if: { all: [{ is: 'bodo' }, '!A', 'a_waage', 'a_band', { has: 'k4-frachtliste' }] }, panel: 'k4-waage' },
    { id: 'waage_fertig', verb: 'benutzen', on: 'waage', lines: ['We’ve weighed all three crates: 33 kilos each. That’s in Bodo’s record.'] },
    { id: 'waage_look_bodo', verb: 'ansehen', on: 'waage', if: { is: 'bodo' }, lines: ['Big enough for a crate. The pointer’s stuck, but the beam underneath works: one adds brass weights until it’s level.'] },
    { id: 'waage_look_mara', verb: 'ansehen', on: 'waage', if: { is: 'mara' }, lines: ['Scales big enough for a crate, with a row of brass weights. Bodo’s already looking at them.'] },
    { id: 'waage_look', verb: 'ansehen', on: 'waage', lines: ['Pointer’s broken, beam’s fine. With the brass weights you could check whether those crates are what they say.'] },

    // ---------------------------------------------------------------- B: Kälte und Kran
    {
      id: 'aggregat_warm', verb: 'ansehen', on: 'aggregat', if: { all: ['EIS', '!s_frei'] },
      lines: ['The cooling unit’s set to defrost, so it’s blowing warm air out of its grille. The meltwater runs across the floor and down the drain.'],
    },
    {
      id: 'aggregat_ada', verb: 'ansehen', on: 'aggregat', if: { is: 'ada' }, effects: [{ set: 'b_takt' }],
      lines: [
        ['', 'The plate on the cooling unit says: “Defrosts itself for three minutes every two hours.” The switch next to it is set to “Manual”.'],
        'So every two hours it gets a little warmer in here, and nobody’s been in. I’ll need that for the temperature recorder.',
        'The switch is different. Somebody set it to defrost by hand and took the key.',
      ],
    },
    { id: 'aggregat_bodo', verb: 'ansehen', on: 'aggregat', if: { is: 'bodo' }, lines: ['The cooling unit is set to defrost, and the key’s gone. Somebody wants this room to warm up.'] },
    { id: 'aggregat_mara', verb: 'ansehen', on: 'aggregat', lines: ['The cooling unit’s running, but it isn’t cooling. Ada should look at that switch.'] },
    { id: 'aggregat_benutzen', verb: 'benutzen', on: 'aggregat', if: { is: 'ada' }, lines: ['I can’t switch it back to cooling without the key. It’s set to defrost until 30:00, six in the morning.'] },
    {
      id: 'entnahme_lesen', verb: 'ansehen', on: 'entnahme', doc: 'entnahme', effects: [{ set: 'b_zettel' }],
      lines: ['Everybody who uses the cold store signs here. Tonight that was twice: 19:30 for cod, 22:55 for the forty-one crates.'],
    },
    { id: 'temp_ansehen', verb: 'ansehen', on: 'schreiber_temp', if: '!b_scheibe', panel: 'k4-scheibe' },
    { id: 'temp_benutzen', verb: 'benutzen', on: 'schreiber_temp', panel: 'k4-scheibe' },
    { id: 'temp_fertig', verb: 'ansehen', on: 'schreiber_temp', lines: ['The recorder has the answer: door open at 24:50, defrosting since 26:00. It’s still getting warmer.'] },
    {
      id: 'kasten_ansehen', verb: 'ansehen', on: 'kartenkasten',
      lines: [
        ['', 'A cabinet for the crane’s driver cards, with three hooks: “1 Head of Office”, “2 Crane driver”, “3 Visitors”.'],
        'Card one is missing. That’s the Head of Office, and he’s sitting right there.',
      ],
    },
    { id: 'kasten_karte', verb: 'nehmen', on: 'kartenkasten', if: { all: ['!b_karte', '!b_streifen', { is: 'ada' }] }, effects: [{ set: 'b_karte' }, { gain: 'k4-karte', who: 'ada' }],
      lines: ['I’ll borrow card two for the crane recorder. The driver won’t need it tonight.', ['quast', 'That has been noticed. No objection is raised.']] },
    { id: 'kasten_andere', verb: 'nehmen', on: 'kartenkasten', if: '!b_karte', lines: ['Driver cards for the crane. Ada’s the one who’d know what to do with them.'] },
    { id: 'kasten_leer', verb: 'nehmen', on: 'kartenkasten', lines: ['Only the visitor’s card is left. That one doesn’t open anything.'] },
    { id: 'kasten_oeffnen', verb: 'oeffnen', on: 'kartenkasten', lines: ['The cabinet’s open. You can see the driver cards for the crane, and one empty hook.'] },
    {
      id: 'schreiber_karte', verb: 'benutzen', on: 'kranschreiber', item: 'k4-karte', if: { all: [{ is: 'ada' }, '!b_streifen'] }, doc: 'kranstreifen',
      effects: [{ set: 'b_streifen' }, { lose: 'k4-karte' }, { gain: 'k4-kranstreifen', who: 'ada' }],
      lines: [
        ['', 'The flap springs open. Inside, driver card 1 is still in its slot.'],
        'The strip shows forty-two trips tonight. There are only forty-one crates.',
        'Trip forty-two lifted something out of the hall at 24:50 and never set it down. I’m taking this strip with me.',
      ],
    },
    { id: 'schreiber_karte_andere', verb: 'benutzen', on: 'kranschreiber', item: 'k4-karte', lines: ['The card fits the slot, but Ada should do that. She can read what’s inside.'] },
    {
      id: 'schreiber_kurz', verb: 'oeffnen', on: 'kranschreiber', if: { all: [{ is: 'ada' }, '!b_streifen', { mode: 'entspannt' }] }, doc: 'kranstreifen',
      effects: [{ set: 'b_streifen' }, { lose: 'k4-karte' }, { gain: 'k4-kranstreifen', who: 'ada' }],
      lines: [
        ['', 'The flap wasn’t shut. Inside, driver card 1 is still in its slot.'],
        'The strip shows forty-two trips tonight. There are only forty-one crates.',
        'Trip forty-two lifted something out of the hall at 24:50 and never set it down. I’m taking this strip with me.',
      ],
    },
    { id: 'schreiber_offen', verb: 'ansehen', on: 'kranschreiber', if: 'b_streifen', lines: ['I’ve got the strip. Card 1 is still in the slot, so the crane has power.'] },
    { id: 'schreiber_kurz_look', verb: 'ansehen', on: 'kranschreiber', if: { all: [{ is: 'ada' }, { mode: 'entspannt' }] }, lines: ['This records every trip the crane makes. The flap isn’t shut properly, so I can open it.'] },
    { id: 'schreiber_look', verb: 'ansehen', on: 'kranschreiber', if: { is: 'ada' }, lines: ['This records every trip the crane makes. The flap only opens with a driver card, and those will be with the Harbour Office.'] },
    { id: 'schreiber_look2', verb: 'ansehen', on: 'kranschreiber', lines: ['A roll of paper behind glass that records every trip the crane makes. Ada could read it.'] },
    { id: 'schreiber_zu', verb: 'oeffnen', on: 'kranschreiber', if: '!b_streifen', lines: ['The flap’s locked. There’s a slot for a crane driver’s card.'] },
    { id: 'streifen_lesen', verb: 'ansehen', on: 'k4-kranstreifen', doc: 'kranstreifen', lines: ['The last trip, at 24:50, from the roof hatch: rope up 5, turn right 3, jib out 2, rope down 1. The load’s still up there.'] },
    { id: 'anweisung_lesen', verb: 'ansehen', on: 'anweisung', doc: 'anweisung', lines: ['How the crane works: a steep jib lifts the load higher, and you have to clear the lamp post. It doesn’t say which lever does what.'] },
    { id: 'haken_c', verb: 'ansehen', on: 'haken', if: 'c_zettel', lines: ['That’s crate 17, hanging from the crane, right out over the water. We need it in the hall.'] },
    { id: 'haken_look', verb: 'ansehen', on: 'haken', lines: ['A crate’s hanging from the crane, right out over the water. I can’t read its number in this rain.'] },
    { id: 'haken_nehmen', verb: 'nehmen', on: 'haken', lines: ['It’s twelve metres away. The only way to move it is with the crane levers.'] },
    { id: 'hebel_benutzen', verb: 'benutzen', on: 'hebel', panel: 'k4-kran' },
    { id: 'hebel_ansehen', verb: 'ansehen', on: 'hebel', if: { all: ['d_luke', '!d_kran', { is: 'ada' }] }, panel: 'k4-kran' },
    { id: 'hebel_ada', verb: 'ansehen', on: 'hebel', if: { is: 'ada' }, lines: ['Three levers for the crane, and the labels have worn off. I’d have to find out by trying.'] },
    { id: 'hebel_look', verb: 'ansehen', on: 'hebel', lines: ['The levers for the crane outside, with no labels left. That’s one for Ada.'] },

    // ---------------------------------------------------------------- C: Kiste 17
    {
      id: 'brot_geben', verb: 'geben', on: 'quast', item: 'k4-brot', effects: [{ set: 'c_brot' }, { lose: 'k4-brot' }, { gain: 'k4-quittung' }],
      lines: [
        'Your herring roll from Mrs Matthes, no onions. She’d like a receipt.',
        ['quast', 'That is very kind. It will be receipted at once.'],
        ['', 'He writes a receipt, reads it twice and signs it. The Q in his name has a small loop.'],
        ['quast', 'Here. The change may be regarded as a tip.'],
      ],
    },
    {
      id: 'quittung_geben', verb: 'geben', on: 'matthes', item: 'k4-quittung', effects: [{ set: 'c_mappe' }, { lose: 'k4-quittung' }, { gain: 'k4-mappe' }],
      lines: [
        ['matthes', 'Signed for, so he’s got his supper. You’re faster than my nephew, and he’s got a moped.'],
        ['matthes', 'Here’s your folder: the yellow slips for those crates, fifteen years of them. Hold them up to my lamp, they’re thin.'],
      ],
    },
    { id: 'mappe_tisch', verb: 'benutzen', on: 'packtisch', item: 'k4-mappe', if: '!c_zettel', panel: 'k4-zettel' },
    { id: 'mappe_lampe', verb: 'benutzen', on: 'lampe', item: 'k4-mappe', if: '!c_zettel', panel: 'k4-zettel' },
    { id: 'mappe_oeffnen_da', verb: 'oeffnen', on: 'k4-mappe', if: { all: [{ in: 'k4-fischhalle' }, '!c_zettel'] }, panel: 'k4-zettel' },
    { id: 'mappe_oeffnen', verb: 'oeffnen', on: 'k4-mappe', lines: ['Loose yellow sheets, thin enough to see through. I need the lamp on the packing table in the Fish Hall.'] },
    { id: 'mappe_fertig', verb: 'benutzen', on: 'packtisch', item: 'k4-mappe', lines: ['I’ve been through the slips. Every crate was replaced at some point except number 17.'] },
    { id: 'tisch_benutzen', verb: 'benutzen', on: 'packtisch', if: { all: [{ has: 'k4-mappe' }, '!c_zettel'] }, panel: 'k4-zettel' },
    {
      id: 'regal_platz', verb: 'ansehen', on: 'regal', if: { all: ['c_zettel', '!c_platz'] }, effects: [{ set: 'c_platz' }],
      lines: [
        ['', 'The racks have a numbered space for every crate. Here’s number 16, and here’s number 18.'],
        'Space 17 is empty. There’s frost all round it and a wet patch in the middle, so the crate was here until a short time ago.',
      ],
    },
    { id: 'regal_danach', verb: 'ansehen', on: 'regal', if: 'c_platz', lines: ['Crates 16 and 18 are here, and the space between them is empty. Somebody’s taken crate 17.'] },
    { id: 'regal_mara', verb: 'ansehen', on: 'regal', if: { is: 'mara' }, lines: ['The rest of the forty-one crates, all numbered. The wood’s new and the numbers are old, so I’d like to know if any of them are really from 1978.'] },
    { id: 'regal_bodo', verb: 'ansehen', on: 'regal', if: { is: 'bodo' }, lines: ['The rest of consignment 41/78, sealed and numbered. One space is empty, but I don’t yet know whether that means anything.'] },
    { id: 'regal_ada', verb: 'ansehen', on: 'regal', lines: ['The rest of the forty-one crates. Water’s running out between the boards, and lamps don’t leak.'] },
    { id: 'regal_oeffnen', verb: 'oeffnen', on: 'regal', lines: ['Every crate here has a 1993 Harbour Office seal. Only the person who put it on may break it.'] },
    { id: 'regal_nehmen', verb: 'nehmen', on: 'regal', lines: ['The crates are frozen to the rack. They’ll stay here until it thaws.'] },

    // ---------------------------------------------------------------- D: Luke, Kran, Kiste
    { id: 'luke_ansehen', verb: 'ansehen', on: 'luke', if: 'd_luke', lines: ['The roof hatch is open. The crane can set a load down in here now.'] },
    { id: 'luke_zu', verb: 'ansehen', on: 'luke', lines: ['The hatch the crane uses to lower crates into the hall. It’s shut, and Mrs Matthes has the crank on her belt.'] },
    { id: 'luke_oeffnen', verb: 'oeffnen', on: 'luke', if: '!d_luke', lines: [['matthes', 'Hands off. I’m not opening my roof in this rain unless you show me a good reason.']] },
    {
      id: 'protokoll_geben', verb: 'geben', on: 'matthes', item: 'k4-protokoll', if: { all: ['D', '!d_luke'] }, effects: [{ set: 'd_luke' }],
      lines: [
        ['matthes', 'So the papers say 18, 41 and 27 kilos, and my own scales say 33 every time.'],
        ['matthes', 'I charge rent by weight. If those papers are wrong, my bills have been wrong for years.'],
        ['matthes', 'Get your crate 17 in here. I want to see this, too.'],
        ['', 'She fits the crank into the wall and turns it. The roof hatch opens, and the rain comes in.'],
      ],
    },
    { id: 'protokoll_frueh', verb: 'geben', on: 'matthes', item: 'k4-protokoll', if: '!D', lines: [['matthes', 'Three times the same weight? That’s odd, but I can’t do anything with it yet. Tell me when you know which crate you’re after.']] },
    { id: 'kiste_oeffnen', verb: 'oeffnen', on: 'kiste17', if: '!EIS', panel: 'k4-kiste' },
    { id: 'kiste_ansehen', verb: 'ansehen', on: 'kiste17', if: { all: [{ is: 'bodo' }, '!EIS'] }, panel: 'k4-kiste' },
    { id: 'kiste_benutzen', verb: 'benutzen', on: 'kiste17', if: '!EIS', panel: 'k4-kiste' },
    { id: 'kiste_look', verb: 'ansehen', on: 'kiste17', if: '!EIS', lines: ['Crate 17, the only one left from 1978. It still has the old Department IV seal, so Bodo may open it.'] },
    { id: 'kiste_offen', verb: 'ansehen', on: 'kiste17', lines: ['An old crate, an old slip and new ice. One of those three doesn’t belong.'] },

    // ---------------------------------------------------------------- Quast
    { id: 'eisblock_lesen', verb: 'ansehen', on: 'k4-eisblock', lines: ['I can read “41/78, crate 17” through the ice, but not the name at the bottom. It has to thaw, and the slip mustn’t lie in the water.'] },
    { id: 'eisblock_oeffnen', verb: 'oeffnen', on: 'k4-eisblock', lines: ['If I smash the ice, I’ll tear the slip as well. It has to thaw.'] },
    { id: 'sieb_frueh', verb: 'nehmen', on: 'sieb', if: '!EIS', lines: [['matthes', 'That’s my draining tray, and there’s fish in it. What do you want it for?'], 'Nothing, at the moment.'] },
    {
      id: 'sieb_nehmen', verb: 'nehmen', on: 'sieb', if: { has: 'k4-eisblock' }, effects: [{ set: 's_sieb' }, { gain: 'k4-sieb' }],
      lines: ['Can we borrow your draining tray? The slip mustn’t lie in water while it thaws.', ['matthes', 'It works for my fish, so it’ll work for paper. Here.']],
    },
    { id: 'sieb_andere', verb: 'nehmen', on: 'sieb', lines: ['That tray could help with the slip. Whoever’s carrying the ice should take it.'] },
    {
      id: 'sieb_eis', verb: 'benutzen', on: 'k4-eisblock', item: 'k4-sieb', effects: [{ set: 's_schale' }, { lose: 'k4-sieb' }, { lose: 'k4-eisblock' }, { gain: 'k4-eisschale' }],
      lines: ['That fits. The water runs out through the holes, so the slip stays out of the wet.', 'Now it needs something warm, in a place where it’s allowed to drip.'],
    },
    {
      id: 'eis_auftauen', verb: 'benutzen', on: 'aggregat', item: 'k4-eisschale', doc: 'eiszettel',
      effects: [{ set: 's_frei' }, { lose: 'k4-eisschale' }, { gain: 'k4-slip' }],
      lines: [
        ['', 'The tray goes in front of the grille. The warm air melts the ice, the water runs through the holes and away to the drain.'],
        'So a cooling unit can thaw things, too. The slip’s come free, and the writing hasn’t run.',
        '“Entered by: H. Quast, trainee.” It was him, fifteen years ago. Now we’ve got something to put on his desk.',
      ],
    },
    { id: 'eis_ohne_sieb', verb: 'benutzen', on: 'aggregat', item: 'k4-eisblock', lines: ['The warm air from the grille would melt it. But like this the slip would end up lying in a puddle, and the pencil would run.'] },
    { id: 'eis_lampe', verb: 'benutzen', on: 'lampe', item: 'k4-eisblock', lines: ['The lamp’s warm enough to thaw it. But the slip would lie in the meltwater on the table, and then the writing’s gone.'] },
    { id: 'eis_tisch', verb: 'benutzen', on: 'packtisch', item: 'k4-eisblock', lines: ['The lamp’s warm enough to thaw it. But the slip would lie in the meltwater on the table, and then the writing’s gone.'] },
    { id: 'schale_lampe', verb: 'benutzen', on: 'lampe', item: 'k4-eisschale', lines: ['Warm enough, but the water would run through the tray onto the order book and the lamp’s mains lead. It needs a place with a drain.'] },
    { id: 'schale_tisch', verb: 'benutzen', on: 'packtisch', item: 'k4-eisschale', lines: ['Warm enough, but the water would run through the tray onto the order book and the lamp’s mains lead. It needs a place with a drain.'] },
    { id: 'schale_oeffnen', verb: 'oeffnen', on: 'k4-eisschale', lines: ['The ice is still solid. It needs something warm.'] },
    { id: 'schale_lesen', verb: 'ansehen', on: 'k4-eisschale', lines: ['The water can run off through the holes now. It needs warmth, and a place where it’s allowed to drip.'] },
    { id: 'slip_lesen', verb: 'ansehen', on: 'k4-slip', doc: 'eiszettel', lines: ['The slip from crate 17, dry and legible: “Entered by: H. Quast, trainee.”'] },
    {
      id: 'foto_nachher', verb: 'ansehen', on: 'foto', if: 's_frei', doc: 'foto',
      lines: ['The young man is Quast, and those are the forty-one crates in 1978. “All here,” it says, and the files have said “in delivery” ever since.'],
    },
    { id: 'foto_ada', verb: 'ansehen', on: 'foto', if: { is: 'ada' }, doc: 'foto', lines: ['An old photo: a young man in the snow, with lots of crates and our crane behind him. It’s dated 29 December 1978.'] },
    { id: 'foto_bodo', verb: 'ansehen', on: 'foto', if: { is: 'bodo' }, doc: 'foto', lines: ['That’s consignment 41/78 on the day it came, 29 December 1978. I sealed those crates myself two days before.'] },
    { id: 'foto_mara', verb: 'ansehen', on: 'foto', doc: 'foto', lines: ['A young man in the snow in front of a lot of crates, December 1978. It’s Dr. Quast, and it’s the only picture in his office.'] },
    { id: 'foto_nehmen', verb: 'nehmen', on: 'foto', lines: [['quast', 'It is requested that the photograph be left where it is.']] },
    {
      id: 'gib_gewicht', verb: 'geben', on: 'quast', item: 'k4-protokoll', if: { all: [{ any: ['s_frei', 'q_ankunft'] }, '!q_gewicht'] }, effects: [{ set: 'q_gewicht' }],
      lines: [
        ['quast', 'Three crates, thirty-three kilos each. In all those years, that was never noticed.'],
        ['bodo', 'Because nobody ever weighed them.'],
        ['quast', 'No. Every November it was expected that somebody would.'],
      ],
    },
    {
      id: 'gib_kran', verb: 'geben', on: 'quast', item: 'k4-kranstreifen', if: { all: [{ any: ['s_frei', 'q_ankunft'] }, '!q_kran'] }, effects: [{ set: 'q_kran' }],
      lines: [
        ['quast', 'Card 1, at 24:50. The crate was supposed to be dropped into the harbour.'],
        ['ada', 'But you left it hanging there.'],
        ['quast', 'It was looked at for a while. Then tea was made instead.'],
      ],
    },
    {
      id: 'gib_eis', verb: 'geben', on: 'quast', item: 'k4-slip', if: '!q_eis', effects: [{ set: 'q_eis' }],
      lines: [
        ['', 'The slip from crate 17 is lying on the desk, dry and legible. Quast reads it for a long time.'],
        ['quast', 'It was the third day at work. The handwriting was still neat.'],
        ['mara', 'It says “Entered by: H. Quast”. That’s you.'],
        ['quast', 'That is the name on it. Yes.'],
      ],
    },
    { id: 'gib_gewicht2', verb: 'geben', on: 'quast', item: 'k4-protokoll', if: 'q_gewicht', lines: [['quast', 'The weights have already been noted. The other evidence, please.']] },
    { id: 'gib_kran2', verb: 'geben', on: 'quast', item: 'k4-kranstreifen', if: 'q_kran', lines: [['quast', 'The crane strip has already been noted. The other evidence, please.']] },
    { id: 'gib_eis2', verb: 'geben', on: 'quast', item: 'k4-slip', lines: [['quast', 'The freight slip has already been noted. The other evidence, please.']] },
    { id: 'gib_eis_frueh', verb: 'geben', on: 'quast', item: 'k4-eisblock', lines: [['quast', 'A piece of ice with paper in it. What cannot be read cannot be commented on.'], 'Then we’ll thaw it first, and come back when we can read the name.'] },
    { id: 'gib_schale_frueh', verb: 'geben', on: 'quast', item: 'k4-eisschale', lines: [['quast', 'That is dripping on the desk. What cannot be read cannot be commented on.'], 'Then we’ll thaw it first, and come back when we can read the name.'] },
    { id: 'gib_gewicht_frueh', verb: 'geben', on: 'quast', item: 'k4-protokoll', lines: [['quast', 'Three equal weights. And what is concluded from that?'], 'Nothing yet. We’ll come back when we know what’s in the crates.'] },
    { id: 'gib_kran_frueh', verb: 'geben', on: 'quast', item: 'k4-kranstreifen', lines: [['quast', 'A crane trip at 24:50. That will be cleared up.'], 'It will, as soon as we’ve got that crate down. I’ll keep the strip until then.'] },
    {
      id: 'gib_paket', verb: 'geben', on: 'quast', item: 'paket',
      lines: [
        ['quast', 'This parcel was readdressed to “Tomorrow”. So it cannot be late.'],
        'Do you know what’s in it?',
        ['quast', 'No. Other people’s post is not opened here.'],
      ],
    },
    { id: 'gib_nachweis', verb: 'geben', on: 'quast', item: 'nachweis', lines: [['quast', 'A maintenance certificate, form 23-b, filled in completely. It is not needed here, but it is a pleasure to read.'], ['', 'He gives it back with both hands.']] },
    { id: 'gib_band', verb: 'geben', on: 'quast', item: 'kassette', lines: [['quast', 'The radio message of 21:10. It announced the transfer for Friday, so that everything would be in order.'], ['quast', 'It was not expected that anybody would be listening.']] },
    { id: 'vermerk_benutzen', verb: 'benutzen', on: 'schreibmaschine', if: 'Q', panel: 'k4-vermerk' },
    { id: 'vermerk_ansehen', verb: 'ansehen', on: 'schreibmaschine', if: { all: ['Q', '!E'] }, panel: 'k4-vermerk' },
    { id: 'maschine_look', verb: 'ansehen', on: 'schreibmaschine', lines: ['Dr. Quast’s typewriter, well oiled. The “w” is worn right down, as in “it was decided”.'] },
    { id: 'maschine_benutzen', verb: 'benutzen', on: 'schreibmaschine', lines: [['quast', 'The typewriter is needed for official notes. At present there is nothing to note.']] },
    { id: 'tee_nehmen_q', verb: 'nehmen', on: 'tee_quast', lines: [['quast', 'Tea will be offered later. It is still too hot.']] },
    { id: 'akten_oeffnen', verb: 'oeffnen', on: 'akten', lines: ['Fourteen binders, one for each year since 1979. Every one of them says: “Consignment 41/78, in delivery.”'] },
    { id: 'fische_nehmen', verb: 'nehmen', on: 'theke', lines: [['matthes', 'Four marks a pound, and we’re closed. Leave the fish where it is.']] },
  ],

  triggers: [
    // Beim ersten Betreten: wo sind wir, was wollen wir hier, was sehen wir.
    {
      id: 'k4_kontor', if: { all: [{ in: 'k4-kontor' }, '!D'] },
      lines: [
        ['', 'The Harbour Accounts: the office where the papers for the crates are kept. A man in a dark suit looks up from his desk.'],
        ['quast', 'Good evening. Quast, Head of the Harbour Office.'],
        'So the crates in the Fish Hall are his. He should have the freight manifest, and there’s a cabinet with cards for the crane on the wall.',
      ],
    },
    {
      id: 'k4_kuehlraum', if: { all: [{ in: 'k4-kuehlraum' }, '!D'] },
      lines: [
        ['', 'The cold store. The rest of the forty-one crates are in the racks, and water’s dripping from the pipes.'],
        'It ought to be freezing in here, but it’s thawing. There’s a temperature recorder on the table, so we can find out since when.',
      ],
    },
    {
      id: 'k4_kranhaus', if: { all: [{ in: 'k4-kranhaus' }, '!D'] },
      lines: [
        ['', 'The Crane Office. Through the window you can see the harbour crane that unloaded the ferry tonight.'],
        'There’s still a crate hanging on the hook. The recorder on the wall should tell us why.',
      ],
    },
    {
      id: 'b', if: { all: ['b_scheibe', 'b_streifen'] }, effects: [{ set: 'B' }],
      lines: [['ada', 'The cold store door was open at 24:50, and that’s exactly when the crane made its last trip.'], ['ada', 'So somebody took one single crate back out and lifted it away. It’s still hanging on the hook.']],
    },
    {
      id: 'c', if: { all: ['c_zettel', 'c_platz'] }, effects: [{ set: 'C' }],
      lines: [['mara', 'So the one old crate is the one that’s missing. Now we need to know where it went.']],
    },
    {
      id: 'd', if: { all: ['A', 'B', 'C'] }, effects: [{ set: 'D' }],
      lines: [
        ['bodo', 'Let’s put it together. Three crates weigh exactly the same, so those can’t be handmade lamps.'],
        ['mara', 'Forty of the crates have been replaced over the years. Only number 17 is still the one from 1978.'],
        ['ada', 'And somebody took number 17 out of the cold store at 24:50. It’s hanging from the crane, over the water.'],
        ['bodo', 'I sealed those crates in 1978, for Department IV. Whoever put a seal on may break it, so I may open number 17.'],
        ['mara', 'Then let’s get it into the hall with the crane. First Mrs Matthes has to open her roof hatch.'],
      ],
    },
    {
      // Entspannt: Matthes denkt mit, die Schale muss man nicht selbst entdecken.
      id: 'k4_sieb', if: { all: ['EIS', '!s_sieb', '!q_eis', { mode: 'entspannt' }, { in: 'k4-fischhalle' }] }, effects: [{ set: 's_sieb' }, { gain: 'k4-sieb', who: 'mara' }],
      lines: [['matthes', 'Take my draining tray for that. It’s got holes in it, so nothing lies in its own water.']],
    },
    {
      id: 'q_ankunft', if: { all: ['s_frei', { in: 'k4-kontor' }] }, effects: [{ set: 'q_ankunft' }, { goto: 'k4-kontor', who: 'all' }],
      lines: [
        ['quast', 'Crate 17 has been opened. One could hear it from here.'],
        ['bodo', 'It has, Dr. Quast. We’ve brought you three pieces of evidence, and we’d like to know what you say to them.'],
        ['quast', 'Please put them on the desk. All of them will be accepted.'],
        ['', 'He moves his teacup aside to make room.'],
      ],
    },
    {
      id: 'q', if: { all: ['q_gewicht', 'q_kran', 'q_eis'] }, effects: [{ set: 'Q' }],
      lines: [
        ['quast', 'The evidence is complete. Then a handling note must be written, saying what was done.'],
        ['', 'He types three sentences about the crates. None of them says who did it.'],
        ['bodo', 'I can’t accept that. A handling note has to say who did each thing.'],
        ['quast', 'That was always left blank.'],
        ['bodo', 'Then we’ll fill in the names now. It’s all in the evidence.'],
      ],
    },
  ],

  goals: [
    { id: 'z_a1', text: 'Bodo: check whether the crates on the conveyor really have lamps in them', until: 'a_band' },
    { id: 'z_a2', text: 'Bodo: ask Dr. Quast to show you the freight manifest', if: 'a_band', until: 'a_liste' },
    { id: 'z_a3', text: 'Bodo: weigh the three crates on Mrs Matthes’ scales', if: 'a_liste', until: 'A' },
    { id: 'z_b1', text: 'Ada: find out from the cold store’s temperature recorder who went in and when', until: 'b_scheibe' },
    { id: 'z_b2', text: 'Ada: read the recorder in the Crane Office and see what the crane did tonight', until: 'b_streifen' },
    { id: 'z_c1', text: 'Mara: ask Mrs Matthes whether there are older papers for the crates', until: 'c_mappe' },
    { id: 'z_c2', text: 'Mara: hold the yellow slips up to the lamp and find the crate that’s really from 1978', if: 'c_mappe', until: 'c_zettel' },
    { id: 'z_c3', text: 'Look for crate 17 in the cold store', if: 'c_zettel', until: 'C' },
    { id: 'z_d1', text: 'Persuade Mrs Matthes to open the roof hatch', if: 'D', until: 'd_luke' },
    { id: 'z_d2', text: 'Ada: use the crane to bring crate 17 into the hall', if: 'd_luke', until: 'd_kran' },
    { id: 'z_d3', text: 'Bodo: open crate 17', if: 'd_kran', until: 'EIS' },
    { id: 'z_frei', text: 'Thaw the slip from crate 17 without letting it lie in water, and read the name on it', if: 'EIS', until: 's_frei' },
    { id: 'z_q0', text: 'Take the evidence to Dr. Quast in the Harbour Accounts', if: 's_frei', until: 'q_ankunft' },
    { id: 'z_q1', text: 'Give Dr. Quast all three pieces of evidence: weights, crane strip, freight slip', if: 'q_ankunft', until: 'Q' },
    { id: 'z_q2', text: 'Fill in the names on the handling note in the typewriter', if: 'Q', until: 'E' },
  ],

  insights: [
    { id: 'i_liste', flag: 'a_liste', text: 'According to the freight manifest every lamp weighs something different: No. 8 is 18 kilos, No. 23 is 41, No. 35 is 27.' },
    { id: 'i_a', flag: 'A', text: 'On the scales, each of the three crates weighs exactly 33 kilos.' },
    { id: 'i_takt', flag: 'b_takt', text: 'The cooling unit briefly defrosts itself every two hours. Tonight somebody set the switch to manual, and the key’s gone.' },
    { id: 'i_zettel', flag: 'b_zettel', text: 'Two visits to the cold store were signed in: 19:30 and 22:55.' },
    { id: 'i_scheibe', flag: 'b_scheibe', text: 'At 24:50 somebody was in the cold store without signing in. It has been defrosting since 26:00, switched on by hand.' },
    { id: 'i_streifen', flag: 'b_streifen', text: 'Last crane trip 24:50 with card 1: rope up 5, right 3, jib out 2, rope down 1. Never set down.' },
    { id: 'i_c', flag: 'c_zettel', text: 'Forty of the forty-one crates have been replaced since 1978. Only number 17 hasn’t.' },
    { id: 'i_platz', flag: 'c_platz', text: 'Space 17 in the cold store is empty, and the floor’s still wet.' },
    { id: 'i_eis', flag: 'EIS', text: 'Crates 8 and 17 have ice in them, not lamps. It’s this year’s ice, sold to the Harbour Office by Mrs Matthes.' },
    { id: 'i_stift', flag: 'EIS', text: 'The slip in the ice is written in indelible pencil. It mustn’t lie in water, or the writing runs.' },
    { id: 'i_frei', flag: 's_frei', text: 'The freight slip from crate 17, 29 Dec 1978: “Status: in delivery. Entered by: H. Quast, trainee.”' },
    { id: 'i_e', flag: 'E', text: 'Quast has signed for the ice and for crate 17. What became of the lamps in 1978 is still open. So is who resigned in Bodo’s name.' },
  ],

  hints: [
    { id: 'h_a1', question: 'Are those really lamps?', if: '!a_liste', until: 'a_liste', stages: ['You aren’t allowed to open the crates. You are allowed to compare them.', 'The labels say where the weights are listed. Bodo knows how one gets to see that sort of thing.', 'With Bodo, look at the crates on the conveyor. Then ask Dr. Quast in the Harbour Accounts to let you inspect the manifest.'] },
    { id: 'h_a2', question: 'How do we get to use the scales?', if: 'a_liste', until: 'A', stages: ['Mrs Matthes only lets people near the scales if they’ve got a piece of paper for it.', 'Bodo’s been carrying one around since the Lost Property Office. And with those scales, a weight only counts when the beam is level.', 'Give Mrs Matthes the maintenance certificate. Put on the weights 20, 10, 2 and 1 and record all three crates.'] },
    { id: 'h_b1', question: 'When was somebody in the cold store?', if: '!b_scheibe', until: 'b_scheibe', stages: ['The needle wrote everything down. Including what nobody signed in.', 'Rule out the spikes the unit makes itself, and the visits on the sign-in slip. One’s left over.', 'With Ada, look at the cooling unit and the sign-in slip. On the temperature recorder, mark 24:50 for the door and 26:00 for the rise.'] },
    { id: 'h_b2', question: 'What did the crane do?', if: '!b_streifen', until: 'b_streifen', stages: ['In the Crane Office, a roll of paper records every trip.', 'A driver card opens its flap. The cards are kept in the Harbour Accounts.', 'With Ada, take driver card 2 from the card cabinet in the Harbour Accounts and use it with the crane recorder. If the flap’s already open a crack, “Open” is enough.'] },
    { id: 'h_c1', question: 'How do we get the old freight slips?', if: '!c_mappe', until: 'c_mappe', stages: ['Mrs Matthes keeps everything and gives nothing away.', 'At this time of night she needs somebody to make a delivery. Mara makes deliveries.', 'With Mara, ask Mrs Matthes about the freight slips. If she gives you a roll, give it to Dr. Quast and take her the receipt.'] },
    { id: 'h_c2', question: 'Which crate is the oldest?', if: 'c_mappe', until: 'C', stages: ['The paper’s so thin that you can see through it.', 'Only stack the slips from consignment 41/78. Which number was never replaced? Then see where it’s kept.', 'Use the folder at the packing table, stack all three slips marked 41/78 and choose 17. Then look at the crate racks in the cold store.'] },
    { id: 'h_d1', question: 'How do we get crate 17 in here?', if: 'D', until: 'd_luke', stages: ['The crane can only get into the hall through the roof.', 'Mrs Matthes wants a reason. She doesn’t joke about money or weights.', 'Give Mrs Matthes the weighing record.'] },
    { id: 'h_d2', question: 'How do you drive the crane?', if: 'd_luke', until: 'd_kran', stages: ['Try the levers. You can’t break anything.', 'The crane strip describes the way out. The way back is the other way round, and the lamp post is in between.', 'Rope up once, jib in twice, turn left three times, then rope down five times.'] },
    { id: 'h_d3', question: 'How does the crate open?', if: 'd_kran', until: 'EIS', stages: ['Force won’t do it. Looking will.', 'Always undo whatever’s right on top.', 'With Bodo: seal, rope, cross band, wooden batten, long band. Then the lid.'] },
    { id: 'h_eis', question: 'How do we get the slip out of the ice?', if: 'EIS', until: 's_frei', stages: ['Two things matter: the ice has to melt, and the water has to get away from the paper.', 'Look at how Mrs Matthes keeps her fish from lying in water. And in the cold store, something’s blowing warm air tonight.', 'Take the draining tray from the fish counter and use it with the piece of ice. Then use both with the cooling unit in the cold store.'] },
    { id: 'h_q1', question: 'What do we tell Dr. Quast?', if: 's_frei', until: 'Q', stages: ['He won’t contradict you. He only wants it done properly.', 'Each of the three of you has a piece of evidence.', 'Give him the weighing record, the crane strip and the freight slip from 1978. The order doesn’t matter.'] },
    { id: 'h_q2', question: 'What’s missing from the handling note?', if: 'Q', until: 'E', stages: ['Three sentences, and there isn’t a person in any of them.', 'There’s a piece of evidence for each sentence, with a name or a number on it. You can use the same stamp more than once.', 'Stamp “H. Quast” three times.'] },
  ],
};
