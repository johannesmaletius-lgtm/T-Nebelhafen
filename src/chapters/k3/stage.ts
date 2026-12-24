import type { Stage } from '../types';

const ZIFFER: Record<string, string> = { '2': '111001111100111', '5': '111100111001111', '1': '010110010010111', '0': '111101101101111' };

export const stage: Stage = {
  props: [
    { key: 'k3-moewe', room: 'k3-anleger', at: [0.909, 0.692] },
    { key: 'k3-klemmbrett', room: 'k3-salon', at: [0.7, 0.507], if: (s) => !s.flags.l_liste },
    { key: 'k3-kalender', room: 'k3-salon', at: [0.147, 0.549], if: (s) => !s.flags.a_kalender },
    { key: 'k3-boysen', room: 'k3-bruecke', at: [0.547, 0.722], scale: 1.5, if: (s) => !s.flags.z_da },
    { key: 'k3-boysen-gruss', room: 'k3-laderaum', at: [0.693, 0.7], scale: 1.5 },
  ],
  lights: {
    'k3-anleger': [[352, 384, 110], [642, 408, 80], [1002, 440, 190], [1380, 150, 190], [1500, 268, 170]],
    'k3-salon': [[270, 140, 150], [636, 140, 150], [1014, 140, 150], [1362, 140, 150], [1452, 96, 90]],
    'k3-bruecke': [[786, 152, 140], [1230, 152, 140], [1584, 410, 150], [90, 306, 90], [1083, 324, 70]],
    'k3-laderaum': [[228, 180, 130], [1200, 186, 120], [1476, 352, 160]],
  },
  signals({ g, room, state: s, time, calm }) {
    if (room === 'k3-anleger') {
      // Fallblattanzeige: 25:10. Alle finden das normal.
      [...'2510'].forEach((z, i) => {
        const x0 = 3 * ([93, 105, 121, 133][i]! + 3) - 1;
        [...ZIFFER[z]!].forEach((b, k) => b === '1' && g.fillStyle(0xf0e6c8, 1).fillRect(x0 + (k % 3) * 5, 336 + Math.floor(k / 3) * 5, 5, 5));
      });
      g.fillStyle(0xf0e6c8, 1).fillRect(353, 342, 4, 4).fillRect(353, 351, 4, 4);
      // Der Ansagekasten wartet, bis die Ankunft ausgerufen ist.
      if (s.flags.a_tide && !s.flags.A && (calm || Math.floor(time / 300) % 3 < 2)) g.fillStyle(0xff7a4a, 1).fillCircle(602, 526, 7);
      if (s.flags.A && !s.flags.D) {
        // Boysen lehnt sich aus dem Fenster und winkt.
        const w = calm ? 0 : Math.round(Math.sin(time / 170) * 5);
        g.fillStyle(0xe2d6ba, 1).fillRect(1398 + w, 90, 9, 24);
        g.fillStyle(0xd69676, 1).fillRect(1397 + w, 81, 11, 10);
      }
    }
    if (room === 'k3-salon' && s.flags.D && !s.flags.E) {
      const on = calm || Math.floor(time / 420) % 4 < 3;
      g.fillStyle(0x0d2418, 1).fillCircle(1611, 366, 13);
      g.fillStyle(on ? 0x3fd06a : 0x1f6a38, 1).fillCircle(1611, 366, 9);
    }
    if (room === 'k3-bruecke' && !s.flags.s_echo && !calm) {
      for (let i = 0; i < 9; i++) {
        const n = Math.floor(time / 90) * 7 + i * 31;
        g.fillStyle(0x6fe0a8, 0.6).fillRect(272 + (n * 37) % 110, 303 + (n * 53) % 60, 5, 3);
      }
    }
  },
};
