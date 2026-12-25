import type Phaser from 'phaser';

const FONT: Record<string, string[]> = {
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  1: ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  2: ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
};
/** Weekday plate with its date, centred on x, in English. The painted plate only has an empty frame. */
export function flap(g: Phaser.GameObjects.Graphics, x: number, y: number, day: 'THU' | 'FRI', date: '11' | '12'): void {
  for (const [text, left, ink] of [[day, x - 66, day === 'FRI' ? 0x97352e : 0x1b2230], [date, x + 2, 0x1b2230]] as const) {
    g.fillStyle(0x46381f, 1).fillRect(left, y, 64, 48);
    g.fillStyle(day === 'FRI' ? 0xece2cc : 0xcfc6a8, 1).fillRect(left + 4, y + 4, 56, 40);
    g.fillStyle(0xa39a7e, 1).fillRect(left + 4, y + 23, 56, 2);
    g.fillStyle(ink, 1);
    let at = left + 32 - (text.length * 18 - 3) / 2;
    for (const c of text) {
      FONT[c]!.forEach((row, j) => [...row].forEach((bit, i) => { if (bit === '1') g.fillRect(at + i * 3, y + 13 + j * 3, 3, 3); }));
      at += 18;
    }
  }
}
