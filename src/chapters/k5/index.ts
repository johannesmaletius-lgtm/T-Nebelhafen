import type { Chapter } from '../types';
import { content } from './content';
import { docs } from './docs';
import { stage } from './stage';
import { views } from './views';
import './style.css';

export const chapter: Chapter = {
  nr: 5,
  title: 'Morgen findet statt',
  date: 'Donnerstag, 11. November 1993, 29:10 Uhr',
  cover: 'k5-hafenplatz',
  content,
  stage,
  docs,
  views,
  // Zum Schluss reden alle in den Ratssaal hinein, auch wer draußen steht.
  voices: { sommer: 'sommer_saal', tidemann: 'tidemann_saal', schenk: 'saalfenster', matthes: 'saalfenster', boysen: 'saalfenster' },
  end: { plate: 'k5-schluss', headline: 'Freitag', bright: true, text: '12. November 1993, 8:00 Uhr. Findet statt.' },
};
