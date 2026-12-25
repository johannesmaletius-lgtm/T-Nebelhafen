// Kapitel 8 im Browser: drei Rätsel mit Ansicht, drei mit Gegenständen, je ein falscher Versuch, beide Modi, drei Reihenfolgen, Telefon.
import { TELEFON, assert, finger, layout, spiele, until } from './spiel.mjs';

const G = 'k8-gazette', P = 'k5-hafenplatz', F = 'k5-fundbuero', C = 'k8-cafe';
const wege = {
  [G]: { '*': 'out_gazette' },
  [P]: { [G]: 'to_gazette', [C]: 'to_cafe', '*': 'to_lost' },
  [F]: { '*': 'out_lost' },
  [C]: { '*': 'out_cafe' },
};

const los = (g) => g.page.click('.raetsel .kit .haupt');
const wert = (g, sel) => g.page.getAttribute(sel, 'data-wert');
const drehe = async (g, attr, knopf, ziel) => {
  for (const [feld, soll] of Object.entries(ziel)) {
    for (let i = 0; (await wert(g, `[${attr}="${feld}"]`)) !== soll; i++) {
      assert(i < 5, `${feld} lässt sich nicht auf ${soll} stellen`);
      await g.page.click(knopf(feld));
    }
  }
};
const druck = async (g, job, slot) => {
  await g.page.click(`[data-job="${job}"]`);
  await g.page.click(slot === 'hold' ? '[data-hold]' : `[data-press-slot="${slot}"]`);
};
const meldung = (g, re) => until(`Meldung ${re}`, async () => re.test(await g.page.textContent('.agency-status')));
const passt = async (g) => {
  const zu = await g.page.evaluate(() => {
    const a = document.querySelector('.agency-panel').getBoundingClientRect();
    const r = document.querySelector('.raetsel').getBoundingClientRect();
    const p = document.querySelector('.agency-panel');
    return { rechts: Math.round(a.right - r.right), links: Math.round(r.left - a.left), breit: p.scrollWidth - p.clientWidth };
  });
  assert(zu.rechts <= 1 && zu.links <= 1 && zu.breit <= 1, `Druckplan ragt aus dem Blatt: ${JSON.stringify(zu)}`);
};

const loesung = {
  async claims(g) {
    const s = { crates: 'verified', missing: 'rumour', arrival: 'verified', cover: 'assumption', copied: 'assumption', denmark: 'rumour' };
    const setze = async (satz, stempel) => g.page.click(`[data-satz="${satz}"] [data-stempel="${stempel}"]`);
    for (const [satz, stempel] of Object.entries(s)) await setze(satz, stempel);
    if (g.fehler) {
      await setze('cover', 'verified');
      await g.falsch(() => los(g));
      await setze('cover', 'assumption');
    }
    await los(g);
  },
  async schedule(g) {
    await passt(g);
    if (g.fehler) {
      const before = JSON.stringify((await g.state()).flags);
      await druck(g, 'news', '0-0');
      await druck(g, 'correction', '0-1');
      await meldung(g, /not fit/);
      await g.page.click('[data-press-slot="1-2"]');
      await druck(g, 'audit', '1-0');
      await g.page.click('[data-agency-check]');
      await meldung(g, /HOLD/);
      await druck(g, 'cancel', 'hold');
      await g.page.click('[data-agency-check]');
      await meldung(g, /cannot start until/);
      assert(JSON.stringify((await g.state()).flags) === before, 'Falscher Druckplan hat Fortschritt gemacht');
      await g.page.click('[data-agency-reset]');
    }
    // Zwei der vier gültigen Pläne, je nach Durchgang.
    const [a, b] = g.fehler ? [0, 1] : [1, 0];
    await druck(g, 'news', `${a}-${g.fehler ? 0 : 1}`);
    await druck(g, 'correction', `${b}-0`);
    await druck(g, 'audit', `${b}-2`);
    await druck(g, 'cancel', 'hold');
    await passt(g);
    if (g.foto) await g.shot(`${g.vorn}raetsel-schedule-richtig`);
    await g.page.click('[data-agency-check]');
  },
  async proof(g) {
    const zeile = (f) => `[data-zeile="${f}"]`;
    if (g.fehler) {
      await drehe(g, 'data-zeile', zeile, { arrival: 'log', aboard: 'crates', custody: 'none' });
      await g.falsch(() => los(g));
    }
    await drehe(g, 'data-zeile', zeile, { arrival: 'log', aboard: 'crates', custody: 'contested', audit: 'eight', date: 'fri' });
    if (g.foto) await g.shot(`${g.vorn}raetsel-proof-richtig`);
    await los(g);
  },
};

// ---------------------------------------------------------------- Wege durch das Kapitel
const hin = async (g, who, room) => (await g.als(who)).geh(room);
/** Ein falscher Versuch bekommt eine Antwort und ändert keinen Fortschritt. */
const nichts = async (g, tun) => {
  const vorher = await g.state();
  await tun();
  const jetzt = await g.state();
  assert(JSON.stringify(jetzt.flags) === JSON.stringify(vorher.flags), 'Falscher Versuch hat Fortschritt gemacht');
  assert(JSON.stringify(jetzt.inv) === JSON.stringify(vorher.inv), 'Falscher Versuch hat Gegenstände bewegt');
};
const A = [
  ['a_board', async (g) => (await hin(g, 'mara', G)).spot('board')],
  ['A1', async (g) => {
    await (await hin(g, 'mara', G)).spot('board');
    await g.raetsel('claims');
  }],
  ['a_jam', async (g) => {
    await hin(g, 'ada', G);
    await g.verb('ansehen', 'kassette');
    await g.verb('geben', 'ruth', 'kassette');
  }],
  ['a_wound', async (g) => {
    await hin(g, 'ada', G);
    if (g.fehler) await nichts(g, () => g.verb('benutzen', 'cup', 'kassette'));
    await g.verb('benutzen', 'pencils', 'kassette');
  }],
  ['a_tape', async (g) => (await hin(g, 'ada', G)).verb('geben', 'ruth', 'kassette')],
  ['A', async (g) => {
    await hin(g, 'ada', G);
    if (g.fehler) await nichts(g, () => g.rede('ruth', 'ru_a_fri'));
    await g.rede('ruth', 'ru_a_thu');
  }],
];
const B = [
  ['b_notes', async (g) => (await hin(g, 'mara', G)).rede('ruth', 'ru_notes')],
  ['b_schenk', async (g) => {
    await hin(g, 'bodo', C);
    if (g.fehler) await g.rede('schenk', 'sk_leading');
    await g.rede('schenk', 'sk_open');
  }],
  ['b_boysen', async (g) => (await hin(g, 'bodo', P)).rede('boysen', 'by_quote')],
  ['b_copy', async (g) => (await hin(g, 'bodo', P)).rede('matthes', 'mt_ask')],
  ['b_kohle', async (g) => (await hin(g, 'bodo', G)).verb('nehmen', 'basket')],
  ['b_carbon', async (g) => {
    await hin(g, 'bodo', G);
    if (g.fehler) await nichts(g, () => g.verb('benutzen', 'window', 'k8-kohle'));
    await g.verb('benutzen', 'k8-notes', 'k8-kohle');
    if (g.foto) await g.shot(`${g.vorn}kohlepapier`);
  }],
  ['b_matthes', async (g) => (await hin(g, 'bodo', P)).rede('matthes', 'mt_quote')],
  ['B', async (g) => {
    await hin(g, 'bodo', G);
    await g.verb('ansehen', 'k8-notes');
    await g.verb('geben', 'ruth', 'k8-notes');
  }],
];
const K = [
  ['c_call', async (g) => (await hin(g, 'mara', P)).rede('quast', 'qu_notice')],
  ['C1', async (g) => (await hin(g, 'mara', F)).rede('tidemann', 'tm_entry')],
  ['c_when', async (g) => (await hin(g, 'mara', F)).rede('tidemann', (await g.state()).mode === 'standard' ? 'tm_midnight' : 'tm_midnight_short')],
  ['c_blatt', async (g) => (await hin(g, 'mara', F)).verb('nehmen', 'stove')],
  ['c_mirror', async (g) => {
    await hin(g, 'mara', g.fehler ? G : F);
    if (g.fehler) await nichts(g, () => g.verb('geben', 'ruth', 'k8-loeschblatt'));
    await g.verb('ansehen', 'k8-loeschblatt');
    await g.verb('benutzen', g.fehler ? 'window' : 'lost_window', 'k8-loeschblatt');
  }],
  ['C', async (g) => {
    await hin(g, 'mara', G);
    await g.verb('ansehen', 'k8-extract');
    await g.verb('geben', 'ruth', 'k8-loeschblatt');
  }],
];
const S = [
  ['P', async (g) => {
    await (await hin(g, 'ada', G)).spot('press');
    await g.raetsel('schedule');
  }],
  ['D', async (g) => {
    await (await hin(g, 'bodo', G)).spot('lift');
    await g.raetsel('proof');
  }],
  ['s_read', async (g) => {
    await hin(g, 'bodo', P);
    await g.spot('folder');
    await g.verb('geben', 'sommer', 'k8-proof');
  }],
  ['E', async (g) => {
    if (g.fehler) await nichts(g, () => g.rede('sommer', 'so_first_parcel'));
    // Die Antwort beendet das Kapitel: Danach liegt der Schluss über dem Gespräch.
    await g.verb('reden', 'sommer');
    await g.act(() => g.page.click('[data-thema="so_first_authority"]'));
  }],
];

/** Jedes Ziel des Raums liegt frei, nichts in der Leiste ist abgeschnitten. */
async function rundgang(g, orte) {
  for (const ort of orte) {
    await g.geh(ort);
    await g.shot(`${g.vorn}raum-${ort}`);
    for (const p of await layout(g.page)) g.problems.push(`${ort}: ${p}`);
    for (const id of await g.page.$$eval('.spot:not(.figur)', (l) => l.map((e) => e.dataset.ziel))) await g.point(id).catch((e) => g.problems.push(`${ort}: ${e.message}`));
  }
}
async function ende(g) {
  assert((await g.page.textContent('.epilog h1')) === 'On Hold', 'Schlussbild fehlt');
  assert((await g.page.textContent('.epilog .unter')).includes('Chapter 9, Through the Proper Channels'), 'Ausblick fehlt');
  if (g.foto) await g.shot(`${g.vorn}schluss`);
}

export const plan = { nr: 8, wege, loesung, ende: 'E' };

export const szenarien = {
  // Standard, jede Zeile gelesen und weitergeklickt, Türen zu Fuß, in jedem Rätsel erst eine falsche Antwort
  async standard(neu) {
    const g = await neu({ width: 1440, height: 900 }, { text: 'klick' });
    g.foto = 'k8-laptop-';
    g.fehler = true;
    await g.start('standard');
    await rundgang(g, [G, P, C, P, F]);
    await spiele(g, [...A, ...B, ...K, ...S.slice(0, 2)]);
    await (await g.als('bodo')).geh(P);
    await g.shot('k8-laptop-raum-sommer');
    await spiele(g, S.slice(2));
    await ende(g);
    assert(g.lines > 150, `nur ${g.lines} Zeilen gesehen`);
    return `${g.lines} Zeilen`;
  },
  // Entspannt, erst Mara, dann Bodo, dann Ada, nach jedem Schritt neu geladen
  async entspannt(neu) {
    const g = await neu({ width: 1280, height: 720 }, { neuLaden: true, wege: 'karte' });
    g.foto = 'k8-klein-';
    await g.start('entspannt');
    await spiele(g, [...K, ...B, ...A, ...S]);
    await ende(g);
    return `${g.lines} Texte übersprungen`;
  },
  // Telefon hochkant, nur mit dem Finger, verschränkt, ganzes Kapitel
  async handy(neu) {
    const g = await neu(...TELEFON);
    await finger(g);
    g.foto = 'k8-handy-';
    g.fehler = true;
    await g.start('standard');
    for (const p of await layout(g.page)) g.problems.push(`Handy: ${p}`);
    const mix = [];
    for (let i = 0; i < 9; i++) for (const k of [B, K, A]) if (k[i]) mix.push(k[i]);
    await spiele(g, [...mix, ...S]);
    await ende(g);
    return 'nur Finger';
  },
};
