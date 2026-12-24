import type { Stage } from '../types';

// Lage in Plattenpixeln (1672×941).
const at = (x: number, y: number) => [x / 1672, y / 941] as const;
const TASSE = [1161, 522] as const;

export const stage: Stage = {
  props: [
    { key: 'k2-klappe', room: 'k2-rathausplatz', at: at(822, 546), if: (s) => !s.flags.P },
    { key: 'k2-rux', room: 'k2-foyer', at: at(310, 583) },
    { key: 'k2-uhr', room: 'k2-foyer', at: at(936, 310) },
    { key: 'k2-zentrale', room: 'k2-foyer', at: at(800, 703) },
    { key: 'k2-hausplan', room: 'k2-foyer', at: at(1493, 497) },
    { key: 'k2-tresor', room: 'k2-zeitstelle', at: at(1498, 780) },
    { key: 'k2-telex', room: 'k2-zeitstelle', at: at(1180, 460) },
    { key: 'k2-siegel', room: 'k2-zeitstelle', at: at(140, 470), if: (s) => !s.flags.c_offen },
    { key: 'k2-rohrpost', room: 'k2-abteilung4', at: at(806, 560) },
    { key: 'k2-kapsel', room: 'k2-abteilung4', at: at(806, 483), if: (s) => !!s.flags.D && !s.flags.d_kapsel },
  ],
  lights: {
    'k2-rathausplatz': [[894, 270, 150], [822, 524, 90], [564, 468, 110], [1290, 330, 150], [672, 68, 70]],
    'k2-foyer': [[427, 158, 150], [798, 158, 150], [1236, 158, 150], [430, 365, 110], [1383, 220, 110], [202, 510, 90]],
    'k2-zeitstelle': [[916, 160, 170], [815, 450, 130], [195, 200, 130], [702, 268, 80]],
    'k2-abteilung4': [[503, 200, 170], [1018, 475, 130], [214, 300, 130], [1621, 336, 80]],
  },
  /** Dampf über dem Tee, Lämpchen der Zentrale, blinkender Fernschreiber, wartende Kapsel. */
  signals({ g, room, state: s, time, calm }) {
    const slow = calm ? 0 : time;
    if (room === 'k2-zeitstelle') {
      if (!s.flags.E) {
        // Teethermometer
        g.fillStyle(0xd8e0e2, 1).fillRect(TASSE[0] + 6, TASSE[1] - 24, 4, 27);
        g.fillStyle(0xc4493d, 1).fillRect(TASSE[0] + 6, TASSE[1] - 12, 4, 15);
        for (let i = 0; i < 4; i++) {
          const up = calm ? i / 4 : (slow / 2600 + i / 4) % 1;
          g.fillStyle(0xece2cc, 0.45 * (1 - up)).fillRect(Math.round((TASSE[0] - 8 + Math.sin(up * 7 + i) * 6) / 3) * 3, Math.round((TASSE[1] - 6 - up * 48) / 3) * 3, 5, 5);
        }
      }
      if (s.flags.B1 && !s.flags.B2 && (calm || Math.floor(time / 240) % 4 < 2)) g.fillStyle(0xe4a04c, 1).fillRect(1238, 402, 14, 9);
    }
    if (room === 'k2-foyer' && s.flags.B1) {
      // Buchsen 22, 12 und 31, vom Hafen (rechts) her gezählt.
      for (const [c, r] of [[3, 1], [3, 2], [4, 0]] as const) g.fillStyle(0xe4a04c, 1).fillRect(684 + (443 + c * 10 + 1 - 428) * 3, 337 + (128 + r * 14 - 3 - 114) * 3, 9, 6);
    }
    if (room === 'k2-abteilung4' && s.flags.D && !s.flags.d_kapsel && (calm || Math.floor(time / 300) % 3 < 2)) g.fillStyle(0xe4a04c, 1).fillRect(799, 400, 15, 9);
  },
};
