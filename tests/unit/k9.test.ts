import { describe, expect, it } from 'vitest';
import { chapter } from '../../src/chapters/k9';
import { Engine } from '../../src/core/engine';
import { parse, serialize } from '../../src/core/save';
import { CHARS, type Action, type GameState, type Mode } from '../../src/core/types';
import { Player, rng, run, type Step } from './helpers';

const content = chapter.content;
const engine = new Engine(content);
const modes: Mode[] = ['standard', 'entspannt'];
const neu = (mode: Mode = 'standard') => new Player(mode, undefined, engine);
const std = (p: Player) => p.state.mode === 'standard';

const ketteB: Step[] = [
  ['b_frist', (p) => p.as('bodo').go('k5-ratssaal').verb('ansehen', 'aushang')],
  ['b_uhr', (p) => p.as('bodo').go('k5-ratssaal').verb('ansehen', 'saaluhr')],
  ['b_theorie', (p) => !p.has('b_amt') && std(p) && p.as('bodo').go('k5-ratssaal').topic('rux', 'rx_donnerstag')],
  ['b_amt', (p) => (std(p) ? p.bring('nachweis', 'bodo').as('bodo').go('k5-ratssaal').verb('geben', 'rux', 'nachweis') : p.as('bodo').go('k5-ratssaal').topic('rux', 'rx_donnerstag_kurz'))],
  ['b_satz', (p) => p.bring('k5-vordruck', 'bodo').as('bodo').go('k5-ratssaal').verb('benutzen', 'ratstisch', 'k5-vordruck').panel('durchschlag')],
  ['b_teile', (p) => p.as('bodo').go('k5-ratssaal').verb('benutzen', 'ratstisch').panel('abschnitte')],
  ['b_weiss', (p) => p.bring('k5-weiss', 'bodo').as('bodo').go('k5-ratssaal').verb('geben', 'rux', 'k5-weiss')],
  ['b_gelb', (p) => p.bring('k5-gelb', 'bodo').as('bodo').go('k5-hafenplatz').topic('matthes', 'mt_schreiben')],
  ['b_rosa', (p) => p.bring('k5-rosa', 'ada').as('ada').go('k5-hafenplatz').verb('geben', 'boysen', 'k5-rosa')],
  ['b_stempel', (p) => std(p) && p.bring('k5-stempel', 'bodo').bring('k5-widerspruch', 'bodo').as('bodo').verb('benutzen', 'k5-widerspruch', 'k5-stempel')],
  ['B', (p) => p.bring('k5-widerspruch', 'bodo').as('bodo').go('k5-ratssaal').verb('benutzen', 'eingang', 'k5-widerspruch')],
];
const ketteM: Step[] = [
  ['m_schon', (p) => p.as('mara').go('fundbuero').topic('tidemann', 'tm_zustellen')],
  ['m_frei', (p) => p.as('mara').go('fundbuero').panel('schieber')],
];
const ketteT: Step[] = [
  ['t_frage', (p) => p.as('ada').go('fundbuero').topic('tidemann', 'tm_band')],
  ['T', (p) => p.as('ada').go('fundbuero').verb('ansehen', 'register').panel('etikett')],
];
/** Mara's delivery needs Bodo's custody. */
const zustellung: Step[] = [
  ['M2', (p) => p.as('bodo').go('fundbuero').as('mara').go('fundbuero').verb('geben', 'bodo', 'paket')],
  ['m_offen', (p) => p.bring('paket', 'bodo').as('bodo').go('fundbuero').verb('oeffnen', 'paket')],
  ['M', (p) => p.as('bodo').go('fundbuero').panel('blaetter')],
];
const schluss: Step[] = [['Z', (p) => p.go('k5-ratssaal').topic('sommer_saal', 'ss_belege').panel('belege')]];
const alles = [...ketteB, ...ketteM, ...ketteT, ...zustellung, ...schluss];
/** These steps fall away in relaxed mode. */
const KURZ = new Set(['b_theorie', 'b_stempel']);
function spiele(p: Player, steps: Step[], after?: (p: Player) => void): Player {
  for (const s of steps) {
    if (KURZ.has(s[0]) && (!std(p) || p.has('b_amt') && s[0] === 'b_theorie' || p.has('B'))) continue;
    run(p, [s], after);
  }
  return p;
}
const ende = (p: Player, order: Step[][] = [ketteB, ketteM, ketteT], after?: (p: Player) => void) => spiele(p, [...order.flat(), ...zustellung, ...schluss], after);

describe('Kapitel 9', () => {
  for (const mode of modes) {
    it(`${mode}: alle sechs Reihenfolgen führen zum Ende`, () => {
      const [a, b, c] = [ketteB, ketteM, ketteT];
      for (const order of [[a, b, c], [a, c, b], [b, a, c], [b, c, a], [c, a, b], [c, b, a]]) expect(ende(neu(mode), order).last.ended).toBe(true);
    });

    it(`${mode}: verschränkt, mit Speichern und Laden nach jedem Schritt`, () => {
      const mix: Step[] = [];
      for (let i = 0; i < 11; i++) for (const k of [ketteT, ketteB, ketteM]) if (k[i]) mix.push(k[i]!);
      const p = ende(neu(mode), [mix], (x) => {
        const back = parse(content, serialize(content, x.state));
        expect(back).toEqual(x.state);
        x.state = back!;
      });
      expect(p.has('Z')).toBe(true);
    });
  }

  it('beginnt mit dem vereinbarten Inventar', () => {
    expect(neu().state.inv).toEqual({ mara: ['paket'], bodo: ['nachweis', 'k5-stempel'], ada: ['kassette'] });
  });

  it('lässt das Paket erst los, wenn Bodo zuständig und der Eintrag gestrichen ist', () => {
    const p = neu();
    p.as('mara').verb('geben', 'bodo', 'paket').verb('geben', 'ada', 'paket').verb('oeffnen', 'paket');
    expect(p.owner('paket')).toBe('mara');
    spiele(p, ketteB);
    p.as('bodo').go('fundbuero').as('mara').go('fundbuero').verb('geben', 'bodo', 'paket');
    expect(p.owner('paket')).toBe('mara');
    spiele(p, ketteM);
    p.as('mara').go('k5-ratssaal').as('bodo').go('k5-ratssaal').as('mara').verb('geben', 'bodo', 'paket');
    expect(p.owner('paket')).toBe('mara');
    spiele(p, zustellung);
    expect(p.owner('k5-durchschlaege')).toBe('bodo');
    expect(p.owner('k9-quittung')).toBe('mara');
    expect(p.owner('paket')).toBeUndefined();
  });

  it('holt Bodo auch über das Gespräch an den Tresen', () => {
    const p = spiele(neu(), [...ketteB, ...ketteM]);
    p.as('mara').go('fundbuero').topic('tidemann', 'tm_amt');
    expect(p.has('M2')).toBe(true);
    expect(p.state.pos.bodo.room).toBe('fundbuero');
    expect(p.owner('paket')).toBe('bodo');
  });

  it('lässt niemanden einen leeren Abschnitt unterschreiben', () => {
    const p = spiele(neu(), ketteB.slice(0, 5));
    p.as('bodo').go('k5-ratssaal').verb('geben', 'rux', 'k5-weiss').topic('rux', 'rx_leer');
    p.go('k5-hafenplatz').verb('geben', 'matthes', 'k5-gelb').verb('geben', 'boysen', 'k5-rosa');
    for (const f of ['b_weiss', 'b_gelb', 'b_rosa']) expect(p.has(f)).toBe(false);
    expect(p.state.inv.bodo).toEqual(expect.arrayContaining(['k5-weiss', 'k5-gelb', 'k5-rosa']));
  });

  it('nimmt jedes Blatt nur in seinem Haus an', () => {
    const p = spiele(neu(), ketteB.slice(0, 6));
    p.as('bodo').go('k5-ratssaal').verb('geben', 'rux', 'k5-gelb').verb('geben', 'rux', 'k5-rosa');
    p.go('k5-hafenplatz').verb('geben', 'matthes', 'k5-weiss').verb('geben', 'boysen', 'k5-gelb').verb('geben', 'sommer', 'k5-rosa');
    expect(p.state.inv.bodo).toEqual(expect.arrayContaining(['k5-weiss', 'k5-gelb', 'k5-rosa']));
    for (const f of ['b_weiss', 'b_gelb', 'b_rosa']) expect(p.has(f)).toBe(false);
  });

  it('gibt auf jede falsche Antwort eine Rückmeldung und keinen Fortschritt', () => {
    const vor: Record<string, [Step[], string, 'mara' | 'bodo' | 'ada']> = {
      durchschlag: [ketteB.slice(0, 4), 'k5-ratssaal', 'bodo'],
      abschnitte: [ketteB.slice(0, 5), 'k5-ratssaal', 'bodo'],
      schieber: [ketteM.slice(0, 1), 'fundbuero', 'mara'],
      etikett: [ketteT.slice(0, 1), 'fundbuero', 'ada'],
      blaetter: [[...ketteB, ...ketteM, ...zustellung.slice(0, 2)], 'fundbuero', 'bodo'],
      belege: [[...ketteB, ...ketteM, ...ketteT, ...zustellung], 'k5-ratssaal', 'mara'],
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

  it('verrät nicht vor der Sitzung, wer es war', () => {
    const p = ende(neu());
    expect(p.last.beats.at(-1)!.who).toBe('mara');
    const quast = JSON.stringify([content.dialogues.filter((d) => d.npc === 'quast'), content.rules, content.panels]);
    expect(quast).not.toMatch(/I did it|It was me|Those are mine/);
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
      expect(p.has('Z'), `Seed ${seed}`).toBe(true);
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
