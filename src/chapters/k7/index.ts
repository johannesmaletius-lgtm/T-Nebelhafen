import type { Chapter } from '../types';
import { content } from './content';
import { docs } from './docs';
import { stage } from './stage';
import { views } from './views';

export const chapter: Chapter = {
  nr: 7,
  title: 'Fifteen Years on Paper',
  date: 'Officially Thu 11 Nov 1993, 29:05',
  cover: 'k4-fischhalle',
  content,
  stage,
  docs,
  views,
  // On the pier Nissen answers through the closed door.
  voices: { nissen: 'p_office' },
  end: { plate: 'k4-fischhalle', headline: 'Delivery: Tomorrow', text: 'Officially Thursday, 29:30. By any watch, Friday, half past five. Case 41/78 has been out for delivery for fifteen years.' },
};
