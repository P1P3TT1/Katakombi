/* Kerrosten väli: saalis, oven valinta ja kauppa aarrepaikkoineen. KUVAT=/polku tallentaa kuvakaappaukset. */
const path = require('path'), fs = require('fs'), ROOT = process.env.KATAKOMBI || path.join(__dirname, '../..'), PAGE = 'https://katakombi.test/';
const { chromium } = require('playwright'), G = eval(fs.readFileSync(path.join(ROOT, 'src/engine.js'), 'utf8') + ';G');
(async () => {
  const b = await chromium.launch(), html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), errs = []; let bad = 0;
  const ok = (n, c, x) => { console.log(c ? 'ok  ' : 'VIRHE', n, c ? '' : x ?? ''); if (!c) bad++; };
  const shot = (p, n) => process.env.KUVAT ? p.screenshot({ path: path.join(process.env.KUVAT, n + '.png') }) : null;
  /* Kerros, jonka tavoite on täynnä ja jonka oven palkkio on rew */
  const start = async (rew, o = {}, w = 390, h = 844) => {
    const R = G.newRun({ seed: 'saalis', hero: o.hero || 'kaivaja', asc: o.asc || 0, omen: o.omen || null, unl: [] }); R.floor = (o.floor || 2) - 1; if (o.relics) R.relics = o.relics; if (o.potions) R.potions = o.potions;
    G.startFloor(R, { hz: ['rauha'], rew }); R.F.score = Math.round(R.F.quota * 1.6); const coins = R.coins;
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true, reducedMotion: 'reduce' }), p = await c.newPage(); p.setDefaultTimeout(5000); p.on('pageerror', e => errs.push(e.stack.slice(0, 300)));
    await p.route(/^https?:/, r => r.request().url() === PAGE ? r.fulfill({ contentType: 'text/html', body: html }) : process.env.KUVAT ? r.continue() : r.abort());
    await p.addInitScript(s => { if (!localStorage.getItem('katakombi-meta-v1')) { localStorage.setItem('katakombi-meta-v1', JSON.stringify({ runs: 1, best: 5, learnt: true, feats: s.feats })); localStorage.setItem('katakombi-retki-v1', JSON.stringify({ R: s.R, undoS: [] })); } }, { R, feats: o.feats || ['peili', 'kello', 'kaivo', 'avain', 'muste', 'kartta', 'orpo'] });
    await p.goto(PAGE, { waitUntil: 'domcontentloaded' }); await p.click('#cont'); await p.waitForTimeout(150); if (await p.evaluate(() => dlg.open)) await p.click('.acts button'); await p.click('#descend'); await p.waitForTimeout(150);
    return { p, coins, R: () => p.evaluate(() => JSON.parse(localStorage.getItem('katakombi-retki-v1')).R) };
  };
  const text = (p, s) => p.$$eval(s, a => a.map(e => e.textContent).join(' | ')), own = p => p.getAttribute('.stall .belt', 'aria-label');
  for (const [rew, title] of [['aarre', 'Löysit aarteen'], ['rohto', 'Löysit taian'], ['kynttila', 'Löysit kynttilän'], ['kolikot', '']]) {
    const { p, coins, R } = await start(rew, { floor: 4 }), t = await text(p, '.find'), S = await R();
    ok(`${rew}: löytö`, title ? t.startsWith(title) && await p.locator('.find svg').count() === 1 : t === '', t);
    const sum = +(await text(p, '.sum b')); ok(`${rew}: kolikot täsmäävät`, sum === S.coins - coins, `${sum} / ${S.coins - coins}`);
    ok(`${rew}: kauppa ei vielä näy`, !await p.locator('#toFloor, #doors').count()); await shot(p, 'saalis-' + rew);
    if (rew !== 'aarre') { await p.context().close(); continue; }
    await p.reload(); await p.click('#cont'); ok('saalis säilyy sivun latauksen yli', /Löysit aarteen/.test(await text(p, '.find')));
    await p.click('#toShop'); ok('ovet ennen kauppaa', await p.locator('#doors button').count() === 2 && !await p.locator('#toFloor').count()); await shot(p, 'ovet');
    await p.reload(); await p.click('#cont'); ok('oven valinta säilyy latauksen yli', await p.locator('#doors').count() === 1); // sama tila kuin vanhassa kauppanäkymässä tallennetulla retkellä
    const before = JSON.stringify((await R()).shop); await p.click('#doors [data-d="1"]'); const name = await text(p, '.next strong'); ok('oven valinta on lopullinen', !await p.locator('#doors').count() && (await R()).door === 1 && JSON.stringify((await R()).shop) === before, name);
    ok('kauppa aukeaa ilman saalista', await p.locator('#toFloor').count() === 1 && !await p.locator('.loot').count() && (await R()).tally === undefined);
    ok('paikat näkyvissä', await p.locator('#shop .belt button').count() === 8 && await p.locator('#shop .belt [data-r]').count() === 2 && /2 \/ 5/.test(await own(p)), await own(p)); await shot(p, 'kauppa');
    await p.click('#shop .belt [data-r]'); await p.click('.acts button:nth-child(2)'); ok('myynti vapauttaa paikan', /1 \/ 5/.test(await own(p)));
    await p.reload(); await p.click('#cont'); ok('latauksen jälkeen suoraan kauppaan', await p.locator('#toFloor').count() === 1);
    const D = (await R()).doors[1]; await p.click('#toFloor'); await p.waitForTimeout(100); { const S = await R(); ok('valittu ovi vie oikeaan kerrokseen', S.floor === 5 && S.door === undefined && (S.F.boss ? D.boss === S.F.boss : S.F.hz.join() === D.hz.join() && S.F.rew === D.rew), JSON.stringify([D, S.F.hz])); } await p.context().close();
  }
  { const { p } = await start('aarre', { relics: ['lapio', 'hiili', 'veri', 'noppa', 'lasi'], potions: ['soihtu', 'kutsu', 'viima'] }, 360, 640); ok('täydet paikat', /Aarrepaikat täynnä/.test(await text(p, '.loot div')) && !await p.locator('.find').count()); await shot(p, 'saalis-taynna');
    await p.click('#toShop'); await p.click('#toShop'); { const R1 = await p.evaluate(() => JSON.parse(localStorage.getItem('katakombi-retki-v1')).R.shop.map(o => ({ relic: 'Aarre', potion: 'Taika' }[o.t] || ''))), k = await p.$$eval('.offer:not(.won)', a => a.map(e => e.querySelector('.kind')?.textContent || '')); ok('tuotteen tyyppi näkyy', k.join() === R1.join() && k.includes('Aarre') && k.includes('Taika'), k.join() + ' / ' + R1.join()); }
    ok('täysi vyö', !await p.locator('#shop .belt :disabled').count() && /5 \/ 5, taikoja 3 \/ 3/.test(await own(p))); await shot(p, 'kauppa-taynna');
    { const m = await p.evaluate(() => { const s = document.getElementById('shop'), box = e => e.getBoundingClientRect(); s.scrollTop = 420; const st = document.querySelector('.stall'), r = box(st), hit = document.elementFromPoint(180, 4), b = document.querySelector('.stall .belt button'), q = box(b); return { scroll: s.scrollTop, top: r.top, h: r.height, peitto: st.contains(hit), nappi: b.contains(document.elementFromPoint(q.x + 9, q.y + 9)) }; }); ok('yläosa pysyy näkyvissä', m.scroll > 300 && m.top <= 0.5 && m.top >= -1 && m.h < 125 && m.peitto && m.nappi, JSON.stringify(m)); await shot(p, 'kauppa-vieritetty'); }
    await p.click('#shop .belt [data-p="1"]'); ok('taian kuvaus kaupassa', /pienimmän kortin/.test(await p.textContent('#dlg'))); await p.context().close(); }
  for (const hero of ['kauppias', 'kaivaja']) { const { p, R } = await start('kolikot', { hero }), k = hero === 'kauppias', off = k ? 1 : 0; await p.click('#toShop'); await p.click('#toShop').catch(() => {}); if (await p.locator('#doors').count()) await p.click('#doors [data-d="0"]');
    const S = await R(), base = o => o.t === 'relic' ? G.RELICS[o.k].p : o.t === 'potion' ? G.POTIONS[o.k].p : o.t === 'candle' ? 8 : 4; ok(`${hero}: hinnat`, S.shop.every(o => o.p === base(o) - off), JSON.stringify(S.shop)); ok(`${hero}: ensimmäinen vaihto`, (await text(p, '#rr')) === (k ? 'Vaihda valikoima ilmaiseksi' : 'Vaihda valikoima, 2 kolikkoa'), await text(p, '#rr')); await shot(p, 'kauppa-' + hero);
    await p.click('#rr'); const T = await R(); ok(`${hero}: vaihdon hinta`, T.coins === S.coins - (k ? 0 : 2) && T.reroll === (k ? 2 : 3) && T.shop.every(o => o.p === base(o) - off), `${S.coins} > ${T.coins}, ${T.reroll}`); await p.context().close(); }
  { const { p } = await start('rohto', { floor: 3, asc: 6, feats: [], omen: 'perinto', relics: ['lapio'] }, 360, 640); ok('vartija, saavutus ja kirous', /voitettu/.test(await text(p, 'h2')) && /Saavutus: Haudan yli/.test(await text(p, '.won')) && await p.locator('.loot .kirous').count() === 1); await shot(p, 'saalis-vartija');
    const w = await p.evaluate(() => { const s = document.getElementById('shop'); return s.scrollWidth <= s.clientWidth; }); ok('ei sivuttaisvieritystä', w); await p.click('#toShop'); await shot(p, 'ovet-taso7'); await p.click('#doors button'); ok('Perintö: kolme aarrepaikkaa', /1 \/ 3/.test(await own(p)) && await p.locator('#shop .belt button').count() === 6, await own(p)); await shot(p, 'kauppa-perinto'); await p.context().close(); }
  /* Valikko joka näkymässä: alkuvalikosta palataan samaan näkymään, ja luovutus päättää retken */
  for (const [w, h] of [[320, 560], [390, 844]]) { const { p, R } = await start('aarre', { floor: 4 }, w, h);
    for (const [n, sel, next] of [['saalis', '.loot', '#toShop'], ['ovi', '#doors', '#doors button'], ['kauppa', '#toFloor', '']]) {
      const a = JSON.stringify(await R()); await shot(p, `valikko-${n}-${w}`); await p.click('#shop .menu'); await p.click('.acts button:has-text("Alkuvalikkoon")'); ok(`${n} ${w}: alkuvalikko`, await p.isVisible('#title'));
      await p.click('#cont'); ok(`${n} ${w}: paluu samaan näkymään`, await p.locator(sel).count() === 1 && JSON.stringify(await R()) === a);
      ok(`${n} ${w}: ei sivuttaisvieritystä`, await p.evaluate(() => { const s = document.getElementById('shop'); return s.scrollWidth <= s.clientWidth && [...s.querySelectorAll('.top *,.stall h3 *')].every(e => e.getBoundingClientRect().right <= innerWidth); })); if (next) await p.click(next); }
    await p.click('#shop .menu'); await p.click('.acts .danger'); await p.click('.acts .danger'); const t = await p.textContent('#dlg'); ok(`luovutus kaupassa ${w}`, /päättyi kerrokseen 4/.test(t) && !/puuttumaan/.test(t) && await p.evaluate(() => !localStorage.getItem('katakombi-retki-v1')), t); await p.context().close(); }
  /* Koko pakka pelattu, tavoite vajaa: kerros on selvitetty, ja peli kertoo miksi */
  for (const [floor, full] of [[4, 0], [4, 1], [9, 0], [9, 1]]) {
    const R = G.newRun({ seed: 'pakka', hero: 'kaivaja', asc: 0, unl: [] }); R.floor = floor - 1; G.startFloor(R, { hz: ['rauha'], rew: null }); const F = R.F;
    Object.assign(F, { stock: [], waste: [], tab: [[12], [], [], [], [], [], []], found: [0, 1, 2, 3].map(s => [...Array(s ? 13 : 12).keys()].map(r => s * 13 + r)), up: Array(52).fill(true), scored: Array(52).fill(true), open: true, score: full ? F.quota : F.quota - 365 });
    const c = await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, reducedMotion: 'reduce' }), p = await c.newPage(); p.setDefaultTimeout(5000); p.on('pageerror', e => errs.push(e.stack.slice(0, 300)));
    await p.route(/^https?:/, r => r.request().url() === PAGE ? r.fulfill({ contentType: 'text/html', body: html }) : process.env.KUVAT ? r.continue() : r.abort());
    await p.addInitScript(R => { localStorage.setItem('katakombi-meta-v1', JSON.stringify({ runs: 1, best: 9, learnt: true })); localStorage.setItem('katakombi-retki-v1', JSON.stringify({ R, undoS: [] })); }, R);
    await p.goto(PAGE, { waitUntil: 'domcontentloaded' }); await p.click('#cont'); await p.waitForTimeout(150); await p.click('#finish'); await p.waitForSelector(floor < 9 ? '.loot' : '#dlg[open]');
    const t = await p.textContent(floor < 9 ? '#shopIn' : '#dlg'); ok(`koko pakka, kerros ${floor}, tavoite ${full ? 'täynnä' : 'vajaa'}`, /selvitetty|voitettu/.test(t) && /puuttumaan 365 pistettä/.test(t) === !full, t.slice(0, 300)); await shot(p, `pakka-${floor}-${full}`); await c.close();
  }
  ok('ei virheitä', !errs.length, errs.join('\n')); console.log(bad ? `${bad} virhettä` : 'Kaikki kunnossa'); await b.close(); process.exit(bad ? 1 : 0);
})();
