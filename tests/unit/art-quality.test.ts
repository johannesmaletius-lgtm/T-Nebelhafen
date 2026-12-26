import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// A game object must not silently revert to a placeholder file for another item.
// This is an exact-file check, not an assertion that aesthetics can be automated.
describe('rendered inventory objects', () => {
  it('uses distinct PNGs for the inventory art', () => {
    const dir = new URL('../../public/art/items/', import.meta.url);
    const names = readdirSync(dir).filter(n => n.endsWith('.png'));
    const images = names.map(name => ({ name, hash: createHash('sha256').update(readFileSync(new URL(name, dir))).digest('hex') }));
    const duplicates = images.flatMap((image, i) => images.slice(i+1).filter(other => other.hash === image.hash).map(other => `${image.name} = ${other.name}`));
    expect(names.length).toBeGreaterThanOrEqual(70);
    expect(duplicates).toEqual([]);
  });
});

it('no longer uses another location’s backdrop for the five late-chapter rooms', async () => {
  const { rooms: k6 } = await import('../../src/chapters/k6/rooms');
  const { rooms: k7 } = await import('../../src/chapters/k7/rooms');
  const { rooms: k8 } = await import('../../src/chapters/k8/rooms');
  const entries = [[k6, 'k6-flat'], [k6, 'k6-relay'], [k7, 'k7-dispatch'], [k8, 'k8-cafe'], [k8, 'k8-gazette']] as const;
  const hashes = entries.map(([rooms, id]) => {
    expect(rooms.find(r => r.id === id)?.plate).toBe(id);
    const path = new URL(`../../public/art/rooms/${id}.webp`, import.meta.url);
    const bytes = readFileSync(path);
    expect(bytes.subarray(8,12).toString()).toBe('WEBP');
    return createHash('sha256').update(bytes).digest('hex');
  });
  expect(new Set(hashes).size).toBe(entries.length);
});
