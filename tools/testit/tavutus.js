/* Pitkät nimet: sana saa jakautua riveille vain pehmeän tavuviivan kohdalta eikä saa mennä yli reunan. KUVAT=/polku tallentaa kuvakaappaukset ja lataa pelin oikeat fontit, joilla tulos kannattaa tarkistaa. */
const path = require('path'), fs = require('fs'), ROOT = process.env.KATAKOMBI || path.join(__dirname, '../..'), PAGE = 'https://katakombi.test/';
const { chromium } = require('playwright'), G = eval(fs.readFileSync(path.join(ROOT, 'src/engine.js'), 'utf8') + ';G');
(async () => {
  const b = await chromium.launch(), html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'); let bad = 0;
  const ok = (n, c, x) => { console.log(c ? 'ok  ' : 'VIRHE', n, c ? '' : x ?? ''); if (!c) bad++; };
  const open = async (w, R) => {
    const c = await b.newContext({ viewport: { width: w, height: 760 }, deviceScaleFactor: 2, reducedMotion: 'reduce' }), p = await c.newPage(); p.setDefaultTimeout(5000);
    await p.route(/^https?:/, r => r.request().url() === PAGE ? r.fulfill({ contentType: 'text/html', body: html }) : process.env.KUVAT ? r.continue() : r.abort());
    await p.addInitScript(R => { localStorage.setItem('katakombi-meta-v1', JSON.stringify({ runs: 1, best: 9, learnt: true })); localStorage.setItem('katakombi-retki-v1', JSON.stringify({ R, undoS: [] })); }, R);
    await p.goto(PAGE); await p.evaluate(() => document.fonts.ready); await p.click('#cont'); await p.waitForTimeout(150); return p;
  };
  /* Palauttaa väärästä kohdasta katkenneet ja reunan yli menevät sanat */
  const broken = (p, sel) => p.$$eval(sel, a => a.flatMap(e => { const out = [], w = document.createTreeWalker(e, 4); let t; while ((t = w.nextNode())) { let py = null; const s = t.data, g = document.createRange(); for (let i = 0; i < s.length; i++) { if (/[\s\u00AD]/.test(s[i])) { py = null; continue; } /* tavuviivan jälkeisen kirjaimen alueisiin kuuluu myös viiva, joten käytetään viimeistä */ g.setStart(t, i); g.setEnd(t, i + 1); const q = g.getClientRects(), y = q[q.length - 1].top; if (py !== null && Math.abs(y - py) > 5) out.push(s.slice(0, i) + '/' + s.slice(i)); py = y; } } if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') out.push('yli reunan: ' + e.textContent); return out; }));
  await Promise.all([320, 360, 390, 430].map(async w => { for (const [k, B] of Object.entries(G.BOSS)) {
    const R = G.newRun({ seed: 'tavutus', hero: 'kaivaja', asc: 0, unl: [] }); R.floor = B.f - 1; R.bosses[B.f] = k; G.startFloor(R, { hz: ['rauha'], rew: null }); R.F.score = R.F.quota * 2;
    const p = await open(w, R); let x = R.F.boss === k ? [] : ['väärä vartija'];
    if (await p.evaluate(() => dlg.open)) await p.click('.acts button');
    if (B.f < 9) { await p.click('#descend'); await p.waitForSelector('.beat'); x.push(...await broken(p, '.beat h2')); if (k === 'huntu') await shot(p, 'saalis-' + w); }
    /* Vartijan ovi ja esittely: edellinen kerros selvitetään ja laskeudutaan vartijan luo */
    const E = G.newRun({ seed: 'tavutus', hero: 'kaivaja', asc: 0, unl: [] }); E.floor = B.f - 2; E.bosses[B.f] = k; G.startFloor(E, { hz: ['rauha'], rew: null }); E.F.score = E.F.quota * 2; const q = await open(w, E);
    await q.click('#descend'); await q.click('#toShop'); await q.waitForSelector('#doors .boss'); x.push(...await broken(q, '#doors b')); if (k === 'huntu') await shot(q, 'vartijan-ovi-' + w);
    await q.click('#toShop'); await q.click('#toFloor'); await q.waitForSelector('#dlg[open] h2'); if (!(await q.textContent('#dlg h2')).replace('\u00AD', '').includes(B.n)) x.push('esittely puuttuu'); x.push(...await broken(q, '#dlg h2')); if (k === 'huntu') await shot(q, 'vartija-' + w); await q.context().close();
    ok(`${B.n} ${w}`, !x.length, x.join(' | ')); await p.context().close();
  } }));
  const names = Object.keys(G.HAZ);
  await Promise.all([320, 360, 390].map(async w => { for (const n of [2, 3]) { const bad = []; for (let i = 0; i < names.length; i += n) {
    const R = G.newRun({ seed: 'ovet', hero: 'kaivaja', asc: 0, unl: [] }); G.startFloor(R, { hz: ['rauha'], rew: null }); R.F.score = R.F.quota * 2; const p = await open(w, R); await p.click('#descend');
    await p.evaluate(d => { const k = 'katakombi-retki-v1', s = JSON.parse(localStorage.getItem(k)); s.R.doors = d; delete s.R.tally; delete s.R.door; s.R.shop.find(o => o.t === 'ench').c.forEach((c, j) => { c.e = ['hehku', 'kulta', 'riimu'][j]; }); sessionStorage.setItem('x', JSON.stringify(s)); }, Array.from({ length: n }, (_, j) => ({ hz: [names[(i + j) % names.length]], rew: null })));
    await p.addInitScript(() => { const x = sessionStorage.getItem('x'); if (x) localStorage.setItem('katakombi-retki-v1', x); }); await p.reload(); await p.evaluate(() => document.fonts.ready); await p.click('#cont'); await p.waitForSelector('#doors');
    bad.push(...await broken(p, '#doors b')); if (await p.locator('#doors b:has-text("tunneli")').count()) await shot(p, `ovet-${n}-${w}`); await p.click('#doors button'); bad.push(...await broken(p, '.picks span, .offer strong')); if (!i) await shot(p, `kauppa-${w}`); await p.context().close(); }
    ok(`${n} ovea ja kauppa ${w}`, !bad.length, bad.join(' | ')); } }));
  console.log(bad ? `${bad} virhettä` : 'Kaikki kunnossa'); await b.close(); process.exit(bad ? 1 : 0);
  function shot(p, n) { return process.env.KUVAT ? p.screenshot({ path: path.join(process.env.KUVAT, n + '.png') }) : null; }
})();
