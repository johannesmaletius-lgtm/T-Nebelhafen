import { assert, layout } from './spiel.mjs';

// Check the intermediate browser paint as well as the settled camera. A resize
// event can arrive after the CSS viewport has already changed. Neither phase
// may strand controls below the bottom or to the right of the viewport.
export async function hudRotation(neu) {
  const g = await neu({ width: 1280, height: 720 }, {}, { hasTouch: true });
  await g.start('standard');
  const page = g.page;
  const sizes = [[820,1180], [844,390], [390,844], [390,664], [320,568], [568,320], [1280,720], [844,390], [390,844]];
  for (const large of [false, true]) {
    if (large) {
      await page.click('[data-tool="menue"]');
      await page.click('.wahl button:has-text("Large")');
      await page.keyboard.press('Escape');
    }
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      const intermediate = (await layout(page)).filter((p) => !p.startsWith('Szene nur'));
      assert(intermediate.length === 0, `Resize ${width}×${height}, large=${large}: ${intermediate.join('; ')}`);
      await page.evaluate(async () => { for (let i=0; i<3; i++) await new Promise(requestAnimationFrame); });
      const settled = await layout(page);
      assert(settled.length === 0, `Settled ${width}×${height}, large=${large}: ${settled.join('; ')}`);
    }
  }
  return `${sizes.length * 2} orientation/size changes, immediate and settled`;
}
