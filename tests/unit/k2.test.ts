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
  // Der Dampf wirkt, egal wer die Akte gerade hat.
  ['A3', (p) => p.as(p.owner('k2-akte')!).go(ZEIT).verb('benutzen', 'tee_warm', 'k2-akte')],
];
const B: Step[] = [
  ['b_plan', (p) => p.as('ada').go(FOYER).verb('ansehen', 'vermittlung')],
  ['B1', (p) => p.as('ada').go(FOYER).panel('vermittlung')],
  ['b_leer', (p) => p.has('b_papier') || p.has('B2') || p.as('ada').go(ZEIT).verb('ansehen', 'fernschreiber')],
  ['b_rolle', (p) => p.as('ada').go(FOYER).verb('nehmen', 'nummern')],
  ['b_papier', (p) => {
    if (p.state.mode === 'entspannt' && !p.has('b_spule')) return p.bring('k2-rolle', 'ada').as('ada').go(ZEIT).verb('benutzen', 'fernschreiber', 'k2-rolle');
    if (!p.has('b_spule')) {
      if (!p.has('b_stift')) p.as('ada').go(ZEIT).verb('oeffnen', 'schreibtisch_amt');
      p.bring('k2-rolle', 'ada').bring('k2-bleistift', 'ada').as('ada').verb('benutzen', 'k2-rolle', 'k2-bleistift');
    }
    return p.bring('k2-spule', 'ada').as('ada').go(ZEIT).verb('benutzen', 'fernschreiber', 'k2-spule');
  }],
  ['B2', (p) => p.as('ada').go(ZEIT).panel('telex')],
];
const C: Step[] = [
  ['c_zettel', (p) => p.as('bodo').go(FOYER).topic('rux', 'rx_vier')],
  ['c_ordnung', (p) => p.as('bodo').go(FOYER).verb('ansehen', 'hausordnung')],
  ['C1', (p) => p.as('bodo').go(FOYER).panel('dienstweg')],
  // Der Schlüssel darf inzwischen bei jeder Figur sein.
  ['c_offen', (p) => p.as(p.owner('k2-schluessel')!).go(ZEIT).verb('benutzen', 'tuer_vier', 'k2-schluessel')],
  ['c_brief', (p) => p.as('bodo').go(VIER).verb('ansehen', 'korb')],
  ['C2', (p) => p.bring('k2-ruecktritt', 'bodo').as('bodo').go(VIER).verb('benutzen', 'kaffeeliste', 'k2-ruecktritt')],
];
const E: Step[] = [
  ['d_da', (p) => p.go(VIER)],
  ['d_kapsel', (p) => p.verb('oeffnen', 'rohrpost')],
  ['E', (p) => p.go(VIER).panel('bescheid')],
];
const ende = (p: Player, order: Step[][] = [A, B, C], after?: (p: Player) => void) => run(p, [...P, ...order.flat(), ...E], after);
const orders = [[A, B, C], [A, C, B], [B, A, C], [B, C, A], [C, A, B], [C, B, A]];

describe('Kapitel 2', () => {
  it.each(['standard', 'entspannt'] as const)('%s: alle Reihenfolgen, auch verschränkt, führen zum Ende', (mode) => {
    for (const o of orders) expect(ende(neu(mode), o).last.ended).toBe(true);
    const mix: Step[] = [];
    for (let i = 0; i < 8; i++) for (const k of [C, B, A]) if (k[i]) mix.push(k[i]!);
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

  it('Fernschreiber: Rolle allein fällt durch, erst mit Bleistift passt sie', () => {
    const p = run(run(neu(), P), B.slice(0, 2));
    p.as('ada').go(FOYER).verb('nehmen', 'nummern');
    expect(p.owner('k2-rolle')).toBeUndefined();
    run(p, B.slice(2, 4));
    p.go(ZEIT).verb('benutzen', 'fernschreiber', 'k2-rolle');
    expect(p.has('b_papier')).toBe(false);
    expect(p.last.beats[0]!.text).toContain('spindle');
    p.verb('oeffnen', 'schreibtisch_amt').verb('benutzen', 'fernschreiber', 'k2-bleistift');
    expect(p.has('b_papier')).toBe(false);
    p.verb('benutzen', 'k2-bleistift', 'k2-rolle').verb('benutzen', 'fernschreiber', 'k2-spule');
    expect(p.has('b_papier')).toBe(true);
  });

  it('Akte: ohne Dampf bleibt das Blatt kleben, und ohne das Blatt kommt die Rohrpost nicht', () => {
    const p = run(neu(), [...P, ...A.slice(0, 3), ...B, ...C]);
    p.as('mara').verb('oeffnen', 'k2-akte');
    expect(p.has('A3')).toBe(false);
    expect(p.has('D')).toBe(false);
    run(p, A);
    expect(p.owner('k2-verfuegung')).toBe('mara');
    expect(p.has('D')).toBe(true);
  });

  it('lädt alte Stände, in denen die Rohrpost schon da war', () => {
    const p = run(neu(), [...P, ...A.slice(0, 3), ...B, ...C]);
    const alt = structuredClone(p.state);
    alt.flags.D = alt.flags.d_da = alt.flags.d_kapsel = alt.flags.t_k2_ankunft = alt.flags.t_k2_zusammen = true;
    const q = new Player('standard', parse(chapter2, serialize(chapter2, alt))!, engine);
    expect(ende(q).has('E')).toBe(true);
  });

  it('migriert einen echten v1-Stand am fertigen Auftrag ohne die neue Dampf- oder Papieraufgabe erneut zu verlangen', () => {
    const p = run(neu(), [...P, ...A, ...B, ...C, ...E.slice(0, 2)]);
    const old = JSON.parse(serialize(chapter2, p.state));
    old.version = 1;
    for (const f of ['A3', 'b_papier', 'b_leer', 'b_rolle', 'b_stift', 'b_spule', 't_k2_lobby']) delete old.state.flags[f];
    for (const c of CHARS) old.state.inv[c] = old.state.inv[c].filter((i: string) => i !== 'k2-verfuegung');
    const resumed = new Player('standard', parse(chapter2, JSON.stringify(old))!, engine);
    expect([resumed.has('A3'), resumed.has('b_papier'), resumed.has('t_k2_lobby'), resumed.owner('k2-verfuegung')]).toEqual([true, true, true, 'mara']);
    expect(resumed.state.pos).toEqual(old.state.pos);
    expect(run(resumed, E.slice(2)).last.ended).toBe(true);
  });

  it('gibt jedem neuen Gegenstand mindestens drei eigene Antworten auf kluge Versuche', () => {
    for (const i of ['k2-rolle', 'k2-bleistift', 'k2-spule', 'k2-verfuegung']) expect(chapter2.reactions.filter((x) => x.item === i).length, i).toBeGreaterThanOrEqual(3);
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
