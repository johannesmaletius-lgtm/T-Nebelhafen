// Puzzle views of chapter 10. They only collect an answer; the core decides whether it is right.
import { h, wait } from '../../ui/dom';
import { reversible, type Builder } from '../../ui/panels';
import { lines } from '../../puzzles/kit';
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
  let k = 'direkt';
  let busy = false;
  const svg = h('div', { class: 'k5-werk' });
  const counter = h('output', { 'aria-live': 'polite' }, 'Thursday, 0:00');
  const flap = h('span', { class: 'k5-blech' }, 'THU');
  // Hours until the day wheel has made one turn.
  const span = () => z * (k === 'vorgelege' ? 2 : 1);
  const draw = () => {
    const big = 160;
    const small = big + z * 3.1 + 12 * 3.1 + 1;
    const link = k === 'direkt' ? '' : `<text x="${(big + small) / 2 + 20}" y="196" text-anchor="middle">${k === 'zwischen' ? 'idler' : '2:1'}</text>`;
    svg.innerHTML = `<svg viewBox="-8 -68 396 336" role="img" aria-label="Day wheel with ${z} teeth, ${c.panel.fields[1]!.options.find((o) => o.id === k)!.label.toLowerCase()} with the 12-tooth hour wheel"><g class="gross">${gearPath(big, 100, z)}</g><g class="klein12">${gearPath(small, 100, 12)}</g><text x="${big}" y="${100 + z * 3.1 * 0.5}" text-anchor="middle">${z}</text>${link}</svg>`;
    svg.dataset.klein = String(small);
    for (const b of shelf.children) b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.rad === `z${z}`));
    for (const b of links.children) b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.kupplung === k));
  };
  const turn = (hours: number) => {
    const way = k === 'direkt' ? 1 : -1;
    svg.querySelector('.gross')?.setAttribute('transform', `rotate(${way * (hours / span()) * 360} 160 100)`);
    svg.querySelector('.klein12')?.setAttribute('transform', `rotate(${-(hours / 12) * 360 + 15} ${svg.dataset.klein} 100)`);
    counter.textContent = `Thursday, ${Math.floor(hours)}:00`;
  };
  const restart = () => { flap.textContent = 'THU'; draw(); turn(0); };
  const remember = reversible(c, () => ({ z, k }), (old) => { ({ z, k } = old); restart(); }, () => !busy);
  const choose = (set: () => void) => {
    if (busy) return;
    remember();
    set();
    restart();
  };
  const shelf = h('div', { class: 'k5-regal', role: 'group', 'aria-label': 'Gearwheels' }, ...c.panel.fields[0]!.options.map((o) =>
    h('button', { type: 'button', 'data-rad': o.id, onclick: () => choose(() => { z = Number(o.id.slice(1)); }) }, o.label)));
  const links = h('div', { class: 'k5-regal k5-kupplung', role: 'group', 'aria-label': 'Coupling' }, ...c.panel.fields[1]!.options.map((o) =>
    h('button', { type: 'button', 'data-kupplung': o.id, onclick: () => choose(() => { k = o.id; }) }, o.label)));
  const crank = async () => {
    if (busy) return;
    busy = true;
    flap.textContent = 'THU';
    const hours = span();
    const ok = await run(700 + z * 45, svg, (t) => turn(t * hours));
    busy = false;
    if (!ok) return;
    flap.textContent = '—';
    counter.textContent = k === 'direkt' ? `Plate drops at ${hours}:00` : `${hours}:00, the pawl slips`;
    c.submit({ rad: `z${z}`, kupplung: k });
  };
  restart();
  return h('div', { class: 'k5-tagesrad' }, svg,
    h('div', { class: 'k5-rechts' }, h('div', { class: 'k5-anzeige' }, flap, counter), shelf, links, h('button', { type: 'button', class: 'haupt', onclick: () => void crank() }, 'Turn the crank')));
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
  const notes = !easy && h('p', { class: 'k5-notiz' }, 'From trigger to signal, according to the nameplates: light 4 s, radio 2 s, bell 7 s.');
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

// ------------------------------------------------------------------ Loss report
const verlustmeldung = lines({
  head: 'Loss report',
  sub: 'Department IV, late deliveries. One page.',
  start: { zeichen: 'r118', vorfall: 'keiner', sache: 'zugestellt', alt: 'bleiben', heute: 'morgen' },
  go: 'Hand it to Dr Quast',
});

export const views: Record<string, Builder> = { tagesrad, zeit, aussage1: aussage, verlustmeldung };
