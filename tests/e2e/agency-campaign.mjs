import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { Spiel, server } from './spiel.mjs';
const browser=await chromium.launch({...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{}),args:['--no-sandbox','--disable-dev-shm-usage']});
const checks={
  karte:async p=>{const before=await p.locator('.pause').getAttribute('transform');await p.locator('.pfeile button').last().click();assert.notEqual(await p.locator('.pause').getAttribute('transform'),before);await p.locator('[data-puzzle-undo]').click();assert.equal(await p.locator('.pause').getAttribute('transform'),before);},
  tresor:async p=>{const before=await p.locator('[data-feld="rad"] output').textContent();await p.locator('[aria-label="One forward"]').click();await p.locator('[data-puzzle-undo]').click();assert.equal(await p.locator('[data-feld="rad"] output').textContent(),before);},
  kran:async p=>{const before=await p.locator('[data-dreh]').textContent();await p.locator('[data-dreh]').click();await p.locator('[data-puzzle-undo]').click();assert.equal(await p.locator('[data-dreh]').textContent(),before);},
  'k4-kiste':async p=>{await p.locator('[data-teil="plombe"]').click();assert.equal(await p.locator('[data-teil="plombe"]').getAttribute('aria-hidden'),'true');await p.locator('[data-puzzle-undo]').click();assert.equal(await p.locator('[data-teil="plombe"]').getAttribute('aria-hidden'),'false');},
  durchschlag:async p=>{const before=await p.locator('[data-lage]').evaluateAll(e=>e.map(x=>x.dataset.lage));await p.locator('[data-taste="tief0"]').click();await p.locator('[data-puzzle-undo]').click();assert.deepEqual(await p.locator('[data-lage]').evaluateAll(e=>e.map(x=>x.dataset.lage)),before);},
};
const chapters=(process.argv.slice(2).length?process.argv.slice(2):['1','2','3','4','5']).map(Number);
let fail=0;
const run=async n=>{
  const {plan,szenarien}=await import('./k'+n+'.mjs');
  let g;
  try {
    await szenarien.verschraenkt(async(viewport,opts,ctx)=>{
      const context=await browser.newContext({viewport,...ctx});context.setDefaultTimeout(20000);
      g=await new Spiel(await context.newPage(),'agency-k'+n,plan,opts).open();
      const original=g.raetsel.bind(g);
      g.raetsel=async(id,how)=>{
        await g.page.waitForSelector('.raetsel[data-panel="'+id+'"]');
        const before=await g.state();
        assert.equal(await g.page.locator('[data-puzzle-reset]').count(),1);
        if(checks[id]) {
          await checks[id](g.page);
          await g.page.locator('[data-puzzle-reset]').click();
          assert.deepEqual(await g.state(),before,'Undo/reset changed committed state '+id);
          await g.page.locator('.raetsel[data-panel="'+id+'"]').waitFor();
        }
        await original(id,how);
      };
      return g;
    });
    if(n===1) {
      // The original scenario leaves the completed chapter at the title.
      await g.start('weiter');
      await g.page.locator('.epilog').waitFor();
      const before=await g.page.evaluate(()=>JSON.parse(localStorage.getItem('nebelhafen.auto')).casebook);
      assert.equal(before.records['nebelhafen-k1'].complete,true);
      assert.ok(before.records['nebelhafen-k1'].docs.length>0);
      await g.act(()=>g.page.click('[data-start="naechstes"]'));
      assert.equal(await g.page.locator('#app').getAttribute('data-kapitel'),'2');
      await g.page.click('[data-tool="notizbuch"]');
      await g.page.locator('[data-case-chapter="1"]').waitFor();
      await g.page.locator('[data-case-chapter="1"] summary').first().click();
      assert.ok(await g.page.locator('[data-case-chapter="1"] [data-case-doc]').count()>0);
      await g.page.reload();await g.page.locator('#app[data-bereit]').waitFor();await g.start('weiter');
      await g.page.click('[data-tool="notizbuch"]');await g.page.locator('[data-case-chapter="1"]').waitFor();
      assert.equal(await g.page.locator('[data-case-chapter="3"]').count(),0);
    }
    assert.deepEqual([...new Set(g.problems)],[]);
    console.log('ok K'+n+' full guided prototype + safe reset/undo'+(n===1?' + real campaign transition/reload':''));
  } catch(e) {fail++;console.error('FAIL K'+n,e.message); await g?.shot('agency-fail-'+n).catch(()=>{});}
  finally {await g?.page.context().close();}
};
await Promise.all(Array.from({length:Math.min(2,chapters.length)},async()=>{while(chapters.length)await run(chapters.shift());}));
await browser.close();server.close();process.exitCode=fail?1:0;
