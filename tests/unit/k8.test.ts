import { describe, expect, it } from 'vitest';
import { chapter } from '../../src/chapters/k8';
import { Engine } from '../../src/core/engine';
import { parse, serialize } from '../../src/core/save';
import { CHARS, type Action, type CharId, type GameState, type Mode } from '../../src/core/types';
import { Player, rng, run, type Step } from './helpers';

const content = chapter.content;
const engine = new Engine(content);
const modes: Mode[] = ['standard', 'entspannt'];
const neu = (mode: Mode = 'standard') => new Player(mode, undefined, engine);
const GAZETTE = 'k8-gazette';
const PLATZ = 'k5-hafenplatz';
const AMT = 'k5-fundbuero';
const CAFE = 'k8-cafe';

const A: Step[] = [
  ['a_board', (p) => p.as('bodo').go(GAZETTE).verb('ansehen', 'board')],
  ['A1', (p) => p.go(GAZETTE).verb('ansehen', 'board').panel('claims')],
  ['a_jam', (p) => p.bring('kassette', 'ada').as('ada').go(GAZETTE).verb('geben', 'ruth', 'kassette')],
  ['a_wound', (p) => p.bring('kassette', 'ada').as('ada').go(GAZETTE).verb('benutzen', 'pencils', 'kassette')],
  ['a_tape', (p) => p.bring('kassette', 'ada').as('ada').go(GAZETTE).verb('geben', 'ruth', 'kassette')],
  ['A', (p) => p.as('ada').go(GAZETTE).topic('ruth', 'ru_a_fri').topic('ruth', 'ru_a_thu')],
];
const B: Step[] = [
  ['b_notes', (p) => p.as('mara').go(GAZETTE).topic('ruth', 'ru_notes')],
  ['b_copy', (p) => p.as('bodo').go(PLATZ).topic('matthes', 'mt_ask').topic('matthes', 'mt_quote_ready')],
  ['b_kohle', (p) => !p.has('b_carbon') && p.as('bodo').go(GAZETTE).verb('nehmen', 'basket')],
  ['b_carbon', (p) => p.bring('k8-kohle', 'bodo').bring('k8-notes', 'bodo').as('bodo').verb('benutzen', 'k8-notes', 'k8-kohle')],
  ['b_matthes', (p) => p.as('bodo').go(PLATZ).topic('matthes', 'mt_quote')],
  ['b_schenk', (p) => p.as('bodo').go(CAFE).topic('schenk', 'sk_leading').topic('schenk', 'sk_open')],
  ['b_boysen', (p) => p.as('bodo').go(PLATZ).topic('boysen', 'by_quote')],
  ['B', (p) => p.bring('k8-notes', 'bodo').as('bodo').go(GAZETTE).verb('geben', 'ruth', 'k8-notes')],
];
const C: Step[] = [
  ['c_call', (p) => p.as('ada').go(PLATZ).topic('quast', 'qu_notice')],
  ['C1', (p) => p.as('mara').go(AMT).topic('tidemann', 'tm_entry')],
  ['c_when', (p) => p.as('mara').go(AMT).topic('tidemann', p.state.mode === 'standard' ? 'tm_midnight' : 'tm_midnight_short')],
  ['c_blatt', (p) => p.as('mara').go(AMT).verb('nehmen', 'stove')],
  ['c_mirror', (p) => p.as(p.owner('k8-loeschblatt')!).go(GAZETTE).verb('benutzen', 'window', 'k8-loeschblatt')],
  ['C', (p) => p.bring('k8-loeschblatt', 'mara').as('mara').go(GAZETTE).verb('geben', 'ruth', 'k8-loeschblatt')],
];
const END: Step[] = [
  ['P', (p) => p.go(GAZETTE).verb('ansehen', 'press').panel('schedule')],
  ['D', (p) => p.as('bodo').go(GAZETTE).verb('ansehen', 'lift').panel('proof')],
  ['s_read', (p) => p.bring('k8-proof', 'bodo').as('bodo').go(PLATZ).verb('geben', 'sommer', 'k8-proof')],
  ['E', (p) => p.go(PLATZ).topic('sommer', 'so_first_authority')],
];
const ende = (p: Player, order: Step[][] = [A, B, C], after?: (p: Player) => void) => run(p, [...order.flat(), ...END], after);

/** Where each panel is solved, by whom, and what has to have happened before. */
const PANELS: Record<string, { room: string; who: CharId; before: Step[] }> = {
  claims: { room: GAZETTE, who: 'mara', before: A.slice(0, 1) },
  schedule: { room: GAZETTE, who: 'ada', before: [...A, ...B, ...C] },
  proof: { room: GAZETTE, who: 'bodo', before: [...A, ...B, ...C, END[0]!] },
};

describe('Kapitel 8', () => {
  for (const mode of modes) {
    it(`${mode}: alle sechs Reihenfolgen führen zum Ende`, () => {
      for (const order of [[A, B, C], [A, C, B], [B, A, C], [B, C, A], [C, A, B], [C, B, A]]) expect(ende(neu(mode), order).last.ended).toBe(true);
    });

    it(`${mode}: verschränkt, mit Speichern und Laden nach jedem Schritt`, () => {
      const mix: Step[] = [];
      for (let i = 0; i < 9; i++) for (const k of [C, A, B]) if (k[i]) mix.push(k[i]!);
      const p = ende(neu(mode), [mix], (x) => {
        const back = parse(content, serialize(content, x.state));
        expect(back).toEqual(x.state);
        x.state = back!;
      });
      expect(p.has('E')).toBe(true);
    });
  }

  it('allows Ada to repair the tape using Schenk’s spare pencil, with no transfer or new flag required', () => {
    for (const mode of modes) {
      const p = run(neu(mode), A.slice(0, 3)).as('ada').go(CAFE);
      p.verb('geben', 'schenk', 'kassette');
      expect(p.has('a_wound')).toBe(true);
      expect(p.owner('kassette')).toBe('ada');
      p.go(GAZETTE).verb('geben', 'ruth', 'kassette').topic('ruth', 'ru_a_thu');
      expect(p.has('A')).toBe(true);
      expect(ende(p).last.ended).toBe(true);
    }
  });

  it('beginnt mit dem vereinbarten Inventar', () => {
    expect(neu().state.inv).toEqual({ mara: ['paket'], bodo: ['nachweis'], ada: ['kassette'] });
  });

  it('lässt das Paket verschlossen und bei Mara, vom ersten Bild bis zum Ende', () => {
    const p = ende(neu(), [C, B, A], (x) => {
      expect(x.owner('paket')).toBe('mara');
    });
    p.as('mara').verb('geben', 'bodo', 'paket').verb('geben', 'ada', 'paket').verb('geben', 'sommer', 'paket').verb('oeffnen', 'paket');
    expect(p.owner('paket')).toBe('mara');
  });

  it('gibt auf jede falsche Antwort eine eigene Rückmeldung und keinen Fortschritt', () => {
    expect(Object.keys(PANELS).sort()).toEqual(content.panels.map((p) => p.id).sort());
    for (const [id, { room, who, before }] of Object.entries(PANELS)) {
      const p = run(neu(), before);
      const panel = engine.panels.get(id)!;
      p.as(who).go(room);
      for (const f of panel.fields) for (const o of f.options) {
        if (o.id === panel.solution[f.id]) continue;
        const flags = JSON.stringify(p.state.flags);
        p.panel(id, { ...panel.solution, [f.id]: o.id });
        expect(p.last.panel, `${id} ${f.id} ${o.id}`).toBe(id);
        expect(p.last.beats.length).toBeGreaterThan(0);
        expect(p.last.beats[0]!.text, `${id} ${f.id} ${o.id}`).not.toBe((panel.otherwise[0] as readonly string[])[1]);
        expect(JSON.stringify(p.state.flags)).toBe(flags);
      }
      p.panel(id);
      expect(p.has(panel.done), id).toBe(true);
    }
  });

  it('nimmt bei Ruths und Ms Sommers Frage nur die richtige Antwort an und erklärt jede andere', () => {
    for (const [before, who, room, npc, wrong, right, flag] of [
      [A.slice(0, -1), 'ada', GAZETTE, 'ruth', ['ru_a_fri', 'ru_a_stop'], 'ru_a_thu', 'A'],
      [[...A, ...B, ...C, ...END.slice(0, 3)], 'mara', PLATZ, 'sommer', ['so_first_parcel', 'so_first_sign', 'so_first_notice'], 'so_first_authority', 'E'],
    ] as const) {
      const p = run(neu(), [...before]).as(who).go(room);
      const seen = new Set<string>();
      for (const id of wrong) {
        p.topic(npc, id);
        expect(p.last.beats.length, id).toBeGreaterThan(1);
        seen.add(p.last.beats[1]!.text);
        expect(p.has(flag), id).toBe(false);
      }
      expect(seen.size).toBe(wrong.length);
      expect(p.topic(npc, right).has(flag)).toBe(true);
    }
  });

  // ---------------------------------------------------------------- Die drei Gegenstandsrätsel
  const text = (p: Player) => p.last.beats.map((b) => b.text).join(' ');

  it('spult das Band mit dem Bleistift zurück, und nur damit', () => {
    const p = run(neu(), A.slice(0, 3)).as('ada').go(GAZETTE);
    p.verb('geben', 'ruth', 'kassette');
    expect(text(p)).toMatch(/Wind it back/);
    const replies = new Set(['desk', 'cup'].map((on) => text(p.verb('benutzen', on, 'kassette'))));
    p.go(CAFE).verb('benutzen', 'punch', 'kassette');
    replies.add(text(p));
    expect(text(p.topic('schenk', 'sk_eaten'))).toMatch(/Pencil/);
    expect(replies.size).toBe(3);
    expect(p.has('a_wound') || p.has('a_tape')).toBe(false);
    p.go(GAZETTE).verb('benutzen', 'pencils', 'kassette');
    expect(p.has('a_wound')).toBe(true);
    expect(p.owner('kassette')).toBe('ada');
  });

  it('lässt Mrs Matthes erst unterschreiben, wenn Kohlepapier unter der Seite liegt', () => {
    const p = run(neu(), B.slice(0, 2));
    expect(p.has('b_matthes')).toBe(false);
    p.topic('matthes', 'mt_quote');
    expect(p.has('b_matthes')).toBe(false);
    p.as('ada').go(GAZETTE).verb('nehmen', 'basket');
    expect(text(p)).toMatch(/Bodo has the notebook/);
    run(p, B.slice(2, 3));
    p.verb('benutzen', 'pencils', 'k8-kohle').verb('geben', 'ruth', 'k8-kohle');
    expect(text(p)).toMatch(/Under the page/);
    expect(p.has('b_carbon')).toBe(false);
    run(p, B.slice(3, 5));
    expect(p.has('b_matthes')).toBe(true);
    expect(p.owner('k8-kohle')).toBeUndefined();
  });

  it('kommt auch zum Ziel, wenn Bodo das Kohlepapier schon vorher eingelegt hat', () => {
    const p = run(neu(), [B[0]!, B[2]!, B[3]!]).as('bodo').go(PLATZ);
    expect(engine.topics(p.state, 'matthes').map((t) => t.id)).toContain('mt_quote_ready');
    expect(p.topic('matthes', 'mt_quote_ready').has('b_matthes')).toBe(true);
    expect(ende(p).has('E')).toBe(true);
  });

  it('macht das Löschblatt erst im dunklen Fenster lesbar', () => {
    const p = run(neu(), C.slice(0, 4));
    p.as(p.owner('k8-loeschblatt')!).verb('ansehen', 'k8-loeschblatt');
    expect(p.last.doc).toBe('blatt');
    p.go(CAFE).verb('benutzen', 'panes', 'k8-loeschblatt');
    expect(text(p)).toMatch(/fogged up/);
    p.go(GAZETTE).verb('benutzen', 'desk', 'k8-loeschblatt').verb('geben', 'ruth', 'k8-loeschblatt');
    expect(text(p)).toMatch(/wrong way round/);
    expect(p.has('c_mirror') || p.has('C')).toBe(false);
    p.go(AMT).verb('benutzen', 'lost_window', 'k8-loeschblatt');
    expect(p.has('c_mirror')).toBe(true);
    expect(p.last.doc).toBe('blatt_mirror');
  });

  it('hält die Meldung nicht zurück, solange nur der Eintrag vorliegt', () => {
    const p = run(neu(), C.slice(0, 2)).as('mara').go(GAZETTE).verb('geben', 'ruth', 'k8-extract').topic('ruth', 'ru_hold');
    expect(p.has('C')).toBe(false);
    expect(text(p)).toMatch(/when that line was written/);
  });

  it('lädt alte Stände aus jedem Abschnitt und lässt sie enden', () => {
    // So sahen Stände vor dem Umbau aus: gleiche Flags, aber ohne die neuen Zwischenschritte.
    const alt: [string[], Partial<Record<CharId, string[]>>][] = [
      [['a_board', 'A1', 'a_tape'], {}],
      [['a_board', 'A1', 'a_tape', 'A', 'b_notes', 'b_schenk', 'b_matthes'], { bodo: ['nachweis', 'k8-notes'] }],
      [['b_notes', 'b_schenk', 'b_boysen', 'b_matthes', 'c_call', 'C1'], { bodo: ['nachweis', 'k8-notes'], mara: ['paket', 'k8-extract'] }],
      [['a_board', 'A1', 'a_tape', 'A', 'b_notes', 'b_schenk', 'b_boysen', 'b_matthes', 'B', 'c_call', 'C1', 'C', 'P', 'D', 's_read'], { bodo: ['nachweis', 'k8-proof'] }],
    ];
    for (const [flags, inv] of alt) for (const mode of modes) {
      const s = neu(mode).state;
      const old = { ...s, flags: Object.fromEntries(flags.map((f) => [f, true])), inv: { ...s.inv, ...inv } } as GameState;
      const back = parse(content, serialize(content, old))!;
      expect(back.flags).toEqual(old.flags);
      const skip = new Set([...(flags.includes('a_tape') ? ['a_jam', 'a_wound'] : []), ...(flags.includes('b_matthes') ? ['b_copy', 'b_kohle', 'b_carbon'] : []), ...(flags.includes('C') ? ['c_when', 'c_blatt', 'c_mirror'] : [])]);
      const p = run(new Player(mode, back, engine), [...A, ...B, ...C, ...END].filter(([f]) => !skip.has(f)));
      expect(p.has('E'), flags.at(-1)).toBe(true);
    }
  });

  it('sagt der falschen Figur, wer dran ist', () => {
    const p = run(neu(), [...A, ...B, ...C, END[0]!]).as('ada').go(GAZETTE).panel('proof');
    expect(p.has('D')).toBe(false);
    expect(text(p)).toMatch(/Bodo/);
    const c = run(neu(), C.slice(0, 5)).bring('k8-loeschblatt', 'bodo').as('bodo').go(GAZETTE).verb('geben', 'ruth', 'k8-loeschblatt');
    expect(c.has('C')).toBe(false);
    expect(text(c)).toMatch(/Mara/);
    expect(engine.topics(c.as('mara').go(GAZETTE).state, 'ruth').map((t) => t.id)).toContain('ru_hold_away');
    const b = run(neu(), C.slice(0, 1)).as('ada').go(AMT).topic('tidemann', 'tm_entry_who');
    expect(text(b)).toMatch(/Miss Fink/);
  });

  it('druckt erst, wenn alle drei Ketten fertig sind, und nennt jede fehlende', () => {
    for (const [order, word] of [[[B, C], /board/], [[A, C], /witnesses/], [[A, B], /closure notice/]] as const) {
      const p = run(neu(), order.flat()).go(GAZETTE).panel('schedule');
      expect(p.has('P')).toBe(false);
      expect(p.last.beats[0]!.text).toMatch(word);
    }
  });

  it('verrät nichts vor der Zeit', () => {
    const text = JSON.stringify([content, Object.values(chapter.docs).map((d) => d.html())]).toLowerCase();
    for (const w of ['pink', 'fifteen receipts', 'confess', 'unemployed', 'reinstated']) expect(text).not.toContain(w);
    // Kein deutscher Text im Kapitel.
    expect(text.match(/[äöüß„“].{0,30}/g) ?? []).toEqual([]);
  });

  it('gibt den letzten Satz Mara', () => {
    expect(ende(neu()).last.beats.at(-1)).toEqual({ who: 'mara', text: "Don’t frighten it." });
  });

  it('lässt aus jedem Zufallszustand mit Übergaben, Fehlern und Moduswechsel das Ende zu', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const r = rng(seed);
      const pick = <T,>(l: readonly T[]) => l[Math.floor(r() * l.length)]!;
      const p = neu(pick(modes));
      let flags = 0;
      if (seed % 2) run(p, [...B, ...C, ...A, ...END].slice(0, Math.floor(r() * 15)));
      for (let i = 0; i < 220; i++) {
        p.act(zufall(p.state, pick, r));
        const owned = CHARS.flatMap((c) => p.state.inv[c]);
        expect(new Set(owned).size).toBe(owned.length);
        expect(p.owner('paket')).toBe('mara');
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
    const t = engine.topics(s, pick(content.dialogues).npc);
    const d = content.dialogues.find((k) => k.topics.some((q) => q.id === t[0]?.id));
    if (d && t.length) return { t: 'topic', npc: d.npc, topic: pick(t).id };
  }
  if (x < 0.78) {
    const p = pick(content.panels);
    return { t: 'panel', panel: p.id, answer: r() < 0.4 ? p.solution : Object.fromEntries(p.fields.map((f) => [f.id, pick(f.options).id])) };
  }
  return { t: 'verb', verb: pick(['ansehen', 'nehmen', 'benutzen', 'reden', 'oeffnen'] as const), on: pick(spots) };
}
