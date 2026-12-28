/* Aloitusopastus ja kiellettyjen siirtojen selitykset. KUVAT=/polku tallentaa kuvakaappaukset. */
const path = require('path'), fs = require('fs'), ROOT = process.env.KATAKOMBI || path.join(__dirname, '../..'), PAGE = 'file://' + path.join(ROOT, 'index.html');
const { chromium } = require('playwright'), G = eval(fs.readFileSync(path.join(ROOT, 'src/engine.js'), 'utf8') + ';G');
const id = s => 'SHDC'.indexOf(s[0]) * 13 + +s.slice(1) - 1;
let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'ok   ' : 'VIRHE', n, x); };
(async () => {
  const b = await chromium.launch(), errs = [];
  const open = async (meta, S, w = 390, h = 700) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, reducedMotion: 'reduce' }), p = await c.newPage(); p.on('pageerror', e => errs.push(e.stack)); await p.route(/^https?:/, r => r.abort());
    await p.addInitScript(([m, s]) => { if (m) localStorage.setItem('katakombi-meta-v1', JSON.stringify(m)); if (s) localStorage.setItem('katakombi-retki-v1', JSON.stringify(s)); }, [meta, S]);
    await p.goto(PAGE, { waitUntil: 'domcontentloaded' }); return p; };
  const shot = (p, n) => process.env.KUVAT && p.screenshot({ path: path.join(process.env.KUVAT, n + '.png') });
  const h2 = p => p.evaluate(() => dlg.open ? dlg.querySelector('h2').textContent : ''), say = p => p.textContent('#say'), card = (p, c) => p.locator(`#stage .card[data-id="${id(c)}"]`);
  const drag = async (p, a, to) => { const r = await a.boundingBox(), x = r.x + r.width / 2, y = r.y + 12; await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + 20, y + 20); await p.mouse.move(to.x, to.y, { steps: 4 }); await p.mouse.up(); };
  const mid = async a => { const r = await a.boundingBox(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };

  // uusi pelaaja, koko opastus
  for (const [w, h] of [[390, 700], [320, 560], [844, 390]]) {
    const p = await open(null, null, w, h), t = `${w}x${h}`; await p.click('#new'); ok(t + ' kysymys', /tuttu/.test(await h2(p))); await shot(p, t + '-0'); await p.click('.acts .go');
    const next = p.locator('.acts .go');
    ok(t + ' seuraava lukossa', await next.isDisabled()); await shot(p, t + '-1'); await card(p, 'H12').click(); ok(t + ' väärä väri', /punainen/.test(await say(p))); await shot(p, t + '-1b');
    await drag(p, card(p, 'S12'), { x: 5, y: 5 }); ok(t + ' ohi pudotettu palaa', await next.isDisabled());
    await drag(p, card(p, 'S12'), await mid(card(p, 'H13'))); ok(t + ' raahaus', await next.isEnabled(), await say(p)); await shot(p, t + '-1c'); await next.click();
    await card(p, 'H13').click(); ok(t + ' kuningas viimeisenä', /viimeisenä/.test(await say(p))); await card(p, 'H2').click(); await shot(p, t + '-2'); await next.click();
    await shot(p, t + '-3'); await card(p, 'D7').click(); await p.waitForTimeout(100); await shot(p, t + '-3b'); await next.click();
    await card(p, 'C9').click({ position: { x: 9, y: 9 } }); ok(t + ' pakkaan ohjaus', /pakkaa/.test(await say(p))); await card(p, 'H8').click(); ok(t + ' nosto', await next.isDisabled()); await shot(p, t + '-4'); await card(p, 'H8').click(); await shot(p, t + '-4b'); await next.click();
    ok(t + ' lopuksi', /toimii/.test(await h2(p))); await shot(p, t + '-5'); ok(t + ' ei vaakavieritystä', await p.evaluate(() => dlg.scrollWidth <= dlg.clientWidth)); await next.click();
    ok(t + ' peli alkoi', await p.evaluate(() => !dlg.open && !document.getElementById('game').hidden)); await p.context().close();
  }
  { const p = await open(null); await p.click('#new'); await p.click('.acts button:nth-child(2)'); ok('osaan jo: vain pelin ydin', /toimii/.test(await h2(p))); await p.click('.acts .go'); ok('peli alkoi', await p.isVisible('#game')); }
  { const p = await open(null); await p.click('#daily'); await p.click('.acts .go'); ok('päivän retki kysyy', /tuttu/.test(await h2(p))); await p.click('.acts .go'); await p.click('.acts button:nth-child(2)'); ok('ohitus', /toimii/.test(await h2(p))); await p.click('.acts .go'); ok('päivän retki alkoi', await p.isVisible('#game')); }
  { const p = await open({ runs: 1, best: 1 }); await p.click('#new'); await p.click('.acts button:nth-child(2)'); ok('palaava aloittelija', /Uusi retki/.test(await h2(p))); }
  { const p = await open({ runs: 5, best: 4 }); await p.click('#new'); ok('kokenut ei saa kysymystä', /Uusi retki/.test(await h2(p))); }

  // kaverin tilanne: K♥ ässän päälle ja Q♥ kuninkaan päälle
  const R = G.newRun({ seed: 'x', hero: 'kaivaja' }), F = R.F, used = new Set();
  const want = [['H13'], ['H10'], ['D7'], ['H12'], ['D9'], ['C3'], ['C2']].map(a => a.map(id)), found = [['S1'], ['H1'], [], []].map(a => a.map(id)); [...want, ...found].flat().forEach(c => used.add(c)); used.add(id('H5'));
  const rest = [...Array(52).keys()].filter(c => !used.has(c)); F.up.fill(false);
  F.tab = want.map((t, i) => [...rest.splice(0, i), ...t]); F.found = found; F.waste = [id('H5')]; F.stock = rest; [...want.flat(), ...found.flat(), id('H5')].forEach(c => { F.up[c] = F.seen[c] = true; }); F.fan = 1; F.score = 130;
  const p = await open({ runs: 1, best: 1, learnt: true }, { R, undoS: [] }); await p.click('#cont'); await p.waitForTimeout(900);
  const c = s => p.locator(`#board .card[data-id="${id(s)}"]`), T = async () => p.evaluate(() => { const t = document.getElementById('toast'), x = t.hidden ? '' : t.textContent; t.hidden = true; return x.replace(/\uFE0E/g, ''); });
  const dropped = async (a, z, re) => { await drag(p, c(a), await mid(c(z))); const t = await T(); ok(`${a} -> ${z}`, re.test(t), t); };
  await dropped('H13', 'H1', /seuraavaksi 2♥/); await dropped('H12', 'H13', /K♥ päälle käy Q♠ tai Q♣/); await shot(p, 'poyta');
  { await drag(p, c('H12'), await mid(c('H13'))); const k = await p.$$eval('#toast .kc', a => a.map(e => e.textContent.replace(/\uFE0E/g, '') + (e.classList.contains('r') ? ' punainen' : ' musta'))); ok('korttien värit tekstissä', k.join() === 'K♥ punainen,Q♠ musta,Q♣ musta', k.join()); await shot(p, 'varit'); }
  await dropped('H5', 'S1', /2♠/); await dropped('C2', 'S1', /2♠/);
  const s = await p.locator('#board .slot').nth(3).boundingBox(); await drag(p, c('C3'), { x: s.x + s.width / 2, y: s.y + s.height / 2 }); { const t = await T(); ok('tyhjä peruspino', /vain ässä/.test(t), t); }
  { const r = await c('H12').boundingBox(); await drag(p, c('H12'), { x: r.x + r.width / 2, y: r.y + 60 }); ok('omalle paikalle: ei viestiä', await T() === ''); }
  await c('H13').click(); { const t = await T(); ok('napautus K♥', /pohjalla/.test(t), t); } await c('D9').click(); { const t = await T(); ok('napautus 9♦', /10♠ tai 10♣ päälle tai peruspinoon kortin 8♦ jälkeen/.test(t), t); }
  const tila = () => p.evaluate(() => localStorage.getItem('katakombi-retki-v1')); await p.click('#help'); const ennen = JSON.parse(await tila()).R; await p.click('#teach'); ok('harjoitus kesken pelin', /väri/.test(await h2(p))); await card(p, 'S12').click(); await p.click('.acts button:nth-child(2)');
  ok('retki säilyi', await p.evaluate(() => !dlg.open) && JSON.stringify(JSON.parse(await tila()).R) === JSON.stringify(ennen));
  { // tavoite täyttyy: ilmoitus ylityksen kolikoista, paitsi viimeisessä kerroksessa
    for (const floor of [1, 9]) { const S = JSON.parse(JSON.stringify(R)); S.floor = floor; S.F.score = S.F.quota - 5; S.F.tab[6][S.F.tab[6].length - 1] = id('H2'); const i = S.F.tab[6].length - 1; S.F.stock = S.F.stock.map(c => c === id('H2') ? id('C2') : c); S.F.tab.forEach((t, p) => t.forEach((c, k) => { if (c === id('H2') && !(p === 6 && k === i)) t[k] = id('C2'); })); S.F.up[id('H2')] = S.F.seen[id('H2')] = true; S.F.up[id('C2')] = false;
      const q = await open({ runs: 1, best: floor, learnt: true }, { R: S, undoS: [] }); await q.click('#cont'); await q.waitForTimeout(100); await q.locator(`#board .card[data-id="${id('H2')}"]`).click(); const t = await q.textContent('#toast'); ok(`tavoite täynnä, kerros ${floor}`, /Tavoite täynnä/.test(t) && /kolikoita/.test(t) === (floor < 9), t); await shot(q, 'tavoite' + floor); if (floor === 1) { await q.click('#help'); await q.locator('#dlg li', { hasText: 'Tavoitteen ylitys' }).scrollIntoViewIfNeeded(); await shot(q, 'saanto'); } await q.context().close(); } }
  // mittarin kolikot vastaavat kaupan palkkiota
  for (const [floor, score, n, w] of [[1, 115, -1, 390], [1, 130, 0, 390], [1, 180, 1, 390], [1, 300, 3, 390], [1, 420, 5, 320], [8, 5075, 5, 320], [7, 4100, 5, 360], [8, 5076, 5, 375], [8, 5077, 5, 390], [9, 5000, -1, 390]]) {
    const S = JSON.parse(JSON.stringify(R)); S.floor = floor; S.F.score = score; S.F.quota = G.QUOTA[floor - 1]; S.F.kombi = floor > 6 ? 14 : 3; const q = await open({ runs: 1, best: floor, learnt: true }, { R: S, undoS: [] }, w, 640); await q.click('#cont'); await q.waitForTimeout(60);
    const m = await q.evaluate(() => { const e = document.getElementById('extra'), g = document.createRange(); g.selectNodeContents(document.getElementById('pts')); return { n: e.hidden ? -1 : e.querySelectorAll('svg').length, free: e.hidden || g.getBoundingClientRect().right <= e.getBoundingClientRect().left }; });
    await shot(q, `mittari-${floor}-${score}`); let loot = 0; if (n > 0) { await q.click('#descend'); loot = await q.evaluate(() => +([...document.querySelectorAll('.loot div')].find(d => /ylitys/.test(d.textContent))?.querySelector('b').textContent || 0)); }
    ok(`mittari ${score} / ${S.F.quota}`, m.n === n && m.free && (n < 1 || loot === n), JSON.stringify({ ...m, loot })); await q.context().close(); }
  ok('ei virheitä', !errs.length, errs.join('\n')); console.log(bad ? `${bad} virhettä` : 'Kaikki kunnossa'); await b.close(); process.exit(bad ? 1 : 0);
})();
