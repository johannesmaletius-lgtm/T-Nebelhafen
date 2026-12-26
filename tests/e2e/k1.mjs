// Kapitel 1 im Browser: alle Rätsel, beide Modi, Bedienung, Fenstergrößen.
import { TELEFON, assert, drehen, finger, layout, spiele, until } from './spiel.mjs';

const wege = {
  hafenplatz: { fundbuero: 'tuer_fundbuero', funkwerkstatt: 'weg_funk', hafentor: 'weg_tor', leuchtturm: 'weg_tor' },
  fundbuero: { '*': 'aus_fundbuero' },
  funkwerkstatt: { '*': 'aus_funk' },
  hafentor: { leuchtturm: 'tor', '*': 'weg_platz' },
  leuchtturm: { '*': 'aus_turm' },
};

const loesung = {
  async karte(g, how = 'ziehen') {
    const r = await g.page.locator('.p-karte svg').boundingBox();
    const at = (x, y) => [r.x + (x / 800) * r.width, r.y + (y / 460) * r.height];
    if (how === 'ziehen') {
      await g.page.mouse.move(...at(240, 285));
      await g.page.mouse.down();
      await g.page.mouse.move(...at(420, 230), { steps: 5 });
      await g.falsch(() => g.page.mouse.up());
      await g.page.mouse.down();
      await g.page.mouse.move(...at(473, 187), { steps: 5 });
      await g.page.mouse.up();
    } else if (how === 'tasten') {
      await g.page.focus('.p-karte svg');
      for (let i = 0; i < 8; i++) await g.page.keyboard.press('ArrowUp');
      for (let i = 0; i < 18; i++) await g.page.keyboard.press('ArrowRight');
    } else {
      for (let i = 0; i < 4; i++) await g.page.click('.pfeile button:nth-child(2)');
      for (let i = 0; i < 9; i++) await g.page.click('.pfeile button:nth-child(4)');
    }
  },
  async stempel(g) {
    await g.falsch(() => g.page.click('[data-wahl="nz7"]'));
    await g.page.click('[data-wahl="nz4"]');
  },
  async stecker(g) {
    await g.falsch(() => g.page.click('[data-wahl="z2mond"]'));
    await g.page.click('[data-wahl="z3mond"]');
  },
  async signal(g) {
    if ((await g.state()).mode === 'standard') {
      await g.falsch(() => g.page.click('.geraet .haupt'));
      await drehen(g, 'sender', 'Harbour Office', 'last-of-type');
      await drehen(g, 'tag', 'Friday', 'last-of-type');
      await drehen(g, 'meldung', 'Transfer', 'last-of-type');
    }
    await g.page.click('.geraet .haupt');
  },
  async formular(g) {
    await g.page.click('.p-formular label:has([value="abt2"])');
    await g.page.click('.p-formular label:has([value="zeit"])');
    await g.falsch(() => g.page.click('.p-formular .haupt'));
    await g.page.click('.p-formular label:has([value="abt4"])');
    await g.page.click('.p-formular .haupt');
  },
  async uhren(g) {
    const put = async (b, u) => {
      await g.page.click(`[data-beleg="${b}"]`);
      await g.page.click(`[data-uhr="${u}"]`);
    };
    await put('plan', 'uhr1');
    await put('band', 'uhr2');
    await put('register', 'uhr3');
    await g.falsch(() => g.page.click('.p-uhren > .haupt'));
    for (const u of ['uhr1', 'uhr2']) {
      await g.page.click(`[data-uhr="${u}"]`); // zurück in die Hand
      await g.page.click('.beleg.gewaehlt'); // und ablegen
    }
    await put('band', 'uhr1');
    await put('plan', 'uhr2');
    await g.page.click('.p-uhren > .haupt');
  },
  async rolle(g) {
    await g.falsch(() => g.page.click('.p-rolle .haupt'));
    await drehen(g, 'wochentag', 'THU', 'last-of-type');
    await drehen(g, 'tag', '11', 'last-of-type');
    await g.page.click('.p-rolle .haupt');
  },
  async buch(g) {
    await g.falsch(() => g.page.click('[data-wahl="z2"]'));
    await g.page.click('[data-wahl="z4"]');
  },
};

// ---------------------------------------------------------------- Wege durch das Kapitel
const P = [
  ['p_paket', async (g) => (await g.als('mara')).verb('nehmen', 'paket_bank')],
  ['p_fahrplan', async (g) => (await g.als('mara')).spot('fahrplan')],
  ['P', async (g) => (await g.als('mara')).verb('benutzen', 'telefon')],
];
const A = [
  ['a_etikett', async (g) => (await (await g.bring('paket', 'mara')).als('mara')).verb('oeffnen', 'paket')],
  ['A1', async (g) => {
    await (await g.als('mara')).geh('fundbuero');
    await g.verb('benutzen', 'karte', 'adresskarte');
    await g.raetsel('karte', g.karte);
  }],
  ['a_stempel', async (g) => {
    await (await g.als('bodo')).geh('fundbuero');
    await g.spot('register');
    await g.raetsel('stempel');
  }],
  ['A2', async (g) => {
    await (await g.als('bodo')).geh('fundbuero');
    await g.rede('tidemann', 'tm_stempel');
  }],
];
const funk = async (g) => (await g.als('ada')).geh('funkwerkstatt');
const B = [
  ['b_modul', async (g) => (await funk(g)).verb('ansehen', 'pruefmodul')],
  ['b_blatt', async (g) => (await funk(g)).spot('geraeteblatt')],
  ['B1', async (g) => {
    await (await funk(g)).verb('oeffnen', 'schubladen');
    await g.raetsel('stecker');
  }],
  ['b_kontakte', async (g) => {
    if ((await g.state()).mode !== 'standard') return;
    await (await (await g.als('mara')).geh('hafenplatz')).verb('nehmen', 'fischstand');
    await (await funk(await g.bring('pinzette', 'ada'))).verb('benutzen', 'pruefmodul', 'pinzette');
  }],
  ['b_ein', async (g) => (await funk(await g.bring('steckmodul', 'ada'))).verb('benutzen', 'pruefmodul', 'steckmodul')],
  ['b_kalender', async (g) => (await funk(g)).spot('kalender')],
  ['b_signal', async (g) => {
    await (await funk(g)).verb('benutzen', 'pruefmodul');
    await g.raetsel('signal');
  }],
  ['b_schutz', async (g) => {
    if ((await g.state()).mode !== 'standard') return;
    await (await (await g.als('bodo')).geh('hafenplatz')).verb('nehmen', 'fahrplan');
    await (await (await g.bring('streifen', 'ada')).als('ada')).verb('benutzen', 'leerkassette', 'streifen');
  }],
  ['B2', async (g) => {
    const band = (await g.state()).mode === 'standard' ? 'leerkassette-zu' : 'leerkassette';
    await (await funk(await g.bring(band, 'ada'))).verb('benutzen', 'rekorder', band);
  }],
];
const C = [
  ['c_schild', async (g) => (await (await g.als('bodo')).geh('hafentor')).spot('schild')],
  ['c_schenk', async (g) => (await (await g.als('bodo')).geh('hafentor')).rede('schenk', 'sk_tor')],
];
const FORM = [
  ['c_beleg', async (g) => {
    if ((await g.state()).mode !== 'standard') return;
    await (await (await g.bring('lieferbeleg', 'mara')).als('mara')).geh('fundbuero');
    await g.verb('geben', 'tidemann', 'lieferbeleg');
  }],
  ['C2', async (g) => {
    await (await g.als('bodo')).geh('fundbuero');
    if ((await g.state()).mode === 'standard') {
      await g.rede('tidemann', 'tm_formular');
      await g.raetsel('formular');
    } else await g.rede('tidemann', 'tm_nachweis_kurz');
  }],
];
const D = [
  ['d_zeit', async (g) => (await (await (await g.bring('kassette', 'ada')).als('ada')).geh('hafentor')).verb('geben', 'schenk', 'kassette')],
  ['d_nachweis', async (g) => (await (await (await g.bring('nachweis', 'bodo')).als('bodo')).geh('hafentor')).rede('schenk', 'sk_nachweis')],
  ['e_ankunft', async (g) => g.geh('leuchtturm')],
  ['e_uhren', async (g) => (await g.spot('uhren'), g.raetsel('uhren'))],
  ['e_rolle', async (g) => (await g.spot('rolle'), g.raetsel('rolle'))],
  ['E', async (g) => (await g.spot('buch'), g.raetsel('buch'))],
];
async function ende(g) {
  assert((await g.page.textContent('.epilog h1')) === 'Friday', 'Schlussbild fehlt');
  if (g.foto) await g.shot(`${g.vorn}schluss`);
  await g.page.click('[data-start="titel"]');
  assert(await g.page.locator('[data-start="weiter"]').count(), 'Titel bietet kein Weiterspielen an');
}

export const plan = { nr: 1, wege, loesung, optional: ['a_stempel', 'c_beleg', 'b_kontakte', 'b_schutz'], ende: 'E' };

export const szenarien = {
  async journal_objectives(neu) {
    const g = await neu({ width: 1280, height: 720 });
    await g.start('standard');
    const before = await g.state();
    await g.page.click('[data-tool="notizbuch"]');
    assert((await g.page.textContent('.ziele')).includes('What has changed at the harbour tonight?'), 'Journal lost its investigative objective');
    assert(!(await g.page.textContent('.ziele')).includes('timetable'), 'Journal leaked the exact first action');
    assert(await g.page.locator('.hinweis ol').count() === 0, 'Hint text was visible before requesting it');
    for (const label of ['Small hint', 'Clearer hint', 'Show solution']) {
      await g.page.getByRole('button', { name: label }).first().click();
    }
    assert(await g.page.locator('.hinweis ol li').count() === 3, 'Three explicit hint levels were not available');
    const after = await g.state();
    assert(JSON.stringify(before.flags) === JSON.stringify(after.flags), 'Hints changed puzzle progress');
    assert(after.hints.h_p === 3, 'Hint progression was not saved');
    return 'objective plus three opt-in hint stages';
  },
  // Standard, jede Zeile gelesen und weitergeklickt, Rätsel gezogen, Türen zu Fuß
  async standard(neu) {
    const g = await neu({ width: 1440, height: 900 }, { text: 'klick' });
    g.foto = 'laptop-';
    await g.start('standard');
    await spiele(g, [...P, ...A, ...B, ...C, ...FORM, ...D]);
    await ende(g);
    assert(g.lines > 90, `nur ${g.lines} Zeilen gesehen`);
    return `${g.lines} Zeilen`;
  },
  // Entspannt, umgekehrte Reihenfolge, nach jedem Schritt neu geladen
  async entspannt(neu) {
    const g = await neu({ width: 1280, height: 720 }, { neuLaden: true, wege: 'karte' });
    g.karte = 'tasten';
    await g.start('entspannt');
    await spiele(g, [...P, ...C, ...B, ...A, ...FORM, ...D]);
    await ende(g);
    return `${g.lines} Texte übersprungen`;
  },
  // Standard, verschränkte Reihenfolge, Wechsel nach jedem Schritt, reduzierte Bewegung
  async verschraenkt(neu) {
    const g = await neu({ width: 1024, height: 768 }, { wege: 'schnell' }, { reducedMotion: 'reduce' });
    g.karte = 'knoepfe';
    await g.start('standard');
    await spiele(g, P);
    // Gemächlicher Doppelklick: Der zweite Klick darf nicht durch die Tür zurückführen, die im nächsten Raum dort liegt.
    await (await g.als('ada')).geh('funkwerkstatt');
    const [x, y] = await g.page.evaluate(() => {
      const r = document.querySelector('.layer').getBoundingClientRect();
      return [r.left + r.width * 0.026, r.top + r.height * 0.82];
    });
    await g.act(async () => {
      await g.page.mouse.click(x, y);
      await g.page.waitForSelector('.scene[data-raum="hafenplatz"]');
      await g.page.waitForTimeout(100);
      await g.page.mouse.down({ clickCount: 2 });
      await g.page.mouse.up({ clickCount: 2 });
    });
    await g.page.waitForTimeout(600);
    assert((await g.room()) === 'hafenplatz', 'Doppelklick auf die Tür führt gleich wieder zurück');
    const mix = [];
    for (let i = 0; i < 9; i++) for (const k of [B, C, A]) if (k[i]) mix.push(k[i]);
    await spiele(g, [...mix, ...FORM, ...D]);
    await ende(g);
    return 'reduzierte Bewegung';
  },
  // Abgebrochene Szenen, Speicherplätze, Einstellungen, Hinweise, Tastatur
  async bedienung(neu) {
    const g = await neu({ width: 1280, height: 800 });
    const { page } = g;
    await page.click('[data-start="standard"]');
    await page.waitForSelector('.bubble.an');
    // Mitten im Vorspann neu laden: Stand ist gültig, Vorspann läuft nicht noch einmal.
    await page.reload();
    await page.waitForSelector('#app[data-bereit]');
    await g.start('weiter');
    assert(g.lines === 0, 'Vorspann lief nach dem Neuladen erneut');

    // Laufen abbrechen: neuer Klick zählt, der alte nicht.
    const [tx, ty] = await g.point('telefon');
    await page.click('[data-verb="benutzen"]');
    await page.mouse.click(tx, ty);
    await page.waitForTimeout(250);
    await g.verb('nehmen', 'paket_bank');
    assert(await g.has('p_paket'), 'Klick während des Laufens ging verloren');

    // Szene mit Fortschritt nach der ersten Zeile abbrechen.
    const n = await page.evaluate(() => window.__laeufe);
    const [fx, fy] = await g.point('fahrplan');
    await page.mouse.click(fx, fy);
    await until('Fahrplan', () => page.evaluate((k) => window.__laeufe > k, n));
    await page.waitForSelector('.dokument');
    await page.reload();
    await page.waitForSelector('#app[data-bereit]');
    await g.start('weiter');
    assert((await g.has('p_fahrplan')) && (await g.has('p_klingelt')), 'Abgebrochene Szene hat Fortschritt verloren');

    // Tastatur: Verb, Ziel und Text ohne Maus.
    const tab = async (sel) => {
      for (let i = 0; i < 80; i++) {
        if (await page.evaluate((s) => document.activeElement?.matches(s), sel)) return;
        await page.keyboard.press('Tab');
      }
      throw new Error(`${sel} ist mit Tab nicht erreichbar`);
    };
    await tab('[data-verb="benutzen"]');
    await page.keyboard.press('Enter');
    for (const id of ['gully', 'weg_funk', 'weg_tor']) await page.focus(`[data-ziel="${id}"]`);
    await tab('[data-ziel="telefon"]');
    assert((await page.textContent('.satz')) === 'Use: Telephone box', 'Satzzeile stimmt nicht');
    await g.act(() => page.keyboard.press('Enter'));
    assert(await g.has('P'), 'Telefon ging per Tastatur nicht');

    // Speicherplatz schreiben, weiterspielen, laden.
    await page.click('[data-tool="menue"]');
    await g.shot('menue');
    g.problems.push(...(await layout(page)));
    await page.click('[data-speichern="1"]');
    await page.click('.wahl [aria-pressed="false"]:has-text("Large")');
    await page.keyboard.press('Escape');
    const saved = JSON.stringify(await g.state('1'));
    await g.verb('oeffnen', 'paket');
    assert(await g.has('a_etikett'), 'Paket ging nicht auf');
    await page.click('[data-tool="menue"]');
    assert(await page.locator('.wahl [aria-pressed="true"]:has-text("Large")').count(), 'Einstellung nicht gemerkt');
    await g.act(() => page.click('[data-laden="1"]'));
    assert(JSON.stringify(await g.state()) === saved, 'Laden stellt nicht denselben Stand her');
    assert(await page.evaluate(() => JSON.parse(localStorage.getItem('nebelhafen.optionen')).text === 'gross'), 'Einstellung verloren');

    // Moduswechsel mitten im Spiel behält den Fortschritt.
    await page.click('[data-tool="menue"]');
    await page.click('.wahl button:has-text("Relaxed")');
    await page.keyboard.press('Escape');
    assert((await g.state()).mode === 'entspannt' && (await g.has('P')), 'Moduswechsel hat Fortschritt verloren');

    // Notizbuch beim Gehen: Die Handlung wartet nicht heimlich dahinter.
    const [bx, by] = await g.point('bank');
    const runs = await page.evaluate(() => window.__laeufe);
    await page.mouse.click(bx, by);
    await page.click('[data-tool="notizbuch"]');
    await page.waitForTimeout(3500);
    assert((await page.evaluate(() => window.__laeufe)) === runs, 'Handlung lief hinter dem Notizbuch weiter');
    await page.keyboard.press('Escape');

    // Rückfrage lässt sich mit Esc verneinen, Einstellungen behalten den Fokus.
    await page.click('[data-tool="menue"]');
    await page.click('[data-menue="neu"]');
    await page.keyboard.press('Escape');
    assert((await page.locator('.menue').count()) === 1, 'Esc bricht die Rückfrage nicht ab');
    await page.focus('.wahl button:has-text("Always")');
    await page.keyboard.press('Enter');
    assert((await page.evaluate(() => document.activeElement?.textContent)) === 'Always', 'Fokus geht nach einer Einstellung verloren');
    await page.click('.wahl button:has-text("Off")');
    await page.keyboard.press('Escape');

    // Rätsel per Tastatur: Doppeltes Enter löst nur einmal, danach steht der Fokus wieder am Ziel.
    await g.als('ada');
    await g.spot('pruefmodul');
    await g.spot('geraeteblatt');
    await page.focus('[data-verb="oeffnen"]');
    await page.keyboard.press('Enter');
    await page.focus('[data-ziel="schubladen"]');
    await g.act(() => page.keyboard.press('Enter'));
    await page.focus('[data-wahl="z3mond"]');
    await g.act(async () => {
      await page.keyboard.press('Enter');
      await page.keyboard.press('Enter');
    });
    assert(await g.has('B1'), 'Rätsel ging per Tastatur nicht');
    assert((await page.evaluate(() => document.activeElement?.getAttribute('data-ziel'))) === 'schubladen', 'Fokus kehrt nach dem Rätsel nicht zurück');

    // Fokus auf ein halb abgeschnittenes Ziel verschiebt das Bild nicht.
    for (const id of ['oszilloskop', 'kiste_funk', 'aus_funk']) await page.focus(`[data-ziel="${id}"]`);
    await g.settle();

    // Hinweise kommen einzeln.
    await page.click('[data-tool="notizbuch"]');
    for (let i = 1; i <= 3; i++) {
      await page.click('[data-hinweis="h_a1"] button');
      assert((await page.locator('[data-hinweis="h_a1"] li').count()) === i, `Hinweisstufe ${i} fehlt`);
    }
    assert((await page.locator('[data-hinweis="h_a1"] button').count()) === 0, 'Vierte Hinweisstufe');
    await g.shot('notizbuch');
    await page.keyboard.press('Escape');

    // Kaputter Spielstand: Titel statt Absturz.
    await page.evaluate(() => localStorage.setItem('nebelhafen.auto', '{"format":"nebelhafen-save","version":1'));
    await page.reload();
    await page.waitForSelector('#app[data-bereit]');
    assert((await page.locator('[data-start="weiter"]').count()) === 0, 'Kaputter Stand wird angeboten');
    return 'Tastatur, Abbruch, Speichern';
  },
  // Telefon hochkant, nur mit dem Finger: wischen, halten, tippen, ganzes Kapitel, zwischendurch gedreht
  async handy(neu) {
    const g = await neu(...TELEFON);
    const { page } = g;
    await finger(g);
    g.karte = 'knoepfe';
    g.foto = 'handy-';
    await g.shot('handy-titel');
    await g.start('standard');
    await until('Bedienhinweis', () => page.evaluate(() => document.querySelector('.toast.an')?.textContent.includes('Long press')));
    await page.waitForTimeout(700);
    await g.shot('handy-start');
    const scene = await page.locator('.scene').boundingBox();
    assert(scene.width === 390 && scene.height >= 300, `Szene hochkant nur ${scene.width}×${scene.height}`);
    for (const p of await layout(page)) g.problems.push(`Handy: ${p}`);
    const small = await page.evaluate(() => [...document.querySelectorAll('.hud button')].filter((b) => b.checkVisibility({ visibilityProperty: true }) && b.getBoundingClientRect().height < 40).map((b) => b.textContent));
    assert(!small.length, `Zu flach für den Finger: ${small.join(', ')}`);

    // Tippflächen liegen auf ihrem Bild, auch nachdem das Telefon die Seite verschoben hat (iOS nach Tastatur und Adressleiste).
    await page.evaluate(() => { document.body.append(Object.assign(document.createElement('i'), { id: 'schub', style: 'display:block;height:160vh' })); document.documentElement.scrollTop = document.body.scrollTop = 50; });
    await page.waitForTimeout(300);
    const schub = await page.evaluate(() => [scrollY, document.body.scrollTop, document.querySelector('#app').getBoundingClientRect().top, getComputedStyle(document.querySelector('#app')).position]);
    assert(schub.slice(0, 3).every((n) => n === 0) && schub[3] !== 'fixed', `Seite bleibt verschoben: ${schub}`);
    for (const v of ['ansehen', 'nehmen', 'benutzen', 'reden', 'oeffnen', 'geben']) {
      const [x, y] = await page.evaluate((id) => { const r = document.createRange(); r.selectNodeContents(document.querySelector(`[data-verb="${id}"]`)); const b = r.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; }, v);
      await page.touchscreen.tap(x, y);
      assert((await page.getAttribute(`[data-verb="${v}"]`, 'aria-pressed')) === 'true', `Tipp auf „${v}“ trifft daneben`);
    }
    await page.tap('[data-verb="geben"]');
    await page.evaluate(() => document.querySelector('#schub').remove());

    // Wischen zeigt mehr vom Platz, ohne dass jemand losläuft oder etwas ausgelöst wird.
    const look = () => page.evaluate(() => document.querySelector('.layer').style.transform);
    const before = [await look(), JSON.stringify(await g.state()), await page.evaluate(() => window.__laeufe)];
    await g.wisch(160);
    await page.waitForTimeout(400);
    assert((await look()) !== before[0], 'Wischen bewegt das Bild nicht');
    assert(JSON.stringify(await g.state()) === before[1] && (await page.evaluate(() => window.__laeufe)) === before[2], 'Wischen hat etwas ausgelöst');

    // A slow swipe must not inspect the timetable, even if the finger pauses
    // longer than the long-press threshold before moving (slow devices).
    const [sx, sy] = await g.point('fahrplan');
    const beforeSlow = [JSON.stringify(await g.state()), await page.evaluate(() => window.__laeufe)];
    const swipeX = sx > scene.width / 2 ? -100 : 100;
    const touch = (type, x) => g.finger.send('Input.dispatchTouchEvent', {
      type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: sy }],
    });
    await touch('touchStart', sx);
    await page.waitForTimeout(620);
    for (let i = 1; i <= 5; i++) await touch('touchMove', sx + swipeX * i / 5);
    await touch('touchEnd', sx + swipeX);
    await page.waitForTimeout(1800);
    assert(JSON.stringify(await g.state()) === beforeSlow[0] &&
      (await page.evaluate(() => window.__laeufe)) === beforeSlow[1] &&
      !(await page.locator('.dokument').count()), 'Ein langsamer Wisch hat den Fahrplan geöffnet');

    // Halten sieht an, statt zu reden.
    const [bx, by] = await g.point('bodo');
    await g.act(() => g.halten(bx, by)).catch((e) => { throw new Error(`Halten: ${e.message}`); });
    assert((await page.locator('.themen:not([hidden])').count()) === 0, 'Halten hat ein Gespräch begonnen');

    // Knapp neben ein kleines Ding getippt zählt trotzdem.
    await g.insBild('zettel');
    const r = await page.locator('.spot[data-ziel="zettel"]').boundingBox();
    await g.act(() => page.touchscreen.tap(r.x - 4, r.y + r.height / 2)).catch((e) => { throw new Error(`Knapp daneben: ${e.message}`); });
    await page.tap('[data-tool="notizbuch"]');
    assert((await page.textContent('.gesagt')).includes('In ballpoint pen'), `Tipp neben den Zettel ergab: ${(await page.textContent('.gesagt')).slice(-120)}`);
    await page.tap('[data-zu]');

    // Lizenzen öffnen im Spiel, ohne neues Fenster.
    await page.tap('[data-tool="menue"]');
    await page.tap('[data-menue="lizenzen"]');
    await until('Lizenztext', async () => ((await page.textContent('.lizenz').catch(() => '')) ?? '').includes('Phaser'));
    await page.tap('[data-zu]');

    await spiele(g, [...P, ...A, ...B]);
    await page.setViewportSize({ width: 844, height: 390 });
    await page.waitForTimeout(200);
    await g.shot('handy-quer');
    for (const p of await layout(page)) g.problems.push(`Quer: ${p}`);
    await spiele(g, C);
    await page.setViewportSize({ width: 390, height: 664 });
    await spiele(g, [...FORM, ...D]);
    await ende(g);
    return 'nur Finger, einmal gedreht';
  },
  // Gängige Fenstergrößen, vom iPad bis zum flachen Telefon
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
  for (const [w, h] of sizes) {
    await page.setViewportSize({ width: w, height: h });
    await check('Titel', w, h);
  }
  await g.start('standard');
  await spiele(g, P);
  if (big) {
    await page.click('[data-tool="menue"]');
    await page.click('.wahl button:has-text("Large")');
    await page.keyboard.press('Escape');
  }
  for (const [w, h] of sizes) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(150);
    await check(big ? 'große Schrift' : 'Szene', w, h);
    if (!big) await g.shot(`fenster-${w}x${h}`);
    for (const id of ['fahrplan', 'telefon', 'weg_tor', 'weg_funk']) await g.point(id).catch((e) => g.problems.push(`${w}×${h}: ${e.message}`));
    // Im Gespräch bleibt das Bild stehen.
    const rect = () => page.evaluate(() => JSON.stringify(document.querySelector('.scene').getBoundingClientRect()));
    const before = await rect();
    await g.verb('reden', 'bodo');
    await check('Gespräch', w, h);
    if ((await rect()) !== before) g.problems.push(`${w}×${h}: Szene springt beim Gespräch`);
    await page.click('[data-thema="ende"]');
    for (const t of ['notizbuch', 'wege', 'menue']) {
      await page.click(`[data-tool="${t}"]`);
      await check(t, w, h);
      await page.keyboard.press('Escape');
    }
  }
  return `${sizes.length} Größen${big ? ', große Schrift' : ''}`;
}
