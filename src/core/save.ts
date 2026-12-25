// Versionierter Spielstand. Kaputte oder fremde Daten ergeben null, nie einen Absturz.
import { CHARS, type CharId, type Content, type GameState } from './types';

export const SAVE_VERSION = 1;
const FORMAT = 'nebelhafen-save';

export interface SaveFile {
  format: typeof FORMAT;
  version: number;
  content: string;
  state: GameState;
}
type Raw = Record<string, unknown>;
/** Schlüssel n hebt Version n auf n + 1. */
export type Migrations = Record<number, (state: Raw) => Raw>;
export const MIGRATIONS: Migrations = {};

export function serialize(content: Content, state: GameState): string {
  const file: SaveFile = { format: FORMAT, version: SAVE_VERSION, content: content.id, state };
  return JSON.stringify(file);
}

export function parse(content: Content, text: string | null, migrations = MIGRATIONS, target = SAVE_VERSION): GameState | null {
  if (!text) return null;
  let file: unknown;
  try {
    file = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isRaw(file) || file.format !== FORMAT || file.content !== content.id || typeof file.version !== 'number' || !isRaw(file.state)) return null;
  if (file.version > target) return null;
  let raw: Raw = file.state;
  for (let v = file.version; v < target; v++) {
    const step = migrations[v];
    if (!step) return null;
    raw = step(raw);
  }
  return clean(content, raw);
}

function clean(content: Content, raw: Raw): GameState | null {
  const rooms = new Set(content.rooms.map((r) => r.id));
  const items = new Set(content.items.map((i) => i.id));
  const { pos, inv, flags, seen, hints } = raw;
  if (!isRaw(pos) || !isRaw(inv) || !isRaw(flags)) return null;
  const unlocked = chars(raw.unlocked);
  const active = raw.active as CharId;
  if (!unlocked.includes(active)) return null;

  const outPos = {} as GameState['pos'];
  const outInv = {} as GameState['inv'];
  const taken = new Set<string>();
  for (const c of CHARS) {
    const p = pos[c];
    if (!isRaw(p) || !rooms.has(String(p.room)) || !unit(p.x) || !unit(p.y)) return null;
    outPos[c] = { room: String(p.room), x: p.x as number, y: p.y as number };
    // Unbekannte oder doppelte Gegenstände fallen heraus.
    outInv[c] = (Array.isArray(inv[c]) ? (inv[c] as unknown[]) : []).filter((i): i is string => {
      if (typeof i !== 'string' || !items.has(i) || taken.has(i)) return false;
      taken.add(i);
      return true;
    });
  }
  return {
    mode: raw.mode === 'entspannt' ? 'entspannt' : 'standard',
    active,
    unlocked,
    discovered: (Array.isArray(raw.discovered) ? raw.discovered : []).filter((r): r is string => rooms.has(String(r))),
    pos: outPos,
    inv: outInv,
    flags: Object.fromEntries(Object.entries(flags).filter(([, v]) => v === true)) as Record<string, true>,
    seen: counters(seen),
    hints: counters(hints),
  };
}

const isRaw = (x: unknown): x is Raw => typeof x === 'object' && x !== null && !Array.isArray(x);
const unit = (n: unknown): boolean => typeof n === 'number' && n >= 0 && n <= 1;
const chars = (x: unknown): CharId[] => (Array.isArray(x) ? CHARS.filter((c) => x.includes(c)) : []);
const counters = (x: unknown): Record<string, number> =>
  isRaw(x) ? (Object.fromEntries(Object.entries(x).filter(([, v]) => typeof v === 'number' && v >= 0)) as Record<string, number>) : {};
