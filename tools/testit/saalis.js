/* Kerroksen saalisnäkymä ja kaupan aarrepaikat. KUVAT=/polku tallentaa kuvakaappaukset. */
const path = require('path'), fs = require('fs'), ROOT = process.env.KATAKOMBI || path.join(__dirname, '../..'), PAGE = 'file://' + path.join(ROOT, 'index.html');
const { chromium } = require('playwright'), G = eval(fs.readFileSync(path.join(ROOT, 'src/engine.js'), 'utf8') + ';G');
(async () => {
  const b = await chromium.launch(), errs = []; let bad = 0;
  const ok = (n, c, x) => { console.log(c ? 'ok  ' : 'VIRHE', n, c ? '' : x ?? ''); if (!c) bad++; };
  const shot = (p, n) => process.env.KUVAT ? p.screenshot({ path: path.join(process.env.KUVAT, n + '.png') }) : null;
  /* Kerros, jonka tavoite on täynnä ja jonka oven palkkio on rew */
  const start = async (rew, o = {}, w = 390, h = 844) => {
    const R = G.newRun({ seed: 'saalis', hero: 'kaivaja', asc: o.asc || 0, omen: o.omen || null, unl: [] }); R.floor = (o.floor || 2) - 1; if (o.relics) R.relics = o.relics; if (o.potions) R.potions = o.potions;
    G.startFloor(R, { hz: ['rauha'], rew }); R.F.score = Math.round(R.F.quota * 1.6); const coins = R.coins;
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true, reducedMotion: 'reduce' }), p = await c.newPage(); p.on('pageerror', e => errs.push(e.stack.slice(0, 300)));
    if (!process.env.KUVAT) await p.route(/^https?:/, r => r.abort());
    await p.addInitScript(s => { if (!localStorage.getItem('katakombi-meta-v1')) { localStorage.setItem('katakombi-meta-v1', JSON.stringify({ runs: 1, best: 5, learnt: true, feats: s.feats })); localStorage.setItem('katakombi-retki-v1', JSON.stringify({ R: s.R, undoS: [] })); } }, { R, feats: o.feats || ['peili', 'kello', 'kaivo', 'avain', 'muste', 'kartta', 'orpo'] });
    await p.goto(PAGE, { waitUntil: 'domcontentloaded' }); await p.click('#cont'); await p.waitForTimeout(150); if (await p.evaluate(() => dlg.open)) await p.click('.acts button'); await p.click('#descend'); await p.waitForTimeout(150);
    return { p, coins, R: () => p.evaluate(() => JSON.parse(localStorage.getItem('katakombi-retki-v1')).R) };
  };
  const text = (p, s) => p.$$eval(s, a => a.map(e => e.textContent).join(' | '));
  for (const [rew, title] of [['aarre', 'Löysit aarteen'], ['rohto', 'Löysit taian'], ['kynttila', 'Löysit kynttilän'], ['kolikot', '']]) {
    const { p, coins, R } = await start(rew), t = await text(p, '.find'), S = await R();
    ok(`${rew}: löytö`, title ? t.startsWith(title) && await p.locator('.find svg').count() === 1 : t === '', t);
    const sum = +(await text(p, '.sum b')); ok(`${rew}: kolikot täsmäävät`, sum === S.coins - coins, `${sum} / ${S.coins - coins}`);
    ok(`${rew}: kauppa ei vielä näy`, !await p.locator('#doors').count()); await shot(p, 'saalis-' + rew);
    if (rew !== 'aarre') { await p.context().close(); continue; }
    await p.reload(); await p.click('#cont'); ok('saalis säilyy sivun latauksen yli', /Löysit aarteen/.test(await text(p, '.find')));
    await p.click('#toShop'); ok('kauppa aukeaa ilman saalista', await p.locator('#doors').count() === 1 && !await p.locator('.loot').count() && (await R()).tally === undefined);
    ok('paikat näkyvissä', await p.locator('#shop .belt button').count() === 8 && await p.locator('#shop .belt [data-r]').count() === 2 && /2 \/ 5/.test(await text(p, '.own')), await text(p, '.own')); await shot(p, 'kauppa');
    await p.click('#shop .belt [data-r]'); await p.click('.acts button:nth-child(2)'); ok('myynti vapauttaa paikan', /1 \/ 5/.test(await text(p, '.own')));
    await p.reload(); await p.click('#cont'); ok('latauksen jälkeen suoraan kauppaan', await p.locator('#doors').count() === 1); await p.context().close();
  }
  { const { p } = await start('aarre', { relics: ['lapio', 'hiili', 'veri', 'noppa', 'lasi'], potions: ['soihtu', 'kutsu', 'viima'] }, 360, 640); ok('täydet paikat', /Aarrepaikat täynnä/.test(await text(p, '.loot div')) && !await p.locator('.find').count()); await shot(p, 'saalis-taynna');
    await p.click('#toShop'); ok('täysi vyö', !await p.locator('#shop .belt :disabled').count() && /5 \/ 5, taikoja 3 \/ 3/.test(await text(p, '.own'))); await shot(p, 'kauppa-taynna');
    await p.click('#shop .belt [data-p="1"]'); ok('taian kuvaus kaupassa', /pienimmän kortin/.test(await p.textContent('#dlg'))); await p.context().close(); }
  { const { p } = await start('rohto', { floor: 3, asc: 6, feats: [], omen: 'perinto', relics: ['lapio'] }, 360, 640); ok('vartija, saavutus ja kirous', /voitettu/.test(await text(p, 'h2')) && /Saavutus: Haudan yli/.test(await text(p, '.won')) && await p.locator('.loot .kirous').count() === 1); await shot(p, 'saalis-vartija');
    const w = await p.evaluate(() => { const s = document.getElementById('shop'); return s.scrollWidth <= s.clientWidth; }); ok('ei sivuttaisvieritystä', w); await p.click('#toShop'); ok('Perintö: kolme aarrepaikkaa', /1 \/ 3/.test(await text(p, '.own')) && await p.locator('#shop .belt button').count() === 6, await text(p, '.own')); await shot(p, 'kauppa-perinto'); await p.context().close(); }
  ok('ei virheitä', !errs.length, errs.join('\n')); console.log(bad ? `${bad} virhettä` : 'Kaikki kunnossa'); await b.close(); process.exit(bad ? 1 : 0);
})();
