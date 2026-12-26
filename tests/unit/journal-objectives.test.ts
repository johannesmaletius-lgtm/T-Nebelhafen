import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../../src/chapters';
import { investigation, journalObjectives } from '../../src/ui/journal-objectives';

describe('journal objectives: clues stay opt-in', () => {
  for (const chapter of CHAPTERS) {
    it(`covers all active-goal ids in chapter ${chapter.nr} without repeating directives`, () => {
      const goals = chapter.content.goals;
      const ids = investigation[chapter.nr]!.flatMap(({ ids }) => ids);
      expect(new Set(ids)).toEqual(new Set(goals.map(({ id }) => id)));
      expect(ids).toHaveLength(new Set(ids).size);
      for (const goal of goals) {
        const rendered = journalObjectives(chapter.nr, [goal.id]);
        expect(rendered).toHaveLength(1);
        expect(rendered).not.toContain(goal.text);
        expect(rendered).not.toContain('There are further leads to investigate.');
      }
      expect(journalObjectives(chapter.nr, [])).toEqual([]);
      expect(journalObjectives(chapter.nr, goals.map(({ id }) => id))).toHaveLength(investigation[chapter.nr]!.length);
    });
  }
  it('does not reveal the first timetable action or any new unknown directive', () => {
    expect(journalObjectives(1, ['z_paket', 'z_plan'])).toEqual(['What has changed at the harbour tonight?']);
    expect(journalObjectives(1, ['future-directive'])).toEqual(['There are further leads to investigate.']);
  });
});
