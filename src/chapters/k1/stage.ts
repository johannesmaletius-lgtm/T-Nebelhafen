import type { Stage } from '../types';

export const stage: Stage = {
  props: [
    { key: 'paket', room: 'hafenplatz', at: [0.1755, 0.6748], if: (s) => !s.flags.p_paket },
    { key: 'zettel', room: 'hafenplatz', at: [0.3475, 0.47] },
    { key: 'dutt', room: 'fundbuero', at: [0.592, 0.5815] },
    { key: 'kater', room: 'fundbuero', at: [0.334, 0.706], scale: 0.92 },
    { key: 'schenk', room: 'hafentor', at: [0.139, 0.5535] },
    // Zifferblätter über den gemalten Uhren. Ihre Zeiten stimmen mit den Belegen überein.
    { key: 'uhr-platz', room: 'hafenplatz', at: [647 / 1672, 184 / 941], svg: true },
    { key: 'uhr-tor', room: 'hafentor', at: [412 / 1672, 310 / 941], svg: true },
    { key: 'uhr-turm-band', room: 'leuchtturm', at: [720 / 1672, 398 / 941], svg: true, if: (s) => !!s.flags.e_uhren },
    { key: 'uhr-turm-plan', room: 'leuchtturm', at: [858 / 1672, 402 / 941], svg: true, if: (s) => !!s.flags.e_uhren },
    { key: 'uhr-turm-register', room: 'leuchtturm', at: [990 / 1672, 399 / 941], svg: true, if: (s) => !!s.flags.e_uhren },
  ],
  lights: {
    hafenplatz: [[197, 262, 170], [1412, 352, 130], [1590, 335, 90], [1253, 130, 70]],
    fundbuero: [[772, 180, 160], [1050, 180, 160], [1290, 180, 160], [217, 362, 130], [424, 530, 110], [1338, 640, 90]],
    funkwerkstatt: [[1260, 135, 200], [1150, 315, 190], [232, 145, 140], [862, 408, 80]],
    hafentor: [[140, 350, 140], [622, 240, 120], [1080, 240, 120], [1317, 122, 70]],
    leuchtturm: [[900, 125, 180], [918, 470, 170], [137, 245, 130], [597, 312, 100], [1112, 310, 100]],
  },
  /** Klingelndes Telefon, blinkendes Prüfmodul, freies Tor. */
  signals({ g, room, state: s, time, calm }) {
    const on = calm || Math.floor(time / 260) % 5 < 3;
    if (room === 'hafenplatz' && s.flags.p_klingelt && !s.flags.P && on) {
      g.lineStyle(4, 0xe4a04c, 1);
      for (const r of [18, 32, 46]) {
        g.beginPath();
        g.arc(1572, 412, r, Math.PI * 0.8, Math.PI * 1.2);
        g.strokePath();
      }
    }
    if (room === 'funkwerkstatt' && s.flags.b_ein) {
      for (let i = 0; i < 3; i++) {
        const lit = !!s.flags.b_signal || calm || Math.floor(time / 220 + i * 2) % 6 < 3;
        g.fillStyle(lit ? 0xe4a04c : 0x4a3a28, 1).fillRect(980 + i * 26, 444, 10, 6);
      }
    }
    if (room === 'hafentor' && s.flags.D) {
      g.fillStyle(0x0d2418, 1).fillCircle(690, 480, 17);
      g.fillStyle(0x3fd06a, 1).fillCircle(690, 480, 14);
      g.fillStyle(0xb6f5c4, 1).fillRect(683, 472, 6, 5);
    }
  },
};
