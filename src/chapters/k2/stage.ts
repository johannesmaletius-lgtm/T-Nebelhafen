import type { Stage } from '../types';

// Lage in Plattenpixeln (1672×941).
const at = (x: number, y: number) => [x / 1672, y / 941] as const;

export const stage: Stage = {
  props: [
    { key: 'k2-uhr-gross', room: 'k2-rathausplatz', at: at(616, 208) },
    { key: 'k2-klappe', room: 'k2-rathausplatz', at: at(824, 541), if: (s) => !s.flags.P },
    { key: 'k2-uhr', room: 'k2-foyer', at: at(1016, 249) },
    { key: 'k2-hausordnung', room: 'k2-foyer', at: at(240, 380) },
    { key: 'k2-rux', room: 'k2-foyer', at: at(534, 585) },
    { key: 'k2-siegel', room: 'k2-zeitstelle', at: at(1546, 470), if: (s) => !s.flags.c_offen },
    { key: 'k2-kapsel', room: 'k2-abteilung4', at: at(1101, 362), if: (s) => !!s.flags.D && !s.flags.d_kapsel },
  ],
  lights: {
    'k2-rathausplatz': [[472, 385, 130], [760, 385, 130], [616, 355, 100], [950, 215, 120], [1556, 200, 140], [1457, 175, 60]],
    'k2-foyer': [[412, 140, 150], [849, 140, 150], [1415, 140, 150], [270, 235, 110], [1490, 255, 110], [940, 380, 80], [1094, 380, 80]],
    'k2-zeitstelle': [[432, 130, 150], [815, 130, 150], [1303, 130, 150], [555, 440, 110], [820, 255, 110], [1613, 150, 110]],
    'k2-abteilung4': [[384, 215, 210], [257, 405, 70], [931, 230, 80]],
  },
  /** Teethermometer, Lämpchen der Zentrale, blinkender Fernschreiber, wartende Kapsel. */
  signals({ g, room, state: s, time, calm }) {
    if (room === 'k2-zeitstelle') {
      if (!s.flags.E) {
        g.fillStyle(0xd8e0e2, 1).fillRect(752, 494, 4, 27);
        g.fillStyle(0xc4493d, 1).fillRect(752, 506, 4, 15);
      }
      if (s.flags.B1 && !s.flags.B2 && (calm || Math.floor(time / 240) % 4 < 2)) g.fillStyle(0xffd08a, 1).fillRect(1377, 482, 15, 13);
    }
    if (room === 'k2-foyer' && s.flags.B1) for (const x of [1398, 1440, 1482]) g.fillStyle(0xffd08a, 1).fillRect(x, 404, 9, 8);
    if (room === 'k2-abteilung4' && s.flags.D && !s.flags.d_kapsel && (calm || Math.floor(time / 300) % 3 < 2)) g.fillStyle(0xffd08a, 1).fillRect(1094, 208, 14, 9);
  },
};
