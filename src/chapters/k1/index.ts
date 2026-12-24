import { chapter1 } from '../../content/chapter1';
import { docs } from '../../ui/docs';
import { builders } from '../../ui/panels';
import type { Chapter } from '../types';
import { stage } from './stage';

export const chapter: Chapter = {
  nr: 1,
  title: 'Ein Tag fehlt',
  date: 'Donnerstag, 11. November 1993',
  cover: 'hafenplatz',
  content: chapter1,
  stage,
  docs,
  views: builders,
  voices: { ada: 'telefon', tidemann: 'schalter_aussen' },
  end: { plate: 'leuchtturm', headline: 'Freitag', struck: true, text: 'Im Rathaus brennt noch Licht.' },
};
