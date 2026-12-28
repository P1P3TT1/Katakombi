/* Keskeneräinen retki versiopäivityksen yli. Vanha versio tallentaa retken eri kohdissa, ja sama tallennus jatketaan sekä vanhalla että uudella versiolla samoilla valinnoilla.
   Lopputilan pitää olla täsmälleen sama. Vanhat versiot annetaan git-viitteinä: node tools/testit/paivitys.js origin/main */
const path = require('path'), fs = require('fs'), { execFileSync } = require('child_process'), ROOT = process.env.KATAKOMBI || path.join(__dirname, '../..');
const { chromium } = require('playwright'), URL_ = 'https://katakombi.test/', KEY = 'katakombi-retki-v1';
const refs = process.argv.slice(2); if (!refs.length) refs.push('origin/main');
const show = (r, f) => execFileSync('git', ['show', r + ':' + f], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1e8 }), NEW = fs.readFileSync(process.env.UUSI || path.join(ROOT, 'index.html'), 'utf8');
(async () => {
  const b = await chromium.launch(); let bad = 0, good = 0; const errs = [];
  const open = async (html, store) => {
    const c = await b.newContext({ viewport: { width: 390, height: 800 }, reducedMotion: 'reduce' }), p = await c.newPage(); p.setDefaultTimeout(6000); p.on('pageerror', e => errs.push(e.message));
    await c.route(/.*/, r => r.request().url() === URL_ ? r.fulfill({ contentType: 'text/html', body: html }) : r.abort());
    await p.addInitScript(s => { if (!localStorage.length) for (const k in s) localStorage.setItem(k, s[k]); }, store); await p.goto(URL_, { waitUntil: 'domcontentloaded' });
    await p.click('#cont'); await p.waitForTimeout(60); await meet(p); return p;
  };
  const meet = async p => { if (await p.evaluate(() => dlg.open && /Kohtaa/.test(dlg.textContent))) await p.click('.acts button'); };
  const store = p => p.evaluate(() => ({ ...localStorage })), save = p => p.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);
  const screen = p => p.evaluate(() => { const $ = s => document.querySelector(s); return !$('#game').hidden ? 'peli' : $('#toFloor') ? 'kauppa, ovi valittu' : $('.offer>.go') ? 'kauppa' : $('#doors') ? 'ovet' : 'saalis'; });
  /* Pelaa n napautusta: ensimmäinen siirrettävä kortti, muuten nosto. Sama järjestys kaikissa versioissa. */
  const play = async (p, G, n) => { for (let i = 0; i < n; i++) { const R = (await save(p)).R, F = R.F; let t = null;
    for (const a of F.tab) { const id = G.last(a); if (id != null && [0, 1, 2, 3].some(f => G.canFound(R, id, f))) { t = id; break; } }
    if (t == null && F.waste.length) { const id = G.last(F.waste); if ([0, 1, 2, 3].some(f => G.canFound(R, id, f)) || F.tab.some((_, q) => G.canTab(R, id, q))) t = id; }
    await p.evaluate(t => { const e = document.querySelector(t == null ? '#board .slot' : `#board .card[data-id="${t}"]`), o = { bubbles: true, clientX: 50, clientY: 50, pointerId: 1 }; e.dispatchEvent(new PointerEvent('pointerdown', o)); document.getElementById('board').dispatchEvent(new PointerEvent('pointerup', o)); }, t); } };
  /* Kerrosten väli loppuun: ostaa ensimmäisen mahdollisen, myy yhden aarteen, valitsee oven d. at kutsutaan jokaisessa näkymässä. */
  const pass = async (p, d, did, at) => { for (let i = 0; i < 12; i++) { const s = await screen(p); if (s === 'peli') return; if (at) await at(s + (did.n ? `, ${did.n} tehty` : ''), { ...did });
    if (/kauppa/.test(s) && did.n < 2) { if (!did.n) { const o = await p.$('.offer>.go:not([disabled])'); if (o) await o.click(); } else if (await p.$('#shop [data-r]')) { await p.click('#shop [data-r]'); await p.click('.acts button:nth-child(2)'); } did.n++; }
    else await p.locator(s === 'saalis' ? '#toShop' : s === 'kauppa, ovi valittu' ? '#toFloor' : `#doors [data-d="${d}"]`).click().catch(async () => p.click('#toShop')); await p.waitForTimeout(30); await meet(p); } throw Error('väli ei päättynyt'); };
  const clean = s => { const R = JSON.parse(JSON.stringify(s.R)); delete R.tally; delete R.door; if (R.loot) R.loot = R.loot.map(l => l.slice(0, 2)); return JSON.stringify([R, s.undoS.length, s.log.T.floors.map(f => [f.n, f.result, f.coins, f.score, f.relics, f.held]), s.log.T.shops.map(x => [x.after, x.coins, x.offers, x.doors, x.did.slice().sort()])]); };
  const diff = (a, b) => { let i = 0; while (a[i] === b[i]) i++; return `\n   vanha …${a.slice(Math.max(0, i - 60), i + 80)}\n   uusi  …${b.slice(Math.max(0, i - 60), i + 80)}`; };
  const check = (n, a, z) => { if (a === z) good++; else { bad++; console.log('VIRHE', n, diff(a, z)); } };
  const one = async (ref, [name, o]) => {
    const html = show(ref, 'index.html'), G = eval(show(ref, 'src/engine.js') + ';G'), R = G.newRun({ seed: 'paivitys' + name, hero: o.hero || 'kaivaja', asc: o.asc || 0, omen: o.omen || null, daily: o.daily, unl: ['kello', 'kaivo'] });
    R.floor = o.floor - 1; R.coins += 12; R.potions = ['viima']; R.relics.push('kaiku', 'arkku'); G.startFloor(R, { hz: ['rauha'], rew: o.rew }); R.F.score = Math.round(R.F.quota * 1.3); // tavoite valmiiksi täynnä, jotta kerroksen voi päättää
    const meta = JSON.stringify({ runs: 3, best: 9, learnt: true, asc: 7, feats: ['peili', 'kello', 'kaivo'], daily: o.daily ? { [o.daily]: { floor: o.floor } } : {} });
    const finish = async (p, d, did) => { if (await screen(p) === 'peli' && !did.passed) { await play(p, G, 4); await p.click('#descend'); await p.waitForTimeout(30); } if (o.floor === 9) { const M = JSON.parse((await store(p))['katakombi-meta-v1']); return JSON.stringify([await p.textContent('#dlg h2'), await p.textContent('#dlg dl'), M.wins, M.pts, M.asc, (await store(p))[KEY]]); }
      await pass(p, d, did); await play(p, G, 3); return clean(await save(p)); };
    const branch = async (label, st, d, did) => { const out = []; for (const h of [html, NEW]) { const p = await open(h, st), s0 = JSON.parse(st[KEY]), s1 = await save(p); if (h === NEW) check(`${ref} ${name}: ${label}, avautuu muuttumattomana`, JSON.stringify(s0.R), JSON.stringify(s1.R)); out.push(await finish(p, d, { ...did })); await p.context().close(); } check(`${ref} ${name}: ${label}, ovi ${d}`, ...out); };
    const p = await open(html, { [KEY]: JSON.stringify({ R, undoS: [] }), 'katakombi-meta-v1': meta }); await play(p, G, 6); const pts = [['kesken kerroksen', await store(p), {}]];
    pts[0][2] = { n: 0 }; if (o.floor < 9) { await p.click('#descend'); await p.waitForTimeout(30); await pass(p, 0, { n: 0 }, async (s, did) => pts.push([s, await store(p), did])); pts.push(['seuraavan kerroksen alku', await store(p), { n: 0 }]); }
    await p.context().close();
    for (const [label, st, did] of pts) for (const d of label === 'kesken kerroksen' || /alku|ovi valittu/.test(label) ? [0] : [0, 1]) { if (label === 'seuraavan kerroksen alku') { const s = [], a = JSON.parse(st[KEY]); for (const h of [html, NEW]) { const q = await open(h, st); await play(q, G, 6); s.push(clean(await save(q))); await q.context().close(); } check(`${ref} ${name}: ${label}`, ...s); continue; }
      if (d && JSON.parse(st[KEY]).R.doors.length < 2) continue; await branch(label, st, d, did); }
    return `${ref} ${name}: ${pts.map(x => x[0]).join(' / ')}`;
  };
  const cases = [['aarre', { floor: 1, rew: 'aarre' }], ['taika', { floor: 4, rew: 'rohto', hero: 'kauppias', asc: 1 }], ['vartijan edellä', { floor: 5, rew: 'kynttila', omen: 'temppeli' }], ['vartijakerros', { floor: 3, asc: 6 }], ['päivän retki', { floor: 7, rew: 'kolikot', hero: 'meedio', daily: '2026-12-28' }], ['viimeinen kerros', { floor: 9 }]];
  const jobs = refs.flatMap(r => cases.map(c => [r, c])); const work = async () => { for (let j; j = jobs.shift();) { try { console.log('ajettu', await one(...j)); } catch (e) { bad++; console.log('VIRHE', j[0], j[1][0], e.message.slice(0, 300)); } } };
  /* Uudella valittu ovi, sitten kerroksen vaihto vanhalla (selaimen välimuistista) ja taas uusi: seuraava ovi pitää yhä saada valita itse */
  const back = async ref => { const html = show(ref, 'index.html'), G = eval(show(ref, 'src/engine.js') + ';G'), R = G.newRun({ seed: 'takaisin', hero: 'kaivaja', unl: [] }); R.F.score = 500;
    let p = await open(NEW, { [KEY]: JSON.stringify({ R, undoS: [] }), 'katakombi-meta-v1': '{"runs":2,"best":5,"learnt":true}' }); await p.click('#descend'); await p.click('#toShop'); await p.click('#doors [data-d="1"]'); let st = await store(p); await p.context().close();
    p = await open(html, st); await pass(p, 1, { n: 2 }); st = await store(p); await p.context().close(); const s = JSON.parse(st[KEY]); s.R.floor = 4; s.R.F.boss = null; s.R.F.score = 5000; st[KEY] = JSON.stringify(s);
    p = await open(NEW, st); await p.click('#descend'); await p.click('#toShop'); check(`${ref}: välillä vanha versio`, 'ovet', await screen(p)); await p.context().close(); };
  await Promise.all([...[1, 2, 3].map(work), back(refs[0])]); if (errs.length) { bad++; console.log('sivuvirheet', [...new Set(errs)]); }
  console.log(`${good} vertailua täsmää, ${bad} virhettä`); await b.close(); process.exit(bad ? 1 : 0);
})();
