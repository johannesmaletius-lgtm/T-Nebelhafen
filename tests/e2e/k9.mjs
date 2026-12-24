// Kapitel 5 im Browser: alle Rätsel, beide Modi, zwei Reihenfolgen und eine verschränkte, Bedienung der Ansichten, Fenstergrößen.
import { TELEFON, assert, finger, layout, spiele, until } from './spiel.mjs';

const wege = {
  'k5-hafenplatz': { fundbuero: 'tuer_fundbuero', 'k5-laterne': 'weg_turm', '*': 'weg_rathaus' },
  fundbuero: { '*': 'aus_fundbuero' },
  'k5-ratssaal': { 'k5-uhrenboden': 'treppe_uhr', '*': 'aus_saal' },
  'k5-uhrenboden': { '*': 'treppe_ab' },
  'k5-laterne': { '*': 'luke' },
};

const spur = async (g, id, n, how) => {
  if (how === 'tasten') {
    await g.page.focus(`[data-spur="${id}"] input`);
    for (let i = 0; i < n; i++) await g.page.keyboard.press('ArrowLeft');
  } else for (let i = 0; i < n; i++) await g.page.click(`[data-frueher="${id}"]`);
};
const einspruch = (satz, beleg, falsch) => async (g) => {
  const leicht = (await g.state()).mode === 'entspannt';
  if (falsch) {
    await g.page.click(`[data-satz="${falsch[0]}"]`);
    await g.page.click(`[data-beweis="${falsch[1]}"]`);
    await g.falsch(() => g.page.click('.k5-aussage > .haupt'));
    await g.page.click(`[data-satz="${satz}"]`);
  } else if (!leicht) await g.page.click(`[data-satz="${satz}"]`);
  assert(await g.page.locator(`[data-satz="${satz}"][aria-pressed="true"]`).count(), 'Satz ist nicht unterstrichen');
  await g.page.click(`[data-beweis="${beleg}"]`);
  await g.page.click('.k5-aussage > .haupt');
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
    assert((await g.page.textContent('.k5-schieber output')) === '00:15 zeigt auf 24:15', 'Schieber steht falsch');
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
    await g.falsch(() => g.page.click('[data-feld="name"]'));
    await g.page.click('[data-feld="zustellung"]');
  },
  async tagesrad(g) {
    await g.falsch(() => g.page.click('.k5-tagesrad .haupt'));
    await g.page.click('[data-rad="z24"]');
    await g.page.click('.k5-tagesrad .haupt');
  },
  async zeit(g, how) {
    await g.falsch(() => g.page.click('.k5-zeit > .haupt'));
    if (g.foto) await g.shot(`${g.vorn}raetsel-zeit-falsch`);
    await g.page.waitForFunction(() => !document.querySelector('.k5-spur .k5-jetzt'));
    await spur(g, 'licht', 4, how);
    await spur(g, 'funk', 2, how);
    await spur(g, 'glocke', 7, how);
    await g.page.click('.k5-zeit > .haupt');
  },
  aussage1: einspruch('s2', 'kassette', ['s1', 'kassette']),
  aussage2: einspruch('s3', 'stempel', ['s3', 'nachweis']),
  aussage3: einspruch('s3', 'rosa'),
};

// ---------------------------------------------------------------- Wege durch das Kapitel
const hin = async (g, who, room) => (await g.als(who)).geh(room);
const leicht = async (g) => (await g.state()).mode === 'entspannt';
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
  ['b_weiss', async (g) => (await hin(g, 'bodo', 'k5-ratssaal')).verb('geben', 'rux', 'k5-weiss')],
  ['b_gelb', async (g) => (await hin(g, 'bodo', 'k5-hafenplatz')).verb('geben', 'matthes', 'k5-gelb')],
  ['b_rosa', async (g) => (await hin(g, 'bodo', 'k5-hafenplatz')).rede('boysen', 'by_schreiben')],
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
const A = [
  ['a_rad', async (g) => {
    await (await hin(g, 'ada', 'k5-uhrenboden')).spot('werktafel');
    await g.spot('uhrwerk');
    await g.raetsel('tagesrad');
  }],
  ['a_fund', async (g) => (await hin(g, 'ada', 'fundbuero')).rede('tidemann', 'tm_freitag')],
  ['a_blech', async (g) => (await hin(g, 'ada', 'k5-uhrenboden')).verb('benutzen', 'blaetter', 'k5-freitag')],
  ['a_glocke', async (g) => (await hin(g, 'ada', 'k5-uhrenboden')).spot('schild_glocke')],
  ['a_zeit', async (g) => {
    await (await hin(g, 'ada', 'k5-laterne')).spot('pult');
    await g.raetsel('zeit', g.how);
  }],
];
const Z = [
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
const erklaert = (topic, panel) => async (g) => {
  await g.verb('reden', 'quast');
  await g.act(() => g.page.click(`[data-thema="${topic}"]`));
  await g.raetsel(panel);
};
const S = [
  ['s_da', async (g) => g.geh('k5-ratssaal')],
  ['F1', erklaert('qu_eins', 'aussage1')],
  ['F2', erklaert('qu_zwei', 'aussage2')],
  ['F3', erklaert('qu_drei', 'aussage3')],
  ['V', async (g) => (await g.als('bodo')).verb('benutzen', 'verlust', 'k5-stempel')],
  ['E', async (g) => (await g.als('ada')).verb('benutzen', 'saaluhr', 'k5-taste')],
];
async function ende(g) {
  assert((await g.page.textContent('.epilog h1')) === 'Freitag', 'Schlussbild fehlt');
  assert((await g.page.locator('.epilog h1 s').count()) === 0, 'Freitag ist noch durchgestrichen');
  assert((await g.page.textContent('.epilog .unter')).startsWith('12. November 1993, 8:00 Uhr'), 'Datum fehlt');
  if (g.foto) await g.shot(`${g.vorn}schluss`);
  // Wer sich noch umsieht, trifft alle am Freitag wieder.
  await g.page.click('[data-start="umsehen"]');
  await g.rede('quast', 'qu_ende');
  await g.geh('k5-hafenplatz');
  if (g.foto) await g.shot(`${g.vorn}freitag`);
  await g.rede('matthes', 'mt_ende');
}

export const plan = { nr: 9, wege, loesung, optional: ['b_theorie', 'b_stempel'], ende: 'E' };

export const szenarien = {
  // Standard, jede Zeile gelesen und weitergeklickt, Türen zu Fuß, erst Bodo, dann Mara, dann Ada
  async standard(neu) {
    const g = await neu({ width: 1440, height: 900 }, { text: 'klick' });
    g.foto = 'k5-laptop-';
    await g.start('standard');
    await spiele(g, [...B, ...M, ...Z, ...A, ...S]);
    await ende(g);
    assert(g.lines > 170, `nur ${g.lines} Zeilen gesehen`);
    return `${g.lines} Zeilen`;
  },
  // Entspannt, Ada zuerst, dann Mara, dann Bodo, nach jedem Schritt neu geladen
  async entspannt(neu) {
    const g = await neu({ width: 1280, height: 720 }, { neuLaden: true, wege: 'karte' });
    g.how = 'tasten';
    g.ruf = true;
    await g.start('entspannt');
    await spiele(g, [...A, ...M, ...B, ...Z, ...S]);
    await ende(g);
    return `${g.lines} Texte übersprungen`;
  },
  // Standard, verschränkt, Wechsel nach jedem Schritt, reduzierte Bewegung
  async verschraenkt(neu) {
    const g = await neu({ width: 1024, height: 768 }, { wege: 'schnell' }, { reducedMotion: 'reduce' });
    g.how = 'knoepfe';
    await g.start('standard');
    const mix = [];
    for (let i = 0; i < 10; i++) for (const k of [A, M, B]) if (k[i]) mix.push(k[i]);
    await spiele(g, [...mix, ...Z, ...S]);
    await ende(g);
    return 'reduzierte Bewegung';
  },
  // Telefon hochkant, nur mit dem Finger, ganzes Kapitel, zwischendurch quer gedreht
  async handy(neu) {
    const g = await neu(...TELEFON);
    const { page } = g;
    await finger(g);
    g.how = 'knoepfe';
    g.foto = 'k5-handy-';
    await g.start('standard');
    await until('Bedienhinweis', () => page.evaluate(() => document.querySelector('.toast.an')?.textContent.includes('Lange drücken')));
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
    await g.shot('k5-handy-quer');
    for (const p of await layout(page)) g.problems.push(`Quer: ${p}`);
    await spiele(g, A);
    await page.setViewportSize({ width: 390, height: 664 });
    await spiele(g, [...Z, ...S]);
    await ende(g);
    return 'nur Finger, einmal gedreht';
  },
  fenster: (neu) => fenster(neu, false),
  fenster_gross: (neu) => fenster(neu, true),
  // Jede Rätselansicht bei jeder Größe
  ansichten: (neu) => ansichten(neu, false),
  ansichten_gross: (neu) => ansichten(neu, true),
};

const GROESSEN = [[1280, 720], [1440, 900], [1920, 1080], [2560, 1440], [1180, 820], [1024, 768], [820, 1180], [844, 390], [390, 844], [390, 664]];
async function gross(g) {
  await g.page.click('[data-tool="menue"]');
  await g.page.click('.wahl button:has-text("Groß")');
  await g.page.keyboard.press('Escape');
}
async function fenster(neu, big) {
  const g = await neu({ width: 1280, height: 720 });
  const { page } = g;
  const check = async (where, w, h) => {
    for (const p of await layout(page)) g.problems.push(`${w}×${h} ${where}: ${p}`);
  };
  await g.start('standard');
  if (big) await gross(g);
  const orte = Object.keys(wege);
  for (const [w, h] of GROESSEN) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(150);
    for (const ort of orte) {
      if ((await g.room()) !== ort) {
        await page.click('[data-tool="wege"]');
        await g.act(() => page.click(`[data-ort="${ort}"]`));
        // Klickflächen folgen der Kamera erst mit dem nächsten Bild. Unter Last dauert das länger, als die Prüfung wartet.
        await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(ok)))));
      }
      await check(ort, w, h);
      const ziele = await page.$$eval('.spot:not(.figur)', (l) => l.map((e) => e.dataset.ziel));
      for (const id of ziele) await g.point(id).catch((e) => g.problems.push(`${w}×${h} ${ort}: ${e.message}`));
    }
    // Zurück, damit der nächste Durchgang wieder vorn beginnt. Im Gespräch bleibt das Bild stehen.
    await page.click('[data-tool="wege"]');
    await g.act(() => page.click('[data-ort="k5-ratssaal"]'));
    const rect = () => page.evaluate(() => JSON.stringify(document.querySelector('.scene').getBoundingClientRect()));
    const before = await rect();
    await g.verb('reden', 'rux');
    await check('Gespräch', w, h);
    if ((await rect()) !== before) g.problems.push(`${w}×${h}: Szene springt beim Gespräch`);
    await page.click('[data-thema="ende"]');
    for (const t of ['notizbuch', 'wege', 'menue']) {
      await page.click(`[data-tool="${t}"]`);
      await check(t, w, h);
      await page.keyboard.press('Escape');
    }
  }
  return `${GROESSEN.length} Größen, ${orte.length} Räume${big ? ', große Schrift' : ''}`;
}
async function ansichten(neu, big) {
  const g = await neu({ width: 1280, height: 720 }, { wege: 'karte' });
  const { page } = g;
  let n = 0;
  // Was oben aus dem Fenster ragt, lässt sich nicht heranrollen.
  const oben = () => page.evaluate(() => Math.round(document.querySelector('.overlay').getBoundingClientRect().top - document.querySelector('.raetsel h2').getBoundingClientRect().top - document.querySelector('.overlay').scrollTop));
  /** Prüft die offene Ansicht in allen Größen und löst sie dann in der ursprünglichen. */
  const alt = g.raetsel.bind(g);
  g.raetsel = async (id, how) => {
    await page.waitForSelector(`.raetsel[data-panel="${id}"]`);
    n++;
    for (const [w, h] of GROESSEN) {
      await page.setViewportSize({ width: w, height: h });
      await page.waitForTimeout(60);
      for (const p of await layout(page)) g.problems.push(`${w}×${h} ${id}: ${p}`);
      if ((await oben()) > 0) g.problems.push(`${w}×${h} ${id}: Überschrift ist oben abgeschnitten`);
      if (!big && ((w === 390 && h === 664) || w === 1440)) await g.shot(`k5-${id}-${w}`);
    }
    await page.setViewportSize({ width: 1280, height: 720 });
    return alt(id, how);
  };
  await g.start('standard');
  if (big) await gross(g);
  await spiele(g, [...M, ...A, ...B, ...Z, ...S]);
  return `${n} Ansichten × ${GROESSEN.length} Größen${big ? ', große Schrift' : ''}`;
}
