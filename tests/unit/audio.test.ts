import { afterEach, describe, expect, it, vi } from 'vitest';
import { ambience, atmosphereFor, cueDuration, effect, FINAL_COUNT, FINAL_GAP, gainFor, SOUND_RATE, type Cue } from '../../src/audio/synthesis';
import { Soundscape } from '../../src/audio/soundscape';
import { loadOptions, saveOptions } from '../../src/ui/store';

const peak = (x: Float32Array) => x.reduce((n, v) => Math.max(n, Math.abs(v)), 0);
const rms = (x: Float32Array) => Math.sqrt(x.reduce((n, v) => n + v * v, 0) / x.length);

class Param {
  value = 0;
  setTargetAtTime(v: number) { this.value = v; }
  cancelScheduledValues() {}
}
class Node {
  connect() {}
  disconnect() {}
}
class FakeSource extends Node {
  loop = false;
  buffer: { duration: number } | null = null;
  startTime: number | null = null;
  stopTime: number | null = null;
  onended: (() => void) | null = null;
  start(at: number) { this.startTime = at; }
  stop(at = 0) { this.stopTime = at; }
}
class FakeContext {
  static instances: FakeContext[] = [];
  state = 'running';
  currentTime = 3;
  destination = new Node();
  sources: FakeSource[] = [];
  constructor() { FakeContext.instances.push(this); }
  createGain() { return Object.assign(new Node(), { gain: new Param() }); }
  createDynamicsCompressor() { return Object.assign(new Node(), { threshold: new Param(), ratio: new Param(), attack: new Param(), release: new Param() }); }
  createBufferSource() { const n = new FakeSource(); this.sources.push(n); return n; }
  createBuffer(_channels: number, size: number, rate: number) { const data = new Float32Array(size); return { duration: size / rate, getChannelData: () => data }; }
  resume() { this.state = 'running'; return Promise.resolve(); }
  suspend() { this.state = 'suspended'; return Promise.resolve(); }
}
afterEach(() => { vi.unstubAllGlobals(); FakeContext.instances = []; });

describe('original environmental audio', () => {
  it('distinguishes all significant locations in the ten chapters', () => {
    expect(atmosphereFor('hafenplatz', true)).toBe('harbour');
    expect(atmosphereFor('k3-anleger', true)).toBe('pier');
    expect(atmosphereFor('k3-salon', false)).toBe('ferry');
    expect(atmosphereFor('k4-fischhalle', false)).toBe('mechanical');
    expect(atmosphereFor('funkwerkstatt', false)).toBe('radio');
    expect(atmosphereFor('k2-zeitstelle', false)).toBe('office');
    expect(atmosphereFor('k6-flat', false)).toBe('room');
    expect(atmosphereFor('hafenplatz', true, true)).toBe('morning');
  });
  it('renders distinct, seeded ambient loops whose levels are comfortably bounded', () => {
    const harbour = ambience('harbour', 4800);
    const office = ambience('office', 4800);
    const ferry = ambience('ferry', 4800);
    expect(harbour.length).toBe(17 * 4800);
    expect(harbour.slice(0, 100)).toEqual(ambience('harbour', 4800).slice(0, 100));
    expect(harbour.slice(0, 200)).not.toEqual(ferry.slice(0, 200));
    expect(rms(office)).toBeLessThan(rms(harbour));
    for (const x of [harbour, office, ferry]) {
      expect(peak(x)).toBeLessThan(1);
      expect(rms(x)).toBeGreaterThan(.005);
      expect(Math.abs(x[0]! - x.at(-1)!)).toBeLessThan(.45);
    }
  });
  it('renders every foley effect with bounded amplitude and soft endpoints', () => {
    for (const name of Object.keys(cueDuration) as Cue[]) {
      const x = effect(name);
      expect(x.length).toBe(Math.round(cueDuration[name] * SOUND_RATE));
      expect(rms(x)).toBeGreaterThan(.001);
      expect(peak(x)).toBeLessThanOrEqual(1);
      expect(Math.abs(x[0]!)).toBe(0);
      expect(Math.abs(x.at(-1)!)).toBeLessThan(.004);
    }
    expect(effect('step-wet', 0).slice(0, 100)).not.toEqual(effect('step-wet', 1).slice(0, 100));
  });
  it('retains the bell resonance after the short strike', () => {
    const x = effect('bell');
    expect(rms(x.slice(SOUND_RATE, SOUND_RATE * 2))).toBeGreaterThan(.015);
    expect(cueDuration.bell).toBeGreaterThan(FINAL_GAP * 3);
  });
  it('offers real quiet/mute controls and migrates an older option bag', () => {
    const values = new Map<string, string>([['nebelhafen.optionen', '{"mode":"entspannt","flow":false,"text":"gross","marks":true}']]);
    vi.stubGlobal('localStorage', { getItem: (k: string) => values.get(k), setItem: (k: string, v: string) => values.set(k, v) });
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    const old = loadOptions();
    expect(old).toMatchObject({ mode: 'entspannt', flow: false, text: 'gross', calm: true, marks: true, sound: 'normal' });
    saveOptions({ ...old, sound: 'quiet' });
    expect(loadOptions().sound).toBe('quiet');
    expect(gainFor('off')).toBe(0);
    expect(gainFor('quiet')).toBeLessThan(gainFor('normal'));
  });
  it('creates no context before unlock, and mute never creates one', () => {
    vi.stubGlobal('AudioContext', FakeContext);
    const s = new Soundscape();
    s.level('off'); s.room('hafenplatz', true); s.cue('pick'); s.unlock();
    expect(FakeContext.instances).toHaveLength(0);
    s.level('quiet'); expect(FakeContext.instances).toHaveLength(0);
    s.unlock(); expect(FakeContext.instances).toHaveLength(1);
    expect(FakeContext.instances[0]!.sources.filter(x => x.loop)).toHaveLength(1);
  });
  it('crossfades room ambience and schedules eight exact bell strikes with one radio signal', () => {
    vi.stubGlobal('AudioContext', FakeContext);
    const s = new Soundscape(); s.unlock();
    const ctx = FakeContext.instances[0]!;
    s.room('k3-salon', false);
    expect(ctx.sources.filter(x => x.loop)).toHaveLength(2);
    expect(ctx.sources[0]!.stopTime).toBeGreaterThan(ctx.currentTime);
    s.finalSignal();
    const cues = ctx.sources.filter(x => !x.loop);
    expect(cues).toHaveLength(FINAL_COUNT + 1);
    const signal = cues[0]!, bells = cues.slice(1);
    expect(signal.buffer?.duration).toBeCloseTo(cueDuration['final-radio']);
    expect(bells).toHaveLength(8);
    expect(bells[0]!.startTime).toBe(signal.startTime);
    bells.forEach((b, i) => {
      expect(b.buffer?.duration).toBeCloseTo(cueDuration.bell);
      expect(b.startTime).toBeCloseTo(signal.startTime! + i * FINAL_GAP);
    });
    s.level('off');
    expect(cues.every(x => x.stopTime !== null)).toBe(true);
    const n = ctx.sources.length;
    s.cue('paper'); s.step(); s.finalSignal(); s.unlock();
    expect(ctx.sources).toHaveLength(n);
  });
});
