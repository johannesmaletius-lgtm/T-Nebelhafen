import type { Stage } from '../types';

const ZIFFER: Record<string, string> = { '2': '111001111100111', '5': '111100111001111', '1': '010110010010111', '0': '111101101101111' };
/** Unterkante Mitte in Plattenpixeln. */
const p = (x: number, y: number) => [x / 1672, y / 941] as const;

export const stage: Stage = {
  props: [
    { key: 'k3-umriss', room: 'k3-anleger', at: p(1230, 338) },
    { key: 'k3-moewe', room: 'k3-anleger', at: p(757, 552) },
    { key: 'k3-hafenordnung', room: 'k3-anleger', at: p(591, 678) },
    { key: 'k3-ansage', room: 'k3-anleger', at: p(1612, 496) },
    { key: 'k3-dalben', room: 'k3-anleger', at: p(1527, 508) },
    { key: 'k3-wassertiefe', room: 'k3-anleger', at: p(850, 624) },
    { key: 'k3-platzkarten', room: 'k3-salon', at: p(819, 516) },
    { key: 'k3-schaltkasten', room: 'k3-salon', at: p(1301, 682) },
    { key: 'k3-liste-weg', room: 'k3-salon', at: p(320, 421), if: (s) => !!s.flags.l_liste },
    // Original von James, Quelle design/p3-props/enna.png
    { key: 'k3-boysen', room: 'k3-bruecke', at: p(500, 470), if: (s) => !s.flags.z_da },
    { key: 'k3-boysen', room: 'k3-laderaum', at: p(1105, 510) },
  ],
  lights: {
    'k3-anleger': [[325, 295, 150], [570, 360, 90], [637, 382, 80], [1205, 420, 130], [1178, 230, 50], [835, 322, 50]],
    'k3-salon': [[412, 100, 140], [845, 100, 140], [1280, 100, 140], [236, 230, 100], [1610, 225, 100], [184, 455, 80]],
    'k3-bruecke': [[376, 118, 140], [820, 118, 140], [1226, 118, 140], [213, 226, 90], [1361, 248, 80], [355, 385, 90]],
    'k3-laderaum': [[72, 235, 120], [508, 305, 90], [1354, 305, 90], [1615, 230, 110], [1510, 380, 90]],
  },
  signals({ g, room, state: s, time, calm }) {
    if (room === 'k3-anleger') {
      // Zeitanzeige: 25:10. Alle finden das normal.
      g.fillStyle(0x3a2a22, 1);
      [...'2510'].forEach((z, i) => {
        const x0 = [1458, 1484, 1524, 1550][i]!;
        [...ZIFFER[z]!].forEach((b, k) => b === '1' && g.fillRect(x0 + (k % 3) * 6, 211 + Math.floor(k / 3) * 6, 6, 6));
      });
      g.fillRect(1510, 219, 6, 6).fillRect(1510, 231, 6, 6);
      // Der Ansagekasten wartet, bis die Ankunft ausgerufen ist.
      if (s.flags.a_tide && !s.flags.A && (calm || Math.floor(time / 300) % 3 < 2)) g.fillStyle(0xff7a4a, 1).fillCircle(1635, 480, 7);
    }
    if (room === 'k3-laderaum' && !s.flags.z_pumpe && !s.flags.z_kran) {
      // Wasser auf dem Boden: kurze Lichtstreifen, die über die Abdrücke ziehen.
      for (let i = 0; i < 34; i++) {
        const x = 300 + ((i * 317) % 1060);
        const y = 612 + ((i * 131) % 250);
        const w = 40 + ((i * 53) % 70);
        const d = calm ? 0 : Math.sin(time / 900 + i * 1.7) * 14;
        g.fillStyle(i % 3 ? 0x5f8fb4 : 0xa9cbe0, 0.3).fillRect(Math.round(x + d), y, w, 3);
      }
    }
    if (room === 'k3-salon' && s.flags.D && !s.flags.E) {
      const on = calm || Math.floor(time / 420) % 4 < 3;
      g.fillStyle(0x0d2418, 1).fillCircle(1616, 250, 11);
      g.fillStyle(on ? 0x3fd06a : 0x1f6a38, 1).fillCircle(1616, 250, 8);
    }
  },
};
