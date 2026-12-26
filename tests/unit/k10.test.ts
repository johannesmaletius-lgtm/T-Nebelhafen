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

/** The hearing: a statement, the stamp in front of witnesses, the pink copies, the lamps, Quast's account, report, stamp. */
const ketteF: Step[] = [
  ['F1', (p) => p.go('k5-ratssaal').topic('quast', 'qu_eins').panel('aussage1')],
  ['f_zwei', (p) => p.go('k5-ratssaal').topic('quast', 'qu_zwei')],
  ['f_eintrag', (p) => p.go('fundbuero').verb('ansehen', 'register')],
  ['F2', (p) => p.bring('k5-stempel', 'bodo').as('bodo').go('k5-ratssaal').verb('benutzen', 'ratstisch', 'k5-stempel')],
  ['F3', (p) => p.go('k5-ratssaal').topic('quast', 'qu_drei')],
  ['F4', (p) => p.go('k5-ratssaal').topic('sommer_saal', 'ss_befund')],
  ['G', (p) => p.go('k5-ratssaal').topic('quast', 'qu_lampen')],
  ['L', (p) => p.as('bodo').go('k5-ratssaal').verb('benutzen', 'ratstisch').panel('verlustmeldung')],
  ['V', (p) => p.bring('k5-stempel', 'bodo').as('bodo').go('k5-ratssaal').verb('benutzen', 'verlust', 'k5-stempel')],
];
const ketteA: Step[] = [
  ['a_rad', (p) => p.as('ada').go('k5-uhrenboden').panel('tagesrad')],
  ['a_glocke', (p) => p.as('ada').go('k5-uhrenboden').verb('ansehen', 'schild_glocke')],
  ['a_zeit', (p) => p.as('ada').go('k5-laterne').panel('zeit')],
];
/** The third answer brings N by itself. */
const ketteN: Step[] = [
  ['n_schenk', (p) => p.as('mara').go('k5-laterne').topic('schenk', 'sk_signal')],
  ['n_matthes', (p) => p.as('mara').go('k5-hafenplatz').topic('matthes', 'mt_signal')],
  ['n_boysen', (p) => p.as('mara').go('k5-hafenplatz').topic('boysen', 'by_signal')],
];
/** String and stamp become a clapper, once the hearing is finished with the stamp. */
const kloeppel: Step[] = [
  ['b_schnur', (p) => p.as('bodo').go('fundbuero').verb('nehmen', 'schnur')],
  ['b_kloeppel', (p) => p.bring('k10-schnur', 'bodo').bring('k5-stempel', 'bodo').as('bodo').verb('benutzen', 'k5-stempel', 'k10-schnur')],
  ['a_kloeppel', (p) => p.bring('k10-kloeppel', 'bodo').as('bodo').go('k5-uhrenboden').verb('benutzen', 'glocke_rathaus', 'k10-kloeppel')],
];
/** The Friday plate only comes out once the case is closed. */
const freitag: Step[] = [
  ['a_fund', (p) => p.go('k5-ratssaal').topic('tidemann_saal', 'ts_freitag')],
  ['a_da', (p) => p.as('ada').go('fundbuero').verb('oeffnen', 'schrank')],
  ['a_blech', (p) => p.bring('k5-freitag', 'ada').as('ada').go('k5-uhrenboden').verb('benutzen', 'blaetter', 'k5-freitag')],
];
const schluss: Step[] = [['E', (p) => p.bring('k5-taste', 'ada').as('ada').go('k5-ratssaal').verb('benutzen', 'saaluhr', 'k5-taste')]];
const alles = [...ketteF, ...ketteA, ...ketteN, ...kloeppel, ...freitag, ...schluss];
const bis = (steps: Step[], flag: string): Step[] => steps.slice(0, steps.findIndex(([f]) => f === flag) + 1);
const spiele = (p: Player, steps: Step[], after?: (p: Player) => void): Player => { run(p, steps, after); return p; };
const ende = (p: Player, order: Step[][] = [ketteF, ketteA, ketteN], after?: (p: Player) => void) => spiele(p, [...order.flat(), ...kloeppel, ...freitag, ...schluss], after);

const text = (p: Player) => p.last.beats.map((b) => b.text).join('\n');
const fortschritt = (p: Player) => JSON.stringify([Object.keys(p.state.flags).filter((f) => !f.startsWith('~')).sort(), p.state.inv]);
const offen = (p: Player) => content.goals.filter((z) => (!z.if || engine.holds(p.state, z.if)) && !p.has(z.until)).map((z) => z.id);

describe('Kapitel 10', () => {
  for (const mode of modes) {
    it(`${mode}: alle sechs Reihenfolgen führen zum Ende`, () => {
      const [a, b, c] = [ketteF, ketteA, ketteN];
      for (const order of [[a, b, c], [a, c, b], [b, a, c], [b, c, a], [c, a, b], [c, b, a]]) expect(ende(neu(mode), order).last.ended).toBe(true);
    });

    it(`${mode}: verschränkt, mit Speichern und Laden nach jedem Schritt`, () => {
      const mix: Step[] = [];
      for (let i = 0; i < ketteF.length; i++) for (const k of [ketteA, ketteF, ketteN]) if (k[i]) mix.push(k[i]!);
      const p = ende(neu(mode), [mix], (x) => {
        const back = parse(content, serialize(content, x.state));
        expect(back).toEqual(x.state);
        x.state = back!;
      });
      expect(p.has('E')).toBe(true);
    });
  }

  it('does not tell the player Quast is the culprit before the hearing', () => {
    const intro = JSON.stringify(content.intro);
    expect(intro).not.toMatch(/he cancelled Friday|nobody would look into|Quast.*cancelled Friday/i);
    const p = neu();
    p.as('ada').go('k5-uhrenboden').verb('ansehen', 'schild_glocke');
    p.go('k5-ratssaal').topic('rux', 'rx_glocke');
    expect(text(p)).not.toMatch(/Quast signed|Quast.*midnight/i);
    expect(ende(neu()).last.ended).toBe(true);
    const confession = content.dialogues.find((d) => d.npc === 'quast')!.topics.find((t) => t.id === 'qu_lampen')!;
    expect(JSON.stringify(confession.lines)).toContain('So you cancelled Friday too.');
  });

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
    const p = spiele(neu(), bis(ketteF, 'L'));
    p.as('ada').go('k5-ratssaal').topic('tidemann_saal', 'ts_frueh').go('fundbuero').verb('oeffnen', 'schrank');
    expect(p.owner('k5-freitag')).toBeUndefined();
    spiele(p, [ketteF.at(-1)!, freitag[0]!]);
    p.as('mara').go('fundbuero').verb('oeffnen', 'schrank');
    expect(p.owner('k5-freitag')).toBeUndefined();
    spiele(p, freitag.slice(1, 2));
    expect(p.owner('k5-freitag')).toBe('ada');
  });

  it('holt für Quasts Bericht alle in den Ratssaal', () => {
    const p = spiele(neu(), bis(ketteF, 'F4'));
    p.as('ada').go('k5-laterne').as('mara').go('k5-hafenplatz').as('bodo').go('k5-ratssaal').topic('quast', 'qu_lampen');
    for (const c of CHARS) expect(p.state.pos[c].room).toBe('k5-ratssaal');
  });

  it('gibt auf jede falsche Antwort eine Rückmeldung und keinen Fortschritt', () => {
    const vor: Record<string, [Step[], string, 'mara' | 'bodo' | 'ada']> = {
      aussage1: [[], 'k5-ratssaal', 'bodo'],
      verlustmeldung: [bis(ketteF, 'G'), 'k5-ratssaal', 'bodo'],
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

  it('lässt beim Tagesrad nur eine Kombination gelten', () => {
    const panel = engine.panels.get('tagesrad')!;
    const [rad, kupplung] = panel.fields.map((f) => f.options.map((o) => o.id));
    const gut = rad!.flatMap((r) => kupplung!.map((k) => [r, k] as const))
      .filter(([r, k]) => Number(r.slice(1)) * (k === 'vorgelege' ? 2 : 1) === 24 && k === 'direkt');
    expect(gut).toEqual([[panel.solution.rad, panel.solution.kupplung]]);
  });

  it('sendet erst, wenn Fall, Uhr, Glocke und Bescheid fertig sind', () => {
    const p = spiele(neu(), ketteA);
    const druck = () => p.as('ada').go('k5-ratssaal').verb('benutzen', 'saaluhr', 'k5-taste');
    const noch = (grund: RegExp) => {
      druck();
      expect(p.has('E')).toBe(false);
      expect(p.owner('k5-taste')).toBe('ada');
      expect(text(p)).toMatch(grund);
    };
    noch(/case is open/);
    spiele(p, ketteF);
    noch(/isn’t ready to show a Friday/);
    spiele(p, freitag);
    expect(p.has('A')).toBe(false);
    noch(/no clapper/);
    spiele(p, kloeppel);
    expect(p.has('A')).toBe(true);
    noch(/Mara still has to tell/);
    spiele(p, ketteN);
    expect(p.has('N')).toBe(true);
    p.as('mara').bring('k5-taste', 'mara').go('k5-ratssaal').verb('benutzen', 'saaluhr', 'k5-taste');
    expect(p.has('E')).toBe(false);
    p.bring('k5-taste', 'ada');
    druck();
    expect(p.has('E')).toBe(true);
  });

  // ---------------------------------------------------------------- the stamp in front of witnesses
  for (const mode of modes) for (const on of ['ratstisch', 'rux'] as const) for (const verb of ['benutzen', 'geben'] as const) {
    it(`${mode}: zeigt den Stempel mit ${verb} an ${on}, erst nach der Frage und dem Blick ins Register`, () => {
      const p = spiele(neu(mode), bis(ketteF, 'F1'));
      const zeigen = () => p.as('bodo').go('k5-ratssaal').verb(verb, on, 'k5-stempel');
      expect(text(zeigen())).toMatch(/Nobody has asked about the stamp yet/);
      spiele(p, [ketteF[1]!]);
      expect(text(zeigen())).toMatch(/what do I compare it with/);
      expect(p.has('F2')).toBe(false);
      spiele(p, [ketteF[2]!]);
      p.as('ada').go('k5-laterne');
      zeigen();
      expect(p.has('F2')).toBe(true);
      expect(p.owner('k5-stempel')).toBe('bodo');
      for (const c of CHARS) expect(p.state.pos[c].room).toBe('k5-ratssaal');
      expect(text(zeigen())).toMatch(/Once is enough/);
    });
  }

  it('lässt nur Bodo den Stempel vorführen', () => {
    for (const who of ['mara', 'ada'] as const) {
      const p = spiele(neu(), bis(ketteF, 'f_eintrag')).bring('k5-stempel', who);
      expect(text(p.as(who).go('k5-ratssaal').verb('benutzen', 'ratstisch', 'k5-stempel'))).toMatch(/He should show it himself/);
      expect(p.has('F2')).toBe(false);
    }
  });

  it('zählt den Blick ins Register auch, wenn er vor der Frage kam', () => {
    const p = neu().as('mara').go('fundbuero').verb('ansehen', 'register');
    expect(p.has('f_eintrag')).toBe(false);
    spiele(p, [...ketteF.slice(0, 2), ketteF[3]!]);
    expect(p.has('F2')).toBe(true);
  });

  it('nimmt auch den Stempel direkt am Register, will ihn aber vor Zeugen sehen', () => {
    const p = spiele(neu(), bis(ketteF, 'f_zwei')).as('bodo').go('fundbuero').verb('benutzen', 'register', 'k5-stempel');
    expect(p.has('f_eintrag')).toBe(true);
    expect(p.has('F2')).toBe(false);
    expect(text(p)).toMatch(/Ms Sommer has to see that herself/);
    spiele(p, [ketteF[3]!]);
  });

  it('erzählt in den Gesprächen, was früher zwei Rätsel zeigten', () => {
    const p = spiele(neu(), bis(ketteF, 'F3'));
    expect(text(p)).toMatch(/pink for the ship[\s\S]*Those are mine/);
    spiele(p, bis(ketteF, 'F4').slice(-1));
    expect(text(p)).toMatch(/Forty-one lamps[\s\S]*29 December 1978[\s\S]*number 17[\s\S]*It was copied/);
  });

  // ---------------------------------------------------------------- the clapper
  it('gibt die Schnur erst, wenn etwas fehlt, und nur Bodo', () => {
    const p = neu().as('bodo').go('fundbuero').verb('nehmen', 'schnur');
    expect(p.owner('k10-schnur')).toBeUndefined();
    expect(text(p)).toMatch(/nothing to tie up/);
    p.as('ada').go('k5-uhrenboden').verb('ansehen', 'glocke_rathaus').go('fundbuero').verb('nehmen', 'schnur');
    expect(p.owner('k10-schnur')).toBeUndefined();
    expect(text(p)).toMatch(/Bodo ties the better knots/);
    p.as('bodo').go('fundbuero').verb('nehmen', 'schnur');
    expect(p.owner('k10-schnur')).toBe('bodo');
    expect(text(p.verb('nehmen', 'schnur'))).toMatch(/that’s enough/);
  });

  it('merkt sich die leere Glocke, egal wer sie wie untersucht', () => {
    const wege: ((p: Player) => Player)[] = [
      (p) => p.verb('ansehen', 'glocke_rathaus'), (p) => p.verb('benutzen', 'glocke_rathaus'),
      (p) => p.verb('ansehen', 'schild_glocke'), (p) => p.verb('benutzen', 'glocke_rathaus', p.state.inv[p.state.active][0]),
    ];
    for (const who of CHARS) for (const [i, weg] of wege.entries()) {
      if (i === 3 && who !== 'bodo') continue;
      const p = weg(neu().as(who).go('k5-uhrenboden'));
      expect(p.has('a_glocke'), `${who} ${i}`).toBe(true);
      expect(text(p)).toMatch(/empty hook/);
    }
  });

  for (const mode of modes) {
    it(`${mode}: bindet den Stempel erst nach der Sitzung an die Schnur, in beiden Richtungen`, () => {
      for (const [a, b] of [['k5-stempel', 'k10-schnur'], ['k10-schnur', 'k5-stempel']] as const) {
        const p = spiele(neu(mode), [...bis(ketteF, 'L'), ketteA[1]!, kloeppel[0]!]);
        expect(text(p.as('bodo').verb('benutzen', a, b))).toMatch(/hearing still needs the stamp/);
        expect(p.owner('k5-stempel')).toBe('bodo');
        spiele(p, [ketteF.at(-1)!]);
        p.verb('benutzen', a, b);
        expect(p.owner('k10-kloeppel')).toBe('bodo');
        expect(p.owner('k5-stempel')).toBeUndefined();
        expect(p.owner('k10-schnur')).toBeUndefined();
        spiele(p, [kloeppel[2]!]);
        expect(p.owner('k10-kloeppel')).toBeUndefined();
        expect(text(p.as('mara').go('k5-uhrenboden').verb('ansehen', 'glocke_rathaus'))).toMatch(/NZ 4 stamp hangs inside/);
      }
    });

    it(`${mode}: bindet auch direkt am Regal, aber nicht vor dem Ende der Sitzung`, () => {
      const p = spiele(neu(mode), [...bis(ketteF, 'L'), ketteA[1]!]).as('bodo').go('fundbuero').verb('benutzen', 'schnur', 'k5-stempel');
      expect(text(p)).toMatch(/hearing still needs the stamp/);
      spiele(p, [ketteF.at(-1)!]).as('bodo').go('fundbuero').verb('benutzen', 'schnur', 'k5-stempel');
      expect(p.owner('k10-kloeppel')).toBe('bodo');
      spiele(p, [kloeppel[2]!, ...ketteA, ...ketteN, ...freitag, ...schluss]);
    });
  }

  it('erledigt das Binden und Aufhängen im entspannten Modus an der Glocke in einem Zug, im Standard nicht', () => {
    for (const mode of modes) for (const item of ['k5-stempel', 'k10-schnur']) {
      const p = spiele(neu(mode), [...ketteF, ketteA[1]!, kloeppel[0]!]).as('bodo').go('k5-uhrenboden').verb('benutzen', 'glocke_rathaus', item);
      expect(p.has('a_kloeppel'), `${mode} ${item}`).toBe(mode === 'entspannt');
      expect(p.owner('k5-stempel')).toBe(mode === 'entspannt' ? undefined : 'bodo');
      expect(p.owner('k10-schnur')).toBe(mode === 'entspannt' ? undefined : 'bodo');
    }
  });

  it('lässt nur Bodo binden und aufhängen', () => {
    const p = spiele(neu(), [...ketteF, ketteA[1]!, kloeppel[0]!]).bring('k5-stempel', 'mara').bring('k10-schnur', 'mara').as('mara');
    expect(text(p.verb('benutzen', 'k5-stempel', 'k10-schnur'))).toMatch(/He should do it/);
    expect(p.has('b_kloeppel')).toBe(false);
    spiele(p, [kloeppel[1]!]).bring('k10-kloeppel', 'ada').as('ada').go('k5-uhrenboden').verb('benutzen', 'glocke_rathaus', 'k10-kloeppel');
    expect(p.has('a_kloeppel')).toBe(false);
    expect(p.owner('k10-kloeppel')).toBe('ada');
    spiele(p, [kloeppel[2]!]);
  });

  it('beantwortet falsche Versuche mit Stempel, Schnur und Klöppel eigens und ohne Fortschritt', () => {
    const offen: Step[] = [...bis(ketteF, 'f_zwei'), ketteA[1]!, kloeppel[0]!];
    const fertig: Step[] = [...ketteF, ketteA[1]!, ...kloeppel.slice(0, 2)];
    const faelle: [Step[], string, [string, string[]][]][] = [
      [offen, 'k5-stempel', [
        ['k5-ratssaal', ['quast', 'sommer_saal', 'tidemann_saal', 'aushang', 'eingang', 'k5-durchschlaege']],
        ['fundbuero', ['stempelkarussell', 'schnur']],
        ['k5-uhrenboden', ['glocke_rathaus', 'gewichte']],
      ]],
      [offen, 'k10-schnur', [
        ['k5-uhrenboden', ['glocke_rathaus', 'gewichte', 'werkbank', 'uhrwerk']],
        ['fundbuero', ['klingel', 'kater_stuhl', 'schrank']],
        ['k5-hafenplatz', ['moewe', 'boysen']],
        ['k5-ratssaal', ['quast', 'tidemann_saal', 'k5-durchschlaege']],
      ]],
      [fertig, 'k10-kloeppel', [
        ['fundbuero', ['klingel', 'stempelkarussell']],
        ['k5-uhrenboden', ['uhrwerk']],
        ['k5-laterne', ['linse']],
        ['k5-hafenplatz', ['boysen']],
        ['k5-ratssaal', ['quast', 'rux', 'tidemann_saal', 'sommer_saal']],
      ]],
    ];
    const eigene = new Set([...content.rules.flatMap((x) => x.lines ?? []), ...content.reactions.map((x) => x.line)].map((l) => (typeof l === 'string' ? l : l[1])));
    for (const [steps, item, orte] of faelle) {
      const gesagt = new Set<string>();
      for (const [room, ziele] of orte) for (const on of ziele) {
        const p = spiele(neu(), steps).as('bodo').go(room);
        const vorher = fortschritt(p);
        p.verb('benutzen', on, item);
        expect(fortschritt(p), `${item} ${on}`).toBe(vorher);
        expect(p.last.beats.length, `${item} ${on}`).toBeGreaterThan(0);
        for (const b of p.last.beats) expect(eigene.has(b.text), `${item} ${on}: ${b.text}`).toBe(true);
        expect(gesagt.has(text(p)), `${item} ${on}: keine eigene Antwort`).toBe(false);
        gesagt.add(text(p));
      }
    }
  });

  // ---------------------------------------------------------------- old saves
  it('führt alte Spielstände weiter, auch solche ohne Klöppel', () => {
    const alt = (flags: string[], bauen?: (s: GameState) => void) => {
      const s = neu().state;
      for (const f of flags) s.flags[f] = true;
      bauen?.(s);
      const p = neu();
      p.state = parse(content, serialize(content, s))!;
      return p;
    };
    // Middle of the hearing, three old statements answered.
    ende(alt(['F1', 'F2', 'F3', 'F4']), [bis(ketteF, 'V').slice(6), ketteA, ketteN]);
    ende(alt(['F1', 'n_schenk', 'n_matthes', 'n_boysen']));
    // Case closed, wheel in, plate not yet: the clapper is new for this save, the stamp is still there.
    const V = ['F1', 'F2', 'F3', 'F4', 'G', 'L', 'V'];
    ende(alt([...V, 'a_rad', 'a_glocke', 'a_zeit', 'N', 'n_schenk', 'n_matthes', 'n_boysen'], (s) => { s.inv.ada.push('k5-taste'); }), []);
    // Clock already ready before there was a clapper: only the signal is left, and nobody asks for a clapper.
    const p = alt([...V, 'a_rad', 'a_glocke', 'a_zeit', 'a_fund', 'a_da', 'a_blech', 'A', 't_uhr_bereit', 'N', 'n_schenk', 'n_matthes', 'n_boysen'], (s) => { s.inv.ada.push('k5-taste'); });
    expect(offen(p)).toEqual(['z_e']);
    spiele(p, schluss);
    expect(text(p)).toMatch(/the bell strikes\. Eight times/);
    expect(text(p)).not.toMatch(/NZ 4 stamp/);
  });

  it('lässt am Ende kein Ziel und keinen Hinweis offen', () => {
    const p = ende(neu());
    expect(text(p)).toMatch(/NZ 4 stamp strikes the bell/);
    expect(offen(p)).toEqual([]);
    expect(content.hints.filter((h) => engine.holds(p.state, h.if) && !p.has(h.until)).map((h) => h.id)).toEqual([]);
  });

  // ---------------------------------------------------------------- texts
  it('sagt beim ersten Betreten jedes Raums einmal, wo man ist, auch mit der Karte', () => {
    for (const [room, wo] of [['k5-hafenplatz', /Harbour Square/], ['fundbuero', /Lost Property Office/], ['k5-uhrenboden', /clock loft/], ['k5-laterne', /lantern room/]] as const) {
      const p = neu();
      p.act({ t: 'travel', to: room });
      expect(text(p)).toMatch(wo);
      p.go('k5-ratssaal').act({ t: 'travel', to: room });
      expect(text(p)).not.toMatch(wo);
    }
  });

  it('hält jede Sprechblase kurz', () => {
    const zeilen = [
      ...(content.intro ?? []), ...content.rules.flatMap((x) => x.lines ?? []), ...content.triggers.flatMap((x) => x.lines ?? []),
      ...content.dialogues.flatMap((d) => [...d.greet, ...(d.again ?? []), ...d.topics.flatMap((t) => t.lines ?? [])]),
      ...content.panels.flatMap((x) => [...x.lines, ...x.otherwise, ...x.wrong.flatMap((w) => w.lines)]),
    ].map((l) => (typeof l === 'string' ? l : l[1]));
    expect(zeilen.length).toBeGreaterThan(300);
    expect(zeilen.filter((l) => l.length > 150)).toEqual([]);
  });

  it('gibt den letzten Satz Bodo oder Mara', () => {
    const last = ende(neu()).last.beats.at(-1)!;
    expect(['bodo', 'mara']).toContain(last.who);
    expect(last.text).toBe('Promise.');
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
