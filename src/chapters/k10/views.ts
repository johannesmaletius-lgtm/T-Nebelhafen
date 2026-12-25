// Puzzle views of chapter 10. They only collect an answer; the core decides whether it is right.
import { h, wait } from '../../ui/dom';
import { reversible, type Builder } from '../../ui/panels';
import { lines, match } from '../../puzzles/kit';
import { calm, run } from '../k9/motion';

type Answer = Record<string, string>;

// ------------------------------------------------------------------ Day wheel
const gearPath = (cx: number, cy: number, n: number) => {
  const r = n * 3.1;
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const s = (2 * Math.PI) / n;
    for (const [f, d] of [[-0.28, -5], [-0.14, 6], [0.14, 6], [0.28, -5]] as const) {
      const a = s * (i + f);
      pts.push(`${(cx + Math.cos(a) * (r + d)).toFixed(1)} ${(cy + Math.sin(a) * (r + d)).toFixed(1)}`);
    }
  }
  const spokes = Array.from({ length: 5 }, (_, i) => `<line x1="${cx}" y1="${cy}" x2="${cx + Math.cos(i * 1.2566) * r * 0.74}" y2="${cy + Math.sin(i * 1.2566) * r * 0.74}"/>`).join('');
  return `<polygon points="${pts.join(' ')}"/><circle class="loch" cx="${cx}" cy="${cy}" r="${r * 0.74}"/>${spokes}<circle class="nabe" cx="${cx}" cy="${cy}" r="8"/>`;
};
const tagesrad: Builder = (c) => {
  let z = 32;
  let busy = false;
  const svg = h('div', { class: 'k5-werk' });
  const counter = h('output', { 'aria-live': 'polite' }, 'Thursday, 0:00');
  const flap = h('span', { class: 'k5-blech' }, 'THU');
  const draw = () => {
    const big = 100;
    const small = big + z * 3.1 + 12 * 3.1 + 1;
    svg.innerHTML = `<svg viewBox="-8 -8 294 216" role="img" aria-label="Day wheel with ${z} teeth, next to the hour wheel with 12 teeth"><g class="gross">${gearPath(big, 100, z)}</g><g class="klein12">${gearPath(small, 100, 12)}</g><text x="${big}" y="${100 + z * 3.1 * 0.5}" text-anchor="middle">${z}</text></svg>`;
    svg.dataset.klein = String(small);
    for (const b of shelf.children) b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.rad === `z${z}`));
  };
  const turn = (hours: number) => {
    svg.querySelector('.gross')?.setAttribute('transform', `rotate(${(hours / z) * 360} 100 100)`);
    svg.querySelector('.klein12')?.setAttribute('transform', `rotate(${-(hours / 12) * 360 + 15} ${svg.dataset.klein} 100)`);
    counter.textContent = `Thursday, ${Math.floor(hours)}:00`;
  };
  const remember = reversible(c, () => z, (old) => { z = old; flap.textContent = 'THU'; draw(); turn(0); }, () => !busy);
  const shelf = h('div', { class: 'k5-regal', role: 'group', 'aria-label': 'Gearwheels' }, ...c.panel.fields[0]!.options.map((o) =>
    h('button', { type: 'button', 'data-rad': o.id, onclick: () => {
      if (busy) return;
      remember();
      z = Number(o.id.slice(1));
      flap.textContent = 'THU';
      draw();
      turn(0);
    } }, o.label)));
  const crank = async () => {
    if (busy) return;
    busy = true;
    flap.textContent = 'THU';
    const ok = await run(700 + z * 45, svg, (t) => turn(t * z));
    busy = false;
    if (!ok) return;
    flap.textContent = '—';
    counter.textContent = `Plate drops at ${z}:00`;
    c.submit({ rad: `z${z}` });
  };
  draw();
  turn(0);
  return h('div', { class: 'k5-tagesrad' }, svg,
    h('div', { class: 'k5-rechts' }, h('div', { class: 'k5-anzeige' }, flap, counter), shelf, h('button', { type: 'button', class: 'haupt', onclick: () => void crank() }, 'Turn the crank')));
};

// ------------------------------------------------------------------ Eight sharp
const VORLAUF: Record<string, number> = { licht: 4, funk: 2, glocke: 7 };
const zeit: Builder = (c) => {
  const easy = c.state.mode === 'entspannt';
  const lead: Record<string, number> = { licht: 0, funk: 0, glocke: 0 };
  let busy = false;
  // Axis: 9 s before eight to 8 s after.
  const pos = (s: number) => `${((s + 9) / 17) * 100}%`;
  const line = h('i', { class: 'k5-jetzt', hidden: true });
  const remember = reversible(c, () => ({ ...lead }), (old) => { rows.forEach((r) => r.set(old[r.id]!)); }, () => !busy);
  const rows = c.panel.fields.map((f) => {
    const lag = VORLAUF[f.id]!;
    const press = h('i', { class: 'k5-druck' });
    const bar = h('i', { class: 'k5-balken' });
    const hit = h('i', { class: 'k5-treffer', hidden: true });
    const text = h('output', {});
    const result = h('small', { class: 'k5-ergebnis' });
    const input = h('input', { type: 'range', min: -9, max: 0, step: 1, value: 0, 'aria-label': `${f.label}: trigger, seconds before eight`, oninput: () => { if (!busy) { remember(); set(-Number(input.value)); } else input.value = String(-lead[f.id]!); } });
    const set = (n: number) => {
      lead[f.id] = Math.max(0, Math.min(9, n));
      input.value = String(-lead[f.id]!);
      text.textContent = lead[f.id] ? `${lead[f.id]} s before` : 'at eight';
      input.setAttribute('aria-valuetext', text.textContent);
      press.style.left = pos(-lead[f.id]!);
      bar.style.left = pos(-lead[f.id]!);
      bar.style.width = `${(lag / 17) * 100}%`;
      hit.hidden = true;
      row.classList.remove('gut');
      result.textContent = '';
    };
    const land = () => {
      const d = lag - lead[f.id]!;
      hit.style.left = pos(d);
      hit.hidden = false;
      result.textContent = d === 0 ? 'eight sharp' : `${Math.abs(d)} s too ${d > 0 ? 'late' : 'early'}`;
      row.classList.toggle('gut', d === 0);
    };
    const row = h('div', { class: `k5-spur${easy ? ' balken' : ''}`, 'data-spur': f.id },
      h('b', {}, f.label), text, result,
      h('div', { class: 'k5-achse' }, h('i', { class: 'k5-acht' }), bar, press, hit),
      h('div', { class: 'k5-knoepfe' },
        input,
        h('button', { type: 'button', class: 'rund', 'data-frueher': f.id, 'aria-label': `${f.label}: one second earlier`, onclick: () => { if (!busy) { remember(); set(lead[f.id]! + 1); } } }, '←'),
        h('button', { type: 'button', class: 'rund', 'data-spaeter': f.id, 'aria-label': `${f.label}: one second later`, onclick: () => { if (!busy) { remember(); set(lead[f.id]! - 1); } } }, '→')));
    set(0);
    return { id: f.id, row, hit, land, lag, set };
  });
  const notes = !easy && h('p', { class: 'k5-notiz' }, 'Run-up according to the nameplates: light 4 s, radio 2 s, bell 7 s.');
  const root: HTMLElement = h('div', { class: 'k5-zeit' }, h('div', { class: 'k5-kopf' }, h('span', {}, 'earlier'), h('span', { class: 'k5-acht-text' }, 'Eight sharp'), h('span', {}, 'later')),
    ...rows.map((r) => r.row), notes,
    h('button', { type: 'button', class: 'haupt', onclick: () => void probe() }, 'Test run'));
  const probe = async () => {
    if (busy) return;
    busy = true;
    for (const r of rows) {
      r.hit.hidden = true;
      r.row.append(line.cloneNode() as HTMLElement);
      r.row.classList.remove('gut');
    }
    const done = new Set<string>();
    const ok = await run(2600, root, (t) => {
      const now = -9 + t * 17;
      root.style.setProperty('--jetzt', pos(now));
      for (const r of rows) if (!done.has(r.id) && now >= r.lag - lead[r.id]!) {
        done.add(r.id);
        r.land();
      }
    });
    if (!ok) return;
    for (const r of rows) r.row.querySelector('.k5-jetzt')?.remove();
    await wait(calm() ? 0 : 250);
    busy = false;
    c.submit(Object.fromEntries(rows.map((r) => [r.id, r.lag === lead[r.id] ? 'punkt' : r.lag > lead[r.id]! ? 'spaet' : 'frueh'])));
  };
  return root;
};

// ------------------------------------------------------------------ Red pencil
const BILD: Record<string, string> = { kassette: 'kassette', stempel: 'k5-stempel', rosa: 'k5-durchschlaege', quittung: 'k9-quittung' };
const aussage: Builder = (c) => {
  const pick: Answer = c.state.mode === 'entspannt' ? { satz: c.panel.solution.satz! } : {};
  const remember = reversible(c, () => ({ ...pick }), (old) => { for (const k of Object.keys(pick)) delete pick[k]; Object.assign(pick, old); mark(); });
  const go = h('button', { type: 'button', class: 'haupt', disabled: true, onclick: () => c.submit({ ...pick }) }, 'Object');
  const mark = () => {
    for (const b of root.querySelectorAll<HTMLElement>('[data-satz]')) b.setAttribute('aria-pressed', String(b.dataset.satz === pick.satz));
    for (const b of root.querySelectorAll<HTMLElement>('[data-beweis]')) b.setAttribute('aria-pressed', String(b.dataset.beweis === pick.beleg));
    go.toggleAttribute('disabled', !pick.satz || !pick.beleg);
  };
  const root = h('div', { class: 'k5-aussage' },
    h('div', { class: 'papier k5-protokoll' }, h('p', { class: 'fein' }, 'Minutes of the hearing. Dr Quast states:'),
      ...c.panel.fields[0]!.options.map((o) => h('button', { type: 'button', 'data-satz': o.id, onclick: () => { remember(); pick.satz = o.id; mark(); } }, h('span', {}, o.label)))),
    h('div', { class: 'k5-beweise', role: 'group', 'aria-label': 'Evidence' }, ...c.panel.fields[1]!.options.map((o) =>
      h('button', { type: 'button', 'data-beweis': o.id, onclick: () => { remember(); pick.beleg = o.id; mark(); } },
        h('img', { src: `${import.meta.env.BASE_URL}art/items/${BILD[o.id]}.png`, alt: '', draggable: 'false' }), h('span', {}, o.label)))),
    go);
  mark();
  return root;
};

// ------------------------------------------------------------------ Findings, report and notices
const befund = match({
  go: 'Enter the findings',
  cards: {
    lampen: { src: 'Consignment 41/78', title: '41 navigation-aid lamps', text: 'Received for onward delivery.' },
    leute: { src: 'Café and bakery', title: '41 people', text: 'Names on a reused list.' },
    dez78: { src: 'Watch log, week 52', title: 'Fri 29 Dec 1978', text: 'Snow. The afternoon was cancelled.' },
    nov93: { src: 'Yellow copy', title: 'Thu 11 Nov 1993', text: 'Declared delivered, stamp NZ 4.' },
    kiste17: { src: 'Recovered from the harbour', title: 'Crate 17 and its recovery note', text: 'Forty more went through the ice.' },
    liste: { src: 'Harbour Office', title: 'The passenger list', text: 'Typed from cargo tags.' },
  },
});
const verlustmeldung = lines({
  head: 'Loss report',
  sub: 'Department IV, late deliveries. One page.',
  start: { zeichen: 'r118', vorfall: 'keiner', sache: 'zugestellt', alt: 'bleiben', heute: 'morgen' },
  go: 'Hand it to Dr Quast',
});
const ansage = match({
  go: 'Pin them up',
  cards: {
    licht: { src: 'Lighthouse', title: 'The light stops', text: 'It points at the town and stays there.' },
    funk: { src: 'Harbour frequency', title: 'One long tone', text: 'On every kitchen radio.' },
    glocke: { src: 'Town Hall', title: 'The bell strikes eight', text: 'You can feel it in the quay.' },
    anzeige: { src: 'Harbour Square', title: 'The official display', text: 'Reliable since tomorrow.' },
  },
});

export const views: Record<string, Builder> = { tagesrad, zeit, aussage1: aussage, aussage2: aussage, aussage3: aussage, befund, verlustmeldung, ansage };
