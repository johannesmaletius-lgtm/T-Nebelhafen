// A small, optional Web Audio mixer. It never writes game state, never blocks
// a puzzle and creates AudioContext only in a genuine user gesture.
import { ambience, atmosphereFor, effect, FINAL_COUNT, FINAL_GAP, gainFor, SOUND_RATE, type Atmosphere, type Cue, type SoundLevel } from './synthesis';

type Loop = { source: AudioBufferSourceNode; gain: GainNode; name: Atmosphere };

export class Soundscape {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private options: SoundLevel = 'normal';
  private loops = new Map<Atmosphere, AudioBuffer>();
  private effects = new Map<string, AudioBuffer>();
  private current: Loop | null = null;
  private desired: Atmosphere = 'harbour';
  private variation = 0;
  private lastStep = -100;
  private finale: AudioBufferSourceNode[] = [];
  private hidden = false;
  private resuming = false;
  private failed = false;

  /** Invoke only during pointer, touch or keyboard input. Apple browsers may
   * require more than one tap. The retry has no impact on the rest of the app. */
  unlock(): void {
    if (this.failed || this.options === 'off' || this.hidden) return;
    try {
      if (!this.ctx) {
        const Audio = globalThis.AudioContext ?? (globalThis as typeof globalThis & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Audio) { this.failed = true; return; }
        const ctx = this.ctx = new Audio();
        const gain = this.master = ctx.createGain();
        gain.gain.value = gainFor(this.options);
        // Keep overlapping bell tails and foley below the clipping threshold.
        const limiter = ctx.createDynamicsCompressor();
        limiter.threshold.value = -9; limiter.ratio.value = 6; limiter.attack.value = .008; limiter.release.value = .2;
        gain.connect(limiter); limiter.connect(ctx.destination);
      }
      if (this.ctx.state === 'running') { this.sync(); return; }
      if (this.resuming) return;
      this.resuming = true;
      void this.ctx.resume().then(() => { this.resuming = false; this.sync(); }).catch(() => { this.resuming = false; });
    } catch { this.failed = true; }
  }

  level(level: SoundLevel): void {
    this.options = level;
    if (level === 'off') this.stopFinale();
    if (this.ctx && this.master) {
      this.master.gain.setTargetAtTime(gainFor(level), this.ctx.currentTime, .02);
      this.sync();
    }
  }

  room(id: string, outdoor: boolean, morning = false): void {
    this.desired = atmosphereFor(id, outdoor, morning);
    this.sync();
  }

  visibility(hidden: boolean): void {
    this.hidden = hidden;
    if (!this.ctx) return;
    if (hidden) {
      this.stopFinale();
      void this.ctx.suspend().catch(() => {});
    } else if (this.options !== 'off') this.unlock();
  }

  private buffer(data: Float32Array): AudioBuffer {
    const b = this.ctx!.createBuffer(1, data.length, SOUND_RATE);
    b.getChannelData(0).set(data);
    return b;
  }

  private sync(): void {
    const ctx = this.ctx, master = this.master;
    if (!ctx || !master || this.hidden || ctx.state !== 'running') return;
    const old = this.current;
    if (old?.name === this.desired && this.options !== 'off') return;
    if (old) {
      old.gain.gain.cancelScheduledValues(ctx.currentTime);
      old.gain.gain.setTargetAtTime(0, ctx.currentTime, .27);
      old.source.stop(ctx.currentTime + 1.35);
      this.current = null;
    }
    if (this.options === 'off') return;
    try {
      let b = this.loops.get(this.desired);
      if (!b) { b = this.buffer(ambience(this.desired)); this.loops.set(this.desired, b); }
      const source = ctx.createBufferSource(), gain = ctx.createGain();
      source.buffer = b; source.loop = true; gain.gain.value = 0;
      source.connect(gain); gain.connect(master);
      // Fade over the room transition, no hard cuts.
      gain.gain.setTargetAtTime(.72, ctx.currentTime, .3);
      source.onended = () => { source.disconnect(); gain.disconnect(); };
      source.start(ctx.currentTime, Math.min(b.duration - 1, (this.variation++ % 5) * 2.7));
      this.current = { source, gain, name: this.desired };
    } catch { /* Audio is optional. */ }
  }

  private cueAt(name: Cue, when: number, volume: number, vary = true): AudioBufferSourceNode | null {
    if (!this.ctx || !this.master || this.ctx.state !== 'running' || this.options === 'off' || this.hidden) return null;
    try {
      const variant = vary ? this.variation++ % 4 : 0, key = name + variant;
      let b = this.effects.get(key);
      if (!b) { b = this.buffer(effect(name, variant)); this.effects.set(key, b); }
      const source = this.ctx.createBufferSource(), gain = this.ctx.createGain();
      source.buffer = b; gain.gain.value = volume;
      source.connect(gain); gain.connect(this.master);
      source.onended = () => { source.disconnect(); gain.disconnect(); };
      source.start(when);
      return source;
    } catch { return null; }
  }

  cue(name: Cue, volume = .8): void {
    if (this.ctx) this.cueAt(name, this.ctx.currentTime + .004, volume);
  }

  step(): void {
    if (!this.ctx || this.ctx.currentTime < this.lastStep + .21) return;
    this.lastStep = this.ctx.currentTime;
    this.cue(this.desired === 'harbour' || this.desired === 'pier' || this.desired === 'morning' ? 'step-wet'
      : this.desired === 'ferry' || this.desired === 'mechanical' ? 'step-metal' : 'step-dry', .73);
  }

  /** A single in-world signal and exactly eight spaced strikes. The caller
   * starts this on the first lighthouse/radio/bell narrative beat, after the
   * case is resolved. No gameplay wait: a skipped caption still rings out. */
  finalSignal(): void {
    this.stopFinale();
    if (!this.ctx) return;
    const at = this.ctx.currentTime + .06;
    const signal = this.cueAt('final-radio', at, .65, false);
    if (signal) this.finale.push(signal);
    for (let i = 0; i < FINAL_COUNT; i++) {
      const strike = this.cueAt('bell', at + i * FINAL_GAP, i === 0 ? .78 : .69, false);
      if (strike) this.finale.push(strike);
    }
  }

  stopFinale(): void {
    for (const source of this.finale) try { source.stop(); } catch { /* already stopped */ }
    this.finale = [];
  }
}
