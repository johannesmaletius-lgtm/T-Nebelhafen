import type { Rect, Room } from '../../core/types';
import { door, person, room, thing } from '../places';

/** Rectangles in plate pixels (1672×941). */
const p = (x: number, y: number, w: number, h: number): Rect => [x / 1672, y / 941, w / 1672, h / 941];

export const rooms: Room[] = [
  room('k2-foyer', 'k2-foyer', 'Town Hall Lobby', [
    door('aus_foyer', 'To the Lost Property Office', p(12, 190, 158, 540), [0.075, 0.85], 'fundbuero', [0.09, 0.87],
      'Out, across the square, in again. The Lost Property Office is the lit window.'),
    person('rux', 'Alwin Rux', p(466, 420, 136, 166), [0.41, 0.84], {
      mara: 'Night porter. He looks like a man who has counted the tiles and wasn’t happy with the result.',
      bodo: 'Mr Rux. Nine years on nights, and not one unlogged umbrella.',
      ada: 'He writes things down when they happen. I wish more machines did.',
    }),
    thing('loge', 'Porter’s booth', p(262, 240, 352, 480), [0.27, 0.84], {
      mara: 'Lamp, bell, biscuits. He’s set up for a long Thursday.',
      bodo: 'Everything that enters the Town Hall passes this window. Or claims to.',
      ada: 'Good sightline to the door. Bad sightline into closed folders.',
    }),
    thing('rota', 'Official rota', p(210, 298, 60, 86), [0.15, 0.85], undefined, { z: 4 }),
    thing('schluesselbrett', 'Key rack', p(655, 385, 165, 142), [0.43, 0.83], {
      alle: 'Ten hooks, ten keys. Someone here takes pride in that.',
      bodo: 'The second hook in the lower row was mine. They’ve given it to the broom cupboard.',
    }),
    thing('wartebank', 'Waiting bench', p(625, 565, 205, 155), [0.44, 0.84], {
      mara: 'I don’t sit on those. That’s how it starts.',
      bodo: 'I used to tell people it would only take a moment. I should like to apologise to the bench.',
      ada: 'Later. I’d fall asleep, and it would still be Thursday.',
    }),
    thing('uhr_foyer', 'Lobby clock', p(930, 95, 172, 165), [0.6, 0.84], {
      mara: 'Twenty-five past three. My feet say the same.',
      bodo: 'The hands are right. It’s the paper by the booth that has opinions.',
      ada: 'Twenty-five past three in the morning. That’s Friday. The rota calls it 27:25 on Thursday.',
    }, { z: 2 }),
    door('paternoster', 'Paternoster to the Records Office', p(840, 265, 350, 455), [0.6, 0.82], 'registratur', [0.09, 0.89], {
      mara: 'A lift that never stops. Finally someone else who’s on a round.',
      bodo: 'You step in, you step out. In between, one stands straight.',
      ada: 'No doors, no buttons, no waiting. The best machine in the building.',
    }),
    thing('hausplan', 'Directory', p(1195, 325, 120, 200), [0.75, 0.83], {
      mara: 'Personnel up the stairs, Records by the paternoster. One line has been painted over. Department IV, I’d guess.',
      bodo: 'The fourth line is lighter than the others. They painted us over with great care.',
      ada: 'Six departments and one fresh coat of paint.',
    }),
    thing('nummern', 'Ticket machine', p(1210, 535, 92, 185), [0.75, 0.83], {
      alle: 'It has a ticket ready. Number 41. No, thank you.',
      ada: 'Gravity feed and a paper cutter. It will outlive us.',
    }),
    thing('vermittlung', 'Switchboard', p(1325, 370, 232, 350), [0.84, 0.84], {
      mara: 'Half the town is plugged in there. The other half is asleep.',
      bodo: 'Miss Tidemann, Mrs Jürgens and the tea urn. One learned which cord not to pull.',
      ada: 'Forty lines, five cords. Whoever ran this knew everybody’s business.',
    }),
    door('treppe', 'Stairs to the Personnel Office', p(1560, 300, 112, 445), [0.95, 0.85], 'personalamt', [0.1, 0.89], {
      alle: 'One floor up. The third step is worn hollow from people hesitating.',
      bodo: 'I have climbed these stairs for a holiday, a promotion and a farewell. Never for a resignation.',
    }),
  ]),
  room('personalamt', 'personalamt', 'Personnel Office', [
    door('aus_personal', 'Stairs to the Lobby', p(12, 135, 148, 690), [0.085, 0.885], 'k2-foyer', [0.93, 0.86], 'Down to Mr Rux and the long Thursday.'),
    door('tuer_akten', 'Back door to the Records Office', p(566, 192, 186, 330), [0.38, 0.845], 'registratur', [0.94, 0.88],
      'Shelves behind shelves. It leads straight through to the Records Office.'),
    thing('schraenke', 'Filing cabinets', p(290, 278, 268, 412), [0.25, 0.83], {
      mara: 'Every person who ever worked here, in alphabetical order. Nobody told them.',
      bodo: 'I’m in the second drawer, under K. It’s a strange feeling to be filed two metres away from oneself.',
      ada: 'Ten drawers. The one marked K isn’t quite shut.',
    }),
    thing('telefon', 'Telephone', p(628, 488, 118, 84), [0.35, 0.87], undefined, { z: 6 }),
    person('juergens', 'Helene Jürgens', p(862, 375, 165, 162), [0.735, 0.87], {
      mara: 'She reads everything twice before she touches a pen. I wish my customers did.',
      bodo: 'Mrs Jürgens never signs what she hasn’t checked. It has cost her two promotions.',
      ada: 'She has a stamp, a pen and a cup of cold tea. In that order.',
    }),
    thing('p118', 'P-118', p(814, 536, 94, 48), [0.665, 0.87], undefined, { z: 14 }),
    thing('r118', 'R-118', p(912, 536, 90, 48), [0.665, 0.87], undefined, { z: 14 }),
    thing('notizwand', 'Notice board', p(832, 252, 180, 122), [0.47, 0.88], undefined, { z: 3 }),
    thing('kalender_amt', 'Desk calendar', p(1030, 480, 108, 80), [0.65, 0.87], {
      mara: 'Open at the eleventh. She tears off a sheet when a day is finished. This one isn’t.',
      bodo: 'Thursday the eleventh. Mrs Jürgens will not turn a page on hearsay.',
      ada: 'Still on Thursday. She told me she’s waiting for the memo.',
    }),
    thing('tasse', 'Cup of tea', p(1120, 520, 70, 46), [0.69, 0.87], {
      alle: 'Cold tea, on a saucer. No ring on the desk.',
      bodo: 'On a saucer. She has always been the careful one. I used to put mine down on whatever was there.',
    }, { z: 4 }),
    thing('bild', 'Framed picture', p(1194, 484, 66, 80), [0.73, 0.87], 'A cottage by a lake. There’s no telephone wire anywhere in the picture. That may be the point.'),
    thing('regal_amt', 'Service regulations', p(1034, 165, 258, 195), [0.7, 0.87], {
      mara: 'Six volumes on how to leave. One on how to start.',
      bodo: 'Volume three is mine. I mean, I wrote in the margins.',
      ada: 'The plant is the only thing up there that gets updated.',
    }),
    thing('drehkartei', 'Rotary card file', p(1144, 362, 138, 86), [0.72, 0.87], {
      alle: 'Everyone currently employed. It turns very easily.',
      bodo: 'My card came out in June. She kept it. It’s the blotter now.',
    }, { z: 2 }),
    thing('fenster_amt', 'Window', p(1382, 20, 285, 510), [0.9, 0.86], {
      mara: 'Rain on the harbour. Somewhere down there is a lorry I don’t have to drive.',
      bodo: 'The lighthouse. Three hours yet before anyone turns it off.',
      ada: 'The light turns on time. At least one thing out there is honest.',
    }),
    thing('heizung', 'Radiator', p(1404, 536, 208, 240), [0.9, 0.87], 'Lukewarm. It has been on reduced service since the spring.'),
  ]),
  room('registratur', 'registratur', 'Records Office', [
    door('aus_registratur', 'Paternoster to the Lobby', p(10, 200, 130, 600), [0.08, 0.89], 'k2-foyer', [0.6, 0.84], 'Back to the lobby. One has to step on briskly.'),
    thing('karussell', 'Index wheel', p(345, 245, 345, 335), [0.31, 0.87], undefined, { verb: 'benutzen' }),
    thing('kisten', 'Red boxes', p(225, 470, 110, 100), [0.17, 0.87], {
      mara: '“Returned to sender.” I know that feeling, but not in two boxes.',
      bodo: 'Files that came back. Nobody could say from where, so they were given their own shelf.',
      ada: 'Dust on top, none on the handles. Somebody lifts them to clean underneath. Properly.',
    }),
    thing('schubladen', 'Card drawers', p(724, 438, 166, 262), [0.47, 0.87], {
      mara: 'Eighteen little drawers. Reminds me of a post office with the lights off.',
      bodo: 'Department IV had the bottom row. One got used to kneeling.',
      ada: 'Labels typed on four different machines. The E on this one jumps.',
    }),
    thing('leselampe', 'Reading lamp', p(948, 412, 120, 162), [0.49, 0.88], undefined, { z: 5 }),
    thing('register_offen', 'Open register', p(985, 532, 162, 60), [0.49, 0.89], {
      mara: 'Every folder that was ever carried out of here, and who brought it back. It’s practically my round.',
      bodo: 'My own handwriting, on and off, until June. After that it gets tidier and says less.',
      ada: 'Two columns, “out” and “in”. The second one is shorter.',
    }, { z: 4 }),
    thing('mappe', 'Case folder 41/78', p(1150, 536, 124, 52), [0.81, 0.88], undefined, { z: 6 }),
    thing('stempel_reg', 'Filing stamp', p(1278, 496, 88, 90), [0.86, 0.88], {
      mara: '“Filed.” The most final word in this building.',
      bodo: 'It says “Filed”. It should be used last. Some people start with it.',
      ada: 'Dry pad. Nothing has been finished here for a while.',
    }, { z: 3 }),
    thing('leiter', 'Library ladder', p(1345, 265, 136, 445), [0.87, 0.86], {
      alle: 'It runs on a rail. The top shelf is where things go that nobody wants to find.',
      bodo: 'I was allowed on it until I was fifty. Then there was a memo.',
    }),
    thing('regal_reg', 'File shelves', p(1105, 315, 238, 195), [0.75, 0.87], {
      mara: 'All of it delivered once, by someone like me.',
      bodo: 'Seventy years of this town. You can hear it settle in the evenings.',
      ada: 'Paper is a slow memory. But it doesn’t overwrite itself.',
    }),
    door('tuer_personal', 'Back door to the Personnel Office', p(1542, 255, 128, 520), [0.945, 0.88], 'personalamt', [0.38, 0.85],
      'Between the shelves and out behind Mrs Jürgens’s desk. The short official channel.'),
  ]),
  room('fundbuero', 'k5-fundbuero', 'Lost Property Office', [
    door('aus_fundbuero', 'To the Town Hall', p(17, 205, 147, 590), [0.075, 0.87], 'k2-foyer', [0.09, 0.86], 'Across the wet square, back to the Town Hall.'),
    person('tidemann', 'Miss Tidemann', [0.556, 0.38, 0.078, 0.205], [0.505, 0.84], {
      mara: 'I’ve never seen her stand up. I’ve never seen her miss anything either.',
      bodo: 'Miss Tidemann knows every paper that has crossed this counter. She will tell you exactly that much.',
      ada: 'Precise, awake and impossible to bluff. I’d hire her.',
    }),
    thing('ausgang', 'Outgoing register', [0.385, 0.5, 0.107, 0.093], [0.34, 0.86], undefined, { z: 4 }),
    thing('klingel', 'Bell', [0.518, 0.538, 0.034, 0.05], [0.47, 0.84], 'For service. She is sitting thirty centimetres away from it.', { z: 4 }),
    thing('stempelkarussell', 'Stamp stand', [0.637, 0.498, 0.045, 0.09], [0.655, 0.84], {
      alle: 'Received, returned, refused. And one that only says “Hm.”',
      bodo: 'There’s a stamp for everything that can happen to an object. People are harder.',
    }, { z: 4 }),
    thing('kasse', 'Till', [0.683, 0.483, 0.078, 0.104], [0.7, 0.84], 'Storage costs forty pfennigs a day. Fifteen years of anything would be expensive.'),
    thing('kater', 'Sleeping cat', [0.292, 0.628, 0.075, 0.08], [0.36, 0.86], {
      mara: 'He’s been handed in twice. Both times by himself.',
      bodo: 'He is asleep in an orderly fashion.',
      ada: 'Purring at about twenty-five hertz. No fault found.',
    }, { z: 5 }),
    thing('karte', 'Old harbour plan', [0.733, 0.155, 0.22, 0.305], [0.81, 0.84], {
      mara: 'Old Pier 4 is still on it. My parcel would have been quick work in 1961.',
      bodo: 'Every lamp on this plan was ours. I could still tell you which ones flickered.',
      ada: 'Seven navigation lights drawn in by hand. One has been crossed out and drawn in again. New lamp.',
    }),
    thing('schrank', 'Filing cabinet', [0.828, 0.47, 0.09, 0.31], [0.87, 0.84], {
      mara: '“Found”, “Lost”, “Both”, “Other”. I’d want to see “Both”.',
      bodo: 'Four drawers, and a clear conscience in every one of them.',
      ada: 'The bottom drawer rattles when the ferry’s engine runs. Sheet metal, I’d say.',
    }),
    thing('ofen', 'Stove', [0.773, 0.6, 0.053, 0.18], [0.8, 0.84], {
      mara: 'The warmest place in the whole administration.',
      bodo: 'One never burns a paper on the day someone asks for it.',
      ada: 'Burning well. Wood, not files. I looked.',
    }),
    thing('sessel', 'Armchair', [0.157, 0.565, 0.105, 0.22], [0.21, 0.87], {
      mara: 'If I sit down now, I’m lost property.',
      bodo: 'Comfortable. It was handed in by the owner of the other one.',
      ada: 'After this. For about a day.',
    }),
    thing('fenster_fund', 'Window', [0.19, 0.13, 0.195, 0.4], [0.25, 0.87], {
      alle: 'The Henriette at her berth, lights on. Nobody is going anywhere until there’s a tomorrow.',
      ada: 'You can see the lighthouse from here. One flash every eight seconds. Nobody has renegotiated that.',
    }),
    thing('archiv', 'Back room', [0.943, 0.3, 0.057, 0.52], [0.955, 0.86], {
      alle: 'Umbrellas, mostly. In rows, like a very patient audience.',
      bodo: 'The originals from Department IV went through there in April. In my arms, in fact.',
    }),
  ]),
];
