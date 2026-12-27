import { describe, expect, it } from 'vitest';
import { chapter } from '../../src/chapters/k7';
import { Engine } from '../../src/core/engine';
import { parse, serialize } from '../../src/core/save';
import { CHARS, type Action, type GameState, type Mode } from '../../src/core/types';
import { ZETTEL } from '../../src/chapters/k4/docs';
import { CRATE_NUMBERS, CRATE_PERIODS, crateAuditFits } from '../../src/chapters/k7/panels';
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
  ['a_invoice', (p) => p.as('mara').go(FISH).topic('matthes', 'mt_ice')],
  ['a_ice', (p) => p.as('ada').go(FISH).verb('ansehen', 'tub')],
  ['a_salz', (p) => p.as('ada').go(FISH).verb('nehmen', 'fh_counter')],
  ['a_frei', (p) => p.bring('k7-salz', 'ada').as('ada').go(FISH).verb('benutzen', 'tub', 'k7-salz')],
  ['a_marke', (p) => p.bring('k7-salz', 'ada').bring('k7-marke', 'ada').as('ada').verb('benutzen', 'k7-marke', 'k7-salz')],
  ['A', (p) => p.as('mara').go(FISH).topic('matthes', 'mt_beweis')],
];
const chainB: Step[] = [
  ['b_letter', (p) => p.bring('nachweis', 'bodo').as('bodo').verb('ansehen', 'nachweis')],
  ['b_open', (p) => p.as('bodo').go(PIER).verb('benutzen', 'p_office')],
  ['b_told', (p) => p.as('bodo').go(OFFICE).topic('nissen', 'ns_winter')],
  ['b_log', (p) => p.as('ada').go(OFFICE).verb('ansehen', 'log78')],
  ['b_memory', (p) => p.as('bodo').go(OFFICE).topic('nissen', 'ns_statement')],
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
      crates: chainA.slice(0, 1), copies: chainC.slice(0, 1), mark: chainC.slice(0, 3),
      archive: chainB.slice(0, 6), years: chainB.slice(0, 7), finding: [...chainA, ...chainB, ...chainC, ending[0]!],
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

  it('hat aus überlappenden Reparaturnotizen eine eindeutige Lösung und lässt alle falschen Entwürfe folgenlos', () => {
    const p = run(neu(), chainA.slice(0, 1));
    p.as('mara').go(FISH).verb('ansehen', 'dockets');
    const panel = engine.panels.get('crates')!;
    const before = serialize(content, p.state);
    const answers: Record<string, string>[] = [{}];
    for (const n of CRATE_NUMBERS) {
      const prev = answers.splice(0);
      answers.push(...prev.flatMap(a => CRATE_PERIODS.map(x => ({ ...a, [`c${n}`]: x.id }))));
    }
    expect(answers.length).toBe(243);
    expect(answers.filter(crateAuditFits)).toEqual([panel.solution]);
    for (const answer of answers.filter(a => !crateAuditFits(a))) {
      p.panel('crates', answer);
      expect(p.last.panel).toBe('crates');
      expect(serialize(content, p.state)).toBe(before);
    }
    p.panel('crates', { y1979: 'c17', y1987: 'c17', y1993: 'c17' });
    expect(serialize(content, p.state)).toBe(before);
    p.panel('crates', panel.solution);
    expect(p.has('a_crate')).toBe(true);
    const saved = new Player('standard', parse(content, serialize(content, p.state))!, engine);
    expect(run(saved, [...chainA.slice(2), ...chainB, ...chainC, ...ending]).last.ended).toBe(true);
  });

  it('K7 repair intervals are consistent with the earlier Chapter 4 repair slips', () => {
    const answer = engine.panels.get('crates')!.solution;
    for (const n of CRATE_NUMBERS) {
      const references = ZETTEL.filter(slip => slip.lieferung === '41/78' && slip.ersetzt.includes(n));
      if (answer[`c${n}`] === 'original') expect(references).toHaveLength(0);
      else {
        expect(references).toHaveLength(1);
        const [from, to] = references[0]!.jahre.split('–').map(Number);
        const end = to === undefined ? from! : to < 100 ? Math.floor(from! / 100) * 100 + to : to;
        const early = answer[`c${n}`] === 'early';
        expect(Math.max(from!, early ? 1979 : 1988)).toBeLessThanOrEqual(Math.min(end, early ? 1987 : 1993));
      }
    }
    expect(answer).toEqual({ c4: 'late', c9: 'early', c17: 'original', c23: 'late', c33: 'early' });
  });

  it('nimmt am Archivbrett beide gültigen Reihenfolgen an und kein Gerücht', () => {
    expect(checkArchive(['receipt', 'incident', 'recovery', 'notice', 'repeat'], 'unknown').solved).toBe(true);
    expect(checkArchive(['receipt', 'incident', 'notice', 'recovery', 'repeat'], 'unknown').solved).toBe(true);
    expect(checkArchive(['receipt', 'incident', 'notice', 'recovery', 'rumour'], 'unknown').solved).toBe(false);
    // Every card is backed by a document or by what Nissen says before the board opens.
    expect(ARCHIVE_CARDS.map((c) => c.id)).toEqual(['receipt', 'incident', 'recovery', 'notice', 'repeat', 'rumour']);
    expect(content.panels.find((x) => x.id === 'archive')!.if).toEqual({ all: ['b_memory', 'b_log', 'b_memos'] });
  });

  // ---------------------------------------------------------------- the brass tag
  /** Everything that counts as progress: flags without the cosmetic ones, and who carries what. */
  const stand = (p: Player) => JSON.stringify([Object.keys(p.state.flags).filter((f) => !f.startsWith('~')).sort(), p.state.inv]);
  const worte = (p: Player) => p.last.beats.map((b) => b.text).join(' ');
  const bis = (flag: string, mode: Mode = 'standard') => run(neu(mode), chainA.slice(0, chainA.findIndex(([f]) => f === flag) + 1));

  it('zeigt die beiden Eigenschaften des Salzes, bevor man es braucht', () => {
    const p = neu().as('mara').go(FISH).verb('ansehen', 'fh_counter');
    expect(worte(p)).toMatch(/salt.*melted into holes/);
    p.verb('ansehen', 'fh_scale');
    expect(worte(p)).toMatch(/shines.*rag.*salt/);
  });

  it('gibt das Salz erst nach dem Blick aufs Eis, nur an Ada und nur einmal', () => {
    const p = neu();
    for (const c of CHARS) {
      const vor = stand(p.as(c).go(FISH));
      expect(worte(p.verb('nehmen', 'fh_counter')), c).toContain('tell me what for');
      expect(stand(p)).toBe(vor);
    }
    run(p, [chainA.find(([f]) => f === 'a_ice')!]);
    for (const c of ['mara', 'bodo'] as const) {
      expect(worte(p.as(c).go(FISH).verb('nehmen', 'fh_counter')), c).toContain('Ada');
      expect(p.owner('k7-salz')).toBeUndefined();
    }
    p.as('ada').verb('nehmen', 'fh_counter');
    expect(p.owner('k7-salz')).toBe('ada');
    const vor = stand(p);
    expect(worte(p.verb('nehmen', 'fh_counter'))).toContain('enough salt');
    expect(stand(p)).toBe(vor);
  });

  it('entspannt reicht Ada der Blick auf die Theke, standard muss sie zugreifen', () => {
    for (const mode of modes) {
      const p = bis('a_ice', mode).as('ada').go(FISH).verb('ansehen', 'fh_counter');
      expect(p.has('a_salz'), mode).toBe(mode === 'entspannt');
      expect(p.owner('k7-salz'), mode).toBe(mode === 'entspannt' ? 'ada' : undefined);
    }
    const frueh = neu('entspannt').as('ada').go(FISH).verb('ansehen', 'fh_counter');
    expect(frueh.has('a_salz')).toBe(false);
  });

  it('holt die Marke nur mit Salz aus dem Eis, für jede Figur', () => {
    const p = bis('a_salz').as('ada').go(FISH);
    let vor = stand(p);
    for (const verb of ['benutzen', 'nehmen', 'ansehen', 'oeffnen'] as const) p.verb(verb, 'tub');
    for (const item of ['kassette']) p.verb('benutzen', 'tub', item);
    expect(stand(p)).toBe(vor);
    for (const c of CHARS) {
      const q = new Player('standard', structuredClone(p.state), engine).bring('k7-salz', c).as(c).go(FISH).verb('benutzen', 'tub', 'k7-salz');
      expect(q.has('a_frei'), c).toBe(true);
      expect([q.owner('k7-marke'), q.owner('k7-salz')], c).toEqual([c, c]);
      vor = stand(q);
      expect(worte(q.verb('benutzen', 'tub', 'k7-salz'))).toContain('out already');
      expect(stand(q)).toBe(vor);
    }
  });

  it('putzt die Marke in beide Richtungen, aber nur aus einer Hand', () => {
    for (const [on, item] of [['k7-marke', 'k7-salz'], ['k7-salz', 'k7-marke']] as const) {
      const p = bis('a_frei').as('ada').verb('benutzen', on, item);
      expect(p.has('a_marke'), `${item} auf ${on}`).toBe(true);
      expect(p.last.doc).toBe('marke');
      expect([p.owner('k7-marke'), p.owner('k7-salz')]).toEqual(['ada', undefined]);
    }
    const p = bis('a_frei').bring('k7-salz', 'mara').as('mara');
    const vor = stand(p);
    p.verb('benutzen', 'k7-marke', 'k7-salz').as('ada').verb('benutzen', 'k7-marke', 'k7-salz').verb('benutzen', 'k7-marke');
    expect(stand(p)).toBe(vor);
    p.bring('k7-marke', 'mara').as('mara').verb('benutzen', 'k7-marke', 'k7-salz');
    expect(p.has('a_marke')).toBe(true);
  });

  it('hat für jeden neuen Gegenstand mindestens drei eigene Antworten auf falsche Versuche', () => {
    for (const [item, flag] of [['k7-salz', 'a_salz'], ['k7-marke', 'a_frei']] as const) {
      const own = content.reactions.filter((x) => x.item === item);
      expect(own.length, item).toBeGreaterThanOrEqual(3);
      expect(new Set(own.map((x) => x.line)).size).toBe(own.length);
      for (const { on, line } of own) {
        // The Dispatch Office only opens for Bodo, everything else is open from the start.
        const p = run(bis(flag), chainB.slice(0, 2));
        const room = content.rooms.find((x) => x.hotspots.some((h) => h.id === on))!;
        p.as('ada').go(room.id);
        const vor = stand(p);
        // Tapping an item and then a person is “use” on the phone, so both verbs must answer.
        const person = room.hotspots.find((h) => h.id === on)!.kind === 'person';
        for (const verb of person ? (['geben', 'benutzen'] as const) : (['benutzen'] as const)) {
          const q = new Player('standard', structuredClone(p.state), engine).verb(verb, on, item);
          expect(worte(q), `${verb} ${item} auf ${on}`).toBe(line);
          expect(stand(q), `${verb} ${item} auf ${on}`).toBe(vor);
        }
      }
    }
  });

  it('nennt die saubere Marke nirgends mehr grün oder unlesbar', () => {
    for (const flag of ['a_marke', 'A']) {
      for (const room of content.rooms) {
        const p = run(bis(flag), chainB.slice(0, 2)).as('ada').go(room.id);
        for (const h of room.hotspots.filter((x) => !x.exit)) {
          for (const verb of ['benutzen', 'geben'] as const) {
            p.verb(verb, h.id, 'k7-marke');
            expect(worte(p), `${flag} ${verb} ${h.id}`).not.toMatch(/green|can’t read|be able to read|Clean it|scrubbing/i);
          }
        }
      }
    }
    expect(worte(bis('a_marke').as('ada').verb('ansehen', 'k7-marke'))).toContain('W. N.');
  });

  it('nimmt die Marke als Gespräch und als Gabe an, aber erst nach der Rechnung', () => {
    const ohne = chainA.filter(([f]) => f !== 'a_invoice' && f !== 'A');
    const p = run(neu(), ohne).as('ada').go(FISH);
    const vor = stand(p);
    p.verb('geben', 'matthes', 'k7-marke');
    expect(worte(p)).toContain('Who bought it?');
    expect(stand(p)).toBe(vor);
    expect(engine.topics(p.state, 'matthes').map((x) => x.id)).not.toContain('mt_beweis');
    run(p, chainA.filter(([f]) => f === 'a_invoice'));
    const noch = () => new Player('standard', structuredClone(p.state), engine);
    const wege = [noch().as('bodo').go(FISH).topic('matthes', 'mt_beweis'), noch().as('ada').verb('geben', 'matthes', 'k7-marke'), noch().as('ada').verb('benutzen', 'matthes', 'k7-marke')];
    for (const q of wege) {
      expect(q.has('A')).toBe(true);
      expect(q.owner('k7-marke')).toBe('ada');
      // The facts of the former invoice puzzle: supplied, paid, purpose unknown, no lamps.
      for (const fact of ['delivered it', 'Harbour Office paid', 'doesn’t prove that you knew', 'doesn’t tell us where the lamps are']) expect(worte(q)).toContain(fact);
    }
  });

  it('erkennt Nissen seine Marke, ohne dass seine Kette davon abhängt', () => {
    const p = run(bis('a_marke'), chainB.slice(0, 2)).as('ada').go(OFFICE).verb('geben', 'nissen', 'k7-marke');
    expect(worte(p)).toContain('First ask me');
    run(p, chainB.slice(0, 3)).as('ada').go(OFFICE);
    const vor = stand(p);
    expect(worte(p.verb('geben', 'nissen', 'k7-marke'))).toContain('W. N., that’s me');
    expect(worte(p.topic('nissen', 'ns_marke'))).toContain('W. N., that’s me');
    expect(stand(p)).toBe(vor);
    const ohne = run(neu(), chainB);
    expect(ohne.has('B')).toBe(true);
    expect(ohne.has('a_ice')).toBe(false);
  });

  it('trennt bei Nissen Gesehenes, Gelesenes und Unbekanntes', () => {
    const p = run(neu(), chainB.slice(0, 3)).as('bodo').go(OFFICE);
    expect(engine.topics(p.state, 'nissen').map((x) => x.id)).not.toContain('ns_statement');
    run(p, chainB.slice(0, 5));
    expect(p.has('b_memory')).toBe(true);
    const q = run(neu(), chainB.slice(0, 4)).as('bodo').go(OFFICE).topic('nissen', 'ns_statement');
    for (const fact of ['the ice on the quay, and crate 17', 'It was empty', 'only read about them', 'what became of the other forty', 'don’t know whether the lamps ever turned up']) expect(worte(q)).toContain(fact);
  });

  it('lets the player challenge Nissen’s testimony without inventing evidence or losing progress', () => {
    const p = run(neu(), chainB.slice(0, 4)).as('bodo').go(OFFICE);
    const before = JSON.stringify(p.state.flags);
    for (const id of ['ns_statement_all', 'ns_statement_recovered']) {
      p.topic('nissen', id);
      expect(p.has('b_memory')).toBe(false);
      expect(JSON.stringify(p.state.flags)).toBe(before);
      expect(p.last.beats.length).toBeGreaterThan(0);
    }
    p.topic('nissen', 'ns_statement');
    expect(p.has('b_memory')).toBe(true);
    expect(finish(p).last.ended).toBe(true);
  });

  describe('alte Spielstände', () => {
    const alt = (flags: string[], mode: Mode = 'standard') => {
      const p = neu(mode);
      for (const f of flags) p.state.flags[f] = true;
      const back = parse(content, serialize(content, p.state));
      expect(back).not.toBeNull();
      p.state = back!;
      return p;
    };
    const vorher = ['a_dockets', 'a_crate', 'a_ice', 'a_invoice'];
    for (const mode of modes) {
      it(`${mode}: vor dem früheren Rechnungsrätsel geht es mit dem Salz weiter`, () => {
        const p = alt(vorher, mode);
        expect(content.goals.filter((x) => engine.holds(p.state, x.if) && !engine.holds(p.state, x.until)).map((x) => x.id)).toContain('g_a6');
        expect(finish(p).last.ended).toBe(true);
      });
      it(`${mode}: nach der früheren Kette bei Matthes taucht das Salz nicht mehr auf`, () => {
        const p = alt([...vorher, 'A'], mode);
        for (const c of CHARS) p.as(c).go(FISH).verb('nehmen', 'fh_counter').verb('ansehen', 'fh_counter').verb('ansehen', 'tub').verb('benutzen', 'tub');
        expect(p.owner('k7-salz')).toBeUndefined();
        const offen = (l: { id: string; if?: unknown; until?: unknown }[]) => l.filter((x) => engine.holds(p.state, x.if as never) && !engine.holds(p.state, x.until as never)).map((x) => x.id);
        expect(offen(content.goals).filter((x) => x.startsWith('g_a'))).toEqual([]);
        expect(offen(content.hints).filter((x) => x.startsWith('h_a'))).toEqual([]);
        expect(run(p, [...chainB, ...chainC, ...ending]).last.ended).toBe(true);
      });
      it(`${mode}: mit und ohne Nissens Aussage führt der Weg zum Ende`, () => {
        expect(finish(alt(['b_letter', 'b_open', 'b_told', 'b_log'], mode)).last.ended).toBe(true);
        expect(finish(alt(['b_letter', 'b_open', 'b_told', 'b_log', 'b_memory', 'b_memos'], mode)).last.ended).toBe(true);
      });
    }
  });

  it('lässt aus jedem Zufallszustand mit Übergaben, Fehlern und Moduswechsel das Ende zu', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const r = rng(seed);
      const pick = <T,>(l: readonly T[]) => l[Math.floor(r() * l.length)]!;
      const p = neu(pick(modes));
      if (seed % 2) run(p, all().slice(0, Math.floor(r() * 24)));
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
