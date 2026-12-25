import type { Chapter } from '../types';
import { content } from './content';
import { docs } from './docs';
import { stage } from './stage';
import { views } from './views';
import './style.css';

export const chapter: Chapter = {
  nr: 9,
  title: 'Through the Proper Channels',
  date: 'Officially Thu 11 Nov 1993, 30:10',
  cover: 'k5-hafenplatz',
  content,
  stage,
  docs,
  views,
  voices: { sommer: 'sommer_saal' },
  end: { plate: 'k5-ratssaal', headline: 'Received', text: 'Case 41/78 has a custodian, fifteen pink copies and a hearing at eight o’clock.' },
};
