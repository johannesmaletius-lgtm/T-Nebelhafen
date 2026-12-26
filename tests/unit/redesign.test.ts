import { describe, expect, it } from 'vitest';
import { CODES, HEARD, fits } from '../../src/ui/docs';

describe('smudged radio signal', () => {
  const candidates = (id: keyof typeof CODES) => Object.keys(CODES[id]).filter((k) => fits(CODES[id][k]!, HEARD[id]));
  it('leaves one sender and one message, and two days that the receiver log tells apart', () => {
    expect(candidates('sender')).toEqual(['hafen']);
    expect(candidates('meldung')).toEqual(['uebernahme']);
    expect(candidates('tag')).toEqual(['mi', 'fr']);
  });
});
