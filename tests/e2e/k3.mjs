// Kapitel 3 im Browser: alle Rätsel, beide Modi, zwei und mehr Reihenfolgen, Bedienung, Fenstergrößen.
import { TELEFON, assert, finger, layout, spiele } from './spiel.mjs';

const wege = {
  'k3-anleger': { '*': 'gangway' },
  'k3-salon': { 'k3-anleger': 'aus_salon', 'k3-bruecke': 'treppe_hoch', 'k3-laderaum': 'schott' },
  'k3-bruecke': { '*': 'aus_bruecke' },
  'k3-laderaum': { '*': 'aus_laderaum' },
};

const schiebe = (g, sel, wert) => g.page.locator(sel).evaluate((el, v) => {
  el.value = String(v);
  el.dispatchEvent(new Event('input', { bubbles: true }));
}, wert);
const klick = async (g, sel, n = 1) => {
  for (let i = 0; i < n; i++) await g.page.click(sel);
};
const modus = async (g) => (await g.state()).mode;

const loesung = {
  async dalben(g) {
    await g.falsch(() => g.page.click('.k3-tide .haupt')); // 25:10
    await schiebe(g, '.k3-regler input', 18 * 60 + 25);
    await g.falsch(() => g.page.click('.k3-tide .haupt'));
    assert((await g.page.textContent('.antwort')).includes('left Süderholm'), 'Zweite passende Uhrzeit wird nicht erklärt');
    await schiebe(g, '.k3-regler input', 22 * 60 + 25);
    await klick(g, '.k3-regler button:last-child', 2);
    assert((await g.page.textContent('.k3-uhr')) === '22:35', 'Uhrzeit am Dalben stimmt nicht');
    if (g.foto) await g.shot(`${g.vorn}raetsel-dalben-geloest`);
    await g.page.click('.k3-tide .haupt');
  },
  async ansage(g) {
    const sag = async (s) => {
      for (const w of s.split('|')) await g.page.click(`[data-wort="${w}"]`);
    };
    await sag('The Henriette|arrived|at|zero');
    await g.falsch(() => g.page.click('.k3-ansage .haupt'));
    await klick(g, '[data-weg]', 4);
    await sag('The Henriette|arrived|at|twenty-two|thirty-five');
    if (g.foto) await g.shot(`${g.vorn}raetsel-ansage-satz`);
    await g.page.click('.k3-ansage .haupt');
  },
  async seekarte(g) {
    const place = async (n, id, map = false) => {
      await g.page.click(`[data-chart-tag="${n}"]`);
      await g.page.click(`[data-chart-${map ? 'mapmark' : 'mark'}="${id}"]`);
    };
    const pick = (field, value) => g.page.click(`[data-chart-answer="${field}"][data-value="${value}"]`);
    const submit = g.page.locator('[data-chart-submit]');
    const count = () => g.page.textContent('.k3-chart-count');
    assert(await submit.isDisabled(), 'Empty map can be submitted');
    await place(8, 'boje', true); // genuine map hit target, on touch too
    await place(29, 'pricke');
    await g.page.click('[data-puzzle-undo]');
    assert((await count()).includes('1 of 3') && (await count()).includes('holding D 29'), 'Undo did not restore the lifted tag');
    await g.page.click('[data-chart-mark="pricke"]');
    await place(22, 'spiere');
    await pick('quelle', 'survey'); await pick('lotte', 'spiere'); await pick('anders', 'pricke');
    await g.falsch(() => g.page.click('[data-chart-submit]'));
    assert((await count()).includes('3 of 3'), 'Wrong provenance discarded the tags');
    assert((await g.page.locator('[data-chart-answer="quelle"][data-value="survey"]').getAttribute('aria-pressed')) === 'true', 'Wrong proof discarded the conclusion');
    await pick('quelle', 'dienst'); await pick('lotte', 'pricke'); await pick('anders', 'spiere');
    await g.falsch(() => g.page.click('[data-chart-submit]')); // right source, wrong spatial reconstruction
    assert((await g.page.textContent('.antwort')).includes('correction slip'), 'Violated chart rule is not explained');
    assert((await count()).includes('3 of 3'), 'Wrong tag arrangement discarded the draft');
    await g.page.click('[data-puzzle-reset]');
    assert((await count()).includes('0 of 3') && await submit.isDisabled(), 'Reset did not return the map to a blank draft');
    assert(await g.page.locator('[data-chart-tag]:not(:disabled)').count() === 3, 'Reset left a tag unavailable');
    await place(8, 'boje'); await place(22, 'pricke', true); await place(29, 'spiere');
    await pick('quelle', 'dienst'); await pick('lotte', 'pricke'); await pick('anders', 'spiere');
    if (g.foto) await g.shot(`${g.vorn}raetsel-seekarte-voll`);
    await g.page.click('[data-chart-submit]');
  },
  async kasse(g) {
    await g.page.click('[data-tarif="H"]');
    await klick(g, '.k3-anzahl button:last-child', 4);
    await klick(g, '.k3-anzahl button:nth-child(2)');
    await g.falsch(() => g.page.click('.maschine .haupt'));
    assert((await g.page.textContent('.antwort')).includes('dogs'), 'Vierzig Hunde bleiben unkommentiert');
    await g.page.click('[data-tarif="S"]');
    await klick(g, '.k3-anzahl button:nth-child(4)');
    if (g.foto) await g.shot(`${g.vorn}raetsel-kasse-voll`);
    await g.page.click('.maschine .haupt');
  },
  async echolot(g) {
    if ((await modus(g)) === 'standard') {
      await g.falsch(() => g.page.click('.k3-pult .haupt'));
      await klick(g, '[data-feld="bereich"] button:first-of-type', 3);
    }
    await schiebe(g, '.k3-pult input', 5);
    if (g.foto) await g.shot(`${g.vorn}raetsel-echolot-scharf`);
    await g.page.click('.k3-pult .haupt');
  },
  async streifen(g, how) {
    if ((await modus(g)) === 'standard') {
      await g.falsch(() => g.page.click('.k3-ablesen .haupt'));
      if (how === 'ziehen') {
        // Drei Schritte nach links ziehen
        const b = await g.page.locator('[data-spur="beide"]').boundingBox();
        await g.page.mouse.move(b.x + b.width * 0.7, b.y + b.height / 2);
        await g.page.mouse.down();
        await g.page.mouse.move(b.x + b.width * 0.45, b.y + b.height / 2, { steps: 4 });
        await g.page.mouse.up();
      } else await klick(g, '[aria-label="Both strips to the left"]', 3);
    }
    await klick(g, '[aria-label="Ruler later"]', 6);
    if (g.foto) await g.shot(`${g.vorn}raetsel-streifen-gelegt`);
    await g.page.click('.k3-ablesen .haupt');
  },
  async kran(g) {
    const leg = (f) => g.page.click(`[data-feld="${f}"]`);
    if ((await modus(g)) === 'standard') {
      // Falsch anfangen, wieder wegnehmen
      await leg('1,1');
      await leg('1,1');
      await leg('0,0');
      await leg('0,4');
    }
    await leg('2,1');
    await leg('4,0');
    if (g.foto) await g.shot(`${g.vorn}raetsel-kran-halb`);
    await g.page.click('[data-dreh]');
    await leg('2,5');
  },
  async block(g, how) {
    if (how === 'tasten') {
      for (let i = 0; i < 6; i++) await g.page.click('[data-schraffur]');
    } else if (how === 'finger') {
      const b = await g.page.locator('.k3-blatt').boundingBox();
      const send = (type, x, y) => g.finger.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
      await send('touchStart', b.x + 20, b.y + 55);
      for (let y = 55, l = true; y < b.height - 8; y += 14, l = !l) for (let i = 1; i <= 5; i++) await send('touchMove', b.x + (l ? 20 + ((b.width - 40) * i) / 5 : b.width - 20 - ((b.width - 40) * i) / 5), b.y + y);
      await send('touchEnd');
    } else {
      const b = await g.page.locator('.k3-blatt').boundingBox();
      await g.page.mouse.move(b.x + 20, b.y + 60);
      await g.page.mouse.down();
      for (let y = 60, l = true; y < b.height - 8; y += 14, l = !l) await g.page.mouse.move(b.x + (l ? b.width - 20 : 20), b.y + y, { steps: 6 });
      await g.page.mouse.up();
    }
    assert((await g.page.locator('.k3-blatt .lesbar').count()) === 6, 'Schraffur macht nicht alles lesbar');
    if (g.foto) await g.shot(`${g.vorn}raetsel-block-lesbar`);
    await g.falsch(() => g.page.click('[data-zeile="kran"]'));
    await g.page.click('[data-zeile="an"]');
  },
};

// ---------------------------------------------------------------- Wege durch das Kapitel
const in_ = async (g, wer, raum) => (await g.als(wer)).geh(raum);
const A = [
  ['a_frage', async (g) => (await in_(g, 'bodo', 'k3-bruecke')).rede('boysen', 'bs_ankunft')],
  ['a_ordnung', async (g) => (await in_(g, 'bodo', 'k3-anleger')).spot('hafenordnung')],
  ['a_kalender', async (g) => {
    if ((await modus(g)) === 'entspannt') return (await in_(g, 'bodo', 'k3-bruecke')).rede('boysen', 'bs_kalender_kurz');
    return (await in_(g, 'bodo', 'k3-salon')).verb('nehmen', 'staender');
  }],
  ['a_tide', async (g) => {
    await (await in_(g, 'bodo', 'k3-anleger')).spot('dalben');
    await g.raetsel('dalben');
  }],
  ['A', async (g) => {
    await (await in_(g, 'bodo', 'k3-anleger')).spot('ansagekasten');
    await g.raetsel('ansage');
  }],
];
const L = [
  ['l_liste', async (g) => (await in_(g, 'mara', 'k3-salon')).spot('liste')],
  ['l_namen', async (g) => {
    await (await in_(g, 'mara', 'k3-bruecke')).spot('seekarte');
    await g.raetsel('seekarte');
  }],
  ['l_tarif', async (g) => (await in_(g, 'mara', 'k3-salon')).spot('tariftafel')],
  ['l_kasse', async (g) => {
    await (await in_(g, 'mara', 'k3-salon')).spot('kasse');
    if ((await modus(g)) === 'standard') await g.raetsel('kasse');
  }],
];
const S = [
  ['s_echo', async (g) => {
    await (await in_(g, 'ada', 'k3-bruecke')).spot('echolot');
    await g.raetsel('echolot');
  }],
  ['s_luke', async (g) => (await in_(g, 'ada', 'k3-salon')).verb('oeffnen', 'schaltkasten')],
  ['s_log', async (g) => (await in_(g, 'ada', 'k3-bruecke')).spot('logbuch')],
  ['s_doppel', async (g) => {
    if ((await modus(g)) === 'entspannt') return;
    await (await g.als('ada')).verb('benutzen', 'k3-lukenstreifen', 'k3-echostreifen');
  }],
  ['S', async (g) => {
    await (await in_(g, 'ada', 'k3-bruecke')).spot('schreiberpult');
    await g.raetsel('streifen', g.how);
  }],
];
const Z = [
  ['D', async (g) => (await g.geh('k3-bruecke')).rede('boysen', 'bs_auf')],
  ['z_da', async (g) => g.geh('k3-laderaum')],
  ['z_deichsel', async (g) => {
    // Erst probieren: Die Kurbel klemmt, und man erfährt, was fehlt.
    await (await in_(g, 'ada', 'k3-laderaum')).verb('benutzen', 'pumpe');
    assert(!(await g.has('z_pumpe')), 'Pumpe läuft ohne Hebel');
    await (await in_(g, 'ada', 'k3-anleger')).verb('nehmen', 'handwagen');
  }],
  ['z_pumpe', async (g) => (await in_(g, 'ada', 'k3-laderaum')).verb('benutzen', 'pumpe', 'k3-deichsel')],
  ['z_kran', async (g) => {
    await (await g.geh('k3-laderaum')).spot('abdruecke');
    await g.raetsel('kran');
  }],
  ['z_block', async (g) => {
    await (await in_(g, 'bodo', 'k3-laderaum')).spot('block');
    await g.raetsel('block', g.how);
  }],
  ['z_absender', async (g) => (await in_(g, 'mara', 'k3-laderaum')).rede('kapitaenin', 'bl_paket')],
  ['E', async (g) => (await in_(g, 'mara', 'k3-laderaum'), g.reden ? g.verb('reden', 'bodo').then(() => g.act(() => g.page.click('[data-thema="bo3_uebergabe"]'))) : g.verb('geben', 'bodo', 'paket'))],
];
async function ende(g) {
  assert((await g.page.textContent('.epilog h1')) === 'Freight', 'Schlussbild fehlt');
  if (g.foto) await g.shot(`${g.vorn}k3-schluss`);
  await g.page.click('[data-start="titel"]');
  assert(await g.page.locator('[data-start="weiter"]').count(), 'Titel bietet kein Weiterspielen an');
}

export const plan = { nr: 3, wege, loesung, optional: ['s_doppel'], ende: 'E' };

export const szenarien = {
  // Standard, jede Zeile gelesen, gezogen und schraffiert, Türen zu Fuß
  async standard(neu) {
    const g = await neu({ width: 1440, height: 900 }, { text: 'klick' });
    g.foto = 'laptop-';
    g.how = 'ziehen';
    await g.start('standard');
    await spiele(g, [...A, ...L, ...S, ...Z]);
    await ende(g);
    assert(g.lines > 90, `nur ${g.lines} Zeilen gesehen`);
    return `${g.lines} Zeilen`;
  },
  // Entspannt, umgekehrte Reihenfolge, nach jedem Schritt neu geladen
  async entspannt(neu) {
    const g = await neu({ width: 1280, height: 720 }, { neuLaden: true, wege: 'karte' });
    g.how = 'tasten';
    g.reden = true;
    await g.start('entspannt');
    await spiele(g, [...S, ...L, ...A, ...Z]);
    await ende(g);
    return `${g.lines} Texte übersprungen`;
  },
  // Standard, verschränkt, Wechsel nach jedem Schritt, reduzierte Bewegung
  async verschraenkt(neu) {
    const g = await neu({ width: 1024, height: 768 }, { wege: 'schnell' }, { reducedMotion: 'reduce' });
    g.how = 'tasten';
    await g.start('standard');
    const mix = [];
    for (let i = 0; i < 6; i++) for (const k of [L, S, A]) if (k[i]) mix.push(k[i]);
    await spiele(g, [...mix, ...Z]);
    await ende(g);
    return 'reduzierte Bewegung';
  },
  // Telefon hochkant, nur mit dem Finger: wischen, halten, tippen, schraffieren, zwischendurch gedreht
  async handy(neu) {
    const g = await neu(...TELEFON);
    const { page } = g;
    await finger(g);
    g.foto = 'handy-';
    g.how = 'finger';
    await g.start('standard');
    const bild = async (id) => {
      await page.waitForTimeout(500);
      await g.shot(`handy-${id}`);
      for (const p of await layout(page)) g.problems.push(`Handy ${id}: ${p}`);
      // Jedes Ziel im Raum ist mit Wischen und Tippen erreichbar.
      for (const ziel of await page.evaluate(() => [...document.querySelectorAll('.spot:not(.figur)')].map((e) => e.dataset.ziel))) await g.point(ziel).catch((e) => g.problems.push(`Handy ${id}: ${e.message}`));
    };
    await bild('k3-anleger');
    const vorher = JSON.stringify((await g.state()).flags);
    await g.act(async () => { const [x, y] = await g.point('dalben'); await g.halten(x, y); });
    assert(!(await page.locator('.raetsel').count()) && JSON.stringify((await g.state()).flags) === vorher, 'Halten hat ein Rätsel geöffnet');
    await spiele(g, L.slice(0, 1));
    await bild('k3-salon');
    await spiele(g, A.slice(0, 1));
    await bild('k3-bruecke');
    await spiele(g, [...A, ...L]);
    await page.setViewportSize({ width: 844, height: 390 });
    await page.waitForTimeout(200);
    await g.shot('handy-k3-quer');
    for (const p of await layout(page)) g.problems.push(`Quer: ${p}`);
    await spiele(g, S);
    await page.setViewportSize({ width: 390, height: 664 });
    await spiele(g, Z.slice(0, 2));
    await bild('k3-laderaum');
    await spiele(g, Z);
    await ende(g);
    return 'nur Finger, einmal gedreht';
  },
  // Nur mit der Tastatur: Rätsel, die sonst gezogen oder gemalt werden
  async tastatur(neu) {
    const g = await neu({ width: 1280, height: 800 }, { wege: 'karte' });
    const { page } = g;
    const enter = async (sel, n = 1) => {
      await page.focus(sel);
      for (let i = 0; i < n; i++) await page.keyboard.press('Enter');
    };
    await g.start('standard');
    // Ohne Vorwissen erklärt sich alles, nichts bricht.
    await g.als('bodo');
    await g.spot('dalben');
    assert(!(await page.locator('.raetsel').count()), 'Dalben geht zu früh auf');
    await spiele(g, [...A.slice(0, 3), ...L.slice(0, 1), ...S.slice(0, 4)]);

    await (await in_(g, 'bodo', 'k3-anleger')).spot('dalben');
    await page.focus('.k3-regler input');
    for (let i = 0; i < 31; i++) await page.keyboard.press('ArrowLeft');
    assert((await page.textContent('.k3-uhr')) === '22:35', 'Schieberegler geht nicht per Tastatur');
    await g.act(() => enter('.k3-tide .haupt'));
    assert(await g.has('a_tide'), 'Dalben per Tastatur');

    await (await in_(g, 'mara', 'k3-bruecke')).spot('seekarte');
    for (const [n, z] of [[8, 'boje'], [22, 'pricke'], [29, 'spiere']]) {
      await enter(`[data-chart-tag="${n}"]`);
      await enter(`[data-chart-mark="${z}"]`);
    }
    for (const [field, value] of [['quelle','dienst'],['lotte','pricke'],['anders','spiere']]) await enter(`[data-chart-answer="${field}"][data-value="${value}"]`);
    await g.act(() => enter('[data-chart-submit]'));
    assert(await g.has('l_namen'), 'Seekarte per Tastatur');

    await (await in_(g, 'ada', 'k3-bruecke')).spot('schreiberpult');
    await enter('[aria-label="Both strips to the left"]', 3);
    await enter('[aria-label="Ruler later"]', 6);
    await g.act(() => enter('.k3-ablesen .haupt'));
    assert(await g.has('S'), 'Streifen per Tastatur');

    await spiele(g, [...A, ...L, ...Z.slice(0, 4)]);
    await g.spot('abdruecke');
    for (const f of ['0,0', '0,4', '2,1', '4,0']) await enter(`[data-feld="${f}"]`);
    await page.keyboard.press('d');
    await g.act(() => enter('[data-feld="2,5"]'));
    assert(await g.has('z_kran'), 'Kranrahmen per Tastatur');

    await (await in_(g, 'bodo', 'k3-laderaum')).spot('block');
    for (const z of ['von', 'stueck', 'kran', 'an', 'vorgang', 'gez']) await enter(`[data-zeile="${z}"]`);
    await g.act(() => enter('[data-zeile="an"]'));
    assert(await g.has('z_block'), 'Schreibblock per Tastatur');
    return 'Regler, Karten, Streifen, Rahmen, Block';
  },
  // Je zwei Läufe, damit sie nebeneinander rechnen können.
  fenster: (neu) => fenster(neu, false),
  fenster_gross: (neu) => fenster(neu, true),
  fenster_raetsel: (neu) => fensterRaetsel(neu, false),
  fenster_raetsel_gross: (neu) => fensterRaetsel(neu, true),
};

const sizes = [[1280, 720], [1440, 900], [1920, 1080], [2560, 1440], [1180, 820], [1024, 768], [820, 1180], [844, 390], [390, 844]];
/** Gesprächszeilen, die gerade aus der Themenliste gerollt sind. Sie zählen nicht als Überdeckung, müssen aber erreichbar sein. */
const gerollt = (page) => page.evaluate(() => {
  const box = document.querySelector('.themen:not([hidden])');
  if (!box) return [];
  const r = box.getBoundingClientRect();
  const weg = [...box.querySelectorAll('button')].filter((b) => b.getBoundingClientRect().bottom > r.bottom + 1);
  for (const b of weg) {
    b.scrollIntoView({ block: 'nearest' });
    const q = b.getBoundingClientRect();
    if (document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2) !== b) throw new Error(`${b.textContent} ist nicht erreichbar`);
  }
  box.scrollTop = 0;
  return weg.map((b) => b.textContent.trim().slice(0, 30));
});
async function anfang(neu, big) {
  const g = await neu({ width: 1280, height: 720 }, { wege: 'karte' }, { reducedMotion: 'reduce' });
  g.how = 'tasten';
  g.rundum = async (wo, jede) => {
    for (const [w, h] of sizes) {
      await g.page.setViewportSize({ width: w, height: h });
      await g.page.waitForTimeout(120);
      const weg = await gerollt(g.page);
      for (const p of await layout(g.page)) if (!(p.includes('überdeckt') && weg.some((t) => p.includes(t)))) g.problems.push(`${w}×${h} ${wo}: ${p}`);
      await jede?.(w, h);
    }
    await g.page.setViewportSize({ width: 1280, height: 720 });
    await g.page.waitForTimeout(120);
  };
  await g.start('standard');
  if (big) {
    await g.page.click('[data-tool="menue"]');
    await g.page.click('.wahl button:text-matches("Groß|Large")');
    await g.page.keyboard.press('Escape');
  }
  return g;
}
/** Räume: Leiste, alle Ziele erreichbar, Gespräch, Notizbuch und Wege in allen Fenstergrößen. */
async function fenster(neu, big) {
  const g = await anfang(neu, big);
  const { page } = g;
  const raum = (id) => g.rundum(id, async (w, h) => {
    if (!big && (w === 1440 || w === 390)) await g.shot(`raum-${id}-${w}`);
    for (const ziel of await page.evaluate(() => [...document.querySelectorAll('.spot:not(.figur)')].map((e) => e.dataset.ziel))) {
      await g.point(ziel).catch((e) => g.problems.push(`${w}×${h}: ${e.message}`));
    }
  });
  await raum('k3-anleger');
  await g.geh('k3-salon');
  await raum('k3-salon');
  await g.geh('k3-bruecke');
  await raum('k3-bruecke');
  // Im Gespräch bleibt das Bild stehen, auch bei Boysens vielen Themen.
  await g.verb('reden', 'boysen');
  await g.rundum('Gespräch', async (w, h) => {
    const rect = () => page.evaluate(() => JSON.stringify(document.querySelector('.scene').getBoundingClientRect()));
    const mit = await rect();
    await page.click('[data-thema="ende"]');
    if ((await rect()) !== mit) g.problems.push(`${w}×${h}: Szene springt beim Gespräch`);
    await g.verb('reden', 'boysen');
  });
  await page.click('[data-thema="ende"]');
  for (const t of ['notizbuch', 'wege']) {
    await page.click(`[data-tool="${t}"]`);
    await g.rundum(t);
    await page.keyboard.press('Escape');
  }
  return `${sizes.length} Größen, 3 Räume${big ? ', große Schrift' : ''}`;
}
/** Alle acht Rätselansichten und der Laderaum in allen Fenstergrößen. */
async function fensterRaetsel(neu, big) {
  const g = await anfang(neu, big);
  const raetsel = g.raetsel.bind(g);
  let n = 0;
  g.raetsel = async (id, how) => {
    await g.page.waitForSelector(`.raetsel[data-panel="${id}"]`);
    await g.rundum(id);
    n++;
    return raetsel(id, how);
  };
  await spiele(g, [...A, ...L, ...S, ...Z.slice(0, 2)]);
  await g.rundum('k3-laderaum', async (w, h) => {
    if (!big && (w === 1440 || w === 390)) await g.shot(`raum-k3-laderaum-${w}`);
    for (const ziel of await g.page.evaluate(() => [...document.querySelectorAll('.spot:not(.figur)')].map((e) => e.dataset.ziel))) {
      await g.point(ziel).catch((e) => g.problems.push(`${w}×${h}: ${e.message}`));
    }
  });
  await spiele(g, Z.slice(2, 6));
  assert(n === 8, `nur ${n} Rätsel gemessen`);
  return `${sizes.length} Größen, 8 Rätsel, Laderaum${big ? ', große Schrift' : ''}`;
}
