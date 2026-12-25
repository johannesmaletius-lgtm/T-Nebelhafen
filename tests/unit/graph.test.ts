import { describe, expect, it } from 'vitest';
import { chapter1 } from '../../src/content/chapter1';
import { parse, serialize } from '../../src/core/save';
import { CHARS, type Action, type GameState, type Mode } from '../../src/core/types';
import { Player, chainA, chainB, chainC, chainP, engine, finish, rng } from './helpers';

const orders = [
  [chainA, chainB, chainC], [chainA, chainC, chainB], [chainB, chainA, chainC],
  [chainB, chainC, chainA], [chainC, chainA, chainB], [chainC, chainB, chainA],
];
const modes: Mode[] = ['standard', 'entspannt'];

describe('Rätselgraph', () => {
  for (const mode of modes) {
    it(`${mode}: alle sechs Reihenfolgen führen zum Ende`, () => {
      for (const order of orders) expect(finish(new Player(mode), order).last.ended).toBe(true);
    });

    it(`${mode}: verschränkte Ketten mit Figurwechsel nach jedem Schritt`, () => {
      const mix = [];
      for (let i = 0; i < 9; i++) for (const ch of [chainC, chainB, chainA]) if (ch[i]) mix.push(ch[i]!);
      expect(finish(new Player(mode), [mix]).last.ended).toBe(true);
    });

    it(`${mode}: Speichern und Laden nach jedem Schritt ändert nichts`, () => {
      const p = finish(new Player(mode), undefined, (x) => {
        const back = parse(chapter1, serialize(chapter1, x.state));
        expect(back).toEqual(x.state);
        x.state = back!;
      });
      expect(p.has('E')).toBe(true);
    });
  }

  it('gibt das Funkrätsel in Entspannt ohne Senderkalender frei, in Standard nicht', () => {
    for (const mode of modes) {
      const p = new Player(mode);
      const kette = chainB.filter(([flag]) => flag !== 'b_kalender' && flag !== 'B2');
      for (const [, tu] of [...chainP, ...kette]) tu(p);
      expect(p.has('b_signal'), mode).toBe(mode === 'entspannt');
    }
  });

  it('hält die Abhängigkeiten ein: ohne Vorstufe keine Lösung', () => {
    const p = new Player();
    p.panel('karte').panel('formular').panel('buch');
    expect(Object.keys(p.state.flags)).toEqual([]);
    p.verb('benutzen', 'tuer_fundbuero');
    expect(p.state.pos.mara.room).toBe('hafenplatz');
    expect(p.last.beats.length).toBeGreaterThan(0);
  });

  it('lässt aus jedem Zufallszustand mit Übergaben, Fehlern und Moduswechsel das Ende zu', () => {
    for (let seed = 1; seed <= 120; seed++) {
      const r = rng(seed);
      const pick = <T,>(l: readonly T[]) => l[Math.floor(r() * l.length)]!;
      const p = new Player(pick(modes));
      let flags = 0;
      for (let i = 0; i < 250; i++) {
        p.act(randomAction(p.state, pick, r));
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

describe('Gegenstände in Kapitel 1', () => {
  const says = (p: Player) => p.last.beats.map((b) => b.text).join(' ');
  const bis = (p: Player, letzte: string) => {
    for (const [flag, tu] of [...chainP, ...chainB]) { if (flag === letzte) return p; tu(p); }
    return p;
  };

  it('Der Stecker geht erst hinein, wenn die Pinzette die abgebrochenen Stifte gezogen hat', () => {
    const p = bis(new Player(), 'b_kontakte');
    p.as('ada').go('funkwerkstatt').verb('benutzen', 'pruefmodul', 'steckmodul');
    expect(p.has('b_ein')).toBe(false);
    expect(says(p)).toMatch(/long and thin/);
    // Wer die Pinzette hat, aber nicht Ada ist, erfährt, dass die Idee stimmt.
    p.as('mara').go('hafenplatz').verb('nehmen', 'fischstand').go('funkwerkstatt').verb('benutzen', 'pruefmodul', 'pinzette');
    expect(says(p)).toContain('Ada');
    p.verb('geben', 'ada', 'pinzette').as('ada').verb('benutzen', 'pruefmodul', 'pinzette').verb('benutzen', 'pruefmodul', 'steckmodul');
    expect(p.has('b_ein')).toBe(true);
    expect(p.owner('pinzette')).toBeUndefined();
  });

  it('Die geschützte Kassette nimmt erst auf, wenn der Streifen vom Fahrplan die Lücke verdeckt', () => {
    const p = bis(new Player(), 'b_schutz');
    p.as('ada').go('funkwerkstatt').verb('benutzen', 'rekorder', 'leerkassette');
    expect(p.has('B2')).toBe(false);
    expect(says(p)).toMatch(/gap/);
    p.as('mara').go('hafenplatz').verb('nehmen', 'fahrplan');
    expect(says(p)).toContain('Bodo');
    p.as('bodo').go('hafenplatz').verb('nehmen', 'fahrplan').bring('streifen', 'ada');
    // Beide Richtungen: Streifen auf Kassette oder Kassette auf Streifen.
    p.as('ada').verb('benutzen', 'streifen', 'leerkassette');
    expect(p.owner('leerkassette-zu')).toBe('ada');
    expect(p.verb('benutzen', 'rekorder', 'leerkassette-zu').has('B2')).toBe(true);
    expect(p.owner('kassette')).toBe('ada');
  });

  it('Bodo darf den Streifen auch gleich am Anfang abziehen', () => {
    const p = new Player().as('bodo').verb('nehmen', 'fahrplan');
    expect(p.has('p_fahrplan')).toBe(true);
    expect(finish(p).has('E')).toBe(true);
  });

  it('Entspannt kommt ohne beide Zwischenschritte aus', () => {
    const p = finish(new Player('entspannt'));
    expect(p.has('b_kontakte') || p.has('b_schutz')).toBe(false);
    expect(p.has('E')).toBe(true);
  });
});

describe('Prolog: das Paket und die verschlossene Tür', () => {
  const says = (p: Player) => p.last.beats.map((b) => b.text).join(' ');

  it('Bodo und Ada nehmen das Paket nicht an und sagen, warum', () => {
    const p = new Player().verb('nehmen', 'paket_bank').verb('geben', 'bodo', 'paket');
    expect(p.state.inv.mara).toContain('paket');
    expect(p.last.beats.some((b) => b.who === 'bodo')).toBe(true);
    for (const [, tu] of chainP) tu(p);
    p.as('mara').go('funkwerkstatt').verb('geben', 'ada', 'paket');
    expect(p.state.inv.mara).toContain('paket');
    expect(p.last.beats.some((b) => b.who === 'ada')).toBe(true);
  });

  it('die verschlossene Tür nennt immer den nächsten Schritt und führt mit dem Paket selbst weiter', () => {
    for (const who of ['mara', 'bodo'] as const) {
      const p = new Player().as(who).verb('benutzen', 'tuer_fundbuero');
      expect(says(p)).toMatch(/parcel/i);
      expect(Object.keys(p.state.flags)).toEqual([]);
      p.as('mara').verb('nehmen', 'paket_bank').as(who).verb('benutzen', 'tuer_fundbuero');
      expect(p.has('p_fahrplan')).toBe(true);
      expect(p.has('p_klingelt')).toBe(true);
      p.verb('benutzen', 'tuer_fundbuero');
      expect(says(p)).toMatch(/telephone|phone/i);
      p.verb('benutzen', 'telefon').verb('benutzen', 'tuer_fundbuero');
      expect(p.state.pos[who].room).toBe('fundbuero');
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
  if (x < 0.23) return { t: 'hint', hint: pick(chapter1.hints).id };
  if (x < 0.38 && people.length && inv.length) return { t: 'verb', verb: 'geben', on: pick(people), item: pick(inv) };
  if (x < 0.5 && inv.length) return { t: 'verb', verb: pick(['benutzen', 'geben'] as const), on: pick(spots), item: pick(inv) };
  if (x < 0.55 && inv.length) return { t: 'verb', verb: pick(['ansehen', 'oeffnen'] as const), on: pick(inv) };
  if (x < 0.65) {
    const d = pick(chapter1.dialogues);
    const t = engine.topics(s, d.npc);
    if (t.length) return { t: 'topic', npc: d.npc, topic: pick(t).id };
  }
  if (x < 0.75) {
    const p = pick(chapter1.panels);
    return { t: 'panel', panel: p.id, answer: Object.fromEntries(p.fields.map((f) => [f.id, pick(f.options).id])) };
  }
  return { t: 'verb', verb: pick(['ansehen', 'nehmen', 'benutzen', 'reden', 'oeffnen'] as const), on: pick(spots) };
}
