import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { chapter } from '../../src/chapters/k1';

/** Liest Stunde und Minute an den gezeichneten Zeigern ab, auf zwölf Stunden. */
function abgelesen(key: string): string {
  const svg = readFileSync(new URL(`../../public/art/props/${key}.svg`, import.meta.url), 'utf8');
  const zeiger = [...svg.matchAll(/d="M ([\d.]+) ([\d.]+) L ([\d.]+) ([\d.]+)" stroke="#2b2118"/g)].map((m) => m.slice(1).map(Number) as [number, number, number, number]);
  const [kurz, lang] = zeiger.map(([cx, cy, x, y]) => ({ w: ((Math.atan2(x - cx, cy - y) * 180) / Math.PI + 360) % 360, r: Math.hypot(x - cx, y - cy) })).sort((a, b) => a.r - b.r);
  if (!kurz || !lang) throw new Error(`${key}: keine zwei Zeiger`);
  const min = Math.round(lang.w / 6) % 60;
  const std = Math.round((kurz.w - min / 2 + 360) / 30) % 12;
  return `${std}:${String(min).padStart(2, '0')}`;
}

describe('Uhren in Kapitel 1', () => {
  // Was im Bild steht, muss zu den Texten passen: Die Rätsel leben von diesen Zeiten.
  it.each([
    ['uhr-platz', '11:47'], ['uhr-tor', '11:45'],
    ['uhr-turm-band', '9:10'], ['uhr-turm-plan', '10:35'], ['uhr-turm-register', '11:20'],
  ])('%s zeigt %s', (key, zeit) => {
    expect(chapter.stage.props.some((p) => p.key === key)).toBe(true);
    expect(abgelesen(key)).toBe(zeit);
  });

  it('verrät die Turmuhren erst, wenn das Uhrenrätsel gelöst ist', () => {
    const turm = chapter.stage.props.filter((p) => p.key.startsWith('uhr-turm-'));
    const s = { flags: {} } as Parameters<NonNullable<(typeof turm)[number]['if']>>[0];
    expect(turm.map((p) => p.if?.(s) ?? true)).toEqual([false, false, false]);
    expect(turm.map((p) => p.if?.({ ...s, flags: { e_uhren: true } }))).toEqual([true, true, true]);
  });
});
