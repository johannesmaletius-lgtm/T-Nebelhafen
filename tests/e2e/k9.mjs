// Kapitel 9 im Browser: alle Rätsel, beide Modi, mehrere Reihenfolgen, Bedienung der Ansichten, Fenstergrößen.
import { ansichten, fenster, gross, hin, leicht } from './finale.mjs';
import { TELEFON, assert, finger, layout, spiele, until } from './spiel.mjs';

const wege = {
  'k5-hafenplatz': { fundbuero: 'tuer_fundbuero', '*': 'weg_rathaus' },
  fundbuero: { '*': 'aus_fundbuero' },
  'k5-ratssaal': { '*': 'aus_saal' },
};

const loesung = {
  async durchschlag(g) {
    const lagen = () => g.page.$$eval('.k5-lage', (l) => l.map((e) => e.dataset.lage));
    await g.falsch(() => g.page.click('.k5-durchschlag .haupt'));
    if (g.foto) await g.shot(`${g.vorn}raetsel-durchschlag-falsch`);
    for (let i = 0; i < 5; i++) if ((await lagen())[i] === 'kohle_auf') await g.page.click(`[data-taste="wenden${i}"]`);
    const ziel = ['weiss', 'kohle_ab', 'gelb', 'kohle_ab', 'rosa'];
    for (let i = 0; i < 5; i++) for (let k = (await lagen()).indexOf(ziel[i], i); k > i; k--) await g.page.click(`[data-taste="hoch${k}"]`);
    assert((await lagen()).join() === ziel.join(), 'Stapel lässt sich nicht ordnen');
    await g.page.click('.k5-durchschlag .haupt');
  },
  async schieber(g, how = 'ziehen') {
    await g.falsch(() => g.page.click('[data-ort="faehre"]'));
    if (how === 'ziehen') {
      const r = await g.page.locator('.k5-schieber svg').boundingBox();
      const y = r.y + r.height * 0.75;
      await g.page.mouse.move(r.x + r.width * 0.7, y);
      await g.page.mouse.down();
      await g.page.mouse.move(r.x + r.width * (0.7 - (3 * 86) / 720), y, { steps: 6 });
      await g.page.mouse.up();
    } else if (how === 'tasten') {
      await g.page.focus('.k5-schieber svg');
      for (let i = 0; i < 3; i++) await g.page.keyboard.press('ArrowLeft');
    } else for (let i = 0; i < 3; i++) await g.page.click('[data-schieb="-1"]');
    assert((await g.page.textContent('.k5-schieber output')) === '00:15 points to 24:15', 'Schieber steht falsch');
    await g.falsch(() => g.page.click('[data-ort="rathaus"]'));
    await g.page.click('[data-ort="weg"]');
  },
  async blaetter(g, how) {
    const jahr = () => g.page.textContent('.k5-jahr');
    if (how === 'tasten') {
      await g.page.focus('.k5-blaettern input');
      await g.page.keyboard.press('End');
    } else for (let i = 0; i < 14; i++) await g.page.click('[data-blatt="1"]');
    assert((await jahr()) === '1993', 'Blättern endet nicht 1993');
    await g.page.click('[data-k9-compare]');
    assert(await g.page.locator('.k9-reference').isVisible(), 'Pinned first delivery note missing');
    assert((await g.page.textContent('.k9-reference')).includes('1979'), 'First note was not pinned');
    await g.page.click('[data-puzzle-undo]');
    assert(!(await g.page.locator('.k9-reference').isVisible()), 'Undo does not put first note away');
    const mark = (id) => g.page.click(`[data-feld="${id}"]`);
    const choice = (field, id) => g.page.click(`[data-k9-choice="${field}"][data-value="${id}"]`);
    const submit = g.page.locator('[data-k9-submit]');
    assert(await submit.isDisabled(), 'Uncompared sheets can be submitted');
    await g.page.click('[data-k9-compare]');
    await choice('fahrt', 'verlust');
    await mark('zustellung');
    await mark('name');
    await choice('schluss', 'offen');
    await g.falsch(() => g.page.click('[data-k9-submit]'));
    assert((await g.page.locator('[data-feld="name"]').getAttribute('aria-pressed')) === 'true', 'Wrong proof discarded the draft');
    await g.page.click('[data-puzzle-undo]');
    assert(await submit.isDisabled(), 'Undo did not remove the conclusion');
    await g.page.click('[data-puzzle-reset]');
    assert(!(await g.page.locator('.k9-reference').isVisible()), 'Reset did not put first note away');
    assert((await jahr()) === '1979', 'Reset did not return to first sheet');
    assert(await g.page.locator('[data-feld][aria-pressed="true"]').count() === 0, 'Reset kept the evidence marks');
    assert(await submit.isDisabled(), 'Reset left a submittable proof');
    if (how === 'tasten') {
      await g.page.focus('.k5-blaettern input');
      await g.page.keyboard.press('End');
    } else for (let i = 0; i < 14; i++) await g.page.click('[data-blatt="1"]');
    await g.page.click('[data-k9-compare]');
    await choice('fahrt', 'verlust');
    await mark('empfang');
    await mark('zustellung'); // reverse order is equivalent
    await choice('schluss', 'offen');
    if (g.foto) await g.shot(`${g.vorn}raetsel-blaetter-belege`);
    await g.page.click('[data-k9-submit]');
  },
  async abschnitte(g) {
    const { page } = g;
    const action = async (selector) => {
      if (g.how === 'tasten') { await page.focus(selector); await page.keyboard.press('Enter'); }
      else await page.click(selector);
    };
    const tab = id => action(`[data-witness-case="${id}"]`);
    const claim = id => action(`[data-witness-claim="${id}"]`);
    const card = id => action(`[data-witness-card="${id}"]`);
    const fill = async (id, verdict, first, second) => { await tab(id); await claim(verdict); await card(first); await card(second); };
    const submit = page.locator('[data-witness-submit]');
    assert(await submit.isDisabled(), 'Empty objection can be submitted');
    await fill('weiss', 'forged', 'rux', 'notice');
    await action('[data-puzzle-undo]');
    assert((await page.textContent('.k9-witness-count')).includes('1 of 2'), 'Undo did not unpin the last document');
    await card('notice');
    await fill('gelb', 'one', 'matthes', 'tag');
    await fill('rosa', 'cargo', 'boysen', 'timetable');
    await g.falsch(() => action('[data-witness-submit]'));
    assert((await page.textContent('.antwort')).includes('forgery'), 'Speculation received no explanation');
    assert((await page.textContent('.k9-witness-progress')).includes('3 of 3'), 'Wrong objection discarded drafts');
    await tab('weiss'); await claim('receipt');
    await g.falsch(() => action('[data-witness-submit]'));
    assert((await page.textContent('.antwort')).includes('empty tag'), 'Old-year evidence was accepted');
    await tab('gelb'); await action('[data-witness-lift="tag"]'); await card('manifest');
    await g.falsch(() => action('[data-witness-submit]'));
    assert((await page.textContent('.antwort')).includes('arrival time'), 'Arrival time was accepted as passenger evidence');
    await action('[data-puzzle-reset]');
    assert(await submit.isDisabled(), 'Reset left a finished objection');
    assert((await page.textContent('.k9-witness-progress')).includes('0 of 3'), 'Reset did not clear drafts');
    assert((await page.locator('[data-witness-card][aria-pressed="true"]').count()) === 0, 'Reset left a source pinned');
    const easy = await leicht(g);
    await fill('weiss', 'receipt', 'notice', 'rux');
    await fill('gelb', 'one', easy ? 'slip' : 'manifest', 'matthes');
    await fill('rosa', 'cargo', 'boysen', easy ? 'fare' : 'passengers');
    for (const p of await layout(page)) g.problems.push(`witness draft: ${p}`);
    if (g.foto) await g.shot(`${g.vorn}raetsel-abschnitte-fertig`);
    await action('[data-witness-submit]');
  },
};

// ---------------------------------------------------------------- Wege durch das Kapitel
const B = [
  ['b_frist', async (g) => (await hin(g, 'bodo', 'k5-ratssaal')).spot('aushang')],
  ['b_uhr', async (g) => (await hin(g, 'bodo', 'k5-ratssaal')).spot('saaluhr')],
  ['b_theorie', async (g) => (await leicht(g)) || (await hin(g, 'bodo', 'k5-ratssaal')).rede('rux', 'rx_donnerstag')],
  ['b_amt', async (g) => {
    await hin(g, 'bodo', 'k5-ratssaal');
    return (await leicht(g)) ? g.rede('rux', 'rx_donnerstag_kurz') : g.verb('geben', 'rux', 'nachweis');
  }],
  ['b_satz', async (g) => {
    await hin(g, 'bodo', 'k5-ratssaal');
    await g.verb('ansehen', 'k5-vordruck');
    await g.verb('benutzen', 'ratstisch', 'k5-vordruck');
    await g.raetsel('durchschlag');
  }],
  ['b_teile', async (g) => {
    await (await hin(g, 'bodo', 'k5-ratssaal')).verb('benutzen', 'ratstisch');
    await g.raetsel('abschnitte');
  }],
  ['b_weiss', async (g) => (await hin(g, 'bodo', 'k5-ratssaal')).verb('geben', 'rux', 'k5-weiss')],
  ['b_gelb', async (g) => (await hin(g, 'bodo', 'k5-hafenplatz')).verb('geben', 'matthes', 'k5-gelb')],
  ['b_rosa', async (g) => (await hin(g, 'bodo', 'k5-hafenplatz')).rede('boysen', 'by_schreiben')],
  // Relaxed mode notices the dry stamp by itself.
  ['b_trocken', async (g) => (await leicht(g)) || (await g.als('bodo')).verb('benutzen', 'k5-widerspruch', 'k5-stempel')],
  ['b_glas', async (g) => {
    await hin(g, 'bodo', 'k5-hafenplatz');
    // Three ways to the ink: ask, reach into the barrel, dip the stamp.
    if (g.how === 'tasten') return g.rede('matthes', 'mt_tinte');
    return g.how === 'knoepfe' ? g.verb('nehmen', 'fass') : g.verb('benutzen', 'fass', 'k5-stempel');
  }],
  ['b_tinte', async (g) => {
    await g.als('bodo');
    if (g.foto) await g.shot(`${g.vorn}tinte`);
    return g.verb('benutzen', 'k5-stempel', 'k9-tinte');
  }],
  ['b_stempel', async (g) => (await leicht(g)) || (await g.als('bodo')).verb('benutzen', 'k5-widerspruch', 'k5-stempel')],
  ['B', async (g) => (await hin(g, 'bodo', 'k5-ratssaal')).verb('benutzen', 'eingang', 'k5-widerspruch')],
];
const M = [
  ['m_schon', async (g) => (await hin(g, 'mara', 'fundbuero')).rede('tidemann', 'tm_zustellen')],
  ['m_frei', async (g) => {
    await (await hin(g, 'mara', 'fundbuero')).spot('register');
    await g.raetsel('schieber', g.how);
  }],
];
const T = [
  ['t_frage', async (g) => (await hin(g, 'ada', 'fundbuero')).rede('tidemann', 'tm_band')],
  ['t_schutz', async (g) => {
    await hin(g, 'ada', 'fundbuero');
    if (g.foto) await g.shot(`${g.vorn}schirme`);
    return g.verb('benutzen', 'schirme', 'kassette');
  }],
  // Relaxed mode registers the tape with the umbrella step.
  ['T', async (g) => (await leicht(g)) || (await hin(g, 'ada', 'fundbuero')).verb('geben', 'tidemann', 'kassette')],
];
const P = [
  ['M2', async (g) => {
    if (g.ruf) return (await hin(g, 'mara', 'fundbuero')).rede('tidemann', 'tm_amt');
    await hin(g, 'bodo', 'fundbuero');
    return (await hin(g, 'mara', 'fundbuero')).verb('geben', 'bodo', 'paket');
  }],
  ['m_offen', async (g) => (await hin(g, 'bodo', 'fundbuero')).verb('oeffnen', 'paket')],
  ['M', async (g) => {
    await (await hin(g, 'bodo', 'fundbuero')).verb('ansehen', 'k5-durchschlaege');
    await g.raetsel('blaetter', g.how);
  }],
];
const Z = [
  ['Z', async (g) => {
    await (await g.geh('k5-ratssaal')).verb('reden', 'sommer_saal');
    // No rede() here: the closing screen covers the list of topics.
    await g.act(() => g.page.click('[data-thema="ss_belege"]'));
  }],
];
async function ende(g) {
  assert((await g.page.textContent('.epilog h1')) === 'Received', 'Schlussbild fehlt');
  if (g.foto) await g.shot(`${g.vorn}schluss`);
}

export const plan = { nr: 9, wege, loesung, optional: ['b_theorie'], ende: 'Z' };

export const szenarien = {
  // Standard, jede Zeile gelesen und weitergeklickt, Türen zu Fuß, erst Bodo, dann Mara, dann Ada
  async standard(neu) {
    const g = await neu({ width: 1440, height: 900 }, { text: 'klick' });
    g.foto = 'k9-laptop-';
    await g.start('standard');
    await g.shot('k9-laptop-platz');
    await spiele(g, B.slice(0, 1));
    await g.shot('k9-laptop-saal');
    await spiele(g, [...B, ...M]);
    await g.shot('k9-laptop-fundbuero');
    await spiele(g, [...P, ...T, ...Z]);
    await ende(g);
    assert(g.lines > 110, `nur ${g.lines} Zeilen gesehen`);
    return `${g.lines} Zeilen`;
  },
  // Entspannt, Ada zuerst, dann Mara, dann Bodo, nach jedem Schritt neu geladen
  async entspannt(neu) {
    const g = await neu({ width: 1280, height: 720 }, { neuLaden: true, wege: 'karte' });
    g.how = 'tasten';
    g.ruf = true;
    await g.start('entspannt');
    await spiele(g, [...T, ...M, ...B, ...P, ...Z]);
    await ende(g);
    return `${g.lines} Texte übersprungen`;
  },
  // Standard, verschränkt, Wechsel nach jedem Schritt, reduzierte Bewegung
  async verschraenkt(neu) {
    const g = await neu({ width: 1024, height: 768 }, { wege: 'schnell' }, { reducedMotion: 'reduce' });
    g.how = 'knoepfe';
    await g.start('standard');
    const mix = [];
    for (let i = 0; i < B.length; i++) for (const k of [T, M, B]) if (k[i]) mix.push(k[i]);
    await spiele(g, [...mix, ...P, ...Z]);
    await ende(g);
    return 'reduzierte Bewegung';
  },
  // Telefon hochkant, nur mit dem Finger, ganzes Kapitel, zwischendurch quer gedreht
  async handy(neu) {
    const g = await neu(...TELEFON);
    const { page } = g;
    await finger(g);
    g.how = 'knoepfe';
    g.foto = 'k9-handy-';
    await g.start('standard');
    await until('Bedienhinweis', () => page.evaluate(() => document.querySelector('.toast.an')?.textContent.includes('Long press')));
    const scene = await page.locator('.scene').boundingBox();
    assert(scene.width === 390 && scene.height >= 300, `Szene hochkant nur ${scene.width}×${scene.height}`);
    for (const p of await layout(page)) g.problems.push(`Handy: ${p}`);
    // Halten sieht Frau Sommer an, statt sie anzusprechen.
    const [x, y] = await g.point('sommer');
    await g.act(() => g.halten(x, y));
    assert((await page.locator('.themen:not([hidden])').count()) === 0, 'Halten hat ein Gespräch begonnen');
    await spiele(g, [...M, ...B]);
    await page.setViewportSize({ width: 844, height: 390 });
    await page.waitForTimeout(200);
    await g.shot('k9-handy-quer');
    for (const p of await layout(page)) g.problems.push(`Quer: ${p}`);
    await spiele(g, T);
    await page.setViewportSize({ width: 390, height: 664 });
    await spiele(g, [...P, ...Z]);
    await ende(g);
    return 'nur Finger, einmal gedreht';
  },
  // Character labels grow with the option 'Large' and change independently
  // as characters travel. Check the actual lost-property/HUD combination.
  async portrait_gross(neu) {
    const g = await neu({ width: 1280, height: 720 }, { wege: 'karte' }, { reducedMotion: 'reduce' });
    const { page } = g;
    await g.start('standard');
    await gross(g);
    await g.geh('fundbuero');
    for (const width of [620, 640, 700, 768, 820, 834, 900, 1024, 1180, 1280]) {
      await page.setViewportSize({ width, height: 1180 });
      await page.evaluate(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok))));
      const problems = await layout(page);
      assert(!problems.length, `${width}×1180 large text: ${problems.join('; ')}`);
    }
    return '10 medium portrait sizes with large text and different room labels';
  },
  fenster: (neu) => fenster(neu, false, wege),
  fenster_gross: (neu) => fenster(neu, true, wege),
  // Jede Rätselansicht bei jeder Größe
  ansichten: (neu) => ansichten(neu, false, [...M, ...T, ...B, ...P, ...Z], 'k9'),
  ansichten_gross: (neu) => ansichten(neu, true, [...M, ...T, ...B, ...P, ...Z], 'k9'),
};
