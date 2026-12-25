import { describe, expect, it } from 'vitest';
import { chapter } from '../../src/chapters/k7';
import { Engine } from '../../src/core/engine';
import { parse, serialize } from '../../src/core/save';
import { CHARS, type Action, type GameState, type Mode } from '../../src/core/types';
import { ARCHIVE_CARDS, checkArchive } from '../../src/puzzles/agency-model';
import { Player, rng, run, type Step } from './helpers';

const content = chapter.content;
const engine = new Engine(content);
const modes: Mode[] = ['standard', 'entspannt'];
const neu = (mode: Mode = 'standard') => new Player(mode, undefined, engine);

const FISH = 'k4-fischhalle', OFFICE = 'k7-dispatch', LOST = 'k5-fundbuero', PIER = 'k3-anleger';
const chainA: Step[] = [
  ['a_dockets', (p) => p.as('mara').go(FISH).topic('matthes', 'mt_dockets')],
  ['a_crate', (p) => p.as('mara').go(FISH).verb('ansehen', 'dockets').panel('crates')],
  ['a_ice', (p) => p.as('ada').go(FISH).verb('ansehen', 'tub')],
  ['a_invoice', (p) => p.as('mara').go(FISH).topic('matthes', 'mt_ice')],
  ['A', (p) => p.as('ada').go(FISH).verb('ansehen', 'dockets').panel('invoice')],
];
const chainB: Step[] = [
  ['b_letter', (p) => p.bring('nachweis', 'bodo').as('bodo').verb('ansehen', 'nachweis')],
  ['b_open', (p) => p.as('bodo').go(PIER).verb('benutzen', 'p_office')],
  ['b_told', (p) => p.as('bodo').go(OFFICE).topic('nissen', 'ns_winter')],
  ['b_log', (p) => p.as('ada').go(OFFICE).verb('ansehen', 'log78')],
  ['b_memory', (p) => p.as('bodo').go(OFFICE).topic('nissen', 'ns_statement').panel('memory')],
  ['b_memos', (p) => p.as('mara').go(OFFICE).verb('ansehen', 'memos')],
  ['b_board', (p) => p.as('bodo').go(OFFICE).verb('benutzen', 'do_desk').panel('archive')],
  ['B', (p) => p.as('ada').go(OFFICE).verb('ansehen', 'do_wheel').panel('years')],
];
const chainC: Step[] = [
  ['c_rule', (p) => p.as('mara').go(LOST).topic('tidemann', 'tm_rule')],
  ['c_match', (p) => p.as('mara').go(LOST).verb('ansehen', 'forms').panel('copies')],
  ['c_yellow', (p) => p.as('mara').go(FISH).topic('matthes', 'mt_yellow')],
  ['c_mark', (p) => p.bring('k7-yellow', 'ada').as('ada').go(LOST).verb('benutzen', 'forms', 'k7-yellow').panel('mark')],
  ['C', (p) => p.as('bodo').go(PIER).topic('boysen', 'by_copies')],
];
const ending: Step[] = [
  ['s_da', (p) => p.go(LOST)],
  ['d_finding', (p) => p.as('bodo').go(LOST).verb('ansehen', 'forms').panel('finding')],
  ['E', (p) => p.as('mara').go(LOST).topic('tidemann', 'tm_gazette')],
];
const all = (order = [chainA, chainB, chainC]) => [...order.flat(), ...ending];
const finish = (p: Player, order?: Step[][], after?: (p: Player) => void) => run(p, all(order), after);

describe('Kapitel 7', () => {
  for (const mode of modes) {
    it(`${mode}: alle sechs Reihenfolgen führen zum Ende`, () => {
      const [a, b, c] = [chainA, chainB, chainC];
      for (const order of [[a, b, c], [a, c, b], [b, a, c], [b, c, a], [c, a, b], [c, b, a]]) expect(finish(neu(mode), order).last.ended).toBe(true);
    });

    it(`${mode}: verschränkt, mit Speichern und Laden nach jedem Schritt`, () => {
      const mix: Step[] = [];
      for (let i = 0; i < 8; i++) for (const k of [chainC, chainB, chainA]) if (k[i]) mix.push(k[i]!);
      const p = finish(neu(mode), [mix], (x) => {
        const back = parse(content, serialize(content, x.state));
        expect(back).toEqual(x.state);
        x.state = back!;
      });
      expect(p.has('E')).toBe(true);
    });
  }

  it('beginnt zu dritt in der Fischhalle mit dem vereinbarten Inventar', () => {
    const s = neu().state;
    expect(s.inv).toEqual({ mara: ['paket'], bodo: ['nachweis'], ada: ['kassette'] });
    for (const c of CHARS) expect(s.pos[c].room).toBe(FISH);
  });

  it('lässt das Paket bis zum Schluss zu und bei Mara', () => {
    const p = neu();
    const push = () => p.as('mara').verb('oeffnen', 'paket').verb('geben', 'bodo', 'paket').verb('geben', 'ada', 'paket');
    push();
    finish(p, undefined, push);
    expect(p.owner('paket')).toBe('mara');
  });

  it('verrät weder den Inhalt des Pakets noch einen Schuldigen', () => {
    const text = JSON.stringify([content, Object.values(chapter.docs).map((d) => d.html())]);
    expect(text).not.toMatch(/Quast|unemployed|reinstat/i);
    // Pink copies are known to exist on the ship. Nobody links them to the parcel.
    for (const line of text.match(/"[^"]*parcel[^"]*"/gi) ?? []) expect(line).not.toMatch(/pink|cop(y|ies)|receipt/i);
  });

  it('öffnet das Dispatch Office nur für Bodo mit der Fallnummer', () => {
    const p = neu();
    p.as('bodo').go(PIER).verb('benutzen', 'p_office');
    expect(p.has('b_open')).toBe(false);
    p.verb('ansehen', 'nachweis').as('mara').go(PIER).verb('benutzen', 'p_office');
    expect(p.has('b_open')).toBe(false);
    expect(p.last.beats.map((b) => b.text).join()).toContain('Bodo');
    p.as('bodo').verb('benutzen', 'p_office');
    expect(p.has('b_open')).toBe(true);
    expect(p.state.discovered).toContain(OFFICE);
  });

  it('nennt der falschen Figur die richtige', () => {
    const p = run(neu(), [...chainA.slice(0, 2), ...chainC.slice(0, 2)]);
    p.as('bodo').go(FISH).topic('matthes', 'mt_yellow_no');
    expect(p.last.beats.some((b) => b.text.includes('Mara'))).toBe(true);
    p.verb('ansehen', 'tub');
    expect(p.last.beats.some((b) => b.text.includes('Ada'))).toBe(true);
    run(p, chainC.slice(0, 4));
    p.as('mara').go(PIER).topic('boysen', 'by_copies_no');
    expect(p.last.beats.some((b) => b.text.includes('Klee'))).toBe(true);
    run(p, [...chainA, ...chainB, ...chainC, ending[0]!]);
    p.as('ada').verb('ansehen', 'forms');
    expect(p.last.panel).toBeUndefined();
    expect(p.last.beats.some((b) => b.text.includes('Bodo'))).toBe(true);
  });

  it('gibt auf jede falsche Antwort eine Rückmeldung und keinen Fortschritt', () => {
    const p = neu();
    const before: Record<string, Step[]> = {
      crates: chainA.slice(0, 1), invoice: chainA.slice(0, 4), copies: chainC.slice(0, 1), mark: chainC.slice(0, 3),
      memory: chainB.slice(0, 4), archive: chainB.slice(0, 6), years: chainB.slice(0, 7), finding: [...chainA, ...chainB, ...chainC, ending[0]!],
    };
    for (const [id, steps] of Object.entries(before)) {
      run(p, steps);
      const panel = engine.panels.get(id)!;
      p.as(id === 'finding' ? 'bodo' : id === 'mark' ? 'mara' : 'ada').go(panel.room);
      let own = 0;
      for (const f of panel.fields) for (const o of f.options) {
        if (o.id === panel.solution[f.id]) continue;
        const flags = JSON.stringify(p.state.flags);
        p.panel(id, { ...panel.solution, [f.id]: o.id });
        expect(p.last.panel, `${id} ${o.id}`).toBe(id);
        expect(p.last.beats.length).toBeGreaterThan(0);
        expect(JSON.stringify(p.state.flags)).toBe(flags);
        if (p.last.beats[0]!.text !== (panel.otherwise[0] as string)) own++;
      }
      expect(own, id).toBeGreaterThanOrEqual(id === 'crates' || id === 'archive' ? 0 : 2);
      p.panel(id);
      expect(p.has(panel.done), id).toBe(true);
    }
    expect(Object.keys(before).sort()).toEqual(content.panels.map((x) => x.id).sort());
  });

  it('hat in den drei Kistenlisten genau eine gemeinsame Kiste', () => {
    const lists = engine.panels.get('crates')!.fields.map((f) => new Set(f.options.map((o) => o.label)));
    expect([...lists[0]!].filter((x) => lists.every((l) => l.has(x)))).toEqual(['17 · 1978']);
  });

  it('nimmt am Archivbrett beide gültigen Reihenfolgen an und kein Gerücht', () => {
    expect(checkArchive(['receipt', 'incident', 'recovery', 'notice', 'repeat'], 'unknown').solved).toBe(true);
    expect(checkArchive(['receipt', 'incident', 'notice', 'recovery', 'repeat'], 'unknown').solved).toBe(true);
    expect(checkArchive(['receipt', 'incident', 'notice', 'recovery', 'rumour'], 'unknown').solved).toBe(false);
    // Every card is backed by a document or by what Nissen says before the board opens.
    expect(ARCHIVE_CARDS.map((c) => c.id)).toEqual(['receipt', 'incident', 'recovery', 'notice', 'repeat', 'rumour']);
    expect(content.panels.find((x) => x.id === 'archive')!.if).toEqual({ all: ['b_memory', 'b_log', 'b_memos'] });
  });

  it('lässt aus jedem Zufallszustand mit Übergaben, Fehlern und Moduswechsel das Ende zu', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const r = rng(seed);
      const pick = <T,>(l: readonly T[]) => l[Math.floor(r() * l.length)]!;
      const p = neu(pick(modes));
      if (seed % 2) run(p, all().slice(0, Math.floor(r() * 21)));
      let flags = 0;
      for (let i = 0; i < 220; i++) {
        p.act(random(p.state, pick, r));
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

function random(s: GameState, pick: <T>(l: readonly T[]) => T, r: () => number): Action {
  const spots = engine.hotspots(s).map((h) => h.id);
  const inv = s.inv[s.active];
  const people = engine.company(s);
  const x = r();
  if (x < 0.1) return { t: 'switch', who: pick(s.unlocked) };
  if (x < 0.2) return { t: 'travel', to: pick(s.discovered) };
  if (x < 0.22) return { t: 'mode', mode: pick(modes) };
  if (x < 0.24) return { t: 'hint', hint: pick(content.hints).id };
  if (x < 0.38 && people.length && inv.length) return { t: 'verb', verb: 'geben', on: pick(people), item: pick(inv) };
  if (x < 0.5 && inv.length) return { t: 'verb', verb: pick(['benutzen', 'geben'] as const), on: pick([...spots, ...inv]), item: pick(inv) };
  if (x < 0.57 && inv.length) return { t: 'verb', verb: pick(['ansehen', 'oeffnen'] as const), on: pick(inv) };
  if (x < 0.72) {
    const d = pick(content.dialogues);
    const t = engine.topics(s, d.npc);
    if (t.length) return { t: 'topic', npc: d.npc, topic: pick(t).id };
  }
  if (x < 0.8) {
    const p = pick(content.panels);
    return { t: 'panel', panel: p.id, answer: r() < 0.4 ? p.solution : Object.fromEntries(p.fields.map((f) => [f.id, pick(f.options).id])) };
  }
  return { t: 'verb', verb: pick(['ansehen', 'nehmen', 'benutzen', 'reden', 'oeffnen'] as const), on: pick(spots) };
}
