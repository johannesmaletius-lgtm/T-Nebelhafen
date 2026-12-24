import type { Stage } from '../types';

export const stage: Stage = {
  props: [
    // Nach dem Ende ist es auch draußen Morgen. Liegt unter allen Figuren.
    { key: 'k5-morgen', room: 'k5-hafenplatz', at: [0.5, 1], if: (s) => !!s.flags.E },
    { key: 'k5-sommer-bank', room: 'k5-hafenplatz', at: [0.122, 0.805], scale: 1.5, if: (s) => !s.flags.s_da },
    { key: 'k5-boysen', room: 'k5-hafenplatz', at: [0.684, 0.69], scale: 1.27 },
    { key: 'k5-matthes', room: 'k5-hafenplatz', at: [0.842, 0.502], scale: 1.25 },

    { key: 'k5-fenster-tag', room: 'fundbuero', at: [0.2793, 0.5441], if: (s) => !!s.flags.E },
    { key: 'dutt', room: 'fundbuero', at: [0.592, 0.5815], if: (s) => !s.flags.M2 },
    { key: 'k5-tidemann', room: 'fundbuero', at: [0.6, 0.583], scale: 1.45, if: (s) => !!s.flags.M2 && !s.flags.s_da },
    { key: 'kater', room: 'fundbuero', at: [0.334, 0.706], scale: 0.92, if: (s) => !s.flags.s_da },
    { key: 'kater', room: 'fundbuero', at: [0.595, 0.583], scale: 0.92, if: (s) => !!s.flags.s_da },

    { key: 'k5-fenster-tag', room: 'k5-ratssaal', at: [0.2374, 0.5505], if: (s) => !!s.flags.s_da },
    { key: 'k5-fenster-tag', room: 'k5-ratssaal', at: [0.7147, 0.5505], if: (s) => !!s.flags.s_da },
    { key: 'k5-do', room: 'k5-ratssaal', at: [0.5, 0.4124], if: (s) => !s.flags.E },
    { key: 'k5-fr', room: 'k5-ratssaal', at: [0.5, 0.4124], if: (s) => !!s.flags.E },
    // Zwei Einträge: Wenn die hellen Fenster dazukommen, wird Rux danach neu davorgestellt.
    { key: 'k5-rux', room: 'k5-ratssaal', at: [0.207, 0.815], scale: 1.62, if: (s) => !s.flags.s_da },
    { key: 'k5-rux', room: 'k5-ratssaal', at: [0.208, 0.815], scale: 1.62, if: (s) => !!s.flags.s_da },
    { key: 'k5-quast', room: 'k5-ratssaal', at: [0.5, 0.602], scale: 1.45 },
    { key: 'k5-sommer', room: 'k5-ratssaal', at: [0.648, 0.602], scale: 1.45, if: (s) => !!s.flags.s_da },
    { key: 'k5-tidemann-saal', room: 'k5-ratssaal', at: [0.775, 0.808], scale: 1.6, if: (s) => !!s.flags.s_da },
    { key: 'k5-korb', room: 'k5-ratssaal', at: [0.338, 0.603], if: (s) => !s.flags.B },
    { key: 'k5-korb-voll', room: 'k5-ratssaal', at: [0.338, 0.603], if: (s) => !!s.flags.B },
    { key: 'k5-verlust', room: 'k5-ratssaal', at: [0.583, 0.605], if: (s) => !!s.flags.F3 && !s.flags.V },

    { key: 'k5-blech', room: 'k5-uhrenboden', at: [0.8122, 0.5314], if: (s) => !!s.flags.a_blech },

    { key: 'k5-schenk', room: 'k5-laterne', at: [0.247, 0.845], scale: 1.58 },
  ],
  lights: {
    'k5-hafenplatz': [[197, 262, 170], [1412, 352, 130], [1590, 335, 90], [1253, 130, 70]],
    fundbuero: [[772, 180, 160], [1050, 180, 160], [1290, 180, 160], [217, 362, 130], [424, 530, 110], [1338, 640, 90]],
    'k5-ratssaal': [[1378, 240, 120], [96, 470, 130], [836, 232, 90]],
    'k5-uhrenboden': [[485, 130, 190], [1128, 130, 210], [88, 400, 90]],
    'k5-laterne': [[784, 364, 420], [1190, 540, 90]],
  },
  signals({ g, room, state: s, time, calm }) {
    if (room === 'k5-ratssaal' && s.flags.s_da) {
      // Saaluhr: kurz vor acht, nach dem Signal genau acht.
      const min = s.flags.E ? 0 : s.flags.V ? 59 : 40;
      const hour = s.flags.E ? 8 : 7;
      g.fillStyle(0xfff0c8, 1).fillCircle(836, 232, 50);
      const hand = (deg: number, len: number, w: number) => {
        const a = ((deg - 90) * Math.PI) / 180;
        g.lineStyle(w, 0x2a1c14, 1).lineBetween(836, 232, 836 + Math.cos(a) * len, 232 + Math.sin(a) * len);
      };
      hand(hour * 30 + min / 2, 28, 7);
      hand(min * 6, 44, 5);
      g.fillStyle(0x121218, 1).fillCircle(836, 232, 6);
    }
    if (room === 'k5-uhrenboden' && s.flags.a_rad) {
      g.fillStyle(0xe4a04c, 1).fillRect(432, 478, 12, 6);
    }
    if (room === 'k5-laterne') {
      for (let i = 0; i < 3; i++) {
        const lit = !!s.flags.a_zeit || (!calm && Math.floor(time / 420) % 6 === i);
        g.fillStyle(lit ? [0xffd28a, 0xff8a70, 0x9ff0c0][i]! : 0x20282c, 1).fillRect(1366 + i * 72, 588, 12, 6);
      }
    }
  },
};
