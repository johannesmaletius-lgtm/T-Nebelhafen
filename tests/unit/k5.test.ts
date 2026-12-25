import { describe, expect, it } from 'vitest';
import { chapter } from '../../src/chapters/k5';
import { Engine } from '../../src/core/engine';
import { parse, serialize } from '../../src/core/save';
import { CHARS, type Action, type CharId, type GameState, type Mode } from '../../src/core/types';
import { Player, rng, run, type Step } from './helpers';

const content = chapter.content;
const engine = new Engine(content);
const modes: Mode[] = ['standard', 'entspannt'];
const neu = (mode: Mode = 'standard') => new Player(mode, undefined, engine);

const papers: Step = ['a_akten', (p) => p.as('bodo').go('personalamt').topic('juergens', 'jg_akten')];
const chainA: Step[] = [
  papers,
  ['a_papers', (p) => p.as('bodo').go('personalamt').topic('juergens', 'jg_zwei').panel('p5_papers')],
  ['a_blau', (p) => p.as('bodo').go('k2-foyer').topic('rux', 'rx_blau')],
  ['a_zeuge', (p) => p.as('bodo').go('k2-foyer').topic('rux', 'rx_aussage')],
];
/** Ada's comparison needs the copy that is only handed to Bodo. */
const chainB: Step[] = [
  papers,
  ['b_w19', (p) => p.as('ada').go('registratur').verb('benutzen', 'karussell').panel('p5_index')],
  ['b_rahmen', (p) => p.as('ada').go('personalamt').verb('nehmen', 'bild')],
  ['b_glas', (p) => {
    p.bring('k5-streifen', 'ada').bring('k5-rahmen', 'ada').as('ada').verb('benutzen', 'k5-streifen', 'k5-rahmen');
    p.go('registratur').verb('benutzen', 'leselampe', 'k5-glas');
  }],
  ['b_l1', (p) => p.bring('k5-w19', 'ada').as('ada').go('registratur').verb('benutzen', 'leselampe', 'k5-w19')],
  ['b_l2', (p) => p.bring('k5-r118', 'ada').as('ada').go('registratur').verb('benutzen', 'leselampe', 'k5-r118')],
  ['B', (p) => p.as('ada').go('registratur').panel('p5_light')],
];
const chainC: Step[] = [
  ['c_kopie', (p) => p.as('mara').go('fundbuero').topic('tidemann', 'tm_kopie')],
  ['c_kater', (p) => {
    p.as('mara').go('fundbuero');
    if (!p.owner('k5-plaid') && !p.owner('k5-decke')) p.verb('nehmen', 'sessel');
    if (p.owner('k5-plaid')) p.bring('k5-plaid', 'mara').as('mara').verb('benutzen', 'ofen', 'k5-plaid');
    p.bring('k5-decke', 'mara').as('mara').verb('benutzen', 'sessel', 'k5-decke');
  }],
  ['c_reg', (p) => p.as('mara').go('fundbuero').verb('benutzen', 'ausgang').panel('p5_register')],
  ['c_zeit', (p) => p.as('mara').go('personalamt').verb('benutzen', 'notizwand').panel('p5_order')],
  ['C', (p) => p.as('mara').go('registratur').verb('ansehen', 'mappe')],
];
const ending: Step[] = [
  ['d_tide', (p) => p.bring('k5-comparison', 'mara').as('mara').go('fundbuero').verb('geben', 'tidemann', 'k5-comparison')],
  ['d_juer', (p) => p.as('bodo').go('personalamt').bring('k5-comparison', 'bodo').as('bodo').verb('geben', 'juergens', 'k5-comparison')],
  ['D', (p) => p.as('bodo').go('personalamt').topic('juergens', 'jg_einspruch').panel('p5_bundle')],
  ['E', (p) => p.go('personalamt').verb('benutzen', 'telefon')],
];
const finish = (p: Player, order: Step[][] = [chainA, chainB, chainC], after?: (p: Player) => void) => run(p, [...order.flat(), ...ending], after);
const reload = (x: Player) => {
  const back = parse(content, serialize(content, x.state));
  expect(back).toEqual(x.state);
  x.state = back!;
};

describe('Chapter 5', () => {
  for (const mode of modes) {
    it(`${mode}: all six chain orders reach the end, saved and loaded after every step`, () => {
      const [a, b, c] = [chainA, chainB, chainC];
      for (const order of [[a, b, c], [a, c, b], [b, a, c], [b, c, a], [c, a, b], [c, b, a]]) expect(finish(neu(mode), order, reload).last.ended).toBe(true);
    });

    it(`${mode}: interleaved chains, both checks in the other order`, () => {
      const mix: Step[] = [];
      for (let i = 0; i < 7; i++) for (const k of [chainC, chainB, chainA]) if (k[i]) mix.push(k[i]!);
      const p = run(neu(mode), mix, reload);
      run(p, [ending[1]!, ending[0]!, ending[2]!, ending[3]!], reload);
      expect(p.last.ended).toBe(true);
    });
  }

  it('starts with the agreed inventory, everybody in the lobby', () => {
    const { inv, pos } = neu().state;
    expect(inv).toEqual({ mara: ['paket'], bodo: ['nachweis'], ada: ['kassette'] });
    expect(CHARS.map((c) => pos[c].room)).toEqual(['k2-foyer', 'k2-foyer', 'k2-foyer']);
  });

  it('keeps the parcel sealed and with Mara', () => {
    const p = neu().as('mara').verb('geben', 'bodo', 'paket').verb('geben', 'ada', 'paket').verb('oeffnen', 'paket');
    expect(p.owner('paket')).toBe('mara');
    finish(p);
    expect(p.owner('paket')).toBe('mara');
  });

  it('shows personnel papers to nobody but Bodo first', () => {
    for (const who of ['mara', 'ada'] as const) {
      const p = neu().as(who).go('personalamt').topic('juergens', 'jg_akten').topic('juergens', 'jg_fremd');
      expect(p.has('a_akten')).toBe(false);
      expect(p.verb('ansehen', 'r118').last.doc).toBeUndefined();
    }
  });

  it('needs Bodo’s copy and Ada’s original on the lamp, laid down in either order', () => {
    const p = run(neu(), chainB.slice(0, 4));
    p.as('bodo').go('registratur').verb('benutzen', 'leselampe', 'k5-r118');
    expect(p.has('b_l2')).toBe(true);
    p.as('ada').panel('p5_light');
    expect(p.has('B')).toBe(false);
    p.verb('benutzen', 'leselampe', 'k5-w19');
    expect(p.last.panel).toBe('p5_light');
    p.panel('p5_light');
    expect(p.has('B')).toBe(true);
    expect(CHARS.map((c) => p.state.pos[c].room)).toEqual(['registratur', 'registratur', 'registratur']);
  });

  it('has the comparison checked only after the register, and by both offices', () => {
    const p = run(neu(), chainB);
    p.as('ada').go('fundbuero').verb('geben', 'tidemann', 'k5-comparison').topic('tidemann', 'tm_pruefen').topic('tidemann', 'tm_erst');
    expect(p.has('d_tide')).toBe(false);
    run(p, chainC);
    p.as('ada').go('fundbuero').topic('tidemann', 'tm_pruefen');
    expect(p.has('d_tide')).toBe(true);
    // Mrs Jürgens rings for Bodo when he isn't there.
    p.as('bodo').go('k2-foyer').as('ada').go('personalamt').verb('geben', 'juergens', 'k5-comparison');
    expect(p.has('d_juer')).toBe(true);
    expect(p.state.pos.bodo.room).toBe('personalamt');
    expect(p.owner('k5-comparison')).toBe('ada');
    // The objection still waits for Bodo's own chain.
    p.as('bodo').panel('p5_bundle');
    expect(p.has('D')).toBe(false);
  });

  it('makes the pane of glass out of the frame and the strip, and keeps paper off the hot bulb', () => {
    const p = run(neu(), chainB.slice(0, 2));
    p.as('ada').go('registratur').verb('benutzen', 'leselampe', 'k5-w19');
    expect(p.has('b_l1')).toBe(false);
    expect(p.last.beats.at(-1)!.text).toContain('hot bulb');
    p.as('mara').go('personalamt').verb('nehmen', 'bild');
    expect(p.owner('k5-rahmen')).toBeUndefined();
    p.as('ada').go('personalamt').verb('nehmen', 'bild').verb('benutzen', 'k5-rahmen', 'k5-streifen');
    expect([p.owner('k5-glas'), p.owner('k5-rahmen'), p.owner('k5-streifen')]).toEqual(['ada', undefined, undefined]);
  });

  it('moves the cat only with a warm blanket, and frees the register', () => {
    const p = run(neu(), [chainC[0]!]);
    p.as('mara').go('fundbuero').verb('nehmen', 'kater').panel('p5_register');
    expect(p.has('c_reg')).toBe(false);
    p.verb('nehmen', 'sessel').verb('benutzen', 'sessel', 'k5-plaid');
    expect([p.has('c_kater'), p.owner('k5-plaid')]).toEqual([false, 'mara']);
    p.verb('benutzen', 'kater', 'k5-plaid').verb('benutzen', 'ofen', 'k5-plaid').verb('benutzen', 'sessel', 'k5-decke');
    expect(p.has('c_kater')).toBe(true);
    // Relaxed warms the blanket on the way.
    const q = run(neu('entspannt'), [chainC[0]!]);
    q.as('mara').go('fundbuero').verb('nehmen', 'sessel').verb('benutzen', 'sessel', 'k5-plaid');
    expect(q.has('c_kater')).toBe(true);
  });

  it('has at least three answers of its own for wrong uses of each new item', () => {
    for (const id of ['k5-streifen', 'k5-rahmen', 'k5-glas', 'k5-plaid', 'k5-decke']) expect(content.reactions.filter((r) => r.item === id).length, id).toBeGreaterThanOrEqual(3);
  });

  it('writes down only what Mr Rux saw', () => {
    const p = run(neu(), [chainA[2]!]);
    p.topic('rux', 'rx_brief').topic('rux', 'rx_intern');
    expect(p.has('a_zeuge')).toBe(false);
    p.topic('rux', 'rx_aussage');
    expect(p.has('a_zeuge')).toBe(true);
  });

  it('finishes saves from before the glass and the cat, at every step', () => {
    const [w19, r118] = ['k5-w19', 'k5-r118'];
    const old: [string[], string[], string[]][] = [
      [['a_akten', 'b_w19'], [r118], [w19]],
      [['a_akten', 'b_w19', 'b_l1'], [r118], []],
      [['a_akten', 'b_w19', 'b_l2', 'c_kopie'], [], [w19]],
      [['a_akten', 'a_papers', 'a_blau', 'b_w19', 'b_l1', 'b_l2', 'c_kopie', 'c_reg'], [], []],
      [['a_akten', 'a_papers', 'a_blau', 'a_zeuge', 'b_w19', 'b_l1', 'b_l2', 'B', 'c_kopie', 'c_reg', 'c_zeit', 'C'], [], ['k5-comparison']],
    ];
    for (const [flags, bodo, ada] of old) {
      const p = neu();
      p.state = { ...p.state, flags: Object.fromEntries(flags.map((f) => [f, true as const])), inv: { mara: ['paket'], bodo: ['nachweis', ...bodo], ada: ['kassette', ...ada] } };
      reload(p);
      p.as('bodo');
      expect(finish(p).last.ended, flags.join()).toBe(true);
    }
  });

  it('answers every wrong choice, names what is off and makes no progress', () => {
    const where: Record<string, [string, CharId]> = {
      p5_papers: ['personalamt', 'bodo'], p5_index: ['registratur', 'ada'], p5_light: ['registratur', 'ada'],
      p5_register: ['fundbuero', 'mara'], p5_order: ['personalamt', 'mara'], p5_bundle: ['personalamt', 'bodo'],
    };
    const p = neu();
    const all = [...chainA, ...chainB, ...chainC, ...ending];
    for (const step of all) {
      const panel = content.panels.find((x) => x.done === step[0]);
      if (panel && !p.has(step[0])) {
        const [room, who] = where[panel.id]!;
        p.as(who).go(room);
        for (const f of panel.fields) for (const o of f.options) {
          if (o.id === panel.solution[f.id]) continue;
          const before = JSON.stringify([p.state.flags, p.state.inv]);
          p.panel(panel.id, { ...panel.solution, [f.id]: o.id });
          expect(p.last.panel, `${panel.id} ${f.id}=${o.id}`).toBe(panel.id);
          expect(p.last.beats.length).toBeGreaterThan(0);
          expect(JSON.stringify([p.state.flags, p.state.inv])).toBe(before);
        }
      }
      run(p, [step]);
    }
    expect(p.last.ended).toBe(true);
  });

  it('tells the wrong character who should do it', () => {
    const p = run(neu(), [...chainA, ...chainB, ...chainC, ...ending.slice(0, 2)]);
    p.as('mara').go('personalamt').verb('benutzen', 'r118');
    expect(p.last.panel).toBeUndefined();
    expect(p.last.beats.at(-1)!.text).toContain('Mr Klee');
    const q = neu().as('bodo').go('registratur').verb('benutzen', 'karussell');
    expect(q.last.beats.at(-1)!.text).toContain('Ada');
  });

  it('opens the document first and the puzzle on the second look', () => {
    const p = run(neu(), chainC.slice(0, 2));
    p.as('mara').go('fundbuero').verb('ansehen', 'ausgang');
    expect(p.last.doc).toBe('ausgang');
    p.verb('ansehen', 'ausgang');
    expect(p.last.panel).toBe('p5_register');
  });

  it('has only English text for the player', () => {
    const texts = JSON.stringify([content.intro, content.rules, content.dialogues, content.panels, content.hints, content.goals, content.insights, content.items, content.reactions, content.fallbacks, content.combine, content.handover,
      content.rooms.map((r) => [r.name, r.hotspots.map((h) => [h.name, h.look])]), Object.values(chapter.docs).map((d) => [d.title, d.html()]), chapter.title, chapter.date, chapter.end]);
    expect(texts.match(/\b(der|das|und|nicht|ich|Sie|ist|ein|eine|mit|Fräulein|Herr|Frau|Uhr)\b/g)).toBeNull();
  });

  it('can be finished from any random state with handovers, mistakes and mode changes', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const r = rng(seed);
      const pick = <T,>(l: readonly T[]) => l[Math.floor(r() * l.length)]!;
      const p = neu(pick(modes));
      if (seed % 2) run(p, [...chainB, ...chainC, ...chainA, ...ending].slice(0, Math.floor(r() * 20)));
      let flags = 0;
      for (let i = 0; i < 200; i++) {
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
  if (x < 0.52 && inv.length) return { t: 'verb', verb: pick(['benutzen', 'geben'] as const), on: pick([...spots, ...inv]), item: pick(inv) };
  if (x < 0.57 && inv.length) return { t: 'verb', verb: pick(['ansehen', 'oeffnen'] as const), on: pick(inv) };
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
