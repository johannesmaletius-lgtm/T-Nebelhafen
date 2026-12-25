// Zahlen und Raster hinter den Rätselansichten. Ohne Browser, damit die Tests nachrechnen können.
import type { Mode } from '../../core/types';

/** Minuten seit Mitternacht; der Donnerstag zählt über 24 Uhr hinaus. */
export const uhr = (min: number) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`;

// ---------------------------------------------------------------- Dalben: Tide
export const TIDE = { von: 18 * 60, bis: 25 * 60 + 10, hoch: 20 * 60 + 30, periode: 745, strich: 22 * 60 + 35, schritt: 5 };
/** Wasserstand von -1 (Niedrigwasser) bis 1 (Hochwasser). */
export const pegel = (min: number) => Math.cos((2 * Math.PI * (min - TIDE.hoch)) / TIDE.periode);

// ---------------------------------------------------------------- Ansage
export const WORTE: Record<Mode, string[]> = {
  standard: ['The Henriette', 'arrived', 'departed', 'at', 'zero', 'five', 'twenty-one', 'twenty-two', 'twenty-four', 'thirty-five', 'probably', 'cancelled'],
  entspannt: ['The Henriette', 'arrived', 'at', 'zero', 'twenty-two', 'thirty-five', 'probably', 'cancelled'],
};
export const MAXWORTE = 8;
export function deute(worte: string[]): string {
  const s = worte.join(' ');
  if (s === 'The Henriette arrived at twenty-two thirty-five') return 'richtig';
  if (worte.includes('probably')) return 'vage';
  if (worte.includes('zero')) return 'null';
  if (worte.includes('cancelled')) return 'abgesagt';
  if (worte.includes('departed')) return 'ab';
  if (/thirty-five twenty-/.test(s)) return 'verdreht';
  // Schiff, Tatsache, Uhrzeit: zur Uhrzeit gehören Stunde und Minute.
  if (!/^The Henriette arrived at \S+ \S+/.test(s)) return 'halb';
  return 'zeit';
}

// ---------------------------------------------------------------- Kasse, in Pfennig
export const TARIF: Record<string, number> = { E: 1230, K: 620, H: 420, R: 540, S: 410 };
export const SUMME = 16810;
export const mark = (pf: number) => `${Math.floor(pf / 100)}.${String(pf % 100).padStart(2, '0')}`;

// ---------------------------------------------------------------- Schreiberstreifen, 5 Minuten je Schritt
export const ACHSE = { von: 22 * 60 + 15, schritte: 13, ruck: 22 * 60 + 35, leichter: 22 * 60 + 50 };
export const VERSATZ: Record<Mode, Record<string, number>> = {
  standard: { maschine: 3, lot: -2, luke: 5 },
  entspannt: { maschine: 0, lot: 0, luke: 0 },
};

// ---------------------------------------------------------------- 41 Abdrücke. Dasselbe Raster malt tools/art_k3.py auf den Boden.
export const LAGE = ['########', '########', '.######.', '.######.', '#######.', '####.##.'];
export const KARRE = '4,4';
export interface Rahmen { r: number; c: number; quer: boolean }
export const felder = ({ r, c, quer }: Rahmen) => {
  const [h, w] = quer ? [2, 4] : [4, 2];
  return Array.from({ length: 8 }, (_, i) => `${r + Math.floor(i / w!)},${c + (i % w!)}`).filter((_, i) => i < h! * w!);
};
export const boden = new Set(LAGE.flatMap((z, r) => [...z].flatMap((f, c) => (f === '#' ? [`${r},${c}`] : []))));
export const passt = (neu: Rahmen, da: Rahmen[]) => {
  const belegt = new Set(da.flatMap(felder));
  return felder(neu).every((f) => boden.has(f) && !belegt.has(f));
};
export const LOESUNG: Rahmen[] = [
  { r: 0, c: 0, quer: true }, { r: 0, c: 4, quer: true }, { r: 2, c: 1, quer: true }, { r: 2, c: 5, quer: false }, { r: 4, c: 0, quer: true },
];
