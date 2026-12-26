// Finger auf der Szene: wischen, halten, großzügig treffen. Mit der Maus geht Ziehen genauso.

const SLOP = 9;
const HOLD = 480;
const LATE = 80;

export interface Gestures {
  /** Waagerechter Weg seit dem letzten Aufruf, in CSS-Pixeln. */
  pan?: (dx: number) => void;
  /** Ein lange und ohne Bewegung gehaltener Finger wird losgelassen. */
  hold?: (x: number, y: number) => void;
  /** Kurzer Tipp, zu dem der Browser keinen Klick geschickt hat. Kommt nach einem Wisch vor. */
  tap?: (x: number, y: number) => void;
}

/** War die letzte Eingabe ein Finger? Dann gibt es weder Mauszeiger noch Rechtsklick. */
let finger = false;
export const byFinger = () => finger;
document.addEventListener('pointerdown', (e) => { finger = e.pointerType === 'touch'; }, true);
document.addEventListener('keydown', () => { finger = false; }, true);

export function gestures(el: HTMLElement, g: Gestures): void {
  let id: number | null = null;
  let startX = 0;
  let startY = 0;
  let lastX = 0;
  let moved = false;
  /** Nach Wischen oder Halten folgt noch ein Klick. Der gilt nicht. */
  let swallow = false;
  let started = 0;
  let late = 0;

  el.addEventListener('pointerdown', (e) => {
    // Der erste Finger beginnt immer neu, auch wenn das Ende des letzten verloren ging.
    if (!e.isPrimary || e.button !== 0) return;
    // A previous pointerup may still be waiting for its fallback click.
    // It may not read coordinates belonging to this new gesture.
    clearTimeout(late);
    id = e.pointerId;
    started = e.timeStamp;
    startX = lastX = e.clientX;
    startY = e.clientY;
    moved = swallow = false;
  });
  el.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return;
    if (!moved && Math.hypot(e.clientX - startX, e.clientY - startY) > SLOP) {
      moved = true;
      if (g.pan && !swallow) {
        swallow = true;
        el.setPointerCapture(e.pointerId);
      }
    }
    if (moved && g.pan) g.pan(e.clientX - lastX);
    lastX = e.clientX;
  });
  const end = (e: PointerEvent) => {
    if (e.pointerId !== id) return;
    id = null;
    if (e.type !== 'pointerup' || e.pointerType !== 'touch' || moved || swallow) return;
    // Do not inspect while the finger is still down. A slow or delayed swipe
    // can start moving after the hold threshold; only release distinguishes it.
    if (g.hold && e.timeStamp - started >= HOLD) {
      swallow = true;
      g.hold(startX, startY);
    } else if (g.tap) {
      const x = startX, y = startY;
      late = window.setTimeout(() => {
        swallow = true;
        g.tap!(x, y);
      }, LATE);
    }
  };
  // Am Fenster: Das Ziel unter dem Finger kann inzwischen neu gezeichnet sein.
  window.addEventListener('pointerup', end, true);
  window.addEventListener('pointercancel', end, true);
  el.addEventListener('click', (e) => {
    clearTimeout(late);
    // Tastatur löst Klicks ohne Zeiger aus (detail 0). Die gelten immer.
    if (!swallow || e.detail === 0) return;
    swallow = false;
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);
}
