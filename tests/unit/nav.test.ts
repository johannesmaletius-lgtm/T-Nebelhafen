import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../../src/chapters';
import { clamp, findPath, inside } from '../../src/core/nav';
import type { Point } from '../../src/core/types';
import { rng } from './helpers';

const u: Point[] = [[0, 0], [1, 0], [1, 1], [0.7, 1], [0.7, 0.3], [0.3, 0.3], [0.3, 1], [0, 1]];

describe('Wegfindung', () => {
  it('geht um einspringende Ecken', () => {
    const p = findPath(u, [0.1, 0.9], [0.9, 0.9]);
    expect(p).toEqual([[0.1, 0.9], [0.3, 0.3], [0.7, 0.3], [0.9, 0.9]]);
  });
  it('zieht Klicks neben den Weg auf den Rand', () => {
    expect(clamp(u, [0.4, 0.9])[0]).toBeCloseTo(0.3);
    expect(inside(u, clamp(u, [5, -3]))).toBe(true);
  });
  it('bleibt in jedem Raum auf dem Boden', () => {
    const r = rng(7);
    for (const room of CHAPTERS.flatMap((c) => c.content.rooms)) {
      for (let i = 0; i < 150; i++) {
        const path = findPath(room.walk, [r(), r()], [r(), r()]);
        for (let k = 1; k < path.length; k++) {
          for (let t = 0; t <= 1; t += 0.1) {
            const a = path[k - 1]!;
            const b = path[k]!;
            const q: Point = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
            const c = clamp(room.walk, q);
            expect(Math.hypot(q[0] - c[0], q[1] - c[1]), room.id).toBeLessThan(0.012);
          }
        }
      }
    }
  });
});
