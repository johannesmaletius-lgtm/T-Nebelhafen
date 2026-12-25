import type { Chapter } from '../types';
import { chapter2 } from './content';
import { docs } from './docs';
import { stage } from './stage';
import './style.css';
import { views } from './views';

export const chapter: Chapter = {
  nr: 2,
  title: 'The Wrong Channel',
  date: 'Thursday, 11 November 1993, 24:20',
  cover: 'k2-rathausplatz',
  content: chapter2,
  stage,
  docs,
  views,
  voices: { rux: 'klappe' },
  end: { plate: 'k2-abteilung4', headline: 'Annex 4', struck: true, text: "One paper is still missing from the order that cancels Friday: the ship's confirmation. The ferry is at the pier." },
};
