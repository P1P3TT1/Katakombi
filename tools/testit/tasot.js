/* Kulkijakohtaiset vaikeustasot: vanhojen tallennusten siirtymä, avaaminen voitosta, päivän retki, laitteiden yhdistäminen ja valintaikkuna */
const path = require('path'), fs = require('fs'), ROOT = process.env.KATAKOMBI || path.join(__dirname, '../..');
const { chromium } = require('playwright'), URL_ = 'https://katakombi.test/', META = 'katakombi-meta-v1', KEY = 'katakombi-retki-v1';
const G = eval(fs.readFileSync(path.join(ROOT, 'src/engine.js'), 'utf8') + ';G');
(async () => {
  const b = await chromium.launch(), html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'); let bad = 0;
  const check = (n, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); console.log(ok ? 'ok   ' : 'VIRHE', n, ok ? '' : `\n   saatiin ${JSON.stringify(got)}\n   piti    ${JSON.stringify(want)}`); if (!ok) bad++; };
  const run = async (meta, o, f) => {
    const c = await b.newContext({ viewport: { width: 390, height: 800 }, reducedMotion: 'reduce' }), p = await c.newPage(); p.setDefaultTimeout(6000); p.on('pageerror', e => check('sivuvirhe', e.message, ''));
    await c.route(/.*/, r => r.request().url() === URL_ ? r.fulfill({ contentType: 'text/html', body: html }) : r.abort());
    const st = { [META]: JSON.stringify({ runs: 9, best: 9, learnt: true, ...meta }) }; if (o.R) st[KEY] = JSON.stringify({ R: o.R, undoS: [] });
    await p.addInitScript(([s, cloud]) => { if (!localStorage.length) for (const k in s) localStorage.setItem(k, s[k]); if (!cloud) return;
      window.W = { 'progress/main': cloud }; const q = { orderBy: () => q, limit: () => q, get: async () => ({ docs: [] }) };
      window.claude = { use: async () => ({ doc: k => ({ get: async () => ({ exists: k in W, data: () => W[k], metadata: {} }), set: async v => { W[k] = v; } }), collection: () => q }) }; }, [st, o.cloud]);
    await p.goto(URL_, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(o.cloud ? 400 : 100); await f(p); await c.close();
  };
  const meta = p => p.evaluate(k => JSON.parse(localStorage.getItem(k)), META);
  /* Ylin valittava taso jokaiselle kulkijalle valintaikkunassa (1 = ensimmäinen, null = kulkija lukossa) */
  const tops = async p => { const out = {}; for (const h of Object.keys(G.HEROES)) { if (await p.isDisabled(`[data-h=${h}]`)) { out[h] = null; continue; } await p.click(`[data-h=${h}]`); while (await p.isEnabled('#harder')) await p.click('#harder'); out[h] = parseInt(await p.textContent('#lvl')); } return Object.values(out); };
  const lvl = async (p, h) => { if (h) await p.click(`[data-h=${h}]`); return parseInt(await p.textContent('#lvl')); };
  const last = (hero, asc, daily) => { const R = G.newRun({ seed: 'tasot', hero, asc, daily, unl: [] }); R.floor = 8; G.startFloor(R, { hz: ['rauha'] }); R.F.score = 99999; return R; };
  const win = async p => { await p.click('#cont'); await p.waitForTimeout(100); if (await p.evaluate(() => dlg.open)) await p.click('.acts button'); await p.click('#descend'); await p.waitForTimeout(100); return p.textContent('#dlg'); };

  for (const [n, m, want] of [
    ['vain Kaivajalla voittoja', { asc: 7, heroes: { kaivaja: 7 }, last: { hero: 'kaivaja', asc: 7 } }, [8, 1, 1]],
    ['jokaisella omat voitot', { asc: 5, heroes: { kaivaja: 5, kauppias: 2, meedio: 1 } }, [6, 3, 2]],
    ['kaikki tasot voitettu', { asc: 7, heroes: { kaivaja: 8 } }, [8, 1, 1]],
    ['päivän retken voitto ei avannut tasoja', { asc: 0, heroes: { meedio: 4 } }, [1, 1, 1]],
    ['voittajaa ei ole merkitty', { asc: 4 }, [5, 5, 5]],
    ['osa voitoista merkitsemättä', { asc: 4, heroes: { kaivaja: 2 } }, [5, 5, 5]],
    ['lukittu kulkija pysyy lukossa', { best: 5, asc: 1, heroes: { kaivaja: 1 } }, [2, 1, null]]
  ]) await run(m, {}, async p => { await p.click('#new'); check('siirtymä: ' + n, await tops(p), want);
    await p.click('.acts .go'); await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForTimeout(100); await p.click('#new'); check('  sama uudelleen ladattuna', await tops(p), want); });

  const old = { asc: 7, heroes: { kaivaja: 7 }, last: { hero: 'kaivaja', asc: 7 }, wins: 9, pts: 500000, feats: ['peili', 'kello'], daily: { '2026-12-27': { floor: 9, won: true } } };
  await run(old, { R: last('meedio', 4) }, async p => { const t = await win(p), m = await meta(p); check('kesken ollut retki lukittuvalla tasolla: voitto avaa seuraavan', [/Meedio sai auki tason 6/.test(t), m.heroes, m.asc], [true, { kaivaja: 7, kauppias: 0, meedio: 5 }, 7]);
    check('muu edistyminen säilyy', [m.wins, m.pts, m.best, m.daily, old.feats.every(k => m.feats.includes(k))], [10, 500000, 9, old.daily, true]);
    await p.click('.acts .go'); check('uusi retki ehdottaa avattua tasoa', [await p.getAttribute('[data-h=meedio]', 'aria-pressed'), await lvl(p)], ['true', 6]); check('voiton jälkeen auki', await tops(p), [8, 1, 6]); });
  await run(old, { R: last('kaivaja', 2) }, async p => { const t = await win(p); check('alemman tason voitto ei avaa mitään', [/sai auki/.test(t), (await meta(p)).heroes.kaivaja], [false, 7]); await p.click('.acts .go'); check('  ja taso pysyy samana', await lvl(p), 3); });
  await run(old, { R: last('kaivaja', 7) }, async p => { const t = await win(p), m = await meta(p); check('viimeisen tason voitto', [/sai auki/.test(t), m.heroes.kaivaja, m.asc], [false, 8, 7]); });
  await run(old, { R: last('meedio', 3, '2026-12-27') }, async p => { const t = await win(p), m = await meta(p); check('päivän retken voitto ei avaa tasoja', [/sai auki/.test(t), m.heroes.meedio, m.wins], [false, 0, 10]); });
  await run(old, { R: last('meedio', 4) }, async p => { await p.click('#cont'); await p.waitForTimeout(100); if (await p.evaluate(() => dlg.open)) await p.click('.acts button'); for (const s of ['#menu', '.acts button:has-text("Luovuta")', '.acts button:has-text("Luovuta")']) { await p.click(s); await p.waitForTimeout(100); }
    await p.click('.acts .go'); check('häviö lukittuvalla tasolla: uusi retki avoimelta tasolta', await lvl(p), 1); });

  await run(old, {}, async p => { await p.click('#new'); await p.click('#easier'); await p.click('#easier'); check('kulkijan vaihto muistaa tason', [await lvl(p), await lvl(p, 'meedio'), await lvl(p, 'kaivaja')], [6, 1, 6]);
    await p.click('[data-h=meedio]'); await p.click('.acts .go'); await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForTimeout(100); await p.click('#new'); check('  myös latauksen yli', [await lvl(p), await lvl(p, 'kaivaja')], [1, 6]); });

  await run({ asc: 2, heroes: { kauppias: 2 } }, { cloud: { asc: 5, best: 9, heroes: { kaivaja: 5 }, wins: 5 } }, async p => { await p.click('#new'); check('kaksi laitetta yhdistyy', await tops(p), [6, 3, 1]); check('  ja tallentuu', await p.evaluate(() => [W['progress/main'].heroes, W['progress/main'].asc]), [{ kaivaja: 5, kauppias: 2, meedio: 0 }, 5]); });
  await run({ runs: 0, best: 0 }, { cloud: { asc: 7, best: 9, heroes: { kaivaja: 7 }, runs: 9 } }, async p => { await p.click('#new'); check('uusi laite saa vanhan edistymisen', await tops(p), [8, 1, 1]); });
  await b.close(); console.log(bad ? `${bad} virhettä` : 'kaikki kunnossa'); process.exit(bad ? 1 : 0);
})();
