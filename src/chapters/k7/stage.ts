import type { Stage } from '../types';
import { lights } from '../places';

/** 3×5 digits for the time display, as in chapter 3. */
const DIGIT: Record<string, string> = { '2': '111001111100111', '9': '111101111001111', '0': '111101101101111', '5': '111100111001111' };

export const stage: Stage = {
  props: [
    { key: 'nissen', room: 'k7-dispatch', at: [0.1025, 0.53] },
    { key: 'k4-matthes', room: 'k4-fischhalle', at: [487 / 1672, 466 / 941] },
    { key: 'dutt', room: 'k5-fundbuero', at: [0.592, 0.5815] },
    { key: 'kater', room: 'k5-fundbuero', at: [0.334, 0.706], scale: 0.92 },
    { key: 'k3-moewe', room: 'k3-anleger', at: [757 / 1672, 552 / 941] },
    // Behind the hand cart, on the ferry side.
    { key: 'k3-boysen', room: 'k3-anleger', at: [0.83, 0.641], scale: 0.8 },
  ],
  lights: lights({ 'k4-fischhalle': 'k4-fischhalle', 'k7-dispatch': 'k7-dispatch', 'k5-fundbuero': 'k5-fundbuero', 'k3-anleger': 'k3-anleger' }),
  signals({ g, room }) {
    if (room !== 'k3-anleger') return;
    g.fillStyle(0x3a2a22, 1);
    [...'2905'].forEach((z, i) => {
      const x0 = [1458, 1484, 1524, 1550][i]!;
      [...DIGIT[z]!].forEach((b, k) => b === '1' && g.fillRect(x0 + (k % 3) * 6, 211 + Math.floor(k / 3) * 6, 6, 6));
    });
    g.fillRect(1510, 219, 6, 6).fillRect(1510, 231, 6, 6);
  },
};
