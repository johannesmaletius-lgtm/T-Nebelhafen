// Shared by chapters 9 and 10: the same rooms, the same window sizes, the same helpers.
import { layout, spiele } from './spiel.mjs';

export const hin = async (g, who, room) => (await g.als(who)).geh(room);
export const leicht = async (g) => (await g.state()).mode === 'entspannt';
/** match(): pick a card, then its place. */
export async function legen(g, paare) {
  for (const [platz, karte] of Object.entries(paare)) {
    if ((await g.page.getAttribute(`[data-platz="${platz}"]`, 'data-wert')) === karte) continue;
    await g.page.click(`[data-karte="${karte}"]`);
    await g.page.click(`[data-platz="${platz}"]`);
  }
}
/** lines(): tap a line until it shows the value. */
export async function zeilen(g, werte) {
  for (const [zeile, wert] of Object.entries(werte)) {
    for (let i = 0; i < 6 && (await g.page.getAttribute(`[data-zeile="${zeile}"]`, 'data-wert')) !== wert; i++) await g.page.click(`[data-zeile="${zeile}"]`);
  }
}
export const senden = (g) => g.page.click('.raetsel [data-senden]');

const GROESSEN = [[1280, 720], [1440, 900], [1920, 1080], [2560, 1440], [1180, 820], [1024, 768], [820, 1180], [844, 390], [390, 844], [390, 664]];
export async function gross(g) {
  await g.page.click('[data-tool="menue"]');
  await g.page.locator('.wahl button', { hasText: /^(Groß|Large)$/ }).click();
  await g.page.keyboard.press('Escape');
}
export async function fenster(neu, big, wege) {
  const g = await neu({ width: 1280, height: 720 });
  const { page } = g;
  const check = async (where, w, h) => {
    for (const p of await layout(page)) g.problems.push(`${w}×${h} ${where}: ${p}`);
  };
  await g.start('standard');
  if (big) await gross(g);
  const orte = Object.keys(wege);
  for (const [w, h] of GROESSEN) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(150);
    for (const ort of orte) {
      if ((await g.room()) !== ort) {
        await page.click('[data-tool="wege"]');
        await g.act(() => page.click(`[data-ort="${ort}"]`));
        // Klickflächen folgen der Kamera erst mit dem nächsten Bild. Unter Last dauert das länger, als die Prüfung wartet.
        await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(ok)))));
      }
      await check(ort, w, h);
      const ziele = await page.$$eval('.spot:not(.figur)', (l) => l.map((e) => e.dataset.ziel));
      for (const id of ziele) await g.point(id).catch((e) => g.problems.push(`${w}×${h} ${ort}: ${e.message}`));
    }
    // Zurück, damit der nächste Durchgang wieder vorn beginnt. Im Gespräch bleibt das Bild stehen.
    if ((await g.room()) !== 'k5-ratssaal') {
      await page.click('[data-tool="wege"]');
      await g.act(() => page.click('[data-ort="k5-ratssaal"]'));
    }
    const rect = () => page.evaluate(() => JSON.stringify(document.querySelector('.scene').getBoundingClientRect()));
    const before = await rect();
    await g.verb('reden', 'rux');
    await check('Gespräch', w, h);
    if ((await rect()) !== before) g.problems.push(`${w}×${h}: Szene springt beim Gespräch`);
    await page.click('[data-thema="ende"]');
    for (const t of ['notizbuch', 'wege', 'menue']) {
      await page.click(`[data-tool="${t}"]`);
      await check(t, w, h);
      await page.keyboard.press('Escape');
    }
  }
  return `${GROESSEN.length} Größen, ${orte.length} Räume${big ? ', große Schrift' : ''}`;
}
export async function ansichten(neu, big, schritte, name) {
  const g = await neu({ width: 1280, height: 720 }, { wege: 'karte' });
  const { page } = g;
  let n = 0;
  // Was oben aus dem Fenster ragt, lässt sich nicht heranrollen.
  const oben = () => page.evaluate(() => Math.round(document.querySelector('.overlay').getBoundingClientRect().top - document.querySelector('.raetsel h2').getBoundingClientRect().top - document.querySelector('.overlay').scrollTop));
  /** Prüft die offene Ansicht in allen Größen und löst sie dann in der ursprünglichen. */
  const alt = g.raetsel.bind(g);
  g.raetsel = async (id, how) => {
    await page.waitForSelector(`.raetsel[data-panel="${id}"]`);
    n++;
    for (const [w, h] of GROESSEN) {
      await page.setViewportSize({ width: w, height: h });
      await page.waitForTimeout(60);
      for (const p of await layout(page)) g.problems.push(`${w}×${h} ${id}: ${p}`);
      if ((await oben()) > 0) g.problems.push(`${w}×${h} ${id}: Überschrift ist oben abgeschnitten`);
      if (!big && ((w === 390 && h === 664) || w === 1440)) await g.shot(`${name}-${id}-${w}`);
    }
    await page.setViewportSize({ width: 1280, height: 720 });
    return alt(id, how);
  };
  await g.start('standard');
  if (big) await gross(g);
  await spiele(g, schritte);
  return `${n} Ansichten × ${GROESSEN.length} Größen${big ? ', große Schrift' : ''}`;
}
