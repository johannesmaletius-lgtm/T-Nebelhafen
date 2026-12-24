import { describe, expect, it } from 'vitest';
import { chapter } from '../../src/chapters/k10';
import { Engine } from '../../src/core/engine';
import { parse, serialize } from '../../src/core/save';
import { CHARS, type Action, type GameState, type Mode } from '../../src/core/types';
import { Player, rng, run, type Step } from './helpers';

const content = chapter.content;
const engine = new Engine(content);
const modes: Mode[] = ['standard', 'entspannt'];
const neu = (mode: Mode = 'standard') => new Player(mode, undefined, engine);

/** The hearing: three statements, findings, account, report, stamp. */
const ketteF: Step[] = [
  ['F1', (p) => p.go('k5-ratssaal').topic('quast', 'qu_eins').panel('aussage1')],
  ['F2', (p) => p.go('k5-ratssaal').topic('quast', 'qu_zwei').panel('aussage2')],
  ['F3', (p) => p.go('k5-ratssaal').topic('quast', 'qu_drei').panel('aussage3')],
  ['F4', (p) => p.go('k5-ratssaal').topic('sommer_saal', 'ss_befund').panel('befund')],
  ['G', (p) => p.go('k5-ratssaal').topic('quast', 'qu_lampen')],
  ['L', (p) => p.as('bodo').go('k5-ratssaal').verb('benutzen', 'ratstisch').panel('verlustmeldung')],
  ['V', (p) => p.bring('k5-stempel', 'bodo').as('bodo').go('k5-ratssaal').verb('benutzen', 'verlust', 'k5-stempel')],
];
const ketteA: Step[] = [
  ['a_rad', (p) => p.as('ada').go('k5-uhrenboden').panel('tagesrad')],
  ['a_glocke', (p) => p.as('ada').go('k5-uhrenboden').verb('ansehen', 'schild_glocke')],
  ['a_zeit', (p) => p.as('ada').go('k5-laterne').panel('zeit')],
];
const ketteN: Step[] = [
  ['n_schenk', (p) => p.as('mara').go('k5-laterne').topic('schenk', 'sk_signal')],
  ['n_matthes', (p) => p.as('mara').go('k5-hafenplatz').topic('matthes', 'mt_signal')],
  ['n_boysen', (p) => p.as('mara').go('k5-hafenplatz').topic('boysen', 'by_signal')],
  ['N', (p) => p.as('mara').go('k5-ratssaal').verb('benutzen', 'aushang').panel('ansage')],
];
/** The Friday plate only comes out once the case is closed. */
const freitag: Step[] = [
  ['a_fund', (p) => p.go('k5-ratssaal').topic('tidemann_saal', 'ts_freitag')],
  ['a_da', (p) => p.as('ada').go('fundbuero').verb('oeffnen', 'schrank')],
  ['a_blech', (p) => p.bring('k5-freitag', 'ada').as('ada').go('k5-uhrenboden').verb('benutzen', 'blaetter', 'k5-freitag')],
];
const schluss: Step[] = [['E', (p) => p.bring('k5-taste', 'ada').as('ada').go('k5-ratssaal').verb('benutzen', 'saaluhr', 'k5-taste')]];
const alles = [...ketteF, ...ketteA, ...ketteN, ...freitag, ...schluss];
const spiele = (p: Player, steps: Step[], after?: (p: Player) => void): Player => { run(p, steps, after); return p; };
const ende = (p: Player, order: Step[][] = [ketteF, ketteA, ketteN], after?: (p: Player) => void) => spiele(p, [...order.flat(), ...freitag, ...schluss], after);

describe('Kapitel 10', () => {
  for (const mode of modes) {
    it(`${mode}: alle sechs Reihenfolgen führen zum Ende`, () => {
      const [a, b, c] = [ketteF, ketteA, ketteN];
      for (const order of [[a, b, c], [a, c, b], [b, a, c], [b, c, a], [c, a, b], [c, b, a]]) expect(ende(neu(mode), order).last.ended).toBe(true);
    });

    it(`${mode}: verschränkt, mit Speichern und Laden nach jedem Schritt`, () => {
      const mix: Step[] = [];
      for (let i = 0; i < 7; i++) for (const k of [ketteA, ketteF, ketteN]) if (k[i]) mix.push(k[i]!);
      const p = ende(neu(mode), [mix], (x) => {
        const back = parse(content, serialize(content, x.state));
        expect(back).toEqual(x.state);
        x.state = back!;
      });
      expect(p.has('E')).toBe(true);
    });
  }

  it('beginnt mit dem vereinbarten Inventar, alle drei im Ratssaal', () => {
    const { inv, pos } = neu().state;
    expect(inv).toEqual({ mara: ['k9-quittung'], bodo: ['k5-stempel', 'k5-durchschlaege'], ada: ['kassette'] });
    for (const c of CHARS) expect(pos[c].room).toBe('k5-ratssaal');
  });

  it('übernimmt nur Gegenstände, die Kapitel 9 hinterlässt', async () => {
    const k9 = (await import('../../src/chapters/k9')).chapter.content;
    const ids = new Set(k9.items.map((i) => i.id));
    for (const i of Object.values(content.start.inventory).flat()) expect(ids.has(i), i).toBe(true);
  });

  it('gibt das Freitagsblech erst nach dem Stempel heraus, und nur Ada', () => {
    const p = spiele(neu(), ketteF.slice(0, 6));
    p.as('ada').go('k5-ratssaal').topic('tidemann_saal', 'ts_frueh').go('fundbuero').verb('oeffnen', 'schrank');
    expect(p.owner('k5-freitag')).toBeUndefined();
    spiele(p, [ketteF[6]!, freitag[0]!]);
    p.as('mara').go('fundbuero').verb('oeffnen', 'schrank');
    expect(p.owner('k5-freitag')).toBeUndefined();
    spiele(p, freitag.slice(1, 2));
    expect(p.owner('k5-freitag')).toBe('ada');
  });

  it('holt für Quasts Bericht alle in den Ratssaal', () => {
    const p = spiele(neu(), ketteF.slice(0, 4));
    p.as('ada').go('k5-laterne').as('mara').go('k5-hafenplatz').as('bodo').go('k5-ratssaal').topic('quast', 'qu_lampen');
    for (const c of CHARS) expect(p.state.pos[c].room).toBe('k5-ratssaal');
  });

  it('gibt auf jede falsche Antwort eine Rückmeldung und keinen Fortschritt', () => {
    const vor: Record<string, [Step[], string, 'mara' | 'bodo' | 'ada']> = {
      aussage1: [[], 'k5-ratssaal', 'bodo'],
      aussage2: [ketteF.slice(0, 1), 'k5-ratssaal', 'mara'],
      aussage3: [ketteF.slice(0, 2), 'k5-ratssaal', 'ada'],
      befund: [ketteF.slice(0, 3), 'k5-ratssaal', 'mara'],
      verlustmeldung: [ketteF.slice(0, 5), 'k5-ratssaal', 'bodo'],
      ansage: [ketteN.slice(0, 3), 'k5-ratssaal', 'mara'],
      tagesrad: [[], 'k5-uhrenboden', 'ada'],
      zeit: [ketteA.slice(0, 2), 'k5-laterne', 'ada'],
    };
    expect(Object.keys(vor).sort()).toEqual(content.panels.map((x) => x.id).sort());
    for (const [id, [steps, room, who]] of Object.entries(vor)) {
      const panel = engine.panels.get(id)!;
      const p = spiele(neu(), steps).as(who).go(room);
      for (const f of panel.fields) for (const o of f.options) {
        if (o.id === panel.solution[f.id]) continue;
        const flags = JSON.stringify(p.state.flags);
        p.panel(id, { ...panel.solution, [f.id]: o.id });
        expect(p.last.panel, `${id} ${o.id}`).toBe(id);
        expect(p.last.beats.length).toBeGreaterThan(0);
        expect(JSON.stringify(p.state.flags)).toBe(flags);
      }
    }
  });

  it('sendet erst, wenn Fall, Uhr und Bescheid fertig sind', () => {
    const p = spiele(neu(), ketteA);
    const druck = () => p.as('ada').go('k5-ratssaal').verb('benutzen', 'saaluhr', 'k5-taste');
    druck();
    expect(p.has('E')).toBe(false);
    spiele(p, ketteF);
    druck();
    expect(p.has('E')).toBe(false);
    spiele(p, freitag);
    expect(p.has('A')).toBe(true);
    druck();
    expect(p.has('E')).toBe(false);
    expect(p.owner('k5-taste')).toBe('ada');
    spiele(p, ketteN);
    druck();
    expect(p.has('E')).toBe(true);
  });

  it('gibt den letzten Satz Bodo oder Mara', () => {
    const last = ende(neu()).last.beats.at(-1)!;
    expect(['bodo', 'mara']).toContain(last.who);
    expect(last.text).toBe('Not from me, you don’t.');
  });

  it('lässt aus jedem Zufallszustand mit Übergaben, Fehlern und Moduswechsel das Ende zu', () => {
    for (let seed = 1; seed <= 90; seed++) {
      const r = rng(seed);
      const pick = <T,>(l: readonly T[]) => l[Math.floor(r() * l.length)]!;
      const p = neu(pick(modes));
      let flags = 0;
      // Half of them start in the middle of the chapter, so that late states get their turn too.
      if (seed % 2) spiele(p, alles.slice(0, Math.floor(r() * alles.length)));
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
