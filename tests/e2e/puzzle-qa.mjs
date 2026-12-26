/** Supplemental independent recovery audit through the production browser entry point.
 * Reuses known chapter navigation/control sequences; this is NOT a blind solve or depth test.
 * npm run build && CHROMIUM_EXECUTABLE=/path/to/chrome E2E_WORKERS=2 node tests/e2e/puzzle-qa.mjs [1 ... 10]
 */
import { chromium } from 'playwright';
import { Spiel, server, assert, until } from './spiel.mjs';
const selected = process.argv.slice(2).map(Number);
const pending = Array.from({length:10},(_,i)=>i+1).filter(n=>!selected.length||selected.includes(n));
const browser = await chromium.launch(process.env.CHROMIUM_EXECUTABLE ? {executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']} : {});
const SNAP = Symbol('wrong attempt completed');
const snapshot = page => page.evaluate(() => {
  const panel=document.querySelector('.raetsel');
  // Data values, visible button labels/selection, form values and SVG state.
  // Ignore focus, drawing animations, and transient wrong-answer/status strings.
  return Array.from(panel.querySelectorAll('button:not([data-puzzle-reset],[data-puzzle-undo]), input, output, svg [transform]')).map(e=>[e.tagName,e.textContent.trim(),e.getAttribute('aria-pressed'),e.getAttribute('aria-label'),e.getAttribute('data-wert'),e.getAttribute('transform'),e.disabled??null,e.checked??null,e.value??null]);
});
const progress = async g => {const s=await g.state();return JSON.stringify([s.flags,s.inv]);};

// Optional visual regression: verifies that the observed light-clue-card theme
// survives actual pointer hover and keyboard focus. Do not inject a repair.
const cardContrast = async (g, key, id) => {
  const page=g.page, card=page.locator(id==='archive'?'.archive-card':'.press-card').first();
  const read=()=>card.evaluate(e=>{ const s=getComputedStyle(e); return {color:s.color,bg:s.backgroundColor,image:s.backgroundImage,focused:e.matches(':focus-visible')}; });
  const rgb=s=>s.match(/rgba?\(([^)]+)\)/g)?.map(v=>v.match(/[\d.]+/g).map(Number))??[];
  const lum=c=>c.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
  const check=(s,phase)=>{
    const fg=rgb(s.color)[0], gradient=rgb(s.image), solid=rgb(s.bg)[0];
    const backgrounds=gradient.length?gradient:(solid&&(solid.length===3||solid[3]>.95)?[solid]:[]);
    assert(fg&&backgrounds.length,key+' '+phase+' clue card lost its opaque background');
    const ratio=Math.min(...backgrounds.map(c=>(Math.max(lum(fg),lum(c))+.05)/(Math.min(lum(fg),lum(c))+.05)));
    assert(ratio>=4.5,key+' '+phase+' clue-card contrast '+ratio.toFixed(2)+':1 below 4.5:1');
    console.log('PQA_VISUAL',key,phase,ratio.toFixed(2)+':1');
  };
  await card.hover();await page.waitForTimeout(200);check(await read(),'hover');await g.shot('pqa-hover-'+key.replace(':','-'));
  await page.mouse.move(8,8);await card.focus();await page.keyboard.press('Tab');await page.keyboard.press('Shift+Tab');
  const focus=await read();assert(focus.focused,key+' expected keyboard focused clue card');check(focus,'focus');await g.shot('pqa-focus-'+key.replace(':','-'));
  await page.mouse.move(8,8);
};
const original = Spiel.prototype.raetsel;

let failures=0;
Spiel.prototype.raetsel = async function(id,how){
  const g=this, page=g.page, key='K'+g.plan.nr+':'+id;
  await page.waitForSelector('.raetsel[data-panel="'+id+'"]');
  if(process.env.PUZZLE_QA_VISUAL==='1' && ['archive','schedule'].includes(id)) await cardContrast(g,key,id);
  const before=await progress(g);
  const initial=JSON.stringify(await snapshot(page));
  const reset=page.locator('[data-puzzle-reset]:visible, [data-agency-reset]:visible').first();
  assert(await reset.count()===1,key+' no reachable puzzle reset');
  // Test dirty state using the first proven wrong action in the known walkthrough.
  // The nested agency boards have their own distinct wrong/reset tests in the walkthrough.
  const oldWrong=g.falsch;
  let tried=false, dirty=false;
  const solver=g.plan.loesung[id];
  const shouldProbe=/\.falsch\(/.test(String(solver)) && !['archive','schedule'].includes(id);
  if(shouldProbe){
    g.falsch=async function(click){
      await oldWrong.call(this,click);
      tried=true;
      dirty=JSON.stringify(await snapshot(page))!==initial;
      throw SNAP;
    };
    try { await solver(g,how); } catch(e){if(e!==SNAP)throw e;} finally {g.falsch=oldWrong;}
    // A branch might skip the wrong attempt. Don't pass a puzzle already solved this way.
    assert(tried,key+' no wrong attempt observed');
  }
  await reset.click();
  assert(await page.locator('.raetsel[data-panel="'+id+'"]').count()===1,key+' reset closed the wrong panel');
  assert(await progress(g)===before,key+' reset changed chapter flags or inventory');
  // The embedded archive/schedule footer may preserve the player's scroll.
  // This is a separate UX finding, not a missing reset. Verify real wheel
  // scrolling back to the beginning before running the inherited open checks.
  const scroll=await page.evaluate(()=>document.querySelector('.overlay').scrollTop);
  if(scroll>1){
    console.log('PQA_RESET_SCROLL',key,Math.round(scroll)+'px after reset');
    const box=await page.locator('.overlay').boundingBox();
    await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
    await page.mouse.wheel(0,-scroll-300);
    await until(key+' scroll to puzzle top',()=>page.evaluate(()=>document.querySelector('.overlay').scrollTop<=1));
  }
  const restarted=JSON.stringify(await snapshot(page));
  assert(restarted===initial,key+' did not restore initial interactive state');
  await g.shot('pqa-k'+g.plan.nr+'-'+id);
  await original.call(g,id,how);
  console.log('PQA '+key+' PASS '+(tried?(dirty?'wrong-dirty-reset':'wrong-reset'):'initial-reset')+' and solved');
};
async function chapter(n){
 const {plan,szenarien}=await import('./k'+n+'.mjs');
 const contexts=[];let g;
 try{
  const fresh=async(viewport,opts,ctx={})=>{
   const context=await browser.newContext({viewport,...ctx});contexts.push(context);context.setDefaultTimeout(15000);
   g=await new Spiel(await context.newPage(),'pqa-k'+n,plan,opts).open();return g;
  };
  await szenarien.standard(fresh);
  assert(!g.problems.length,g.problems.join('\n'));
  console.log('CHAPTER K'+n+' PASS');
 }catch(e){++failures;console.log('CHAPTER K'+n+' FAIL '+e.message);await g?.shot('pqa-failed-k'+n).catch(()=>{});}
 finally{await Promise.all(contexts.map(c=>c.close().catch(()=>{})));}
}
await Promise.all(Array.from({length:Math.max(1,Math.min(pending.length,Number(process.env.E2E_WORKERS)||2))},async()=>{while(pending.length)await chapter(pending.shift());}));
await browser.close();server.close();process.exitCode=failures?1:0;
