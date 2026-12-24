import { describe, expect, it } from 'vitest';
import { chapter1 as c } from '../../src/content/chapter1';
import { inside } from '../../src/core/nav';
import { CHARS, type Condition, type Effect, type Line } from '../../src/core/types';

const rooms = new Set(c.rooms.map((r) => r.id));
const items = new Set(c.items.map((i) => i.id));
const actors = new Set(c.actors.map((a) => a.id));
const spots = c.rooms.flatMap((r) => r.hotspots.map((h) => h.id));
const targets = new Set([...spots, ...items, ...CHARS]);
const panels = new Set(c.panels.map((p) => p.id));

const effects: Effect[] = [...c.rules, ...c.panels, ...c.triggers, ...c.dialogues.flatMap((d) => d.topics)].flatMap((x) => x.effects ?? []);
const setFlags = new Set([...effects.flatMap((e) => ('set' in e ? [e.set] : [])), ...c.panels.map((p) => p.done)]);

function flagsIn(x: Condition | undefined): string[] {
  if (!x) return [];
  if (typeof x === 'string') return [x.replace('!', '')];
  if ('all' in x) return x.all.flatMap(flagsIn);
  if ('any' in x) return x.any.flatMap(flagsIn);
  return [];
}

describe('Kapiteldaten', () => {
  it('hat eindeutige IDs', () => {
    const lists = [spots, [...c.rules.map((r) => r.id)], c.dialogues.flatMap((d) => d.topics.map((t) => t.id)), c.hints.map((h) => h.id), c.goals.map((g) => g.id), c.triggers.map((t) => t.id)];
    for (const l of lists) expect(l.filter((x, i) => l.indexOf(x) !== i)).toEqual([]);
  });

  it('verweist nur auf Vorhandenes', () => {
    const missing: string[] = [];
    for (const r of c.rules) {
      if (!targets.has(r.on)) missing.push(`${r.id}: ${r.on}`);
      if (r.item && !items.has(r.item)) missing.push(`${r.id}: ${r.item}`);
      if (r.panel && !panels.has(r.panel)) missing.push(`${r.id}: ${r.panel}`);
    }
    for (const r of c.reactions) if (!targets.has(r.on) || !items.has(r.item)) missing.push(`${r.item}+${r.on}`);
    for (const e of effects) {
      if ('gain' in e && !items.has(e.gain)) missing.push(e.gain);
      if ('lose' in e && !items.has(e.lose)) missing.push(e.lose);
      if ('goto' in e && !rooms.has(e.goto)) missing.push(e.goto);
      if ('discover' in e && !rooms.has(e.discover)) missing.push(e.discover);
    }
    for (const p of c.panels) {
      if (!rooms.has(p.room)) missing.push(p.room);
      for (const f of p.fields) if (!f.options.some((o) => o.id === p.solution[f.id])) missing.push(`${p.id}.${f.id}`);
    }
    for (const h of c.rooms.flatMap((r) => r.hotspots)) if (h.exit && !rooms.has(h.exit.to)) missing.push(h.exit.to);
    expect(missing).toEqual([]);
  });

  it('fragt nur Flags ab, die auch gesetzt werden', () => {
    const asked = [
      ...[...c.rules, ...c.panels, ...c.triggers, ...c.hints, ...c.goals, ...c.dialogues.flatMap((d) => d.topics)].flatMap((x) => flagsIn(x.if)),
      ...c.panels.flatMap((p) => (p.denied ?? []).flatMap((d) => flagsIn(d.if))),
      ...c.rooms.flatMap((r) => r.hotspots).flatMap((h) => [...flagsIn(h.if), ...flagsIn(h.exit?.if)]),
      ...[...c.hints, ...c.goals].map((x) => x.until),
      ...c.dialogues.flatMap((d) => d.topics.flatMap((t) => (t.until ? [t.until] : []))),
      ...c.insights.map((i) => i.flag),
    ];
    expect([...new Set(asked)].filter((f) => !setFlags.has(f))).toEqual([]);
  });

  it('kennt jede sprechende Person', () => {
    const all: Line[] = [
      ...c.intro,
      ...[...c.rules, ...c.panels, ...c.triggers, ...c.dialogues.flatMap((d) => d.topics)].flatMap((x) => x.lines ?? []),
      ...c.dialogues.flatMap((d) => [...d.greet, ...(d.again ?? [])]),
      ...c.panels.flatMap((p) => [...p.otherwise, ...p.wrong.flatMap((w) => w.lines), ...(p.denied ?? []).flatMap((d) => d.lines)]),
    ];
    const unknown = all.filter((l) => typeof l !== 'string' && l[0] !== '' && l[0] !== 'ich' && !actors.has(l[0]));
    expect(unknown).toEqual([]);
    expect(all.filter((l) => (typeof l === 'string' ? l : l[1]).trim() === '')).toEqual([]);
  });

  it('stellt jeden Standpunkt auf begehbaren Boden', () => {
    const off: string[] = [];
    for (const r of c.rooms) {
      for (const h of r.hotspots) {
        if (!inside(r.walk, h.at)) off.push(`${r.id}.${h.id}`);
        if (h.exit && !inside(c.rooms.find((x) => x.id === h.exit!.to)!.walk, h.exit.at)) off.push(`${h.id} → ${h.exit.to}`);
        const [x, y, w, hh] = h.rect;
        if (x < 0 || y < 0 || x + w > 1.0001 || y + hh > 1.0001) off.push(`${h.id} ragt hinaus`);
      }
      for (const who of CHARS) if (!inside(r.walk, r.spawn[who])) off.push(`${r.id}.spawn.${who}`);
    }
    expect(off).toEqual([]);
  });

  it('gibt jedem Objekt eine Beschreibung und jeder offenen Kette drei Hinweise', () => {
    const looked = new Set(c.rules.filter((r) => r.verb === 'ansehen').map((r) => r.on));
    const silent = c.rooms.flatMap((r) => r.hotspots).filter((h) => !h.look && !looked.has(h.id));
    expect(silent.map((h) => h.id)).toEqual([]);
    for (const h of c.hints) expect(new Set(h.stages).size).toBe(3);
  });
});
