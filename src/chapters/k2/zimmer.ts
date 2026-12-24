/** Der Wegweiser. Erste Ziffer Stockwerk, zweite Ziffer Fenster, gezählt vom Hafen (rechts) her. */
export const ZIMMER: Record<string, string> = {
  '31': 'Hausverwaltung', '32': 'Statistik', '33': 'Bauamt', '34': 'Beschwerden', '35': 'Beschwerden über Beschwerden',
  '21': 'Abteilung\u00a0IV, Seezeichen', '22': 'Zeitstelle, Dr.\u00a0Quast', '23': 'Ausschüsse', '24': 'Standesamt', '25': 'Öffnungszeiten',
  '11': 'Kasse', '12': 'Registratur', '13': 'Fischereirecht', '14': 'Poststelle', '15': 'Personalstelle',
};
export const HELL = '22';
export const STOCK = ['3', '2', '1'];
export const zimmer = Object.entries(ZIMMER).map(([id, label]) => ({ id, label }));
