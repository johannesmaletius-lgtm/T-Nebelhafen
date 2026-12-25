import { describe, expect, it } from 'vitest';
import { chapter } from '../../src/chapters/k6';
import { Engine } from '../../src/core/engine';
import { parse, serialize } from '../../src/core/save';
import { CHARS, type Action, type CharId, type GameState, type Mode } from '../../src/core/types';
import { Player, rng, run, type Step } from './helpers';

const content = chapter.content;
const engine = new Engine(content);
const modes: Mode[] = ['standard', 'entspannt'];
const neu = (mode: Mode = 'standard') => new Player(mode, undefined, engine);

const start: Step[] = [
  ['p_adresse', (p) => p.as('bodo').go('funkwerkstatt').verb('ansehen', 'wandkarte')],
  ['P', (p) => p.go('k6-flat').topic('edda', 'ed_start')],
];
const kA: Step[] = [
  ['a_zeit', (p) => p.as('ada').go('funkwerkstatt').panel('vergleich')],
  ['a_bank', (p) => p.go('k6-flat').topic('edda', 'ed_bank')],
  ['A', (p) => p.as('ada').go('k6-flat').panel('abtest')],
];
const kB: Step[] = [
  ['b_fach', (p) => p.as('bodo').go('k6-relay').panel('register')],
  ['B', (p) => p.as('mara').go('k6-relay').panel('folge')],
];
const kC: Step[] = [
  ['c_vermerk', (p) => p.as('bodo').go('k6-flat').topic('edda', 'ed_vermerk')],
  ['c_zettel', (p) => p.bring('k6-vermerk', 'bodo').as('bodo').go('k2-foyer').verb('geben', 'rux', 'k6-vermerk')],
  ['c_schein', (p) => p.bring('nachweis', 'bodo').as('bodo').go('k2-foyer').verb('geben', 'rux', 'nachweis')],
  ['c_uhr', (p) => p.as('ada').go('k2-foyer').panel('uhren')],
  ['C', (p) => p.as('mara').go('k5-uhrenboden').panel('schilder')],
];
const schluss: Step[] = [
  ['S', (p) => p.go('k6-flat').panel('befund')],
  ['E', (p) => p.as('bodo').go('k6-flat').panel('vermerk')],
];
const ende = (p: Player, order: Step[][] = [kA, kB, kC], after?: (p: Player) => void) => run(p, [...start, ...order.flat(), ...schluss], after);

describe('Kapitel 6', () => {
  for (const mode of modes) {
    it(`${mode}: alle sechs Reihenfolgen führen zum Ende`, () => {
      for (const order of [[kA, kB, kC], [kA, kC, kB], [kB, kA, kC], [kB, kC, kA], [kC, kA, kB], [kC, kB, kA]]) expect(ende(neu(mode), order).last.ended).toBe(true);
    });

    it(`${mode}: verschränkt, mit Speichern und Laden nach jedem Schritt`, () => {
      const mix: Step[] = [];
      for (let i = 0; i < 5; i++) for (const k of [kC, kA, kB]) if (k[i]) mix.push(k[i]!);
      const p = ende(neu(mode), [mix], (x) => {
        const back = parse(content, serialize(content, x.state));
        expect(back).toEqual(x.state);
        x.state = back!;
      });
      expect(p.has('E')).toBe(true);
    });
  }

  it('beginnt zu dritt in der Funkwerkstatt mit dem vereinbarten Inventar', () => {
    const { state } = neu();
    expect(state.inv).toEqual({ mara: ['paket'], bodo: ['nachweis'], ada: ['kassette'] });
    for (const c of CHARS) expect(state.pos[c].room).toBe('funkwerkstatt');
  });

  it('gibt auf jede falsche Antwort eine Rückmeldung und keinen Fortschritt', () => {
    const vor: Record<string, [Step[], CharId, string]> = {
      vergleich: [start, 'ada', 'funkwerkstatt'],
      abtest: [[...start, ...kA.slice(0, 2)], 'ada', 'k6-flat'],
      register: [start, 'bodo', 'k6-relay'],
      folge: [[...start, kB[0]!], 'mara', 'k6-relay'],
      uhren: [[...start, ...kC.slice(0, 3)], 'ada', 'k2-foyer'],
      schilder: [[...start, ...kC.slice(0, 4)], 'mara', 'k5-uhrenboden'],
      befund: [[...start, ...kA, ...kB, ...kC], 'mara', 'k6-flat'],
      vermerk: [[...start, ...kA, ...kB, ...kC, schluss[0]!], 'bodo', 'k6-flat'],
    };
    expect(Object.keys(vor).sort()).toEqual([...engine.panels.keys()].sort());
    for (const [id, [steps, who, room]] of Object.entries(vor)) {
      const p = run(neu(), steps);
      p.as(who).go(room);
      const panel = engine.panels.get(id)!;
      for (const f of panel.fields) for (const o of f.options) {
        if (o.id === panel.solution[f.id]) continue;
        const flags = JSON.stringify(p.state.flags);
        p.panel(id, { ...panel.solution, [f.id]: o.id });
        expect(p.last.panel, `${id} ${f.id}=${o.id}`).toBe(id);
        expect(p.last.beats.length, `${id} ${f.id}=${o.id}`).toBeGreaterThan(0);
        expect(JSON.stringify(p.state.flags)).toBe(flags);
      }
      p.panel(id);
      expect(p.has(panel.done), id).toBe(true);
    }
  });

  it('nennt der falschen Figur immer die richtige', () => {
    const p = run(neu(), start);
    const faelle: [CharId, string, string, RegExp][] = [
      ['mara', 'funkwerkstatt', 'vergleich', /Ada/], ['bodo', 'funkwerkstatt', 'vergleich', /Ada/],
      ['mara', 'k6-flat', 'abtest', /Ada/], ['ada', 'k6-relay', 'register', /Bodo/], ['ada', 'k6-relay', 'folge', /Mara/],
      ['mara', 'k6-flat', 'vermerk', /Bodo/],
    ];
    for (const [who, room, panel, name] of faelle) {
      p.as(who).go(room).panel(panel);
      expect(p.last.panel).toBeUndefined();
      expect(p.last.beats.map((b) => b.text).join(' '), `${who} ${panel}`).toMatch(name);
    }
  });

  it('lässt erst mit Vermerk, Nachweis und echten Uhrzeiten auf den Uhrenboden', () => {
    const p = run(neu(), start);
    const oben = () => p.as('mara').go('k2-foyer').verb('benutzen', 'treppe').state.pos.mara.room === 'k5-uhrenboden';
    for (const [flag, step] of kC.slice(0, 4)) {
      expect(oben(), flag).toBe(false);
      step(p);
      expect(p.has(flag)).toBe(true);
    }
    expect(oben()).toBe(true);
    expect(p.owner('k6-vermerk')).toBeUndefined();
    expect(p.owner('nachweis')).toBe('bodo');
  });

  it('stellt die Uhr noch nicht richtig und lässt das Paket zu', () => {
    const p = ende(neu());
    p.as('mara').verb('oeffnen', 'paket');
    expect(p.owner('paket')).toBe('mara');
    p.go('k5-uhrenboden').verb('benutzen', 'uhrwerk').verb('benutzen', 'blaetter').verb('nehmen', 'werkbank');
    expect(p.last.applied).toEqual(['bank_nehmen']);
    expect(engine.panels.get('vermerk')!.solution.weiter).toBe('akten');
  });

  it('lässt aus jedem Zufallszustand mit Übergaben, Fehlern und Moduswechsel das Ende zu', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const r = rng(seed);
      const pick = <T,>(l: readonly T[]) => l[Math.floor(r() * l.length)]!;
      const p = neu(pick(modes));
      if (seed % 2) run(p, [...start, ...kC, ...kB, ...kA].slice(0, Math.floor(r() * 12)));
      let flags = 0;
      for (let i = 0; i < 220; i++) {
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
  if (x < 0.2) return { t: 'travel', to: pick(s.discovered) };
  if (x < 0.22) return { t: 'mode', mode: pick(modes) };
  if (x < 0.24) return { t: 'hint', hint: pick(content.hints).id };
  if (x < 0.36 && people.length && inv.length) return { t: 'verb', verb: 'geben', on: pick(people), item: pick(inv) };
  if (x < 0.5 && inv.length) return { t: 'verb', verb: pick(['benutzen', 'geben'] as const), on: pick([...spots, ...inv]), item: pick(inv) };
  if (x < 0.55 && inv.length) return { t: 'verb', verb: pick(['ansehen', 'oeffnen'] as const), on: pick(inv) };
  if (x < 0.7) {
    const d = pick(content.dialogues);
    const t = engine.topics(s, d.npc);
    if (t.length) return { t: 'topic', npc: d.npc, topic: pick(t).id };
  }
  if (x < 0.78) {
    const p = pick(content.panels);
    return { t: 'panel', panel: p.id, answer: r() < 0.4 ? p.solution : Object.fromEntries(p.fields.map((f) => [f.id, pick(f.options).id])) };
  }
  return { t: 'verb', verb: pick(['ansehen', 'nehmen', 'benutzen', 'reden', 'oeffnen'] as const), on: pick(spots) };
}
