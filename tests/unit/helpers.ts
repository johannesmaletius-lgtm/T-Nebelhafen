import { chapter1 } from '../../src/content/chapter1';
import { Engine } from '../../src/core/engine';
import { CHARS, type Action, type CharId, type GameState, type Mode, type Outcome } from '../../src/core/types';

const kapitel1 = new Engine(chapter1);
export { kapitel1 as engine };

/** Spielt über echte Aktionen. Kein direkter Eingriff in den Zustand. */
export class Player {
  state: GameState;
  last: Outcome;
  constructor(mode: Mode = 'standard', state?: GameState, readonly engine: Engine = kapitel1) {
    this.last = engine.newGame(mode);
    this.state = state ?? this.last.state;
  }
  act(a: Action): Outcome {
    this.last = this.engine.dispatch(this.state, a);
    this.state = this.last.state;
    return this.last;
  }
  as(who: CharId) {
    this.act({ t: 'switch', who });
    if (this.state.active !== who) throw new Error(`${who} ist noch nicht spielbar`);
    return this;
  }
  /** Läuft durch Türen, nicht per Schnellreise. */
  go(room: string) {
    const here = () => this.state.pos[this.state.active].room;
    const seen = new Set([here()]);
    const step = (at: GameState): Action[] | null => {
      const from = at.pos[at.active].room;
      if (from === room) return [];
      for (const h of this.engine.hotspots(at)) {
        if (!h.exit || seen.has(h.exit.to)) continue;
        const a: Action = { t: 'verb', verb: 'benutzen', on: h.id };
        const next = this.engine.dispatch(at, a).state;
        if (next.pos[next.active].room === from) continue;
        seen.add(h.exit.to);
        const rest = step(next);
        if (rest) return [a, ...rest];
      }
      return null;
    };
    const path = step(this.state);
    if (!path) throw new Error(`Kein Weg nach ${room}`);
    for (const a of path) this.act(a);
    return this;
  }
  verb(verb: 'ansehen' | 'nehmen' | 'benutzen' | 'reden' | 'oeffnen' | 'geben', on: string, item?: string) {
    this.act({ t: 'verb', verb, on, ...(item ? { item } : {}) });
    return this;
  }
  topic(npc: string, topic: string) {
    this.act({ t: 'topic', npc, topic });
    return this;
  }
  panel(panel: string, answer?: Record<string, string>) {
    this.act({ t: 'panel', panel, answer: answer ?? this.engine.panels.get(panel)!.solution });
    return this;
  }
  has(flag: string) {
    return !!this.state.flags[flag];
  }
  owner(item: string): CharId | undefined {
    return CHARS.find((c) => this.state.inv[c].includes(item));
  }
  /** Bringt einen Gegenstand durch Treffen und Übergeben zur richtigen Figur. */
  bring(item: string, to: CharId) {
    const from = this.owner(item);
    if (!from) throw new Error(`${item} hat keinen Besitzer`);
    if (from === to) return this;
    const room = this.state.pos[to].room;
    this.as(from).go(room).verb('geben', to, item);
    if (this.owner(item) !== to) throw new Error(`${item} kam nicht bei ${to} an`);
    return this;
  }
}

export type Step = [flag: string, run: (p: Player) => void];
const chainP: Step[] = [
  ['p_paket', (p) => p.as('mara').go('hafenplatz').verb('nehmen', 'paket_bank')],
  ['p_fahrplan', (p) => p.as('mara').go('hafenplatz').verb('ansehen', 'fahrplan')],
  ['P', (p) => p.as('mara').go('hafenplatz').verb('benutzen', 'telefon')],
];
export const chainA: Step[] = [
  ['a_etikett', (p) => p.bring('paket', 'mara').as('mara').verb('oeffnen', 'paket')],
  ['A1', (p) => p.bring('adresskarte', 'mara').as('mara').go('fundbuero').panel('karte')],
  ['a_stempel', (p) => p.as('bodo').go('fundbuero').panel('stempel')],
  ['A2', (p) => p.as('bodo').go('fundbuero').topic('tidemann', 'tm_stempel')],
];
export const chainB: Step[] = [
  ['b_modul', (p) => p.as('ada').go('funkwerkstatt').verb('ansehen', 'pruefmodul')],
  ['b_blatt', (p) => p.as('ada').go('funkwerkstatt').verb('ansehen', 'geraeteblatt')],
  ['B1', (p) => p.as('ada').go('funkwerkstatt').panel('stecker')],
  ['b_kontakte', (p) => {
    if (p.state.mode === 'entspannt') return;
    if (!p.has('b_pinzette')) p.as('mara').go('hafenplatz').verb('nehmen', 'fischstand');
    p.bring('pinzette', 'ada').as('ada').go('funkwerkstatt').verb('benutzen', 'pruefmodul', 'pinzette');
  }],
  ['b_ein', (p) => p.bring('steckmodul', 'ada').as('ada').go('funkwerkstatt').verb('benutzen', 'pruefmodul', 'steckmodul')],
  ['b_kalender', (p) => p.as('ada').go('funkwerkstatt').verb('ansehen', 'kalender')],
  ['b_signal', (p) => p.as('ada').go('funkwerkstatt').panel('signal')],
  ['b_schutz', (p) => {
    if (p.state.mode === 'entspannt') return;
    if (!p.has('b_streifen')) p.as('bodo').go('hafenplatz').verb('nehmen', 'fahrplan');
    p.bring('streifen', 'ada').bring('leerkassette', 'ada').as('ada').verb('benutzen', 'leerkassette', 'streifen');
  }],
  ['B2', (p) => {
    const tape = p.owner('leerkassette-zu') ? 'leerkassette-zu' : 'leerkassette';
    p.bring(tape, 'ada').as('ada').go('funkwerkstatt').verb('benutzen', 'rekorder', tape);
  }],
];
export const chainC: Step[] = [
  ['c_schild', (p) => p.as('bodo').go('hafentor').verb('ansehen', 'schild')],
  ['c_schenk', (p) => p.as('bodo').go('hafentor').topic('schenk', 'sk_tor')],
];
const chainC2: Step[] = [
  ['c_beleg', (p) => p.state.mode === 'standard' && !p.has('C2') && p.bring('lieferbeleg', 'mara').as('mara').go('fundbuero').verb('geben', 'tidemann', 'lieferbeleg')],
  ['C2', (p) => (p.state.mode === 'standard' ? p.as('bodo').go('fundbuero').panel('formular') : p.as('bodo').go('fundbuero').topic('tidemann', 'tm_nachweis_kurz'))],
];
const chainD: Step[] = [
  ['d_zeit', (p) => p.bring('kassette', 'ada').as('ada').go('hafentor').verb('geben', 'schenk', 'kassette')],
  ['d_nachweis', (p) => p.bring('nachweis', 'bodo').as('bodo').go('hafentor').topic('schenk', 'sk_nachweis')],
  ['e_ankunft', (p) => p.go('leuchtturm')],
  ['e_uhren', (p) => p.go('leuchtturm').panel('uhren')],
  ['e_rolle', (p) => p.go('leuchtturm').panel('rolle')],
  ['E', (p) => p.go('leuchtturm').panel('buch')],
];

const OPTIONAL = new Set(['a_stempel', 'c_beleg', 'b_kontakte', 'b_schutz']);
/** In Entspannt entfallen die Zwischenschritte. Wer danach auf Standard wechselt, hat sie schon hinter sich. */
const VORBEI: Record<string, string> = { b_kontakte: 'b_ein', b_schutz: 'B2' };
export function run(p: Player, steps: Step[], after?: (p: Player) => void): Player {
  for (const [flag, step] of steps) {
    if (p.has(flag) || (VORBEI[flag] && p.has(VORBEI[flag]))) continue;
    step(p);
    if (!p.has(flag) && !(p.state.mode === 'entspannt' && OPTIONAL.has(flag))) throw new Error(`Schritt ${flag} ist stecken geblieben`);
    after?.(p);
  }
  return p;
}
/** Beendet das Kapitel aus jedem beliebigen Zustand. */
export function finish(p: Player, order: Step[][] = [chainA, chainB, chainC], after?: (p: Player) => void): Player {
  return run(p, [...chainP, ...order.flat(), ...chainC2, ...chainD], after);
}
export { chainP };

/** Kleiner, fester Zufallsgenerator: Fehlschläge sind wiederholbar. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
