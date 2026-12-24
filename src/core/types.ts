// Datenmodell. Kein Import aus Renderer oder UI: der Kern läuft ohne Browser.

export type CharId = 'mara' | 'bodo' | 'ada';
export const CHARS: readonly CharId[] = ['mara', 'bodo', 'ada'];
export type RoomId = string;
export type ItemId = string;
export type Mode = 'standard' | 'entspannt';
export type VerbId = 'ansehen' | 'nehmen' | 'benutzen' | 'reden' | 'oeffnen' | 'geben';
export type Point = readonly [x: number, y: number];
/** x, y, Breite, Höhe – alles normalisiert auf die Raumplatte (0…1). */
export type Rect = readonly [x: number, y: number, w: number, h: number];

/** 'flag' = gesetzt, '!flag' = nicht gesetzt. */
export type Condition =
  | string
  | { all: Condition[] }
  | { any: Condition[] }
  | { is: CharId }
  | { has: ItemId; who?: CharId | 'any' }
  | { in: RoomId }
  /** Figur steht im selben Raum. */
  | { with: CharId }
  | { mode: Mode };

export type Effect =
  | { set: string }
  /** Nur für kosmetische Flags mit '~' am Anfang. Fortschritt wird nie zurückgenommen. */
  | { clear: string }
  | { gain: ItemId; who?: CharId }
  | { lose: ItemId }
  | { goto: RoomId; who?: CharId | 'all' }
  | { unlock: CharId }
  | { discover: RoomId };

/** 'ich' = aktive Figur, '' = Erzähltext. */
export type Speaker = string;
export interface Beat {
  who: Speaker;
  text: string;
}
export type Line = string | readonly [who: Speaker, text: string];
/** Ein Text für alle oder je Figur eigener Text. Listen laufen bei Wiederholung weiter. */
export type Look = string | string[] | (Partial<Record<CharId, string | string[]>> & { alle?: string | string[] });

export interface Hotspot {
  id: string;
  name: string;
  rect: Rect;
  /** Standpunkt der Figur. */
  at: Point;
  kind?: 'ding' | 'person' | 'ausgang';
  if?: Condition;
  look?: Look;
  /** Ausgang: Ziel und Ankunftspunkt dort. */
  exit?: { to: RoomId; at: Point; if?: Condition; locked?: Line[] };
  /** Öffnen heißt Schließen, solange dieses kosmetische Flag gesetzt ist. */
  openFlag?: string;
  /** Verb bei einfachem Klick ohne Auswahl. Standard: ansehen, Person: reden, Ausgang: benutzen. */
  verb?: VerbId;
  /** Kleine Objekte liegen über großen. */
  z?: number;
}

export interface Room {
  id: RoomId;
  name: string;
  plate: string;
  outdoor: boolean;
  walk: Point[];
  /** Figurenhöhe in Plattenpixeln (Referenz Mara) an zwei Tiefen. */
  scale: { back: Point; front: Point };
  spawn: Record<CharId, Point>;
  hotspots: Hotspot[];
}

export interface Item {
  id: ItemId;
  name: string;
  look: Look;
}

export interface Actor {
  id: string;
  name: string;
}

/** Verb + Ziel (+ Gegenstand) → atomare Effekte, danach Text. Die erste passende Regel gilt. */
export interface Rule {
  id: string;
  verb: VerbId;
  on: string;
  item?: ItemId;
  if?: Condition;
  effects?: Effect[];
  lines?: Line[];
  panel?: string;
  /** Lesbares Schriftstück, das die UI groß zeigt. */
  doc?: string;
}

export interface Topic {
  id: string;
  text: string;
  if?: Condition;
  /** Verschwindet, sobald dieses Flag gesetzt ist. */
  until?: string;
  /** Wichtige Themen stehen oben. */
  prio?: number;
  effects?: Effect[];
  lines: Line[];
  panel?: string;
}

export interface Dialogue {
  npc: string;
  greet: Line[];
  again?: Line[];
  topics: Topic[];
}

export interface PanelField {
  id: string;
  label: string;
  options: { id: string; label: string }[];
}

export interface Panel {
  id: string;
  title: string;
  intro: string;
  room: RoomId;
  /** Muss beim Öffnen und beim Lösen gelten. */
  if?: Condition;
  /** Begründung, solange `if` nicht gilt. Sperrt selbst nichts. */
  denied?: { if: Condition; lines: Line[] }[];
  fields: PanelField[];
  solution: Record<string, string>;
  wrong: { when: Record<string, string>; lines: Line[] }[];
  /** Fällt keine spezifische Antwort, sagt diese, was abweicht. */
  otherwise: Line[];
  done: string;
  effects?: Effect[];
  lines: Line[];
  /** Entspannt: Auswahl ist vorbelegt. */
  presetIn?: Mode;
}

/** Läuft höchstens einmal, sobald die Bedingung nach einer Aktion gilt. */
export interface Trigger {
  id: string;
  if: Condition;
  effects?: Effect[];
  lines?: Line[];
}

export interface Hint {
  id: string;
  question: string;
  if: Condition;
  until: string;
  stages: [string, string, string];
}

export interface Goal {
  id: string;
  text: string;
  if?: Condition;
  until: string;
}

export interface Insight {
  id: string;
  flag: string;
  text: string;
}

/** Eigene Antwort auf eine falsche Kombination. Fällt nur beim ersten Versuch. */
export interface Reaction {
  item: ItemId;
  on: string;
  who?: CharId;
  line: string;
}

export interface Content {
  id: string;
  start: { room: RoomId; active: CharId; unlocked: CharId[]; discovered: RoomId[]; inventory: Record<CharId, ItemId[]>; rooms: Record<CharId, RoomId> };
  intro: Line[];
  rooms: Room[];
  items: Item[];
  actors: Actor[];
  rules: Rule[];
  dialogues: Dialogue[];
  panels: Panel[];
  triggers: Trigger[];
  hints: Hint[];
  goals: Goal[];
  insights: Insight[];
  reactions: Reaction[];
  fallbacks: Record<VerbId, Record<CharId, string[]>>;
  combine: Record<CharId, string[]>;
  handover: Record<CharId, string>;
  /** Flag, das das Kapitel beendet. */
  end: string;
}

export interface Placement {
  room: RoomId;
  x: number;
  y: number;
}

/** Alles, was gespeichert wird. Reine JSON-Daten. */
export interface GameState {
  mode: Mode;
  active: CharId;
  unlocked: CharId[];
  discovered: RoomId[];
  pos: Record<CharId, Placement>;
  inv: Record<CharId, ItemId[]>;
  flags: Record<string, true>;
  /** Zähler für Wiederholungen und gehörte Themen. Nie Bedingung für Fortschritt. */
  seen: Record<string, number>;
  hints: Record<string, number>;
}

export type Action =
  | { t: 'verb'; verb: VerbId; on: string; item?: ItemId }
  | { t: 'topic'; npc: string; topic: string }
  | { t: 'panel'; panel: string; answer: Record<string, string> }
  | { t: 'switch'; who: CharId }
  | { t: 'travel'; to: RoomId }
  | { t: 'hint'; hint: string }
  | { t: 'mode'; mode: Mode };

export interface Outcome {
  state: GameState;
  /** Fertig aufgelöste Zeilen. Der Zustand gilt schon, bevor sie laufen. */
  beats: Beat[];
  panel?: string;
  dialogue?: string;
  doc?: string;
  /** Angewandte Regel, Thema, Rätsel oder Auslöser. */
  applied: string[];
  ended: boolean;
}
