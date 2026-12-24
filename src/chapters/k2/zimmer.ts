/** Der Wegweiser. Erste Ziffer Geschoss von unten, zweite Ziffer Fenster, gezählt vom Hafen (rechts) her. */
export const ZIMMER: Record<string, string> = {
  '31': 'Hausverwaltung', '32': 'Beschwerden',
  '21': 'Abteilung\u00a0IV, Seezeichen', '22': 'Zeitstelle, Dr.\u00a0Quast', '23': 'Ausschüsse', '24': 'Personalstelle', '25': 'Standesamt', '26': 'Öffnungszeiten',
  '11': 'Kasse', '12': 'Registratur', '13': 'Poststelle',
};
export const HELL = '22';
export const STOCK = ['3', '2', '1'];
export const GESCHOSS: Record<string, string> = { '3': 'Dachgeschoss', '2': 'Obergeschoss', '1': 'Erdgeschoss' };
export const zimmer = Object.entries(ZIMMER).map(([id, label]) => ({ id, label }));
