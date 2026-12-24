import type { Chapter } from '../types';
import { chapter2 } from './content';
import { docs } from './docs';
import { stage } from './stage';
import './style.css';
import { views } from './views';

export const chapter: Chapter = {
  nr: 2,
  title: 'Der Dienstweg',
  date: 'Donnerstag, 11. November 1993, 24:20 Uhr',
  cover: 'k2-rathausplatz',
  content: chapter2,
  stage,
  docs,
  views,
  voices: { rux: 'klappe' },
  end: { plate: 'k2-registratur', headline: 'Anlage 4', struck: true, text: 'Die Bestätigung des Schiffs fehlt. Die Fähre liegt noch am Kai.' },
};
