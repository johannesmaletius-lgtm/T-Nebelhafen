// Vollständige Suche über Regeln, Themen, Panels und Türen eines Kapitels.
// Dinge ohne festen Besitzer wandern dabei zur Figur, die sie braucht, wenn sich beide treffen können. Die Übergabe selbst prüft der Zufallstest.
import type { Engine } from '../../src/core/engine';
import { CHARS, type Action, type CharId, type GameState, type Mode } from '../../src/core/types';

/** Dinge, die jede Figur in die Hand bekommen kann: frei aufgehoben oder im Inventar kombiniert. */
const loose = (engine: Engine) => {
  const { items, rules, triggers, panels, dialogues } = engine.content;
  const ids = new Set(items.map((i) => i.id));
  const effects = [...rules, ...triggers, ...panels, ...dialogues.flatMap((d) => d.topics)].flatMap((x) => x.effects ?? []);
  return new Set([
    ...effects.flatMap((e) => ('gain' in e && !e.who ? [e.gain] : [])),
    ...rules.flatMap((r) => (r.item && ids.has(r.on) ? [r.on, r.item] : [])),
  ]);
};

/** Räume, die eine Figur jetzt durch Türen erreicht. */
const reach = (engine: Engine, s: GameState, who: CharId) => {
  const rooms = new Set<string>();
  const todo = [engine.dispatch(s, { t: 'switch', who }).state];
  for (let at = todo.pop(); at; at = todo.pop()) {
    if (rooms.has(at.pos[who].room)) continue;
    rooms.add(at.pos[who].room);
    for (const h of engine.hotspots(at)) if (h.exit) todo.push(engine.dispatch(at, { t: 'verb', verb: 'benutzen', on: h.id }).state);
  }
  return rooms;
};

/** Gibt `who` alles, was die anderen beim Treffen übergeben könnten. */
const pooled = (engine: Engine, s: GameState, who: CharId, share: Set<string>): GameState => {
  const wants = (i: string) => share.has(i) && !engine.content.rules.some((r) => r.verb === 'geben' && r.on === who && r.item === i);
  const inv = { ...s.inv };
  let mine: Set<string> | undefined;
  for (const c of s.unlocked) {
    const moved = c === who ? [] : inv[c].filter(wants);
    if (!moved.length) continue;
    mine ??= reach(engine, s, who);
    if (![...reach(engine, s, c)].some((r) => mine!.has(r))) continue;
    inv[c] = inv[c].filter((i) => !moved.includes(i));
    inv[who] = [...inv[who], ...moved];
  }
  return { ...s, inv };
};

/** Auslöser, die nur etwas erzählen und die niemand abfragt, vervielfachen sonst bloß die Zustände. */
const tales = (engine: Engine) => {
  const { triggers, ...rest } = engine.content;
  const asked = JSON.stringify([rest, triggers.map((t) => t.if)]);
  return new Set(triggers.filter((t) => !t.effects?.length && !asked.includes(`t_${t.id}`)).map((t) => `t_${t.id}`));
};

const progressOf = (skip: Set<string>, share: Set<string>) => (s: GameState) =>
  JSON.stringify([Object.keys(s.flags).filter((f) => !f.startsWith('~') && !skip.has(f)).sort(), CHARS.map((c) => s.inv[c].filter((i) => !share.has(i)).sort()), CHARS.flatMap((c) => s.inv[c].filter((i) => share.has(i))).sort(), s.unlocked.length, [...s.discovered].sort()]);

/** Hat die Handlung nichts verändert, was den Fortschritt ausmacht? Spart den teuren Schlüssel, denn das trifft auf die meisten Handlungen zu. */
const same = (a: GameState, b: GameState) => {
  if (a.unlocked.length !== b.unlocked.length || a.discovered.length !== b.discovered.length) return false;
  for (const c of CHARS) if (a.inv[c].length !== b.inv[c].length || a.inv[c].some((i) => !b.inv[c].includes(i))) return false;
  let n = 0;
  for (const f in a.flags) { if (!(f in b.flags)) return false; n++; }
  for (const _ in b.flags) n--;
  return n === 0;
};

function* answers(engine: Engine, panel: string): Generator<Record<string, string>> {
  const p = engine.panels.get(panel)!;
  yield p.solution;
  for (const f of p.fields) for (const o of f.options) yield { ...p.solution, [f.id]: o.id };
}

function* successors(engine: Engine, s: GameState, share: Set<string>): Generator<[Action, GameState]> {
  for (const who of s.unlocked) {
    const me = engine.dispatch(pooled(engine, s, who, share), { t: 'switch', who }).state;
    const visited = new Set([me.pos[who].room]);
    const todo = [me];
    for (let at = todo.pop(); at; at = todo.pop()) {
      const here = new Set(engine.hotspots(at).map((h) => h.id));
      const acts = new Map<string, Action>();
      for (const rule of engine.content.rules) {
        if (!here.has(rule.on) && !at.inv[who].includes(rule.on)) continue;
        if (rule.item && !at.inv[who].includes(rule.item)) continue;
        acts.set(`${rule.verb} ${rule.on} ${rule.item ?? ''}`, { t: 'verb', verb: rule.verb, on: rule.on, ...(rule.item ? { item: rule.item } : {}) });
      }
      for (const d of engine.content.dialogues) for (const t of engine.topics(at, d.npc)) acts.set(`? ${d.npc} ${t.id}`, { t: 'topic', npc: d.npc, topic: t.id });
      for (const p of engine.content.panels) if (p.room === at.pos[who].room) for (const answer of answers(engine, p.id)) acts.set(`= ${p.id} ${Object.values(answer).join('|')}`, { t: 'panel', panel: p.id, answer });
      for (const a of acts.values()) {
        const to = engine.dispatch(at, a).state;
        if (!same(at, to)) yield [a, to];
      }
      for (const h of engine.hotspots(at)) {
        if (!h.exit) continue;
        const a: Action = { t: 'verb', verb: 'benutzen', on: h.id };
        const to = engine.dispatch(at, a).state;
        const room = to.pos[who].room;
        if (!same(at, to)) yield [a, to];
        if (!visited.has(room)) {
          visited.add(room);
          todo.push(to);
        }
      }
    }
  }
}

/** Zählt alle erreichbaren Zustände und nennt die, aus denen kein Weg zum Ende führt. */
export function suche(engine: Engine, mode: Mode): { states: number; stuck: string[] } {
  const start = engine.newGame(mode).state;
  const share = loose(engine);
  const progress = progressOf(tales(engine), share);
  const states = new Map([[progress(start), start]]);
  const next = new Map<string, Set<string>>();
  const queue = [start];
  for (let s = queue.pop(); s; s = queue.pop()) {
    const key = progress(s);
    const out = new Set<string>();
    next.set(key, out);
    for (const [, to] of successors(engine, s, share)) {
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
  return { states: states.size, stuck: [...states.keys()].filter((k) => !good.has(k)) };
}
