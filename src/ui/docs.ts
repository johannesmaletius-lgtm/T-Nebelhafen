// Schriftstücke, die groß lesbar sein müssen. Text ist echter Text, kein Bild.
export type Stamp = { shape: 'oval' | 'eckig'; rim: 'doppelt' | 'gestrichelt' | 'einfach'; code: string };

export function stamp({ shape, rim, code }: Stamp): string {
  const s = 'fill="none" stroke="currentColor" stroke-width="3"';
  const dash = rim === 'gestrichelt' ? ' stroke-dasharray="7 6"' : '';
  const outer = shape === 'oval' ? `<ellipse cx="60" cy="38" rx="55" ry="33" ${s}${dash}/>` : `<rect x="6" y="8" width="108" height="60" ${s}${dash}/>`;
  const inner = rim === 'doppelt' ? `<ellipse cx="60" cy="38" rx="47" ry="26" ${s} />` : '';
  const label = `Stamp: ${{ oval: 'oval', eckig: 'rectangular' }[shape]}, ${{ doppelt: 'double', gestrichelt: 'dashed', einfach: 'single' }[rim]} rim, code ${code}`;
  return `<svg class="stempel" viewBox="0 0 120 76" role="img" aria-label="${label}">${outer}${inner}<text x="60" y="47" text-anchor="middle" font-size="26" font-weight="700" fill="currentColor">${code}</text></svg>`;
}
export const STAMPS = {
  nz4: { shape: 'oval', rim: 'doppelt', code: 'NZ 4' },
  nz7: { shape: 'oval', rim: 'gestrichelt', code: 'NZ 7' },
  fb2: { shape: 'eckig', rim: 'einfach', code: 'FB 2' },
} as const satisfies Record<string, Stamp>;

/** k = kurz, l = lang */
export function pulses(p: string): string {
  const name = (c: string) => (c === 'k' ? 'short' : c === 'l' ? 'long' : 'unreadable');
  const say = [...p].map(name).join(', ');
  return `<span class="pulse" role="img" aria-label="${say}">${[...p].map((c) => `<i class="${c === 'k' ? 'k' : c === 'l' ? 'l' : 'x'}"></i>`).join('')}</span>`;
}
/** What actually came in: static swallowed one pulse of the day and one of the message. */
export const HEARD: Record<'sender' | 'tag' | 'meldung', string> = { sender: 'lkk', tag: '?k', meldung: 'lk?' };
export const fits = (code: string, heard: string) => code.length === heard.length && [...heard].every((c, i) => c === '?' || c === code[i]);
export const CODES: Record<'sender' | 'tag' | 'meldung', Record<string, string>> = {
  sender: { wetter: 'kkl', feuer: 'llk', hafen: 'lkk' },
  tag: { mi: 'kk', do: 'kl', fr: 'lk', sa: 'll' },
  meldung: { sturm: 'lll', ruhe: 'klk', uebernahme: 'lkl' },
};

const table = (caption: string, codes: Record<string, string>, names: Record<string, string>) =>
  `<table><caption>${caption}</caption>${Object.entries(names).map(([id, n]) => `<tr><th scope="row">${n}</th><td>${pulses(codes[id]!)}</td></tr>`).join('')}</table>`;
export const calendar = () =>
  `<h3>Signal Codebook 1993</h3>${table('Sender', CODES.sender, { wetter: 'Weather Service', feuer: 'Lighthouse', hafen: 'Harbour Office' })}${table('Day', CODES.tag, { mi: 'Wednesday', do: 'Thursday', fr: 'Friday', sa: 'Saturday' })}${table('Message', CODES.meldung, { sturm: 'Storm warning', ruhe: 'Night watch', uebernahme: 'Transfer' })}`;

export interface Doc {
  title: string;
  cls: string;
  html: () => string;
}
export const docs: Record<string, Doc> = {
  zettel: {
    title: 'Notice on the door',
    cls: 'zettel',
    html: () => `<p class="hand">Tomorrow<br/>is cancelled.</p><p class="hand klein">Town Hall</p>`,
  },
  fahrplan: {
    title: 'Timetable',
    cls: 'plan',
    html: () => `<h3>Ferry “Henriette”</h3>
      <table>
        <tr><th scope="col">Day</th><th scope="col">Arrival</th></tr>
        <tr><td>Tue 9 Nov</td><td>22:35</td></tr>
        <tr><td>Wed 10 Nov</td><td>22:35</td></tr>
        <tr class="wichtig"><td>Thu 11 Nov</td><td><s>22:35</s> <span class="streifen">00:35</span></td></tr>
        <tr><td><s>Fri 12 Nov</s></td><td><s>22:35</s></td></tr>
      </table>
      <p>The paper strip is fresh. The glue is still wet.</p>`,
  },
  fahrplan_frei: {
    title: 'Timetable',
    cls: 'plan',
    html: () => `<h3>Ferry “Henriette”</h3>
      <table>
        <tr><th scope="col">Day</th><th scope="col">Arrival</th></tr>
        <tr><td>Tue 9 Nov</td><td>22:35</td></tr>
        <tr><td>Wed 10 Nov</td><td>22:35</td></tr>
        <tr class="wichtig"><td>Thu 11 Nov</td><td>22:35</td></tr>
        <tr><td><s>Fri 12 Nov</s></td><td><s>22:35</s></td></tr>
      </table>
      <p>A damp patch shows where the strip was stuck.</p>`,
  },
  etikett: {
    title: 'Parcel label',
    cls: 'etikett',
    html: () => `<p class="hand"><s>Old Pier 4</s></p><p class="hand">Tomorrow</p><div class="rot">${stamp(STAMPS.nz4)}</div>`,
  },
  geraeteblatt: {
    title: 'Device sheet',
    cls: 'plan',
    html: () => `<h3>Test module, sheet 2</h3>
      <svg viewBox="0 0 300 120" role="img" aria-label="Sketch: socket with a crescent-shaped notch"><g fill="none" stroke="currentColor" stroke-width="2"><rect x="20" y="24" width="96" height="66"/><path d="M116 57h60"/><rect x="176" y="22" width="70" height="70"/></g><path d="M222 38a20 20 0 1 0 0 38 26 26 0 0 1 0-38z" fill="currentColor"/><text x="68" y="62" text-anchor="middle" font-size="15" fill="currentColor">Test circuit</text></svg>
      <p><u>Only close the test circuit with a plug that has a crescent-shaped notch.</u></p><p>Number of pins: see module.</p>`,
  },
  kalender: { title: 'Signal Codebook', cls: 'plan kalender', html: calendar },
  schild: {
    title: 'Access notice',
    cls: 'plan',
    html: () => `<h3>Maintenance Gate</h3><p>Maintenance access requires</p>
      <ol><li>a valid maintenance certificate from the department responsible for navigation aids</li><li>documented proof of a time discrepancy (official times that do not agree)</li></ol>
      <p class="fein">Anyone who has read this notice is deemed to have been instructed.</p>`,
  },
};
