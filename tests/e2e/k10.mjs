// Kapitel 10 im Browser: Sitzung, Uhr, Glocke, Bescheide und Schluss, beide Modi, mehrere Reihenfolgen, Fenstergrößen.
import { ansichten, fenster, hin, senden, zeilen } from './finale.mjs';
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
  async verlustmeldung(g) {
    await g.falsch(() => senden(g));
    await zeilen(g, { zeichen: 'v4178', vorfall: 'dez78', sache: 'verloren', alt: 'zurueck', heute: 'don11' });
    await g.falsch(() => senden(g));
    if (g.foto) await g.shot(`${g.vorn}raetsel-verlustmeldung-fast`);
    await zeilen(g, { heute: 'fre12' });
    await senden(g);
  },
};

// ---------------------------------------------------------------- Wege durch das Kapitel
const fragt = (npc, topic, panel) => async (g) => {
  await (await g.geh('k5-ratssaal')).verb('reden', npc);
  await g.act(() => g.page.click(`[data-thema="${topic}"]`));
  await g.raetsel(panel);
};
const frage = (npc, topic) => async (g) => (await g.geh('k5-ratssaal')).rede(npc, topic);
const F = [
  ['F1', fragt('quast', 'qu_eins', 'aussage1')],
  ['f_zwei', frage('quast', 'qu_zwei')],
  // Ohne den Blick ins Register fehlt der Vergleich.
  ['f_eintrag', async (g) => {
    await (await hin(g, 'bodo', 'k5-ratssaal')).verb('benutzen', 'ratstisch', 'k5-stempel');
    assert(!(await g.state()).flags.F2, 'Der Stempel gilt ohne Vergleich');
    await (await g.geh('fundbuero')).spot('register');
  }],
  ['F2', async (g) => {
    await (await hin(g, 'bodo', 'k5-ratssaal')).verb('benutzen', 'ratstisch', 'k5-stempel');
    if (g.foto) await g.shot(`${g.vorn}stempel-gezeigt`);
  }],
  ['F3', frage('quast', 'qu_drei')],
  ['F4', frage('sommer_saal', 'ss_befund')],
  ['G', async (g) => (await g.geh('k5-ratssaal')).rede('quast', 'qu_lampen')],
  ['L', async (g) => {
    await (await hin(g, 'bodo', 'k5-ratssaal')).verb('benutzen', 'ratstisch');
    await g.raetsel('verlustmeldung');
  }],
  ['V', async (g) => (await hin(g, 'bodo', 'k5-ratssaal')).verb('benutzen', 'verlust', 'k5-stempel')],
];
const A = [
  ['a_rad', async (g) => {
    await (await hin(g, 'ada', 'k5-uhrenboden')).spot('werktafel');
    await g.spot('uhrwerk');
    await g.raetsel('tagesrad');
  }],
  ['a_glocke', async (g) => (await hin(g, 'ada', 'k5-uhrenboden')).spot('schild_glocke')],
  ['a_zeit', async (g) => {
    await (await hin(g, 'ada', 'k5-laterne')).spot('pult');
    await g.raetsel('zeit', g.how);
  }],
];
const N = [
  ['n_matthes', async (g) => (await hin(g, 'mara', 'k5-hafenplatz')).rede('matthes', 'mt_signal')],
  ['n_boysen', async (g) => (await hin(g, 'mara', 'k5-hafenplatz')).rede('boysen', 'by_signal')],
  // Die dritte Antwort setzt auch N.
  ['N', async (g) => (await hin(g, 'mara', 'k5-laterne')).rede('schenk', 'sk_signal')],
];
// Der Klöppel: Schnur holen, an den Stempel binden, in die Glocke hängen. Vorher ein Versuch mit der Schnur allein.
const K = [
  ['b_schnur', async (g) => {
    await (await hin(g, 'bodo', 'fundbuero')).verb('nehmen', 'schnur');
    if (g.foto) await g.shot(`${g.vorn}schnur`);
  }],
  ['a_kloeppel', async (g) => {
    await (await hin(g, 'bodo', 'k5-uhrenboden'));
    if (!(await g.state()).inv.bodo.includes('k10-kloeppel')) {
      if ((await g.state()).mode === 'standard') {
        await g.verb('benutzen', 'glocke_rathaus', 'k10-schnur');
        assert(!(await g.state()).flags.a_kloeppel, 'Die Schnur allein reicht schon');
        await g.verb('benutzen', 'k5-stempel', 'k10-schnur');
        assert((await g.state()).inv.bodo.includes('k10-kloeppel'), 'Stempel und Schnur sind nicht verbunden');
        if (g.foto) await g.shot(`${g.vorn}kloeppel-gebunden`);
      } else {
        await g.verb('benutzen', 'glocke_rathaus', 'k10-schnur');
        return;
      }
    }
    await g.verb('benutzen', 'glocke_rathaus', 'k10-kloeppel');
    if (g.foto) await g.shot(`${g.vorn}glocke`);
  }],
];
const R = [
  ['a_fund', async (g) => (await g.geh('k5-ratssaal')).rede('tidemann_saal', 'ts_freitag')],
  ['a_da', async (g) => (await hin(g, 'ada', 'fundbuero')).verb('oeffnen', 'schrank')],
  ['a_blech', async (g) => (await hin(g, 'ada', 'k5-uhrenboden')).verb('benutzen', 'blaetter', 'k5-freitag')],
];
const E = [['E', async (g) => (await hin(g, 'ada', 'k5-ratssaal')).verb('benutzen', 'saaluhr', 'k5-taste')]];
async function ende(g) {
  assert((await g.page.textContent('.epilog h1')) === 'Friday', 'Schlussbild fehlt');
  assert((await g.page.locator('.epilog h1 s').count()) === 0, 'Freitag ist noch durchgestrichen');
  assert((await g.page.textContent('.epilog .unter')).startsWith('12 November 1993, 08:00'), 'Datum fehlt');
  assert(await g.page.locator('.epilog.finale .finale-night').count() === 1, 'Night-to-dawn layer missing');
  assert(await g.page.locator('.finale-clock .finale-time').textContent() === '08:00', 'Final clock time missing');
  assert(await g.page.locator('.epilog [data-start="titel"]').isEnabled(), 'Animation must never block the title button');
  assert(await g.page.locator('.epilog [data-start="umsehen"]').isEnabled(), 'Animation must never block exploration');
  if (g.foto) await g.shot(`${g.vorn}schluss`);
  // Wer sich noch umsieht, trifft alle am Freitag wieder.
  await g.page.click('[data-start="umsehen"]');
  if (g.foto) await g.shot(`${g.vorn}saal-freitag`);
  await g.rede('quast', 'qu_ende');
  await g.geh('k5-hafenplatz');
  if (g.foto) await g.shot(`${g.vorn}freitag`);
  await g.rede('matthes', 'mt_ende');
}

export const plan = { nr: 10, wege, loesung, optional: [], ende: 'E' };

export const szenarien = {
  // Standard, jede Zeile gelesen und weitergeklickt, Türen zu Fuß, erst die Sitzung, dann Ada, dann Mara
  async standard(neu) {
    const g = await neu({ width: 1440, height: 900 }, { text: 'klick' });
    g.foto = 'k10-laptop-';
    await g.start('standard');
    await g.shot('k10-laptop-saal');
    await spiele(g, [...F, ...A.slice(0, 1)]);
    await g.shot('k10-laptop-uhrenboden');
    await spiele(g, A);
    await g.shot('k10-laptop-laterne');
    await spiele(g, N.slice(0, 1));
    await g.shot('k10-laptop-platz');
    await spiele(g, [...N, ...K, ...R.slice(0, 2)]);
    await g.shot('k10-laptop-fundbuero');
    await spiele(g, [...R, ...E]);
    await ende(g);
    assert(g.lines > 130, `nur ${g.lines} Zeilen gesehen`);
    return `${g.lines} Zeilen`;
  },
  // Entspannt, Ada zuerst, dann Mara, dann die Sitzung, nach jedem Schritt neu geladen
  async entspannt(neu) {
    const g = await neu({ width: 1280, height: 720 }, { neuLaden: true, wege: 'karte' });
    g.how = 'tasten';
    await g.start('entspannt');
    await spiele(g, [...A, ...N, ...F, ...K, ...R, ...E]);
    await ende(g);
    return `${g.lines} Texte übersprungen`;
  },
  // Standard, verschränkt, Wechsel nach jedem Schritt, reduzierte Bewegung
  async verschraenkt(neu) {
    const g = await neu({ width: 1024, height: 768 }, { wege: 'schnell' }, { reducedMotion: 'reduce' });
    g.how = 'knoepfe';
    await g.start('standard');
    const mix = [];
    for (let i = 0; i < F.length; i++) for (const k of [A, N, F]) if (k[i]) mix.push(k[i]);
    await spiele(g, [...mix, ...K, ...R, ...E]);
    await ende(g);
    return 'reduzierte Bewegung';
  },
  // Telefon hochkant, nur mit dem Finger, ganzes Kapitel, zwischendurch quer gedreht
  async handy(neu) {
    const g = await neu(...TELEFON);
    const { page } = g;
    await finger(g);
    // Ein Mensch zielt nach dem letzten Wegtippen länger als 0,3 s. Schneller meldet der Browser einen Doppeltipp, und den verwirft das Spiel nach einem Raumwechsel mit Absicht.
    const tippen = g.spot;
    g.spot = async (...ziel) => {
      await page.waitForTimeout(350);
      return tippen.apply(g, ziel);
    };
    g.how = 'knoepfe';
    g.foto = 'k10-handy-';
    await g.start('standard');
    await until('Bedienhinweis', () => page.evaluate(() => document.querySelector('.toast.an')?.textContent.includes('Long press')));
    const scene = await page.locator('.scene').boundingBox();
    assert(scene.width === 390 && scene.height >= 300, `Szene hochkant nur ${scene.width}×${scene.height}`);
    for (const p of await layout(page)) g.problems.push(`Handy: ${p}`);
    // Halten sieht Frau Sommer an, statt sie anzusprechen.
    const [x, y] = await g.point('sommer_saal');
    await g.act(() => g.halten(x, y));
    assert((await page.locator('.themen:not([hidden])').count()) === 0, 'Halten hat ein Gespräch begonnen');
    await spiele(g, F);
    await page.setViewportSize({ width: 844, height: 390 });
    await page.waitForTimeout(200);
    await g.shot('k10-handy-quer');
    for (const p of await layout(page)) g.problems.push(`Quer: ${p}`);
    await spiele(g, A);
    await page.setViewportSize({ width: 390, height: 664 });
    await spiele(g, [...N, ...K, ...R, ...E]);
    await ende(g);
    return 'nur Finger, einmal gedreht';
  },
  fenster: (neu) => fenster(neu, false, wege),
  fenster_gross: (neu) => fenster(neu, true, wege),
  // Jede Rätselansicht bei jeder Größe
  ansichten: (neu) => ansichten(neu, false, [...A, ...N, ...F, ...K, ...R, ...E], 'k10'),
  ansichten_gross: (neu) => ansichten(neu, true, [...A, ...N, ...F, ...K, ...R, ...E], 'k10'),
};
