import { clocks, compare, lines, match, order, sort, wheel } from '../../puzzles/kit';
import { h } from '../../ui/dom';
import { reversible, type Builder } from '../../ui/panels';

const FACT: Record<'local' | 'manual', { source: string; header: string; seen: string }> = {
  local: { source: 'LOCAL', header: 'WED', seen: 'Mara reads the slip: “Received Wednesday noon. Header Wednesday.” Bodo reads the bench clock: “Wednesday noon.”' },
  manual: { source: 'MANUAL', header: 'FRI', seen: 'Mara reads the slip: “Received Wednesday noon. Header Friday.” Bodo reads the bench clock: “Still Wednesday noon.”' },
};

/** The A/B test: switch one thing, send, compare two slips. The question opens once both slips lie side by side. */
const abtest: Builder = (c) => {
  let source: 'local' | 'manual' = 'local';
  let slips: ('local' | 'manual')[] = [];
  const q = c.panel.fields[1]!;
  const remember = reversible(c, () => ({ source, slips: [...slips] }), (old) => { source = old.source; slips = old.slips; draw(); });
  const pick = (id: 'local' | 'manual') => h('button', { type: 'button', 'data-quelle': id, onclick: () => { if (source !== id) { remember(); source = id; draw(); } } }, FACT[id].source);
  const buttons = [pick('local'), pick('manual')];
  const send = h('button', { type: 'button', class: 'haupt', 'data-test': '', onclick: () => {
    if (slips.includes(source)) return c.say(`${FACT[source].source} again, and the same slip again. Change one thing first.`);
    remember();
    slips.push(source);
    draw();
    c.say(FACT[source].seen);
  } }, 'Send a test');
  const tray = h('div', { class: 'kit-two' });
  const ask = h('div', { class: 'kit-ask', hidden: true }, h('p', {}, q.label), h('div', { class: 'kit-stamps' },
    ...q.options.map((o) => h('button', { type: 'button', 'data-antwort': o.id, onclick: () => c.submit({ versuch: 'beide', [q.id]: o.id }) }, o.label))));
  const draw = () => {
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.quelle === source));
    tray.replaceChildren(...[0, 1].map((i) => {
      const id = slips[i];
      return h('div', { class: 'papier kit-sheet', 'data-zettel': id ?? '' }, h('h3', {}, `Slip ${i + 1}`),
        ...(id ? [h('p', {}, 'Received: ', h('b', {}, 'WED 12:00')), h('p', {}, 'Header: ', h('b', {}, FACT[id].header)), h('p', { class: 'fein' }, `Source ${FACT[id].source}`)]
          : [h('p', { class: 'fein' }, 'Nothing printed yet')]));
    }));
    ask.hidden = slips.length < 2;
  };
  draw();
  return h('div', { class: 'kit kit-sort' },
    h('div', { class: 'papier' }, h('div', { class: 'kit-row' }, h('p', {}, 'Where the header gets its date. The manual dial is set to FRI.'), h('div', { class: 'kit-stamps', role: 'group', 'aria-label': 'Source' }, ...buttons))),
    send, tray, ask);
};

export const views: Record<string, Builder> = {
  vergleich: compare({
    left: 'Receipt tape', right: 'The receiver’s own log', go: 'These are confirmed twice',
    pairs: { kopf: ['FRI', 'no entry'], text: ['TRANSFER', 'no entry'], tag: ['Thu 11 Nov', 'Thu 11 Nov'], zeit: ['21:10', '21:10'], staerke: ['steady', 'steady'] },
  }),
  abtest,
  register: wheel({ start: { quelle: 'local', schicht: 'day', kopf: 'thu' }, go: 'Pull the sheet', note: 'Outside: source. Middle: shift. Inside: day in the header.' }),
  folge: order({
    cards: {
      zettel: { title: 'The cancellation notice goes up', src: 'Notice on the Lost Property Office', text: 'Put up at 23:47.' },
      faehre: { title: 'The ferry ties up', src: 'Timetable, under the patch', text: 'An hour and twenty-five minutes after the signal.' },
      toruhr: { title: 'The gate clock stops, the display is overridden', src: 'Schenk’s shift log', text: 'Two minutes before the notice.' },
      signal: { title: 'The signal comes in, header FRI', src: 'Ada’s receiver', text: 'Received at 21:10.' },
      eintrag: { title: 'The register books a delivery for tomorrow', src: 'Stamp register', text: 'Forty-five minutes after the ferry.' },
    },
    start: ['zettel', 'faehre', 'toruhr', 'signal', 'eintrag'], go: 'That’s how it happened', from: 'Thursday, earliest', to: 'Thursday, latest',
  }),
  uhren: clocks({ start: { u2420: '12:20', u2510: '13:10', u2820: '12:20' }, go: 'Write it in the key book', day: (_field, time) => (Number(time.slice(0, 2)) < 6 ? 'Friday, at night' : 'Friday, by day') }),
  schilder: match({
    cards: {
      alt: { title: '24 divisions. Retained.', src: 'Tag, string torn', text: 'Normal day' },
      neu: { title: '32 divisions. Installed.', src: 'Tag, new string', text: 'Extended accounting day' },
      r11: { title: 'Lost Property, R-11', src: 'Tag, very neat', text: 'Removed from display for archived storage' },
      sam: { title: 'Next listed weekday', src: 'Tag, crossed out twice', text: 'Goes on something that is still here' },
    },
    go: 'Copy the list',
  }),
  befund: sort({ go: 'Read it to Edda', head: 'What we found' }),
  vermerk: lines({ head: 'Note for the file', sub: 'Case 41/78, by the custodian B. Klee', start: { steht: 'zeit', geaendert: 'uhr', weiter: 'drehen' }, go: 'Sign the note' }),
};
