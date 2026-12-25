// Places used by several chapters: plate, floor and lamps live here, objects and texts live in the chapter.
import type Phaser from 'phaser';
import type { Condition, Hotspot, Line, Look, Point, Rect, Room } from '../core/types';

type Extra = Partial<Pick<Hotspot, 'if' | 'z' | 'verb' | 'openFlag'>>;
export const thing = (id: string, name: string, rect: Rect, at: Point, look?: Look, extra: Extra = {}): Hotspot => ({ id, name, rect, at, ...(look ? { look } : {}), ...extra });
export const person = (id: string, name: string, rect: Rect, at: Point, look?: Look, extra: Extra = {}): Hotspot => ({ id, name, kind: 'person', rect, at, z: 12, ...(look ? { look } : {}), ...extra });
export const door = (id: string, name: string, rect: Rect, at: Point, to: string, land: Point, look: Look, extra: Extra & { open?: Condition; locked?: Line[] } = {}): Hotspot => {
  const { open, locked, ...rest } = extra;
  return { id, name, kind: 'ausgang', rect, at, look, exit: { to, at: land, ...(open ? { if: open } : {}), ...(locked ? { locked } : {}) }, ...rest };
};

const PLACES = {
  'k5-hafenplatz': {
    walk: [[0.005, 0.86], [0.1, 0.825], [0.285, 0.785], [0.3, 0.725], [0.47, 0.675], [0.75, 0.665], [0.81, 0.72], [0.985, 0.765], [0.985, 0.975], [0.005, 0.975]],
    scale: { back: [0.67, 262], front: [0.97, 392] }, spawn: { mara: [0.42, 0.82], bodo: [0.51, 0.79], ada: [0.6, 0.83] },
    lights: [[197, 262, 170], [1412, 352, 130], [1590, 335, 90], [1253, 130, 70]],
  },
  'k5-fundbuero': {
    walk: [[0.01, 0.855], [0.14, 0.825], [0.3, 0.808], [0.77, 0.808], [0.94, 0.82], [0.99, 0.85], [0.99, 0.975], [0.01, 0.975]],
    scale: { back: [0.81, 345], front: [0.97, 415] }, spawn: { mara: [0.2, 0.9], bodo: [0.38, 0.92], ada: [0.29, 0.88] },
    lights: [[772, 180, 160], [1050, 180, 160], [1290, 180, 160], [217, 362, 130], [424, 530, 110], [1338, 640, 90]],
  },
  'k5-ratssaal': {
    walk: [[0.01, 0.86], [0.1, 0.84], [0.17, 0.82], [0.76, 0.82], [0.83, 0.815], [0.99, 0.83], [0.99, 0.975], [0.01, 0.975]],
    scale: { back: [0.81, 335], front: [0.97, 410] }, spawn: { mara: [0.4, 0.88], bodo: [0.52, 0.86], ada: [0.63, 0.89] },
    lights: [[1378, 240, 120], [96, 470, 130], [836, 232, 90]],
  },
  'k5-uhrenboden': {
    walk: [[0.01, 0.875], [0.1, 0.845], [0.22, 0.825], [0.99, 0.825], [0.99, 0.975], [0.01, 0.975]],
    scale: { back: [0.81, 345], front: [0.97, 420] }, spawn: { mara: [0.62, 0.9], bodo: [0.7, 0.87], ada: [0.56, 0.87] },
    lights: [[485, 130, 190], [1128, 130, 210], [88, 400, 90]],
  },
  'k5-laterne': {
    walk: [[0.02, 0.93], [0.15, 0.905], [0.19, 0.86], [0.34, 0.855], [0.36, 0.87], [0.6, 0.87], [0.63, 0.885], [0.99, 0.885], [0.99, 0.975], [0.02, 0.975]],
    scale: { back: [0.86, 345], front: [0.97, 400] }, spawn: { mara: [0.3, 0.92], bodo: [0.62, 0.92], ada: [0.55, 0.9] },
    lights: [[784, 364, 420], [1190, 540, 90]],
  },
  'k2-foyer': {
    walk: [[0.01, 0.845], [0.12, 0.8], [0.38, 0.79], [0.9, 0.79], [0.99, 0.82], [0.99, 0.975], [0.01, 0.975]],
    scale: { back: [0.8, 325], front: [0.97, 405] }, spawn: { mara: [0.17, 0.89], bodo: [0.42, 0.9], ada: [0.6, 0.92] },
    lights: [[412, 140, 150], [849, 140, 150], [1415, 140, 150], [270, 235, 110], [1490, 255, 110], [940, 380, 80], [1094, 380, 80]],
  },
  personalamt: {
    walk: [[0.01, 0.892], [0.18, 0.8], [0.35, 0.79], [0.42, 0.835], [0.74, 0.84], [0.88, 0.81], [0.99, 0.86], [0.99, 0.975], [0.01, 0.975]],
    scale: { back: [0.8, 330], front: [0.97, 415] }, spawn: { mara: [0.24, 0.9], bodo: [0.42, 0.91], ada: [0.8, 0.9] },
    lights: [[905, 110, 160], [185, 220, 120], [870, 455, 110]],
  },
  registratur: {
    walk: [[0.01, 0.885], [0.13, 0.835], [0.43, 0.832], [0.53, 0.855], [0.85, 0.855], [0.95, 0.83], [0.99, 0.88], [0.99, 0.975], [0.01, 0.975]],
    scale: { back: [0.83, 340], front: [0.97, 415] }, spawn: { mara: [0.2, 0.92], bodo: [0.5, 0.91], ada: [0.76, 0.92] },
    lights: [[505, 130, 150], [200, 285, 120], [1005, 475, 110]],
  },
  funkwerkstatt: {
    walk: [[0.01, 0.875], [0.1, 0.835], [0.235, 0.782], [0.76, 0.772], [0.85, 0.785], [0.88, 0.89], [0.95, 0.91], [0.97, 0.975], [0.01, 0.975]],
    scale: { back: [0.775, 372], front: [0.97, 455] }, spawn: { mara: [0.22, 0.87], bodo: [0.32, 0.9], ada: [0.42, 0.84] },
    lights: [[1260, 135, 200], [1150, 315, 190], [232, 145, 140], [862, 408, 80]],
  },
  'k4-fischhalle': {
    walk: [[0.01, 0.83], [0.12, 0.79], [0.34, 0.78], [0.8, 0.775], [0.96, 0.785], [0.99, 0.8], [0.99, 0.975], [0.01, 0.975]],
    scale: { back: [0.78, 285], front: [0.97, 385] }, spawn: { mara: [0.24, 0.88], bodo: [0.33, 0.92], ada: [0.15, 0.91] },
    lights: [[190, 200, 130], [412, 280, 150], [542, 300, 120], [647, 318, 110], [886, 316, 100], [1134, 284, 110], [1424, 484, 110]],
  },
  'k3-anleger': {
    walk: [[0.01, 0.84], [0.16, 0.785], [0.3, 0.73], [0.42, 0.695], [0.72, 0.69], [0.76, 0.75], [0.78, 0.83], [0.99, 0.85], [0.99, 0.975], [0.01, 0.975]],
    scale: { back: [0.7, 235], front: [0.97, 385] }, spawn: { mara: [0.47, 0.83], bodo: [0.32, 0.81], ada: [0.6, 0.87] },
    lights: [[325, 295, 150], [570, 360, 90], [637, 382, 80], [1205, 420, 130], [1178, 230, 50], [835, 322, 50]],
  },
  anlegerbuero: {
    walk: [[0.01, 0.9], [0.16, 0.862], [0.3, 0.855], [0.53, 0.85], [0.75, 0.85], [0.99, 0.87], [0.99, 0.975], [0.01, 0.975]],
    scale: { back: [0.85, 340], front: [0.97, 410] }, spawn: { mara: [0.62, 0.92], bodo: [0.5, 0.9], ada: [0.74, 0.91] },
    lights: [[835, 105, 170], [140, 480, 110]],
  },
  // Existing plates that also stand in for places whose own picture is still to come (design/handoff/K5-K10-ART.md):
  // k4-kontor = Edda's flat, k4-kranhaus = relay station, k2-zeitstelle = Gazette office, k3-salon = dock café.
  'k4-kontor': {
    walk: [[0.01, 0.88], [0.1, 0.85], [0.3, 0.835], [0.94, 0.835], [0.99, 0.86], [0.99, 0.975], [0.01, 0.975]],
    scale: { back: [0.81, 340], front: [0.97, 415] }, spawn: { mara: [0.36, 0.88], bodo: [0.48, 0.9], ada: [0.68, 0.89] },
    lights: [[194, 270, 130], [916, 436, 130], [1076, 186, 110]],
  },
  'k4-kranhaus': {
    walk: [[0.01, 0.88], [0.1, 0.85], [0.3, 0.835], [0.94, 0.835], [0.99, 0.86], [0.99, 0.975], [0.01, 0.975]],
    scale: { back: [0.81, 350], front: [0.97, 425] }, spawn: { mara: [0.22, 0.9], bodo: [0.16, 0.93], ada: [0.42, 0.88] },
    lights: [[250, 184, 140], [844, 116, 170], [1050, 436, 130]],
  },
  'k2-zeitstelle': {
    walk: [[0.01, 0.88], [0.12, 0.815], [0.25, 0.79], [0.9, 0.79], [0.99, 0.85], [0.99, 0.975], [0.01, 0.975]],
    scale: { back: [0.8, 330], front: [0.97, 405] }, spawn: { mara: [0.2, 0.9], bodo: [0.55, 0.92], ada: [0.7, 0.9] },
    lights: [[432, 130, 150], [815, 130, 150], [1303, 130, 150], [555, 440, 110], [820, 255, 110], [1613, 150, 110]],
  },
  'k3-salon': {
    walk: [[0.01, 0.895], [0.075, 0.845], [0.21, 0.815], [0.25, 0.765], [0.82, 0.755], [0.92, 0.745], [0.985, 0.835], [0.99, 0.975], [0.01, 0.975]],
    scale: { back: [0.76, 325], front: [0.97, 415] }, spawn: { mara: [0.24, 0.87], bodo: [0.36, 0.9], ada: [0.5, 0.86] },
    lights: [[412, 100, 140], [845, 100, 140], [1280, 100, 140], [236, 230, 100], [1610, 225, 100], [184, 455, 80]],
  },
} as const;
export type Place = keyof typeof PLACES;

export const room = (id: string, plate: Place, name: string, hotspots: Hotspot[], outdoor = false): Room => {
  const p = PLACES[plate];
  return { id, name, plate, outdoor, walk: p.walk as unknown as Point[], scale: p.scale, spawn: p.spawn, hotspots };
};
/** Lamps for `stage.lights`: room id → plate. */
export const lights = (rooms: Record<string, Place>): Record<string, [number, number, number][]> =>
  Object.fromEntries(Object.entries(rooms).map(([id, plate]) => [id, PLACES[plate].lights.map((l) => [...l] as [number, number, number])]));

/** Clock face with hands, drawn over the painted one. */
export function clock(g: Phaser.GameObjects.Graphics, x: number, y: number, r: number, hour: number, min: number): void {
  g.fillStyle(0xf2e6c8, 1).fillCircle(x, y, r);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    g.lineStyle(i % 3 ? 2 : 4, 0x3a2a20, 1).lineBetween(x + Math.sin(a) * r * 0.82, y - Math.cos(a) * r * 0.82, x + Math.sin(a) * r * 0.94, y - Math.cos(a) * r * 0.94);
  }
  const hand = (deg: number, len: number, w: number) => {
    const a = (deg * Math.PI) / 180;
    g.lineStyle(w, 0x2a1c14, 1).lineBetween(x, y, x + Math.sin(a) * len, y - Math.cos(a) * len);
  };
  hand((hour % 12) * 30 + min / 2, r * 0.52, Math.max(4, r * 0.13));
  hand(min * 6, r * 0.8, Math.max(3, r * 0.09));
  g.fillStyle(0x121218, 1).fillCircle(x, y, Math.max(3, r * 0.11));
}
/** The clock on Harbour Square in the plate `k5-hafenplatz`. */
export const SQUARE_CLOCK = [647, 121, 57] as const;
