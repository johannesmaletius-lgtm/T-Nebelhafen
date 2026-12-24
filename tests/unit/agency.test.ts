import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../../src/chapters';
import { Engine } from '../../src/core/engine';
import { parse, serialize } from '../../src/core/save';
import { archive, newCasebook, readCasebook, recordChapter, recordDocument, restartChapter } from '../../src/core/casebook';
import { MoveHistory } from '../../src/core/move-history';
import { ARCHIVE_CARDS, PRESS_JOBS, canPlace, checkArchive, checkPress, type ArchiveCard, type Job, type PressBoard } from '../../src/puzzles/agency-model';

const permutations = <T>(a: T[]): T[][] => !a.length ? [[]] : a.flatMap((x, i) => permutations(a.filter((_, n) => n !== i)).map((p) => [x, ...p]));
describe('campaign evidence', () => {
  const k1 = CHAPTERS[0]!, k2 = CHAPTERS[1]!, k3 = CHAPTERS[2]!;
  const state = (k: typeof k1) => new Engine(k.content).newGame('standard').state;
  it('carries only discovered facts/documents across an independent chapter start', () => {
    const s1 = state(k1), clue = k1.content.insights[0]!, doc = Object.keys(k1.docs)[0]!;
    s1.flags[clue.flag] = true;
    s1.flags[k1.content.end] = true;
    const b = recordDocument(recordChapter(newCasebook(), k1, s1), k1, doc);
    const s2 = state(k2);
    const next = recordChapter(b, k2, s2);
    const text = JSON.stringify({ ...JSON.parse(serialize(k2.content, s2)), casebook: next });
    expect(parse(k2.content,text)).toEqual(s2);
    expect(readCasebook(text, CHAPTERS, k2, s2)).toEqual(next);
    expect(archive(next, CHAPTERS, k2)[0]!.facts.map(f => f.id)).toEqual(k1.content.insights.filter(i => s1.flags[i.flag]).map(i => i.id));
    expect(archive(next, CHAPTERS, k2)[0]!.docs).toEqual([doc]);
    expect(s2.flags[clue.flag]).not.toBe(true);
    expect(archive(next,CHAPTERS,k2).some(x => x.chapter.nr > 2)).toBe(false);
  });
  it('does not invent prior facts for chapter previews or old saves', () => {
    const s2 = state(k2), legacy = serialize(k2.content,s2);
    const b = readCasebook(legacy,CHAPTERS,k2,s2);
    expect(b.mode).toBe('preview');
    expect(b.records[k1.content.id]).toBeUndefined();
    expect(b.records[k3.content.id]).toBeUndefined();
  });
  it('isolates save slots and resets current chapter only', () => {
    const s1 = state(k1), s2 = state(k2), doc = Object.keys(k1.docs)[0]!;
    const b1 = recordDocument(recordChapter(newCasebook(),k1,s1),k1,doc);
    const b2 = recordDocument(recordChapter(b1,k2,s2),k2,Object.keys(k2.docs)[0]!);
    expect(b1.records[k2.content.id]).toBeUndefined();
    expect(restartChapter(b2,CHAPTERS,k2)).toEqual(b1);
    expect(archive(newCasebook('preview'),CHAPTERS,k2)).toEqual([]);
  });
  it('filters foreign and future records on load', () => {
    const s2 = state(k2);
    const b = newCasebook();
    b.records[k1.content.id] = { facts:['bogus'],docs:['bogus'],complete:true };
    b.records[k3.content.id] = { facts:[k3.content.insights[0]!.id],docs:Object.keys(k3.docs),complete:true };
    const t = JSON.stringify({ ...JSON.parse(serialize(k2.content,s2)), casebook:b });
    const got = readCasebook(t,CHAPTERS,k2,s2);
    expect(got.records[k1.content.id]!.docs).toEqual([]);
    expect(got.records[k3.content.id]).toBeUndefined();
  });
});
describe('reversible drafts', () => {
  it('clones snapshots and unwinds one move at a time', () => {
    const h = new MoveHistory<{ a: number[] }>(), s={a:[1]};
    h.push(s);s.a.push(2);h.push(s);s.a.push(3);
    expect(h.pop()).toEqual({a:[1,2]}); expect(h.pop()).toEqual({a:[1]});expect(h.pop()).toBeUndefined();
  });
  it('resets without affecting real progress', () => {
    const h = new MoveHistory<number>(); h.push(1);h.push(2);h.clear();expect(h.size).toBe(0);
  });
});
describe('winter archive', () => {
  it('accepts both historical partial orders and explicitly unknown relation', () => {
    const valid = permutations(ARCHIVE_CARDS.filter(c=>c.id!=='rumour').map(c=>c.id)).filter(o=>checkArchive(o,'unknown').solved);
    expect(valid).toEqual([['receipt','incident','recovery','notice','repeat'],['receipt','incident','notice','recovery','repeat']]);
    for(const o of valid) { expect(checkArchive(o,'recovery').solved).toBe(false); expect(checkArchive(o,'notice').solved).toBe(false); }
  });
  it('rejects rumour, blanks, duplicates and incorrect sequences without corrupting inputs', () => {
    const o: ArchiveCard[]=['receipt','incident','rumour','notice','repeat'];
    expect(checkArchive(o,'unknown').solved).toBe(false);expect(o[2]).toBe('rumour');
    expect(checkArchive(['receipt','receipt','incident','notice','repeat'],'unknown').solved).toBe(false);
    expect(checkArchive(['receipt',null,'incident','notice','repeat'],'unknown').solved).toBe(false);
  });
});
describe('press schedule', () => {
  it('accepts all four valid layouts, not one hardcoded answer', () => {
    const jobs:Job[]=['news','correction','audit'];
    const possibilities=jobs.map(id=>[0,1].flatMap(lane=>Array.from({length:5-PRESS_JOBS.find(x=>x.id===id)!.duration},(_,start)=>({lane:lane as 0|1,start}))));
    const valid:PressBoard[]=[];
    for(const a of possibilities[0]!) for(const b of possibilities[1]!) for(const c of possibilities[2]!) {
      const o:PressBoard={news:a,correction:b,audit:c,cancel:'hold'};if(checkPress(o).solved)valid.push(o);
    }
    expect(valid).toHaveLength(4);
  });
  it('rejects unsupported print, overlaps, off-grid placements and wrong order', () => {
    const board:PressBoard={news:{lane:0,start:0},correction:{lane:1,start:0},audit:{lane:1,start:2},cancel:'hold'};
    expect(checkPress(board).solved).toBe(true);
    expect(checkPress({...board,cancel:{lane:0,start:0}}).solved).toBe(false);
    expect(checkPress({...board,audit:{lane:0,start:0}}).solved).toBe(false);
    expect(checkPress({...board,correction:{lane:1,start:2},audit:{lane:1,start:0}}).solved).toBe(false);
    expect(canPlace(board,'news',{lane:0,start:2})).toBe(false);
  });
});
