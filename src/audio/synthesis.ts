// Original environmental sounds, generated from noise/resonance; no samples or musical material.
export type Atmosphere = 'harbour' | 'pier' | 'room' | 'office' | 'ferry' | 'mechanical' | 'radio' | 'morning';
export type Cue = 'step-wet' | 'step-dry' | 'step-metal' | 'door' | 'paper' | 'pick' | 'place' | 'switch' | 'radio-signal' | 'bell' | 'final-radio';
export type SoundLevel = 'off' | 'quiet' | 'normal';
export const gainFor = (level: SoundLevel) => ({ off: 0, quiet: 0.26, normal: 0.58 })[level];
export const FINAL_COUNT = 8;
export const FINAL_GAP = 0.78;
export const SOUND_RATE = 24000;
const TAU = Math.PI * 2;
const clip = (n: number) => Math.max(-1, Math.min(1, n));
function random(seed: number) {
  let x = seed | 0;
  return () => {
    x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
    return (x >>> 0) / 4294967296 * 2 - 1;
  };
}
const seed = (name: string) => [...name].reduce((n, c) => (n * 33 + c.charCodeAt(0)) | 0, 5381);
const exp = Math.exp;
const sin = Math.sin;
const tone = (hz: number, t: number) => sin(TAU * hz * t);

export function atmosphereFor(id: string, outdoor: boolean, morning = false): Atmosphere {
  if (morning) return 'morning';
  if (/k3-salon|k3-bruecke|k3-laderaum/.test(id)) return 'ferry';
  if (/funkwerkstatt|relay|laterne/i.test(id)) return 'radio';
  if (/fischhalle|kuehlraum|kranhaus|uhrenboden/i.test(id)) return 'mechanical';
  if (outdoor) return /anleger|pier|hafentor/.test(id) ? 'pier' : 'harbour';
  if (/rathaus|foyer|zeitstelle|ratssaal|registratur|personalamt|dispatch|gazette|kontor|abteilung/i.test(id)) return 'office';
  return 'room';
}

/** The ambiences share a rain motif, but wet quay, ferry, offices and radio room
 * have distinct acoustic signatures. Waves/gusts vary at irregular rates, and
 * the ends overlap so an AudioBufferSource loop has no obvious seam. */
export function ambience(name: Atmosphere, rate = SOUND_RATE): Float32Array {
  const duration = 17;
  const overlap = Math.round(rate * .25);
  const length = duration * rate;
  const a = new Float32Array(length + overlap);
  const rnd = random(seed(name));
  let slow = 0, mid = 0, fast = 0, gust = 0, drop = 0, splash = 0, creak = 0;
  const outdoors = name === 'harbour' || name === 'pier';
  for (let i = 0; i < a.length; i++) {
    const t = i / rate, w = rnd();
    // Five independent textures: slow surf, gusts, rain hiss, granular droplets,
    // irregular splashes. Muffled indoor rain uses only the low end.
    slow += .0035 * (w - slow);
    mid += .027 * (rnd() - mid);
    fast += .16 * (w - fast);
    gust += .00007 * (rnd() - gust);
    const high = w - fast;
    if (rnd() > .9983) drop = .18 + .16 * Math.abs(rnd());
    if (rnd() > .99985) splash = .15 + .22 * Math.abs(rnd());
    drop *= .963; splash *= .996;
    const wave = .48 + .22 * tone(.17, t) + .17 * tone(.29, t + 3);
    const wind = slow * (1.3 + .7 * tone(.07, t) + 10 * gust);
    const rain = (high * .095 + fast * .18) * (1 + .21 * tone(.22, t)) + drop * high * .7 + splash * fast;
    let v: number;
    if (outdoors) {
      v = rain * (name === 'harbour' ? .88 : .7) + wind * .55 + mid * wave * (name === 'pier' ? .8 : .49);
      // A low distant hull/cable groan surfacing briefly in the wind.
      if (i % Math.round(rate * 4.1) === 0) creak = 1;
      creak *= .99977;
      v += tone(83 + 1.8 * tone(.3, t), t) * creak * .013;
    } else if (name === 'morning') {
      v = mid * wave * .39 + slow * .44 + high * .015;
      // soft breeze after rain; no melody.
    } else {
      v = slow * .5 + mid * .14 + rain * .15;
      if (name === 'ferry' || name === 'mechanical') {
        // Uneven boiler / hull resonance, deliberately not tuned as music.
        const hum = (tone(name === 'ferry' ? 39.7 : 53.1, t) + .22 * tone(81.4, t + .1)) * (.024 + .012 * tone(2.2, t));
        v += hum + slow * .4;
        if (name === 'mechanical') v += high * drop * .09 + mid * .12;
      }
      if (name === 'radio') v += .014 * tone(97.5, t) + high * .021 + drop * high * .18;
      if (name === 'office') {
        // Far-away clock tick, very subtle.
        const f = t % 1;
        v += high * exp(-f * 95) * .043;
      }
    }
    a[i] = clip(v);
  }
  // Seamless overlap at the head, made from the actual tail of the generated
  // recording. A source looping [0,length) now sees continuous noise.
  for (let i = 0; i < overlap; i++) {
    const u = i / overlap;
    a[i] = a[length + i]! * (1 - u) + a[i]! * u;
  }
  return a.slice(0, length);
}

export const cueDuration: Record<Cue, number> = {
  'step-wet': .24, 'step-dry': .18, 'step-metal': .28, door: .7, paper: .36,
  pick: .2, place: .22, switch: .125, 'radio-signal': .48, bell: 3.2, 'final-radio': 1.4,
};

/** Original foley in code: damp cobble, sole on wood, footsteps on metal, door
 * latch and hinge, paper rustle, relay click, analogue radio and a cast bell.
 * All effects have gentle envelopes and are short; there are no UI beeps that
 * signal whether a puzzle answer is correct. */
export function effect(name: Cue, variation = 0, rate = SOUND_RATE): Float32Array {
  const duration = cueDuration[name], out = new Float32Array(Math.round(duration * rate));
  const rnd = random(seed(name) ^ ((variation + 73) * 11207));
  let lp = 0, l2 = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / rate, w = rnd();
    lp += .16 * (w - lp);
    l2 += .027 * (w - l2);
    const hi = w - lp;
    const env = (at: number, decay: number, attack = .004) => {
      const d = t - at;
      return d < 0 ? 0 : (1 - exp(-d / attack)) * exp(-d / decay);
    };
    let v = 0;
    if (name.startsWith('step-')) {
      const heel = env(0, .029), toe = env(.074, .032);
      v = (lp * .44 + tone(84 + variation * 4, t) * .15 + l2 * .7) * heel + hi * toe * .17;
      if (name === 'step-wet') v += (hi * .22 + lp * .19) * (env(.024, .061) + env(.092, .039));
      if (name === 'step-metal') v += tone(480 + variation * 14, t) * env(.003, .075) * .075 + hi * heel * .11;
    } else if (name === 'door') {
      v = (lp * .64 + hi * .18) * env(.006, .033) + (tone(159, t) + .31 * tone(333, t)) * exp(-t * 6) * env(.08, .17) * .18;
      v += (lp * .42 + tone(97.2, t) * .23) * env(.42, .075);
    } else if (name === 'paper') {
      v = hi * .23 * (env(.008, .06) + env(.09, .04) + env(.184, .058)) + lp * env(.115, .052) * .15;
    } else if (name === 'pick' || name === 'place') {
      v = (lp * .28 + tone(name === 'pick' ? 174 : 107, t) * .12) * env(.005, .045) + hi * env(.035, .022) * .09;
    } else if (name === 'switch') {
      v = hi * .19 * env(0, .012) + lp * .16 * env(.038, .018);
    } else if (name === 'radio-signal' || name === 'final-radio') {
      // The final tone is one steady utility signal (not a tune).
      const finals = name === 'final-radio';
      const edge = Math.min(1, t / .026, (duration - t) / .16);
      v = ((hi * .19 + lp * .19) * (finals ? .27 : 1) + tone(finals ? 692 : 752, t) * (finals ? .15 : .025)) * edge;
      if (!finals) v *= .6 + .3 * tone(6.7, t);
    } else if (name === 'bell') {
      const attack = 1 - exp(-t / .0036);
      // The inharmonic modes of a struck cast-metal bell; long individual
      // decays preserve a tangible resonant tail.
      const modes = [[147, .18, 1.7], [301, .21, 1.25], [403, .13, .82], [608, .14, .53], [759, .075, .32], [986, .04, .2], [1372, .035, .11]];
      for (const [hz, amp, decay] of modes) v += tone(hz!, t) * amp! * exp(-t / decay!);
      v = v * attack + hi * .075 * env(0, .021);
    }
    const fade = Math.min(1, (duration - t) / (name === 'bell' ? .25 : .016), t / .002);
    out[i] = clip(v * fade);
  }
  return out;
}
