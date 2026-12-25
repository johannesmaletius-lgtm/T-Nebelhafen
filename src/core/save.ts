// Versionierter Spielstand. Kaputte oder fremde Daten ergeben null, nie einen Absturz.
import { CHARS, type CharId, type Content, type GameState } from './types';

export const SAVE_VERSION = 2;
const FORMAT = 'nebelhafen-save';

export interface SaveFile {
  format: typeof FORMAT;
  version: number;
  content: string;
  state: GameState;
}
type Raw = Record<string, unknown>;
/** Schlüssel n hebt Version n auf n + 1. */
export type Migrations = Record<number, (state: Raw, content: Content) => Raw>;
export const MIGRATIONS: Migrations = {
  1: (state, content) => {
    if (!isRaw(state.flags) || !isRaw(state.inv) || !isRaw(state.pos)) return state;
    const flags = { ...state.flags };
    const oldInv = state.inv;
    const inv = Object.fromEntries(CHARS.map((c) => [c, Array.isArray(oldInv[c]) ? [...oldInv[c] as unknown[]] : []])) as Record<CharId, unknown[]>;
    const owner = (item: string) => CHARS.find((c) => inv[c].includes(item));

    if (content.id === 'nebelhafen-k2') {
      // The old teleprinter was solved without paper; preserve that achievement.
      if (flags.B2 === true) flags.b_papier = true;
      // The old final order already contained the 1978 directive. Do not send
      // players who have reached that desk back through the new steam puzzle.
      if (flags.D === true || flags.d_kapsel === true || flags.E === true) {
        flags.A3 = true;
        if (!owner('k2-verfuegung')) inv[owner('k2-akte') ?? 'mara'].push('k2-verfuegung');
      }
      // The new foyer arrival moves the whole team. A save already inside the
      // building must retain its individual team positions on future visits.
      if (Array.isArray(state.discovered) && state.discovered.includes('k2-foyer')) flags.t_k2_lobby = true;
    }

    if (content.id === 'nebelhafen-k3') {
      // The old two-strip puzzle already established the sequence, and the
      // previous crane puzzle could be completed before the pump was added.
      if (flags.S === true) {
        flags.s_doppel = true;
        const who = owner('k3-echostreifen') ?? owner('k3-lukenstreifen') ?? 'ada';
        for (const c of CHARS) inv[c] = inv[c].filter((i) => i !== 'k3-echostreifen' && i !== 'k3-lukenstreifen');
        if (!owner('k3-doppelstreifen')) inv[who].push('k3-doppelstreifen');
      }
      if (flags.z_kran === true) flags.z_pumpe = true;
    }

    if (content.id === 'nebelhafen-k4' && flags.q_eis === true) {
      // In v1 Quast could read the name through the ice and acknowledge the
      // evidence directly. The new tray puzzle must not invalidate his reply.
      flags.s_frei = true;
      const who = owner('k4-eisblock') ?? 'mara';
      if (owner('k4-eisblock')) inv[who] = inv[who].filter((i) => i !== 'k4-eisblock');
      if (!owner('k4-slip')) inv[who].push('k4-slip');
    }
    return { ...state, inv, flags };
  },
};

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
    raw = step(raw, content);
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
