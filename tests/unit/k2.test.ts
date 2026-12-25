import { describe, expect, it } from 'vitest';
import { chapter2 } from '../../src/chapters/k2/content';
import { Engine } from '../../src/core/engine';
import { parse, serialize } from '../../src/core/save';
import { CHARS, type Action, type GameState, type Mode } from '../../src/core/types';
import { Player, rng, run, type Step } from './helpers';

const engine = new Engine(chapter2);
const neu = (mode: Mode = 'standard') => new Player(mode, undefined, engine);
const [PLATZ, FOYER, ZEIT, VIER] = ['k2-rathausplatz', 'k2-foyer', 'k2-zeitstelle', 'k2-abteilung4'];

const P: Step[] = [
  ['p_regel', (p) => p.as('mara').go(PLATZ).topic('klappe', 'kl_rein')],
  ['P', (p) => p.as('mara').go(PLATZ).panel('empfaenger')],
];
const A: Step[] = [
  ['A1', (p) => (p.as('mara').go(ZEIT).verb('ansehen', 'tee_warm'), p.last.panel && p.panel('tee'))],
  ['a_datum', (p) => p.as('mara').go(FOYER).topic('rux', 'rx_weg')],
  ['A2', (p) => p.as('mara').go(ZEIT).panel('tresor')],
];
const B: Step[] = [
  ['b_plan', (p) => p.as('ada').go(FOYER).verb('ansehen', 'vermittlung')],
  ['B1', (p) => p.as('ada').go(FOYER).panel('vermittlung')],
  ['B2', (p) => p.as('ada').go(ZEIT).panel('telex')],
];
const C: Step[] = [
  ['c_zettel', (p) => p.as('bodo').go(FOYER).topic('rux', 'rx_vier')],
  ['c_ordnung', (p) => p.as('bodo').go(FOYER).verb('ansehen', 'hausordnung')],
  ['C1', (p) => p.as('bodo').go(FOYER).panel('dienstweg')],
  // Der Schlüssel darf inzwischen bei jeder Figur sein.
  ['c_offen', (p) => p.as(p.owner('k2-schluessel')!).go(ZEIT).verb('benutzen', 'tuer_vier', 'k2-schluessel')],
  ['c_brief', (p) => p.as('bodo').go(VIER).verb('ansehen', 'korb')],
  ['c_liste', (p) => p.as('bodo').go(VIER).verb('ansehen', 'kaffeeliste')],
  ['C2', (p) => p.as('bodo').go(VIER).panel('unterschrift')],
];
const E: Step[] = [
  ['d_da', (p) => p.go(VIER)],
  ['d_kapsel', (p) => p.verb('oeffnen', 'rohrpost')],
  ['E', (p) => p.panel('bescheid')],
];
const ende = (p: Player, order: Step[][] = [A, B, C], after?: (p: Player) => void) => run(p, [...P, ...order.flat(), ...E], after);
const orders = [[A, B, C], [A, C, B], [B, A, C], [B, C, A], [C, A, B], [C, B, A]];

describe('Kapitel 2', () => {
  it.each(['standard', 'entspannt'] as const)('%s: alle Reihenfolgen, auch verschränkt, führen zum Ende', (mode) => {
    for (const o of orders) expect(ende(neu(mode), o).last.ended).toBe(true);
    const mix: Step[] = [];
    for (let i = 0; i < 7; i++) for (const k of [C, B, A]) if (k[i]) mix.push(k[i]!);
    expect(ende(neu(mode), [mix]).last.ended).toBe(true);
  });

  it('übersteht Speichern und Laden nach jedem Schritt', () => {
    ende(neu(), undefined, (x) => {
      const back = parse(chapter2, serialize(chapter2, x.state));
      expect(back).toEqual(x.state);
      x.state = back!;
    });
  });

  it('beginnt mit dem vereinbarten Inventar', () => {
    const s = neu().state;
    expect(s.unlocked).toEqual(['mara', 'bodo', 'ada']);
    expect(s.inv).toEqual({ mara: ['paket'], bodo: ['nachweis'], ada: ['kassette'] });
  });

  it('lässt ohne Vorstufe nichts zu', () => {
    const p = neu();
    for (const x of chapter2.panels) p.panel(x.id);
    p.verb('benutzen', 'portal');
    expect(p.state.pos.mara.room).toBe(PLATZ);
    expect(Object.keys(p.state.flags)).toEqual([]);
  });

  it('hat je offener Kette genau einen Hinweis', () => {
    const p = run(neu(), P);
    expect(engine.openHints(p.state).map((x) => x.id)).toEqual(['h_a1', 'h_b1', 'h_c1']);
  });

  it('verrät nicht, was erst spätere Kapitel auflösen', () => {
    const text = JSON.stringify(chapter2);
    for (const w of [/\bice\b/i, /navigation(al)? (lamp|light)s?/i, /(41|forty-one) crates/i, /carbon copies/i, /passengers are/i]) expect(text).not.toMatch(w);
  });

  it('erreicht das Ende aus jedem Zufallszustand mit Übergaben, Fehlern und Moduswechsel', () => {
    for (let seed = 1; seed <= 120; seed++) {
      const r = rng(seed);
      const pick = <T,>(l: readonly T[]) => l[Math.floor(r() * l.length)]!;
      const p = neu(pick(['standard', 'entspannt'] as const));
      let flags = 0;
      for (let i = 0; i < 300; i++) {
        p.act(zufall(p.state, pick, r));
        const owned = CHARS.flatMap((c) => p.state.inv[c]);
        expect(new Set(owned).size).toBe(owned.length);
        const n = Object.keys(p.state.flags).filter((f) => !f.startsWith('~')).length;
        expect(n).toBeGreaterThanOrEqual(flags);
        flags = n;
      }
      ende(p);
      expect(p.has('E'), `Seed ${seed}`).toBe(true);
    }
  });
});

function zufall(s: GameState, pick: <T>(l: readonly T[]) => T, r: () => number): Action {
  const spots = engine.hotspots(s).map((h) => h.id);
  const inv = s.inv[s.active];
  const people = engine.company(s);
  const x = r();
  if (x < 0.1) return { t: 'switch', who: pick(s.unlocked) };
  if (x < 0.16) return { t: 'travel', to: pick(s.discovered) };
  if (x < 0.18) return { t: 'mode', mode: pick(['standard', 'entspannt'] as const) };
  if (x < 0.32 && people.length && inv.length) return { t: 'verb', verb: 'geben', on: pick(people), item: pick(inv) };
  if (x < 0.45 && inv.length) return { t: 'verb', verb: pick(['benutzen', 'geben'] as const), on: pick(spots), item: pick(inv) };
  if (x < 0.5 && inv.length) return { t: 'verb', verb: pick(['ansehen', 'oeffnen'] as const), on: pick(inv) };
  if (x < 0.64) {
    const d = pick(chapter2.dialogues);
    const t = engine.topics(s, d.npc);
    if (t.length) return { t: 'topic', npc: d.npc, topic: pick(t).id };
  }
  if (x < 0.8) {
    const p = pick(chapter2.panels);
    // Halb richtig, halb zufällig: so kommen die Läufe auch in die Tiefe.
    return { t: 'panel', panel: p.id, answer: r() < 0.4 ? p.solution : Object.fromEntries(p.fields.map((f) => [f.id, pick(f.options).id])) };
  }
  return { t: 'verb', verb: pick(['ansehen', 'nehmen', 'benutzen', 'reden', 'oeffnen'] as const), on: pick(spots) };
}
