// Chapter 7 in the browser: every puzzle view with a wrong answer, three chain orders, both modes, phone.
import { TELEFON, assert, finger, layout, spiele, until } from './spiel.mjs';
import { hudRotation } from './hud-rotation.mjs';

const FISH = 'k4-fischhalle', OFFICE = 'k7-dispatch', LOST = 'k5-fundbuero', PIER = 'k3-anleger';
const wege = {
  [FISH]: { '*': 'fh_gate' },
  [OFFICE]: { '*': 'do_exit' },
  [LOST]: { '*': 'lp_exit' },
  [PIER]: { [FISH]: 'p_fish', [OFFICE]: 'p_office', [LOST]: 'p_lost' },
};

const senden = (g) => g.page.click('.raetsel [data-senden]');
/** Clicks a button until the marked element carries the wanted value. */
const bis = async (g, button, read, want) => {
  for (let i = 0; i < 6; i++) {
    if ((await read()) === want) return;
    await g.page.click(button);
  }
  throw new Error(`${button} never reaches ${want}`);
};
const bild = async (g, name) => {
  if (g.foto) await g.shot(`${g.vorn}${name}`);
};
/** Like g.verb, but with g.foto it takes a picture while the first bubble or the paper is visible. */
const mitBild = async (g, name, verb, id, item) => {
  if (!g.foto) return g.verb(verb, id, item);
  if (verb !== 'benutzen' || !item) await g.page.click(`[data-verb="${verb}"]`);
  if (item) await g.page.click(`[data-item="${item}"]`);
  const spot = await g.page.locator(`.spot[data-ziel="${id}"]`).count();
  const wo = spot ? await g.point(id) : null;
  await g.act(async () => {
    await (wo ? g.page.mouse.click(...wo) : g.page.click(`[data-item="${id}"]`));
    await g.page.waitForSelector('.bubble.an, .dokument');
    await g.page.waitForTimeout(300);
    await bild(g, name);
  });
};
/** A wrong attempt: there is an answer, but no progress and nothing changes hands. */
const ohneWirkung = async (g, tun) => {
  const was = async () => {
    const s = await g.state();
    return JSON.stringify([Object.keys(s.flags).filter((f) => !f.startsWith('~')).sort(), s.inv]);
  };
  const vor = await was();
  const zeilen = g.lines;
  await tun();
  assert(g.lines > zeilen, 'the attempt gets no answer');
  assert((await was()) === vor, 'a wrong attempt changed something');
};
const leicht = async (g) => (await g.state()).mode === 'entspannt';

const loesung = {
  async crates(g) {
    const { page } = g;
    const activate = async (selector) => {
      if (g.how === 'tasten') { await page.focus(selector); await page.keyboard.press('Enter'); }
      else await page.click(selector);
    };
    const place = async (n, to) => { await activate(`[data-audit-tag="c${n}"]`); await activate(`[data-audit-to="${to}"]`); };
    const bin = (id) => page.locator(`[data-audit-bin="${id}"] .k7-wood-tag`);
    const submit = page.locator('[data-senden]');
    assert(await submit.isDisabled(), 'Empty audit can be submitted');
    await place(4, 'early'); await place(9, 'early');
    await activate('[data-puzzle-undo]');
    assert(await bin('early').count() === 1 && await bin('loose').count() === 4, 'undo did not lift the second tag');
    await activate('[data-audit-to="late"]');
    await place(9, 'loose'); assert(await bin('late').count() === 0, 'lift did not return tag');
    // Totals right, overlapping notes wrong: five complete but false placements.
    await place(9, 'original'); await place(17, 'late'); await place(23, 'early'); await place(33, 'late');
    await g.falsch(() => activate('[data-senden]'));
    assert((await page.textContent('.antwort')).includes('inspection notes'), 'wrong audit got no evidence-based response');
    assert(await bin('early').count() === 2 && await bin('late').count() === 2 && await bin('original').count() === 1, 'wrong audit discarded tags');
    await bild(g, 'raetsel-crates-falsch');
    await activate('[data-puzzle-reset]');
    assert(await bin('loose').count() === 5 && await submit.isDisabled(), 'reset did not restore all five tags');
    await place(9, 'early'); await place(33, 'early'); await place(4, 'late'); await place(23, 'late'); await place(17, 'original');
    for (const p of await layout(page)) g.problems.push(`completed stock audit: ${p}`);
    await bild(g, 'raetsel-crates-fertig');
    await activate('[data-senden]');
  },
  async archive(g) {
    const { page } = g;
    const set = async (id, i) => { await page.click(`[data-card="${id}"]`); await page.click(`[data-slot="${i}"]`); };
    const status = () => page.textContent('.agency-status');
    const before = JSON.stringify((await g.state()).flags);
    for (const [i, id] of ['receipt', 'incident', 'rumour', 'recovery', 'repeat'].entries()) await set(id, i);
    await page.click('[data-relation="recovery"]');
    await page.click('[data-agency-check]');
    assert(/unverified/.test(await status()), 'the rumour was accepted');
    await page.click('[data-agency-reset]');
    assert((await page.locator('.archive-slot.filled').count()) === 0, 'reset leaves cards on the board');
    // Both historical orders are valid: the relaxed run uses the other one.
    const order = (await g.state()).mode === 'standard' ? ['receipt', 'incident', 'recovery', 'notice', 'repeat'] : ['receipt', 'incident', 'notice', 'recovery', 'repeat'];
    for (const [i, id] of order.entries()) await set(id, i);
    await page.click('[data-relation="notice"]');
    await page.click('[data-agency-check]');
    assert(/exact issue time/.test(await status()), 'an invented order was accepted');
    assert(JSON.stringify((await g.state()).flags) === before, 'a wrong board made progress');
    for (const p of await layout(page)) g.problems.push(`filled board: ${p}`);
    await bild(g, 'raetsel-archive-falsch');
    await page.click('[data-relation="unknown"]');
    await page.click('[data-agency-check]');
  },
  async years(g) {
    const stempel = (satz, s) => g.page.click(`[data-satz="${satz}"] [data-stempel="${s}"]`);
    for (const [satz, s] of Object.entries({ lost: 'log', first: 'bill', open: 'log', who: 'none' })) await stempel(satz, s);
    await g.falsch(() => senden(g));
    await stempel('open', 'today');
    await bild(g, 'raetsel-years-fertig');
    await senden(g);
  },
  async copies(g) {
    const { page } = g;
    const set = async (card, place) => { await page.click(`[data-karte="${card}"]`); await page.click(`[data-platz="${place}"]`); };
    await set('white', 'authority');
    await set('blue', 'store');
    await set('yellow', 'ship');
    await g.falsch(() => senden(g));
    await bild(g, 'raetsel-copies-falsch');
    await set('yellow', 'store');
    await set('pink', 'ship');
    await senden(g);
  },
  async mark(g, how) {
    const { page } = g;
    const offen = () => page.locator('.kit-ask:not([hidden])').count();
    if (how === 'tasten') await page.focus('.kit-light svg');
    for (let i = 0; i < 30 && !(await offen()); i++) {
      const [x, y] = (await page.getAttribute('.kit-light .folie', 'transform')).match(/-?\d+/g).map(Number);
      const [taste, schub] = Math.abs(x) > 8 ? (x < 0 ? ['ArrowRight', 'rechts'] : ['ArrowLeft', 'links']) : (y > 0 ? ['ArrowUp', 'hoch'] : ['ArrowDown', 'tief']);
      await (how === 'tasten' ? page.keyboard.press(taste) : page.click(`[data-schub="${schub}"]`));
    }
    assert(await offen(), 'the copies never meet');
    for (const p of await layout(page)) g.problems.push(`copies aligned: ${p}`);
    await bild(g, 'raetsel-mark-deckung');
    await g.falsch(() => page.click('[data-antwort="store"]'));
    await page.click('[data-antwort="ship"]');
  },
  async finding(g) {
    await g.falsch(() => senden(g));
    await bild(g, 'raetsel-finding-falsch');
    const want = { day: 'received', crate: 'empty', notice: 'after', forms: 'repeat', open: 'honest' };
    for (const [f, v] of Object.entries(want)) await bis(g, `[data-zeile="${f}"]`, () => g.page.getAttribute(`[data-zeile="${f}"]`, 'data-wert'), v);
    await senden(g);
  },
};

// ---------------------------------------------------------------- the way through the chapter
const hin = async (g, who, room) => (await g.als(who)).geh(room);
const A = [
  ['a_dockets', async (g) => (await hin(g, 'mara', FISH)).rede('matthes', 'mt_dockets')],
  ['a_crate', async (g) => { await (await hin(g, 'mara', FISH)).spot('dockets'); await g.raetsel('crates'); }],
  ['a_invoice', async (g) => (await hin(g, 'mara', FISH)).rede('matthes', 'mt_ice')],
];
/** The brass tag: salt melts it out of the ice, and the same salt scours it clean. */
const M = [
  ['a_ice', async (g) => {
    await hin(g, 'ada', FISH);
    if (!(await leicht(g))) await ohneWirkung(g, () => g.verb('nehmen', 'fh_counter'));
    await mitBild(g, 'eis', 'ansehen', 'tub');
  }],
  ['a_salz', async (g) => {
    await hin(g, 'ada', FISH);
    if (await leicht(g)) await g.spot('fh_counter');
    else {
      await ohneWirkung(g, () => g.verb('benutzen', 'tub'));
      await ohneWirkung(g, () => mitBild(g, 'theke', 'ansehen', 'fh_counter'));
      await g.verb('nehmen', 'fh_counter');
    }
    assert((await g.state()).inv.ada.includes('k7-salz'), 'Ada has no salt');
    await bild(g, 'salz');
  }],
  ['a_frei', async (g) => {
    await hin(g, 'ada', FISH);
    if (!(await leicht(g))) for (const id of ['fh_cold', 'fh_scale', 'fh_fish']) await ohneWirkung(g, () => g.verb('benutzen', id, 'k7-salz'));
    await mitBild(g, 'salz-aufs-eis', 'benutzen', 'tub', 'k7-salz');
    const { ada } = (await g.state()).inv;
    assert(ada.includes('k7-marke') && ada.includes('k7-salz'), 'the tag or the rest of the salt is missing');
    await bild(g, 'marke');
  }],
  ['a_marke', async (g) => {
    await hin(g, 'ada', FISH);
    if (!(await leicht(g))) {
      for (const id of ['fh_scale', 'fh_counter']) await ohneWirkung(g, () => g.verb('benutzen', id, 'k7-marke'));
      await ohneWirkung(g, () => mitBild(g, 'marke-gruen', 'benutzen', 'matthes', 'k7-marke'));
    }
    await mitBild(g, 'marke-putzen', 'benutzen', 'k7-marke', 'k7-salz');
    const { ada } = (await g.state()).inv;
    assert(ada.includes('k7-marke') && !ada.includes('k7-salz'), 'the salt should be used up, the tag should stay');
    if (g.foto) await mitBild(g, 'marke-blatt', 'ansehen', 'k7-marke');
  }],
  ['A', async (g) => {
    // Once as a conversation, once by tapping the tag and then Matthes.
    if (g.how === 'tasten') return (await hin(g, 'mara', FISH)).rede('matthes', 'mt_beweis');
    await mitBild(await hin(g, 'ada', FISH), 'marke-matthes', 'benutzen', 'matthes', 'k7-marke');
  }],
];
const B = [
  ['b_letter', async (g) => (await g.als('bodo')).verb('ansehen', 'nachweis')],
  ['b_open', async (g) => (await hin(g, 'bodo', PIER)).spot('p_office')],
  ['b_told', async (g) => (await hin(g, 'bodo', OFFICE)).rede('nissen', 'ns_winter')],
  ['b_log', async (g) => (await hin(g, 'bodo', OFFICE)).spot('log78')],
  ['b_memos', async (g) => (await hin(g, 'bodo', OFFICE)).spot('memos')],
  ['b_memory', async (g) => (await hin(g, 'bodo', OFFICE)).rede('nissen', 'ns_statement')],
  ['b_board', async (g) => { await (await hin(g, 'bodo', OFFICE)).spot('do_desk'); await g.raetsel('archive'); }],
  ['B', async (g) => { await (await hin(g, 'bodo', OFFICE)).spot('do_wheel'); await g.raetsel('years'); }],
];
const C = [
  ['c_rule', async (g) => (await hin(g, 'mara', LOST)).rede('tidemann', 'tm_rule')],
  ['c_match', async (g) => { await (await hin(g, 'mara', LOST)).spot('rulebook'); await g.spot('forms'); await g.raetsel('copies'); }],
  ['c_yellow', async (g) => (await hin(g, 'mara', FISH)).rede('matthes', 'mt_yellow')],
  ['c_mark', async (g) => { await (await hin(g, 'mara', LOST)).verb('benutzen', 'forms', 'k7-yellow'); await g.raetsel('mark', g.how); }],
  ['C', async (g) => (await hin(g, 'bodo', PIER)).rede('boysen', 'by_copies')],
];
const Z = [
  ['s_da', async (g) => g.geh(LOST)],
  ['d_finding', async (g) => { await (await hin(g, 'bodo', LOST)).spot('forms'); await g.raetsel('finding'); }],
  ['E', async (g) => {
    // The end screen covers the topic list, so there is nothing to close afterwards.
    await (await hin(g, 'bodo', LOST)).verb('reden', 'tidemann');
    await g.act(() => g.page.click('[data-thema="tm_gazette"]'));
  }],
];
async function ende(g) {
  assert((await g.page.textContent('.epilog h1')).trim() === 'Delivery: Tomorrow', 'end screen is missing');
  if (g.foto) await g.shot(`${g.vorn}schluss`);
}
/** One picture of every room, and every object must be reachable by pointer. */
async function raeume(g) {
  for (const room of [FISH, PIER, LOST]) {
    await g.geh(room);
    if (g.foto) await g.shot(`${g.vorn}${room}`);
    const ids = await g.page.$$eval('.spot:not(.figur)', (l) => l.map((e) => e.dataset.ziel));
    for (const id of ids) await g.point(id).catch((e) => g.problems.push(`${room}: ${e.message}`));
  }
  await g.geh(FISH);
}

export const plan = { nr: 7, wege, loesung, optional: [], ende: 'E' };

export const szenarien = {
  hud_rotate: hudRotation,
  // Standard, every line clicked through, doors on foot: Matthes, Nissen, Tidemann
  async standard(neu) {
    const g = await neu({ width: 1440, height: 900 }, { text: 'klick' });
    g.foto = 'k7-laptop-';
    await g.start('standard');
    await raeume(g);
    await spiele(g, [...A, ...M, ...B]);
    await g.geh(OFFICE);
    await g.shot('k7-laptop-k7-dispatch');
    const ids = await g.page.$$eval('.spot:not(.figur)', (l) => l.map((e) => e.dataset.ziel));
    for (const id of ids) await g.point(id).catch((e) => g.problems.push(`${OFFICE}: ${e.message}`));
    await spiele(g, [...C, ...Z]);
    await ende(g);
    assert(g.lines > 120, `only ${g.lines} lines seen`);
    return `${g.lines} lines`;
  },
  // Relaxed, reload after every step, map travel: Tidemann, Nissen, Matthes
  async entspannt(neu) {
    const g = await neu({ width: 1280, height: 720 }, { neuLaden: true, wege: 'karte' });
    g.how = 'tasten';
    g.foto = 'k7-1280-';
    await g.start('entspannt');
    await spiele(g, [...C, ...B, ...A, ...M, ...Z]);
    await ende(g);
    return `${g.lines} lines skipped`;
  },
  // Phone, finger only, whole chapter: Nissen, Tidemann, Matthes
  async handy(neu) {
    const g = await neu(...TELEFON);
    await finger(g);
    g.foto = 'k7-handy-';
    await g.start('standard');
    for (const p of await layout(g.page)) g.problems.push(`phone: ${p}`);
    // Holding the finger looks at Matthes instead of talking to her.
    const [x, y] = await g.point('matthes');
    await g.act(() => g.halten(x, y));
    assert((await g.page.locator('.themen:not([hidden])').count()) === 0, 'holding started a conversation');
    await spiele(g, [...B, ...C]);
    await g.page.setViewportSize({ width: 844, height: 390 });
    await g.page.waitForTimeout(200);
    await g.shot('k7-handy-quer');
    for (const p of await layout(g.page)) g.problems.push(`landscape: ${p}`);
    // The full audit and brass tag on a tall phone.
    await g.page.setViewportSize({ width: 390, height: 844 });
    await until('tall portrait', () => g.page.evaluate(() => innerWidth === 390 && innerHeight === 844));
    await spiele(g, A);
    for (const p of await layout(g.page)) g.problems.push(`tall portrait: ${p}`);
    await spiele(g, M);
    await g.page.setViewportSize({ width: 390, height: 664 });
    await until('portrait again', () => g.page.evaluate(() => innerHeight === 664));
    await spiele(g, Z);
    await ende(g);
    return 'finger only, turned once';
  },
};
