/* Umpikuja: tarjotaanko perumista vain, kun siitä on apua, ja palaako ilmoitus "Katso pöytää" -valinnan jälkeen. */
const path = require('path'), fs = require('fs'), ROOT = process.env.KATAKOMBI || path.join(__dirname, '../..'), PAGE = 'https://katakombi.test/';
const { chromium } = require('playwright'), G = eval(fs.readFileSync(path.join(ROOT, 'src/engine.js'), 'utf8') + ';G');
/* Botti pelaa ilman kynttilöitä, kunnes jää umpikujaan. Mukaan kelpaa tilanne, jossa pakassa on vielä nostettavaa. */
function deadEnd() {
  for (let i = 0; ; i++) {
    const R = G.newRun({ seed: 'umpi' + i, hero: 'kaivaja', asc: 0, unl: [] }), undoS = []; R.F.quota = 5000;
    for (let h; (h = G.hint(R));) { undoS.push(JSON.stringify(R)); h.draw ? G.draw(R) : G.move(R, h.l, h.to); G.flush(); }
    if (G.cleared(R) || R.F.stock.length + R.F.waste.length < 4 || !R.F.turns || undoS.length < 8) continue;
    R.candles = 0; undoS.forEach((s, k) => { const S = JSON.parse(s); S.candles = 0; undoS[k] = JSON.stringify(S); }); return { R, undoS: undoS.slice(-8) };
  }
}
(async () => {
  const b = await chromium.launch(), html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), errs = []; let bad = 0;
  const ok = (n, c, x) => { console.log(c ? 'ok  ' : 'VIRHE', n, c ? '' : x ?? ''); if (!c) bad++; };
  const open = async s => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }), p = await c.newPage(); p.setDefaultTimeout(5000); p.on('pageerror', e => errs.push(e.stack.slice(0, 300)));
    await p.route(/^https?:/, r => r.request().url() === PAGE ? r.fulfill({ contentType: 'text/html', body: html }) : r.abort());
    await p.addInitScript(s => { localStorage.setItem('katakombi-meta-v1', JSON.stringify({ runs: 1, best: 5, learnt: true })); localStorage.setItem('katakombi-retki-v1', JSON.stringify(s)); }, s);
    await p.goto(PAGE, { waitUntil: 'domcontentloaded' }); await p.click('#cont'); await p.waitForSelector('#dlg[open]'); return p;
  };
  const text = p => p.textContent('#dlg'), look = p => p.click('.acts button:has-text("Katso pöytää")'), draw = p => p.evaluate(() => { const e = document.getElementById('board'), r = e.getBoundingClientRect(), o = { bubbles: true, pointerId: 1, clientX: r.left + 15, clientY: r.top + 15 }, t = document.elementFromPoint(o.clientX, o.clientY); t.dispatchEvent(new PointerEvent('pointerdown', o)); t.dispatchEvent(new PointerEvent('pointerup', o)); });
  const D = deadEnd(), clone = o => JSON.parse(JSON.stringify(o));
  { const p = await open(clone(D)), t = await text(p); ok('peruminen tarjotaan, kun siitä on apua', /Umpikuja/.test(t) && /Peru siirto/.test(t), t); await p.context().close(); }
  { const s = clone(D); s.undoS = Array(8).fill(JSON.stringify(s.R)); const p = await open(s), t = await text(p); // vain turhia nostoja peruttavana
    ok('retki päättyy, kun perumisesta ei ole apua', /Retki päättyy tähän/.test(t) && !/Peru siirto/.test(t) && /perumisesta ole enää apua/.test(t), t);
    await look(p); ok('Päätä retki näkyy pelissä', await p.isVisible('#quit')); await p.context().close(); }
  { const p = await open(clone(D)); await look(p); let n = 0, up = false; const F = clone(D).R.F;
    const first = F.stock.length || 1; // pakan loppuun tai kääntöön asti hiljaa, sitten ilmoitus palaa
    while (n < 120 && !up) { await draw(p); n++; await p.waitForTimeout(n < first ? 30 : 750); up = await p.evaluate(() => dlg.open); }
    const t = up ? await text(p) : ''; ok('ilmoitus palaa, kun pakka on käyty läpi', up && n >= first && /Umpikuja|Retki päättyy/.test(t), `${n} nostoa, ${first} kortin jälkeen: ${t}`); await p.context().close(); }
  ok('ei virheitä', !errs.length, errs.join('\n')); console.log(bad ? `${bad} virhettä` : 'Kaikki kunnossa'); await b.close(); process.exit(bad ? 1 : 0);
})();
