import type { Rect, Room } from '../../core/types';
import { door, person, room, thing } from '../places';

/** Rectangles in plate pixels (1672×941). */
const p = (x: number, y: number, w: number, h: number): Rect => [x / 1672, y / 941, w / 1672, h / 941];

export const rooms: Room[] = [
  room('k2-foyer', 'k2-foyer', 'Town Hall Lobby', [
    door('aus_foyer', 'To the Lost Property Office', p(12, 190, 158, 540), [0.075, 0.85], 'fundbuero', [0.09, 0.87],
      'The front door. The Lost Property Office is straight across the square, and its lights are on.'),
    person('rux', 'Alwin Rux', p(466, 420, 136, 166), [0.41, 0.84], {
      mara: 'Alwin Rux, the night porter. Whoever brought in that letter had to walk past him.',
      bodo: 'Mr Rux, the night porter. He sees every paper that comes in after hours, so he may have seen mine.',
      ada: 'The night porter. He writes down what comes in and when, which is exactly what we need.',
    }),
    thing('loge', 'Porter’s booth', p(262, 240, 352, 480), [0.27, 0.84], {
      mara: 'The porter’s booth. Anything delivered at night goes through that window.',
      bodo: 'The porter’s booth. Nothing reaches the offices at night without passing it.',
      ada: 'The porter’s booth. He can see the front door from there, but not what’s inside a closed folder.',
    }),
    thing('rota', 'Official rota', p(210, 298, 60, 86), [0.15, 0.85], undefined, { z: 4 }),
    thing('schluesselbrett', 'Key rack', p(655, 385, 165, 142), [0.43, 0.83], {
      alle: 'Ten hooks with ten keys on them. Every office is accounted for, so nobody broke in to leave that letter.',
      bodo: 'The office keys, all ten of them. Mine hung second from the left, and now it’s the broom cupboard’s.',
    }),
    thing('wartebank', 'Waiting bench', p(625, 565, 205, 155), [0.44, 0.84], {
      mara: 'A bench for people who’ve been told to wait. We haven’t got the time.',
      bodo: 'The waiting bench. I’ve told a great many people here that it would only take a moment.',
      ada: 'A bench. If I sit down now, I’ll fall asleep.',
    }),
    thing('uhr_foyer', 'Lobby clock', p(930, 95, 172, 165), [0.6, 0.84], {
      mara: 'The lobby clock: twenty-five past three. So it’s Friday morning, whatever the notices say.',
      bodo: 'Twenty-five past three. The rota beside the booth calls the same moment 27:25, on Thursday.',
      ada: 'Twenty-five past three, and it’s running properly. Only the paper beside the booth still says Thursday.',
    }, { z: 2 }),
    door('paternoster', 'Paternoster to the Records Office', p(840, 265, 350, 455), [0.6, 0.82], 'registratur', [0.09, 0.89], {
      mara: 'The paternoster, a lift that never stops. It goes up to the Records Office, where the old files are.',
      bodo: 'The paternoster to the Records Office. You step on while it’s moving, and you don’t hesitate.',
      ada: 'A lift without doors that never stops. It goes to the Records Office, where the old files are.',
    }),
    thing('hausplan', 'Directory', p(1195, 325, 120, 200), [0.75, 0.83], {
      mara: 'The directory. Personnel is up the stairs, Records is up the paternoster.',
      bodo: 'The directory. One line has been painted over: Department IV, Navigation Aids. That was us.',
      ada: 'Personnel up the stairs, Records up the paternoster. One department has been painted over.',
    }),
    thing('nummern', 'Ticket machine', p(1210, 535, 92, 185), [0.75, 0.83], {
      alle: 'It hands out numbers for the daytime queue. There’s no queue tonight.',
    }),
    thing('vermittlung', 'Switchboard', p(1325, 370, 232, 350), [0.84, 0.84], {
      mara: 'The Town Hall switchboard. Every office can ring every other one, even at this hour.',
      bodo: 'The switchboard. It still connects Personnel with the Lost Property Office, which may come in useful.',
      ada: 'The switchboard, forty lines. It’s on, so the telephones upstairs are working.',
    }),
    door('treppe', 'Stairs to the Personnel Office', p(1560, 300, 112, 445), [0.95, 0.85], 'personalamt', [0.1, 0.89], {
      alle: 'The stairs to the Personnel Office. That’s where Bodo’s resignation is kept.',
      bodo: 'The stairs to the Personnel Office. I’ve gone up there to be hired and to retire, but never to resign.',
    }),
  ]),
  room('personalamt', 'personalamt', 'Personnel Office', [
    door('aus_personal', 'Stairs to the Lobby', p(12, 135, 148, 690), [0.085, 0.885], 'k2-foyer', [0.93, 0.86], 'The stairs back down to the lobby and Mr Rux.'),
    door('tuer_akten', 'Back door to the Records Office', p(566, 192, 186, 330), [0.38, 0.845], 'registratur', [0.94, 0.88],
      'A back door to the Records Office. The old files are just behind it.'),
    thing('schraenke', 'Filing cabinets', p(290, 278, 268, 412), [0.25, 0.83], {
      mara: 'The files of everyone who has worked for the town. What we want from them is already on the desk.',
      bodo: 'The staff files. Mine is under K, and Mrs Jürgens has already taken out the two papers that matter.',
      ada: 'The staff files, in alphabetical order. The two papers about Bodo are on the desk already.',
    }),
    thing('telefon', 'Telephone', p(628, 488, 118, 84), [0.35, 0.87], undefined, { z: 6 }),
    person('juergens', 'Helene Jürgens', p(862, 375, 165, 162), [0.735, 0.87], {
      mara: 'Helene Jürgens, the personnel clerk. She has Bodo’s resignation, and she won’t be hurried.',
      bodo: 'Mrs Jürgens, the personnel clerk. She never signs anything she hasn’t checked herself, and that may save me.',
      ada: 'Helene Jürgens, the personnel clerk. She only believes what she can check, so we’ll get on.',
    }),
    thing('p118', 'P-118, retirement', p(814, 536, 94, 48), [0.665, 0.87], undefined, { z: 14 }),
    thing('r118', 'R-118, resignation', p(912, 536, 90, 48), [0.665, 0.87], undefined, { z: 14 }),
    thing('notizwand', 'Notice board', p(832, 252, 180, 122), [0.47, 0.88], undefined, { z: 3 }),
    thing('kalender_amt', 'Desk calendar', p(1030, 480, 108, 80), [0.65, 0.87], {
      mara: 'Her calendar still shows Thursday the eleventh. She won’t turn the page until somebody tells her officially.',
      bodo: 'Thursday, 11 November. Officially it hasn’t ended yet, and Mrs Jürgens goes by what’s official.',
      ada: 'It still says Thursday. By every working clock in town it’s been Friday for three hours.',
    }),
    thing('tasse', 'Cup of tea', p(1120, 520, 70, 46), [0.69, 0.87], {
      alle: 'Cold tea on a saucer. No ring on the desk: she’s careful with paper.',
      bodo: 'She always uses a saucer. I used to put my coffee down on whatever I was signing.',
    }, { z: 4 }),
    thing('bild', 'Framed picture', p(1194, 484, 66, 80), [0.73, 0.87], undefined, { z: 3 }),
    thing('regal_amt', 'Service regulations', p(1034, 165, 258, 195), [0.7, 0.87], {
      mara: 'The staff rules, in six volumes. Mrs Jürgens knows them better than we could read them tonight.',
      bodo: 'The service regulations. A resignation is only valid if the person signed it himself, that much I remember.',
      ada: 'Rule books. If we need a rule, Mrs Jürgens will tell us which one.',
    }),
    thing('drehkartei', 'Rotary card file', p(1144, 362, 138, 86), [0.72, 0.87], {
      alle: 'One card for everyone who works here now. Bodo retired in June, so he isn’t in it.',
      bodo: 'Cards for everyone who still works here. Mine came out in June, and that was quite right.',
    }, { z: 2 }),
    thing('fenster_amt', 'Window', p(1382, 20, 285, 510), [0.9, 0.86], {
      mara: 'Rain on the harbour, and the ferry with her lights on. The parcel came over on that ferry.',
      bodo: 'The harbour and the lighthouse. Department IV looked after that light until April.',
      ada: 'The lighthouse, turning on time. It doesn’t care which day the Town Hall thinks it is.',
    }),
    thing('heizung', 'Radiator', p(1404, 536, 208, 240), [0.9, 0.87], 'The radiator is barely lukewarm. You couldn’t dry a glove on it.'),
  ]),
  room('registratur', 'registratur', 'Records Office', [
    door('aus_registratur', 'Paternoster to the Lobby', p(10, 200, 130, 600), [0.08, 0.89], 'k2-foyer', [0.6, 0.84], 'The paternoster back down to the lobby.'),
    thing('karussell', 'Index wheel', p(345, 245, 345, 335), [0.31, 0.87], undefined, { verb: 'benutzen' }),
    thing('kisten', 'Red boxes', p(225, 470, 110, 100), [0.17, 0.87], {
      mara: 'Two boxes marked “Returned to sender”. Nothing in them is addressed to Bodo.',
      bodo: 'Files that came back because nobody would accept them. Mine isn’t among them.',
      ada: 'Returned files, dusty on top. Nobody has touched these for the letter we’re after.',
    }),
    thing('schubladen', 'Card drawers', p(724, 438, 166, 262), [0.47, 0.87], {
      mara: 'Hundreds of index cards. The big brass wheel is quicker, if you know what to look for.',
      bodo: 'The index cards. Ours were in the bottom row, but the wheel finds the file itself.',
      ada: 'Index cards. They only tell you where a file is, and the wheel fetches it.',
    }),
    thing('leselampe', 'Reading lamp', p(948, 412, 120, 162), [0.49, 0.88], undefined, { z: 5 }),
    thing('register_offen', 'Open register', p(985, 532, 162, 60), [0.49, 0.89], {
      mara: 'A list of files taken out by the offices upstairs. Copies for anyone else are handed out at the Lost Property Office.',
      bodo: 'The house register, for files that stay in the building. Copies are Miss Tidemann’s business, across the square.',
      ada: 'Files out, files back in. It says nothing about copies. Those are handed out at the Lost Property Office.',
    }, { z: 4 }),
    thing('mappe', 'Case folder 41/78', p(1150, 536, 124, 52), [0.81, 0.88], undefined, { z: 6 }),
    thing('stempel_reg', 'Filing stamp', p(1278, 496, 88, 90), [0.86, 0.88], {
      mara: 'A stamp that says “Filed”. We aren’t that far yet.',
      bodo: 'The stamp for finished cases. Case 41/78 has never had it.',
      ada: 'It says “Filed”, and the ink pad is dry. Nothing has been finished in here for a while.',
    }, { z: 3 }),
    thing('leiter', 'Library ladder', p(1345, 265, 136, 445), [0.87, 0.86], {
      alle: 'A ladder on a rail, for the top shelves. The wheel brings files down by itself, so we don’t need it.',
    }),
    thing('regal_reg', 'File shelves', p(1105, 315, 238, 195), [0.75, 0.87], {
      mara: 'Seventy years of files. Without a file number we’d be here until the day after tomorrow.',
      bodo: 'Everything the town has ever decided. You need case type, year and department, or you find nothing.',
      ada: 'Too many files to search by hand. We need a reference: case type, year, department.',
    }),
    door('tuer_personal', 'Back door to the Personnel Office', p(1542, 255, 128, 520), [0.945, 0.88], 'personalamt', [0.38, 0.85],
      'The back door to the Personnel Office. It comes out right beside Mrs Jürgens’s desk.'),
  ]),
  room('fundbuero', 'k5-fundbuero', 'Lost Property Office', [
    door('aus_fundbuero', 'To the Town Hall', p(17, 205, 147, 590), [0.075, 0.87], 'k2-foyer', [0.09, 0.86], 'The door to the square, and the Town Hall on the other side of it.'),
    person('tidemann', 'Miss Tidemann', [0.556, 0.38, 0.078, 0.205], [0.505, 0.84], {
      mara: 'Miss Tidemann. She hands out copies of old papers, and she writes down every single one.',
      bodo: 'Miss Tidemann looks after the papers of the old departments. If a copy left this counter, she knows.',
      ada: 'Miss Tidemann. She only says what she’s seen, which makes her a very good witness.',
    }),
    thing('ausgang', 'Outgoing register', [0.385, 0.5, 0.107, 0.093], [0.34, 0.86], undefined, { z: 4 }),
    thing('klingel', 'Bell', [0.518, 0.538, 0.034, 0.05], [0.47, 0.84], 'The bell for calling Miss Tidemann. She’s sitting right behind it.', { z: 4 }),
    thing('stempelkarussell', 'Stamp stand', [0.637, 0.498, 0.045, 0.09], [0.655, 0.84], {
      alle: 'Stamps for lost things: received, returned, refused. None of them was used on Bodo’s letter.',
    }, { z: 4 }),
    thing('kasse', 'Till', [0.683, 0.483, 0.078, 0.104], [0.7, 0.84], 'The till for storage fees. We aren’t collecting anything tonight.'),
    thing('kater', 'Sleeping cat', [0.4, 0.455, 0.078, 0.075], [0.34, 0.86], {
      mara: 'The office cat, asleep on the outgoing register. Right under the lamp, where it’s warm.',
      bodo: 'The office cat, fast asleep on the register. He always finds the warmest place in the room.',
      ada: 'A cat, asleep on top of the register. The lamp above him must be warming his back.',
    }, { z: 6, if: '!c_kater' }),
    thing('kater_sessel', 'Contented cat', [0.175, 0.625, 0.075, 0.075], [0.21, 0.87], {
      alle: 'The office cat, curled up on the warm blanket. He won’t want his old place back tonight.',
    }, { z: 6, if: 'c_kater' }),
    thing('karte', 'Old harbour plan', [0.733, 0.155, 0.22, 0.305], [0.81, 0.84], {
      mara: 'The harbour in 1961. Old Pier 4 is still on it, the address on my parcel.',
      bodo: 'The old harbour plan, with every light my department looked after. One of them got a new lamp in 1987.',
      ada: 'A harbour plan with seven lights drawn in. One of them has been crossed out and drawn again.',
    }),
    thing('schrank', 'Filing cabinet', [0.828, 0.47, 0.09, 0.31], [0.87, 0.84], {
      mara: 'Four drawers of lost things. We’re looking for a paper that was handed out, not one that was lost.',
      bodo: 'Reports of lost property. What we need is the register on the counter.',
      ada: 'Lost-property reports. The list of copies is on the counter, not in here.',
    }),
    thing('ofen', 'Stove', [0.773, 0.6, 0.053, 0.18], [0.8, 0.84], {
      mara: 'An iron stove, burning well. Miss Tidemann dries wet coats on it.',
      bodo: 'The stove is properly hot. The radiators in the Town Hall never are.',
      ada: 'An iron stove, hot all the way round. But there’s no room on it for a cat.',
    }),
    thing('sessel', 'Armchair', [0.157, 0.565, 0.105, 0.22], [0.21, 0.87], {
      mara: 'A soft armchair with two woollen blankets over the back. It’s in the draught from the door, so everything on it is cold.',
      bodo: 'A comfortable armchair with two blankets, but cold from the draught. The cat used to like it in summer.',
      ada: 'Soft seat, two blankets, cold draught from the door. That explains why nobody’s asleep in it.',
    }),
    thing('fenster_fund', 'Window', [0.19, 0.13, 0.195, 0.4], [0.25, 0.87], {
      alle: 'The ferry Henriette at her berth. She brought the crates and the parcel tonight.',
    }),
    thing('archiv', 'Back room', [0.943, 0.3, 0.057, 0.52], [0.955, 0.86], {
      alle: 'The store room: rows of lost umbrellas, and boxes nobody came back for. The papers we want are listed out here on the counter.',
      bodo: 'The store room, umbrellas mostly. What was handed out is listed in the register on the counter.',
    }),
  ]),
];
