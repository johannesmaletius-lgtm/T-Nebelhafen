import { chapter1 } from '../../content/chapter1';
import { docs } from '../../ui/docs';
import { builders } from '../../ui/panels';
import type { Chapter } from '../types';
import { stage } from './stage';

export const chapter: Chapter = {
  nr: 1,
  title: 'The Missing Day',
  date: 'Thursday, 11 November 1993',
  cover: 'hafenplatz',
  content: chapter1,
  stage,
  docs,
  views: builders,
  voices: { ada: 'telefon', tidemann: 'schalter_aussen' },
  end: { plate: 'leuchtturm', headline: 'Friday', struck: true, text: "There's still a light at the town hall." },
};
