import { h } from '../ui/dom';
import { MoveHistory } from '../core/move-history';
import { ARCHIVE_CARDS, PRESS_JOBS, SLOTS, canPlace, checkArchive, checkPress, type ArchiveCard, type Job, type Placement, type PressBoard } from './agency-model';

type Hook = { onSolve?: () => void };
const icon = (name: string) => {
  const shape: Record<string, string> = {
    crate: '<path d="M12 17h48v36H12zM12 17l48 36M12 53l48-36M12 35h48"/><path d="M20 24h7m18 22h7"/>',
    snow: '<path d="M36 8v48M13 21l46 22M13 43l46-22M30 14l6 6 6-6M30 50l6-6 6 6"/>',
    tag: '<path d="M16 10h26l14 14v32H16zM42 10v14h14"/><circle cx="25" cy="21" r="3"/><path d="M24 37h24M24 44h18"/>',
    letter: '<rect x="11" y="12" width="50" height="43" rx="2"/><path d="M17 20h38M17 27h28M17 34h37M17 41h19"/><circle cx="51" cy="46" r="8"/>',
    ledger: '<path d="M11 14h23l2 5 2-5h23v42H38l-2 4-2-4H11zM36 19v37M17 26h12M17 34h12M43 26h12M43 34h12"/>',
    question: '<circle cx="36" cy="33" r="25"/><path d="M27 25c0-11 20-11 20 0 0 6-11 6-11 15M36 47v3"/>',
  };
  return '<svg viewBox="0 0 72 66" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' + shape[name] + '</svg>';
};
const control = (label: string, fn: () => void, attrs: Record<string, unknown> = {}) => h('button', { type: 'button', onclick: fn, ...attrs }, label);
const intro = (chapter: string, title: string, text: string) => h('header', { class: 'agency-heading' },
  h('span', { class: 'agency-kicker' }, chapter), h('h2', {}, title), h('p', {}, text));
const cardDef = (id: ArchiveCard) => ARCHIVE_CARDS.find((x) => x.id === id)!;

export function winterArchive(hooks: Hook = {}): HTMLElement {
  type State = { order: (ArchiveCard | null)[]; relation: string | null; hand: ArchiveCard | null };
  const blank = (): State => ({ order: Array(5).fill(null), relation: null, hand: null });
  let state = blank(), solved = false, delivered = false;
  const history = new MoveHistory<State>();
  const root = h('section', { class: 'agency-panel archive-panel' });
  const body = h('div', { class: 'agency-body' });
  const status = h('p', { class: 'agency-status', role: 'status' }, 'Select a card, then choose a place on the timeline.');
  const report = (message: string, success = false) => { status.textContent = message; root.classList.toggle('agency-solved', success); };
  const undo = control('↶ Undo', () => { const old = history.pop(); if (old) { state = old; solved = false; report('Last move undone.'); draw(); } }, { 'data-agency-undo': '' });
  const reset = control('⟳ Reset puzzle', () => { state = blank(); solved = false; history.clear(); report('Start again. No evidence is lost.'); draw(); const sheet = root.closest<HTMLElement>('.overlay'); if (sheet) sheet.scrollTop = 0; }, { 'data-agency-reset': '' });
  const change = (f: () => void) => { history.push(state); f(); solved = false; report(''); draw(); };
  const place = (i: number) => {
    if (!state.hand && !state.order[i]) return report('Select a record from the table first.');
    change(() => {
      if (state.hand) {
        const card = state.hand, old = state.order[i] ?? null;
        state.order = state.order.map((v) => v === card ? null : v);
        state.order[i] = card; state.hand = old === card ? null : old;
      } else { state.hand = state.order[i] ?? null; state.order[i] = null; }
    });
  };
  const draw = () => {
    const focused = document.activeElement?.getAttribute('data-agency-focus');
    const card = (id: ArchiveCard) => {
      const d = cardDef(id);
      const placed = state.order.includes(id);
      return h('button', { type: 'button', class: 'archive-card', 'aria-pressed': String(state.hand === id), 'data-card': id, 'data-agency-focus': id,
        onclick: () => { state.hand = state.hand === id ? null : id; report(state.hand ? 'Selected: ' + d.title + '. Choose a timeline position.' : 'Selection cleared.'); draw(); } },
        h('span', { class: 'archive-illustration', html: icon(d.icon) }),
        h('span', { class: 'archive-source' }, d.source), h('strong', {}, d.title), h('span', { class: 'archive-detail' }, d.detail),
        h('span', { class: 'archive-badge' }, placed ? 'On timeline · select to move' : 'Select record'));
    };
    body.replaceChildren(
      h('div', { class: 'agency-label' }, 'I. Records recovered'), h('div', { class: 'archive-cards' }, ...ARCHIVE_CARDS.map((x) => card(x.id))),
      h('div', { class: 'agency-label' }, 'II. Reconstruct the sequence'),
      h('div', { class: 'archive-timeline' }, ...state.order.map((id, i) => h('button', { type: 'button', class: 'archive-slot' + (id ? ' filled' : ''), 'data-slot': i, 'data-agency-focus': 'slot' + i,
        'aria-label': 'Position ' + (i + 1) + ': ' + (id ? cardDef(id).title : 'empty'), onclick: () => place(i) },
        h('span', { class: 'slot-number' }, String(i + 1).padStart(2, '0')), id ? h('span', { html: icon(cardDef(id).icon) }) : h('span', { class: 'slot-plus' }, '+'),
        h('strong', {}, id ? cardDef(id).title : 'Place record')))),
      h('div', { class: 'archive-question' }, h('h3', {}, 'Which came first: the recovery or the cancellation notice?'),
        h('div', { class: 'agency-options' }, ...[['recovery', 'Recovery first'], ['notice', 'Notice first'], ['unknown', 'Not established']].map(([value, label]) =>
          control(label!, () => change(() => { state.relation = value!; }), { 'aria-pressed': String(state.relation === value), 'data-relation': value, 'data-agency-focus': value })))));
    undo.disabled = !history.size;
    if (focused) body.querySelector<HTMLElement>('[data-agency-focus="' + focused + '"]')?.focus({ preventScroll: true });
  };
  const confirm = control('Review reconstruction', () => {
    const result = checkArchive(state.order, state.relation); report(result.message, result.solved);
    if (result.solved && !solved) { solved = true; if (!delivered) { delivered = true; hooks.onSolve?.(); } }
  }, { class: 'agency-primary', 'data-agency-check': '' });
  root.append(intro('Chapter 07 / Archive desk', 'Fifteen years on paper', 'Reconstruct what the records establish. Do not treat a rumour as proof, or invent an order the evidence cannot establish.'),
    body, status, h('div', { class: 'agency-footer' }, undo, reset, confirm));
  draw();
  return root;
}

export function printSchedule(hooks: Hook = {}): HTMLElement {
  type State = { board: PressBoard; hand: Job | null };
  const blank = (): State => ({ board: {}, hand: null });
  let state = blank(), solved = false, delivered = false;
  const history = new MoveHistory<State>();
  const root = h('section', { class: 'agency-panel press-panel' });
  const body = h('div', { class: 'agency-body' });
  const status = h('p', { class: 'agency-status', role: 'status' }, 'Select a job, then choose a starting slot or the HOLD tray. There is no time limit.');
  const report = (message: string, success = false) => { status.textContent = message; root.classList.toggle('agency-solved', success); };
  const undo = control('↶ Undo', () => { const old = history.pop(); if (old) { state = old; solved = false; report('Last move undone.'); draw(); } }, { 'data-agency-undo': '' });
  const reset = control('⟳ Reset puzzle', () => { state = blank(); solved = false; history.clear(); report('The schedule is clear. No stories were printed.'); draw(); const sheet = root.closest<HTMLElement>('.overlay'); if (sheet) sheet.scrollTop = 0; }, { 'data-agency-reset': '' });
  const change = (f: () => void) => { history.push(state); f(); solved = false; report(''); draw(); };
  const jobDef = (id: Job) => PRESS_JOBS.find((x) => x.id === id)!;
  const at = (lane: 0 | 1, n: number): Job | undefined => PRESS_JOBS.find(({ id, duration }) => {
    const p = state.board[id]; return p && p !== 'hold' && p.lane === lane && n >= p.start && n < p.start + duration;
  })?.id;
  const place = (p: Placement) => {
    const id = state.hand;
    if (!id) {
      const existing = at(p.lane, p.start);
      if (existing) change(() => { delete state.board[existing]; state.hand = existing; });
      else report('Select a print job first.');
      return;
    }
    if (!canPlace(state.board, id, p)) return report('That job will not fit there. The existing jobs have not been moved.');
    change(() => { state.board[id] = p; state.hand = null; });
  };
  const draw = () => {
    const focused = document.activeElement?.getAttribute('data-agency-focus');
    const slots = ([0, 1] as const).map((lane) => h('div', { class: 'press-lane' },
      h('strong', { class: 'lane-label' }, 'Press ' + (lane ? 'B' : 'A')),
      h('div', { class: 'press-track' }, ...Array.from({ length: SLOTS }, (_, n) => {
        const id = at(lane, n), p = id && state.board[id], first = p && p !== 'hold' && p.start === n;
        return h('button', { type: 'button', 'data-press-slot': lane + '-' + n, 'data-agency-focus': lane + '-' + n,
          class: 'press-slot' + (id ? ' occupied job-' + id : ''), 'aria-label': 'Press ' + (lane ? 'B' : 'A') + ', slot ' + (n + 1) + ': ' + (id ? jobDef(id).name : 'empty'),
          onclick: () => place({ lane, start: n }) }, h('span', { class: 'slot-number' }, String(n + 1)), id ? h('strong', {}, first ? jobDef(id).icon : '→') : h('span', { class: 'slot-plus' }, '+'));
      }))));
    const held = PRESS_JOBS.filter((x) => state.board[x.id] === 'hold');
    body.replaceChildren(
      h('div', { class: 'agency-label' }, 'I. Job tickets'),
      h('div', { class: 'press-cards' }, ...PRESS_JOBS.map((job) => {
        const p = state.board[job.id];
        const stamp = p === 'hold' ? 'HOLD' : p ? 'Press ' + (p.lane ? 'B' : 'A') + ' · slot ' + (p.start + 1) : 'Not scheduled';
        return h('button', { type: 'button', class: 'press-card job-' + job.id, 'data-job': job.id, 'data-agency-focus': job.id, 'aria-pressed': String(state.hand === job.id),
          onclick: () => { state.hand = state.hand === job.id ? null : job.id; report(state.hand ? 'Selected: ' + job.name : 'Selection cleared.'); draw(); } },
          h('span', { class: 'press-icon' }, job.icon), h('span', { class: 'archive-source' }, job.label), h('strong', {}, job.name),
          h('span', { class: 'archive-detail' }, job.detail), h('span', { class: 'duration' }, ...Array.from({ length: job.duration }, () => h('i', {})), ' ' + job.duration + ' slots'),
          h('span', { class: 'archive-badge' }, stamp));
      })),
      h('div', { class: 'agency-label' }, 'II. Two presses · four slots each'), ...slots,
      h('button', { type: 'button', class: 'press-hold', 'data-hold': '', 'data-agency-focus': 'hold', onclick: () => {
        if (!state.hand) return report('Select a job before putting it on hold.');
        change(() => { state.board[state.hand!] = 'hold'; state.hand = null; });
      } }, h('strong', {}, 'HOLD · do not print'), h('span', {}, held.length ? held.map((x) => x.name).join(' · ') : 'Select a job, then place it here.')));
    undo.disabled = !history.size;
    if (focused) body.querySelector<HTMLElement>('[data-agency-focus="' + focused + '"]')?.focus({ preventScroll: true });
  };
  const confirm = control('Check the schedule', () => {
    const result = checkPress(state.board); report(result.message, result.solved);
    if (result.solved && !solved) { solved = true; if (!delivered) { delivered = true; hooks.onSolve?.(); } }
  }, { class: 'agency-primary', 'data-agency-check': '' });
  root.append(intro('Chapter 08 / Gazette press', 'Tomorrow’s paper', 'Ruth has suspended the unverified notice. Fit the three authorised jobs into two presses, then send the corrected proof for audit.'), body, status,
    h('div', { class: 'agency-footer' }, undo, reset, confirm));
  draw();
  return root;
}
