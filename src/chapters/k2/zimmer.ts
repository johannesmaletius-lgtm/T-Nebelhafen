/** Der Wegweiser. Erste Ziffer Geschoss von unten, zweite Ziffer Fenster, gezählt vom Hafen (rechts) her. */
export const ZIMMER: Record<string, string> = {
  '31': 'Building Office', '32': 'Complaints',
  '21': 'Department\u00a0IV, Navigation Aids', '22': 'Time Office, Mr\u00a0Quast', '23': 'Committees', '24': 'Personnel Office', '25': 'Marriages', '26': 'Opening Hours',
  '11': 'Cashier', '12': 'Records Office', '13': 'Post Room',
};
export const HELL = '22';
export const STOCK = ['3', '2', '1'];
export const GESCHOSS: Record<string, string> = { '3': 'Third floor (attic)', '2': 'Second floor', '1': 'First floor (ground level)' };
export const zimmer = Object.entries(ZIMMER).map(([id, label]) => ({ id, label }));
