// Kapitel 6 im Browser: alle Rätsel mit je einer falschen Antwort, das zerrissene Protokoll in zwei Reihenfolgen, beide Modi, Telefon.
import { TELEFON, assert, finger, layout, spiele, until } from './spiel.mjs';

const wege = {
  funkwerkstatt: { 'k6-flat': 'treppe_hoch', 'k6-relay': 'weg_relais', '*': 'aus_funk' },
  'k6-flat': { '*': 'aus_wohnung' },
  'k6-relay': { '*': 'aus_relais' },
  'k2-foyer': { 'k5-uhrenboden': 'treppe', '*': 'aus_foyer' },
  'k5-uhrenboden': { '*': 'treppe_ab' },
};
const senden = (g) => g.page.click('[data-senden]');
const leicht = async (g) => (await g.state()).mode === 'entspannt';

/** Dreht mit einem Knopf, bis die Anzeige stimmt. */
const bis = async (g, knopf, lesen, ziel) => {
  for (let i = 0; i < 8; i++) {
    if ((await lesen()) === ziel) return;
    await g.page.click(knopf);
  }
  throw new Error(`${knopf} erreicht ${ziel} nicht`);
};

const loesung = {
  async abtest(g) {
    assert(!(await g.page.locator('[data-antwort]').first().isVisible()), 'Frage steht schon vor dem Versuch da');
    await g.page.click('[data-test]');
    await g.falsch(() => g.page.click('[data-test]'));
    await g.page.click('[data-quelle="manual"]');
    await g.page.click('[data-test]');
    const zettel = await g.page.$$eval('[data-zettel]', (l) => l.map((e) => e.textContent));
    assert(zettel.every((t) => t.includes('Received: WED 12:00')), 'Empfangszeit hat sich verändert');
    assert(zettel[0].includes('Header: WED') && zettel[1].includes('Header: FRI'), 'Kopfzeile stimmt nicht');
    if (g.foto) await g.shot(`${g.vorn}raetsel-abtest-fertig`);
    for (const p of await layout(g.page)) g.problems.push(`abtest mit beiden Zetteln: ${p}`);
    await g.falsch(() => g.page.click('[data-antwort="uhr"]'));
    await g.page.click('[data-antwort="kopf"]');
  },
  async register(g) {
    const steht = (id) => () => g.page.textContent(`[data-anzeige="${id}"]`);
    await g.falsch(() => senden(g));
    await bis(g, '[data-dreh="quelle+"]', steht('quelle'), 'MANUAL');
    await bis(g, '[data-dreh="schicht+"]', steht('schicht'), 'LATE');
    await bis(g, '[data-dreh="kopf-"]', steht('kopf'), 'FRI');
    await senden(g);
  },
  async folge(g) {
    const liste = () => g.page.$$eval('.kit-line li', (l) => l.map((e) => e.dataset.id));
    await g.falsch(() => senden(g));
    const ziel = ['signal', 'faehre', 'eintrag', 'toruhr', 'zettel'];
    for (let i = 0; i < 5; i++) for (let k = (await liste()).indexOf(ziel[i]); k > i; k--) await g.page.click(`[data-id="${ziel[i]}"] [data-zug="-1"]`);
    assert((await liste()).join() === ziel.join(), 'Karten lassen sich nicht ordnen');
    await senden(g);
  },
  async uhren(g) {
    const steht = (id) => () => g.page.getAttribute(`[data-uhr="${id}"]`, 'data-wert');
    await g.falsch(() => senden(g));
    for (const [id, t] of [['u2420', '00:20'], ['u2510', '01:10'], ['u2820', '04:20']]) await bis(g, `[data-stell="${id}-"]`, steht(id), t);
    await senden(g);
  },
  async schilder(g) {
    const leg = async (karte, platz) => {
      await g.page.click(`[data-karte="${karte}"]`);
      await g.page.click(`[data-platz="${platz}"]`);
    };
    for (const [k, p] of [['neu', 'rahmen'], ['alt', 'bank'], ['sam', 'haken']]) if ((await g.page.getAttribute(`[data-platz="${p}"]`, 'data-wert')) !== k) await leg(k, p);
    await g.falsch(() => senden(g));
    await leg('r11', 'haken');
    await senden(g);
  },
  async vermerk(g) {
    const steht = (id) => () => g.page.getAttribute(`[data-zeile="${id}"]`, 'data-wert');
    await g.falsch(() => senden(g));
    for (const [id, x] of [['steht', 'anzeige'], ['geaendert', 'hand'], ['weiter', 'akten']]) await bis(g, `[data-zeile="${id}"]`, steht(id), x);
    if (g.foto) await g.shot(`${g.vorn}raetsel-vermerk-fertig`);
    await senden(g);
  },
};

// ---------------------------------------------------------------- Wege durch das Kapitel
const hin = async (g, who, room) => {
  await (await g.als(who)).geh(room);
  // Jeder Raum einmal als Bild, damit man die Ziele prüfen kann.
  if (g.foto && !(g.raeume ??= new Set()).has(room)) {
    g.raeume.add(room);
    await g.page.waitForTimeout(700);
    await g.shot(`${g.vorn}raum-${room}`);
  }
  return g;
};
const bild = async (g, name) => {
  if (g.foto) await g.shot(`${g.vorn}${name}`);
};
/** Wie g.verb, macht aber mit g.foto ein Bild, solange die erste Blase oder das Schriftstück zu sehen ist. */
const mitBild = async (g, name, verb, id, item) => {
  if (!g.foto) return g.verb(verb, id, item);
  if (verb !== 'benutzen' || !item) await g.page.click(`[data-verb="${verb}"]`);
  if (item) await g.page.click(`[data-item="${item}"]`);
  const spot = await g.page.locator(`.spot[data-ziel="${id}"]`).count();
  const wo = spot ? await g.point(id) : null;
  await g.act(async () => {
    await (wo ? g.page.mouse.click(...wo) : g.page.click(`[data-item="${id}"]`));
    await g.page.waitForSelector('.bubble.an, .dokument');
    await g.page.waitForTimeout(300);
    await bild(g, name);
  });
};
/** Ein kluger Fehlversuch: Es kommt eine Antwort, aber kein Fortschritt und kein Verlust. */
const ohneWirkung = async (g, tun) => {
  const was = async () => {
    const s = await g.state();
    return JSON.stringify([Object.keys(s.flags).filter((f) => !f.startsWith('~')).sort(), s.inv]);
  };
  const vor = await was();
  const zeilen = g.lines;
  await tun();
  assert(g.lines > zeilen, 'Auf den Versuch kommt keine Antwort');
  assert((await was()) === vor, 'Ein Fehlversuch hat etwas verändert');
};
const P = [
  ['p_adresse', async (g) => (await hin(g, 'bodo', 'funkwerkstatt')).spot('wandkarte')],
  ['P', async (g) => (await hin(g, 'mara', 'k6-flat')).rede('edda', 'ed_start')],
];
const A = [
  ['a_zeit', async (g) => (await hin(g, 'ada', 'funkwerkstatt')).spot('radio')],
  ['a_bank', async (g) => (await hin(g, 'ada', 'k6-flat')).rede('edda', 'ed_bank')],
  ['A', async (g) => {
    await hin(g, 'ada', 'k6-flat');
    if (g.lesen) await g.spot('handbuch');
    await g.spot('pruefbank');
    await g.raetsel('abtest');
  }],
];
const B = [
  ['b_fach', async (g) => {
    await hin(g, 'bodo', 'k6-relay');
    if (g.lesen) for (const id of ['mappe', 'codetafel', 'wahlkasten']) await g.spot(id);
    await g.spot('schrank_r');
    await g.raetsel('register');
  }],
  ['b_haelfte', async (g) => {
    await hin(g, 'bodo', 'k6-relay');
    if (g.lesen) for (const id of ['papierstapel', 'kranbild', 'thermos']) await g.spot(id);
    // Entspannt genügt Ansehen, sonst muss man zugreifen.
    if (await leicht(g)) await g.spot('papierstapel');
    else await mitBild(g, 'stapel', 'nehmen', 'papierstapel');
    assert((await g.state()).inv.bodo.includes('k6-haelfte'), 'Die Hälfte liegt nicht im Inventar');
    await bild(g, 'haelfte');
  }],
  ['b_tee', async (g) => {
    await hin(g, 'bodo', 'k6-relay');
    if (!(await leicht(g))) {
      await ohneWirkung(g, () => mitBild(g, 'kanne-zu', 'benutzen', 'thermos', 'k6-haelfte'));
      if (g.lesen) for (const id of ['fenster_r', 'wahlkasten', 'schreiber']) await ohneWirkung(g, () => g.verb('benutzen', id, 'k6-haelfte'));
      await g.verb('oeffnen', 'thermos');
      assert(await g.has('b_kanne'), 'Die Kanne ist nicht offen');
    }
    await mitBild(g, 'tee', 'benutzen', 'thermos', 'k6-haelfte');
    if (g.foto) await mitBild(g, 'oben', 'ansehen', 'k6-haelfte');
  }],
  ['b_ganz', async (g) => {
    await g.als('bodo');
    await mitBild(g, 'zusammen', 'benutzen', 'k6-protokoll', 'k6-haelfte');
    const inv = (await g.state()).inv.bodo;
    assert(inv.includes('k6-protokoll') && !inv.includes('k6-haelfte'), 'Die Hälften sind nicht ein Blatt');
    if (g.foto) await mitBild(g, 'ganz', 'ansehen', 'k6-protokoll');
  }],
  ['B', async (g) => {
    await (await hin(g, 'mara', 'k6-relay')).spot('schreiber');
    await g.raetsel('folge');
  }],
];
/** Dieselben Schritte andersherum: erst zusammenfügen, dann Tee auf das ganze Blatt. */
const B_ANDERS = [
  ...B.slice(0, 2),
  ['b_passt', async (g) => {
    await g.als('bodo');
    await g.verb('benutzen', 'k6-haelfte', 'k6-protokoll');
    assert(!(await g.has('b_ganz')), 'Das Blatt ist ohne Tee schon lesbar');
  }],
  ['b_ganz', async (g) => {
    await hin(g, 'bodo', 'k6-relay');
    if (!(await leicht(g))) await g.verb('oeffnen', 'thermos');
    await g.verb('benutzen', 'thermos', 'k6-protokoll');
  }],
  B[B.length - 1],
];
const C = [
  ['c_vermerk', async (g) => (await hin(g, 'bodo', 'k6-flat')).rede('edda', 'ed_vermerk')],
  ['c_zettel', async (g) => (await hin(g, 'bodo', 'k2-foyer')).verb('geben', 'rux', 'k6-vermerk')],
  ['c_schein', async (g) => (await hin(g, 'bodo', 'k2-foyer')).rede('rux', 'rx_nachweis')],
  ['c_uhr', async (g) => {
    await hin(g, 'ada', 'k2-foyer');
    if (g.lesen) await g.spot('hausplan');
    await g.verb('reden', 'rux');
    await g.act(() => g.page.click('[data-thema="rx_buch"]'));
    await g.raetsel('uhren');
  }],
  ['C', async (g) => {
    await hin(g, 'mara', 'k5-uhrenboden');
    if (g.lesen) for (const id of ['werktafel', 'uhrwerk', 'werkbank', 'blaetter']) await g.spot(id);
    await g.spot('schilder');
    await g.raetsel('schilder');
  }],
];
const S = [
  ['S', async (g) => (await hin(g, 'mara', 'k6-flat')).rede('edda', 'ed_befund')],
  ['E', async (g) => {
    await (await hin(g, 'bodo', 'k6-flat')).spot('schreibtisch');
    await g.raetsel('vermerk');
  }],
];
async function ende(g) {
  assert((await g.page.textContent('.epilog h1')) === '28:20 is 4:20', 'Schlussbild fehlt');
  assert((await g.page.textContent('.epilog .unter')).includes('Chapter 7'), 'Ausblick fehlt');
  if (g.foto) await g.shot(`${g.vorn}schluss`);
  await g.page.click('[data-start="umsehen"]');
  await g.rede('edda', 'ed_ende');
}

export const plan = { nr: 6, wege, loesung, ende: 'E' };

export const szenarien = {
  // Standard, jede Zeile gelesen und weitergeklickt, alle Schriftstücke, Türen zu Fuß
  async standard(neu) {
    const g = await neu({ width: 1440, height: 900 }, { text: 'klick' });
    g.foto = 'k6-laptop-';
    g.lesen = true;
    await g.start('standard');
    await hin(g, 'mara', 'funkwerkstatt');
    // Vor der Karte ist die Treppe zu.
    await g.spot('treppe_hoch');
    assert((await g.room()) === 'funkwerkstatt', 'Treppe ist zu früh offen');
    await spiele(g, P);
    // Edda spricht durch die Küchentür. Ihr Text muss dort stehen und ganz zu sehen sein.
    const [x, y] = await g.point('edda');
    await g.act(async () => {
      await g.page.mouse.click(x, y);
      await g.page.waitForSelector('.bubble.an');
      await g.shot('k6-laptop-edda-spricht');
    });
    await g.shot('k6-laptop-edda-themen');
    for (const t of ['ed_frage', 'ed_relais', 'ed_mantel', 'ed_ruhe']) await g.rede('edda', t);
    await spiele(g, [...A, ...B]);
    await hin(g, 'ada', 'k6-flat');
    for (const t of ['ed_kaputt', 'ed_stempel']) await g.rede('edda', t);
    await hin(g, 'mara', 'k2-foyer');
    for (const t of ['rx_treppe', 'rx_schritte', 'rx_schicht']) await g.rede('rux', t);
    await spiele(g, [...C, ...S]);
    await ende(g);
    assert(g.lines > 130, `nur ${g.lines} Zeilen gesehen`);
    return `${g.lines} Zeilen`;
  },
  // Entspannt, Rathaus zuerst, über die Karte, nach jedem Schritt neu geladen
  async entspannt(neu) {
    const g = await neu({ width: 1280, height: 720 }, { neuLaden: true, wege: 'karte' });
    await g.start('entspannt');
    assert(await leicht(g), 'Modus stimmt nicht');
    await spiele(g, [...P, ...C, ...B_ANDERS, ...A, ...S]);
    await ende(g);
    return `${g.lines} Texte übersprungen`;
  },
  // Telefon hochkant, nur mit dem Finger, ganzes Kapitel, zwischendurch quer gedreht
  async handy(neu) {
    const g = await neu(...TELEFON);
    const { page } = g;
    await finger(g);
    g.foto = 'k6-handy-';
    await g.start('standard');
    for (const p of await layout(page)) g.problems.push(`Handy: ${p}`);
    // Das zerrissene Blatt im hohen Fenster, der Rest im kleinen mit Adressleiste.
    await page.setViewportSize({ width: 390, height: 844 });
    await until('hohes Fenster', () => page.evaluate(() => innerHeight === 844));
    for (const p of await layout(page)) g.problems.push(`Hoch: ${p}`);
    await spiele(g, [...P, ...B]);
    await page.setViewportSize({ width: 844, height: 390 });
    await page.waitForTimeout(200);
    await g.shot('k6-handy-quer');
    for (const p of await layout(page)) g.problems.push(`Quer: ${p}`);
    await spiele(g, A);
    await page.setViewportSize({ width: 390, height: 664 });
    await spiele(g, [...C, ...S]);
    await ende(g);
    return 'nur Finger, einmal gedreht';
  },
};
