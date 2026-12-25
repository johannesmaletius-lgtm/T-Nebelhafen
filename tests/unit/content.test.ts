import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { CHAPTERS } from '../../src/chapters';
import { Engine } from '../../src/core/engine';
import { inside } from '../../src/core/nav';
import { CHARS, type Condition, type Effect, type Line } from '../../src/core/types';
import { suche } from './suche';

function flagsIn(x: Condition | undefined): string[] {
  if (!x) return [];
  if (typeof x === 'string') return [x.replace('!', '')];
  if ('all' in x) return x.all.flatMap(flagsIn);
  if ('any' in x) return x.any.flatMap(flagsIn);
  return [];
}

describe.each(CHAPTERS.map((k) => ({ name: `Kapitel ${k.nr}`, k })))('$name', ({ k }) => {
  const c = k.content;
  const rooms = new Set(c.rooms.map((r) => r.id));
  const items = new Set(c.items.map((i) => i.id));
  const actors = new Set(c.actors.map((a) => a.id));
  const spots = c.rooms.flatMap((r) => r.hotspots.map((h) => h.id));
  const targets = new Set([...spots, ...items, ...CHARS]);
  const panels = new Set(c.panels.map((p) => p.id));

  const effects: Effect[] = [...c.rules, ...c.panels, ...c.triggers, ...c.dialogues.flatMap((d) => d.topics)].flatMap((x) => x.effects ?? []);
  const setFlags = new Set([...effects.flatMap((e) => ('set' in e ? [e.set] : [])), ...c.panels.map((p) => p.done)]);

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

  it('hat zu jedem Rätsel, Schriftstück und Bild etwas zu zeigen', () => {
    const missing = [
      ...c.panels.filter((p) => !k.views[p.id]).map((p) => `Ansicht ${p.id}`),
      ...c.rules.filter((r) => r.doc && !k.docs[r.doc]).map((r) => `Schriftstück ${r.doc}`),
      ...k.stage.props.filter((p) => !rooms.has(p.room)).map((p) => `Raum für ${p.key}`),
      ...[
        ...[...c.rooms.map((r) => r.plate), k.cover, k.end.plate].map((p) => `rooms/${p}.webp`),
        ...c.items.map((i) => `items/${i.id}.png`),
        ...k.stage.props.map((p) => `props/${p.key}.${p.svg ? 'svg' : 'png'}`),
      ].filter((f) => !existsSync(new URL(`../../public/art/${f}`, import.meta.url))),
    ];
    expect(missing).toEqual([]);
  });

  it('nimmt an einer Person „Use“ wie „Give“', () => {
    // Am Telefon tippt man Gegenstand und Person an. Das Spiel nennt das „Use“.
    const engine = new Engine(c);
    const wrong: string[] = [];
    let checked = 0;
    for (const r of c.rules.filter((x) => x.verb === 'geben' && x.item)) {
      const s = engine.newGame('standard').state;
      s.flags = {};
      s.unlocked = [...CHARS];
      const meet = (q: Condition | undefined): void => {
        if (q === undefined) return;
        if (typeof q === 'string') { if (!q.startsWith('!')) s.flags[q] = true; }
        else if ('all' in q) q.all.forEach(meet);
        else if ('any' in q) meet(q.any[0]);
        else if ('is' in q) s.active = q.is;
        else if ('mode' in q) s.mode = q.mode;
        else if ('has' in q) s.inv[q.who && q.who !== 'any' ? q.who : s.active].push(q.has);
      };
      const room = c.rooms.find((x) => x.hotspots.some((h) => h.id === r.on));
      meet(r.if);
      meet(room?.hotspots.find((h) => h.id === r.on)?.if);
      if (s.active === r.on) s.active = CHARS.find((x) => x !== r.on)!;
      for (const w of CHARS) {
        s.inv[w] = s.inv[w].filter((i) => i !== r.item);
        if (room) s.pos[w] = { room: room.id, x: 0.5, y: 0.9 };
      }
      s.inv[s.active].push(r.item!);
      const give = engine.dispatch(s, { t: 'verb', verb: 'geben', on: r.on, item: r.item });
      if (!give.applied.length && !give.beats.length) continue;
      checked++;
      if (c.rules.some((x) => x.verb === 'benutzen' && x.on === r.on && x.item === r.item)) continue;
      const use = engine.dispatch(s, { t: 'verb', verb: 'benutzen', on: r.on, item: r.item });
      if (JSON.stringify([use.applied, use.beats, use.panel]) !== JSON.stringify([give.applied, give.beats, give.panel])) wrong.push(r.id);
    }
    expect(checked).toBe(c.rules.filter((x) => x.verb === 'geben' && x.item).length);
    expect(wrong).toEqual([]);
  });

  it.each(['standard', 'entspannt'] as const)('%s: aus jedem erreichbaren Zustand ist das Ende erreichbar', (mode) => {
    const { states, stuck } = suche(new Engine(c), mode);
    console.info(`Kapitel ${k.nr}, ${mode}: ${states} Zustände geprüft`);
    expect(states).toBeGreaterThan(100);
    expect(stuck).toEqual([]);
  }, 60_000);
});

it('gibt jedem Kapitel eine eigene Nummer und Kennung', () => {
  expect(new Set(CHAPTERS.map((k) => k.nr)).size).toBe(CHAPTERS.length);
  expect(new Set(CHAPTERS.map((k) => k.content.id)).size).toBe(CHAPTERS.length);
});
