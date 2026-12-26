import { describe, expect, it } from 'vitest';
import { PLATE, follow, frame, pickTarget, reveal, within, type Target } from '../../src/core/view';

describe('Bildausschnitt', () => {
  it('zeigt auf breiten Fenstern immer die volle Breite', () => {
    expect(frame(1440, 780, false)).toMatchObject({ width: PLATE.w });
    expect(frame(820, 980, false)).toMatchObject({ width: PLATE.w, height: 941 });
  });
  it('kürzt auf flachen Fenstern nur die Höhe', () => {
    const f = frame(2000, 800, false);
    expect(f.width).toBe(PLATE.w);
    expect(f.height).toBe(Math.round(PLATE.w / 2.16));
  });
  it('füllt hochkant die Höhe und zeigt dafür weniger Breite', () => {
    const f = frame(390, 324, true);
    expect(f.height).toBe(PLATE.h);
    expect(f.width / f.height).toBeCloseTo(390 / 324, 2);
  });
  it('bleibt auch auf sehr hohen Bildschirmen übersichtlich', () => {
    expect(frame(390, 900, true).aspect).toBeCloseTo(0.8);
  });
});

describe('Kamera', () => {
  it('hält die Figur in der Mitte und nie einen Rand frei', () => {
    expect(follow(0.5, 700)).toBeCloseTo(PLATE.w / 2 - 350);
    expect(follow(0.02, 700)).toBe(0);
    expect(follow(0.98, 700)).toBe(PLATE.w - 700);
  });
  it('steht still, wenn alles ins Bild passt', () => {
    expect(follow(0.9, PLATE.w)).toBe(0);
  });
  it('begrenzt die manuelle Kameraposition nach dem Drehen des Telefons', () => {
    const portrait = frame(390, 324, true);
    const landscape = frame(664, 350, false);
    const pin = within(PLATE.w, portrait.width);
    expect(pin).toBeGreaterThan(0);
    expect(within(pin, landscape.width)).toBe(0);
    expect(within(-200, portrait.width)).toBe(0);
  });
  it('schwenkt nur so weit wie nötig zu einer Stelle', () => {
    expect(reveal(400, 700, 750 / PLATE.w, 100)).toBe(400);
    expect(reveal(400, 700, 1300 / PLATE.w, 100)).toBeCloseTo(700);
    expect(reveal(400, 700, 300 / PLATE.w, 100)).toBeCloseTo(200);
    expect(reveal(400, 700, 0, 100)).toBe(0);
  });
});

describe('Fingertreffer', () => {
  const t = (id: string, left: number, top: number, width: number, height: number): Target => ({ id, left, top, width, height });
  const desk = t('tresen', 0, 0, 300, 200);
  const bell = t('klingel', 100, 100, 20, 20);
  const cup = t('tee', 134, 100, 20, 20);
  it('nimmt das kleine Ding statt der großen Fläche, wenn der Finger knapp danebenliegt', () => {
    expect(pickTarget([desk, bell], 95, 97, 14)).toBe('klingel');
    expect(pickTarget([desk, bell], 60, 95, 14)).toBe('tresen');
  });
  it('nimmt bei zwei kleinen Dingen das nähere', () => {
    expect(pickTarget([desk, bell, cup], 124, 110, 14)).toBe('klingel');
    expect(pickTarget([desk, bell, cup], 130, 110, 14)).toBe('tee');
  });
  it('ein direkter Treffer gewinnt gegen ein nahes Ding', () => {
    expect(pickTarget([desk, bell, cup], 119, 110, 20)).toBe('klingel');
  });
  it('bei Überlappung gewinnt, was oben liegt', () => {
    expect(pickTarget([t('unten', 0, 0, 20, 20), t('oben', 5, 5, 20, 20)], 10, 10, 14)).toBe('oben');
  });
  it('nimmt den Zettel an einer schmalen Tür, nicht die Tür', () => {
    const door = t('tuer', 70, 111, 37, 106);
    const note = t('zettel', 76, 135, 18, 20);
    expect(pickTarget([door, note], 71, 145, 14)).toBe('zettel');
    expect(pickTarget([door, note], 88, 164, 14), 'Mitte der Tür').toBe('tuer');
  });
  it('meldet freien Boden', () => {
    expect(pickTarget([desk, bell], 400, 400, 14)).toBeNull();
    expect(pickTarget([], 1, 1, 14)).toBeNull();
  });
  it('fängt auch große Ziele knapp neben der Kante', () => {
    expect(pickTarget([desk], 310, 100, 14)).toBe('tresen');
  });
});
