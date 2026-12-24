import type { Stage } from '../types';

// Requisiten im Arbeitsraster 558×314 von tools/art_k2.py.
const at = (x: number, y: number) => [(x * 3) / 1672, (y * 3) / 941] as const;

export const stage: Stage = {
  props: [
    { key: 'k2-klappe', room: 'k2-rathausplatz', at: at(274, 182), if: (s) => !s.flags.P },
    { key: 'k2-rux', room: 'k2-foyer', at: at(157, 171) },
    { key: 'k2-tee', room: 'k2-zeitstelle', at: at(152, 180), if: (s) => !s.flags.E },
    { key: 'k2-siegel', room: 'k2-zeitstelle', at: at(521, 178), if: (s) => !s.flags.c_offen },
    { key: 'k2-kapsel', room: 'k2-abteilung4', at: at(344, 157), if: (s) => !!s.flags.D && !s.flags.d_kapsel },
  ],
  lights: {
    'k2-rathausplatz': [[894, 270, 150], [822, 524, 90], [564, 468, 110], [1290, 330, 150], [672, 68, 70]],
    'k2-foyer': [[186, 200, 170], [714, 188, 170], [1386, 200, 170], [474, 360, 150]],
    'k2-zeitstelle': [[558, 490, 190], [1230, 190, 170], [84, 390, 100]],
    'k2-abteilung4': [[879, 516, 190], [658, 220, 90]],
  },
  /** Dampf über dem Tee, Paternosterlicht, Lämpchen der Zentrale, blinkender Fernschreiber. */
  signals({ g, room, state: s, time, calm }) {
    const slow = calm ? 0 : time;
    if (room === 'k2-zeitstelle') {
      if (!s.flags.E) {
        for (let i = 0; i < 4; i++) {
          const up = calm ? i / 4 : (slow / 2600 + i / 4) % 1;
          g.fillStyle(0xece2cc, 0.4 * (1 - up)).fillRect(Math.round((448 + Math.sin(up * 7 + i) * 6) / 3) * 3, Math.round((494 - up * 54) / 3) * 3, 6, 6);
        }
      }
      if (s.flags.B1 && !s.flags.B2 && (calm || Math.floor(time / 240) % 4 < 2)) g.fillStyle(0xe4a04c, 1).fillRect(1299, 510, 15, 9);
    }
    if (room === 'k2-foyer' && s.flags.B1) {
      // Buchsen 22, 12 und 31, vom Hafen (rechts) her gezählt.
      for (const [c, r] of [[3, 1], [3, 2], [4, 0]] as const) g.fillStyle(0xe4a04c, 1).fillRect((443 + c * 10 + 1) * 3, (128 + r * 14 - 3) * 3, 9, 6);
    }
    if (room === 'k2-abteilung4' && s.flags.D && !s.flags.d_kapsel && (calm || Math.floor(time / 300) % 3 < 2)) {
      g.fillStyle(0xe4a04c, 1).fillRect(1023, 390, 15, 9);
    }
  },
};
