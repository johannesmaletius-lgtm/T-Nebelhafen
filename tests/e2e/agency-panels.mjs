import { chromium } from 'playwright';
import { createServer } from 'vite';
import assert from 'node:assert/strict';
const server=await createServer({server:{host:'127.0.0.1',port:0},configFile:false});
await server.listen();
const browser=await chromium.launch({...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{}),args:['--no-sandbox','--disable-dev-shm-usage']});
const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}), errors=[];
page.on('pageerror',e=>errors.push(e.message));
await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/puzzle-lab.html');
const results=await page.evaluate(async()=>{
  const {CHAPTERS}=await import('/src/chapters/index.ts');
  const {Engine}=await import('/src/core/engine.ts');
  const app=document.getElementById('app');
  const counts=[];
  for(const mode of ['standard','entspannt']) {
    let count=0, undoCount=0;
    for(const k of CHAPTERS) for(const panel of k.content.panels) {
      let undo;
      const engine=new Engine(k.content),state=engine.newGame(mode).state;
      const body=k.views[panel.id]({panel,engine,state,submit:()=>false,say:()=>{},registerUndo:fn=>{undo=fn;}});
      app.replaceChildren(body);
      if(undo) { if(undo()) throw Error('Nonempty undo history on mount '+panel.id);undoCount++; }
      count++;
    }
    counts.push({mode,count,undoCount});
  }
  window.mountAgency=(nr,id)=>{
    const k=CHAPTERS.find(c=>c.nr===nr),panel=k.content.panels.find(p=>p.id===id);
    const engine=new Engine(k.content),state=engine.newGame('standard').state;
    let undo;
    const body=k.views[id]({panel,engine,state,submit:()=>false,say:()=>{},registerUndo:fn=>{undo=fn;}});
    const btn=document.createElement('button');btn.id='fixture-undo';btn.textContent='Undo';btn.onclick=()=>{btn.dataset.result=String(undo?.());};
    app.replaceChildren(body,btn);
  };
  return counts;
});
for(const r of results) assert.equal(r.count,38);
const mount=(n,id)=>page.evaluate(([n,id])=>window.mountAgency(n,id),[n,id]);
await mount(1,'formular');
await page.locator('input[type=radio]').first().check();
assert.equal(await page.locator('input[type=radio]:checked').count(),1);
await page.locator('#fixture-undo').click();
assert.equal(await page.locator('input[type=radio]:checked').count(),0);
await mount(3,'block');
await page.locator('[data-schraffur]').click();
assert.ok(await page.locator('[data-zeile].lesbar').count()>=1);
await page.locator('#fixture-undo').click();
assert.equal(await page.locator('[data-zeile].lesbar').count(),0);
await mount(5,'zeit');
await page.locator('[data-frueher="licht"]').click();
assert.match(await page.locator('[data-spur="licht"] output').textContent(),/1 s/);
await page.locator('#fixture-undo').click();
assert.equal(await page.locator('[data-spur="licht"] output').textContent(),'sofort');
await mount(5,'blaetter');
const year=await page.locator('.k5-jahr').textContent();
await page.locator('[data-blatt="1"]').click();
await page.locator('#fixture-undo').click();
assert.equal(await page.locator('.k5-jahr').textContent(),year);
assert.deepEqual(errors,[]);
console.log('all panel builders mounted:',JSON.stringify(results),'; final form/rubbing/clock/folio undo passed');
await browser.close();await server.close();
