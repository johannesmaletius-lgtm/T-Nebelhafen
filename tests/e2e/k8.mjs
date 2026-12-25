// Kapitel 8 im Browser: acht Rätsel mit je einer falschen Antwort, beide Modi, drei Reihenfolgen, Telefon.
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
const legen = async (g, ziel) => {
  for (const [platz, karte] of Object.entries(ziel)) {
    if ((await wert(g, `[data-platz="${platz}"]`)) === karte) continue;
    await g.page.click(`[data-karte="${karte}"]`);
    await g.page.click(`[data-platz="${platz}"]`);
    assert((await wert(g, `[data-platz="${platz}"]`)) === karte, `${karte} liegt nicht auf ${platz}`);
  }
};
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
  async message(g) {
    if (g.fehler) await g.falsch(() => los(g));
    await drehe(g, 'data-streifen', (f) => `[data-zug="${f}+"]`, { received: 'thu', header: 'fri', means: 'ahead' });
    if (g.foto) await g.shot(`${g.vorn}raetsel-message-richtig`);
    await los(g);
  },
  async quotes(g) {
    if (g.fehler) {
      await legen(g, { schenk: 'never', boysen: 'freight', matthes: 'opened' });
      await g.falsch(() => los(g));
    }
    await legen(g, { schenk: 'gangway', boysen: 'freight', matthes: 'opened' });
    await los(g);
  },
  async receipt(g) {
    const an = (d) => g.page.getAttribute(`[data-detail="${d}"]`, 'aria-pressed');
    for (const d of ['mark', 'to']) if ((await an(d)) !== 'true') await g.page.click(`[data-detail="${d}"]`);
    if (g.fehler) await g.falsch(() => los(g));
    await g.page.click('[data-detail="sign"]');
    if (g.foto) await g.shot(`${g.vorn}raetsel-receipt-richtig`);
    await los(g);
  },
  async evidence(g) {
    if (g.fehler) {
      await legen(g, { record: 'entry', against: 'names', asked: 'phone' });
      await g.falsch(() => los(g));
      if (g.foto) await g.shot(`${g.vorn}raetsel-evidence-falsch`);
    }
    await legen(g, { record: 'entry', against: 'parcel', asked: 'phone' });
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
  async agenda(g) {
    if (g.fehler) await g.falsch(() => los(g));
    const soll = ['authority', 'receipt', 'parcel', 'notice'];
    const reihe = () => g.page.$$eval('.kit-line li', (l) => l.map((e) => e.dataset.id));
    for (let i = 0; i < 4; i++) for (let k = (await reihe()).indexOf(soll[i]); k > i; k--) await g.page.click(`[data-id="${soll[i]}"] [data-zug="-1"]`);
    assert((await reihe()).join() === soll.join(), 'Tagesordnung lässt sich nicht ordnen');
    await los(g);
  },
};

// ---------------------------------------------------------------- Wege durch das Kapitel
const hin = async (g, who, room) => (await g.als(who)).geh(room);
/** Ein Thema wählen, das ein Rätsel öffnet. */
const thema = async (g, npc, id, panel) => {
  await g.verb('reden', npc);
  await g.act(() => g.page.click(`[data-thema="${id}"]`));
  await g.raetsel(panel);
};
const A = [
  ['a_board', async (g) => (await hin(g, 'mara', G)).spot('board')],
  ['A1', async (g) => {
    await (await hin(g, 'mara', G)).spot('board');
    await g.raetsel('claims');
  }],
  ['a_tape', async (g) => {
    await hin(g, 'ada', G);
    await g.verb('ansehen', 'kassette');
    await g.verb('geben', 'ruth', 'kassette');
    await g.page.waitForSelector('.raetsel[data-panel="message"]');
    await g.page.keyboard.press('Escape');
  }],
  ['A', async (g) => thema(await hin(g, 'ada', G), 'ruth', 'ru_explain', 'message')],
];
const B = [
  ['b_notes', async (g) => (await hin(g, 'mara', G)).rede('ruth', 'ru_notes')],
  ['b_schenk', async (g) => {
    await hin(g, 'bodo', C);
    if (g.fehler) await g.rede('schenk', 'sk_leading');
    await g.rede('schenk', 'sk_open');
  }],
  ['b_boysen', async (g) => (await hin(g, 'bodo', P)).rede('boysen', 'by_quote')],
  ['b_matthes', async (g) => (await hin(g, 'bodo', P)).rede('matthes', 'mt_quote')],
  ['B', async (g) => {
    await hin(g, 'bodo', G);
    await g.verb('ansehen', 'k8-notes');
    await g.verb('geben', 'ruth', 'k8-notes');
    await g.raetsel('quotes');
  }],
];
const K = [
  ['c_call', async (g) => (await hin(g, 'mara', P)).rede('quast', 'qu_notice')],
  ['C1', async (g) => {
    await (await hin(g, 'mara', F)).spot('register');
    await g.raetsel('receipt');
  }],
  ['C', async (g) => {
    await hin(g, 'mara', G);
    await g.verb('ansehen', 'k8-extract');
    await thema(g, 'ruth', 'ru_hold', 'evidence');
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
  ['E', async (g) => thema(g, 'sommer', 'so_order', 'agenda')],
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
    for (let i = 0; i < 5; i++) for (const k of [B, K, A]) if (k[i]) mix.push(k[i]);
    await spiele(g, [...mix, ...S]);
    await ende(g);
    return 'nur Finger';
  },
};
