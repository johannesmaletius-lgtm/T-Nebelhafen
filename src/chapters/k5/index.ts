import type { Chapter } from '../types';
import { content } from './content';
import { docs } from './docs';
import { stage } from './stage';
import { views } from './views';

export const chapter: Chapter = {
  nr: 5,
  title: 'The Borrowed Signature',
  date: 'Officially Thu 11 Nov 1993, 27:25',
  cover: 'k2-foyer',
  content,
  stage,
  docs,
  views,
  // On the telephone Miss Tidemann speaks from the receiver.
  voices: { tidemann: 'telefon' },
  end: { plate: 'personalamt', headline: 'Contested', text: 'R-118 is on hold. Thursday isn’t. Next: The Clock That Tells the Truth.' },
};
