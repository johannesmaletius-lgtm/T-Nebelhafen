// Zustandsmaschine: Vorbedingung → atomare Effekte → Text. Rein, deterministisch, ohne Uhr und Zufall.
import {
  CHARS,
  type Action,
  type Beat,
  type CharId,
  type Condition,
  type Content,
  type Effect,
  type GameState,
  type Hint,
  type Hotspot,
  type Item,
  type Line,
  type Look,
  type Mode,
  type Outcome,
  type Panel,
  type Room,
  type Rule,
  type Topic,
  type VerbId,
} from './types';

export class Engine {
  readonly rooms: ReadonlyMap<string, Room>;
  readonly items: ReadonlyMap<string, Item>;
  readonly panels: ReadonlyMap<string, Panel>;

  constructor(readonly content: Content) {
    this.rooms = new Map(content.rooms.map((r) => [r.id, r]));
    this.items = new Map(content.items.map((i) => [i.id, i]));
    this.panels = new Map(content.panels.map((p) => [p.id, p]));
  }

  // ---------------------------------------------------------------- Start
  newGame(mode: Mode): Outcome {
    const s = this.content.start;
    const place = (c: CharId) => {
      const [x, y] = this.room(s.rooms[c]).spawn[c];
      return { room: s.rooms[c], x, y };
    };
    const state: GameState = {
      mode,
      active: s.active,
      unlocked: [...s.unlocked],
      discovered: [...s.discovered],
      pos: { mara: place('mara'), bodo: place('bodo'), ada: place('ada') },
      inv: { mara: [...s.inventory.mara], bodo: [...s.inventory.bodo], ada: [...s.inventory.ada] },
      flags: {},
      seen: {},
      hints: {},
    };
    return this.settle(state, this.lines(state, this.content.intro), ['intro']);
  }

  // ---------------------------------------------------------------- Abfragen
  room(id: string): Room {
    const r = this.rooms.get(id);
    if (!r) throw new Error(`Unbekannter Raum: ${id}`);
    return r;
  }

  here(state: GameState): Room {
    return this.room(state.pos[state.active].room);
  }

  holds(state: GameState, c: Condition | undefined): boolean {
    if (c === undefined) return true;
    if (typeof c === 'string') return c.startsWith('!') ? !state.flags[c.slice(1)] : !!state.flags[c];
    if ('all' in c) return c.all.every((x) => this.holds(state, x));
    if ('any' in c) return c.any.some((x) => this.holds(state, x));
    if ('is' in c) return state.active === c.is;
    if ('in' in c) return state.pos[state.active].room === c.in;
    if ('with' in c) return this.company(state).includes(c.with);
    if ('mode' in c) return state.mode === c.mode;
    if (c.who === 'any') return CHARS.some((w) => state.inv[w].includes(c.has));
    return state.inv[c.who ?? state.active].includes(c.has);
  }

  hotspots(state: GameState): Hotspot[] {
    return this.here(state).hotspots.filter((h) => this.holds(state, h.if));
  }

  /** Freigeschaltete Figuren, die gerade im selben Raum stehen. */
  company(state: GameState): CharId[] {
    const room = state.pos[state.active].room;
    return state.unlocked.filter((c) => c !== state.active && state.pos[c].room === room);
  }

  topics(state: GameState, npc: string): (Topic & { heard: boolean })[] {
    const d = this.content.dialogues.find((x) => x.npc === npc);
    if (!d) return [];
    return d.topics
      .filter((t) => this.holds(state, t.if) && !(t.until && state.flags[t.until]))
      .map((t) => ({ ...t, heard: !!state.seen[`t:${t.id}`] }))
      .sort((a, b) => Number(a.heard) - Number(b.heard) || (b.prio ?? 0) - (a.prio ?? 0));
  }

  openHints(state: GameState): Hint[] {
    return this.content.hints.filter((h) => this.holds(state, h.if) && !state.flags[h.until]);
  }

  nameOf(state: GameState, id: string): string {
    return (
      this.items.get(id)?.name ??
      this.content.actors.find((a) => a.id === id)?.name ??
      this.here(state).hotspots.find((h) => h.id === id)?.name ??
      id
    );
  }

  defaultVerb(state: GameState, id: string): VerbId {
    if (CHARS.includes(id as CharId)) return 'reden';
    const h = this.here(state).hotspots.find((x) => x.id === id);
    if (h?.verb) return h.verb;
    return h?.kind === 'person' ? 'reden' : h?.kind === 'ausgang' ? 'benutzen' : 'ansehen';
  }

  // ---------------------------------------------------------------- Aktionen
  dispatch(prev: GameState, action: Action): Outcome {
    const state = clone(prev);
    switch (action.t) {
      case 'verb':
        return this.verb(state, action.verb, action.on, action.item);
      case 'topic':
        return this.topic(state, action.npc, action.topic);
      case 'panel':
        return this.solve(state, action.panel, action.answer);
      case 'switch':
        if (state.unlocked.includes(action.who)) state.active = action.who;
        return this.settle(state, [], []);
      case 'travel':
        return this.travel(state, action.to);
      case 'hint': {
        const open = this.openHints(state).some((h) => h.id === action.hint);
        if (open) state.hints[action.hint] = Math.min(3, (state.hints[action.hint] ?? 0) + 1);
        return this.settle(state, [], []);
      }
      case 'mode':
        state.mode = action.mode;
        return this.settle(state, [], []);
    }
  }

  private verb(state: GameState, verb: VerbId, on: string, item?: string): Outcome {
    const me = state.active;
    if (item !== undefined && !state.inv[me].includes(item)) {
      return this.say(state, "I haven't got that on me.");
    }
    const isItem = this.items.has(on);
    const person = this.company(state).includes(on as CharId);
    const spot = this.hotspots(state).find((h) => h.id === on);
    if (isItem ? !state.inv[me].includes(on) : !person && !spot) {
      return this.say(state, isItem ? "I haven't got that on me." : "I'd have to be closer for that.");
    }

    // Wer einen Gegenstand und dann eine Person antippt, will ihn geben, auch wenn „Use“ dabeisteht.
    const used = verb === 'benutzen' && item !== undefined && (person || spot?.kind === 'person') && !this.rule(state, verb, on, item) && !this.expert(state, verb, on, item);
    if (used) verb = 'geben';

    const rule = this.rule(state, verb, on, item);
    if (rule) {
      const beats = this.lines(state, rule.lines);
      this.apply(state, rule.effects);
      if (rule.panel) return this.open(state, rule.panel, beats, rule.id);
      const out = this.settle(state, beats, [rule.id]);
      return rule.doc ? { ...out, doc: rule.doc } : out;
    }

    const expert = this.expert(state, verb, on, item);
    if (item !== undefined) {
      const known = this.content.reactions.find(
        (r) => (r.item === item && r.on === on || (r.item === on && r.on === item)) && (!r.who || r.who === me),
      );
      const key = `k:${me}:${[item, on].sort().join('+')}`;
      const first = !state.seen[key];
      if (verb === 'geben' && person && !(used && known && first)) {
        move(state, item, on as CharId);
        return this.settle(state, [{ who: me, text: this.content.handover[me] }], [`gib:${item}`]);
      }
      if (expert) return this.say(state, this.refer(me, expert, true));
      state.seen[key] = (state.seen[key] ?? 0) + 1;
      if (known && first) return this.say(state, known.line);
      const list = verb === 'geben' ? this.content.fallbacks.geben[me] : this.content.combine[me];
      return this.say(state, this.rotate(state, `f:${verb === 'geben' ? 'geben' : 'kombi'}:${me}`, list));
    }

    if (verb === 'ansehen') {
      const look = isItem ? this.items.get(on)?.look : spot?.look;
      if (look) {
        const beats = [this.look(state, on, look), ...(expert ? [this.refer(me, expert, isItem)] : [])];
        return this.settle(state, beats.map((text) => ({ who: me, text })), []);
      }
    }
    if (expert) return this.say(state, this.refer(me, expert, isItem));
    if (verb === 'reden' && (person || spot?.kind === 'person')) return this.greet(state, on);
    if (spot?.exit && (verb === 'benutzen' || verb === 'oeffnen')) return this.leave(state, spot);
    return this.say(state, this.rotate(state, `f:${verb}:${me}`, this.content.fallbacks[verb][me]));
  }

  private rule(state: GameState, verb: VerbId, on: string, item?: string): Rule | undefined {
    const both = item !== undefined && this.items.has(on);
    return this.content.rules.find(
      (r) => r.verb === verb && ((r.on === on && r.item === item) || (both && r.on === item && r.item === on)) && this.holds(state, r.if),
    );
  }

  /** Die Handlung stimmt, nur die Figur nicht: Wer käme damit an derselben Stelle weiter? */
  private expert(state: GameState, verb: VerbId, on: string, item?: string): CharId | undefined {
    const me = state.active;
    return state.unlocked.find((c) => {
      if (c === me) return false;
      const as = clone(state);
      as.active = c;
      as.pos[c] = { ...state.pos[me] };
      for (const i of [on, item]) if (i !== undefined && this.items.has(i)) move(as, i, c);
      const r = this.rule(as, verb, on, item);
      if (r?.panel) return !state.flags[this.panel(r.panel).done];
      return !!r?.effects?.some((e) => 'set' in e && !e.set.startsWith('~') && !state.flags[e.set]);
    });
  }

  private refer(me: CharId, expert: CharId, item: boolean): string {
    const name = this.content.actors.find((a) => a.id === expert)?.name ?? expert;
    if (me === 'bodo') return item ? `That falls to ${name}. I should hand it over.` : `That falls to ${name}. I'd only be in the way.`;
    if (me === 'ada') return item ? `Right idea, wrong hands. ${name} should have this.` : `${name} should do that. I'd only guess.`;
    return item ? `Not my job, but ${name} could do it. I should pass this on.` : `Not my job. ${name} knows how.`;
  }

  private leave(state: GameState, spot: Hotspot): Outcome {
    const exit = spot.exit!;
    if (!this.holds(state, exit.if)) return this.settle(state, this.lines(state, exit.locked), []);
    this.place(state, state.active, exit.to, exit.at);
    return this.settle(state, [], [`gehe:${exit.to}`]);
  }

  private travel(state: GameState, to: string): Outcome {
    if (!state.discovered.includes(to) || state.pos[state.active].room === to) return this.settle(state, [], []);
    this.place(state, state.active, to, this.room(to).spawn[state.active]);
    return this.settle(state, [], [`gehe:${to}`]);
  }

  private greet(state: GameState, npc: string): Outcome {
    const d = this.content.dialogues.find((x) => x.npc === npc);
    if (!d) return this.say(state, this.rotate(state, `f:reden:${state.active}`, this.content.fallbacks.reden[state.active]));
    const key = `g:${npc}:${state.active}`;
    const beats = this.lines(state, state.seen[key] ? (d.again ?? []) : d.greet);
    state.seen[key] = (state.seen[key] ?? 0) + 1;
    return { ...this.settle(state, beats, []), dialogue: npc };
  }

  private topic(state: GameState, npc: string, id: string): Outcome {
    const near = this.company(state).includes(npc as CharId) || this.hotspots(state).some((h) => h.id === npc);
    const t = near ? this.topics(state, npc).find((x) => x.id === id) : undefined;
    if (!t) return this.settle(state, [], []);
    const beats = this.lines(state, t.lines);
    this.apply(state, t.effects);
    state.seen[`t:${id}`] = (state.seen[`t:${id}`] ?? 0) + 1;
    if (t.panel) return this.open(state, t.panel, beats, t.id);
    return { ...this.settle(state, beats, [t.id]), dialogue: npc };
  }

  // ---------------------------------------------------------------- Rätselpanels
  private open(state: GameState, id: string, beats: Beat[], ruleId: string): Outcome {
    const p = this.panel(id);
    const denied = this.deny(state, p);
    if (denied) return this.settle(state, [...beats, ...denied], []);
    return { ...this.settle(state, beats, [ruleId]), panel: id };
  }

  private deny(state: GameState, p: Panel): Beat[] | undefined {
    if (state.flags[p.done]) return [{ who: state.active, text: "That's done. Doing it twice would open a new case." }];
    // Allein `if` entscheidet. `denied` erklärt nur, was fehlt, und sperrt nichts, was `if` in Entspannt erlässt.
    if (state.pos[state.active].room === p.room && this.holds(state, p.if)) return undefined;
    const d = p.denied?.find((x) => this.holds(state, x.if));
    return d ? this.lines(state, d.lines) : [{ who: state.active, text: "I'm still missing something for that." }];
  }

  private solve(state: GameState, id: string, answer: Record<string, string>): Outcome {
    const p = this.panel(id);
    const denied = this.deny(state, p);
    if (denied) return this.settle(state, denied, []);
    if (p.fields.every((f) => answer[f.id] === p.solution[f.id])) {
      const beats = this.lines(state, p.lines);
      this.apply(state, [{ set: p.done }, ...(p.effects ?? [])]);
      return this.settle(state, beats, [`panel:${id}`]);
    }
    const w = p.wrong.find((x) => Object.entries(x.when).every(([k, v]) => answer[k] === v));
    return { ...this.settle(state, this.lines(state, w?.lines ?? p.otherwise), []), panel: id };
  }

  /** Welche Felder stimmen schon? Für die sichtbare Signalabweichung. */
  matches(id: string, answer: Record<string, string>): Record<string, boolean> {
    const p = this.panel(id);
    return Object.fromEntries(p.fields.map((f) => [f.id, answer[f.id] === p.solution[f.id]]));
  }

  private panel(id: string): Panel {
    const p = this.panels.get(id);
    if (!p) throw new Error(`Unbekanntes Panel: ${id}`);
    return p;
  }

  // ---------------------------------------------------------------- Effekte
  private apply(state: GameState, effects: Effect[] = []): void {
    for (const e of effects) {
      if ('set' in e) state.flags[e.set] = true;
      else if ('clear' in e) {
        if (!e.clear.startsWith('~')) throw new Error(`Fortschritt wird nicht zurückgenommen: ${e.clear}`);
        delete state.flags[e.clear];
      } else if ('gain' in e) {
        // Nie doppelt: ein Gegenstand hat höchstens einen Besitzer.
        if (!CHARS.some((c) => state.inv[c].includes(e.gain))) state.inv[e.who ?? state.active].push(e.gain);
      } else if ('lose' in e) {
        for (const c of CHARS) state.inv[c] = state.inv[c].filter((i) => i !== e.lose);
      } else if ('goto' in e) {
        const who = e.who === 'all' ? state.unlocked : [e.who ?? state.active];
        for (const c of who) this.place(state, c, e.goto, this.room(e.goto).spawn[c]);
      } else if ('unlock' in e) {
        if (!state.unlocked.includes(e.unlock)) state.unlocked.push(e.unlock);
      } else if (!state.discovered.includes(e.discover)) state.discovered.push(e.discover);
    }
  }

  private place(state: GameState, who: CharId, room: string, at: readonly [number, number]): void {
    state.pos[who] = { room, x: at[0], y: at[1] };
    if (!state.discovered.includes(room)) state.discovered.push(room);
  }

  /** Auslöser laufen, bis keiner mehr passt. Jeder höchstens einmal. */
  private settle(state: GameState, beats: Beat[], applied: string[]): Outcome {
    const out = [...beats];
    const ran = [...applied];
    for (let again = true; again; ) {
      again = false;
      for (const t of this.content.triggers) {
        if (state.flags[`t_${t.id}`] || !this.holds(state, t.if)) continue;
        state.flags[`t_${t.id}`] = true;
        out.push(...this.lines(state, t.lines));
        this.apply(state, t.effects);
        ran.push(t.id);
        again = true;
      }
    }
    return { state, beats: out, applied: ran, ended: !!state.flags[this.content.end] };
  }

  // ---------------------------------------------------------------- Text
  private say(state: GameState, text: string): Outcome {
    return this.settle(state, [{ who: state.active, text }], []);
  }

  private lines(state: GameState, lines: Line[] = []): Beat[] {
    return lines.map((l) => {
      const [who, text] = typeof l === 'string' ? ['ich', l] : l;
      return { who: who === 'ich' ? state.active : who, text };
    });
  }

  private look(state: GameState, id: string, look: Look): string {
    const own = typeof look === 'string' || Array.isArray(look) ? look : (look[state.active] ?? look.alle ?? 'Nothing that matters tonight.');
    return typeof own === 'string' ? own : this.rotate(state, `l:${id}:${state.active}`, own);
  }

  private rotate(state: GameState, key: string, list: string[]): string {
    const n = state.seen[key] ?? 0;
    state.seen[key] = n + 1;
    return list[n % list.length] ?? '…';
  }
}

function move(state: GameState, item: string, to: CharId): void {
  for (const c of CHARS) state.inv[c] = state.inv[c].filter((i) => i !== item);
  state.inv[to].push(item);
}

function clone(s: GameState): GameState {
  return {
    mode: s.mode,
    active: s.active,
    unlocked: [...s.unlocked],
    discovered: [...s.discovered],
    pos: { mara: { ...s.pos.mara }, bodo: { ...s.pos.bodo }, ada: { ...s.pos.ada } },
    inv: { mara: [...s.inv.mara], bodo: [...s.inv.bodo], ada: [...s.inv.ada] },
    flags: { ...s.flags },
    seen: { ...s.seen },
    hints: { ...s.hints },
  };
}
