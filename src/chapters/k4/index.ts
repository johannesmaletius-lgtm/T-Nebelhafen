import type { Chapter } from '../types';
import { content } from './content';
import { docs } from './docs';
import { stage } from './stage';
import './style.css';
import { views } from './views';

export const chapter: Chapter = {
  nr: 4,
  title: 'Frische Ware',
  date: 'Donnerstag, 11. November 1993, 26:30 Uhr',
  cover: 'k4-fischhalle',
  content,
  stage,
  docs,
  views,
  end: { plate: 'k4-kuehlraum', headline: 'Eis', text: 'Um dreißig Uhr geht das Kreisblatt in Druck.' },
};
