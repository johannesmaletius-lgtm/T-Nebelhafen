// Die Rätselansichten von Kapitel 1. Sie sammeln nur eine Antwort; ob sie stimmt, entscheidet der Kern.
import type { Engine } from '../core/engine';
import type { GameState, Panel } from '../core/types';
import { h } from './dom';
import { MoveHistory } from '../core/move-history';
import { CODES, HEARD, STAMPS, fits, calendar, pulses, stamp } from './docs';

type Answer = Record<string, string>;
export interface PanelCtx {
  panel: Panel;
  engine: Engine;
  state: GameState;
  /** true = gelöst */
  submit(a: Answer): boolean;
  say(text: string): void;
  /** Optional last-move undo, scoped to this unfinished panel. */
  registerUndo?(fn: () => boolean): void;
}
export type Builder = (c: PanelCtx) => HTMLElement;
/** Take a snapshot before a meaningful draft move. */
export function reversible<T>(c: PanelCtx, snapshot: () => T, restore: (state: T) => void, ready: () => boolean = () => true, limit = 100): () => void {
  const history = new MoveHistory<T>(limit);
  c.registerUndo?.(() => {
    if (!ready()) return false;
    const value = history.pop();
    if (value === undefined) return false;
    restore(value);
    return true;
  });
  return () => history.push(snapshot());
}

export const label = (p: Panel, field: string, id: string) => p.fields.find((f) => f.id === field)?.options.find((o) => o.id === id)?.label ?? id;

// ------------------------------------------------------------------ A1: Pauspapier über den Hafenplan
const COAST = `<path class="wasser" d="M0 300 C90 280 120 230 190 236 L250 236 L250 180 L268 180 L268 236 L330 240 L330 150 L352 150 L352 246 L404 250 L470 168 L536 258 L600 262 C660 250 700 210 800 214 L800 460 L0 460Z"/>`;
const STREETS = `<path class="weg" d="M40 60 L250 110 L420 96 L610 140 L780 90 M120 40 L150 232 M250 110 L262 180 M420 96 L404 250 M610 140 L600 260 M690 118 L700 226"/>`;
const HOUSES = [[60, 92], [96, 120], [172, 112], [204, 142], [290, 118], [322, 64], [372, 126], [452, 60], [500, 110], [548, 78], [640, 80], [660, 160], [730, 130]]
  .map(([x, y]) => `<rect class="haus" x="${x}" y="${y}" width="26" height="20"/>`).join('');
/** Gemeinsame Merkmale: dreieckige Mole, Leuchtturm, Straßenzeichen. */
const MARKS = `<path d="M404 250 L470 168 L536 258"/><path d="M462 168 L464 136 L476 136 L478 168Z M460 136 H480 M470 136 V126"/><path d="M420 200 l12 -14 M430 208 l12 -14 M440 216 l12 -14"/>`;

const karte: Builder = (c) => {
  const start = { x: -230, y: 96 };
  const pos = { ...start };
  const wrap = h('div', { class: 'p-karte' });
  wrap.innerHTML = `<svg viewBox="0 0 800 460" role="application" tabindex="0" aria-label="Harbour map with a movable sheet of tracing paper. Use the arrow keys to move it.">
    <rect class="papier" width="800" height="460"/>${COAST}${STREETS}${HOUSES}<g class="linien">${MARKS}</g>
    <g class="pause"><rect x="350" y="96" width="240" height="186" rx="2"/><g class="linien rot">${MARKS}</g><text x="366" y="272" class="name">Old Pier 4</text></g>
  </svg>`;
  const svg = wrap.querySelector('svg')!;
  const sheet = wrap.querySelector<SVGGElement>('.pause')!;
  let solved = false;
  const draw = () => sheet.setAttribute('transform', `translate(${pos.x} ${pos.y})`);
  const check = () => {
    const d = Math.hypot(pos.x, pos.y);
    if (solved) return;
    if (d < 20) {
      pos.x = pos.y = 0;
      draw();
      sheet.classList.add('passt');
      solved = c.submit({ lage: 'deckung' });
    } else c.say(d < 70 ? 'Nearly. The pier and the lighthouse both have to line up exactly.' : "Look for the pier that comes to a point. There's only one on the map.");
  };
  const move = (x: number, y: number) => {
    pos.x = Math.max(-340, Math.min(200, x));
    pos.y = Math.max(-90, Math.min(170, y));
    draw();
  };
  const at = (e: PointerEvent) => {
    const r = svg.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 800, y: ((e.clientY - r.top) / r.height) * 460 };
  };
  const remember = reversible(c, () => ({ ...pos }), (old) => { Object.assign(pos, old); draw(); });
  let grab: { dx: number; dy: number } | null = null;
  svg.addEventListener('pointerdown', (e) => {
    if (solved) return;
    remember();
    const p = at(e);
    const on = (e.target as Element).closest('.pause');
    // Klick neben das Papier legt die Mitte dorthin. So geht es auch ohne Ziehen.
    if (!on) move(p.x - 470, p.y - 189);
    grab = { dx: p.x - pos.x, dy: p.y - pos.y };
    svg.setPointerCapture(e.pointerId);
  });
  svg.addEventListener('pointermove', (e) => {
    if (!grab) return;
    const p = at(e);
    move(p.x - grab.dx, p.y - grab.dy);
  });
  svg.addEventListener('pointerup', () => {
    if (grab) check();
    grab = null;
  });
  svg.addEventListener('pointercancel', () => { grab = null; });
  const nudge = (dx: number, dy: number) => {
    if (solved) return;
    remember();
    move(pos.x + dx, pos.y + dy);
    if (Math.hypot(pos.x, pos.y) < 20) check();
  };
  svg.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key];
    if (!d) return;
    e.preventDefault();
    nudge(d[0]!, d[1]!);
  });
  const arrow = (t: string, name: string, dx: number, dy: number) => h('button', { type: 'button', class: 'rund', 'aria-label': name, onclick: () => nudge(dx, dy) }, t);
  wrap.append(h('div', { class: 'pfeile' }, arrow('←', 'Move left', -24, 0), arrow('↑', 'Move up', 0, -24), arrow('↓', 'Move down', 0, 24), arrow('→', 'Move right', 24, 0)));
  draw();
  return wrap;
};

// ------------------------------------------------------------------ A2: Stempel vergleichen. Der rote Rahmen erscheint erst mit der letzten Hinweisstufe.
const stempel: Builder = (c) => {
  const entry = (id: 'fb2' | 'nz7' | 'nz4', what: string, when: string) =>
    h('button', { type: 'button', class: `eintrag${id === 'nz4' && c.state.hints.h_a2 === 3 ? ' rahmen' : ''}`, 'data-wahl': id, onclick: () => c.submit({ eintrag: id }) },
      h('span', { class: 'was' }, what, h('small', {}, when)), h('span', { class: 'rot', html: stamp(STAMPS[id]) }));
  return h('div', { class: 'p-stempel' },
    h('figure', { class: 'papier' }, h('span', { class: 'rot', html: stamp(STAMPS.nz4) }), h('figcaption', {}, 'Stamp on the parcel')),
    h('div', { class: 'papier liste' },
      entry('fb2', 'Umbrella, black', 'Received Thu 11 Nov, 16:40'),
      entry('nz7', 'Small freight', 'Received Thu 11 Nov, 18:05'),
      entry('nz4', 'Small freight', 'Received Thu 11 Nov, 23:20')));
};

// ------------------------------------------------------------------ B1: Prüfstecker
const plug = (teeth: number, notch: 'mond' | 'dreieck') => {
  const w = 74;
  const step = w / teeth;
  const pins = Array.from({ length: teeth }, (_, i) => `<rect x="${23 + step * i + step / 2 - 6}" y="78" width="12" height="34" class="zahn"/>`).join('');
  const mark = notch === 'mond' ? '<path class="kerbe" d="M72 30a18 18 0 1 0 0 34 23 23 0 0 1 0-34z"/>' : '<path class="kerbe" d="M60 28 L78 62 L42 62Z"/>';
  return `<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="18" y="14" width="84" height="66" rx="6" class="koerper"/>${mark}${pins}</svg>`;
};
const stecker: Builder = (c) => {
  const kinds: [string, number, 'mond' | 'dreieck'][] = [['z2mond', 2, 'mond'], ['z3dreieck', 3, 'dreieck'], ['z4dreieck', 4, 'dreieck'], ['z3mond', 3, 'mond']];
  return h('div', { class: 'p-stecker' }, ...kinds.map(([id, n, k]) =>
    h('button', { type: 'button', 'data-wahl': id, 'aria-label': label(c.panel, 'stecker', id), onclick: () => c.submit({ stecker: id }), html: plug(n, k) })));
};

// ------------------------------------------------------------------ B2: Signal lesen
const signal: Builder = (c) => {
  const easy = c.panel.presetIn === c.state.mode;
  const pick: Answer = Object.fromEntries(c.panel.fields.map((f) => [f.id, easy ? c.panel.solution[f.id]! : f.options[0]!.id]));
  const remember = reversible(c, () => ({ ...pick }), (old) => { Object.assign(pick, old); rows.forEach((r) => r.show()); });
  const rows = c.panel.fields.map((f) => {
    const value = h('output', { class: 'wert', 'aria-live': 'polite' });
    const mark = h('span', { class: 'marke' });
    const row = h('div', { class: 'kanal', 'data-feld': f.id });
    const show = () => {
      value.textContent = label(c.panel, f.id, pick[f.id]!);
      mark.textContent = '';
      row.classList.remove('falsch');
    };
    const turn = (d: number) => {
      remember();
      const i = f.options.findIndex((o) => o.id === pick[f.id]);
      pick[f.id] = f.options[(i + d + f.options.length) % f.options.length]!.id;
      show();
    };
    row.append(h('span', { class: 'licht', html: pulses(HEARD[f.id as keyof typeof HEARD]) }), h('span', { class: 'feld' }, f.label),
      h('button', { type: 'button', class: 'rund', 'aria-label': `${f.label}: back`, onclick: () => turn(-1) }, '‹'), value,
      h('button', { type: 'button', class: 'rund', 'aria-label': `${f.label}: forward`, onclick: () => turn(1) }, '›'), mark);
    show();
    return { id: f.id, row, mark, show };
  });
  const test = () => {
    if (c.submit({ ...pick })) return;
    // Only say what contradicts an observation, never which row is right.
    for (const r of rows) {
      const id = r.id as keyof typeof CODES;
      const why = !fits(CODES[id][pick[r.id]!]!, HEARD[id]) ? "– the pulses don't fit" : id === 'tag' && pick[r.id] === 'mi' ? '– that day is over' : '';
      r.row.classList.toggle('falsch', !!why);
      r.mark.textContent = why;
    }
  };
  return h('div', { class: 'p-signal' },
    h('div', { class: 'geraet' }, h('p', { class: 'fein' }, 'Receiver log: Thursday, 21:10. Lamp AHEAD is lit: the day in the message has not begun yet.'), ...rows.map((r) => r.row), h('button', { type: 'button', class: 'haupt', onclick: test }, easy ? 'Check suggestion' : 'Compare')),
    h('div', { class: 'papier plan kalender', html: calendar() }));
};

// ------------------------------------------------------------------ C2: Formular
const formular: Builder = (c) => {
  const form = h('form', { class: 'papier p-formular' },
    h('p', { class: 'kopf' }, 'Municipality of Nebelhafen · Form 23-b'),
    ...c.panel.fields.map((f) => h('fieldset', {}, h('legend', {}, f.label),
      ...f.options.map((o) => h('label', {}, h('input', { type: 'radio', name: f.id, value: o.id }), h('span', {}, o.label))))),
    h('button', { type: 'submit', class: 'haupt' }, 'Submit'));
  const current = () => Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, String(v)]));
  let previous: Answer = {};
  const history = new MoveHistory<Answer>();
  form.addEventListener('change', () => { history.push(previous); previous = current(); });
  c.registerUndo?.(() => {
    const old = history.pop();
    if (!old) return false;
    for (const input of form.querySelectorAll<HTMLInputElement>('input[type=radio]')) input.checked = old[input.name] === input.value;
    previous = current();
    return true;
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    c.submit(Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, String(v)])));
  });
  return form;
};

// ------------------------------------------------------------------ E: Uhren, Rolle, Buch
const dial = (time?: string) => {
  const [hh = 0, mm = 0] = (time ?? '').split(':').map(Number);
  const hand = (deg: number, len: number, w: number) => `<line x1="50" y1="50" x2="50" y2="${50 - len}" stroke-width="${w}" transform="rotate(${deg} 50 50)"/>`;
  const ticks = Array.from({ length: 12 }, (_, i) => `<line x1="50" y1="8" x2="50" y2="14" stroke-width="2" transform="rotate(${i * 30} 50 50)"/>`).join('');
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><g stroke="currentColor">${ticks}${time ? hand((hh % 12) * 30 + mm / 2, 22, 5) + hand(mm * 6, 34, 3) : ''}</g></svg>`;
};
const PROOFS: Record<string, { name: string; time: string; text: string }> = {
  register: { name: 'Register entry', time: '23:20', text: 'Received Thu 11 Nov, 23:20. Delivered Fri 12 Nov, 00:15.' },
  band: { name: "Ada's tape", time: '21:10', text: 'Radio message “Transfer”. Received Thu 11 Nov, 21:10.' },
  plan: { name: 'Timetable', time: '22:35', text: 'Ferry at the pier: Thu 11 Nov, 22:35. Pasted over: 00:35.' },
};
const uhren: Builder = (c) => {
  const on: Answer = {};
  let hand: string | null = null;
  let running = false;
  const root = h('div', { class: 'p-uhren' });
  const remember = reversible(c, () => ({ on: { ...on }, hand }), (old) => { for (const k of Object.keys(on)) delete on[k]; Object.assign(on, old.on); hand = old.hand; draw(); });
  const draw = () => {
    const placed = new Set(Object.values(on));
    root.replaceChildren(
      h('div', { class: 'uhrwand' }, ...c.panel.fields.map((f) => {
        const card = on[f.id];
        return h('button', { type: 'button', class: `uhr${hand ? ' frei' : ''}`, 'data-uhr': f.id, 'aria-label': `${f.label}: ${card ? PROOFS[card]!.name : 'empty'}`,
          onclick: () => {
            if (hand) {
              remember();
              for (const k of Object.keys(on)) if (on[k] === hand) delete on[k];
              on[f.id] = hand;
              hand = null;
            } else if (card) {
              remember();
              delete on[f.id];
              hand = card;
            } else c.say('Choose a piece of evidence below first.');
            draw();
          } }, h('span', { html: dial(running ? PROOFS[card!]!.time : undefined) }), h('b', {}, f.label), h('small', {}, card ? PROOFS[card]!.name : 'empty'));
      })),
      h('div', { class: 'belege' }, ...Object.entries(PROOFS).map(([id, p]) =>
        h('button', { type: 'button', class: `papier beleg${hand === id ? ' gewaehlt' : ''}`, 'data-beleg': id, 'aria-pressed': String(hand === id), disabled: placed.has(id),
          onclick: () => { hand = hand === id ? null : id; draw(); } }, h('b', {}, p.name), h('span', {}, p.text)))),
      h('button', { type: 'button', class: 'haupt', disabled: placed.size < 3, onclick: () => { running = c.submit({ ...on }); if (running) draw(); } }, 'Release clocks'));
  };
  draw();
  return root;
};

const rolle: Builder = (c) => {
  const pick: Answer = { wochentag: 'fr', tag: '12' };
  const redraw: (() => void)[] = [];
  const remember = reversible(c, () => ({ ...pick }), (old) => { Object.assign(pick, old); redraw.forEach((f) => f()); });
  const wheel = (id: string) => {
    const f = c.panel.fields.find((x) => x.id === id)!;
    const out = h('output', { 'aria-live': 'polite' }, label(c.panel, id, pick[id]!));
    redraw.push(() => { out.textContent = label(c.panel, id, pick[id]!); });
    const turn = (d: number) => {
      remember();
      const i = f.options.findIndex((o) => o.id === pick[id]);
      pick[id] = f.options[(i + d + f.options.length) % f.options.length]!.id;
      out.textContent = label(c.panel, id, pick[id]!);
    };
    return h('div', { class: 'walze', 'data-feld': id },
      h('button', { type: 'button', class: 'rund', 'aria-label': `${f.label}: later`, onclick: () => turn(1) }, '▲'), out,
      h('button', { type: 'button', class: 'rund', 'aria-label': `${f.label}: earlier`, onclick: () => turn(-1) }, '▼'));
  };
  return h('div', { class: 'p-rolle' }, h('div', { class: 'walzen' }, wheel('wochentag'), wheel('tag'), h('span', { class: 'monat' }, 'NOV 1993')),
    h('button', { type: 'button', class: 'haupt', onclick: () => c.submit({ ...pick }) }, 'Lock in'));
};

const buch: Builder = (c) =>
  h('div', { class: 'papier p-buch' }, h('p', { class: 'kopf' }, 'Lighthouse Shift Log · Week 45'),
    ...c.panel.fields[0]!.options.map((o) => {
      const [when, what] = o.label.split(' – ');
      return h('button', { type: 'button', class: 'zeile', 'data-wahl': o.id, onclick: () => c.submit({ zeile: o.id }) },
        h('span', { class: 'zeit' }, when), h('span', { class: 'hand' }, what), o.id === 'z4' && h('span', { class: 'rot', html: stamp(STAMPS.nz4) }));
    }));

export const builders: Record<string, Builder> = { karte, stempel, stecker, signal, formular, uhren, rolle, buch };
