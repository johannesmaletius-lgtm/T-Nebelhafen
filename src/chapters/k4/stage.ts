import type { Stage } from '../types';

export const stage: Stage = {
  props: [
    { key: 'k4-matthes', room: 'k4-fischhalle', at: [0.799, 0.566] },
    { key: 'k4-kiste17', room: 'k4-fischhalle', at: [0.467, 0.885], if: (s) => !!s.flags.d_kran && !s.flags.EIS },
    { key: 'k4-kiste17-offen', room: 'k4-fischhalle', at: [0.467, 0.885], if: (s) => !!s.flags.EIS },
    { key: 'k4-haken', room: 'k4-kranhaus', at: [0.538, 0.43], if: (s) => !s.flags.d_kran },
    { key: 'k4-quast', room: 'k4-kontor', at: [0.571, 0.593] },
    { key: 'k4-vermerk', room: 'k4-kontor', at: [0.67, 0.54], if: (s) => !!s.flags.Q },
  ],
  lights: {
    'k4-fischhalle': [[458, 345, 190], [1235, 170, 200], [992, 150, 170], [90, 330, 90]],
    'k4-kuehlraum': [[1140, 395, 90]],
    'k4-kranhaus': [[1375, 200, 150], [784, 190, 90]],
    'k4-kontor': [[925, 190, 210], [1330, 300, 110], [955, 470, 120]],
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
    if (room === 'k4-fischhalle' && s.flags.EIS) {
      // Kiste 8 auf dem Band ist aufgebrochen: Eis bis zum Rand.
      g.fillStyle(0x2a1c14, 1).fillRect(618, 477, 90, 15);
      g.fillStyle(0x8fc4d6, 1).fillRect(624, 474, 78, 15);
      g.fillStyle(0xe9f7fb, 1).fillRect(630, 477, 30, 3).fillRect(669, 480, 12, 3);
    }
    if (room === 'k4-fischhalle' && s.flags.d_luke) {
      g.fillStyle(0x0b1626, 1).fillRect(682, 100, 212, 74);
      g.fillStyle(0xe4a04c, 0.8).fillRect(682, 174, 212, 3);
      if (!calm) {
        g.fillStyle(0xb2cde8, 0.5);
        for (let i = 0; i < 22; i++) {
          const t = (time / 900 + i * 0.137) % 1;
          g.fillRect(692 + ((i * 83) % 194), 110 + t * 390, 2, 16);
        }
      }
    }
    if (room === 'k4-kontor' && !calm) {
      for (let i = 0; i < 4; i++) {
        const t = (time / 2600 + i / 4) % 1;
        g.fillStyle(0xe8e2d2, 0.34 * (1 - t)).fillRect(804 + Math.sin(t * 6 + i) * 6, 534 - t * 52, 6, 6);
      }
    }
  },
};
