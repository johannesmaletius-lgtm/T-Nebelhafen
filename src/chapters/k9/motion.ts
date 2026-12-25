export const calm = () => document.querySelector('#app')?.classList.contains('ruhig') ?? false;

/** Runs from 0 to 1 in animation frames. Ends at once when the puzzle is closed. */
export function run(ms: number, el: Element, step: (t: number) => void): Promise<boolean> {
  if (calm()) return step(1), Promise.resolve(true);
  return new Promise((done) => {
    const start = performance.now();
    const tick = (now: number) => {
      if (!el.isConnected) return done(false);
      const t = Math.min(1, Math.max(0, (now - start) / ms));
      step(t);
      if (t < 1) requestAnimationFrame(tick);
      else done(true);
    };
    requestAnimationFrame(tick);
  });
}
