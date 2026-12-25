// Chapter 5 in the browser: every puzzle, both modes, two chain orders, phone with fingers only.
import { TELEFON, assert, finger, layout, spiele, until } from './spiel.mjs';

const wege = {
  'k2-foyer': { personalamt: 'treppe', registratur: 'paternoster', fundbuero: 'aus_foyer' },
  personalamt: { registratur: 'tuer_akten', '*': 'aus_personal' },
  registratur: { personalamt: 'tuer_personal', '*': 'aus_registratur' },
  fundbuero: { '*': 'aus_fundbuero' },
};

const go = '.raetsel .haupt[data-senden]';
const send = (g) => g.page.click(go);
const leicht = async (g) => (await g.state()).mode === 'entspannt';
/** Clicks an element until its attribute has the wanted value. */
const drehe = async (g, sel, attr, ziel, knopf = sel) => {
  for (let i = 0; i < 6; i++) {
    if ((await g.page.getAttribute(sel, attr)) === ziel) return;
    await g.page.click(knopf);
  }
  throw new Error(`${sel} never shows ${ziel}`);
};
const falschBild = async (g, id) => g.foto && g.shot(`${g.vorn}raetsel-${id}-falsch`);

const loesung = {
  async p5_papers(g) {
    if (await leicht(g)) assert(await g.page.locator('[data-detail="name"][aria-pressed="true"]').count(), 'nothing preset');
    for (const d of ['name', 'dept', 'nr']) if (!(await g.page.locator(`[data-detail="${d}"][aria-pressed="true"]`).count())) await g.page.locator(`[data-detail="${d}"]`).first().click();
    await g.page.locator('[data-detail="zug"]').last().click();
    await g.falsch(() => send(g));
    await falschBild(g, 'p5_papers');
    await g.page.click('[data-puzzle-undo]');
    assert(!(await g.page.locator('[data-detail="zug"][aria-pressed="true"]').count()), 'undo did not work');
    await send(g);
  },
  async p5_testimony(g) {
    const s = (satz, stempel) => g.page.click(`[data-satz="${satz}"] [data-stempel="${stempel}"]`);
    for (const x of ['s1', 's2']) await s(x, 'seen');
    for (const x of ['s3', 's4']) await s(x, 'not');
    await s('s5', 'seen');
    await g.falsch(() => send(g));
    await falschBild(g, 'p5_testimony');
    await s('s5', 'not');
    await send(g);
  },
  async p5_index(g) {
    const ring = async (feld, ziel) => {
      for (let i = 0; i < 5; i++) {
        if ((await g.page.textContent(`[data-anzeige="${feld}"]`)) === ziel) return;
        await g.page.click(`[data-dreh="${feld}+"]`);
      }
      throw new Error(`${feld} never shows ${ziel}`);
    };
    await ring('typ', 'Maintenance');
    await ring('abt', 'IV');
    await g.falsch(() => send(g));
    await ring('jahr', '87');
    await g.page.waitForTimeout(400);
    await falschBild(g, 'p5_index');
    await send(g);
  },
  async p5_light(g, how) {
    const svg = g.page.locator('.kit-light svg');
    const easy = await leicht(g);
    const [dx, dy] = easy ? [-17, 28] : [-50, 85];
    if (how === 'tasten') {
      await svg.focus();
      for (let i = 0; i < Math.round(-dx / 10); i++) await g.page.keyboard.press('ArrowRight');
      for (let i = 0; i < Math.round(dy / 10) && !(await g.page.locator('.folie.passt').count()); i++) await g.page.keyboard.press('ArrowUp');
    } else if (how === 'knoepfe') {
      for (let i = 0; i < Math.round(-dx / 10); i++) await g.page.click('[data-schub="rechts"]');
      for (let i = 0; i < Math.round(dy / 10) && !(await g.page.locator('.folie.passt').count()); i++) await g.page.click('[data-schub="hoch"]');
    } else {
      const r = await svg.boundingBox();
      const k = Math.min(r.width / 640, r.height / 360);
      const zieh = async (a, b) => {
        const [x, y] = [r.x + r.width / 2, r.y + r.height / 2];
        await g.page.mouse.move(x, y);
        await g.page.mouse.down();
        await g.page.mouse.move(x + a * k, y + b * k, { steps: 6 });
        await g.page.mouse.up();
      };
      await g.falsch(() => zieh(60, 0));
      await falschBild(g, 'p5_light');
      await zieh(-10, -85);
    }
    await g.page.waitForSelector('.folie.passt');
    await g.falsch(() => g.page.click('[data-antwort="custody"]'));
    if (g.foto) await g.shot(`${g.vorn}raetsel-p5_light-passt`);
    await g.page.click('[data-antwort="lampe"]');
  },
  async p5_register(g) {
    const zeile = (f, w) => drehe(g, `[data-zeile="${f}"]`, 'data-wert', w);
    await zeile('datum', 'n10');
    await zeile('papier', 'w19');
    await zeile('was', 'one');
    await zeile('an', 'hafen');
    await zeile('zweck', 'aendern');
    await g.falsch(() => send(g));
    await falschBild(g, 'p5_register');
    await zeile('zweck', 'nichts');
    await send(g);
  },
  async p5_order(g) {
    const reihe = () => g.page.$$eval('.kit-line li', (l) => l.map((e) => e.dataset.id));
    await g.falsch(() => send(g));
    await falschBild(g, 'p5_order');
    const ziel = ['winter', 'april', 'juni', 'kopie', 'r118'];
    for (let i = 0; i < 5; i++) for (let k = (await reihe()).indexOf(ziel[i]); k > i; k--) await g.page.click(`[data-id="${ziel[i]}"] [data-zug="-1"]`);
    assert((await reihe()).join() === ziel.join(), 'slips cannot be sorted');
    await send(g);
  },
  async p5_sign(g) {
    const streifen = (f, w) => drehe(g, `[data-streifen="${f}"]`, 'data-wert', w, `[data-zug="${f}+"]`);
    await streifen('wer', 'bodo');
    await streifen('grund', 'april');
    await g.falsch(() => send(g));
    await falschBild(g, 'p5_sign');
    await streifen('bis', 'zu');
    await send(g);
  },
  async p5_bundle(g) {
    const lege = async (karte, platz) => {
      await g.page.click(`[data-karte="${karte}"]`);
      await g.page.click(`[data-platz="${platz}"]`);
    };
    const paare = { amt: 'p118', bild: 'r118', zweck: 'w19', weg: 'auszug', nacht: 'rux' };
    for (const [platz, karte] of Object.entries(paare)) if ((await g.page.getAttribute(`[data-platz="${platz}"]`, 'data-wert')) !== karte) await lege(karte, platz);
    await g.falsch(() => send(g));
    await falschBild(g, 'p5_bundle');
    await lege('vergleich', 'bild');
    await send(g);
  },
};

// ---------------------------------------------------------------- Ways through the chapter
const hin = async (g, who, room) => (await g.als(who)).geh(room);
/** A topic that opens a puzzle. */
const thema = async (g, npc, topic, panel) => {
  if (!(await g.page.locator('.themen:not([hidden])').count())) await g.verb('reden', npc);
  await g.act(() => g.page.click(`[data-thema="${topic}"]`));
  await g.raetsel(panel, g.how);
};
const AKTEN = ['a_akten', async (g) => (await hin(g, 'bodo', 'personalamt')).rede('juergens', 'jg_akten')];
const A = [
  AKTEN,
  ['a_papers', async (g) => {
    await hin(g, 'bodo', 'personalamt');
    await g.spot('p118');
    await g.spot('r118');
    if (g.foto) await g.shot(`${g.vorn}raum-personalamt`);
    await thema(g, 'juergens', 'jg_zwei', 'p5_papers');
  }],
  ['a_blau', async (g) => (await hin(g, 'bodo', 'k2-foyer')).rede('rux', 'rx_blau')],
  ['a_zeuge', async (g) => {
    await hin(g, 'bodo', 'k2-foyer');
    if (g.foto) await g.shot(`${g.vorn}raum-foyer`);
    await thema(g, 'rux', 'rx_aussage', 'p5_testimony');
  }],
];
const B = [
  AKTEN,
  ['b_w19', async (g) => {
    await (await hin(g, 'ada', 'registratur')).verb('ansehen', 'karussell');
    await g.spot('karussell');
    await g.raetsel('p5_index', g.how);
  }],
  ['b_l1', async (g) => (await hin(g, 'ada', 'registratur')).verb('benutzen', 'leselampe', 'k5-w19')],
  ['b_l2', async (g) => {
    if (g.hand) {
      await g.bring('k5-r118', 'ada');
      await (await hin(g, 'ada', 'registratur')).verb('benutzen', 'leselampe', 'k5-r118');
      return g.raetsel('p5_light', g.how);
    }
    return (await hin(g, 'bodo', 'registratur')).verb('benutzen', 'leselampe', 'k5-r118');
  }],
  ['B', async (g) => {
    if (await g.has('B')) return;
    await hin(g, 'ada', 'registratur');
    if (g.foto) await g.shot(`${g.vorn}raum-registratur`);
    await g.spot('leselampe');
    await g.raetsel('p5_light', g.how);
  }],
];
const C = [
  ['c_kopie', async (g) => (await hin(g, 'mara', 'fundbuero')).rede('tidemann', 'tm_kopie')],
  ['c_reg', async (g) => {
    await (await hin(g, 'mara', 'fundbuero')).spot('ausgang');
    if (g.foto) await g.shot(`${g.vorn}raum-fundbuero`);
    await g.spot('ausgang');
    await g.raetsel('p5_register', g.how);
  }],
  ['c_zeit', async (g) => {
    await (await hin(g, 'mara', 'personalamt')).spot('notizwand');
    await g.spot('notizwand');
    await g.raetsel('p5_order', g.how);
  }],
  ['C', async (g) => {
    await (await hin(g, 'mara', 'registratur')).spot('mappe');
    await g.spot('mappe');
    await g.raetsel('p5_sign', g.how);
  }],
];
const D = [
  ['d_tide', async (g) => {
    if (!g.hand) return (await hin(g, 'ada', 'fundbuero')).rede('tidemann', 'tm_pruefen');
    await g.bring('k5-comparison', 'mara');
    return (await hin(g, 'mara', 'fundbuero')).verb('geben', 'tidemann', 'k5-comparison');
  }],
  ['d_juer', async (g) => {
    const s = await g.state();
    const who = Object.keys(s.inv).find((c) => s.inv[c].includes('k5-comparison'));
    await hin(g, who, 'personalamt');
    return g.hand ? g.verb('geben', 'juergens', 'k5-comparison') : g.rede('juergens', 'jg_ruf');
  }],
  ['D', async (g) => {
    await hin(g, 'bodo', 'personalamt');
    await thema(g, 'juergens', 'jg_einspruch', 'p5_bundle');
  }],
  ['E', async (g) => {
    if (g.foto) await g.shot(`${g.vorn}raum-telefon`);
    await g.verb('benutzen', 'telefon');
  }],
];
async function ende(g) {
  assert((await g.page.textContent('.epilog h1')) === 'Contested', 'end screen is missing');
  if (g.foto) await g.shot(`${g.vorn}schluss`);
  assert((await g.state()).inv.mara.includes('paket'), 'the parcel is gone');
}

export const plan = { nr: 5, wege, loesung, optional: [], ende: 'E' };

export const szenarien = {
  // Standard, every line clicked through, doors on foot, Bodo, Ada, Mara
  async standard(neu) {
    const g = await neu({ width: 1440, height: 900 }, { text: 'klick' });
    g.foto = 'k5-laptop-';
    await g.start('standard');
    await spiele(g, [...A, ...B, ...C, ...D]);
    await ende(g);
    assert(g.lines > 90, `only ${g.lines} lines seen`);
    return `${g.lines} lines`;
  },
  // Relaxed, Mara, Ada, Bodo, reloaded after every step, travelling by map, papers handed over
  async entspannt(neu) {
    const g = await neu({ width: 1280, height: 720 }, { neuLaden: true, wege: 'karte' });
    g.how = 'tasten';
    g.hand = true;
    g.foto = 'k5-relaxed-';
    await g.start('entspannt');
    await spiele(g, [...C, ...B, ...A, ...D]);
    await ende(g);
    return `${g.lines} texts skipped`;
  },
  // Phone upright, fingers only, whole chapter
  async handy(neu) {
    const g = await neu(...TELEFON);
    await finger(g);
    g.how = 'knoepfe';
    g.foto = 'k5-handy-';
    await g.start('standard');
    await until('hint about long press', () => g.page.evaluate(() => !!document.querySelector('.toast')));
    for (const p of await layout(g.page)) g.problems.push(`Phone: ${p}`);
    // Every object in every room can be reached with a finger.
    for (const ort of Object.keys(wege)) {
      await g.geh(ort);
      for (const id of await g.page.$$eval('.spot:not(.figur)', (l) => l.map((e) => e.dataset.ziel))) await g.point(id).catch((e) => g.problems.push(`${ort}: ${e.message}`));
      for (const p of await layout(g.page)) g.problems.push(`${ort}: ${p}`);
    }
    await spiele(g, [...B, ...C, ...A, ...D]);
    await ende(g);
    return `${g.lines} lines`;
  },
};
