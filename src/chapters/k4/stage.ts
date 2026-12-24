import type { Stage } from '../types';

// Räume und Figuren sind von James. Was die Rätsel darüber hinaus brauchen, liegt als Requisite darüber.
const px = (x: number, y: number): [number, number] => [x / 1672, y / 941];

export const stage: Stage = {
  props: [
    { key: 'k4-matthes', room: 'k4-fischhalle', at: px(487, 466) },
    { key: 'k4-luke', room: 'k4-fischhalle', at: px(1165, 238), if: (s) => !s.flags.d_luke },
    { key: 'k4-luke-offen', room: 'k4-fischhalle', at: px(1165, 238), if: (s) => !!s.flags.d_luke },
    { key: 'k4-band', room: 'k4-fischhalle', at: px(1250, 574), if: (s) => !s.flags.EIS },
    { key: 'k4-band-offen', room: 'k4-fischhalle', at: px(1250, 574), if: (s) => !!s.flags.EIS },
    { key: 'k4-pfuetze', room: 'k4-fischhalle', at: px(1130, 726) },
    { key: 'k4-kiste17', room: 'k4-fischhalle', at: px(735, 838), if: (s) => !!s.flags.d_kran && !s.flags.EIS },
    { key: 'k4-kiste17-offen', room: 'k4-fischhalle', at: px(735, 838), if: (s) => !!s.flags.EIS },
    { key: 'k4-luecke', room: 'k4-kuehlraum', at: px(917, 401) },
    { key: 'k4-thermometer', room: 'k4-kuehlraum', at: px(274, 424) },
    { key: 'k4-abfluss', room: 'k4-kuehlraum', at: px(654, 858) },
    { key: 'k4-hebel', room: 'k4-kranhaus', at: px(858, 572) },
    { key: 'k4-kalender', room: 'k4-kranhaus', at: px(504, 428) },
    { key: 'k4-haken', room: 'k4-kranhaus', at: px(1529, 366), if: (s) => !s.flags.d_kran },
    { key: 'k4-foto', room: 'k4-kontor', at: px(1080, 363) },
    { key: 'k4-quast', room: 'k4-kontor', at: px(1087, 520) },
    { key: 'k4-kartenkasten', room: 'k4-kontor', at: px(186, 462) },
    { key: 'k4-schreibmaschine', room: 'k4-kontor', at: px(1266, 570) },
    { key: 'k4-vermerk', room: 'k4-kontor', at: px(1266, 510), if: (s) => !!s.flags.Q },
    { key: 'k4-tee', room: 'k4-kontor', at: px(720, 558) },
  ],
  lights: {
    'k4-fischhalle': [[190, 200, 130], [412, 280, 150], [542, 300, 120], [647, 318, 110], [886, 316, 100], [1134, 284, 110], [1424, 484, 110]],
    'k4-kuehlraum': [[144, 238, 130]],
    'k4-kranhaus': [[250, 184, 140], [844, 116, 170], [1050, 436, 130]],
    'k4-kontor': [[194, 270, 130], [916, 436, 130], [1076, 186, 110]],
  },
  /** Tropfen, Regen durch die Luke, Schalter der Kühlung, Dampf über dem Tee, Uhr. */
  signals({ g, room, state: s, time, calm }) {
    if (room === 'k4-kuehlraum') {
      g.fillStyle(0x1a0c0c, 1).fillCircle(1230, 716, 9);
      g.fillStyle(calm || Math.floor(time / 700) % 2 ? 0xd4483a : 0x6e2820, 1).fillCircle(1230, 716, 6);
      if (calm) return;
      g.fillStyle(0xa9d6e2, 0.9);
      for (const [x, y0, y1, v] of [[540, 124, 800, 1500], [905, 116, 460, 1900], [866, 600, 800, 2300], [1390, 624, 820, 2700]] as const) {
        const t = (time % v) / v;
        g.fillRect(x, y0 + (y1 - y0) * t * t, 3, 9);
      }
    }
    if (room === 'k4-fischhalle' && s.flags.d_luke && !calm) {
      g.fillStyle(0xb2cde8, 0.55);
      for (let i = 0; i < 24; i++) {
        const t = (time / 900 + i * 0.137) % 1;
        g.fillRect(1062 + ((i * 83) % 206), 220 + t * 400, 2, 16);
      }
    }
    if (room === 'k4-kontor') {
      // Halb drei, seit 26 Uhr 30.
      g.lineStyle(6, 0x2a1c18, 1).lineBetween(1377, 180, 1401, 188);
      g.lineStyle(4, 0x2a1c18, 1).lineBetween(1377, 180, 1377, 220);
      g.fillStyle(0x2a1c18, 1).fillCircle(1377, 180, 5);
      if (calm) return;
      for (let i = 0; i < 4; i++) {
        const t = (time / 2600 + i / 4) % 1;
        g.fillStyle(0xe8e2d2, 0.34 * (1 - t)).fillRect(714 + Math.sin(t * 6 + i) * 6, 510 - t * 52, 6, 6);
      }
    }
  },
};
