import type { Chapter } from '../types';
import { content } from './content';
import { docs } from './docs';
import { stage } from './stage';
import { views } from './views';
import './style.css';

export const chapter: Chapter = {
  nr: 3,
  title: 'Forty-One Names',
  date: 'Officially Thu 11 Nov 1993, 25:10',
  cover: 'k3-anleger',
  content,
  stage,
  docs,
  views,
  voices: { boysen: 'kapitaenin', ansage: 'lautsprecher' },
  end: { plate: 'k3-laderaum', headline: 'Freight', text: 'There’s still a light on in the Fish Hall.' },
};
