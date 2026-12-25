import type { Chapter } from '../types';
import { content } from './content';
import { docs } from './docs';
import { stage } from './stage';
import './style.css';
import { views } from './views';

export const chapter: Chapter = {
  nr: 4,
  title: 'Fresh Cargo',
  date: 'Officially Thu 11 Nov 1993, 26:30',
  cover: 'k4-fischhalle',
  content,
  stage,
  docs,
  views,
  end: { plate: 'k4-kuehlraum', headline: 'Ice', text: 'Somebody resigned in Bodo’s name. It wasn’t Bodo.' },
};
