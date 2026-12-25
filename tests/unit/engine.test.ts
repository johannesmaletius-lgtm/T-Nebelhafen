import { describe, expect, it } from 'vitest';
import { chapter1 } from '../../src/content/chapter1';
import { Engine } from '../../src/core/engine';
import { SAVE_VERSION, parse, serialize } from '../../src/core/save';
import { Player, chainA, chainB, chainC, chainP, engine, finish, run } from './helpers';

describe('Aktionen', () => {
  it('ist idempotent: gültige Handlungen doppelt ausgeführt ändern nichts', () => {
    const p = new Player();
    p.verb('nehmen', 'paket_bank').verb('nehmen', 'paket_bank');
    expect(p.state.inv.mara.filter((i) => i === 'paket')).toEqual(['paket']);
    run(p, [...chainP, ...chainA, ...chainB]);
    const inv = structuredClone(p.state.inv);
    p.as('mara').go('fundbuero').panel('karte').verb('oeffnen', 'paket');
    p.as('ada').go('funkwerkstatt').panel('stecker').panel('signal').verb('benutzen', 'rekorder', 'kassette');
    expect(p.state.inv).toEqual(inv);
  });

  it('erklärt sich, wenn die falsche Figur etwas versucht', () => {
    const p = run(new Player(), chainP);
    p.as('mara').go('funkwerkstatt').verb('benutzen', 'schubladen');
    expect(p.last.panel).toBeUndefined();
    expect(p.last.beats[0]!.text).toContain('Ada');
  });

  it('verweist auf die richtige Figur, wenn Idee und Gegenstand stimmen, nur die Hände nicht', () => {
    const content = { ...chapter1, rules: chapter1.rules.filter((r) => !/_andere$/.test(r.id)) };
    const p = run(new Player('standard', undefined, new Engine(content)), [...chainP, ...chainB.slice(0, 4)]);
    p.as('ada').go('funkwerkstatt').as('mara').go('funkwerkstatt').as('ada').verb('geben', 'mara', 'steckmodul');
    p.as('mara').verb('benutzen', 'pruefmodul', 'steckmodul');
    expect(p.last.beats.map((b) => b.text).join(' ')).toContain('Ada');
    expect(p.has('b_ein')).toBe(false);
    // Sieht Mara etwas an, das nur Ada deuten kann, sagt sie auch das.
    p.verb('ansehen', 'kalender');
    expect(p.last.beats.map((b) => b.text).join(' ')).toContain('Ada');
    // Was niemand kann, verweist auf niemanden.
    p.verb('benutzen', 'heizung', 'steckmodul').verb('benutzen', 'heizung', 'steckmodul');
    expect(p.last.beats.map((b) => b.text).join(' ')).not.toMatch(/Ada|Bodo/);
  });

  it('übergibt Gegenstände nur bei Nähe', () => {
    const p = new Player();
    p.verb('geben', 'bodo', 'lieferbeleg');
    expect(p.state.inv.bodo).toEqual(['lieferbeleg']);
    expect(p.state.inv.mara).toEqual([]);
    run(p, chainP);
    p.as('bodo').verb('geben', 'ada', 'lieferbeleg');
    expect(p.state.inv.bodo).toEqual(['lieferbeleg']);
    expect(p.last.beats.length).toBeGreaterThan(0);
  });

  it('sagt eine besondere Fehlkombination nur einmal', () => {
    const p = run(new Player(), [...chainP, ...chainA, ...chainB]);
    p.bring('kassette', 'mara').as('mara').go('hafenplatz').verb('benutzen', 'fahrplan', 'kassette');
    expect(p.last.beats[0]!.text).toContain('objection');
    p.verb('benutzen', 'fahrplan', 'kassette');
    expect(p.last.beats[0]!.text).not.toContain('objection');
  });

  it('nimmt Schenks Belege in beiden Reihenfolgen an und behält sie', () => {
    for (const first of ['kassette', 'nachweis']) {
      const p = finish(new Player(), [chainA, chainB, chainC], undefined);
      expect(p.owner('kassette') && p.owner('nachweis'), first).toBeTruthy();
    }
    const p = run(new Player(), [...chainP, ...chainC, ...chainA]);
    p.as('mara').go('fundbuero').verb('geben', 'tidemann', 'lieferbeleg');
    p.as('bodo').go('fundbuero').panel('formular').go('hafentor').verb('geben', 'schenk', 'nachweis');
    expect(p.has('d_nachweis')).toBe(true);
    expect(p.has('D')).toBe(false);
  });

  it('gibt auf falsche Antworten einen Denkanstoß und sperrt nichts', () => {
    const p = run(new Player(), [...chainP, ...chainB.slice(0, 2)]);
    p.as('ada').panel('stecker', { stecker: 'z2mond' });
    expect(p.last.panel).toBe('stecker');
    expect(p.last.beats[0]!.text).toContain('three');
    expect(p.panel('stecker').has('B1')).toBe(true);
  });

  it('verbraucht den Lieferbeleg nicht zu früh', () => {
    const p = run(new Player(), chainP);
    p.as('mara').go('fundbuero').verb('geben', 'tidemann', 'lieferbeleg');
    expect(p.owner('lieferbeleg')).toBe('mara');
  });

  it('zeigt Schließen nur bei offenem Fach', () => {
    const p = run(new Player(), [...chainP, ...chainB.slice(0, 3)]);
    expect(p.has('~fach')).toBe(true);
    expect(p.verb('oeffnen', 'schubladen').has('~fach')).toBe(false);
    expect(p.verb('oeffnen', 'schubladen').has('~fach')).toBe(true);
    expect(p.owner('steckmodul')).toBe('ada');
  });
});

describe('Hinweise', () => {
  it('stehen nur für offene Ketten bereit und kommen einzeln', () => {
    const p = new Player();
    expect(engine.openHints(p.state).map((h) => h.id)).toEqual(['h_p']);
    p.act({ t: 'hint', hint: 'h_a2' });
    expect(p.state.hints).toEqual({});
    for (let i = 1; i <= 4; i++) {
      p.act({ t: 'hint', hint: 'h_p' });
      expect(p.state.hints.h_p).toBe(Math.min(i, 3));
    }
    run(p, chainP);
    expect(engine.openHints(p.state).map((h) => h.id)).toEqual(['h_a1', 'h_b1', 'h_c1']);
  });

  it('lassen bis zum Ende keine Lücke', () => {
    finish(new Player(), [chainC, chainA, chainB], (p) => {
      if (!p.has('E')) expect(engine.openHints(p.state).length).toBeGreaterThan(0);
    });
  });
});

describe('Spielstand', () => {
  const state = run(new Player(), [...chainP, ...chainA]).state;
  const file = () => JSON.parse(serialize(chapter1, state));

  it('verwirft Kaputtes statt abzustürzen', () => {
    for (const bad of [null, '', '{', '[]', '{"format":"anderes"}', JSON.stringify({ ...file(), state: null }), JSON.stringify({ ...file(), version: SAVE_VERSION + 1 }), JSON.stringify({ ...file(), content: 'fremd' })]) {
      expect(parse(chapter1, bad)).toBeNull();
    }
    const f = file();
    f.state.pos.mara.room = 'mond';
    expect(parse(chapter1, JSON.stringify(f))).toBeNull();
  });

  it('entfernt unbekannte und doppelte Gegenstände', () => {
    const f = file();
    f.state.inv.bodo = ['paket', 'laserschwert', 'lieferbeleg'];
    f.state.inv.mara = ['paket'];
    expect(parse(chapter1, JSON.stringify(f))!.inv).toMatchObject({ mara: ['paket'], bodo: ['lieferbeleg'] });
  });

  it('hebt alte Versionen schrittweise an', () => {
    const f = file();
    f.version = 1;
    f.state.fahne = f.state.flags;
    delete f.state.flags;
    const migrations = { 1: (s: Record<string, unknown>) => ({ ...s, zwischen: s.fahne }), 2: (s: Record<string, unknown>) => ({ ...s, flags: s.zwischen }) };
    expect(parse(chapter1, JSON.stringify(f), migrations, 3)!.flags).toEqual(state.flags);
    expect(parse(chapter1, JSON.stringify(f), { 1: migrations[1] }, 3)).toBeNull();
  });
});
