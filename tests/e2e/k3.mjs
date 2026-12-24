// Kapitel 3 im Browser: alle Rätsel, beide Modi, zwei und mehr Reihenfolgen, Bedienung, Fenstergrößen.
import { assert, layout, spiele, until } from './spiel.mjs';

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
    assert((await g.page.textContent('.antwort')).includes('losgefahren'), 'Zweite passende Uhrzeit wird nicht erklärt');
    await schiebe(g, '.k3-regler input', 22 * 60 + 25);
    await klick(g, '.k3-regler button:last-child', 2);
    assert((await g.page.textContent('.k3-uhr')) === '22:35 Uhr', 'Uhrzeit am Dalben stimmt nicht');
    if (g.foto) await g.shot('raetsel-dalben-geloest');
    await g.page.click('.k3-tide .haupt');
  },
  async ansage(g) {
    const sag = async (s) => {
      for (const w of s.split('|')) await g.page.click(`[data-wort="${w}"]`);
    };
    await sag('Die Henriette|ist um|null|Uhr');
    await g.falsch(() => g.page.click('.k3-ansage .haupt'));
    await klick(g, '[data-weg]', 4);
    await sag((await modus(g)) === 'standard' ? 'Die Henriette|ist um|zwei|und|zwanzig|Uhr|fünf|und|dreißig|angekommen' : 'Die Henriette|ist um|zweiundzwanzig|Uhr|fünfunddreißig|angekommen');
    if (g.foto) await g.shot('raetsel-ansage-satz');
    await g.page.click('.k3-ansage .haupt');
  },
  async seekarte(g) {
    const steck = async (k, z) => {
      await g.page.click(`[data-karte="${k}"]`);
      await g.page.click(`[data-zeichen="${z}"]`);
    };
    for (const [k, z] of [['grete', 'tonne'], ['ingo', 'boje'], ['jens', 'pricke'], ['wiebke', 'bake'], ['lars', 'spiere'], ['frieda', 'feuer']]) await steck(k, z);
    await g.falsch(() => g.page.click('.k3-neben .haupt'));
    assert((await g.page.locator('.k3-karten button:not(:disabled)').count()) === 2, 'Falsche Karten kommen nicht zurück');
    await steck('jens', 'bake');
    await steck('wiebke', 'pricke');
    if (g.foto) await g.shot('raetsel-seekarte-voll');
    await g.page.click('.k3-neben .haupt');
  },
  async kasse(g) {
    await g.page.click('[data-tarif="H"]');
    await klick(g, '.k3-anzahl button:last-child', 4);
    await klick(g, '.k3-anzahl button:nth-child(2)');
    await g.falsch(() => g.page.click('.maschine .haupt'));
    assert((await g.page.textContent('.antwort')).includes('Hunde'), 'Vierzig Hunde bleiben unkommentiert');
    await g.page.click('[data-tarif="S"]');
    await klick(g, '.k3-anzahl button:nth-child(4)');
    if (g.foto) await g.shot('raetsel-kasse-voll');
    await g.page.click('.maschine .haupt');
  },
  async echolot(g) {
    if ((await modus(g)) === 'standard') {
      await g.falsch(() => g.page.click('.k3-pult .haupt'));
      await klick(g, '[data-feld="bereich"] button:first-of-type', 3);
    }
    await schiebe(g, '.k3-pult input', 5);
    if (g.foto) await g.shot('raetsel-echolot-scharf');
    await g.page.click('.k3-pult .haupt');
  },
  async streifen(g, how) {
    if ((await modus(g)) === 'standard') {
      await g.falsch(() => g.page.click('.k3-ablesen .haupt'));
      if (how === 'ziehen') {
        // Maschine 3 Schritte nach links ziehen
        const b = await g.page.locator('[data-spur="maschine"]').boundingBox();
        await g.page.mouse.move(b.x + b.width * 0.7, b.y + b.height / 2);
        await g.page.mouse.down();
        await g.page.mouse.move(b.x + b.width * 0.45, b.y + b.height / 2, { steps: 4 });
        await g.page.mouse.up();
      } else await klick(g, '[aria-label="Maschine nach links"]', 3);
      await klick(g, '[aria-label="Echolot nach rechts"]', 2);
      await klick(g, '[aria-label="Lukenmotor nach links"]', 5);
    }
    await klick(g, '[aria-label="Lineal später"]', 6);
    if (g.foto) await g.shot('raetsel-streifen-gelegt');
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
    if (g.foto) await g.shot('raetsel-kran-halb');
    await g.page.click('[data-dreh]');
    await leg('2,5');
  },
  async block(g, how) {
    if (how === 'tasten') {
      for (let i = 0; i < 6; i++) await g.page.click('[data-schraffur]');
    } else {
      const b = await g.page.locator('.k3-blatt').boundingBox();
      await g.page.mouse.move(b.x + 20, b.y + 60);
      await g.page.mouse.down();
      for (let y = 60, l = true; y < b.height - 8; y += 14, l = !l) await g.page.mouse.move(b.x + (l ? b.width - 20 : 20), b.y + y, { steps: 6 });
      await g.page.mouse.up();
    }
    assert((await g.page.locator('.k3-blatt .lesbar').count()) === 6, 'Schraffur macht nicht alles lesbar');
    if (g.foto) await g.shot('raetsel-block-lesbar');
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
    await (await in_(g, 'mara', 'k3-salon')).spot('seekarte');
    await g.raetsel('seekarte');
  }],
  ['l_tarif', async (g) => (await in_(g, 'mara', 'k3-anleger')).spot('tariftafel')],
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
  ['S', async (g) => {
    await (await in_(g, 'ada', 'k3-bruecke')).spot('kartentisch');
    await g.raetsel('streifen', g.how);
  }],
];
const Z = [
  ['D', async (g) => (await g.geh('k3-bruecke')).rede('boysen', 'bs_auf')],
  ['z_da', async (g) => g.geh('k3-laderaum')],
  ['z_kran', async (g) => (await g.spot('abdruecke'), g.raetsel('kran'))],
  ['z_block', async (g) => {
    await (await in_(g, 'bodo', 'k3-laderaum')).spot('block');
    await g.raetsel('block', g.how);
  }],
  ['z_absender', async (g) => (await in_(g, 'mara', 'k3-laderaum')).rede('kapitaenin', 'bl_paket')],
  ['E', async (g) => (await in_(g, 'mara', 'k3-laderaum'), g.reden ? g.verb('reden', 'bodo').then(() => g.act(() => g.page.click('[data-thema="bo3_uebergabe"]'))) : g.verb('geben', 'bodo', 'paket'))],
];
async function ende(g) {
  assert((await g.page.textContent('.epilog h1')) === 'Stückgut', 'Schlussbild fehlt');
  if (g.foto) await g.shot('k3-schluss');
  await g.page.click('[data-start="titel"]');
  assert(await g.page.locator('[data-start="weiter"]').count(), 'Titel bietet kein Weiterspielen an');
}

export const plan = { nr: 3, wege, loesung, ende: 'E' };

export const szenarien = {
  // Standard, jede Zeile gelesen, gezogen und schraffiert, Türen zu Fuß
  async standard(neu) {
    const g = await neu({ width: 1440, height: 900 }, { text: 'klick' });
    g.foto = true;
    g.how = 'ziehen';
    await g.start('standard');
    await spiele(g, [...A, ...L, ...S, ...Z]);
    await ende(g);
    assert(g.lines > 100, `nur ${g.lines} Zeilen gesehen`);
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
    for (let i = 0; i < 5; i++) for (const k of [L, S, A]) if (k[i]) mix.push(k[i]);
    await spiele(g, [...mix, ...Z]);
    await ende(g);
    return 'reduzierte Bewegung';
  },
  // Ganzes Kapitel auf dem Telefon: jede Rätselansicht muss in 390 px passen und mit dem Finger gehen.
  async telefon(neu) {
    const g = await neu({ width: 390, height: 844 }, { wege: 'karte' }, { hasTouch: true });
    g.how = 'tasten';
    const raetsel = g.raetsel.bind(g);
    g.raetsel = async (id, how) => {
      await g.page.waitForSelector(`.raetsel[data-panel="${id}"]`);
      for (const p of await layout(g.page)) g.problems.push(`390×844 ${id}: ${p}`);
      await g.shot(`telefon-${id}`);
      return raetsel(id, how);
    };
    await g.start('standard');
    await spiele(g, [...L, ...A, ...S, ...Z]);
    await ende(g);
    return 'alle Rätsel in 390 px';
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
    await spiele(g, [...A.slice(0, 3), ...L.slice(0, 1), ...S.slice(0, 3)]);

    await (await in_(g, 'bodo', 'k3-anleger')).spot('dalben');
    await page.focus('.k3-regler input');
    for (let i = 0; i < 31; i++) await page.keyboard.press('ArrowLeft');
    assert((await page.textContent('.k3-uhr')) === '22:35 Uhr', 'Schieberegler geht nicht per Tastatur');
    await g.act(() => enter('.k3-tide .haupt'));
    assert(await g.has('a_tide'), 'Dalben per Tastatur');

    await (await in_(g, 'mara', 'k3-salon')).spot('seekarte');
    for (const [k, z] of [['grete', 'tonne'], ['ingo', 'boje'], ['jens', 'bake'], ['wiebke', 'pricke'], ['lars', 'spiere'], ['frieda', 'feuer']]) {
      await enter(`[data-karte="${k}"]`);
      await enter(`[data-zeichen="${z}"]`);
    }
    await g.act(() => enter('.k3-neben .haupt'));
    assert(await g.has('l_namen'), 'Seekarte per Tastatur');

    await (await in_(g, 'ada', 'k3-bruecke')).spot('kartentisch');
    await enter('[aria-label="Maschine nach links"]', 3);
    await enter('[aria-label="Echolot nach rechts"]', 2);
    await enter('[aria-label="Lukenmotor nach links"]', 5);
    await enter('[aria-label="Lineal später"]', 6);
    await g.act(() => enter('.k3-ablesen .haupt'));
    assert(await g.has('S'), 'Streifen per Tastatur');

    await spiele(g, [...A, ...L, ...Z.slice(0, 2)]);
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
  fenster: (neu) => fenster(neu, false),
  fenster_gross: (neu) => fenster(neu, true),
};

/** Alle Räume und alle Rätselansichten in allen Fenstergrößen. */
async function fenster(neu, big) {
  const g = await neu({ width: 1280, height: 720 }, { wege: 'karte' });
  const { page } = g;
  const sizes = [[1280, 720], [1440, 900], [1920, 1080], [2560, 1440], [1180, 820], [1024, 768], [820, 1180], [844, 390], [390, 844]];
  const rundum = async (wo, jede) => {
    for (const [w, h] of sizes) {
      await page.setViewportSize({ width: w, height: h });
      await page.waitForTimeout(120);
      for (const p of await layout(page)) g.problems.push(`${w}×${h} ${wo}: ${p}`);
      await jede?.(w, h);
    }
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.waitForTimeout(120);
  };
  const raum = (id) => rundum(id, async (w, h) => {
    if (!big && (w === 1440 || w === 390)) await g.shot(`raum-${id}-${w}`);
    for (const el of await page.locator('.spot:not(.figur)').all()) {
      const ziel = await el.getAttribute('data-ziel');
      if (ziel) await g.point(ziel).catch((e) => g.problems.push(`${w}×${h}: ${e.message}`));
    }
  });
  await g.start('standard');
  if (big) {
    await page.click('[data-tool="menue"]');
    await page.click('.wahl button:has-text("Groß")');
    await page.keyboard.press('Escape');
  }
  const raetsel = g.raetsel.bind(g);
  g.raetsel = async (id, how) => {
    await page.waitForSelector(`.raetsel[data-panel="${id}"]`);
    await rundum(id);
    return raetsel(id, how);
  };
  g.how = 'tasten';
  await raum('k3-anleger');
  await spiele(g, L.slice(0, 1));
  await raum('k3-salon');
  await spiele(g, A.slice(0, 1));
  await raum('k3-bruecke');
  // Im Gespräch bleibt das Bild stehen, auch bei Boysens vielen Themen.
  await rundum('Gespräch', async (w, h) => {
    const rect = () => page.evaluate(() => JSON.stringify(document.querySelector('.scene').getBoundingClientRect()));
    const before = await rect();
    await g.verb('reden', 'boysen');
    for (const p of await layout(page)) g.problems.push(`${w}×${h} Gespräch offen: ${p}`);
    if ((await rect()) !== before) g.problems.push(`${w}×${h}: Szene springt beim Gespräch`);
    await page.click('[data-thema="ende"]');
  });
  await spiele(g, [...A, ...L, ...S, ...Z.slice(0, 2)]);
  await raum('k3-laderaum');
  for (const t of ['notizbuch', 'wege']) {
    await page.click(`[data-tool="${t}"]`);
    await rundum(t);
    await page.keyboard.press('Escape');
  }
  await spiele(g, Z.slice(2, 4));
  await until('Schreibblock', () => g.has('z_block'));
  return `${sizes.length} Größen, 4 Räume, 8 Rätsel${big ? ', große Schrift' : ''}`;
}
