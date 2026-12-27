import { describe, expect, it } from 'vitest';
import { content } from '../../src/chapters/k3/content';
import { CHART_MARKS, LOOSE_TAGS, correctionFits } from '../../src/chapters/k3/docs';
import { ACHSE, KARRE, LAGE, LOESUNG, SUMME, TARIF, TIDE, WORTE, boden, deute, felder, passt, pegel, type Rahmen } from '../../src/chapters/k3/logik';
import { Engine } from '../../src/core/engine';
import { parse, serialize } from '../../src/core/save';
import { CHARS, type Action, type CharId, type GameState, type Mode } from '../../src/core/types';
import { Player, rng, type Step } from './helpers';

const engine = new Engine(content);
const neu = (mode: Mode = 'standard') => new Player(mode, undefined, engine);
const modes: Mode[] = ['standard', 'entspannt'];

const chainA: Step[] = [
  ['a_frage', (p) => p.go('k3-bruecke').topic('boysen', 'bs_ankunft')],
  ['a_ordnung', (p) => p.go('k3-anleger').verb('ansehen', 'hafenordnung')],
  ['a_kalender', (p) => p.as('bodo').go('k3-salon').verb('nehmen', 'staender')],
  ['a_tide', (p) => p.bring('k3-tidenkalender', 'bodo').as('bodo').go('k3-anleger').panel('dalben')],
  ['A', (p) => p.as('bodo').go('k3-anleger').panel('ansage')],
];
const chainL: Step[] = [
  ['l_liste', (p) => p.as('mara').go('k3-salon').verb('nehmen', 'liste')],
  ['l_namen', (p) => p.bring('k3-liste', 'mara').as('mara').go('k3-bruecke').panel('seekarte')],
  ['l_tarif', (p) => p.as('mara').go('k3-salon').verb('ansehen', 'tariftafel')],
  ['l_kasse', (p) => {
    p.as('mara').go('k3-salon');
    if (p.state.mode === 'entspannt') p.verb('ansehen', 'kasse');
    else p.panel('kasse');
  }],
];
const chainS: Step[] = [
  ['s_echo', (p) => p.as('ada').go('k3-bruecke').panel('echolot')],
  ['s_luke', (p) => p.as('ada').go('k3-salon').verb('oeffnen', 'schaltkasten')],
  ['s_log', (p) => p.as('ada').go('k3-bruecke').verb('ansehen', 'logbuch')],
  ['s_doppel', (p) => p.bring('k3-echostreifen', 'ada').bring('k3-lukenstreifen', 'ada').as('ada').verb('benutzen', 'k3-lukenstreifen', 'k3-echostreifen')],
  ['S', (p) => p.bring('k3-doppelstreifen', 'ada').as('ada').go('k3-bruecke').panel('streifen')],
];
const chainZ: Step[] = [
  ['D', (p) => p.go('k3-bruecke').topic('boysen', 'bs_auf')],
  ['z_da', (p) => p.go('k3-laderaum')],
  ['z_deichsel', (p) => p.as('ada').go('k3-anleger').verb('nehmen', 'handwagen')],
  ['z_pumpe', (p) => p.bring('k3-deichsel', 'ada').as('ada').go('k3-laderaum').verb('benutzen', 'pumpe', 'k3-deichsel')],
  ['z_kran', (p) => p.go('k3-laderaum').panel('kran')],
  ['z_block', (p) => p.as('bodo').go('k3-laderaum').panel('block')],
  ['z_absender', (p) => p.as('mara').go('k3-laderaum').topic('kapitaenin', 'bl_paket')],
  ['E', (p) => p.as('bodo').go('k3-laderaum').as('mara').go('k3-laderaum').verb('geben', 'bodo', 'paket')],
];
function spiel(p: Player, steps: Step[], after?: (p: Player) => void): Player {
  for (const [flag, step] of steps) {
    if (p.has(flag)) continue;
    step(p);
    if (!p.has(flag)) throw new Error(`Schritt ${flag} ist stecken geblieben`);
    after?.(p);
  }
  return p;
}
const finish = (p: Player, order: Step[][] = [chainA, chainL, chainS], after?: (p: Player) => void) => spiel(p, [...order.flat(), ...chainZ], after);
const orders = [
  [chainA, chainL, chainS], [chainA, chainS, chainL], [chainL, chainA, chainS],
  [chainL, chainS, chainA], [chainS, chainA, chainL], [chainS, chainL, chainA],
];

describe('Kapitel 3: Rätselgraph', () => {
  it.each(modes)('%s: alle sechs Reihenfolgen führen zum Ende', (mode) => {
    for (const o of orders) expect(finish(neu(mode), o).last.ended).toBe(true);
  });

  it('the independent correction-slip constraints reconstruct exactly one service-tag permutation', () => {
    const good: {boje:number;pricke:number;spiere:number}[] = [];
    for (const boje of LOOSE_TAGS) for (const pricke of LOOSE_TAGS) for (const spiere of LOOSE_TAGS) {
      const a = { boje, pricke, spiere };
      if (correctionFits(a)) good.push(a);
    }
    expect(good).toEqual([{ boje: 8, pricke: 22, spiere: 29 }]);
    const ordered = (n: number[]) => [...n].sort((a,b)=>a-b);
    expect(ordered(CHART_MARKS.map(m=>m.survey))).toEqual(ordered(CHART_MARKS.map(m=>m.service)));
    // Same number set is insufficient: each named record needs the correct mark and seat.
    expect(CHART_MARKS.every((m)=>m.service===m.seat)).toBe(true);
    expect(CHART_MARKS.filter((m)=>m.survey!==m.seat).map(m=>m.id)).toEqual(['tonne','boje','pricke','spiere']);
    const panel = engine.panels.get('seekarte')!;
    const p = spiel(neu(), chainL.slice(0,1)).as('mara').go('k3-bruecke');
    const before = serialize(content,p.state);
    let rejected = 0;
    for (const a of panel.fields[0]!.options) for (const b of panel.fields[1]!.options) for (const c of panel.fields[2]!.options)
      for (const d of panel.fields[3]!.options) for (const e of panel.fields[4]!.options) for (const f of panel.fields[5]!.options) {
        const answer = { boje: a.id, pricke: b.id, spiere: c.id, quelle: d.id, lotte: e.id, anders: f.id };
        if (Object.entries(answer).every(([k,v])=>panel.solution[k]===v)) continue;
        p.panel('seekarte',answer); rejected++;
        expect(p.has('l_namen')).toBe(false); expect(serialize(content,p.state)).toEqual(before); expect(p.last.panel).toBe('seekarte');
      }
    expect(rejected).toBe(215);
    p.panel('seekarte',{tonne:'grete',boje:'ingo',bake:'jens',pricke:'wiebke',spiere:'lars',feuer:'frieda'});
    expect(p.has('l_namen')).toBe(false);
    p.panel('seekarte',panel.solution);
    expect(p.has('l_namen')).toBe(true); expect(p.owner('k3-liste')).toBe('mara');
    const restored = new Player('standard',parse(content,serialize(content,p.state))!,engine);
    expect(restored.has('l_namen')).toBe(true); expect(finish(restored).last.ended).toBe(true);
  });

  it.each(modes)('%s: verschränkte Ketten', (mode) => {
    const mix: Step[] = [];
    for (let i = 0; i < 6; i++) for (const k of [chainS, chainL, chainA]) if (k[i]) mix.push(k[i]!);
    expect(finish(neu(mode), [mix]).last.ended).toBe(true);
  });

  it.each(modes)('%s: Speichern und Laden nach jedem Schritt ändert nichts, und immer liegt ein Hinweis bereit', (mode) => {
    finish(neu(mode), undefined, (p) => {
      const back = parse(content, serialize(content, p.state));
      expect(back).toEqual(p.state);
      p.state = back!;
      if (!p.has('E')) expect(engine.openHints(p.state).length).toBeGreaterThan(0);
    });
  });

  it('hält die Abhängigkeiten ein', () => {
    const p = neu();
    for (const x of content.panels) {
      if (x.id === 'echolot') continue;
      for (const who of CHARS) p.as(who).panel(x.id);
    }
    expect(Object.keys(p.state.flags)).toEqual([]);
    p.as('mara').go('k3-salon').verb('benutzen', 'schott');
    expect(p.state.pos.mara.room).toBe('k3-salon');
    spiel(p, [...chainA, ...chainL]);
    expect(engine.topics(p.as('mara').go('k3-bruecke').state, 'boysen').map((t) => t.id)).not.toContain('bs_auf');
  });

  it('lässt das Paket bis zur Schlussszene bei Mara, und beide Wege enden gleich', () => {
    const p = neu();
    for (const an of ['bodo', 'ada']) p.verb('geben', an, 'paket');
    expect(p.owner('paket')).toBe('mara');
    spiel(p, [...chainA, ...chainL, ...chainS, ...chainZ.slice(0, -1)]);
    const s = p.state;
    const geben = p.as('mara').verb('geben', 'bodo', 'paket').last;
    p.state = s;
    const reden = p.as('mara').topic('bodo', 'bo3_uebergabe').last;
    expect(geben.ended && reden.ended).toBe(true);
    expect(reden.beats).toEqual(geben.beats);
    expect(geben.beats.at(-1)!.text).toContain('Fish Hall');
    expect(p.owner('paket')).toBe('mara');
  });

  it('Entspannt liest beide Streifen auch einzeln vom Pult, Standard erst übereinandergelegt', () => {
    for (const mode of modes) {
      const p = spiel(neu(mode), chainS.slice(0, 3)).as('ada').go('k3-bruecke').panel('streifen');
      expect(p.has('S'), mode).toBe(mode === 'entspannt');
    }
  });

  it('zeigt die Abdrücke erst, wenn das Wasser weg ist, und nur die Deichsel macht die Pumpe gängig', () => {
    const p = spiel(neu(), [...chainA, ...chainL, ...chainS, ...chainZ.slice(0, 2)]);
    const spots = () => engine.hotspots(p.as('ada').go('k3-laderaum').state).map((h) => h.id);
    expect(spots()).toContain('wasser');
    expect(spots()).not.toContain('abdruecke');
    p.verb('benutzen', 'pumpe').panel('kran');
    expect(p.has('z_pumpe') || p.has('z_kran')).toBe(false);
    spiel(p, chainZ.slice(2, 4));
    expect(spots()).toContain('abdruecke');
    expect(p.owner('k3-deichsel')).toBeUndefined();
  });

  it('gibt auf kluge, falsche Versuche mit neuen Gegenständen je eine eigene Antwort', () => {
    for (const item of ['k3-deichsel', 'k3-doppelstreifen']) expect(content.reactions.filter((r) => r.item === item).length, item).toBeGreaterThanOrEqual(3);
  });

  it('spielt alte Spielstände ohne die neuen Zwischenschritte zu Ende', () => {
    // Stand von vorher: Streifen gelesen, Abdrücke gelöst, weder Deichsel noch Doppelstreifen.
    const p = spiel(neu(), [...chainA, ...chainL, ...chainS, ...chainZ.slice(0, 5)]);
    const alt = structuredClone(p.state);
    for (const f of ['s_doppel', 'z_deichsel', 'z_pumpe']) delete alt.flags[f];
    alt.inv.ada = ['kassette', 'k3-echostreifen', 'k3-lukenstreifen'];
    const legacy = JSON.parse(serialize(content, alt));
    legacy.version = 1;
    p.state = parse(content, JSON.stringify(legacy))!;
    expect([p.has('S'), p.has('s_doppel'), p.has('z_kran'), p.has('z_pumpe'), p.owner('k3-doppelstreifen')]).toEqual([true, true, true, true, 'ada']);
    expect(p.owner('k3-echostreifen')).toBeUndefined();
    expect(p.owner('k3-lukenstreifen')).toBeUndefined();
    expect(engine.openHints(p.state).length).toBeGreaterThan(0);
    spiel(p, chainZ.slice(5));
    expect(p.last.ended).toBe(true);
  });

  it('verrät nichts, was späteren Kapiteln gehört', () => {
    const text = JSON.stringify(content);
    expect(text).not.toMatch(/\bice\b|Quast|\bpink\b|carbon cop|navigation-aid lamp|melt/i);
  });

  it('hält jede Sprechblase kurz genug fürs Telefon: höchstens zwei Sätze, selten drei kurze, und 190 Zeichen', () => {
    const texte: string[] = [];
    const sammeln = (x: unknown, key = ''): void => {
      if (typeof x === 'string') {
        if (/\s/.test(x) && !['text', 'title', 'intro', 'question', 'name'].includes(key)) texte.push(x);
      } else if (Array.isArray(x)) for (const y of x) sammeln(y, key);
      else if (x && typeof x === 'object') for (const [k, y] of Object.entries(x)) if (k !== 'stages') sammeln(y, k);
    };
    sammeln([content.intro, content.rooms, content.items, content.rules, content.dialogues, content.panels, content.triggers, content.reactions, content.fallbacks, content.combine, content.handover]);
    expect(texte.length).toBeGreaterThan(300);
    const saetze = (t: string) => t.startsWith('The Henriette. Arrived.') ? 1 : t.split(/[.!?…][”’]?\s+(?=[“‘A-Z0-9])/).length;
    expect(texte.filter((t) => saetze(t) > 3 || t.length > 190)).toEqual([]);
    // Drei Sätze nur, wenn einer davon ein kurzer Ruf oder ein Zitat ist.
    expect(texte.filter((t) => saetze(t) === 3 && t.length > 120)).toEqual([]);
  });

  it('antwortet auf jede falsche Eingabe mit einem Denkanstoß', () => {
    const p = spiel(neu(), chainA.slice(0, 3));
    p.bring('k3-tidenkalender', 'bodo').as('bodo').go('k3-anleger');
    p.panel('dalben', { zeit: '1825' });
    expect(p.last.panel).toBe('dalben');
    expect(p.last.beats[0]!.text).toContain('left Süderholm');
    p.panel('dalben', { zeit: '0035' });
    expect(p.last.beats[0]!.text).toContain('strip');
  });

  it('lässt aus jedem Zufallszustand mit Übergaben, Fehlern und Moduswechsel das Ende zu', () => {
    for (let seed = 1; seed <= 80; seed++) {
      const r = rng(seed);
      const pick = <T,>(l: readonly T[]) => l[Math.floor(r() * l.length)]!;
      const p = neu(pick(modes));
      let flags = 0;
      for (let i = 0; i < 250; i++) {
        p.act(zufall(p.state, pick, r));
        const owned = CHARS.flatMap((c) => p.state.inv[c]);
        expect(new Set(owned).size).toBe(owned.length);
        expect(p.owner('paket')).toBe('mara');
        const n = Object.keys(p.state.flags).filter((f) => !f.startsWith('~')).length;
        expect(n).toBeGreaterThanOrEqual(flags);
        flags = n;
      }
      finish(p);
      expect(p.has('E'), `Seed ${seed}`).toBe(true);
    }
  });
});

function zufall(s: GameState, pick: <T>(l: readonly T[]) => T, r: () => number): Action {
  const spots = engine.hotspots(s).map((h) => h.id);
  const inv = s.inv[s.active];
  const people = engine.company(s);
  const x = r();
  if (x < 0.1) return { t: 'switch', who: pick<CharId>(s.unlocked) };
  if (x < 0.18) return { t: 'travel', to: pick(s.discovered) };
  if (x < 0.2) return { t: 'mode', mode: pick(modes) };
  if (x < 0.23) return { t: 'hint', hint: pick(content.hints).id };
  if (x < 0.38 && people.length && inv.length) return { t: 'verb', verb: 'geben', on: pick(people), item: pick(inv) };
  if (x < 0.5 && inv.length) return { t: 'verb', verb: pick(['benutzen', 'geben'] as const), on: pick(spots), item: pick(inv) };
  if (x < 0.65) {
    const d = pick(content.dialogues);
    const t = engine.topics(s, d.npc);
    if (t.length) return { t: 'topic', npc: d.npc, topic: pick(t).id };
  }
  if (x < 0.75) {
    const p = pick(content.panels);
    return { t: 'panel', panel: p.id, answer: Object.fromEntries(p.fields.map((f) => [f.id, pick(f.options).id])) };
  }
  return { t: 'verb', verb: pick(['ansehen', 'nehmen', 'benutzen', 'reden', 'oeffnen'] as const), on: pick(spots) };
}

describe('Kapitel 3: die Rechnungen hinter den Rätseln', () => {
  it('Dalben: genau zwei Uhrzeiten passen, nur eine nach der Abfahrt', () => {
    const gut: number[] = [];
    for (let m = TIDE.von; m <= TIDE.bis; m += TIDE.schritt) if (Math.abs(pegel(m) - pegel(TIDE.strich)) < 0.02) gut.push(m);
    expect(gut).toEqual([18 * 60 + 25, 22 * 60 + 35]);
    expect(gut.filter((m) => m >= 21 * 60 + 5 + 90)).toEqual([TIDE.strich]);
    // Fünf Minuten daneben sind sichtbar daneben.
    expect(Math.abs(pegel(TIDE.strich + 5) - pegel(TIDE.strich))).toBeGreaterThan(0.03);
  });

  it('Ansage: der Satz geht in beiden Modi mit den vorhandenen Tasten', () => {
    const satz = 'The Henriette|arrived|at|twenty-two|thirty-five'.split('|');
    for (const mode of modes) expect(satz.every((w) => WORTE[mode].includes(w)), mode).toBe(true);
    const falsch: [string[], string][] = [
      [['The Henriette', 'arrived', 'at', 'zero', 'thirty-five'], 'null'],
      [['The Henriette', 'arrived', 'at', 'thirty-five', 'twenty-two'], 'verdreht'],
      [['The Henriette', 'departed', 'at', 'twenty-one', 'five'], 'ab'],
      [['The Henriette', 'arrived', 'at', 'twenty-four', 'thirty-five'], 'zeit'],
      [['twenty-two', 'thirty-five', 'arrived', 'The Henriette'], 'halb'],
      [['The Henriette', 'arrived', 'at', 'twenty-two'], 'halb'],
      [['two'], 'halb'],
      [['probably', ...satz], 'vage'],
      [[...satz, 'cancelled'], 'abgesagt'],
    ];
    expect(deute(satz)).toBe('richtig');
    const ids = engine.panels.get('ansage')!.fields[0]!.options.map((o) => o.id);
    for (const [w, art] of falsch) {
      expect(deute(w), w.join(' ')).toBe(art);
      expect(ids).toContain(art);
    }
  });

  it('Ansage: von allen Folgen aus fünf Tasten stimmt genau eine', () => {
    for (const mode of modes) {
      const gut: string[] = [];
      const bau = (da: string[]) => {
        if (deute(da) === 'richtig') gut.push(da.join(' '));
        if (da.length < 5) for (const w of WORTE[mode]) bau([...da, w]);
      };
      bau([]);
      expect(gut).toEqual(['The Henriette arrived at twenty-two thirty-five']);
    }
  });

  it('Kasse: nur 41 × S ergibt die Summe', () => {
    const treffer = Object.entries(TARIF).flatMap(([t, pf]) => Array.from({ length: 99 }, (_, i) => i + 1).filter((n) => n * pf === SUMME).map((n) => `${n}${t}`));
    expect(treffer).toEqual(['41S']);
  });

  it('Streifen: Ruck und Aufschwimmen liegen auf der Zeitleiste', () => {
    for (const t of [ACHSE.ruck, ACHSE.leichter]) expect((t - ACHSE.von) % 5 === 0 && t < ACHSE.von + 60).toBe(true);
  });

  it('Kranrahmen: 41 Abdrücke, genau eine Lösung mit fünf Rahmen, übrig bleibt die Karre', () => {
    expect(boden.size).toBe(41);
    const found: string[] = [];
    const alle: Rahmen[] = [];
    for (let r = 0; r < LAGE.length; r++) for (let c = 0; c < 8; c++) for (const quer of [true, false]) if (passt({ r, c, quer }, [])) alle.push({ r, c, quer });
    const such = (ab: number, da: Rahmen[]) => {
      if (da.length === 5) return void found.push([...boden].filter((f) => !da.some((x) => felder(x).includes(f))).join());
      for (let i = ab; i < alle.length; i++) if (passt(alle[i]!, da)) such(i + 1, [...da, alle[i]!]);
    };
    such(0, []);
    expect(found).toEqual([KARRE]);
    expect(LOESUNG.every((x, i) => passt(x, LOESUNG.slice(0, i)))).toBe(true);
  });
});
