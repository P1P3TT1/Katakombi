/* Keskeneräisen retken säilyminen: alkuruudun piilotus ja kaksi välilehteä */
const path = require('path'), fs = require('fs'), ROOT = process.env.KATAKOMBI || path.join(__dirname, '../..');
const { chromium } = require('playwright'), URL_ = 'https://katakombi.test/';
(async () => {
  const b = await chromium.launch(), html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'); let bad = 0;
  const check = (n, ok) => { console.log(ok ? 'ok   ' : 'VIRHE', n); if (!ok) bad++; };
  const run = async f => {
    const c = await b.newContext({ viewport: { width: 390, height: 740 } });
    await c.route(/.*/, r => r.request().url() === URL_ ? r.fulfill({ contentType: 'text/html', body: html }) : r.abort());
    await c.addInitScript(() => { if (!localStorage.getItem('katakombi-meta-v1')) localStorage.setItem('katakombi-meta-v1', '{"runs":3,"best":5}'); });
    await f(async () => { const p = await c.newPage(); p.on('pageerror', e => check('sivuvirhe: ' + e.message, false)); await p.goto(URL_, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(300); return p; });
    await c.close();
  };
  const start = async p => { await p.click('#new'); if (await p.locator('.acts .go').isVisible()) await p.click('.acts .go'); await p.click('.opts button:nth-child(4)'); await p.waitForTimeout(1200); };
  const draw = async p => { await p.locator('.slot').first().click({ position: { x: 9, y: 9 }, force: true }); await p.waitForTimeout(300); };
  const hide = p => p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden; });
  const kept = p => p.evaluate(() => { for (const k in localStorage) { try { const o = JSON.parse(localStorage[k]); if (o.R) return o.R.seed + ' ' + o.R.F.draws; } catch (_) {} } return null; });
  const quit = async p => { await p.click('#menu'); for (let i = 0; i < 2; i++) { await p.click('.acts button:has-text("Luovuta")'); await p.waitForTimeout(200); } };

  await run(async open => { const p = await open(); await start(p); await draw(p); const a = await kept(p); await hide(p); check('piilotus kesken pelin', a && await kept(p) === a);
    await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForTimeout(300); await hide(p); check('piilotus alkuruudussa', await kept(p) === a);
    await p.click('#cont'); await p.waitForTimeout(500); await draw(p); await hide(p); check('jatkettu retki tallentuu', ![a, null].includes(await kept(p))); });
  await run(async open => { const A = await open(); await start(A); await quit(A); const B = await open(); await start(B); await draw(B); const b1 = await kept(B); await hide(A); check('päättynyt retki toisessa välilehdessä', b1 && await kept(B) === b1); });
  await run(async open => { const A = await open(); await start(A); await draw(A); const B = await open(); await B.click('#cont'); await B.waitForTimeout(500); await draw(B); const b1 = await kept(B); await hide(A); check('sama retki pidemmällä toisessa välilehdessä', b1 && await kept(B) === b1); });
  await b.close(); process.exit(bad ? 1 : 0);
})();
