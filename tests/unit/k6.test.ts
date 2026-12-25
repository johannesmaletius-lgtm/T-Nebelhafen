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
  ['a_zeit', (p) => p.as('ada').go('funkwerkstatt').verb('ansehen', 'radio')],
  ['a_bank', (p) => p.go('k6-flat').topic('edda', 'ed_bank')],
  ['A', (p) => p.as('ada').go('k6-flat').panel('abtest')],
];
/** Bringt Zettel zu Bodo, wo immer sie nach einem Zufallslauf gerade sind. */
const beiBodo = (p: Player, ...items: string[]) => items.reduce((x, i) => (x.owner(i) ? x.bring(i, 'bodo') : x), p).as('bodo');
const blatt = (p: Player) => (p.owner('k6-haelfte') ? 'k6-haelfte' : 'k6-protokoll');
const kFund: Step[] = [
  ['b_fach', (p) => p.as('bodo').go('k6-relay').panel('register')],
  ['b_haelfte', (p) => beiBodo(p, 'k6-protokoll').go('k6-relay').verb('nehmen', 'papierstapel')],
];
const kKanne: Step = ['b_kanne', (p) => p.as('bodo').go('k6-relay').verb('oeffnen', 'thermos')];
const kTee: Step = ['b_tee', (p) => beiBodo(p, blatt(p)).go('k6-relay').verb('benutzen', 'thermos', blatt(p))];
const kPasst: Step = ['b_passt', (p) => beiBodo(p, 'k6-protokoll', 'k6-haelfte').verb('benutzen', 'k6-protokoll', 'k6-haelfte')];
const kFolge: Step = ['B', (p) => p.as('mara').go('k6-relay').panel('folge')];
const kB: Step[] = [...kFund, kKanne, kTee, kPasst, kFolge];
const kC: Step[] = [
  ['c_vermerk', (p) => p.as('bodo').go('k6-flat').topic('edda', 'ed_vermerk')],
  ['c_zettel', (p) => p.bring('k6-vermerk', 'bodo').as('bodo').go('k2-foyer').verb('geben', 'rux', 'k6-vermerk')],
  ['c_schein', (p) => p.bring('nachweis', 'bodo').as('bodo').go('k2-foyer').verb('geben', 'rux', 'nachweis')],
  ['c_uhr', (p) => p.as('ada').go('k2-foyer').panel('uhren')],
  ['C', (p) => p.as('mara').go('k5-uhrenboden').panel('schilder')],
];
const schluss: Step[] = [
  ['S', (p) => p.go('k6-flat').topic('edda', 'ed_befund')],
  ['E', (p) => p.as('bodo').go('k6-flat').panel('vermerk')],
];
const text = (p: Player) => p.last.beats.map((b) => b.text).join(' ');
const ende = (p: Player, order: Step[][] = [kA, kB, kC], after?: (p: Player) => void) => run(p, [...start, ...order.flat(), ...schluss], after);

describe('Kapitel 6', () => {
  for (const mode of modes) {
    it(`${mode}: alle sechs Reihenfolgen führen zum Ende`, () => {
      for (const order of [[kA, kB, kC], [kA, kC, kB], [kB, kA, kC], [kB, kC, kA], [kC, kA, kB], [kC, kB, kA]]) expect(ende(neu(mode), order).last.ended).toBe(true);
    });

    it(`${mode}: verschränkt, mit Speichern und Laden nach jedem Schritt`, () => {
      const mix: Step[] = [];
      for (let i = 0; i < 6; i++) for (const k of [kC, kA, kB]) if (k[i]) mix.push(k[i]!);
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
      abtest: [[...start, ...kA.slice(0, 2)], 'ada', 'k6-flat'],
      register: [start, 'bodo', 'k6-relay'],
      folge: [[...start, ...kB.slice(0, -1)], 'mara', 'k6-relay'],
      uhren: [[...start, ...kC.slice(0, 3)], 'ada', 'k2-foyer'],
      schilder: [[...start, ...kC.slice(0, 4)], 'mara', 'k5-uhrenboden'],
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
      ['mara', 'k6-flat', 'abtest', /Ada/], ['ada', 'k6-relay', 'register', /Bodo/], ['ada', 'k6-relay', 'folge', /Mara/],
      ['mara', 'k6-flat', 'vermerk', /Bodo/],
    ];
    for (const [who, room, panel, name] of faelle) {
      p.as(who).go(room).panel(panel);
      expect(p.last.panel).toBeUndefined();
      expect(p.last.beats.map((b) => b.text).join(' '), `${who} ${panel}`).toMatch(name);
    }
    for (const who of ['mara', 'bodo'] as const) {
      p.as(who).go('funkwerkstatt').verb('ansehen', 'radio');
      expect(text(p), who).toMatch(/Ada/);
      expect(p.has('a_zeit')).toBe(false);
    }
  });

  it('schickt vor dem Gespräch mit Edda niemanden zu früh an den Empfänger', () => {
    const p = run(neu(), start.slice(0, 1));
    p.as('ada').go('funkwerkstatt').verb('ansehen', 'radio');
    expect(p.has('a_zeit')).toBe(false);
    expect(text(p)).toMatch(/Edda/);
  });

  it('liest das Empfangsprotokoll mit jedem naheliegenden Griff und zeigt das Blatt', () => {
    for (const [verb, on, item] of [['ansehen', 'radio'], ['benutzen', 'radio'], ['oeffnen', 'radio'], ['benutzen', 'radio', 'kassette'], ['benutzen', 'rekorder', 'kassette']] as const) {
      const p = run(neu(), start);
      p.bring('kassette', 'ada').as('ada').go('funkwerkstatt').verb(verb, on, item);
      expect(p.has('a_zeit'), `${verb} ${on} ${item ?? ''}`).toBe(true);
      expect(p.last.doc).toBe('empfang');
      expect(text(p)).toMatch(/Thursday 11 November, 21:10/);
    }
  });

  it('erzählt Edda alle drei Befunde im Gespräch, erst wenn alle da sind', () => {
    const p = run(neu(), [...start, ...kA, ...kB]);
    p.go('k6-flat').topic('edda', 'ed_befund');
    expect(p.has('S')).toBe(false);
    run(p, kC).go('k6-flat').topic('edda', 'ed_befund');
    expect(p.has('S')).toBe(true);
    // Was früher das Sortieren gezeigt hat, muss weiter zu lesen sein: gemessen, behauptet, geändert.
    for (const fact of [/21:10/, /04:20/, /28:20/, /23:45/, /only the official display/i]) expect(text(p)).toMatch(fact);
    for (const c of CHARS) expect(p.state.pos[c].room).toBe('k6-flat');
  });

  describe('das zerrissene Protokoll', () => {
    const unten = (mode: Mode = 'standard') => run(neu(mode), [...start, kFund[0]!]);
    const oben = (mode: Mode = 'standard') => run(neu(mode), [...start, ...kFund]);

    it('Standard: Ansehen zeigt nur den frischen Riss, erst Nehmen, Benutzen, Öffnen oder Anhalten bringt die Hälfte', () => {
      const p = unten();
      p.as('bodo').go('k6-relay').verb('ansehen', 'papierstapel');
      expect(p.has('b_haelfte')).toBe(false);
      expect(text(p)).toMatch(/torn/);
      for (const [verb, item] of [['nehmen'], ['benutzen'], ['oeffnen'], ['benutzen', 'k6-protokoll']] as const) {
        const q = unten();
        q.as('bodo').go('k6-relay').verb(verb, 'papierstapel', item);
        expect(q.owner('k6-haelfte'), `${verb} ${item ?? ''}`).toBe('bodo');
      }
    });

    it('Entspannt: Ansehen genügt, und der Tee geht ohne vorheriges Öffnen', () => {
      const p = unten('entspannt');
      p.as('bodo').go('k6-relay').verb('ansehen', 'papierstapel');
      expect(p.owner('k6-haelfte')).toBe('bodo');
      p.verb('benutzen', 'thermos', 'k6-haelfte');
      expect(p.has('b_tee') && p.has('b_kanne')).toBe(true);
    });

    it('gibt die Hälfte nur, wer die untere zum Vergleich dabeihat, und sagt das den anderen', () => {
      const p = unten();
      for (const verb of ['ansehen', 'nehmen', 'benutzen', 'oeffnen'] as const) {
        p.as('mara').go('k6-relay').verb(verb, 'papierstapel');
        expect(p.has('b_haelfte')).toBe(false);
        expect(text(p)).toMatch(/log sheet/);
      }
      p.bring('k6-protokoll', 'mara').as('mara').verb('nehmen', 'papierstapel');
      expect(p.owner('k6-haelfte')).toBe('mara');
    });

    it('zeigt vor dem Fund im Schrank nur leeres Papier', () => {
      const p = run(neu(), start);
      for (const verb of ['ansehen', 'nehmen', 'benutzen'] as const) p.as('bodo').go('k6-relay').verb(verb, 'papierstapel');
      expect(p.has('b_haelfte')).toBe(false);
    });

    it('macht die Schrift erst mit offener Kanne sichtbar', () => {
      const p = oben();
      p.as('bodo').go('k6-relay').verb('benutzen', 'thermos', 'k6-haelfte');
      expect(p.has('b_tee')).toBe(false);
      expect(text(p)).toMatch(/shut/);
      p.verb('oeffnen', 'thermos').verb('benutzen', 'thermos', 'k6-haelfte');
      expect(p.has('b_tee')).toBe(true);
      expect(text(p)).toMatch(/21:10.*FRI/);
      p.verb('ansehen', 'k6-haelfte');
      expect(p.last.doc).toBe('oben');
      p.verb('benutzen', 'thermos', 'k6-haelfte');
      expect(text(p)).toMatch(/enough/);
    });

    it('nimmt auch Adas alten Tee aus der Werkstatt', () => {
      const p = oben();
      p.as('bodo').go('funkwerkstatt').verb('benutzen', 'tee', 'k6-haelfte');
      expect(p.has('b_tee')).toBe(true);
      expect(p.has('b_kanne')).toBe(false);
      expect(run(p, [kPasst]).has('b_ganz')).toBe(true);
    });

    it('fügt die Hälften in beiden Richtungen und vor oder nach dem Tee zusammen', () => {
      for (const [a, b] of [['k6-protokoll', 'k6-haelfte'], ['k6-haelfte', 'k6-protokoll']] as const) {
        const erst = oben();
        erst.as('bodo').verb('benutzen', a, b);
        expect(erst.has('b_passt') && !erst.has('b_ganz')).toBe(true);
        expect(text(erst)).toMatch(/blank/);
        expect(erst.owner('k6-haelfte')).toBeUndefined();
        erst.verb('ansehen', 'k6-protokoll');
        expect(erst.last.doc).toBeUndefined();
        run(erst, [kKanne, kTee]);
        expect(erst.has('b_ganz')).toBe(true);
        const dann = run(oben(), [kKanne, kTee]);
        dann.as('bodo').verb('benutzen', a, b);
        expect(dann.has('b_ganz')).toBe(true);
        for (const p of [erst, dann]) {
          expect(p.owner('k6-protokoll')).toBe('bodo');
          p.verb('ansehen', 'k6-protokoll');
          expect(p.last.doc).toBe('protokoll');
        }
      }
    });

    it('lässt die lesbare untere Hälfte vom Tee weg', () => {
      const p = run(unten(), [kKanne]);
      for (const [room, on] of [['k6-relay', 'thermos'], ['funkwerkstatt', 'tee']] as const) {
        p.as('bodo').go(room).verb('benutzen', on, 'k6-protokoll');
        expect(text(p)).toMatch(/blur/);
        expect(p.has('b_tee')).toBe(false);
      }
    });

    it('antwortet auf kluge Fehlversuche einzeln und ohne Fortschritt', () => {
      const orte: Record<string, string[]> = {
        'k6-relay': ['fenster_r', 'wahlkasten', 'schreiber', 'schrank_r', 'kranbild'],
        'k6-flat': ['fenster_w', 'handbuch', 'stempel_edda', 'edda'],
        funkwerkstatt: ['fenster_funk', 'heizung'],
        'k2-foyer': ['rux'],
      };
      const p = oben();
      const flags = JSON.stringify(Object.keys(p.state.flags).filter((f) => f.startsWith('b_')));
      const seen = new Set<string>();
      let n = 0;
      for (const [room, ziele] of Object.entries(orte)) for (const on of ziele) {
        expect(engine.hotspots(p.as('bodo').go(room).state).map((h) => h.id)).toContain(on);
        p.verb(on === 'edda' || on === 'rux' ? 'geben' : 'benutzen', on, 'k6-haelfte');
        seen.add(text(p));
        n++;
        expect(p.owner('k6-haelfte'), on).toBe('bodo');
      }
      expect(n).toBe(12);
      expect(seen.size).toBe(n);
      expect(JSON.stringify(Object.keys(p.state.flags).filter((f) => f.startsWith('b_')))).toBe(flags);
    });

    it('lässt den Abend erst ordnen, wenn das Protokoll ganz ist', () => {
      const p = neu();
      const zu = (why: RegExp) => {
        p.as('mara').go('k6-relay').panel('folge');
        expect(p.has('B')).toBe(false);
        expect(text(p)).toMatch(why);
      };
      run(p, start);
      zu(/Bodo/);
      run(p, [kFund[0]!]);
      zu(/21:10/);
      run(p, [kFund[1]!, kKanne, kTee]);
      zu(/21:10/);
      run(p, [kPasst]);
      p.as('mara').go('k6-relay').panel('folge');
      expect(p.has('B')).toBe(true);
    });
  });

  it('nimmt an Rux’ Schalter Benutzen wie Geben an, denn am Handy tippt man Gegenstand und Person an', () => {
    for (const flag of ['c_zettel', 'c_schein']) {
      const vor = run(neu(), [...start, ...kC.slice(0, kC.findIndex(([f]) => f === flag))]);
      const item = flag === 'c_zettel' ? 'k6-vermerk' : 'nachweis';
      vor.bring(item, 'bodo').as('bodo').go('k2-foyer');
      const wege = (['geben', 'benutzen'] as const).map((verb) => new Player('standard', structuredClone(vor.state), engine).verb(verb, 'rux', item));
      expect(wege.map((p) => p.has(flag)), flag).toEqual([true, true]);
      expect(wege[1]!.last.beats).toEqual(wege[0]!.last.beats);
    }
  });

  describe('alte Spielstände', () => {
    const alt = (p: Player, flags: string[], weg: string[] = []) => {
      const raw = JSON.parse(serialize(content, p.state));
      for (const f of flags) raw.state.flags[f] = true;
      for (const f of weg) delete raw.state.flags[f];
      p.state = parse(content, JSON.stringify(raw))!;
      return p;
    };

    it('mitten in der alten Funkstation: Die Hälfte liegt noch auf dem Stapel, das Ende bleibt erreichbar', () => {
      const p = alt(run(neu(), [...start, kFund[0]!]), []);
      p.as('bodo').go('k6-relay').verb('nehmen', 'papierstapel');
      expect(p.owner('k6-haelfte')).toBe('bodo');
      expect(ende(p).has('E')).toBe(true);
    });

    it('nach der alten Reihenfolge: kein neues Rätsel mehr, das ganze Blatt bleibt lesbar', () => {
      const p = alt(run(neu(), [...start, kFund[0]!]), ['B']);
      for (const verb of ['ansehen', 'nehmen', 'benutzen', 'oeffnen'] as const) p.as('bodo').go('k6-relay').verb(verb, 'papierstapel');
      expect(p.owner('k6-haelfte')).toBeUndefined();
      p.verb('ansehen', 'k6-protokoll');
      expect(p.last.doc).toBe('protokoll');
      const offen = [...content.goals, ...content.hints].filter((z) => engine.holds(p.state, z.if) && !p.has(z.until)).map((z) => z.id);
      expect(offen.filter((z) => /^[zh]_b/.test(z))).toEqual([]);
      expect(ende(p, [kA, kC]).has('E')).toBe(true);
    });

    it('vor dem alten Sortieren: Edda hört die Befunde im Gespräch', () => {
      const p = alt(run(neu(), [...start, ...kA, kFund[0]!, ...kC]), ['B', 'D']);
      p.go('k6-flat').topic('edda', 'ed_befund');
      expect(p.has('S')).toBe(true);
    });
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
      if (seed % 2) run(p, [...start, ...kC, ...kB, ...kA].slice(0, Math.floor(r() * 16)));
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
