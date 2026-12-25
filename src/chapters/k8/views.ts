import { printSchedule } from '../../puzzles/agency-views';
import '../../puzzles/agency.css';
import { board, lines, sort } from '../../puzzles/kit';
import type { Builder } from '../../ui/panels';

export const views: Record<string, Builder> = {
  claims: sort({ head: 'Phoned in since midnight', go: 'Hand the board to Ruth' }),
  schedule: board(printSchedule),
  proof: lines({
    head: 'Nebelhafen Gazette',
    sub: 'Page one, first proof. Not for sale.',
    start: { arrival: 'late', aboard: 'people', custody: 'resigned', audit: 'eight', date: 'fri' },
    go: 'Sign off the proof',
    cls: 'kit-news',
  }),
};
