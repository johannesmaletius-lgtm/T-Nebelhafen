import { describe, expect, it } from 'vitest';
import { chapter } from '../../src/chapters/k8';
import { Engine } from '../../src/core/engine';
import { parse, serialize } from '../../src/core/save';
import { CHARS, type Action, type CharId, type GameState, type Mode } from '../../src/core/types';
import { Player, rng, run, type Step } from './helpers';

const content = chapter.content;
const engine = new Engine(content);
const modes: Mode[] = ['standard', 'entspannt'];
const neu = (mode: Mode = 'standard') => new Player(mode, undefined, engine);
const GAZETTE = 'k8-gazette';
const PLATZ = 'k5-hafenplatz';
const AMT = 'k5-fundbuero';
const CAFE = 'k8-cafe';

const A: Step[] = [
  ['a_board', (p) => p.as('bodo').go(GAZETTE).verb('ansehen', 'board')],
  ['A1', (p) => p.go(GAZETTE).verb('ansehen', 'board').panel('claims')],
  ['a_tape', (p) => p.bring('kassette', 'ada').as('ada').go(GAZETTE).verb('geben', 'ruth', 'kassette')],
  ['A', (p) => p.as('ada').go(GAZETTE).topic('ruth', 'ru_explain').panel('message')],
];
const B: Step[] = [
  ['b_notes', (p) => p.as('mara').go(GAZETTE).topic('ruth', 'ru_notes')],
  ['b_matthes', (p) => p.as('bodo').go(PLATZ).topic('matthes', 'mt_quote')],
  ['b_schenk', (p) => p.as('bodo').go(CAFE).topic('schenk', 'sk_leading').topic('schenk', 'sk_open')],
  ['b_boysen', (p) => p.as('bodo').go(PLATZ).topic('boysen', 'by_quote')],
  ['B', (p) => p.as('bodo').go(GAZETTE).verb('geben', 'ruth', 'k8-notes').panel('quotes')],
];
const C: Step[] = [
  ['c_call', (p) => p.as('ada').go(PLATZ).topic('quast', 'qu_notice')],
  ['C1', (p) => p.as('mara').go(AMT).topic('tidemann', 'tm_entry').panel('receipt')],
  ['C', (p) => p.bring('k8-extract', 'mara').as('mara').go(GAZETTE).verb('geben', 'ruth', 'k8-extract').panel('evidence')],
];
const END: Step[] = [
  ['P', (p) => p.go(GAZETTE).verb('ansehen', 'press').panel('schedule')],
  ['D', (p) => p.as('bodo').go(GAZETTE).verb('ansehen', 'lift').panel('proof')],
  ['s_read', (p) => p.bring('k8-proof', 'bodo').as('bodo').go(PLATZ).verb('geben', 'sommer', 'k8-proof')],
  ['E', (p) => p.go(PLATZ).topic('sommer', 'so_order').panel('agenda')],
];
const ende = (p: Player, order: Step[][] = [A, B, C], after?: (p: Player) => void) => run(p, [...order.flat(), ...END], after);

/** Where each panel is solved, by whom, and what has to have happened before. */
const PANELS: Record<string, { room: string; who: CharId; before: Step[] }> = {
  claims: { room: GAZETTE, who: 'mara', before: A.slice(0, 1) },
  message: { room: GAZETTE, who: 'ada', before: A.slice(0, 3) },
  quotes: { room: GAZETTE, who: 'bodo', before: B.slice(0, 4) },
  receipt: { room: AMT, who: 'mara', before: C.slice(0, 1) },
  evidence: { room: GAZETTE, who: 'mara', before: C.slice(0, 2) },
  schedule: { room: GAZETTE, who: 'ada', before: [...A, ...B, ...C] },
  proof: { room: GAZETTE, who: 'bodo', before: [...A, ...B, ...C, END[0]!] },
  agenda: { room: PLATZ, who: 'mara', before: [...A, ...B, ...C, ...END.slice(0, 3)] },
};

describe('Kapitel 8', () => {
  for (const mode of modes) {
    it(`${mode}: alle sechs Reihenfolgen führen zum Ende`, () => {
      for (const order of [[A, B, C], [A, C, B], [B, A, C], [B, C, A], [C, A, B], [C, B, A]]) expect(ende(neu(mode), order).last.ended).toBe(true);
    });

    it(`${mode}: verschränkt, mit Speichern und Laden nach jedem Schritt`, () => {
      const mix: Step[] = [];
      for (let i = 0; i < 5; i++) for (const k of [C, A, B]) if (k[i]) mix.push(k[i]!);
      const p = ende(neu(mode), [mix], (x) => {
        const back = parse(content, serialize(content, x.state));
        expect(back).toEqual(x.state);
        x.state = back!;
      });
      expect(p.has('E')).toBe(true);
    });
  }

  it('beginnt mit dem vereinbarten Inventar', () => {
    expect(neu().state.inv).toEqual({ mara: ['paket'], bodo: ['nachweis'], ada: ['kassette'] });
  });

  it('lässt das Paket verschlossen und bei Mara, vom ersten Bild bis zum Ende', () => {
    const p = ende(neu(), [C, B, A], (x) => {
      expect(x.owner('paket')).toBe('mara');
    });
    p.as('mara').verb('geben', 'bodo', 'paket').verb('geben', 'ada', 'paket').verb('geben', 'sommer', 'paket').verb('oeffnen', 'paket');
    expect(p.owner('paket')).toBe('mara');
  });

  it('gibt auf jede falsche Antwort eine eigene Rückmeldung und keinen Fortschritt', () => {
    expect(Object.keys(PANELS).sort()).toEqual(content.panels.map((p) => p.id).sort());
    for (const [id, { room, who, before }] of Object.entries(PANELS)) {
      const p = run(neu(), before);
      const panel = engine.panels.get(id)!;
      p.as(who).go(room);
      for (const f of panel.fields) for (const o of f.options) {
        if (o.id === panel.solution[f.id]) continue;
        const flags = JSON.stringify(p.state.flags);
        p.panel(id, { ...panel.solution, [f.id]: o.id });
        expect(p.last.panel, `${id} ${f.id} ${o.id}`).toBe(id);
        expect(p.last.beats.length).toBeGreaterThan(0);
        // Beim Ordnen steht ein Schritt dann doppelt da: Das kann die Ansicht gar nicht abschicken.
        if (id !== 'agenda') expect(p.last.beats[0]!.text, `${id} ${f.id} ${o.id}`).not.toBe((panel.otherwise[0] as readonly string[])[1]);
        expect(JSON.stringify(p.state.flags)).toBe(flags);
      }
      p.panel(id);
      expect(p.has(panel.done), id).toBe(true);
    }
  });

  it('antwortet auf jede falsche Reihenfolge der Anhörung', () => {
    const p = run(neu(), PANELS.agenda!.before);
    const ids = ['authority', 'receipt', 'parcel', 'notice'];
    for (const a of ids) for (const b of ids) for (const c of ids) for (const d of ids) {
      if (new Set([a, b, c, d]).size < 4 || [a, b, c, d].join() === ids.join()) continue;
      p.panel('agenda', { p1: a, p2: b, p3: c, p4: d });
      expect(p.has('E')).toBe(false);
      expect(p.last.beats[0]!.who).toBe('sommer');
    }
  });

  it('sagt der falschen Figur, wer dran ist', () => {
    const wer: [string, CharId, RegExp][] = [['message', 'mara', /Ada/], ['quotes', 'ada', /Bodo/], ['receipt', 'ada', /Miss Fink/], ['evidence', 'bodo', /Mara/], ['proof', 'ada', /Bodo/]];
    for (const [id, who, name] of wer) {
      const { room, before } = PANELS[id]!;
      const p = run(neu(), before).as(who).go(room).panel(id);
      expect(p.has(engine.panels.get(id)!.done), id).toBe(false);
      expect(p.last.beats.map((b) => b.text).join(' '), id).toMatch(name);
    }
  });

  it('druckt erst, wenn alle drei Ketten fertig sind, und nennt jede fehlende', () => {
    for (const [order, word] of [[[B, C], /board/], [[A, C], /witnesses/], [[A, B], /closure notice/]] as const) {
      const p = run(neu(), order.flat()).go(GAZETTE).panel('schedule');
      expect(p.has('P')).toBe(false);
      expect(p.last.beats[0]!.text).toMatch(word);
    }
  });

  it('verrät nichts vor der Zeit', () => {
    const text = JSON.stringify([content, Object.values(chapter.docs).map((d) => d.html())]).toLowerCase();
    for (const w of ['pink', 'fifteen receipts', 'confess', 'unemployed', 'reinstated']) expect(text).not.toContain(w);
    // Kein deutscher Text im Kapitel.
    expect(text.match(/[äöüß„“].{0,30}/g) ?? []).toEqual([]);
  });

  it('gibt den letzten Satz Mara', () => {
    expect(ende(neu()).last.beats.at(-1)).toEqual({ who: 'mara', text: "Don't frighten it." });
  });

  it('lässt aus jedem Zufallszustand mit Übergaben, Fehlern und Moduswechsel das Ende zu', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const r = rng(seed);
      const pick = <T,>(l: readonly T[]) => l[Math.floor(r() * l.length)]!;
      const p = neu(pick(modes));
      let flags = 0;
      if (seed % 2) run(p, [...B, ...C, ...A, ...END].slice(0, Math.floor(r() * 15)));
      for (let i = 0; i < 220; i++) {
        p.act(zufall(p.state, pick, r));
        const owned = CHARS.flatMap((c) => p.state.inv[c]);
        expect(new Set(owned).size).toBe(owned.length);
        expect(p.owner('paket')).toBe('mara');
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
  if (x < 0.2) return { t: 'travel', to: pick(s.discovered) };
  if (x < 0.22) return { t: 'mode', mode: pick(modes) };
  if (x < 0.24) return { t: 'hint', hint: pick(content.hints).id };
  if (x < 0.38 && people.length && inv.length) return { t: 'verb', verb: 'geben', on: pick(people), item: pick(inv) };
  if (x < 0.52 && inv.length) return { t: 'verb', verb: pick(['benutzen', 'geben'] as const), on: pick([...spots, ...inv]), item: pick(inv) };
  if (x < 0.57 && inv.length) return { t: 'verb', verb: pick(['ansehen', 'oeffnen'] as const), on: pick(inv) };
  if (x < 0.7) {
    const t = engine.topics(s, pick(content.dialogues).npc);
    const d = content.dialogues.find((k) => k.topics.some((q) => q.id === t[0]?.id));
    if (d && t.length) return { t: 'topic', npc: d.npc, topic: pick(t).id };
  }
  if (x < 0.78) {
    const p = pick(content.panels);
    return { t: 'panel', panel: p.id, answer: r() < 0.4 ? p.solution : Object.fromEntries(p.fields.map((f) => [f.id, pick(f.options).id])) };
  }
  return { t: 'verb', verb: pick(['ansehen', 'nehmen', 'benutzen', 'reden', 'oeffnen'] as const), on: pick(spots) };
}
