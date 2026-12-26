import { SQUARE_CLOCK, clock, lights } from '../places';
import type { Stage } from '../types';

export const stage: Stage = {
  props: [
    { key: 'ruth', room: 'k8-gazette', at: [0.772, 0.775], scale: 0.98, shadow: true },
    { key: 'schenk', room: 'k8-cafe', at: [0.452, 0.533], scale: 1.15 },
    { key: 'k5-sommer-bank', room: 'k5-hafenplatz', at: [0.125, 0.79], scale: 0.98, if: (s) => !!s.flags.D },
    { key: 'k5-boysen', room: 'k5-hafenplatz', at: [0.684, 0.7], scale: 0.84, shadow: true },
    { key: 'k5-matthes', room: 'k5-hafenplatz', at: [0.842, 0.502] },
    { key: 'dutt', room: 'k5-fundbuero', at: [0.592, 0.5815] },
    { key: 'kater', room: 'k5-fundbuero', at: [0.334, 0.706], scale: 0.92 },
  ],
  lights: lights({ 'k8-gazette': 'k8-gazette', 'k8-cafe': 'k8-cafe', 'k5-hafenplatz': 'k5-hafenplatz', 'k5-fundbuero': 'k5-fundbuero' }),
  signals({ g, room }) {
    if (room === 'k5-hafenplatz') clock(g, ...SQUARE_CLOCK, 5, 35);
  },
};
