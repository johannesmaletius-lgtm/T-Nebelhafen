/** Versioned campaign evidence, independent of each chapter's local game state. */
import type { Content, GameState } from './types';
export type BookMode = 'campaign' | 'preview';
export interface BookChapter { nr: number; content: Content; docs: Record<string, unknown> }
export interface RecordEntry { facts: string[]; docs: string[]; complete: boolean }
export interface Casebook { version: 1; mode: BookMode; records: Record<string, RecordEntry> }

export const newCasebook = (mode: BookMode = 'campaign'): Casebook => ({ version: 1, mode, records: {} });
const obj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const safeList = (raw: unknown, allowed: Set<string>): string[] => Array.isArray(raw)
  ? [...new Set(raw.filter((v): v is string => typeof v === 'string' && allowed.has(v)))] : [];
const empty = (): RecordEntry => ({ facts: [], docs: [], complete: false });

/** Never presume earlier chapters were completed in old saves. */
export function readCasebook(text: string, chapters: readonly BookChapter[], current: BookChapter, state: GameState): Casebook {
  let raw: unknown;
  try { const file: unknown = JSON.parse(text); if (obj(file)) raw = file.casebook; } catch { /* malformed adjunct */ }
  const b = newCasebook(current.nr === 1 ? 'campaign' : 'preview');
  if (obj(raw) && raw.version === 1 && obj(raw.records)) {
    b.mode = raw.mode === 'campaign' ? 'campaign' : 'preview';
    for (const chapter of chapters) {
      if (chapter.nr > current.nr) continue;
      const r = raw.records[chapter.content.id];
      if (!obj(r)) continue;
      b.records[chapter.content.id] = {
        facts: safeList(r.facts, new Set(chapter.content.insights.map((i) => i.id))),
        docs: safeList(r.docs, new Set(Object.keys(chapter.docs))),
        complete: r.complete === true,
      };
    }
  }
  return recordChapter(b, current, state);
}

export function recordChapter(b: Casebook, chapter: BookChapter, state: GameState): Casebook {
  const prior = b.records[chapter.content.id] ?? empty();
  return { ...b, records: { ...b.records, [chapter.content.id]: {
    facts: chapter.content.insights.filter((i) => state.flags[i.flag]).map((i) => i.id),
    docs: prior.docs,
    complete: !!state.flags[chapter.content.end],
  } } };
}

export function recordDocument(b: Casebook, chapter: BookChapter, id: string): Casebook {
  if (!Object.hasOwn(chapter.docs, id)) return b;
  const prior = b.records[chapter.content.id] ?? empty();
  return { ...b, records: { ...b.records, [chapter.content.id]: { ...prior, docs: [...new Set([...prior.docs, id])] } } };
}

/** Restart current chapter while keeping evidence already found in earlier chapters. */
export function restartChapter(b: Casebook, chapters: readonly BookChapter[], current: BookChapter): Casebook {
  return { ...b, records: Object.fromEntries(chapters.filter((c) => c.nr < current.nr && b.records[c.content.id])
    .map((c) => [c.content.id, b.records[c.content.id]!])) };
}

export function archive<T extends BookChapter>(b: Casebook, chapters: readonly T[], current: BookChapter) {
  return chapters.filter((c) => c.nr <= current.nr).flatMap((chapter) => {
    const r = b.records[chapter.content.id];
    if (!r || (!r.facts.length && !r.docs.length)) return [];
    return [{ chapter, facts: chapter.content.insights.filter((i) => r.facts.includes(i.id)), docs: r.docs.filter((id) => Object.hasOwn(chapter.docs, id)) }];
  });
}
