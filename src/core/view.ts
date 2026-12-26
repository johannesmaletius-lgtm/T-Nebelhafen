// Bildausschnitt, Kamera und Fingertreffer. Reine Rechnung, ohne Browser und Phaser.

/** Maße der Raumbilder in Pixeln. */
export const PLATE = { w: 1672, h: 941 };
/** Schmaler wird der Ausschnitt nie: Sonst fehlt der Überblick. */
const TALL = 0.8;
const FLAT = 2.16;

export interface Frame {
  aspect: number;
  /** Sichtbarer Teil in Plattenpixeln. */
  width: number;
  height: number;
}

/** Breite Fenster zeigen die volle Breite und kürzen höchstens die Höhe. Hochkant ist es umgekehrt. */
export function frame(roomW: number, roomH: number, tall: boolean): Frame {
  const aspect = Math.max(tall ? TALL : 16 / 9, Math.min(FLAT, roomW / Math.max(1, roomH)));
  if (aspect < 16 / 9) return { aspect, width: Math.round(PLATE.h * aspect), height: PLATE.h };
  return { aspect, width: PLATE.w, height: Math.min(PLATE.h, Math.round(PLATE.w / aspect)) };
}

export const within = (left: number, width: number) => Math.max(0, Math.min(PLATE.w - width, left));

/** Linke Kante, die x (0 bis 1) in die Mitte rückt. */
export const follow = (x: number, width: number): number => within(x * PLATE.w - width / 2, width);

/** Kleinster Schwenk, der x mit etwas Rand zeigt. */
export function reveal(left: number, width: number, x: number, margin: number): number {
  const p = x * PLATE.w;
  return within(Math.max(p + margin - width, Math.min(p - margin, left)), width);
}

export interface Target {
  id: string;
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * Was der Finger meint. Reihenfolge der Liste: unten zuerst, oben zuletzt.
 * Dicht neben einem viel kleineren Ding gilt das Ding, nicht die Fläche dahinter. Die behält aber ihre Mitte.
 */
export function pickTarget(list: readonly Target[], x: number, y: number, slack: number): string | null {
  const gap = (t: Target) => Math.hypot(Math.max(t.left - x, 0, x - t.left - t.width), Math.max(t.top - y, 0, y - t.top - t.height));
  const area = (t: Target) => t.width * t.height;
  const nearest = (some: readonly Target[], reach: number): Target | null => {
    let hit: Target | null = null;
    for (const t of some) if (gap(t) <= reach && (!hit || gap(t) <= gap(hit))) hit = t;
    return hit;
  };
  const hit = nearest(list, slack);
  if (!hit) return null;
  return (nearest(list.filter((t) => area(t) < area(hit) / 4), gap(hit) ? slack : slack / 2) ?? hit).id;
}
