import type { GameState } from '../../core/types';
import { flap } from '../k9/sign';
import { SQUARE_CLOCK, clock, lights } from '../places';
import type { Stage } from '../types';

/** The clocks only move when the story does. There is no countdown. */
const now = (s: GameState): [number, number] => (s.flags.E ? [8, 0] : s.flags.A ? [7, 59] : [7, 10]);
const day = (s: GameState) => !!s.flags.E;

export const stage: Stage = {
  props: [
    // Lies under all figures.
    { key: 'k5-morgen', room: 'k5-hafenplatz', at: [0.5, 1], if: day },
    { key: 'k5-boysen', room: 'k5-hafenplatz', at: [0.684, 0.7], scale: 0.84, shadow: true },
    { key: 'k5-matthes', room: 'k5-hafenplatz', at: [0.842, 0.502] },

    { key: 'k5-fenster-tag', room: 'fundbuero', at: [0.2793, 0.5441] },
    { key: 'kater', room: 'fundbuero', at: [0.595, 0.583], scale: 0.92 },

    { key: 'k5-fenster-tag', room: 'k5-ratssaal', at: [0.2374, 0.5505] },
    { key: 'k5-fenster-tag-r', room: 'k5-ratssaal', at: [0.7147, 0.5505] },
    { key: 'k5-rux', room: 'k5-ratssaal', at: [0.293, 0.602], scale: 1.2 },
    { key: 'k5-quast', room: 'k5-ratssaal', at: [0.5, 0.602], scale: 0.92 },
    { key: 'k5-sommer', room: 'k5-ratssaal', at: [0.648, 0.602], scale: 0.92 },
    { key: 'k5-tidemann-saal', room: 'k5-ratssaal', at: [0.775, 0.808], scale: 1.5, shadow: true },
    { key: 'k5-korb-voll', room: 'k5-ratssaal', at: [0.392, 0.603] },
    { key: 'k5-verlust', room: 'k5-ratssaal', at: [0.583, 0.605], if: (s) => !!s.flags.L && !s.flags.V },

    { key: 'k5-blech', room: 'k5-uhrenboden', at: [0.8122, 0.5314], if: (s) => !!s.flags.a_blech },

    { key: 'k5-schenk', room: 'k5-laterne', at: [0.247, 0.845], scale: 1.18, shadow: true },
  ],
  lights: lights({ 'k5-ratssaal': 'k5-ratssaal', 'k5-hafenplatz': 'k5-hafenplatz', fundbuero: 'k5-fundbuero', 'k5-uhrenboden': 'k5-uhrenboden', 'k5-laterne': 'k5-laterne' }),
  signals({ g, room, state: s, time, calm }) {
    if (room === 'k5-hafenplatz') clock(g, ...SQUARE_CLOCK, ...now(s));
    if (room === 'k5-ratssaal') {
      clock(g, 836, 232, 58, ...now(s));
      if (s.flags.E) flap(g, 836, 340, 'FRI', '12');
      else flap(g, 836, 340, 'THU', '11');
    }
    if (room === 'k5-uhrenboden' && s.flags.a_rad) g.fillStyle(0xe4a04c, 1).fillRect(432, 478, 12, 6);
    if (room === 'k5-laterne') {
      for (let i = 0; i < 3; i++) {
        const lit = !!s.flags.a_zeit || (!calm && Math.floor(time / 420) % 6 === i);
        g.fillStyle(lit ? [0xffd28a, 0xff8a70, 0x9ff0c0][i]! : 0x20282c, 1).fillRect(1366 + i * 72, 588, 12, 6);
      }
    }
  },
};
