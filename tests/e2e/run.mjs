// Browserprüfung am fertigen Build: echte Klicks, kein Eingriff in den Spielstand.
// Aufruf: npm run build && npm run e2e [-- k2 | standard | k2:standard …]
import { readdirSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { chromium } from 'playwright';
import { Spiel, server } from './spiel.mjs';

// Jede Datei k1.mjs, k2.mjs, … liefert { plan, szenarien }.
const files = readdirSync(new URL('.', import.meta.url)).filter((f) => /^k\d+\.mjs$/.test(f)).sort();
const pick = process.argv.slice(2);
const laeufe = [];
for (const f of files) {
  const { plan, szenarien } = await import(`./${f}`);
  for (const [n, run] of Object.entries(szenarien)) {
    const name = `k${plan.nr}:${n}`;
    if (!pick.length || pick.some((p) => p === n || p === name || p === `k${plan.nr}`)) laeufe.push([name, run, plan]);
  }
}

const browser = await chromium.launch(process.env.CHROMIUM_EXECUTABLE ? { executablePath: process.env.CHROMIUM_EXECUTABLE, args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } : {});
let failed = 0;
const eins = async ([name, run, plan]) => {
  const t = Date.now();
  let g;
  const offen = [];
  const neu = async (viewport, opts, ctx = {}) => {
    const context = await browser.newContext({ viewport, ...ctx });
    offen.push(context);
    context.setDefaultTimeout(15000);
    return (g = await new Spiel(await context.newPage(), name.replace(':', '-'), plan, opts).open());
  };
  let note = '';
  const problems = [];
  try {
    note = await run(neu);
  } catch (e) {
    problems.push(e.message.split('\n').slice(0, 4).join(' '));
    await g?.shot(`fehler-${name.replace(':', '-')}`).catch(() => {});
  }
  problems.push(...new Set(g?.problems ?? []));
  // Ein offenes Spiel rechnet weiter und bremst alle folgenden Läufe aus.
  await Promise.all(offen.map((c) => c.close().catch(() => {})));
  if (problems.length) failed++;
  console.log(`${problems.length ? 'FEHLER' : 'ok    '} ${name} (${((Date.now() - t) / 1000).toFixed(0)} s) ${note}`);
  for (const p of problems) console.log(`       ${p}`);
};
// Ohne Grafikkarte rechnet jeder Browser auf der CPU. Zu viele zugleich, und die Figuren laufen in Zeitlupe.
const specified = Number(process.env.E2E_WORKERS || 0);
const plaetze = specified > 0 ? Math.max(1, Math.min(laeufe.length, Math.floor(specified))) : Math.max(1, availableParallelism() - 1);
await Promise.all(Array.from({ length: plaetze }, async () => {
  for (let l = laeufe.shift(); l; l = laeufe.shift()) await eins(l);
}));
await browser.close();
server.close();
process.exit(failed ? 1 : 0);
