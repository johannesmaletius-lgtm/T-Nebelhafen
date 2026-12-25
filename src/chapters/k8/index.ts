import type { Chapter } from '../types';
import { content } from './content';
import { docs } from './docs';
import { stage } from './stage';
import { views } from './views';

export const chapter: Chapter = {
  nr: 8,
  title: "Tomorrow’s Paper",
  date: 'Officially Thu 11 Nov 1993, 29:35',
  cover: 'k5-hafenplatz',
  content,
  stage,
  docs,
  views,
  // Quast is only ever a voice on the line: in the office it comes out of Ruth’s receiver.
  voices: { quast: 'ruth' },
  end: {
    plate: 'k5-hafenplatz',
    headline: 'On Hold',
    text: 'The closure notice does not run. Hearing: Fri 12 Nov 1993, 08:00, council chamber. Next: Chapter 9, Through the Proper Channels.',
  },
};
