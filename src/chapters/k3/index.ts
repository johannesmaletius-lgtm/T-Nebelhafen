import type { Chapter } from '../types';
import { content } from './content';
import { docs } from './docs';
import { stage } from './stage';
import { views } from './views';
import './style.css';

export const chapter: Chapter = {
  nr: 3,
  title: 'Einundvierzig Passagiere',
  date: 'Donnerstag, 25:10 Uhr',
  cover: 'k3-anleger',
  content,
  stage,
  docs,
  views,
  voices: { boysen: 'kapitaenin', ansage: 'lautsprecher' },
  end: { plate: 'k3-laderaum', headline: 'Stückgut', text: 'In der Fischhalle brennt noch Licht.' },
};
