import { clock, lights } from '../places';
import type { Stage } from '../types';

export const stage: Stage = {
  props: [
    { key: 'k2-rux', room: 'k2-foyer', at: [534 / 1672, 585 / 941] },
    { key: 'edda', room: 'k6-flat', at: [0.9625, 0.815], shadow: true },
  ],
  lights: lights({ funkwerkstatt: 'funkwerkstatt', 'k6-flat': 'k6-flat', 'k6-relay': 'k6-relay', 'k2-foyer': 'k2-foyer', 'k5-uhrenboden': 'k5-uhrenboden' }),
  signals({ g, room, state: s, time, calm }) {
    // Real clocks show actual time: 04:20.
    if (room === 'k6-flat') clock(g, 1377, 180, 50, 4, 20);
    if (room === 'k2-foyer') clock(g, 1015, 205, 42, 4, 20);
    // The selector in the relay station still stands on its third position.
    if (room === 'k6-relay') {
      const on = calm || Math.floor(time / 600) % 5 > 0;
      g.fillStyle(0xff9a4a, on ? 0.35 : 0.1).fillCircle(1186, 277, 15);
      g.fillStyle(on ? 0xfff0b8 : 0xc4703a, 1).fillCircle(1186, 277, 7);
    }
    // Test bench: a small lamp while it is set up.
    if (room === 'k6-flat' && s.flags.a_bank) g.fillStyle(s.flags.A ? 0x9ff0c0 : 0xffd28a, 1).fillCircle(1252, 548, 5);
  },
};
