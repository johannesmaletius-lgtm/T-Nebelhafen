import { describe, expect, it } from 'vitest';
import { chapter } from '../../src/chapters/k9';
import { BLAETTER } from '../../src/chapters/k9/docs';
import { deliveryPair, WITNESS_CASES, WITNESS_SOURCES, witnessBasis } from '../../src/chapters/k9/panels';
import { LISTE } from '../../src/chapters/k4/docs';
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
  // Relaxed mode notices the dry stamp by itself, and inking it stamps the objection at once.
  ['b_trocken', (p) => p.bring('k5-stempel', 'bodo').bring('k5-widerspruch', 'bodo').as('bodo').verb('benutzen', 'k5-widerspruch', 'k5-stempel')],
  ['b_glas', (p) => p.as('bodo').go('k5-hafenplatz').topic('matthes', 'mt_tinte')],
  ['b_tinte', (p) => p.bring('k9-tinte', 'bodo').bring('k5-stempel', 'bodo').as('bodo').verb('benutzen', 'k5-stempel', 'k9-tinte')],
  ['b_stempel', (p) => p.bring('k5-stempel', 'bodo').bring('k5-widerspruch', 'bodo').as('bodo').verb('benutzen', 'k5-widerspruch', 'k5-stempel')],
  ['B', (p) => p.bring('k5-widerspruch', 'bodo').as('bodo').go('k5-ratssaal').verb('benutzen', 'eingang', 'k5-widerspruch')],
];
const ketteM: Step[] = [
  ['m_schon', (p) => p.as('mara').go('fundbuero').topic('tidemann', 'tm_zustellen')],
  ['m_frei', (p) => p.as('mara').go('fundbuero').panel('schieber')],
];
const ketteT: Step[] = [
  ['t_frage', (p) => p.as('ada').go('fundbuero').topic('tidemann', 'tm_band')],
  ['t_schutz', (p) => p.bring('kassette', 'ada').as('ada').go('fundbuero').verb('benutzen', 'schirme', 'kassette')],
  ['T', (p) => p.as('ada').go('fundbuero').topic('tidemann', 'tm_etikett')],
];
/** Mara's delivery needs Bodo's custody. */
const zustellung: Step[] = [
  ['M2', (p) => p.as('bodo').go('fundbuero').as('mara').go('fundbuero').verb('geben', 'bodo', 'paket')],
  ['m_offen', (p) => p.bring('paket', 'bodo').as('bodo').go('fundbuero').verb('oeffnen', 'paket')],
  ['M', (p) => p.as('bodo').go('fundbuero').panel('blaetter')],
];
const schluss: Step[] = [['Z', (p) => p.go('k5-ratssaal').topic('sommer_saal', 'ss_belege')]];
const alles = [...ketteB, ...ketteM, ...ketteT, ...zustellung, ...schluss];
function spiele(p: Player, steps: Step[], after?: (p: Player) => void): Player {
  for (const s of steps) {
    // This step falls away in relaxed mode.
    if (s[0] === 'b_theorie' && (!std(p) || p.has('b_amt'))) continue;
    // Older saves may have these behind them already, without the steps that lead there now.
    if (['b_trocken', 'b_glas', 'b_tinte'].includes(s[0]) && p.has('b_stempel')) continue;
    if (s[0] === 't_schutz' && p.has('T')) continue;
    run(p, [s], after);
  }
  return p;
}
/** Everything up to, but not including, the step that sets this flag. */
const bis = (kette: Step[], flag: string) => kette.slice(0, kette.findIndex(([f]) => f === flag));
const flags = (p: Player) => JSON.stringify(Object.keys(p.state.flags).filter((f) => !f.startsWith('~')).sort());
const gesagt = (p: Player) => p.last.beats.map((b) => b.text).join(' ');
/** Lines every chapter falls back on. A clever attempt deserves better. */
const FLOSKELN = new Set(CHARS.flatMap((c) => [...content.combine[c], ...content.fallbacks.geben[c], ...content.fallbacks.benutzen[c]]));
function eigeneAntwort(p: Player, was: string) {
  expect(p.last.beats.length, was).toBeGreaterThan(0);
  for (const b of p.last.beats) expect(FLOSKELN.has(b.text) || /Not my job|falls to|Right idea, wrong hands/.test(b.text), `${was}: ${b.text}`).toBe(false);
}
const offen = (p: Player) => content.goals.filter((g) => engine.holds(p.state, g.if) && !p.has(g.until)).map((g) => g.id);
const ende = (p: Player, order: Step[][] = [ketteB, ketteM, ketteT], after?: (p: Player) => void) => spiele(p, [...order.flat(), ...zustellung, ...schluss], after);

describe('Kapitel 9', () => {
  for (const mode of modes) {
    it(`${mode}: alle sechs Reihenfolgen führen zum Ende`, () => {
      const [a, b, c] = [ketteB, ketteM, ketteT];
      for (const order of [[a, b, c], [a, c, b], [b, a, c], [b, c, a], [c, a, b], [c, b, a]]) expect(ende(neu(mode), order).last.ended).toBe(true);
    });

    it(`${mode}: verschränkt, mit Speichern und Laden nach jedem Schritt`, () => {
      const mix: Step[] = [];
      for (let i = 0; i < ketteB.length; i++) for (const k of [ketteT, ketteB, ketteM]) if (k[i]) mix.push(k[i]!);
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
    const p = spiele(neu(), bis(ketteB, 'b_teile'));
    p.as('bodo').go('k5-ratssaal').verb('geben', 'rux', 'k5-weiss').topic('rux', 'rx_leer');
    p.go('k5-hafenplatz').verb('geben', 'matthes', 'k5-gelb').verb('geben', 'boysen', 'k5-rosa');
    for (const f of ['b_weiss', 'b_gelb', 'b_rosa']) expect(p.has(f)).toBe(false);
    expect(p.state.inv.bodo).toEqual(expect.arrayContaining(['k5-weiss', 'k5-gelb', 'k5-rosa']));
  });

  it('nimmt jedes Blatt nur in seinem Haus an', () => {
    const p = spiele(neu(), bis(ketteB, 'b_weiss'));
    p.as('bodo').go('k5-ratssaal').verb('geben', 'rux', 'k5-gelb').verb('geben', 'rux', 'k5-rosa');
    p.go('k5-hafenplatz').verb('geben', 'matthes', 'k5-weiss').verb('geben', 'boysen', 'k5-gelb').verb('geben', 'sommer', 'k5-rosa');
    expect(p.state.inv.bodo).toEqual(expect.arrayContaining(['k5-weiss', 'k5-gelb', 'k5-rosa']));
    for (const f of ['b_weiss', 'b_gelb', 'b_rosa']) expect(p.has(f)).toBe(false);
  });

  it('gibt auf jede falsche Antwort eine Rückmeldung und keinen Fortschritt', () => {
    const vor: Record<string, [Step[], string, 'mara' | 'bodo' | 'ada']> = {
      durchschlag: [bis(ketteB, 'b_satz'), 'k5-ratssaal', 'bodo'],
      abschnitte: [bis(ketteB, 'b_teile'), 'k5-ratssaal', 'bodo'],
      schieber: [ketteM.slice(0, 1), 'fundbuero', 'mara'],
      blaetter: [[...ketteB, ...ketteM, ...zustellung.slice(0, 2)], 'fundbuero', 'bodo'],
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

  it('requires independent witness and relevant documentary evidence for each limited conclusion', () => {
    const ids = WITNESS_SOURCES.map(x => x.id);
    expect(new Set(ids).size).toBe(10);
    for (const row of WITNESS_CASES) {
      let supported = 0;
      for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
        const pair = [ids[i]!, ids[j]!];
        const result = witnessBasis(row.id, pair);
        expect(witnessBasis(row.id, [...pair].reverse())).toBe(result);
        if (result === 'supported') supported++;
      }
      expect(supported).toBe(row.papers.length);
      for (const paper of row.papers) expect(witnessBasis(row.id, [row.witness, paper])).toBe('supported');
      expect(witnessBasis(row.id, [row.witness])).toBe('weak');
      expect(witnessBasis(row.id, [row.witness, row.witness])).toBe('weak');
    }
    expect(witnessBasis('rosa', ['boysen', 'timetable'])).toBe('weak');
    expect(witnessBasis('gelb', ['matthes', 'tag'])).toBe('weak');
    expect(WITNESS_SOURCES.find(x => x.id === 'manifest')!.text).toContain(`${LISTE.k8} kg`);
    expect(WITNESS_SOURCES.find(x => x.id === 'matthes')!.text).toMatch(/number 8.*number 17/);
    const p = spiele(neu(), bis(ketteB, 'b_teile')).as('bodo').go('k5-ratssaal');
    const before = serialize(content, p.state);
    const panel = engine.panels.get('abschnitte')!;
    let candidates: Record<string, string>[] = [{}];
    for (const f of panel.fields) candidates = candidates.flatMap(x => f.options.map(o => ({ ...x, [f.id]: o.id })));
    expect(candidates.length).toBe(216);
    for (const a of candidates) {
      if (panel.fields.every(f => panel.solution[f.id] === a[f.id])) continue;
      p.panel('abschnitte', a);
      expect(p.has('b_teile')).toBe(false);
      expect(p.last.panel).toBe('abschnitte');
      expect(serialize(content, p.state)).toBe(before);
    }
    p.panel('abschnitte', { weiss: 'mappe', gelb: 'kisten', rosa: 'fahrt' });
    expect(serialize(content, p.state)).toBe(before);
    p.panel('abschnitte', panel.solution);
    expect(p.has('b_teile')).toBe(true);
    expect(p.state.inv.bodo).toEqual(expect.arrayContaining(['k5-weiss', 'k5-gelb', 'k5-rosa']));
    expect(parse(content, serialize(content, p.state))).toEqual(p.state);
  });

  it('each later freight note independently supports the same comparison and no alternate conclusion', () => {
    const first = BLAETTER[0]!;
    const loss = first.laden - first.loeschen;
    expect(loss).toBeGreaterThan(0);
    for (const later of BLAETTER.slice(1)) {
      expect(later.jahr).toBeGreaterThan(first.jahr);
      expect(later.laden - later.loeschen).toBeGreaterThan(0);
      expect(later.laden - later.loeschen).not.toBe(loss);
    }
    expect(deliveryPair(['zustellung', 'empfang'])).toBe(deliveryPair(['empfang', 'zustellung']));
    const panel = engine.panels.get('blaetter')!;
    const pairs = panel.fields.find((f) => f.id === 'beleg')!.options;
    expect(pairs).toHaveLength(21);
    expect(new Set(pairs.map((o) => o.id)).size).toBe(21);
    const p = spiele(neu(), [...ketteB, ...ketteM, ...zustellung.slice(0, 2)]).as('bodo').go('fundbuero');
    const before = serialize(content, p.state);
    for (const f of panel.fields[0]!.options) for (const b of pairs) for (const c of panel.fields[2]!.options) {
      const answer = { fahrt: f.id, beleg: b.id, schluss: c.id };
      if (Object.entries(answer).every(([k,v]) => v === panel.solution[k])) continue;
      p.panel('blaetter', answer);
      expect(p.has('M')).toBe(false);
      expect(serialize(content, p.state)).toEqual(before);
      expect(p.last.panel).toBe('blaetter');
    }
    // The former one-row shortcut must no longer finish the panel.
    p.panel('blaetter', { feld: 'zustellung' });
    expect(p.has('M')).toBe(false);
    p.panel('blaetter', panel.solution);
    expect(p.has('M')).toBe(true);
    expect(p.owner('k5-durchschlaege')).toBe('bodo');
    expect(parse(content, serialize(content, p.state))).toEqual(p.state);
  });

  // ---------------------------------------------------------------- Ink
  const trocken = (mode: Mode = 'standard') => spiele(neu(mode), bis(ketteB, 'b_glas'));

  it('stempelt nicht mit trockenem Stempel und nimmt den Widerspruch ohne Stempel nicht an', () => {
    const p = spiele(neu(), bis(ketteB, 'b_trocken'));
    p.as('bodo').go('k5-ratssaal').verb('benutzen', 'eingang', 'k5-widerspruch');
    expect(p.has('B')).toBe(false);
    p.verb('benutzen', 'k5-widerspruch', 'k5-stempel');
    expect([p.has('b_trocken'), p.has('b_stempel')]).toEqual([true, false]);
    p.verb('benutzen', 'k5-widerspruch', 'k5-stempel').verb('benutzen', 'eingang', 'k5-widerspruch');
    expect([p.has('b_stempel'), p.has('B')]).toEqual([false, false]);
    expect(p.owner('k5-widerspruch')).toBe('bodo');
  });

  it('gibt Tinte auf jedem naheliegenden Weg, aber erst, wenn sie gebraucht wird', () => {
    const vorher = spiele(neu(), bis(ketteB, 'b_trocken')).as('bodo').go('k5-hafenplatz');
    vorher.verb('nehmen', 'fass').verb('benutzen', 'fass').topic('matthes', 'mt_tinte').topic('matthes', 'mt_manschetten');
    expect(vorher.owner('k9-tinte')).toBeUndefined();
    const wege: ((p: Player) => Player)[] = [
      (p) => p.topic('matthes', 'mt_tinte'),
      (p) => p.verb('nehmen', 'fass'),
      (p) => p.verb('benutzen', 'fass'),
      (p) => p.verb('benutzen', 'fass', 'k5-stempel'),
      (p) => p.verb('geben', 'matthes', 'k5-stempel'),
      (p) => p.verb('benutzen', 'matthes', 'k5-stempel'),
    ];
    for (const weg of wege) {
      const p = weg(trocken().as('bodo').go('k5-hafenplatz'));
      expect(p.owner('k9-tinte')).toBe('bodo');
      p.verb('benutzen', 'k9-tinte', 'k5-stempel');
      expect(p.has('b_tinte')).toBe(true);
      expect(p.owner('k9-tinte')).toBeUndefined();
      // The barrel does not hand out a second jar.
      p.verb('nehmen', 'fass').verb('benutzen', 'fass', 'k5-stempel');
      expect(p.owner('k9-tinte')).toBeUndefined();
      expect(ende(p).last.ended).toBe(true);
    }
  });

  it('beantwortet kluge falsche Versuche mit Stempel und Tinte einzeln, ohne Fortschritt', () => {
    const p = trocken().as('bodo');
    const probe = (room: string, item: string, on: string, verb: 'benutzen' | 'geben' = 'benutzen') => {
      p.go(room);
      const before = flags(p);
      p.verb(verb, on, item);
      eigeneAntwort(p, `${item} → ${on}`);
      expect(flags(p), `${item} → ${on}`).toBe(before);
    };
    const ohneTinte = [['k5-hafenplatz', 'gully'], ['fundbuero', 'ofen'], ['fundbuero', 'tidemann'], ['fundbuero', 'stempelkarussell'], ['k5-ratssaal', 'rux']] as const;
    for (const [room, on] of ohneTinte) probe(room, 'k5-stempel', on);
    probe('fundbuero', 'k5-stempel', 'tidemann', 'geben');
    probe('k5-ratssaal', 'k5-stempel', 'rux', 'geben');
    p.go('k5-hafenplatz').topic('matthes', 'mt_tinte');
    probe('k5-hafenplatz', 'k9-tinte', 'k5-widerspruch');
    probe('k5-hafenplatz', 'k5-stempel', 'fass');
    for (const on of ['matthes', 'boysen', 'nachweis']) probe('k5-hafenplatz', 'k9-tinte', on);
    for (const on of ['tidemann', 'kater']) probe('fundbuero', 'k9-tinte', on);
    for (const on of ['rux', 'quast', 'aushang', 'saaluhr', 'eingang']) probe('k5-ratssaal', 'k9-tinte', on);
    expect(p.owner('k9-tinte')).toBe('bodo');
    expect(ende(p).last.ended).toBe(true);
  });

  it('lässt nur Bodo stempeln und färben', () => {
    const p = trocken();
    p.as('mara').go('k5-hafenplatz').topic('matthes', 'mt_tinte_andere').verb('nehmen', 'fass');
    expect(p.has('b_glas')).toBe(false);
    p.as('bodo').go('k5-hafenplatz').topic('matthes', 'mt_tinte').bring('k9-tinte', 'mara').bring('k5-stempel', 'mara').bring('k5-widerspruch', 'mara').as('mara');
    p.verb('benutzen', 'k5-stempel', 'k9-tinte');
    expect(gesagt(p)).toContain('Bodo');
    p.verb('benutzen', 'k5-widerspruch', 'k5-stempel');
    expect([p.has('b_tinte'), p.has('b_stempel')]).toEqual([false, false]);
    expect(ende(p).last.ended).toBe(true);
  });

  it('entspannt: merkt den trockenen Stempel selbst und stempelt beim Färben gleich mit', () => {
    const p = spiele(neu('entspannt'), bis(ketteB, 'b_trocken'));
    expect(p.has('b_trocken')).toBe(true);
    p.as('bodo').go('k5-hafenplatz').topic('matthes', 'mt_tinte').verb('benutzen', 'k5-stempel', 'k9-tinte');
    expect(p.has('b_stempel')).toBe(true);
    // Without the objection in the same bag it takes the second step.
    const q = spiele(neu('entspannt'), bis(ketteB, 'b_trocken')).bring('k5-widerspruch', 'mara');
    q.as('bodo').go('k5-hafenplatz').topic('matthes', 'mt_tinte').verb('benutzen', 'k5-stempel', 'k9-tinte');
    expect([q.has('b_tinte'), q.has('b_stempel')]).toEqual([true, false]);
    for (const x of [p, q]) expect(ende(x).last.ended).toBe(true);
  });

  // ---------------------------------------------------------------- Tape
  it('trägt das Band erst ein, wenn es niemand mehr überspielen kann', () => {
    const p = neu();
    p.as('ada').go('fundbuero').verb('benutzen', 'schirme', 'kassette');
    expect(p.has('t_schutz')).toBe(false);
    eigeneAntwort(p, 'Schirm zu früh');
    // Handing it over asks the question.
    p.verb('geben', 'tidemann', 'kassette');
    expect(p.has('t_frage')).toBe(true);
    for (const on of ['tidemann', 'register']) p.verb('benutzen', on, 'kassette');
    expect(p.has('T')).toBe(false);
    p.as('mara').go('fundbuero').bring('kassette', 'mara').as('mara').verb('benutzen', 'schirme', 'kassette');
    expect(p.has('t_schutz')).toBe(false);
    expect(gesagt(p)).toContain('Ada');
    p.bring('kassette', 'ada').as('ada').verb('benutzen', 'schirme').verb('benutzen', 'schirme', 'kassette');
    expect([p.has('t_schutz'), p.has('T')]).toEqual([true, false]);
    for (const [verb, on] of [['geben', 'tidemann'], ['benutzen', 'tidemann'], ['benutzen', 'register']] as const) {
      const q = new Player('standard', structuredClone(p.state), engine).verb(verb, on, 'kassette');
      expect(q.has('T'), `${verb} ${on}`).toBe(true);
      expect(q.owner('kassette')).toBe('ada');
    }
  });

  it('beantwortet kluge falsche Werkzeuge für die Kassette einzeln, ohne Fortschritt', () => {
    const p = spiele(neu(), bis(ketteT, 't_schutz')).as('ada');
    const probe = (room: string, on: string) => {
      p.go(room);
      const before = flags(p);
      p.verb('benutzen', on, 'kassette');
      eigeneAntwort(p, `kassette → ${on}`);
      expect(flags(p)).toBe(before);
    };
    for (const on of ['kater', 'ofen', 'stempelkarussell', 'klingel', 'tidemann', 'register']) probe('fundbuero', on);
    probe('k5-hafenplatz', 'matthes');
    p.bring('k5-stempel', 'ada').as('ada').verb('benutzen', 'k5-stempel', 'kassette');
    eigeneAntwort(p, 'kassette → stempel');
    expect(ende(p).last.ended).toBe(true);
  });

  it('entspannt: der Schirm trägt das Band gleich ein', () => {
    const p = spiele(neu('entspannt'), bis(ketteT, 't_schutz')).as('ada').go('fundbuero').verb('benutzen', 'schirme', 'kassette');
    expect(p.has('T')).toBe(true);
  });

  it('nennt im Register nur, was das Band selbst zeigt', () => {
    const text = JSON.stringify(content.dialogues.find((d) => d.npc === 'tidemann')!.topics.find((t) => t.id === 'tm_etikett')!.lines);
    for (const wort of ['Harbour Office', '21:10', 'Friday, transfer', '23:47', 'doesn’t say it either']) expect(text).toContain(wort);
  });

  // ---------------------------------------------------------------- Saves from before the ink and the umbrella
  it.each(modes)('%s: beendet auch ältere Spielstände', (mode) => {
    const alt = (steps: Step[], weg: string[], dazu: string[] = []) => {
      const p = spiele(neu(mode), steps);
      for (const f of weg) delete p.state.flags[f];
      for (const f of dazu) p.state.flags[f] = true;
      const back = parse(content, serialize(content, p.state));
      expect(back).not.toBeNull();
      p.state = back!;
      return p;
    };
    const NEU = ['b_trocken', 't_trocken_leicht', 't_erst_fundbuero', 't_erst_saal'];
    const staende = [
      alt(bis(ketteB, 'b_trocken'), NEU),                          // objection signed, not stamped
      alt(bis(ketteB, 'b_trocken'), NEU, ['b_stempel']),           // stamped with the old stamp
      alt(bis(ketteT, 't_schutz'), NEU),                           // asked about the label
      alt(bis(ketteT, 't_schutz'), NEU, ['T']),                    // label filled in
    ];
    for (const p of staende) {
      expect(ende(p).last.ended).toBe(true);
      expect(offen(p)).toEqual([]);
    }
    // An old relaxed save could lodge the objection without a stamp. Nothing may ask for ink afterwards.
    const ohne = alt(bis(ketteB, 'b_trocken'), NEU, ['B']);
    ohne.as('bodo').go('k5-ratssaal');
    expect(ohne.has('b_trocken')).toBe(false);
    expect(offen(ohne).filter((g) => g.startsWith('z_b'))).toEqual([]);
  });

  it('lässt am Ende weder ein Ziel noch einen Hinweis offen', () => {
    for (const mode of modes) {
      const p = ende(neu(mode));
      expect(offen(p)).toEqual([]);
      expect(engine.openHints(p.state)).toEqual([]);
    }
  });

  it('erklärt jeden Raum beim ersten Betreten, und nur dann', () => {
    const p = neu();
    for (const [room, id] of [['fundbuero', 't_erst_fundbuero'], ['k5-ratssaal', 't_erst_saal']] as const) {
      p.as('mara').go(room);
      expect(p.has(id)).toBe(true);
      expect(p.last.beats.length).toBeGreaterThanOrEqual(2);
      p.go('k5-hafenplatz').go(room);
      expect(p.last.beats).toEqual([]);
    }
  });

  it('passt in jede Sprechblase', () => {
    const lang: string[] = [];
    const zeilen = [content.intro, ...content.rules.map((x) => x.lines), ...content.triggers.map((x) => x.lines), ...content.dialogues.flatMap((d) => [d.greet, d.again, ...d.topics.map((t) => t.lines)]),
      ...content.panels.flatMap((x) => [x.lines, x.otherwise, ...x.wrong.map((w) => w.lines), ...(x.denied ?? []).map((d) => d.lines)]), content.reactions.map((x) => x.line)].flatMap((l) => l ?? []);
    for (const l of zeilen) if ((typeof l === 'string' ? l : l[1]).length > 150) lang.push(typeof l === 'string' ? l : l[1]);
    expect(lang).toEqual([]);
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
