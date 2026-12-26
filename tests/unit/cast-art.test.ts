import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { chapter as k6 } from '../../src/chapters/k6';
import { chapter as k7 } from '../../src/chapters/k7';
import { chapter as k8 } from '../../src/chapters/k8';
import { chapter as k9 } from '../../src/chapters/k9';
import { chapter as k10 } from '../../src/chapters/k10';

const files = ['edda', 'nissen', 'nissen-standing', 'ruth', 'sommer', 'k5-sommer', 'k5-sommer-bank', 'k5-boysen', 'k5-schenk', 'k5-tidemann-saal'];
const png = (key: string) => readFileSync(new URL(`../../public/art/props/${key}.png`, import.meta.url));
const dimensions = (key: string) => [png(key).readUInt32BE(16), png(key).readUInt32BE(20)];

describe('Original cast sprites', () => {
  it('uses distinct RGBA sprites, not copied character faces or empty placeholders', () => {
    const hashes = files.map((key) => {
      const p = png(key);
      expect(p.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
      expect(p[25]).toBe(6); // truecolour with transparency
      expect(p.length).toBeGreaterThan(8000);
      return createHash('sha256').update(p).digest('hex');
    });
    expect(new Set(hashes).size).toBe(files.length);
    expect(png('k5-sommer').equals(png('k5-juergens'))).toBe(false);
  });
  it.each([
    [k6, 'k6-flat', 'edda', 'edda'], [k7, 'k7-dispatch', 'nissen', 'nissen'],
    [k8, 'k8-gazette', 'ruth', 'ruth'], [k8, 'k5-hafenplatz', 'sommer', 'k5-sommer-bank'],
    [k9, 'k5-ratssaal', 'sommer_saal', 'k5-sommer'], [k10, 'k5-ratssaal', 'sommer_saal', 'k5-sommer'],
  ] as const)('places NPC artwork over the associated interaction target', (chapter, roomId, personId, propKey) => {
    const room = chapter.content.rooms.find((r) => r.id === roomId)!;
    const npc = room.hotspots.find((h) => h.id === personId)!;
    const prop = chapter.stage.props.find((p) => p.room === roomId && p.key === propKey)!;
    expect(npc.kind).toBe('person');
    const [w, h] = dimensions(propKey);
    const [x, y] = prop.at;
    const [rx, ry, rw, rh] = npc.rect;
    // The rendered silhouette lies at least partly within the existing click region.
    expect(x - w! * (prop.scale ?? 1) / 3344).toBeLessThan(rx + rw);
    expect(x + w! * (prop.scale ?? 1) / 3344).toBeGreaterThan(rx);
    expect(y - h! * (prop.scale ?? 1) / 941).toBeLessThan(ry + rh);
    expect(y).toBeGreaterThan(ry);
  });
  it('preserves the original image bounds for existing stage placements', () => {
    expect(dimensions('k5-boysen')).toEqual([190, 332]);
    expect(dimensions('k5-schenk')).toEqual([128, 268]);
    expect(dimensions('k5-tidemann-saal')).toEqual([84, 224]);
    expect(dimensions('k5-sommer-bank')).toEqual([177, 284]);
    expect(dimensions('k5-sommer')).toEqual([177, 170]);
  });
});
