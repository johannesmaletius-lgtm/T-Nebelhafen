import { describe, expect, it } from 'vitest';
import { chapter1 } from '../../src/content/chapter1';
import { Engine } from '../../src/core/engine';
import { parse, serialize } from '../../src/core/save';
import { Player, finish } from './helpers';

describe('Character-first opening', () => {
  for (const mode of ['standard', 'entspannt'] as const) {
    it(`establishes Mara's goal without adding a puzzle or deadline (${mode})`, () => {
      const o = new Engine(chapter1).newGame(mode);
      expect(o.beats.map(b => b.text).join(' ')).toContain('Nine-ten bus tomorrow');
      expect(o.beats.map(b => b.text).join(' ')).toContain('Someone’s waiting for it');
      expect(o.state.active).toBe('mara');
      expect(o.state.inv.mara).toEqual(['lieferbeleg']);
      expect(o.state.pos.mara.room).toBe('hafenplatz');
      expect(o.state.flags.P).toBeFalsy();
    });
    for (const who of ['mara', 'bodo'] as const) {
      it(`keeps both answering routes and chapter progression (${mode}/${who})`, () => {
        const p = new Player(mode);
        p.verb('nehmen', 'paket_bank').verb('ansehen', 'fahrplan').as(who).verb('benutzen', 'telefon');
        expect(p.has('P')).toBe(true);
        expect(p.last.beats.map(b => b.text).join(' ')).toContain("Let's find where this parcel belongs.");
        expect(p.owner('paket')).toBe('mara');
        expect(parse(chapter1, serialize(chapter1, p.state))).not.toBeNull();
        p.as('ada');
        expect(p.state.active).toBe('ada');
        finish(p);
        expect(p.has('E')).toBe(true);
      });
    }
  }
});
