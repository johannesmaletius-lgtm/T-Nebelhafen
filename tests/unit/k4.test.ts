import { describe, expect, it } from 'vitest';
import { content } from '../../src/chapters/k4/content';
import { ZETTEL, docs, SCALE_TARES, SCALE_WEIGHTS, scaleGross, scaleObservation, scalePredictionsAgree, LISTE } from '../../src/chapters/k4/docs';
import { SCALE_HYPOTHESES } from '../../src/chapters/k4/panels';
import { Engine } from '../../src/core/engine';
import { parse, serialize } from '../../src/core/save';
import { CHARS, type Action, type GameState, type Mode } from '../../src/core/types';
import { Player, rng, run, type Step } from './helpers';

const engine = new Engine(content);
const neu = (mode: Mode = 'standard') => new Player(mode, undefined, engine);
const std = (p: Player) => p.state.mode === 'standard';
const HALLE = 'k4-fischhalle';
const KUEHL = 'k4-kuehlraum';
const KRAN = 'k4-kranhaus';
const KONTOR = 'k4-kontor';

// Jeder Schritt funktioniert aus jedem Zustand, auch nach einem Moduswechsel mittendrin.
const chainA: Step[] = [
  ['a_band', (p) => p.as('bodo').go(HALLE).verb('ansehen', 'band')],
  ['a_waage', (p) => (std(p) ? p.bring('nachweis', 'bodo').as('bodo').go(HALLE).verb('geben', 'matthes', 'nachweis') : p.as('bodo').go(HALLE).topic('matthes', 'mt_waage_kurz'))],
  ['a_liste', (p) => p.as('bodo').go(KONTOR).topic('quast', 'qu_liste')],
  ['A', (p) => p.bring('k4-frachtliste', 'bodo').as('bodo').go(HALLE).panel('k4-waage')],
];
const chainB: Step[] = [
  ['b_takt', (p) => p.as('ada').go(KUEHL).verb('ansehen', 'aggregat')],
  ['b_zettel', (p) => p.as('ada').go(KUEHL).verb('ansehen', 'entnahme')],
  ['b_scheibe', (p) => p.as('ada').go(KUEHL).panel('k4-scheibe')],
  ['b_streifen', (p) => {
    if (!std(p)) return p.as('ada').go(KRAN).verb('oeffnen', 'kranschreiber');
    if (!p.has('b_karte')) p.as('ada').go(KONTOR).verb('nehmen', 'kartenkasten');
    return p.bring('k4-karte', 'ada').as('ada').go(KRAN).verb('benutzen', 'kranschreiber', 'k4-karte');
  }],
];
const chainC: Step[] = [
  ['c_mappe', (p) => {
    if (!std(p)) return p.as('mara').go(HALLE).topic('matthes', 'mt_mappe_kurz');
    if (!p.has('c_auftrag')) p.as('mara').go(HALLE).topic('matthes', 'mt_mappe');
    if (!p.has('c_brot')) p.bring('k4-brot', 'mara').as('mara').go(KONTOR).verb('geben', 'quast', 'k4-brot');
    return p.bring('k4-quittung', 'mara').as('mara').go(HALLE).verb('geben', 'matthes', 'k4-quittung');
  }],
  ['c_zettel', (p) => p.bring('k4-mappe', 'mara').as('mara').go(HALLE).panel('k4-zettel')],
  ['c_platz', (p) => p.as('mara').go(KUEHL).verb('ansehen', 'regal')],
];
const schluss: Step[] = [
  ['D', () => undefined],
  ['d_luke', (p) => p.bring('k4-protokoll', 'bodo').as('bodo').go(HALLE).verb('geben', 'matthes', 'k4-protokoll')],
  ['d_kran', (p) => p.as('ada').go(KRAN).panel('k4-kran')],
  ['EIS', (p) => p.as('bodo').go(HALLE).panel('k4-kiste')],
  ['s_sieb', (p) => p.as(p.owner('k4-eisblock')!).go(HALLE).verb('nehmen', 'sieb')],
  ['s_schale', (p) => {
    const wer = p.owner('k4-eisblock')!;
    return p.bring('k4-sieb', wer).as(wer).verb('benutzen', 'k4-eisblock', 'k4-sieb');
  }],
  ['s_frei', (p) => p.as(p.owner('k4-eisschale')!).go(KUEHL).verb('benutzen', 'aggregat', 'k4-eisschale')],
  ['q_ankunft', (p) => p.go(KONTOR)],
  ['q_gewicht', (p) => p.bring('k4-protokoll', 'bodo').as('bodo').go(KONTOR).verb('geben', 'quast', 'k4-protokoll')],
  ['q_kran', (p) => p.bring('k4-kranstreifen', 'ada').as('ada').go(KONTOR).topic('quast', 'qu_kran')],
  ['q_eis', (p) => p.bring('k4-slip', 'mara').as('mara').go(KONTOR).verb('geben', 'quast', 'k4-slip')],
  ['E', (p) => p.go(KONTOR).panel('k4-vermerk')],
];
const finish = (p: Player, order: Step[][] = [chainA, chainB, chainC], after?: (p: Player) => void) => run(p, [...order.flat(), ...schluss], after);
const orders = [[chainA, chainB, chainC], [chainA, chainC, chainB], [chainB, chainA, chainC], [chainB, chainC, chainA], [chainC, chainA, chainB], [chainC, chainB, chainA]];
const modes: Mode[] = ['standard', 'entspannt'];

describe('Kapitel 4: Rätselgraph', () => {
  for (const mode of modes) {
    it(`${mode}: alle sechs Reihenfolgen führen zum Ende`, () => {
      for (const order of orders) expect(finish(neu(mode), order).last.ended).toBe(true);
    });
    it(`${mode}: verschränkte Ketten mit Figurwechsel nach jedem Schritt`, () => {
      const mix: Step[] = [];
      for (let i = 0; i < 5; i++) for (const ch of [chainC, chainB, chainA]) if (ch[i]) mix.push(ch[i]!);
      expect(finish(neu(mode), [mix]).last.ended).toBe(true);
    });
    it(`${mode}: Speichern und Laden nach jedem Schritt ändert nichts`, () => {
      const p = finish(neu(mode), undefined, (x) => {
        const back = parse(content, serialize(content, x.state));
        expect(back).toEqual(x.state);
        x.state = back!;
      });
      expect(p.has('E')).toBe(true);
    });
  }

  it('weighs a real tray, deduces the crate mass and accepts either corroborating sample first', () => {
    expect(scaleGross('k23')).toBe(LISTE.k23); // deceptive coincidence, before tare
    expect(scaleGross('k23') - SCALE_TARES.k23).toBe(33);
    expect(scaleGross('k8')).toBe(37); expect(scaleGross('k35')).toBe(39);
    expect(SCALE_WEIGHTS.filter((n) => [20,10,5,4,2].includes(n)).reduce((a,b)=>a+b,0)).toBe(scaleGross('k23'));
    for (const n of SCALE_HYPOTHESES) {
      expect(scalePredictionsAgree(n, scaleGross('k8', n), scaleGross('k35', n))).toBe(true);
      for (const sample of ['k8','k35'] as const) {
        expect(scaleObservation(sample, scaleGross(sample, n)) === 'level').toBe(n === 33);
        expect(scaleGross(sample) - SCALE_TARES[sample]).toBe(33);
        expect(scaleGross(sample) - SCALE_TARES[sample]).not.toBe(LISTE[sample]);
      }
    }
  });

  it('all 383 other complete scale answers and the former equal-gross shortcut stay unsolved', () => {
    const p = run(neu(), chainA.slice(0, 3)).as('bodo').go(HALLE);
    const panel = engine.panels.get('k4-waage')!;
    const before = serialize(content, p.state);
    let rejected = 0;
    for (const net of panel.fields[0]!.options) for (const a of panel.fields[1]!.options) for (const b of panel.fields[2]!.options) for (const v of panel.fields[3]!.options) for (const c of panel.fields[4]!.options) {
      const answer = { k23: net.id, k8: a.id, k35: b.id, nachweis: v.id, schluss: c.id };
      if (Object.entries(answer).every(([k,n]) => panel.solution[k] === n)) continue;
      p.panel('k4-waage', answer); rejected++;
      expect(p.has('A')).toBe(false); expect(p.owner('k4-protokoll')).toBeUndefined();
      expect(serialize(content, p.state)).toEqual(before);
      expect(p.last.panel).toBe('k4-waage');
    }
    expect(rejected).toBe(383);
    p.panel('k4-waage', {k23:'33', k8:'33', k35:'33'});
    expect(p.has('A')).toBe(false);
    p.panel('k4-waage', panel.solution);
    expect(p.has('A')).toBe(true); expect(p.owner('k4-protokoll')).toBe('bodo');
    // An already-solved restored save is still complete and continues normally.
    const resumed = new Player('standard', parse(content, serialize(content, p.state))!, engine);
    expect(resumed.has('A')).toBe(true); expect(finish(resumed).has('E')).toBe(true);
  });

  it('hält die Abhängigkeiten ein: ohne Vorstufe keine Lösung', () => {
    const p = neu();
    for (const x of content.panels) for (const who of CHARS) p.as(who).go(x.room).panel(x.id);
    // Nur die Ankunftszeilen der Räume dürfen gelaufen sein.
    expect(Object.keys(p.state.flags).filter((f) => !f.startsWith('t_k4_'))).toEqual([]);
  });

  it('Entspannt spart Umwege: Scheibe ohne Vorwissen, Kranschreiber ohne Karte, Waage und Mappe auf Nachfrage', () => {
    const p = neu('entspannt').as('ada').go(KUEHL).verb('ansehen', 'schreiber_temp');
    expect(p.last.panel).toBe('k4-scheibe');
    p.panel('k4-scheibe').go(KRAN).verb('oeffnen', 'kranschreiber');
    expect(p.has('B')).toBe(true);
    expect(neu('standard').as('ada').go(KUEHL).verb('ansehen', 'schreiber_temp').last.panel).toBeUndefined();
  });

  it('taut den Zettel nur in der Schale und nur dort, wo es warm ist und ablaufen darf', () => {
    const p = run(neu(), [chainA, chainB, chainC].flat());
    p.go(HALLE).verb('nehmen', 'sieb');
    expect(p.has('s_sieb')).toBe(false);
    run(p, schluss.slice(0, 4));
    expect(p.has('EIS')).toBe(true);
    // Kluge, aber falsche Versuche: eigene Antwort, nichts geht verloren.
    p.as('mara').go(HALLE).verb('benutzen', 'lampe', 'k4-eisblock');
    expect(p.last.beats[0]!.text).toMatch(/meltwater/);
    p.go(KUEHL).verb('benutzen', 'aggregat', 'k4-eisblock');
    expect(p.last.beats[0]!.text).toMatch(/puddle/);
    p.go(KONTOR).verb('geben', 'quast', 'k4-eisblock');
    expect([p.has('q_ankunft'), p.has('q_eis')]).toEqual([false, false]);
    p.as('bodo').go(HALLE).verb('nehmen', 'sieb');
    expect(p.has('s_sieb')).toBe(false);
    p.as('mara').go(HALLE).verb('nehmen', 'sieb').verb('benutzen', 'k4-sieb', 'k4-eisblock');
    expect(p.owner('k4-eisschale')).toBe('mara');
    p.verb('benutzen', 'packtisch', 'k4-eisschale');
    expect(p.has('s_frei')).toBe(false);
    p.go(KUEHL).verb('benutzen', 'aggregat', 'k4-eisschale');
    expect([p.has('s_frei'), p.owner('k4-slip'), p.last.doc]).toEqual([true, 'mara', 'eiszettel']);
  });

  it('Entspannt gibt Matthes die Schale von selbst', () => {
    const p = run(neu('entspannt'), [...[chainA, chainB, chainC].flat(), ...schluss.slice(0, 4)]);
    expect(p.owner('k4-sieb')).toBe('mara');
  });

  it('lässt Spielstände von vor dem Eisrätsel zu Ende spielen', () => {
    const alt = (weg: string[]) => {
      const p = run(neu(), [...[chainA, chainB, chainC].flat(), ...schluss.slice(0, 4)]);
      const s = structuredClone(p.state);
      for (const f of weg) s.flags[f] = true;
      return new Player('standard', parse(content, serialize(content, s))!, engine);
    };
    for (const weg of [[], ['q_ankunft', 't_q_ankunft'], ['q_ankunft', 't_q_ankunft', 'q_eis'], ['q_ankunft', 't_q_ankunft', 'q_gewicht', 'q_kran']]) {
      expect(finish(alt(weg)).has('E')).toBe(true);
    }
  });

  it('migriert v1, wenn Quast den alten Eisblock bereits als Beleg akzeptiert hat', () => {
    for (const mode of modes) {
      const p = run(neu(mode), [...chainA, ...chainB, ...chainC, ...schluss.slice(0, 4)]);
      const old = JSON.parse(serialize(content, p.state));
      old.version = 1;
      old.state.flags.q_eis = old.state.flags.q_ankunft = old.state.flags.t_q_ankunft = true;
      for (const f of ['s_frei', 's_sieb', 's_schale', 't_k4_sieb']) delete old.state.flags[f];
      for (const c of CHARS) old.state.inv[c] = old.state.inv[c].filter((i: string) => i !== 'k4-sieb');
      const resumed = new Player(mode, parse(content, JSON.stringify(old))!, engine);
      expect([resumed.has('q_eis'), resumed.has('s_frei'), resumed.owner('k4-eisblock'), resumed.owner('k4-slip')]).toEqual([true, true, undefined, 'mara']);
      expect(run(resumed, [schluss[8]!, schluss[9]!, schluss[11]!]).last.ended).toBe(true);
    }
  });

  it('nimmt die drei Belege in jeder Reihenfolge an', () => {
    const [g, k, e] = [schluss[8]!, schluss[9]!, schluss[10]!];
    for (const o of [[g, k, e], [g, e, k], [k, g, e], [k, e, g], [e, g, k], [e, k, g]]) {
      const p = run(neu(), [chainA, chainB, chainC].flat());
      run(p, [...schluss.slice(0, 8), ...o]);
      expect(p.has('Q')).toBe(true);
      expect(run(p, [schluss[11]!]).last.ended).toBe(true);
    }
  });

  it('verrät das Eis erst beim Öffnen und den Paketinhalt gar nicht', () => {
    const texte = JSON.stringify([content.intro, content.dialogues.flatMap((d) => d.topics.filter((t) => !JSON.stringify(t.if ?? '').includes('EIS'))).map((t) => [t.text, t.lines])]);
    expect(texte).not.toMatch(/\bice\b/i);
    expect(JSON.stringify(content)).not.toMatch(/\bpink\b|carbon cop/i);
    // Wie die Lampen 1978 verschwanden, klärt erst das Ende des Spiels.
    expect(JSON.stringify([content, Object.values(docs).map((d) => d.html())])).not.toMatch(/on the ice|under ?water|sank|sunk|accident/i);
  });

  it('endet mit Stempel bei Bodo und ungeöffnetem Paket bei Mara', () => {
    const p = finish(neu());
    expect(p.owner('k4-stempel')).toBe('bodo');
    expect(p.owner('paket')).toBe('mara');
    expect(p.last.beats.at(-1)).toEqual({ who: 'mara', text: 'Let’s find out who resigned for you.' });
  });

  it('lässt auf den Frachtzetteln genau die 17 übrig', () => {
    const ersetzt = new Set(ZETTEL.filter((z) => z.lieferung === '41/78').flatMap((z) => z.ersetzt));
    expect(Array.from({ length: 41 }, (_, i) => i + 1).filter((n) => !ersetzt.has(n))).toEqual([17]);
    for (const z of ZETTEL.filter((x) => x.lieferung !== '41/78')) expect(z.ersetzt).toContain(17);
  });

  it('lässt aus jedem Zufallszustand mit Übergaben, Fehlern und Moduswechsel das Ende zu', () => {
    for (let seed = 1; seed <= 120; seed++) {
      const r = rng(seed);
      const pick = <T,>(l: readonly T[]) => l[Math.floor(r() * l.length)]!;
      const p = neu(pick(modes));
      let flags = 0;
      for (let i = 0; i < 250; i++) {
        p.act(randomAction(p.state, pick, r));
        const owned = CHARS.flatMap((c) => p.state.inv[c]);
        expect(new Set(owned).size).toBe(owned.length);
        const n = Object.keys(p.state.flags).length;
        expect(n).toBeGreaterThanOrEqual(flags);
        flags = n;
      }
      finish(p);
      expect(p.has('E'), `Seed ${seed}`).toBe(true);
    }
  });
});

function randomAction(s: GameState, pick: <T>(l: readonly T[]) => T, r: () => number): Action {
  const spots = engine.hotspots(s).map((h) => h.id);
  const inv = s.inv[s.active];
  const people = engine.company(s);
  const x = r();
  if (x < 0.1) return { t: 'switch', who: pick(s.unlocked) };
  if (x < 0.18) return { t: 'travel', to: pick(s.discovered) };
  if (x < 0.2) return { t: 'mode', mode: pick(modes) };
  if (x < 0.35 && people.length && inv.length) return { t: 'verb', verb: 'geben', on: pick(people), item: pick(inv) };
  if (x < 0.5 && inv.length) return { t: 'verb', verb: pick(['benutzen', 'geben'] as const), on: pick(spots), item: pick(inv) };
  if (x < 0.55 && inv.length) return { t: 'verb', verb: pick(['ansehen', 'oeffnen'] as const), on: pick(inv) };
  if (x < 0.68) {
    const d = pick(content.dialogues);
    const t = engine.topics(s, d.npc);
    if (t.length) return { t: 'topic', npc: d.npc, topic: pick(t).id };
  }
  if (x < 0.78) {
    const p = pick(content.panels);
    return { t: 'panel', panel: p.id, answer: r() < 0.5 ? p.solution : Object.fromEntries(p.fields.map((f) => [f.id, pick(f.options).id])) };
  }
  return { t: 'verb', verb: pick(['ansehen', 'nehmen', 'benutzen', 'reden', 'oeffnen'] as const), on: pick(spots) };
}
