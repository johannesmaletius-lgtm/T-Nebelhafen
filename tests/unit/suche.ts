// Vollständige Suche über Regeln, Themen, Panels und Türen eines Kapitels. Übergaben zwischen Figuren gehören in einen Zufallstest.
import type { Engine } from '../../src/core/engine';
import { CHARS, type Action, type GameState, type Mode } from '../../src/core/types';

const progress = (s: GameState) =>
  JSON.stringify([Object.keys(s.flags).filter((f) => !f.startsWith('~')).sort(), CHARS.map((c) => [...s.inv[c]].sort()), s.unlocked.length, [...s.discovered].sort()]);

function* answers(engine: Engine, panel: string): Generator<Record<string, string>> {
  const p = engine.panels.get(panel)!;
  yield p.solution;
  for (const f of p.fields) for (const o of f.options) yield { ...p.solution, [f.id]: o.id };
}

function* successors(engine: Engine, s: GameState): Generator<[Action, GameState]> {
  for (const who of s.unlocked) {
    const me = engine.dispatch(s, { t: 'switch', who }).state;
    const visited = new Set([me.pos[who].room]);
    const todo = [me];
    for (let at = todo.pop(); at; at = todo.pop()) {
      const here = new Set(engine.hotspots(at).map((h) => h.id));
      const acts = new Map<string, Action>();
      const add = (a: Action) => acts.set(JSON.stringify(a), a);
      for (const rule of engine.content.rules) {
        if (!here.has(rule.on) && !at.inv[who].includes(rule.on)) continue;
        if (rule.item && !at.inv[who].includes(rule.item)) continue;
        add({ t: 'verb', verb: rule.verb, on: rule.on, ...(rule.item ? { item: rule.item } : {}) });
      }
      for (const d of engine.content.dialogues) for (const t of engine.topics(at, d.npc)) add({ t: 'topic', npc: d.npc, topic: t.id });
      for (const p of engine.content.panels) if (p.room === at.pos[who].room) for (const answer of answers(engine, p.id)) add({ t: 'panel', panel: p.id, answer });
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

/** Zählt alle erreichbaren Zustände und nennt die, aus denen kein Weg zum Ende führt. */
export function suche(engine: Engine, mode: Mode): { states: number; stuck: string[]; gesperrt: string[] } {
  const gesperrt = new Set<string>();
  const start = engine.newGame(mode).state;
  const states = new Map([[progress(start), start]]);
  const next = new Map<string, Set<string>>();
  const queue = [start];
  for (let s = queue.pop(); s; s = queue.pop()) {
    const key = progress(s);
    // `denied` erklärt nur, warum `if` nicht gilt. Es darf nichts sperren, was `if` erlaubt.
    for (const p of engine.content.panels) for (const who of s.unlocked) {
      const at = { ...s, active: who, pos: { ...s.pos, [who]: { ...s.pos[who], room: p.room } } };
      if (!at.flags[p.done] && engine.holds(at, p.if) && p.denied?.some((d) => engine.holds(at, d.if))) gesperrt.add(p.id);
    }
    const out = new Set<string>();
    next.set(key, out);
    for (const [, to] of successors(engine, s)) {
      const k = progress(to);
      if (k === key) continue;
      out.add(k);
      if (!states.has(k)) {
        states.set(k, to);
        queue.push(to);
      }
    }
  }
  const good = new Set([...states].filter(([, s]) => s.flags[engine.content.end]).map(([k]) => k));
  for (let grew = true; grew; ) {
    grew = false;
    for (const [k, outs] of next) if (!good.has(k) && [...outs].some((o) => good.has(o))) { good.add(k); grew = true; }
  }
  return { states: states.size, stuck: [...states.keys()].filter((k) => !good.has(k)), gesperrt: [...gesperrt] };
}
