// Wegfindung in einem einfachen Polygon: Sichtbarkeitsgraph über einspringende Ecken.
import type { Point } from './types';

const EPS = 1e-9;
const dist = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const cross = (o: Point, a: Point, b: Point) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);

export function inside(poly: readonly Point[], p: Point): boolean {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!;
    const b = poly[j]!;
    if (dist(p, nearestOn(a, b, p)) < 1e-6) return true;
    if (a[1] > p[1] !== b[1] > p[1] && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit;
  }
  return hit;
}

function nearestOn(a: Point, b: Point, p: Point): Point {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = dx * dx + dy * dy;
  const t = len < EPS ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len));
  return [a[0] + t * dx, a[1] + t * dy];
}

/** Nächster begehbarer Punkt: Klicks daneben laufen nie ins Leere. */
export function clamp(poly: readonly Point[], p: Point): Point {
  if (inside(poly, p)) return p;
  let best: Point = poly[0]!;
  for (let i = 0; i < poly.length; i++) {
    const q = nearestOn(poly[i]!, poly[(i + 1) % poly.length]!, p);
    if (dist(p, q) < dist(p, best)) best = q;
  }
  return best;
}

function visible(poly: readonly Point[], a: Point, b: Point): boolean {
  for (let i = 0; i < poly.length; i++) {
    const c = poly[i]!;
    const d = poly[(i + 1) % poly.length]!;
    const d1 = cross(a, b, c);
    const d2 = cross(a, b, d);
    const d3 = cross(c, d, a);
    const d4 = cross(c, d, b);
    if (((d1 > EPS && d2 < -EPS) || (d1 < -EPS && d2 > EPS)) && ((d3 > EPS && d4 < -EPS) || (d3 < -EPS && d4 > EPS))) return false;
  }
  // Auch Strecken, die nur durch Ecken gehen, müssen im Polygon bleiben.
  for (let k = 1; k < 8; k++) if (!inside(poly, [a[0] + ((b[0] - a[0]) * k) / 8, a[1] + ((b[1] - a[1]) * k) / 8])) return false;
  return true;
}

export function findPath(poly: readonly Point[], from: Point, to: Point): Point[] {
  const a = clamp(poly, from);
  const b = clamp(poly, to);
  if (visible(poly, a, b)) return [a, b];
  const nodes: Point[] = [a, b, ...poly];
  const cost = nodes.map(() => Infinity);
  const prev = nodes.map(() => -1);
  const open = new Set(nodes.keys());
  cost[0] = 0;
  while (open.size) {
    let u = -1;
    for (const i of open) if (u < 0 || cost[i]! < cost[u]!) u = i;
    open.delete(u);
    if (u === 1 || cost[u] === Infinity) break;
    for (const v of open) {
      const c = cost[u]! + dist(nodes[u]!, nodes[v]!);
      if (c < cost[v]! && visible(poly, nodes[u]!, nodes[v]!)) {
        cost[v] = c;
        prev[v] = u;
      }
    }
  }
  if (cost[1] === Infinity) return [a, b];
  const path: Point[] = [];
  for (let i = 1; i >= 0; i = prev[i]!) path.unshift(nodes[i]!);
  return path;
}
