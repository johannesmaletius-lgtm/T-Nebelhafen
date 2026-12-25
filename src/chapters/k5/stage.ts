import { clock, lights } from '../places';
import type { Stage } from '../types';

const at = (x: number, y: number) => [x / 1672, y / 941] as const;

export const stage: Stage = {
  props: [
    { key: 'k2-hausordnung', room: 'k2-foyer', at: at(240, 380) },
    { key: 'k2-rux', room: 'k2-foyer', at: at(534, 585) },
    { key: 'k5-juergens', room: 'personalamt', at: at(945, 545) },
    { key: 'dutt', room: 'fundbuero', at: [0.592, 0.5815] },
    // Asleep on the outgoing register, under the lamp, until the armchair is warmer.
    { key: 'kater', room: 'fundbuero', at: at(735, 494), scale: 0.92, if: (s) => !s.flags.c_kater },
    { key: 'kater', room: 'fundbuero', at: at(355, 652), scale: 0.92, if: (s) => !!s.flags.c_kater },
  ],
  lights: lights({ 'k2-foyer': 'k2-foyer', personalamt: 'personalamt', registratur: 'registratur', fundbuero: 'k5-fundbuero' }),
  signals({ g, room, state: s, time, calm }) {
    // The lobby clock shows real time. Only the rota beside it doesn't.
    if (room === 'k2-foyer') clock(g, 1016, 205, 40, 3, 25);
    // The glass lies across the lamp, with light from below and the sheets on top.
    if (room === 'registratur' && s.flags.b_glas) {
      g.fillStyle(0xffd98a, 0.16).beginPath().moveTo(984, 424).lineTo(1052, 424).lineTo(1092, 330).lineTo(944, 330).closePath().fillPath();
      g.fillStyle(0xbfe3e6, 0.95).fillRect(960, 424, 116, 5).fillStyle(0xffffff, 0.9).fillRect(968, 424, 26, 2);
      const sheet = (x: number, y: number, fill: number) => g.fillStyle(0x2a1c14, 0.5).fillRect(x + 2, y + 2, 62, 5).fillStyle(fill, 1).fillRect(x, y, 62, 5);
      if (s.flags.b_l1) sheet(986, 418, 0xe2c48c);
      if (s.flags.b_l2) sheet(s.flags.B ? 986 : 996, 412, 0xf4ead2);
    }
    // Mrs Jürgens has lent the frame and kept the picture: the gold edge is gone.
    if (room === 'personalamt' && s.flags.b_rahmen) {
      g.lineStyle(11, 0x3a1f16, 1).beginPath().moveTo(1211, 493).lineTo(1252, 500).lineTo(1242, 556).lineTo(1202, 548).closePath().strokePath();
    }
    // The telephone rings.
    if (room === 'personalamt' && s.flags.D && !s.flags.E) {
      const on = calm || Math.floor(time / 160) % 6 < 3;
      if (on) g.lineStyle(4, 0xffd08a, 1).beginPath().arc(686, 500, 74, -2.4, -0.75).strokePath().beginPath().arc(686, 500, 88, -2.2, -0.95).strokePath();
    }
  },
};
