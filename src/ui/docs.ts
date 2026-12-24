// Schriftstücke, die groß lesbar sein müssen. Text ist echter Text, kein Bild.
export type Stamp = { shape: 'oval' | 'eckig'; rim: 'doppelt' | 'gestrichelt' | 'einfach'; code: string };

export function stamp({ shape, rim, code }: Stamp): string {
  const s = 'fill="none" stroke="currentColor" stroke-width="3"';
  const dash = rim === 'gestrichelt' ? ' stroke-dasharray="7 6"' : '';
  const outer = shape === 'oval' ? `<ellipse cx="60" cy="38" rx="55" ry="33" ${s}${dash}/>` : `<rect x="6" y="8" width="108" height="60" ${s}${dash}/>`;
  const inner = rim === 'doppelt' ? `<ellipse cx="60" cy="38" rx="47" ry="26" ${s} />` : '';
  const label = `Stempel: ${shape}, Rand ${rim}, Kürzel ${code}`;
  return `<svg class="stempel" viewBox="0 0 120 76" role="img" aria-label="${label}">${outer}${inner}<text x="60" y="47" text-anchor="middle" font-size="26" font-weight="700" fill="currentColor">${code}</text></svg>`;
}
export const STAMPS = {
  nz4: { shape: 'oval', rim: 'doppelt', code: 'NZ 4' },
  nz7: { shape: 'oval', rim: 'gestrichelt', code: 'NZ 7' },
  fb2: { shape: 'eckig', rim: 'einfach', code: 'FB 2' },
} as const satisfies Record<string, Stamp>;

/** k = kurz, l = lang */
export function pulses(p: string): string {
  const say = [...p].map((c) => (c === 'k' ? 'kurz' : 'lang')).join(', ');
  return `<span class="pulse" role="img" aria-label="${say}">${[...p].map((c) => `<i class="${c === 'k' ? 'k' : 'l'}"></i>`).join('')}</span>`;
}
export const CODES: Record<'sender' | 'tag' | 'meldung', Record<string, string>> = {
  sender: { wetter: 'kkl', feuer: 'llk', hafen: 'lkk' },
  tag: { mi: 'kk', do: 'kl', fr: 'lk', sa: 'll' },
  meldung: { sturm: 'lll', ruhe: 'klk', uebernahme: 'lkl' },
};

const table = (caption: string, codes: Record<string, string>, names: Record<string, string>) =>
  `<table><caption>${caption}</caption>${Object.entries(names).map(([id, n]) => `<tr><th scope="row">${n}</th><td>${pulses(codes[id]!)}</td></tr>`).join('')}</table>`;
export const calendar = () =>
  `<h3>Senderkalender 1993</h3>${table('Sender', CODES.sender, { wetter: 'Wetterdienst', feuer: 'Leuchtfeuer', hafen: 'Hafenamt' })}${table('Tag', CODES.tag, { mi: 'Mittwoch', do: 'Donnerstag', fr: 'Freitag', sa: 'Samstag' })}${table('Meldung', CODES.meldung, { sturm: 'Sturmwarnung', ruhe: 'Nachtruhe', uebernahme: 'Übernahme' })}`;

export interface Doc {
  title: string;
  cls: string;
  html: () => string;
}
export const docs: Record<string, Doc> = {
  zettel: {
    title: 'Zettel an der Tür',
    cls: 'zettel',
    html: () => `<p class="hand">Morgen<br/>fällt aus.</p><p class="hand klein">Das Rathaus</p>`,
  },
  fahrplan: {
    title: 'Fahrplan',
    cls: 'plan',
    html: () => `<h3>Fähre „Henriette“</h3>
      <table>
        <tr><th scope="col">Tag</th><th scope="col">Ankunft</th></tr>
        <tr><td>Di 9.11.</td><td>22:35</td></tr>
        <tr><td>Mi 10.11.</td><td>22:35</td></tr>
        <tr class="wichtig"><td>Do 11.11.</td><td><s>22:35</s> <span class="streifen">00:35</span></td></tr>
        <tr><td><s>Fr 12.11.</s></td><td><s>22:35</s></td></tr>
      </table>
      <p>Der Streifen ist frisch aufgeklebt.</p>`,
  },
  etikett: {
    title: 'Paketetikett',
    cls: 'etikett',
    html: () => `<p class="hand"><s>Alte Mole 4</s></p><p class="hand">Morgen</p><div class="rot">${stamp(STAMPS.nz4)}</div>`,
  },
  geraeteblatt: {
    title: 'Geräteblatt',
    cls: 'plan',
    html: () => `<h3>Prüfmodul, Blatt 2</h3>
      <svg viewBox="0 0 300 120" role="img" aria-label="Skizze: Buchse mit Halbmond-Kerbe"><g fill="none" stroke="currentColor" stroke-width="2"><rect x="20" y="24" width="96" height="66"/><path d="M116 57h60"/><rect x="176" y="22" width="70" height="70"/></g><path d="M222 38a20 20 0 1 0 0 38 26 26 0 0 1 0-38z" fill="currentColor"/><text x="68" y="62" text-anchor="middle" font-size="15" fill="currentColor">Testkreis</text></svg>
      <p><u>Testkreis nur mit Halbmond-Kerbe schließen.</u></p><p>Anzahl der Zähne: siehe Gerät.</p>`,
  },
  kalender: { title: 'Senderkalender', cls: 'plan kalender', html: calendar },
  schild: {
    title: 'Zugangsschild',
    cls: 'plan',
    html: () => `<h3>Wartungstor</h3><p>Zutritt nur mit</p>
      <ol><li>gültigem Wartungsnachweis der für Seezeichen zuständigen Abteilung</li><li>Beleg einer Zeitabweichung</li></ol>
      <p class="fein">Wer dieses Schild gelesen hat, gilt als belehrt.</p>`,
  },
};
