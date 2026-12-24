import '@fontsource-variable/fraunces/soft.css';
import '@fontsource-variable/hanken-grotesk/wght.css';
import '@fontsource/courier-prime/400.css';
import '@fontsource/courier-prime/700.css';
import '../ui/style.css';
import './agency.css';
import { h } from '../ui/dom';
import { winterArchive, printSchedule } from './agency-views';
const app = document.getElementById('app')!;
const content = h('div');
// Keep drafts intact when comparing the two independent prototypes.
const previews = { archive: winterArchive(), press: printSchedule() };
const a = h('button', { type: 'button', 'data-lab': 'archive', onclick: () => open('archive') }, '07 Archive');
const b = h('button', { type: 'button', 'data-lab': 'press', onclick: () => open('press') }, '08 Gazette');
const open = (id: 'archive' | 'press') => {
  a.setAttribute('aria-pressed', String(id === 'archive'));
  b.setAttribute('aria-pressed', String(id === 'press'));
  content.replaceChildren(previews[id]);
};
app.append(h('main', { class: 'agency-lab' }, h('nav', { class: 'agency-lab-nav' }, h('strong', {}, 'NEBELHAFEN · PRIVATE PUZZLE WORKSHOP'), a, b), content));
open('archive');
