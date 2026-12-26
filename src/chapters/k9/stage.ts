import type { Stage } from '../types';
import { SQUARE_CLOCK, clock, lights } from '../places';
import { flap } from './sign';

export const stage: Stage = {
  props: [
    { key: 'k5-sommer-bank', room: 'k5-hafenplatz', at: [0.125, 0.79], scale: 0.98, if: (s) => !s.flags.B },
    { key: 'k5-boysen', room: 'k5-hafenplatz', at: [0.684, 0.7], scale: 0.84, shadow: true },
    { key: 'k5-matthes', room: 'k5-hafenplatz', at: [0.842, 0.502] },

    { key: 'dutt', room: 'fundbuero', at: [0.592, 0.5815], if: (s) => !s.flags.M2 },
    { key: 'k5-tidemann', room: 'fundbuero', at: [0.592, 0.583], scale: 1.12, if: (s) => !!s.flags.M2 },
    { key: 'kater', room: 'fundbuero', at: [0.334, 0.706], scale: 0.92 },

    { key: 'k5-rux', room: 'k5-ratssaal', at: [0.292, 0.602], scale: 1.2 },
    { key: 'k5-quast', room: 'k5-ratssaal', at: [0.5, 0.602], scale: 0.92 },
    { key: 'k5-sommer', room: 'k5-ratssaal', at: [0.648, 0.602], scale: 0.92, if: (s) => !!s.flags.B },
    { key: 'k5-korb', room: 'k5-ratssaal', at: [0.392, 0.603], if: (s) => !s.flags.B },
    { key: 'k5-korb-voll', room: 'k5-ratssaal', at: [0.392, 0.603], if: (s) => !!s.flags.B },
  ],
  lights: lights({ 'k5-hafenplatz': 'k5-hafenplatz', fundbuero: 'k5-fundbuero', 'k5-ratssaal': 'k5-ratssaal' }),
  /** Every clock in town shows ten past six. Only the plate below it insists on Thursday. */
  signals({ g, room }) {
    if (room === 'k5-hafenplatz') clock(g, ...SQUARE_CLOCK, 6, 10);
    if (room === 'k5-ratssaal') {
      clock(g, 836, 232, 58, 6, 10);
      flap(g, 836, 340, 'THU', '11');
    }
  },
};
