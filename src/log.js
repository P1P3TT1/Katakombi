/* ===== Pelitietojen tallennus =====
   runs/<id>           yksi asiakirja retkeä kohden: valinnat, kerrosten yhteenvedot, kaupat, loppu ja palaute
   moves/<id>-<kerros> alkujako ja jokainen siirto. ev-rivi: "sekunnit koodi | pisteet xkaiku"
     m kortti mistä>minne, d nosto, r pakan kääntö, u peruutus, c kynttilä, p taika, x kelpaamaton napautus, f loppuun, s umpikujailmoitus, g tavoite täynnä, h vihje (h d = kehotus nostaa), n pelaajan huomio
   Kortit: S pata, H hertta, D ruutu, C risti. w = käännetyt, f1-4 = peruspinot, t1-7 = sarakkeet */
const LOG = (() => {
  const K = 'katakombi-loki-v1', now = () => performance.now(), cn = id => 'SHDC'[G.suit(id)] + G.rank(id);
  let B = { on: true, pend: {}, hist: [] }, T = null, D = null, t0 = now(), db = null, busy = false, err = '', n = 0, onDb = [];
  /* Tiedot kerätään vain, jos pelaaja saa kirjoittaa artefaktin tietokantaan (omistaja tai muokkaaja).
     Muualla, kuten GitHub Pagesissa tai julkisen linkin kautta, mitään ei jonoteta eikä palautetta kysytä. */
  let closed = !(window.claude && window.claude.use);
  try { B = Object.assign(B, JSON.parse(localStorage.getItem(K)) || {}); } catch (_) {}
  const keep = () => { try { localStorage.setItem(K, JSON.stringify(B)); } catch (_) {} };
  const stamp = () => { const d = new Date(), p = x => String(x).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`; };
  const shut = () => { closed = true; B.own = false; B.pend = {}; keep(); };
  const put = (path, o) => { if (!closed) B.pend[path] = JSON.stringify(o); };
  function queue() {
    if (!T) return;
    T.updated = stamp();
    B.hist = [JSON.parse(JSON.stringify(T)), ...B.hist.filter(h => h.id !== T.id)].slice(0, 40);
    if (B.on) { put('runs/' + T.id, T); if (D) put('moves/' + D.id, D); }
    keep(); flush();
  }
  async function flush() {
    if (!db || busy) return; busy = true;
    try { for (const p of Object.keys(B.pend)) { const s = B.pend[p]; await db.doc(p).set(JSON.parse(s)); if (B.pend[p] === s) delete B.pend[p]; err = ''; B.own = true; } }
    catch (e) { err = String(e && (e.code || e.message) || e).slice(0, 80); if (/denied|permission|forbid|not.?allowed/i.test(err)) { db = null; shut(); } }
    busy = false; keep();
  }
  const cur = () => T && T.floors[T.floors.length - 1];
  function tick() { const t = now(), f = cur(); if (f && !f.result) f.secs = Math.round((f.secs + Math.min(120, (t - t0) / 1000)) * 10) / 10; t0 = t; return f; }
  function sum(R) { const F = R.F, f = cur(); if (!f) return; Object.assign(f, { score: F.score, moves: F.moves, draws: F.draws, turnsLeft: F.turns, peak: F.peak, undosLeft: F.undos,
    found: F.found.reduce((a, x) => a + x.length, 0), hidden: F.tab.flat().filter(id => !F.up[id]).length, coins: R.coins, candles: R.candles }); if (F.open && f.openAt == null) f.openAt = F.score; T.floor = R.floor; T.stats = R.stats; }
  const api = {
    start(R, offered) { T = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ver: G.VER, started: stamp(), status: 'kesken', hero: R.hero, asc: R.asc, omen: R.omen, offered: offered || [], daily: R.daily, seed: R.seed,
      bosses: R.bosses, unl: R.unl.length, screen: innerWidth + 'x' + innerHeight, touch: matchMedia('(pointer:coarse)').matches, floor: 1, floors: [], shops: [] }; D = null; },
    floor(R) { const F = R.F; if (!T) api.start(R); t0 = now();
      T.floors.push({ n: R.floor, hz: F.hz, boss: F.boss, quota: F.quota, secs: 0, burnt: 0, potions: [], bad: 0, stuck: 0, undone: 0, relics: R.relics.slice(), held: R.potions.slice(), coins0: R.coins, candles0: R.candles });
      D = { id: T.id + '-' + R.floor, run: T.id, floor: R.floor, ench: Object.fromEntries(Object.entries(R.ench).map(([k, v]) => [cn(+k), v])), draw: F.draw, turns: F.turns,
        deal: { stock: F.stock.map(cn).join(' '), tab: F.tab.map(t => t.map(cn).join(' ')), found: F.found.map(t => t.map(cn).join(' ')) }, ev: [] };
      sum(R); queue(); },
    ev(R, code) { const f = tick(); if (!f || !D) return; const k = code[0];
      if (k === 'x') f.bad++; if (k === 's') f.stuck++; if (k === 'u') f.undone++; if (k === 'c') f.burnt++; if (k === 'h') f.hints = (f.hints || 0) + 1; if (k === 'p') f.potions.push(code.slice(2));
      if (k === 'g' && !f.metAt) f.metAt = { secs: f.secs, moves: R.F.moves, turnsLeft: R.F.turns };
      if (D.ev.length < 3000) D.ev.push(`${f.secs} ${code} | ${R.F.score} x${R.F.kombi}`); sum(R); if (++n % 40 === 0) queue(); },
    floorEnd(R, result) { const f = tick(); if (!f || f.result) return; sum(R); f.result = result; queue(); },
    shop(R) { if (T) { T.shops.push({ after: R.floor, coins: R.coins, offers: [R.shop.map(offer)], doors: R.doors.map(d => (d.boss || d.hz.join('+')) + (d.rew ? ':' + d.rew : '')), did: [] }); queue(); } },
    did(a, R) { const s = T && T.shops[T.shops.length - 1]; if (!s) return; s.did.push(a); if (a === 'vaihto') s.offers.push(R.shop.map(offer)); keep(); },
    end(R, status) { if (!T) return; api.floorEnd(R, status); T.status = status; T.ended = stamp(); T.floor = R.floor; T.stats = R.stats; T.relics = R.relics.slice(); queue(); },
    abandon() { if (T && T.status === 'kesken') { T.status = 'hylätty'; const f = cur(); if (f && !f.result) f.result = 'hylätty'; T.ended = stamp(); queue(); } T = D = null; },
    /* at: näkymä kerrosten välissä. Silloin kerros on jo päättynyt, eikä sen siirtolokiin tai yhteenvetoon enää kosketa. */
    mark(R, text, at) { const f = cur(); if (!f) return; if (!at) api.ev(R, 'n ' + (text || '(ei tekstiä)')); (T.marks = T.marks || []).push({ floor: R.floor, secs: f.secs, moves: R.F.moves, text, ...(at ? { at } : {}) }); queue(); },
    note(o) { if (T) { Object.assign(T, o); queue(); } },
    dump: () => ({ T, D }), load(x) { T = x && x.T || null; D = x && x.D || null; t0 = now(); }, wake() { t0 = now(); }, tick, queue, flush, keep, put, cn,
    get mine() { return !closed && !!B.own; },
    get on() { return B.on; }, set on(v) { B.on = v; if (!v) B.pend = {}; keep(); }, get hist() { return B.hist; },
    get state() { return !B.on ? 'Tallennus on pois päältä.' : !db ? 'Tiedot ovat toistaiseksi vain tässä selaimessa. Ne siirtyvät tietokantaan, kun yhteys on käytettävissä.' : err ? 'Siirto tietokantaan ei onnistunut. Yritän uudelleen, eivätkä tiedot katoa. (' + err + ')' : Object.keys(B.pend).length ? 'Siirrän tietoja tietokantaan.' : 'Kaikki tiedot ovat tietokannassa.'; },
    get db() { return db; }, whenDb(f) { db ? f(db) : onDb.push(f); }
  };
  const offer = o => o.t === 'ench' ? 'lumous:' + o.c.map(c => cn(c.id) + '=' + c.e).join(',') + '@' + o.p : (o.k || o.t) + '@' + o.p;
  api.offer = offer;
  if (window.claude && window.claude.use) window.claude.use('db').then(d => { if (d) { db = d; flush(); onDb.forEach(f => f(d)); } else if (!B.own) shut(); }).catch(() => {});
  else shut();
  document.addEventListener('visibilitychange', () => { if (document.hidden) { tick(); queue(); } else t0 = now(); });
  return api;
})();
