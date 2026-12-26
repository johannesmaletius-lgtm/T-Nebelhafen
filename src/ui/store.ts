// Lokale Ablage im Browser. Kein Server, kein Konto. Gesperrter Speicher darf das Spiel nie anhalten.
import type { SoundLevel } from '../audio/synthesis';
import type { Mode } from '../core/types';

const PREFIX = 'nebelhafen.';
export const AUTO = 'auto';
export const SLOTS = ['1', '2', '3'] as const;

export function read(key: string): string | null {
  try {
    return localStorage.getItem(PREFIX + key);
  } catch {
    return null;
  }
}
export function write(key: string, value: string): boolean {
  try {
    localStorage.setItem(PREFIX + key, value);
    return true;
  } catch {
    return false;
  }
}

export interface Options {
  mode: Mode;
  /** Text läuft von selbst weiter. */
  flow: boolean;
  text: 'normal' | 'gross';
  calm: boolean;
  sound: SoundLevel;
  /** Interaktive Stellen dauerhaft markieren. */
  marks: boolean;
}
export function loadOptions(): Options {
  const base: Options = { mode: 'standard', flow: true, text: 'normal', calm: matchMedia('(prefers-reduced-motion: reduce)').matches, marks: false, sound: 'normal' };
  try {
    const raw = JSON.parse(read('optionen') ?? '{}') as Partial<Options>;
    return {
      mode: raw.mode === 'entspannt' ? 'entspannt' : 'standard',
      flow: typeof raw.flow === 'boolean' ? raw.flow : base.flow,
      text: raw.text === 'gross' ? 'gross' : 'normal',
      calm: typeof raw.calm === 'boolean' ? raw.calm : base.calm,
      marks: raw.marks === true,
      sound: raw.sound === 'off' || raw.sound === 'quiet' ? raw.sound : 'normal',
    };
  } catch {
    return base;
  }
}
export const saveOptions = (o: Options) => write('optionen', JSON.stringify(o));
