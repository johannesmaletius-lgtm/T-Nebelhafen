import type { Chapter } from '../types';
import { content } from './content';
import { docs } from './docs';
import { stage } from './stage';
import { views } from './views';

export const chapter: Chapter = {
  nr: 6,
  title: 'The Clock That Tells the Truth',
  date: 'Officially Thu 11 Nov 1993, 28:20',
  cover: 'funkwerkstatt',
  content,
  stage,
  docs,
  views,
  end: { plate: 'k5-uhrenboden', headline: '28:20 is 4:20', text: 'Friday, 12 November 1993, 04:20. Officially still Thursday. Next: Chapter 7, Fifteen Years on Paper.' },
};
