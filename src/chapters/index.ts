// Jeder Ordner k1, k2, … mit einer index.ts ist ein Kapitel. Hier muss dafür nichts eingetragen werden.
import type { Chapter } from './types';

const found = import.meta.glob<{ chapter: Chapter }>('./k*/index.ts', { eager: true });
export const CHAPTERS: readonly Chapter[] = Object.values(found).map((m) => m.chapter).sort((a, b) => a.nr - b.nr);
