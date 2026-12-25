import type { Chapter } from '../types';
import '../k9/style.css';
import { content } from './content';
import { docs } from './docs';
import { stage } from './stage';
import { views } from './views';

export const chapter: Chapter = {
  nr: 10,
  title: 'Friday Is On',
  date: 'Officially Thu 11 Nov 1993, 31:10',
  cover: 'k5-ratssaal',
  content,
  stage,
  docs,
  views,
  // At the end everybody talks into the council chamber, even those who are outside.
  voices: { schenk: 'saalfenster', matthes: 'saalfenster', boysen: 'saalfenster' },
  end: { plate: 'k5-schluss', headline: 'Friday', bright: true, text: '12 November 1993, 08:00. It takes place.' },
};
