// Kapitel 2 im Browser: alle Rätsel, beide Modi, zwei Reihenfolgen, Rätsel und Räume in allen Fenstergrößen.
import { TELEFON, assert, finger, layout, spiele } from './spiel.mjs';
import { hudRotation } from './hud-rotation.mjs';

const [PLATZ, FOYER, ZEIT, VIER] = ['k2-rathausplatz', 'k2-foyer', 'k2-zeitstelle', 'k2-abteilung4'];
const wege = {
  [PLATZ]: { '*': 'portal' },
  [FOYER]: { [PLATZ]: 'aus_foyer', '*': 'paternoster' },
  [ZEIT]: { [VIER]: 'tuer_vier', '*': 'paternoster_oben' },
  [VIER]: { '*': 'aus_vier' },
};
const mal = async (g, n, sel) => {
  for (let i = 0; i < n; i++) await g.page.click(sel);
};
const zahl = async (g, ziel) => {
  for (let i = 0; i < 60; i++) {
    const d = ziel - Number(await g.page.textContent('[data-feld="rad"] output'));
    if (!d) return g.page.click('.k2-bedien .haupt');
    await g.page.click(`[data-feld="rad"] [aria-label="${Math.abs(d) >= 10 ? 'Ten' : 'One'} ${d > 0 ? 'forward' : 'back'}"]`);
  }
  throw new Error(`Drehknopf kommt nicht auf ${ziel}`);
};
const loesung = {
  async empfaenger(g) {
    await g.falsch(() => g.page.click('[data-wahl="25"]'));
    await g.page.click('[data-wahl="22"]');
  },
  async tee(g) {
    await g.falsch(() => g.page.click('.k2-stellen .haupt'));
    await mal(g, 5, '[aria-label="Five minutes back"]');
    await g.page.click('.k2-stellen .haupt');
  },
  async tresor(g, how) {
    await zahl(g, 41);
    await zahl(g, 78);
    await g.falsch(() => zahl(g, 0));
    if (how === 'ziehen') {
      // Von 0 aus gegen den Uhrzeigersinn: Der Knopf folgt der Hand.
      const r = await g.page.locator('.k2-rad').boundingBox();
      const at = (grad) => [r.x + r.width / 2 + Math.sin((grad * Math.PI) / 180) * r.width * 0.4, r.y + r.height / 2 - Math.cos((grad * Math.PI) / 180) * r.width * 0.4];
      await g.page.mouse.move(...at(0));
      await g.page.mouse.down();
      await g.page.mouse.move(...at(-90), { steps: 12 });
      await g.page.mouse.up();
      const n = Number(await g.page.textContent('[data-feld="rad"] output'));
      assert(Math.abs(n - 25) <= 1, `Ziehen dreht auf ${n} statt etwa 25`);
    }
    await zahl(g, 29);
    await zahl(g, 12);
    await zahl(g, 78);
  },
  async vermittlung(g) {
    const stecke = async (k, n) => {
      if ((await g.page.getAttribute(`[data-kabel="${k}"]`, 'aria-pressed')) !== 'true') await g.page.click(`[data-kabel="${k}"]`);
      await g.page.click(`[data-buchse="${n}"]`);
    };
    await stecke('rohr', '13');
    if ((await g.state()).mode === 'standard') {
      await stecke('telex', '22');
      await stecke('pater', '31');
    }
    await g.falsch(() => g.page.click('.k2-zentrale .haupt'));
    await stecke('rohr', '12');
    await g.page.click('.k2-zentrale .haupt');
  },
  async telex(g, how) {
    const wort = (await g.state()).mode === 'standard' ? 'GAZETTE' : 'ETTE';
    await g.falsch(() => g.page.click('[data-taste="Q"]'));
    for (const b of wort) {
      if (how === 'tasten') await g.page.keyboard.press(b.toLowerCase());
      else await g.page.click(`[data-taste="${b}"]`);
    }
  },
  async dienstweg(g) {
    const geh = (s) => g.page.click(`.k2-plan [data-stelle="${s}"]`);
    await geh('post');
    await g.falsch(() => geh('kasse'));
    await geh('pater');
    await g.falsch(() => geh('haus'));
    await geh('reg');
    await g.falsch(() => geh('pater')); // Flur schon begangen
    await g.page.click('[data-weg="zurueck"]');
    await geh('reg');
    await geh('kueche');
    await geh('pater');
    await geh('haus');
    if (g.foto) await g.shot(`${g.vorn}k2-dienstweg-fast`);
    await geh('vier');
  },
  async bescheid(g) {
    await g.falsch(() => g.page.click('.k2-bescheid .haupt'));
    const ziel = ['verfuegung', 'akte', 'ruecktritt', 'leer'];
    for (let i = 0; i < 4; i++) {
      const da = Number(await g.page.getAttribute(`[data-papier="${ziel[i]}"]`, 'data-platz'));
      if (da === i) continue;
      await g.page.click(`[data-platz="${da}"]`);
      await g.page.click(`[data-platz="${i}"]`);
    }
    await g.page.click('.k2-bescheid .haupt');
  },
};

const als = async (g, c, ort) => (await g.als(c)).geh(ort);
const P = [
  ['p_regel', async (g) => (await als(g, 'mara', PLATZ)).rede('klappe', 'kl_rein')],
  ['P', async (g) => {
    await (await als(g, 'mara', PLATZ)).verb('reden', 'klappe');
    await g.act(() => g.page.click('[data-thema="kl_sendung"]'));
    await g.raetsel('empfaenger');
  }],
];
const A = [
  ['A1', async (g) => {
    await (await als(g, 'mara', ZEIT)).spot('tee_warm');
    if ((await g.state()).mode === 'standard') await g.raetsel('tee');
  }],
  ['a_datum', async (g) => (await als(g, 'mara', FOYER)).rede('rux', 'rx_weg')],
  ['a_kalender', async (g) => (await als(g, 'mara', ZEIT)).spot('kalender_amt')],
  ['A2', async (g) => {
    await (await als(g, 'mara', ZEIT)).verb('benutzen', 'tresor');
    await g.raetsel('tresor', g.how);
  }],
  ['A3', async (g) => (await als(g, 'mara', ZEIT)).verb('benutzen', 'tee_warm', 'k2-akte')],
];
const B = [
  ['b_plan', async (g) => (await als(g, 'ada', FOYER)).spot('vermittlung')],
  ['B1', async (g) => {
    await (await als(g, 'ada', FOYER)).verb('benutzen', 'vermittlung');
    await g.raetsel('vermittlung');
  }],
  ['b_leer', async (g) => (await als(g, 'ada', ZEIT)).spot('fernschreiber')],
  ['b_rolle', async (g) => (await als(g, 'ada', FOYER)).verb('nehmen', 'nummern')],
  ['b_papier', async (g) => {
    await als(g, 'ada', ZEIT);
    if ((await g.state()).mode === 'standard') {
      await g.verb('benutzen', 'fernschreiber', 'k2-rolle');
      assert(!(await g.has('b_papier')), 'Rolle hält ohne Bleistift');
      await g.verb('oeffnen', 'schreibtisch_amt');
      // Im Inventar kombinieren: erst das eine antippen, dann das andere.
      await g.page.click('[data-item="k2-rolle"]');
      await g.act(() => g.page.click('[data-item="k2-bleistift"]'));
      await g.verb('benutzen', 'fernschreiber', 'k2-spule');
    } else await g.verb('benutzen', 'fernschreiber', 'k2-rolle');
  }],
  ['B2', async (g) => {
    await (await als(g, 'ada', ZEIT)).verb('benutzen', 'fernschreiber');
    await g.raetsel('telex', g.how);
  }],
];
const C = [
  ['c_zettel', async (g) => (await als(g, 'bodo', FOYER)).rede('rux', 'rx_vier')],
  ['c_ordnung', async (g) => (await als(g, 'bodo', FOYER)).spot('hausordnung')],
  ['C1', async (g) => {
    await (await als(g, 'bodo', FOYER)).verb('benutzen', 'hausplan', 'k2-laufzettel');
    await g.raetsel('dienstweg');
  }],
  ['c_offen', async (g) => (await als(g, 'bodo', ZEIT)).verb('benutzen', 'tuer_vier', 'k2-schluessel')],
  ['c_brief', async (g) => (await als(g, 'bodo', VIER)).spot('korb')],
  ['C2', async (g) => (await als(g, 'bodo', VIER)).verb('benutzen', 'kaffeeliste', 'k2-ruecktritt')],
];
const E = [
  ['d_da', async (g) => g.geh(VIER)],
  ['d_kapsel', async (g) => g.verb('oeffnen', 'rohrpost')],
  ['E', async (g) => (await g.spot('tisch_mitte'), g.raetsel('bescheid'))],
];
async function ende(g) {
  assert((await g.page.textContent('.epilog h1')) === 'Annex 4', 'Schlussbild fehlt');
  if (g.foto) await g.shot(`${g.vorn}k2-schluss`);
  await g.page.click('[data-start="titel"]');
  assert(await g.page.locator('[data-start="weiter"]').count(), 'Titel bietet kein Weiterspielen an');
}

export const plan = { nr: 2, wege, loesung, optional: [], ende: 'E' };

/** Räume einmal so ansehen, wie sie im Spiel stehen. */
const foto = (g, name) => async () => (await g.page.waitForTimeout(400), g.shot(`${g.vorn}${name}`));

export const szenarien = {
  hud_rotate: hudRotation,
  // Standard, jede Zeile gelesen, Reihenfolge Mara, Ada, Bodo, Türen zu Fuß, Drehknopf gezogen
  async standard(neu) {
    const g = await neu({ width: 1440, height: 900 }, { text: 'klick' });
    g.foto = 'laptop-';
    g.how = 'ziehen';
    await g.start('standard');
    await foto(g, 'k2-raum-platz')();
    await spiele(g, P);
    await g.geh(FOYER);
    await foto(g, 'k2-raum-foyer')();
    await g.geh(ZEIT);
    await foto(g, 'k2-raum-zeitstelle')();
    await spiele(g, [...A, ...B, ...C.slice(0, 5)]);
    await foto(g, 'k2-raum-vier')();
    await spiele(g, [...C.slice(5), ...E]);
    await ende(g);
    assert(g.lines > 90, `nur ${g.lines} Zeilen gesehen`);
    return `${g.lines} Zeilen`;
  },
  // Entspannt, umgekehrte Reihenfolge, nach jedem Schritt neu geladen, Fernschreiber über die Tastatur
  async entspannt(neu) {
    const g = await neu({ width: 1280, height: 720 }, { neuLaden: true, wege: 'karte' });
    g.how = 'tasten';
    await g.start('entspannt');
    await spiele(g, [...P, ...C, ...B, ...A, ...E]);
    await ende(g);
    return `${g.lines} Texte übersprungen`;
  },
  // Standard, verschränkt, reduzierte Bewegung
  async verschraenkt(neu) {
    const g = await neu({ width: 1024, height: 768 }, { wege: 'schnell' }, { reducedMotion: 'reduce' });
    await g.start('standard');
    await spiele(g, P);
    const mix = [];
    for (let i = 0; i < 8; i++) for (const k of [B, C, A]) if (k[i]) mix.push(k[i]);
    await spiele(g, [...mix, ...E]);
    await ende(g);
    return 'reduzierte Bewegung';
  },
  // Telefon hochkant, nur mit dem Finger, jede Zeile getippt, einmal gedreht
  async handy(neu) {
    const g = await neu(...TELEFON);
    const { page } = g;
    await finger(g);
    g.foto = 'handy-';
    await g.start('standard');
    await foto(g, 'k2-raum-platz')();
    await spiele(g, P);
    await g.geh(FOYER);
    await foto(g, 'k2-raum-foyer')();
    await spiele(g, A);
    await foto(g, 'k2-raum-zeitstelle')();
    await page.setViewportSize({ width: 844, height: 390 });
    await page.waitForTimeout(200);
    for (const p of await layout(page)) g.problems.push(`Quer: ${p}`);
    await spiele(g, B);
    await page.setViewportSize({ width: 390, height: 664 });
    await spiele(g, C.slice(0, 5));
    await foto(g, 'k2-raum-vier')();
    await spiele(g, [...C.slice(5), ...E]);
    await ende(g);
    return 'nur Finger, einmal gedreht';
  },
  // Jeder Raum mit allen Zielen und jede Rätselansicht in jeder Fenstergröße
  fenster: (neu) => fenster(neu, false),
  fenster_gross: (neu) => fenster(neu, true),
};

const GROESSEN = [[1280, 720], [1440, 900], [1920, 1080], [2560, 1440], [1180, 820], [1024, 768], [820, 1180], [844, 390], [390, 844], [390, 664]];
async function fenster(neu, gross) {
  const g = await neu({ width: 1280, height: 720 }, { wege: 'schnell' });
  const { page } = g;
  const art = gross ? 'gross' : 'normal';
  let ansichten = 0;
  const alle = async (wo, ziele = false) => {
    ansichten++;
    for (const [w, h] of GROESSEN) {
      await page.setViewportSize({ width: w, height: h });
      await page.waitForTimeout(120);
      for (const p of await layout(page)) g.problems.push(`${w}×${h} ${wo}: ${p}`);
      if (ziele) for (const id of await page.$$eval('.spot:not(.figur)', (l) => l.map((e) => e.dataset.ziel))) await g.point(id).catch((e) => g.problems.push(`${w}×${h} ${wo}: ${e.message}`));
      if (w === 390 || w === 844 || (gross && w === 1440)) await g.shot(`k2-${art}-${wo}-${w}`);
    }
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.waitForTimeout(120);
  };
  const echt = g.raetsel.bind(g);
  g.raetsel = async (id, how) => {
    await page.waitForSelector(`.raetsel[data-panel="${id}"]`);
    await alle(id);
    return echt(id, how);
  };
  await alle('titel');
  await g.start('standard');
  if (gross) {
    await page.click('[data-tool="menue"]');
    await page.click('.wahl button:has-text("Large")');
    await page.keyboard.press('Escape');
  }
  await alle('platz', true);
  await spiele(g, P);
  await g.geh(FOYER);
  await alle('foyer', true);
  await g.verb('reden', 'rux');
  // Viele Themen dürfen rollen, aber nie übereinanderliegen und müssen alle erreichbar sein.
  for (const [w, h] of GROESSEN) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(120);
    g.problems.push(...(await page.evaluate((wo) => {
      const box = document.querySelector('.themen').getBoundingClientRect();
      const l = [...document.querySelectorAll('.themen button')];
      const out = [];
      l.forEach((b, i) => {
        const r = b.getBoundingClientRect();
        const n = l[i + 1]?.getBoundingClientRect();
        if (n && n.left < r.right - 2 && n.top < r.bottom - 2 && r.left < n.right - 2) out.push(`${wo} Gespräch: ${b.textContent} liegt auf dem nächsten Thema`);
      });
      for (const b of l) {
        b.scrollIntoView({ block: 'nearest' });
        const r = b.getBoundingClientRect();
        if (r.top < box.top - 2 || r.bottom > box.bottom + 2) out.push(`${wo} Gespräch: ${b.textContent} ist nicht erreichbar`);
      }
      return out;
    }, `${w}×${h}`)));
    if (w === 390 || w === 844) await g.shot(`k2-${art}-gespraech-${w}`);
  }
  await page.setViewportSize({ width: 1280, height: 720 });
  ansichten++;
  await page.click('[data-thema="ende"]');
  await g.geh(ZEIT);
  await alle('zeitstelle', true);
  await spiele(g, [...A, ...B, ...C.slice(0, 5)]);
  await alle('vier', true);
  await spiele(g, [...C.slice(5), ...E]);
  return `${ansichten} Ansichten in ${GROESSEN.length} Größen${gross ? ', große Schrift' : ''}`;
}
