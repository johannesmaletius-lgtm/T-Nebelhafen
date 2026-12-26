// Ein Kapitel = Regeln und Texte (content) + alles, was Bild und Oberfläche dafür brauchen.
import type Phaser from 'phaser';
import type { Content, GameState, Point } from '../core/types';
import type { Doc } from '../ui/docs';
import type { Builder } from '../ui/panels';

/** Bild unter public/art/props/<key>.png. Neue Dateien tragen das Kapitel vorn: k2-pfoertner. */
export interface Prop {
  key: string;
  room: string;
  /** Unterkante Mitte, normalisiert. */
  at: Point;
  scale?: number;
  /** Soft floor contact beneath a full-body NPC, not behind-counter busts. */
  shadow?: boolean;
  /** Gezeichnet statt gemalt: <key>.svg statt .png. */
  svg?: boolean;
  if?: (s: GameState) => boolean;
}
export interface Sign {
  g: Phaser.GameObjects.Graphics;
  /** Raum-ID */
  room: string;
  state: GameState;
  time: number;
  /** Reduzierte Bewegung: nichts blinkt. */
  calm: boolean;
}
export interface Stage {
  props: Prop[];
  /** Lampen je Raum-ID: x, y, Radius in Plattenpixeln (1672×941). */
  lights: Record<string, [number, number, number][]>;
  /** Kleine Zustandszeichen im Bild, jeden Frame neu gezeichnet. */
  signals?: (s: Sign) => void;
}
export interface Chapter {
  nr: number;
  title: string;
  /** Kleine Zeile auf dem Titel. */
  date: string;
  /** Raumplatte hinter Titel und Kapitelwahl. */
  cover: string;
  content: Content;
  stage: Stage;
  /** Schriftstücke, auf die Regeln mit `doc` zeigen. */
  docs: Record<string, Doc>;
  /** Rätselansichten, Schlüssel = Panel-ID. */
  views: Record<string, Builder>;
  /** Sprechende ohne eigene Figur im Raum: Hotspot-IDs, über denen ihr Text steht. */
  voices?: Record<string, string>;
  /** `bright`: das Schlussbild bleibt hell statt nachtdunkel. */
  end: { plate: string; headline: string; struck?: boolean; bright?: boolean; text: string };
}
