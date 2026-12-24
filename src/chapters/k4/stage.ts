import type { Stage } from '../types';

export const stage: Stage = {
  props: [
    { key: 'k4-matthes', room: 'k4-fischhalle', at: [0.782, 0.592] },
    { key: 'k4-kiste17', room: 'k4-fischhalle', at: [0.467, 0.885], if: (s) => !!s.flags.d_kran && !s.flags.EIS },
    { key: 'k4-kiste17-offen', room: 'k4-fischhalle', at: [0.467, 0.885], if: (s) => !!s.flags.EIS },
    { key: 'k4-haken', room: 'k4-kranhaus', at: [0.595, 0.43], if: (s) => !s.flags.d_kran },
    { key: 'k4-quast', room: 'k4-kontor', at: [0.572, 0.58] },
    { key: 'k4-vermerk', room: 'k4-kontor', at: [0.667, 0.5], if: (s) => !!s.flags.Q },
  ],
  lights: {
    'k4-fischhalle': [[453, 395, 190], [1235, 180, 200], [790, 170, 130], [90, 330, 90]],
    'k4-kuehlraum': [[230, 160, 120], [1140, 420, 90]],
    'k4-kranhaus': [[1375, 200, 150], [820, 480, 110]],
    'k4-kontor': [[925, 190, 210], [1330, 300, 110], [785, 480, 90]],
  },
  /** Tropfen, offene Luke, Dampf über dem Tee. */
  signals({ g, room, state: s, time, calm }) {
    if (room === 'k4-kuehlraum') {
      // Tauwasser fällt von den Eiszapfen und den Kisten.
      if (calm) return;
      g.fillStyle(0xa9d6e2, 0.9);
      for (const [x, y0, y1, v] of [[742, 168, 800, 1500], [905, 166, 800, 1900], [470, 470, 742, 2300], [1010, 160, 810, 2700]] as const) {
        const t = (time % v) / v;
        g.fillRect(x, y0 + (y1 - y0) * t * t, 3, 9);
      }
    }
    if (room === 'k4-fischhalle' && s.flags.d_luke) {
      g.fillStyle(0x0b1626, 1).fillRect(682, 30, 212, 74);
      g.fillStyle(0xe4a04c, 0.8).fillRect(682, 104, 212, 3);
      if (!calm) {
        g.fillStyle(0xb2cde8, 0.5);
        for (let i = 0; i < 22; i++) {
          const t = (time / 900 + i * 0.137) % 1;
          g.fillRect(692 + ((i * 83) % 194), 40 + t * 460, 2, 16);
        }
      }
    }
    if (room === 'k4-kontor' && !calm) {
      for (let i = 0; i < 4; i++) {
        const t = (time / 2600 + i / 4) % 1;
        g.fillStyle(0xe8e2d2, 0.34 * (1 - t)).fillRect(808 + Math.sin(t * 6 + i) * 6, 474 - t * 52, 6, 6);
      }
    }
  },
};
