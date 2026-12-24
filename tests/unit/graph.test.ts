import { describe, expect, it } from 'vitest';
import { chapter1 } from '../../src/content/chapter1';
import { parse, serialize } from '../../src/core/save';
import { CHARS, type Action, type GameState, type Mode } from '../../src/core/types';
import { Player, chainA, chainB, chainC, engine, finish, rng } from './helpers';

const orders = [
  [chainA, chainB, chainC], [chainA, chainC, chainB], [chainB, chainA, chainC],
  [chainB, chainC, chainA], [chainC, chainA, chainB], [chainC, chainB, chainA],
];
const modes: Mode[] = ['standard', 'entspannt'];

const progress = (s: GameState) =>
  JSON.stringify([Object.keys(s.flags).filter((f) => !f.startsWith('~')).sort(), CHARS.map((c) => [...s.inv[c]].sort()), s.unlocked.length, [...s.discovered].sort()]);

describe('Rätselgraph', () => {
  for (const mode of modes) {
    it(`${mode}: alle sechs Reihenfolgen führen zum Ende`, () => {
      for (const order of orders) expect(finish(new Player(mode), order).last.ended).toBe(true);
    });

    it(`${mode}: verschränkte Ketten mit Figurwechsel nach jedem Schritt`, () => {
      const mix = [];
      for (let i = 0; i < 7; i++) for (const ch of [chainC, chainB, chainA]) if (ch[i]) mix.push(ch[i]!);
      expect(finish(new Player(mode), [mix]).last.ended).toBe(true);
    });

    it(`${mode}: Speichern und Laden nach jedem Schritt ändert nichts`, () => {
      const p = finish(new Player(mode), undefined, (x) => {
        const back = parse(chapter1, serialize(chapter1, x.state));
        expect(back).toEqual(x.state);
        x.state = back!;
      });
      expect(p.has('E')).toBe(true);
    });

    // Vollständige Suche über Regeln, Themen, Panels und Türen. Übergaben prüft der Zufallstest unten.
    it(`${mode}: aus jedem erreichbaren Zustand ist das Ende erreichbar`, () => {
      const start = engine.newGame(mode).state;
      const states = new Map([[progress(start), start]]);
      const next = new Map<string, Set<string>>();
      const queue = [start];
      for (let s = queue.pop(); s; s = queue.pop()) {
        const key = progress(s);
        const out = new Set<string>();
        next.set(key, out);
        for (const [, to] of successors(s)) {
          const k = progress(to);
          if (k === key) continue;
          out.add(k);
          if (!states.has(k)) {
            states.set(k, to);
            queue.push(to);
          }
        }
      }
      const good = new Set([...states].filter(([, s]) => s.flags.E).map(([k]) => k));
      for (let grew = true; grew; ) {
        grew = false;
        for (const [k, outs] of next) if (!good.has(k) && [...outs].some((o) => good.has(o))) { good.add(k); grew = true; }
      }
      console.info(`${mode}: ${states.size} Zustände geprüft`);
      expect(states.size).toBeGreaterThan(100);
      expect([...states.keys()].filter((k) => !good.has(k))).toEqual([]);
    });
  }

  it('hält die Abhängigkeiten ein: ohne Vorstufe keine Lösung', () => {
    const p = new Player();
    p.panel('karte').panel('formular').panel('buch');
    expect(Object.keys(p.state.flags)).toEqual([]);
    p.verb('benutzen', 'tuer_fundbuero');
    expect(p.state.pos.mara.room).toBe('hafenplatz');
    expect(p.last.beats.length).toBe(1);
  });

  it('lässt aus jedem Zufallszustand mit Übergaben, Fehlern und Moduswechsel das Ende zu', () => {
    for (let seed = 1; seed <= 120; seed++) {
      const r = rng(seed);
      const pick = <T,>(l: readonly T[]) => l[Math.floor(r() * l.length)]!;
      const p = new Player(pick(modes));
      let flags = 0;
      for (let i = 0; i < 250; i++) {
        p.act(randomAction(p.state, pick, r));
        const owned = CHARS.flatMap((c) => p.state.inv[c]);
        expect(new Set(owned).size).toBe(owned.length);
        const n = Object.keys(p.state.flags).filter((f) => !f.startsWith('~')).length;
        expect(n).toBeGreaterThanOrEqual(flags);
        flags = n;
      }
      finish(p);
      expect(p.has('E'), `Seed ${seed}`).toBe(true);
    }
  });
});

function* answers(panel: string): Generator<Record<string, string>> {
  const p = engine.panels.get(panel)!;
  yield p.solution;
  for (const f of p.fields) for (const o of f.options) yield { ...p.solution, [f.id]: o.id };
}

function* successors(s: GameState): Generator<[Action, GameState]> {
  for (const who of s.unlocked) {
    const me = engine.dispatch(s, { t: 'switch', who }).state;
    const visited = new Set([me.pos[who].room]);
    const todo = [me];
    for (let at = todo.pop(); at; at = todo.pop()) {
      const here = new Set(engine.hotspots(at).map((h) => h.id));
      const acts = new Map<string, Action>();
      const add = (a: Action) => acts.set(JSON.stringify(a), a);
      for (const rule of chapter1.rules) {
        if (!here.has(rule.on) && !at.inv[who].includes(rule.on)) continue;
        if (rule.item && !at.inv[who].includes(rule.item)) continue;
        add({ t: 'verb', verb: rule.verb, on: rule.on, ...(rule.item ? { item: rule.item } : {}) });
      }
      for (const d of chapter1.dialogues) for (const t of engine.topics(at, d.npc)) add({ t: 'topic', npc: d.npc, topic: t.id });
      for (const p of chapter1.panels) if (p.room === at.pos[who].room) for (const answer of answers(p.id)) add({ t: 'panel', panel: p.id, answer });
      for (const a of acts.values()) yield [a, engine.dispatch(at, a).state];
      for (const h of engine.hotspots(at)) {
        if (!h.exit) continue;
        const a: Action = { t: 'verb', verb: 'benutzen', on: h.id };
        const to = engine.dispatch(at, a).state;
        const room = to.pos[who].room;
        yield [a, to];
        if (!visited.has(room)) {
          visited.add(room);
          todo.push(to);
        }
      }
    }
  }
}

function randomAction(s: GameState, pick: <T>(l: readonly T[]) => T, r: () => number): Action {
  const spots = engine.hotspots(s).map((h) => h.id);
  const inv = s.inv[s.active];
  const people = engine.company(s);
  const x = r();
  if (x < 0.1) return { t: 'switch', who: pick(s.unlocked) };
  if (x < 0.18) return { t: 'travel', to: pick(s.discovered) };
  if (x < 0.2) return { t: 'mode', mode: pick(modes) };
  if (x < 0.23) return { t: 'hint', hint: pick(chapter1.hints).id };
  if (x < 0.38 && people.length && inv.length) return { t: 'verb', verb: 'geben', on: pick(people), item: pick(inv) };
  if (x < 0.5 && inv.length) return { t: 'verb', verb: pick(['benutzen', 'geben'] as const), on: pick(spots), item: pick(inv) };
  if (x < 0.55 && inv.length) return { t: 'verb', verb: pick(['ansehen', 'oeffnen'] as const), on: pick(inv) };
  if (x < 0.65) {
    const d = pick(chapter1.dialogues);
    const t = engine.topics(s, d.npc);
    if (t.length) return { t: 'topic', npc: d.npc, topic: pick(t).id };
  }
  if (x < 0.75) {
    const p = pick(chapter1.panels);
    return { t: 'panel', panel: p.id, answer: Object.fromEntries(p.fields.map((f) => [f.id, pick(f.options).id])) };
  }
  return { t: 'verb', verb: pick(['ansehen', 'nehmen', 'benutzen', 'reden', 'oeffnen'] as const), on: pick(spots) };
}
