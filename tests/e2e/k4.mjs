// Kapitel 4 im Browser: alle Rätsel, beide Modi, Bedienung, Fenstergrößen.
import { TELEFON, assert, finger, layout, spiele, until } from './spiel.mjs';

const wege = {
  'k4-fischhalle': { 'k4-kontor': 'zum_kontor', 'k4-kranhaus': 'zum_kran', 'k4-kuehlraum': 'zum_kuehlraum' },
  'k4-kontor': { '*': 'aus_kontor' },
  'k4-kranhaus': { '*': 'aus_kranhaus' },
  'k4-kuehlraum': { '*': 'aus_kuehlraum' },
};
const RICHTIG = ['z79', 'z84', 'z89'];
const mal = async (g, sel, n) => {
  for (let i = 0; i < n; i++) await g.page.click(sel);
};
/** Zustand im Rätsel festhalten: Ansichten nach der ersten Handlung sagen mehr als leere. */
const bild = (g, name) => g.foto && g.shot(g.vorn + name);

const loesung = {
  async 'k4-waage'(g) {
    const { page } = g;
    const standard = (await g.state()).mode === 'standard';
    const stone = (n) => page.click(`[data-stein="${n}"]`);
    const pick = (field, n) => page.click(`[data-estimate="${field}"][data-value="${n}"]`);
    const predicted = async (crate, a, b) => { await pick('k23', crate); await pick('k8', a); await pick('k35', b); };
    const weigh = async () => {
      if (standard) for (const n of [20, 10, 5, 4]) await stone(n);
      await stone(2);
      assert((await page.textContent('.k4-scale-reading')).includes('41 kg') && (await page.textContent('.k4-scale-reading')).includes('Beam level'), 'Scale reading inaccurate');
      await page.click('[data-k4-record]');
    };
    await g.falsch(() => page.click('[data-k4-record]')); // not level
    await bild(g, 'k4-waage-kippt');
    await weigh();
    assert(await page.locator('[data-k4-submit]').isDisabled(), 'Unverified hypothesis can sign the weighing record');
    await predicted(41, 45, 47); // forgot to subtract the original tare
    await g.falsch(() => page.click('[data-k4-verify]'));
    assert((await page.textContent('[data-k4-check="k8"]')).includes('Brass weights heavier'), 'Wrong hypothesis does not produce physical imbalance');
    await page.click('[data-puzzle-undo]');
    assert((await page.textContent('[data-k4-check="k8"]')).includes('not tested'), 'Undo did not restore previous checks');
    await page.click('[data-puzzle-reset]');
    assert(!(await page.locator('[data-k4-verify]').count()), 'Reset kept the recorded balance');
    assert((await page.textContent('.k4-scale-reading')).startsWith(standard ? '0 kg' : '39 kg'), 'Reset did not restore initial brass weights');
    await weigh();
    // Both samples are equivalent; change the first one for touch/relaxed routes.
    if (!standard || g.finger) await page.click('[data-k4-sample="k35"]');
    await predicted(33, 37, 39);
    await page.click('[data-k4-verify]');
    for (const id of ['k8','k35']) assert((await page.textContent(`[data-k4-check="${id}"]`)).includes('Beam level'), 'Prediction did not balance');
    await pick('schluss', 'inhalt');
    await g.falsch(() => page.click('[data-k4-submit]'));
    assert((await page.textContent('[data-k4-check="k8"]')).includes('Beam level'), 'Wrong conclusion discarded verified measurements');
    await pick('schluss', 'gleich');
    await bild(g, 'k4-waage-steht');
    await page.click('[data-k4-submit]');
  },
  async 'k4-scheibe'(g) {
    const { page } = g;
    const auf = async (ziel) => {
      for (let i = 0; i < 40; i++) {
        const [a, b] = [(await page.textContent('.k4-zeit')).trim(), ziel].map((t) => Number(t.split(':')[0]) * 60 + parseInt(t.split(':')[1], 10));
        if (a === b) return;
        const d = b - a;
        await page.click(`[data-dreh="${Math.sign(d) * (Math.abs(d) >= 60 ? 60 : 10)}"]`);
      }
      throw new Error(`Scheibe steht nicht auf ${ziel}`);
    };
    // Ziehen dreht die Scheibe, Pfeiltasten auch.
    const r = await page.locator('.k4-rund svg').boundingBox();
    const vorher = await page.textContent('.k4-zeit');
    await page.mouse.move(r.x + r.width * 0.5, r.y + r.height * 0.2);
    await page.mouse.down();
    await page.mouse.move(r.x + r.width * 0.3, r.y + r.height * 0.28, { steps: 6 });
    await page.mouse.up();
    assert((await page.textContent('.k4-zeit')) !== vorher, 'Scheibe lässt sich nicht ziehen');
    await auf('19:30');
    await page.click('[data-marke="tuer"]');
    await auf('26:00');
    await page.click('[data-marke="warm"]');
    await g.falsch(() => page.click('.k4-scheibe .haupt'));
    await auf('24:50');
    await page.focus('.k4-rund svg');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowLeft');
    await page.click('[data-marke="tuer"]');
    await bild(g, 'k4-scheibe-markiert');
    await page.click('.k4-scheibe .haupt');
  },
  async 'k4-zettel'(g) {
    const { page } = g;
    const standard = (await g.state()).mode === 'standard';
    await page.click('[data-zettel="z79"]');
    await g.falsch(() => page.click('[data-nummer="17"]'));
    if (standard) await page.click('[data-zettel="z83f"]');
    for (const z of RICHTIG.slice(1)) await page.click(`[data-zettel="${z}"]`);
    if (standard) {
      await g.falsch(() => page.click('[data-nummer="17"]'));
      await page.click('[data-zettel="z83f"]');
    } else assert((await page.locator('[data-zettel]').count()) === 3, 'Entspannt zeigt fremde Zettel');
    assert((await page.locator('.k4-licht .hell').count()) === 1, 'Es bleibt nicht genau eine Nummer hell');
    await bild(g, 'k4-zettel-licht');
    await page.click('[data-nummer="17"]');
  },
  async 'k4-kran'(g) {
    const { page } = g;
    const hebel = (id, n, t = 1) => mal(g, `[data-hebel="${id}"] button:nth-of-type(${n})`, t);
    if ((await g.state()).mode === 'standard') {
      await g.falsch(() => hebel('seil', 2, 2)); // ins Wasser
      await hebel('seil', 1, 2);
      await g.falsch(() => hebel('drehen', 1)); // gegen den Lichtmast
      await bild(g, 'k4-kran-mast');
      await hebel('ausleger', 1, 2);
      await hebel('drehen', 1, 3);
      await bild(g, 'k4-kran-luke');
      await hebel('seil', 2, 5);
    } else {
      await hebel('drehen', 1, 3);
      await hebel('seil', 2, 5);
    }
  },
  async 'k4-kiste'(g) {
    const { page } = g;
    const teil = async (id) => {
      const [x, y] = { plombe: [182, 292], strick: [204, 80], quer: [130, 127], latte: [364, 60], laengs: [470, 211], deckel: [470, 280] }[id];
      const r = await page.locator('.k4-kiste svg').boundingBox();
      const k = Math.min(r.width / 600, r.height / 360);
      await page.mouse.click(r.x + r.width / 2 + (x - 300) * k, r.y + r.height / 2 + (y - 180) * k);
    };
    await g.falsch(() => teil('latte'));
    await g.falsch(() => teil('deckel'));
    for (const id of ['plombe', 'strick']) await teil(id);
    await page.focus('[data-teil="quer"]');
    await page.keyboard.press('Enter');
    for (const id of ['latte', 'laengs', 'deckel']) await teil(id);
    await page.waitForTimeout(600);
    await bild(g, 'k4-kiste-eis');
    await page.click('.k4-kiste .haupt');
  },
  async 'k4-vermerk'(g) {
    const { page } = g;
    const set = async (st, satz) => {
      if ((await page.getAttribute(`[data-stempel="${st}"]`, 'aria-pressed')) !== 'true') await page.click(`[data-stempel="${st}"]`);
      await page.click(`[data-satz="${satz}"]`);
    };
    await set('quast', 'eis78');
    await set('matthes', 'bestellt');
    await set('kranfuehrer', 'kran');
    await g.falsch(() => page.click('.k4-vermerk > .haupt'));
    await bild(g, 'k4-vermerk-falsch');
    await set('quast', 'bestellt');
    await set('quast', 'kran');
    await page.click('.k4-vermerk > .haupt');
  },
};

// ---------------------------------------------------------------- Wege durch das Kapitel
const in_ = async (g, wer, raum) => (await g.als(wer)).geh(raum);
const std = async (g) => (await g.state()).mode === 'standard';
const A = [
  ['a_band', async (g) => (await in_(g, 'bodo', 'k4-fischhalle')).spot('band')],
  ['a_waage', async (g) => {
    if (await std(g)) await (await in_(await g.bring('nachweis', 'bodo'), 'bodo', 'k4-fischhalle')).verb('geben', 'matthes', 'nachweis');
    else await (await in_(g, 'bodo', 'k4-fischhalle')).rede('matthes', 'mt_waage_kurz');
  }],
  ['a_liste', async (g) => (await in_(g, 'bodo', 'k4-kontor')).rede('quast', 'qu_liste')],
  ['A', async (g) => {
    await (await in_(g, 'bodo', 'k4-fischhalle')).verb('benutzen', 'waage');
    await g.raetsel('k4-waage');
  }],
];
const B = [
  ['b_takt', async (g) => (await in_(g, 'ada', 'k4-kuehlraum')).spot('aggregat')],
  ['b_zettel', async (g) => (await in_(g, 'ada', 'k4-kuehlraum')).spot('entnahme')],
  ['b_scheibe', async (g) => {
    await (await in_(g, 'ada', 'k4-kuehlraum')).spot('schreiber_temp');
    await g.raetsel('k4-scheibe');
  }],
  ['b_karte', async (g) => {
    if (await std(g)) await (await in_(g, 'ada', 'k4-kontor')).verb('nehmen', 'kartenkasten');
  }],
  ['b_streifen', async (g) => {
    if (await std(g)) await (await in_(await g.bring('k4-karte', 'ada'), 'ada', 'k4-kranhaus')).verb('benutzen', 'kranschreiber', 'k4-karte');
    else await (await in_(g, 'ada', 'k4-kranhaus')).verb('oeffnen', 'kranschreiber');
  }],
];
const C = [
  ['c_auftrag', async (g) => {
    if (await std(g)) await (await in_(g, 'mara', 'k4-fischhalle')).rede('matthes', 'mt_mappe');
  }],
  ['c_brot', async (g) => {
    if (await std(g)) await (await in_(await g.bring('k4-brot', 'mara'), 'mara', 'k4-kontor')).verb('geben', 'quast', 'k4-brot');
  }],
  ['c_mappe', async (g) => {
    if (await std(g)) await (await in_(await g.bring('k4-quittung', 'mara'), 'mara', 'k4-fischhalle')).verb('geben', 'matthes', 'k4-quittung');
    else await (await in_(g, 'mara', 'k4-fischhalle')).rede('matthes', 'mt_mappe_kurz');
  }],
  ['c_zettel', async (g) => {
    await (await in_(await g.bring('k4-mappe', 'mara'), 'mara', 'k4-fischhalle')).verb('benutzen', 'packtisch', 'k4-mappe');
    await g.raetsel('k4-zettel');
  }],
  ['c_platz', async (g) => (await in_(g, 'mara', 'k4-kuehlraum')).spot('regal')],
];
const D = [
  ['d_luke', async (g) => (await in_(await g.bring('k4-protokoll', 'bodo'), 'bodo', 'k4-fischhalle')).verb('geben', 'matthes', 'k4-protokoll')],
  ['d_kran', async (g) => {
    await (await in_(g, 'ada', 'k4-kranhaus')).verb('benutzen', 'hebel');
    await g.raetsel('k4-kran');
  }],
  ['EIS', async (g) => {
    await (await in_(g, 'bodo', 'k4-fischhalle')).verb('oeffnen', 'kiste17');
    await g.raetsel('k4-kiste');
  }],
  // Der Zettel muss auftauen, ohne im Wasser zu liegen: Abtropfschale und Abluft der Kühlung
  ['s_sieb', async (g) => (await in_(await g.bring('k4-eisblock', 'mara'), 'mara', 'k4-fischhalle')).verb('nehmen', 'sieb')],
  ['s_schale', async (g) => {
    await (await g.bring('k4-sieb', 'mara')).als('mara');
    await g.verb('benutzen', 'lampe', 'k4-eisblock');
    assert(!(await g.has('s_frei')), 'Zettel taut ohne Schale');
    await g.verb('benutzen', 'k4-eisblock', 'k4-sieb');
  }],
  ['s_frei', async (g) => {
    await (await in_(g, 'mara', 'k4-kuehlraum')).verb('benutzen', 'aggregat', 'k4-eisschale');
    await bild(g, 'k4-zettel-frei');
  }],
];
const beleg = (flag, wer, item, thema) => [flag, async (g) => {
  await in_(g, wer, 'k4-kontor');
  if (g.reden) await g.rede('quast', thema);
  else await (await g.bring(item, wer)).verb('geben', 'quast', item);
}];
const Q = [beleg('q_gewicht', 'bodo', 'k4-protokoll', 'qu_gewicht'), beleg('q_kran', 'ada', 'k4-kranstreifen', 'qu_kran'), beleg('q_eis', 'mara', 'k4-slip', 'qu_eis')];
const E = [['E', async (g) => {
  await g.geh('k4-kontor');
  if (g.reden) await g.rede('quast', 'qu_vermerk').catch((e) => { throw e; });
  else await g.spot('schreibmaschine');
  await g.raetsel('k4-vermerk');
}]];
async function ende(g) {
  assert((await g.page.textContent('.epilog h1')) === 'Ice', 'Schlussbild fehlt');
  await bild(g, 'k4-schluss');
  assert((await g.state()).inv.bodo.includes('k4-stempel'), 'Bodo hat den Stempel nicht');
  assert((await g.state()).inv.mara.includes('paket'), 'Mara hat das Paket nicht mehr');
  await g.page.click('[data-start="titel"]');
  assert(await g.page.locator('[data-start="weiter"]').count(), 'Titel bietet kein Weiterspielen an');
}
const raeume = async (g) => {
  if (!g.foto) return;
  for (const r of ['k4-kontor', 'k4-kuehlraum', 'k4-kranhaus', 'k4-fischhalle']) {
    await g.geh(r);
    await g.page.waitForTimeout(400);
    await g.shot(`${g.vorn}raum-${r}`);
  }
};

export const plan = { nr: 4, wege, loesung, optional: ['b_takt', 'b_zettel', 'b_karte', 'c_auftrag', 'c_brot'], ende: 'E' };

export const szenarien = {
  // Standard, jede Zeile weitergeklickt, Türen zu Fuß, Reihenfolge Bodo, Ada, Mara
  async standard(neu) {
    const g = await neu({ width: 1440, height: 900 }, { text: 'klick' });
    g.foto = true;
    await g.start('standard');
    await raeume(g);
    await spiele(g, [...A, ...B, ...C]);
    await g.shot('k4-alle-ketten');
    await spiele(g, D.slice(0, 3));
    await g.shot('k4-kiste-offen');
    await spiele(g, [...D.slice(3), ...Q, ...E]);
    await ende(g);
    assert(g.lines > 110, `nur ${g.lines} Zeilen gesehen`);
    return `${g.lines} Zeilen`;
  },
  // Entspannt, umgekehrte Reihenfolge, nach jedem Schritt neu geladen
  async entspannt(neu) {
    const g = await neu({ width: 1280, height: 720 }, { neuLaden: true, wege: 'karte' });
    await g.start('entspannt');
    await spiele(g, [...C, ...B, ...A, ...D, ...[...Q].reverse(), ...E]);
    await ende(g);
    return `${g.lines} Texte übersprungen`;
  },
  // Standard, verschränkt, Wechsel nach jedem Schritt, Belege im Gespräch, reduzierte Bewegung
  async verschraenkt(neu) {
    const g = await neu({ width: 1024, height: 768 }, { wege: 'schnell' }, { reducedMotion: 'reduce' });
    await g.start('standard');
    const mix = [];
    for (let i = 0; i < 6; i++) for (const k of [C, A, B]) if (k[i]) mix.push(k[i]);
    g.reden = true;
    await spiele(g, [...mix, ...D, Q[1], Q[2], Q[0], ...E]);
    await ende(g);
    return 'reduzierte Bewegung';
  },
  // Jede Rätselansicht in drei Telefon- und Tabletgrößen
  async telefon(neu) {
    const g = await neu({ width: 390, height: 844 }, { wege: 'karte' });
    const alt = g.raetsel.bind(g);
    g.raetsel = async (id, how) => {
      await g.page.waitForSelector(`.raetsel[data-panel="${id}"]`);
      for (const [w, h] of [[844, 390], [1024, 768], [390, 844]]) {
        await g.page.setViewportSize({ width: w, height: h });
        await g.page.waitForTimeout(120);
        for (const p of await layout(g.page)) g.problems.push(`${w}×${h} ${id}: ${p}`);
        await g.shot(`${id}-${w}`);
      }
      await alt(id, how);
    };
    await g.start('standard');
    for (const r of ['k4-kontor', 'k4-kuehlraum', 'k4-kranhaus', 'k4-fischhalle']) {
      await g.geh(r);
      for (const p of await layout(g.page)) g.problems.push(`${r}: ${p}`);
      await g.shot(`telefon-${r}`);
    }
    await spiele(g, [...B, ...C, ...A, ...D, ...Q, ...E]);
    await ende(g);
    return '390×844';
  },
  // Nur mit dem Finger, einmal gedreht
  async handy(neu) {
    const g = await neu(...TELEFON);
    const { page } = g;
    await finger(g);
    g.foto = 'handy-';
    await g.start('standard');
    for (const p of await layout(page)) g.problems.push(`Handy: ${p}`);
    const small = await page.evaluate(() => [...document.querySelectorAll('.hud button')].filter((b) => b.checkVisibility({ visibilityProperty: true }) && b.getBoundingClientRect().height < 40).map((b) => b.textContent));
    assert(!small.length, `Zu flach für den Finger: ${small.join(', ')}`);

    // Wischen zeigt den Rest der Halle, ohne etwas auszulösen. Halten sieht an, statt zu reden.
    const look = () => page.evaluate(() => document.querySelector('.layer').style.transform);
    const before = [await look(), JSON.stringify(await g.state())];
    await g.wisch(-160);
    await until('Wischen bewegt das Bild', async () => (await look()) !== before[0]);
    assert(JSON.stringify(await g.state()) === before[1], 'Wischen hat etwas ausgelöst');
    const [mx, my] = await g.point('matthes');
    await g.act(() => g.halten(mx, my));
    assert((await page.locator('.themen:not([hidden])').count()) === 0, 'Halten hat ein Gespräch begonnen');

    await raeume(g);
    await spiele(g, [...A, ...B]);
    await page.setViewportSize({ width: 844, height: 390 });
    await page.waitForTimeout(200);
    await g.shot('handy-k4-quer');
    for (const p of await layout(page)) g.problems.push(`Quer: ${p}`);
    await spiele(g, C);
    await page.setViewportSize({ width: 390, height: 664 });
    await spiele(g, [...D, ...Q, ...E]);
    await ende(g);
    return 'nur Finger, einmal gedreht';
  },
  fenster: (neu) => fenster(neu, false),
  fenster_gross: (neu) => fenster(neu, true),
};

async function fenster(neu, big) {
  const g = await neu({ width: 1280, height: 720 });
  const { page } = g;
  const check = async (where, w, h) => {
    for (const p of await layout(page)) g.problems.push(`${w}×${h} ${where}: ${p}`);
  };
  const sizes = [[1280, 720], [1440, 900], [1920, 1080], [2560, 1440], [1180, 820], [1024, 768], [820, 1180], [844, 390], [390, 844]];
  await g.start('standard');
  if (big) {
    await page.click('[data-tool="menue"]');
    await page.click('.wahl button:text-matches("Groß|Large")');
    await page.keyboard.press('Escape');
  }
  const ziele = Object.entries({
    'k4-fischhalle': ['zum_kontor', 'zum_kran', 'packtisch', 'lampe', 'band', 'luke', 'waage', 'matthes', 'theke', 'sieb', 'fische', 'zum_kuehlraum', 'pfuetze'],
    'k4-kuehlraum': ['aus_kuehlraum', 'entnahme', 'regal', 'schreiber_temp', 'thermometer', 'aggregat', 'fischkisten', 'eiszapfen', 'abfluss', 'tischkiste'],
    'k4-kranhaus': ['aus_kranhaus', 'anweisung', 'hafenblick', 'haken', 'hebel', 'sitz', 'kranschreiber', 'urlaub'],
    'k4-kontor': ['aus_kontor', 'fenster_kontor', 'akten', 'foto', 'quast', 'tee_quast', 'schreibmaschine', 'schreibtisch', 'kartenkasten', 'mantel_quast', 'uhr_kontor'],
  });
  for (const [raum, ids] of ziele) {
    await page.setViewportSize({ width: 1280, height: 720 });
    await g.geh(raum);
    for (const [w, h] of sizes) {
      await page.setViewportSize({ width: w, height: h });
      await page.waitForTimeout(150);
      await check(raum, w, h);
      // Oben und unten wird bei flachen Fenstern über die Kamera gekürzt; klickbar muss trotzdem alles sein.
      for (const id of ids) await g.point(id).catch((e) => g.problems.push(`${w}×${h} ${raum}: ${e.message}`));
    }
  }
  await page.setViewportSize({ width: 1280, height: 720 });
  for (const [w, h] of sizes) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(150);
    const rect = () => page.evaluate(() => JSON.stringify(document.querySelector('.scene').getBoundingClientRect()));
    const before = await rect();
    await g.verb('reden', 'quast');
    // Lange Gespräche rollen innerhalb der Leiste. Was dort abgeschnitten ist, verdeckt nichts.
    const rollt = await page.evaluate(() => {
      const t = document.querySelector('.themen').getBoundingClientRect();
      return [...document.querySelectorAll('.themen button')].filter((b) => b.getBoundingClientRect().bottom > t.bottom + 1).map((b) => b.textContent.slice(0, 30));
    });
    for (const p of await layout(page)) if (!rollt.some((t) => p.startsWith(t))) g.problems.push(`${w}×${h} Gespräch: ${p}`);
    if ((await rect()) !== before) g.problems.push(`${w}×${h}: Szene springt beim Gespräch`);
    await page.click('[data-thema="ende"]');
    for (const t of ['notizbuch', 'wege', 'menue']) {
      await page.click(`[data-tool="${t}"]`);
      await check(t, w, h);
      await page.keyboard.press('Escape');
    }
  }
  return `${sizes.length} Größen, vier Räume${big ? ', große Schrift' : ''}`;
}
