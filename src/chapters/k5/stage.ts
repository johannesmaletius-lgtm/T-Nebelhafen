import { clock, lights } from '../places';
import type { Stage } from '../types';

const at = (x: number, y: number) => [x / 1672, y / 941] as const;

export const stage: Stage = {
  props: [
    { key: 'k2-hausordnung', room: 'k2-foyer', at: at(240, 380) },
    { key: 'k2-rux', room: 'k2-foyer', at: at(534, 585) },
    { key: 'k5-juergens', room: 'personalamt', at: at(945, 545) },
    { key: 'dutt', room: 'fundbuero', at: [0.592, 0.5815] },
    { key: 'kater', room: 'fundbuero', at: [0.334, 0.706], scale: 0.92 },
  ],
  lights: lights({ 'k2-foyer': 'k2-foyer', personalamt: 'personalamt', registratur: 'registratur', fundbuero: 'k5-fundbuero' }),
  signals({ g, room, state: s, time, calm }) {
    // The lobby clock shows real time. Only the rota beside it doesn't.
    if (room === 'k2-foyer') clock(g, 1016, 205, 40, 3, 25);
    // What lies on the glass under the reading lamp.
    if (room === 'registratur') {
      const sheet = (x: number, y: number, fill: number) => g.fillStyle(0x2a1c14, 0.5).fillRect(x + 2, y + 3, 54, 12).fillStyle(fill, 1).fillRect(x, y, 54, 12);
      if (s.flags.b_l1) sheet(912, 580, 0xe2c48c);
      if (s.flags.b_l2) sheet(s.flags.B ? 914 : 924, s.flags.B ? 578 : 575, 0xf4ead2);
    }
    // The telephone rings.
    if (room === 'personalamt' && s.flags.D && !s.flags.E) {
      const on = calm || Math.floor(time / 160) % 6 < 3;
      if (on) g.lineStyle(4, 0xffd08a, 1).beginPath().arc(686, 500, 74, -2.4, -0.75).strokePath().beginPath().arc(686, 500, 88, -2.2, -0.95).strokePath();
    }
  },
};
