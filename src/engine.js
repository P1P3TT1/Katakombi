/* ===== Pelilogiikka (ei DOMia) ===== */
const G = (() => {
const FLOORS = 9, POTS = 3, VER = 9;
const QUOTA = [120, 200, 300, 420, 560, 720, 950, 1200, 1450];
const RELICS = {
  lapio:   { n: 'Kaivajan lapio',   p: 6, d: 'Piilokortin paljastus antaa kolminkertaiset pisteet.' },
  hiili:   { n: 'Hiilenpala',       p: 6, d: 'Mustat kortit antavat peruspinossa +8 pistettä ennen kaikua.' },
  veri:    { n: 'Verikivi',         p: 6, d: 'Punaiset kortit antavat peruspinossa +8 pistettä ennen kaikua.' },
  naamio:  { n: 'Hovin naamio',     p: 5, d: 'Kuvakortit antavat peruspinossa kolminkertaiset pisteet.' },
  noppa:   { n: 'Luunoppa',         p: 7, d: 'Parilliset kortit antavat peruspinossa kaksinkertaiset pisteet.' },
  sormus:  { n: 'Ahneen sormus',    p: 6, d: 'Peruspinoon siirretty kortti saa lisäpisteen jokaisesta kolikostasi, enintään 15.' },
  lyhty:   { n: 'Haamulyhty',       p: 8, d: 'Nosto puolittaa kaiun eikä nollaa sitä.' },
  kaiku:   { n: 'Kaikukammio',      p: 6, d: 'Kaiun katto nousee kuudella.' },
  kruunu:  { n: 'Murtunut kruunu',  p: 9, d: 'Tyhjään sarakkeeseen saa siirtää minkä tahansa kortin.' },
  lasi:    { n: 'Tiimalasi',        p: 6, d: 'Yksi lisäkierros pakasta joka kerroksessa.' },
  hiha:    { n: 'Ässä hihassa',     p: 7, d: 'Kaksi ässää on valmiina peruspinoissa kerroksen alkaessa. Niistä ei saa pisteitä eikä lumouksen etua.' },
  korppi:  { n: 'Korppi',           p: 4, d: 'Näet pakan seuraavan kortin.' },
  kera:    { n: 'Lankakerä',        p: 4, d: 'Neljä lisäperuutusta joka kerroksessa.' },
  arkku:   { n: 'Pieni arkku',      p: 5, d: 'Kolme lisäkolikkoa jokaisesta kerroksesta.' },
  lintu:   { n: 'Tuhkalintu',       p: 7, d: 'Kun viimeinen kynttilä palaa, saat kaksi uutta. Lintu katoaa.' },
  // avattavat
  peili:   { n: 'Halkeillut peili', p: 6, d: 'Kerroksen viisi ensimmäistä peruspinokorttia antavat kolminkertaiset pisteet.' },
  muste:   { n: 'Musta vaha',       p: 5, d: 'Kynttilän polttaminen nostaa kaiun kattoonsa.' },
  kello:   { n: 'Rikkinäinen kello', p: 7, d: 'Joka neljäs nosto ei laske kaikua.' },
  kaivo:   { n: 'Toivomuskaivo',    p: 6, d: 'Saat kaksi kolikkoa, kun pisteitä antava siirto täyttää kaiun tai kaiku on jo täynnä. Toimii kolmesti kerroksessa.' },
  avain:   { n: 'Luuavain',         p: 5, d: 'Jokainen tyhjä sarake kerroksen lopussa antaa kaksi kolikkoa, enintään kuusi.' },
  kartta:  { n: 'Rottien kartta',   p: 4, d: 'Kerrosten välissä on valittavana kolme ovea.' },
  orpo:    { n: 'Yksinäinen liekki', p: 7, d: 'Pisteet kaksinkertaistuvat, kun kynttilöitä on enintään yksi.' },
  naula:   { n: 'Arkun naula',      p: 6, d: 'Kirotut kortit antavat 30 pistettä eivätkä nollaa kaikua. Kiroaa heti kolme korttia.' }
};
const LOCKED = ['peili', 'muste', 'kello', 'kaivo', 'avain', 'kartta', 'orpo', 'naula'];
/* Vaikeustasot: jokainen lisää säännön edellisten päälle */
const TIERS = [
  { n: 'Eksynyt',        d: 'Perussäännöt.' },
  { n: 'Levottomat käytävät', d: 'Jokaisen oven takana on vaara, eikä palkkiona saa kynttilöitä.' },
  { n: 'Ahne kauppias',  d: 'Kaikki kaupassa maksaa kolikon enemmän, ja kynttilöitä voi olla enintään kaksi.' },
  { n: 'Paksut seinät',  d: 'Kaiun katto on kaksi matalampi.' },
  { n: 'Vihaiset vartijat', d: 'Vartijoiden säännöt kovenevat.' },
  { n: 'Lyhyt sydänlanka', d: 'Aloitat yhtä kynttilää vähemmällä.' },
  { n: 'Kirous leviää',  d: 'Jokainen selvitetty kerros kiroaa yhden kortin pakastasi.' },
  { n: 'Pohjaton',       d: 'Jokaisen oven takana on kaksi vaaraa.' }
];
/* Enteet: muuttavat koko retken sääntöjä */
const OMENS = {
  kuu:      { n: 'Täysikuu',        d: 'Sarakkeiden piilokortit näkyvät.', m: 'Yksi pakan kierros vähemmän.' },
  punakuu:  { n: 'Verikuu',         d: 'Punaiset kortit antavat kaksinkertaiset pisteet.', m: 'Mustat kortit antavat puolet pisteistä.' },
  rutto:    { n: 'Rutto',           d: 'Aloitat kahden satunnaisen aarteen kanssa.', m: 'Kuusi korttia on kirottu.' },
  temppeli: { n: 'Kaikujen temppeli', d: 'Nosto laskee kaikua vain yhdellä.', m: 'Kaiun katto on kolme matalampi.' },
  kolmio:   { n: 'Kolmen laki',     d: 'Kaiun katto on kuusi korkeampi ja pakassa on kolme lisäkierrosta.', m: 'Pakasta nostetaan aina kolme korttia.' },
  sormet:   { n: 'Palavat sormet',  d: 'Aloitat yhdellä lisäkynttilällä, ja niitä mahtuu yksi enemmän.', m: 'Siirtoja ei voi perua.' },
  perinto:  { n: 'Perintö',         d: 'Aloitat 12 lisäkolikon ja yhden aarteen kanssa.', m: 'Aarrepaikkoja on vain kolme.' },
  aaveet:   { n: 'Aavepakka',       d: 'Pakassa on kymmenen aavekorttia.', m: 'Aavekortit eivät anna mitään pisteitä.' },
  kuume:    { n: 'Kultakuume',      d: 'Kuninkaat, kuningattaret ja jätkät ovat kultakortteja.', m: 'Kaikki kaupassa maksaa kaksi kolikkoa enemmän.' }
};
const POTIONS = {
  soihtu:  { n: 'Soihtu',       p: 3, d: 'Kääntää kaikki sarakkeiden piilokortit näkyviin. Ei anna pisteitä.' },
  kutsu:   { n: 'Kutsuhuuto',   p: 4, d: 'Siirtää peruspinoon pienimmän kortin, joka sinne nyt käy, oli se missä tahansa.' },
  viima:   { n: 'Viima',        p: 3, d: 'Antaa yhden lisäkierroksen pakasta.' },
  juoma:   { n: 'Äänirauta',    p: 3, d: 'Nostaa kaikua neljällä.' }
};
const ENCH = {
  kulta:  { n: 'Kultakortti',  d: '+2 kolikkoa peruspinoon siirrettäessä' },
  hehku:  { n: 'Hehkukortti',  d: 'Kolminkertaiset pisteet peruspinossa' },
  aave:   { n: 'Aavekortti',   d: 'Pöydällä värillä ei ole väliä, ei kortin alla eikä päällä. Antaa kerran kerroksessa 15 pistettä, kun sen päälle siirretään kortti' },
  riimu:  { n: 'Riimukortti',  d: 'Nostaa kaikua kolmella' },
  kirous: { n: 'Kirottu kortti', d: 'Ei pisteitä, ja siihen asti kerätty kaiku putoaa takaisin ykköseen' }
};
const HAZ = {
  rauha:  { n: 'Hiljainen käytävä', d: 'Ei vaaraa.' },
  kuilu:  { n: 'Kapea kuilu',       d: 'Yksi pakan kierros vähemmän.' },
  kolme:  { n: 'Raskas holvi',      d: 'Pakasta nostetaan kolme korttia kerralla.' },
  kivi:   { n: 'Jyrkkä portaikko',  d: 'Pistetavoite on 30 % korkeampi.' },
  sumu:   { n: 'Vaimentava sumu',   d: 'Kaiun katto puolittuu.' },
  rotat:  { n: 'Rottatunneli',      d: 'Joka neljäs nosto vie kolikon.' },
  tulva:  { n: 'Tulviva käytävä',   d: 'Siirtoja ei voi perua.' }
};
const BOSS = {
  multa:  { f: 3, n: 'Haudankaivaja',   d: h => `Joka ${h ? 'neljäs' : 'kuudes'} nosto hautaa pisimmän sarakkeen päällimmäisen kortin sarakkeen pohjalle.` },
  seitti: { f: 3, n: 'Kutoja',          d: h => h ? 'Ensimmäinen ja viimeinen sarake ovat seitissä: niihin ei voi siirtää kortteja.' : 'Viimeinen sarake on seitissä: siihen ei voi siirtää kortteja.' },
  huntu:  { f: 6, n: 'Huntukuningatar', d: h => 'Punaiset kortit eivät anna peruspinossa lainkaan pisteitä, eivät edes aarteiden avulla.' + (h ? ' Ne eivät myöskään nosta kaikua.' : '') },
  vero:   { f: 6, n: 'Veronkantaja',    d: h => `Jokainen nosto maksaa ${h ? 12 : 6} pistettä.` },
  luu:    { f: 9, n: 'Luukuningas',     d: h => `Pakasta nostetaan kolme korttia, ja jokainen uusi kierros vie ${h ? 'kolmanneksen' : 'viidenneksen'} pisteistäsi.` },
  varjo:  { f: 9, n: 'Varjokuningas',   d: h => 'Peruspinokortti antaa pisteitä vain, jos sen väri on eri kuin edellisen.' + (h ? ' Väärä väri nollaa kaiun.' : '') }
};
const REWARD = { kolikot: '+5 kolikkoa', aarre: 'Aarre', rohto: 'Taika', kynttila: '+1 kynttilä' };
const HEROES = {
  kaivaja:  { n: 'Kaivaja',  d: 'Aloittaa Kaivajan lapion kanssa.', need: 0 },
  kauppias: { n: 'Kauppias', d: 'Kaupan tuotteet ovat kolikon halvempia, ja valikoiman ensimmäinen vaihto on ilmainen joka kaupassa. Kymmenen lisäkolikkoa, mutta yksi kynttilä vähemmän.', need: 4 },
  meedio:   { n: 'Meedio',   d: 'Pakassa on kahdeksan aavekorttia. Ei peruutuksia.', need: 7 }
};
/* Siemenluku: sama siemen antaa samat jaot, joten retken voi toistaa */
let A = { rng: 1 };
const hash = t => { let h = 2166136261; for (const c of String(t)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const seedAt = (R, tag) => { A = R; R.rng = hash(R.seed + '/' + R.floor + '/' + tag); };
const rand = () => { let t = A.rng = (A.rng + 0x6D2B79F5) >>> 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const rnd = n => Math.floor(rand() * n);
const pick = a => a[rnd(a.length)];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const suit = id => Math.floor(id / 13), rank = id => id % 13 + 1;
const red = id => suit(id) === 1 || suit(id) === 2;
const last = a => a[a.length - 1];
let ev = [];                       // tapahtumat käyttöliittymän animaatioille
const flush = () => { const e = ev; ev = []; return e; };
const has = (R, r) => R.relics.includes(r);

const ALL = [...Array(52).keys()];
const hz = (R, k) => R.F.hz.includes(k), hard = R => R.asc >= 4;
const slots = R => R.omen === 'perinto' ? 3 : 5;
function curse(R, n) { return shuffle(ALL.filter(id => !R.ench[id])).slice(0, n).map(id => (R.ench[id] = 'kirous', id)); }
function addRelic(R, k) { R.relics.push(k); if (k === 'naula') curse(R, 3); }
function omens(seed) { A = { rng: hash(seed + '/enne') }; return shuffle(Object.keys(OMENS)).slice(0, 3); }
function newRun(o) {
  const R = { v: 2, seed: String(o.seed), rng: 1, hero: o.hero, asc: o.asc || 0, omen: o.omen || null, daily: o.daily || null, unl: o.unl || [],
              floor: 0, coins: 4, candles: 2, relics: [], potions: [], ench: {}, F: null, phase: 'play',
              stats: { pts: 0, kombi: 1, cards: 0, burnt: 0, danger: 0, cleared: 0, bosses: 0 } };
  seedAt(R, 'alku');
  R.bosses = {}; [3, 6, 9].forEach(f => R.bosses[f] = pick(Object.keys(BOSS).filter(k => BOSS[k].f === f)));
  if (o.hero === 'kaivaja') R.relics.push('lapio');
  if (o.hero === 'kauppias') { R.coins += 10; R.candles--; }
  if (o.hero === 'meedio') shuffle(ALL.slice()).slice(0, 8).forEach(id => R.ench[id] = 'aave');
  if (R.asc >= 5) R.candles--;
  if (R.omen === 'sormet') R.candles++;
  if (R.omen === 'aaveet') { const g = ALL.filter(id => R.ench[id]).length; shuffle(ALL.filter(id => !R.ench[id])).slice(0, Math.max(0, 10 - g)).forEach(id => R.ench[id] = 'aave'); }
  if (R.omen === 'kuume') ALL.filter(id => rank(id) > 10).forEach(id => R.ench[id] = 'kulta');
  if (R.omen === 'rutto') { curse(R, 6); for (let i = 0; i < 2; i++) addRelic(R, pick(freeRelics(R))); }
  if (R.omen === 'perinto') { R.coins += 12; addRelic(R, pick(freeRelics(R))); }
  if (R.omen) R.coins += 3;
  startFloor(R, { hz: ['rauha'], rew: null });
  return R;
}
function migrate(R) {
  if (R.v === 2) return R;
  Object.assign(R, { v: 2, seed: 'v1-' + Math.floor(Math.random() * 1e9), rng: 1, omen: null, daily: null, unl: [], asc: 0, bosses: { 3: 'multa', 6: 'huntu', 9: 'luu' } });
  R.stats = Object.assign({ burnt: 0, danger: 0, cleared: 0, bosses: 0 }, R.stats);
  R.F.hz = [R.F.haz || 'rauha']; R.F.nf = 0; R.F.wells = 0; R.F.lastRed = null; R.F.peak = R.F.kombi;
  if (R.doors) R.doors = R.doors.map(d => d.boss ? { boss: R.bosses[d.boss], hz: ['rauha'], rew: null } : { hz: [d.haz], rew: d.rew });
  return R;
}
function startFloor(R, door) {
  R.floor++; R.phase = 'play'; R.shop = null; R.doors = null; seedAt(R, 'jako');
  const boss = R.bosses[R.floor] || null, hs = boss ? ['rauha'] : door.hz, H = k => hs.includes(k);
  const three = H('kolme') || boss === 'luu' || R.omen === 'kolmio';
  if (!H('rauha')) R.stats.danger++;
  const deck = shuffle([...Array(52).keys()]);
  const F = R.F = { stock: [], waste: [], found: [[], [], [], []], tab: [[], [], [], [], [], [], []], up: Array(52).fill(false),
    fan: 0, hz: hs, nf: 0, wells: 0, lastRed: null, peak: 1, rew: door.rew, boss, kombi: 1, score: 0, scored: Array(52).fill(false), seen: Array(52).fill(false), draws: 0, moves: 0,
    draw: three ? 3 : 1,
    turns: Math.max(0, 2 + (has(R, 'lasi') ? 1 : 0) - (H('kuilu') ? 1 : 0) + (three ? 1 : 0) + (R.omen === 'kolmio' ? 2 : 0) - (R.omen === 'kuu' ? 1 : 0)),
    undos: H('tulva') || R.hero === 'meedio' || R.omen === 'sormet' ? 0 : 3,
    quota: Math.round(QUOTA[R.floor - 1] * (H('kivi') ? 1.3 : 1) / 10) * 10 };
  if (has(R, 'kera') && !H('tulva') && R.omen !== 'sormet') F.undos += 4;
  if (has(R, 'hiha')) deck.filter(id => rank(id) === 1).slice(0, 2).forEach((id, p) => {
    deck.splice(deck.indexOf(id), 1); F.found[p].push(id); F.up[id] = F.scored[id] = true;
  });
  for (let r = 0; r < 7; r++) for (let p = r; p < 7; p++) F.tab[p].push(deck.pop());
  F.tab.forEach(t => F.up[last(t)] = F.seen[last(t)] = true);
  F.stock = deck;
}
const cap = R => { const c = 8 + (has(R, 'kaiku') ? 6 : 0) + (R.omen === 'kolmio' ? 6 : 0) - (R.omen === 'temppeli' ? 3 : 0) - (R.asc >= 3 ? 2 : 0); return Math.max(2, hz(R, 'sumu') ? Math.ceil(c / 2) : c); };
function bump(R, n, always) {
  if (R.F.open && !always) return;
  const was = R.F.kombi, c = cap(R);
  R.F.kombi = Math.max(was, Math.min(c, was + n)); R.F.peak = Math.max(R.F.peak, R.F.kombi);
  if (n && R.F.kombi >= c && has(R, 'kaivo') && R.F.wells < 3) { R.F.wells++; R.coins += 2; ev.push({ t: 'msg', m: 'Toivomuskaivo antoi kaksi kolikkoa' }); }
  R.stats.kombi = Math.max(R.stats.kombi, R.F.kombi);
}
const haunts = (R, id) => R.omen !== 'aaveet' && R.ench[id] === 'aave' && !(R.F.haunted || []).includes(id);
function gain(R, id, kind) {
  const F = R.F, e = R.ench[id]; let b, up = 1, zero = false;
  if (kind === 'found') {
    if (F.scored[id]) return; F.scored[id] = true; R.stats.cards++;
    b = 10 + (has(R, red(id) ? 'veri' : 'hiili') ? 8 : 0) + (has(R, 'sormus') ? Math.min(15, R.coins) : 0);
    if (rank(id) > 10 && has(R, 'naamio')) b *= 3;
    if (rank(id) % 2 === 0 && has(R, 'noppa')) b *= 2;
    if (e === 'hehku') b *= 3;
    if (++F.nf <= 5 && has(R, 'peili')) b *= 3;
    if (R.omen === 'punakuu') b = red(id) ? b * 2 : Math.round(b / 2);
    if (R.omen === 'aaveet' && e === 'aave') b = 0;
    if (e === 'kirous') { if (has(R, 'naula')) b = 30; else { b = 0; zero = true; } }
    if (e === 'riimu') up = 3;
    if (F.boss === 'huntu' && red(id)) { b = 0; ev.push({ t: 'foe', m: 'Punainen on minun' }); if (hard(R)) up = 0; }
    if (F.boss === 'varjo') { if (F.lastRed === red(id)) { b = 0; ev.push({ t: 'foe', m: 'Väärä väri' }); if (hard(R)) zero = true; } F.lastRed = red(id); }
    if (e === 'kulta') { R.coins += 2; ev.push({ t: 'coin', id }); }
  } else if (kind === 'aave') {
    if (!haunts(R, id)) return; (F.haunted = F.haunted || []).push(id); b = 15;
  } else {
    if (F.seen[id]) return; F.seen[id] = true;
    b = 5 * (has(R, 'lapio') ? 3 : 1);
  }
  if (has(R, 'orpo') && R.candles <= 1) b *= 2;
  const pts = b * F.kombi;
  F.score += pts; R.stats.pts += pts;
  ev.push({ t: 'pts', id, pts });
  if (zero) F.kombi = 1; else bump(R, up, up === 3);
}
function locate(F, id) {
  let i = F.stock.indexOf(id); if (i >= 0) return { t: 'stock', idx: i };
  i = F.waste.indexOf(id); if (i >= 0) return { t: 'waste', idx: i };
  for (const t of ['found', 'tab']) for (let p = 0; p < F[t].length; p++) { i = F[t][p].indexOf(id); if (i >= 0) return { t, p, idx: i }; }
  return null;
}
const pile = (F, l) => l.t === 'stock' || l.t === 'waste' ? F[l.t] : F[l.t][l.p];
const fits = (R, c, on) => rank(on) === rank(c) + 1 && (red(c) !== red(on) || R.ench[c] === 'aave' || R.ench[on] === 'aave');
function movable(R, l) {
  if (!l || l.t === 'stock') return false;
  const a = pile(R.F, l);
  if (l.t !== 'tab') return l.idx === a.length - 1;
  if (!R.F.up[a[l.idx]]) return false;
  for (let k = l.idx; k < a.length - 1; k++) if (!R.F.up[a[k + 1]] || !fits(R, a[k + 1], a[k])) return false;
  return true;
}
function canFound(R, id, p) {
  const f = R.F.found[p];
  return f.length ? suit(last(f)) === suit(id) && rank(last(f)) + 1 === rank(id) : rank(id) === 1;
}
const webbed = (R, p) => R.F.boss === 'seitti' && (p === 6 || (p === 0 && hard(R)));
function canTab(R, id, p) {
  const t = R.F.tab[p];
  if (webbed(R, p)) return false;
  return t.length ? R.F.up[last(t)] && fits(R, id, last(t)) : rank(id) === 13 || has(R, 'kruunu');
}
function reveal(R, t, pts) {
  if (!t.length || R.F.up[last(t)]) return;
  R.F.up[last(t)] = true;
  if (pts) gain(R, last(t), 'reveal'); else R.F.seen[last(t)] = true;
}
function move(R, l, to) {
  const F = R.F, from = pile(F, l), m = from.splice(l.idx), under = to.t === 'tab' ? last(F.tab[to.p]) : null;
  if (l.t === 'waste') F.fan = Math.max(0, F.fan - 1);
  F[to.t][to.p].push(...m); F.moves++; if (l.t === 'found') F.held = m[0];
  if (to.t === 'found') gain(R, m[0], 'found');
  if (under != null) gain(R, under, 'aave');
  if (l.t === 'tab') reveal(R, from, true);
  if (!F.open && canFinish(R)) { F.open = true; F.kombi = 1; ev.push({ t: 'msg', m: F.tab.flat().some(id => R.ench[id] === 'riimu') ? 'Pöytä on auki. Enää riimukortit nostavat kaikua.' : 'Pöytä on auki. Loput kortit pelataan ilman kaikua.' }); }
  return m;
}
function draw(R) {
  const F = R.F;
  if (!F.stock.length) {
    if (!F.waste.length || F.turns < 1) return null;
    F.turns--; F.stock = F.waste.reverse(); F.waste = []; F.fan = 0;
    F.stock.forEach(id => F.up[id] = false);
    if (F.boss === 'luu') { const loss = Math.round(F.score / (hard(R) ? 3 : 5)); F.score -= loss; if (loss) ev.push({ t: 'foe', big: 1, m: `Vien ${loss} pistettäsi!` }); }
    F.moves++; return [];
  }
  const m = [];
  for (let k = 0; k < F.draw && F.stock.length; k++) { const id = F.stock.pop(); F.up[id] = F.seen[id] = true; F.waste.push(id); m.push(id); }
  F.fan = m.length; F.draws++; F.moves++;
  if (!(has(R, 'kello') && F.draws % 4 === 0))
    F.kombi = Math.max(1, R.omen === 'temppeli' ? F.kombi - 1 : has(R, 'lyhty') ? Math.floor(F.kombi / 2) : 1);
  if (F.boss === 'vero') { const v = Math.min(F.score, hard(R) ? 12 : 6); F.score -= v; if (v) ev.push({ t: 'foe', m: `−${v}` }); }
  if (hz(R, 'rotat') && F.draws % 4 === 0 && R.coins) { R.coins--; ev.push({ t: 'msg', m: 'Rotta vei kolikon' }); }
  if (F.boss === 'multa' && F.draws % (hard(R) ? 4 : 6) === 0) {
    const t = F.tab.filter(t => t.length > 1).sort((a, b) => b.length - a.length)[0];
    if (t) { const id = t.pop(); F.up[id] = false; t.unshift(id); reveal(R, t, false); ev.push({ t: 'foe', big: 1, m: `Hautasin kortin ${['', 'A', 2, 3, 4, 5, 6, 7, 8, 9, 10, 'J', 'Q', 'K'][rank(id)]}${'♠♥♦♣'[suit(id)]}\uFE0E!` }); }
  }
  return m;
}
/* Montako pisteitä antavaa siirtoa vihjettä seuraamalla löytyy, enintään max */
function outlook(R, max) {
  const keep = ev, C = JSON.parse(JSON.stringify(R));
  ev = [];
  let got = 0;
  for (let i = 0; i < 120 && got < max; i++) { const h = quick(C); if (!h) break; if (h.draw) { draw(C); continue; } const e = ev.length; move(C, locate(C.F, h.id), h.to); got += ev.slice(e).filter(x => x.t === 'pts').length; }
  ev = keep; return got;
}
function candle(R) {
  if (R.candles < 1) return false;
  const F = R.F; R.candles--; R.stats.burnt++; seedAt(R, 'kynttila' + R.stats.burnt);
  if (!R.candles && has(R, 'lintu')) { R.candles = 2; R.relics.splice(R.relics.indexOf('lintu'), 1); ev.push({ t: 'msg', m: 'Tuhkalintu paloi ja toi kaksi kynttilää' }); }
  F.turns++; F.fan = 0;
  /* Näkyvät jonot jäävät aina paikoilleen. Ensin sekoitetaan pakka ja piilokortit keskenään. Jos se ei avaa peliä,
     jonojen alta nostetaan kortteja pakkaan, vähän kerrallaan. Sekoitus kelpaa, kun siitä pääsee etenemään usean pisteen siirron verran. */
  const T0 = F.tab.map(t => t.slice()), up0 = F.up.slice(), S0 = [...F.stock, ...F.waste];
  const run = T0.map((t, p) => { let i = t.length; while (i > 0 && movable(R, { t: 'tab', p, idx: i - 1 })) i--; return i; }); // jonon alku
  const deep = run.reduce((a, b) => a + b, 0), lifts = [0, 3, 6, 10, 15, 99].map(n => Math.min(n, deep)).filter((n, i, a) => !i || n > a[i - 1]);
  let best = null;
  for (const n of lifts) {
    const cut = T0.map(() => 0); for (let k = 0; k < n; k++) { let p = 0; run.forEach((r, q) => { if (r - cut[q] > run[p] - cut[p]) p = q; }); cut[p]++; }
    for (let k = 0; k < 12; k++) {
      F.up = up0.slice(); F.waste = []; F.fan = 0;
      const T = T0.map((t, p) => t.slice(cut[p])), pool = shuffle([...S0, ...T0.flatMap((t, p) => t.slice(0, cut[p])), ...T.flatMap(t => t.filter(id => !up0[id]))]);
      pool.forEach(id => F.up[id] = false);
      F.tab = T.map(t => t.map(id => up0[id] ? id : pool.pop())); F.stock = pool;
      const v = quick(R) ? outlook(R, 2) : -1;
      if (!best || v > best.v) best = { v, n, tab: F.tab.map(t => t.slice()), stock: F.stock.slice(), up: F.up.slice() };
      if (best.v >= 2) break;
    }
    if (best.v >= 2) break;
  }
  F.tab = best.tab; F.stock = best.stock; F.up = best.up; F.waste = []; if (best.n) F.open = false;
  if (has(R, 'muste')) bump(R, 99);
  return { lifted: best.n };
}
function usePotion(R, i) {
  const F = R.F, k = R.potions[i];
  if (k === 'soihtu') F.tab.forEach(t => t.forEach(id => F.up[id] = F.seen[id] = true));
  if (k === 'viima') F.turns++;
  if (k === 'juoma') bump(R, 4, true);
  if (k === 'kutsu') {
    const c = [...Array(52).keys()].filter(id => { const l = locate(F, id); return l.t !== 'found' && [0, 1, 2, 3].some(p => canFound(R, id, p)); })
      .sort((a, b) => rank(a) - rank(b))[0];
    if (c == null) return false;
    const l = locate(F, c), a = pile(F, l); a.splice(l.idx, 1); F.up[c] = true;
    if (l.t === 'waste') F.fan = Math.max(0, F.fan - 1);
    F.found[[0, 1, 2, 3].find(p => canFound(R, c, p))].push(c);
    gain(R, c, 'found'); if (l.t === 'tab') reveal(R, a, true);
  }
  R.potions.splice(i, 1); return true;
}
const met = R => R.F.score >= R.F.quota;
const cleared = R => R.F.found.every(f => f.length === 13);
/* Pöytä on auki vasta, kun loput kortit todella menevät järjestyksessä peruspinoihin (Soihtu voi paljastaa myös tukossa olevia kortteja) */
function canFinish(R) {
  const F = R.F; if (cleared(R) || F.stock.length || F.waste.length || !F.tab.every(t => t.every(id => F.up[id]))) return false;
  const h = [0, 0, 0, 0], T = F.tab.map(t => t.slice()); F.found.forEach(f => { if (f.length) h[suit(f[0])] = f.length; });
  for (let go = true; go;) { go = false; for (const t of T) while (t.length && rank(last(t)) === h[suit(last(t))] + 1) { h[suit(t.pop())]++; go = true; } }
  return T.every(t => !t.length);
}
/* Taiat, joista olisi umpikujassa apua */
const helping = R => R.potions.map((_, i) => i).filter(i => { const keep = ev, C = JSON.parse(JSON.stringify(R)); const ok = usePotion(C, i) && (met(C) || useful(C)); ev = keep; return ok; });
function finishStep(R) {
  const c = R.F.tab.map((t, p) => ({ id: last(t), p })).filter(x => x.id != null).sort((a, b) => rank(a.id) - rank(b.id));
  for (const { id, p } of c) for (let f = 0; f < 4; f++) if (canFound(R, id, f)) return move(R, { t: 'tab', p, idx: R.F.tab[p].length - 1 }, { t: 'found', p: f });
  return null;
}
/* Kortit, jotka voi saada pakasta ilman muita siirtoja */
function reach(R) {
  const F = R.F, s = new Set(); let st = F.stock.slice(), w = F.waste.slice();
  if (w.length) s.add(last(w));
  for (let pass = 0; pass <= (F.turns > 0 ? 1 : 0); pass++) {
    while (st.length) { for (let k = 0; k < F.draw && st.length; k++) w.push(st.pop()); s.add(last(w)); }
    st = w.reverse(); w = [];
  }
  return [...s];
}
/* Nopea vihje säännöillä: { id, l, to, back?, then?, sure? } tai { draw: true }. sure = siirto vie peliä aina eteenpäin. Null, jos säännöt eivät löydä mitään. */
function quick(R) {
  const F = R.F, P = [0, 1, 2, 3, 4, 5, 6], fnd = c => [0, 1, 2, 3].find(f => canFound(R, c, f)), toF = c => fnd(c) !== undefined;
  let acc = null; const T = [], w = last(F.waste), wl = { t: 'waste', idx: F.waste.length - 1 };
  P.forEach(p => F.tab[p].forEach((c, i) => { const l = { t: 'tab', p, idx: i }; if (movable(R, l)) T.push({ c, l, p, i, b: F.tab[p][i - 1], top: i === F.tab[p].length - 1 }); }));
  const goal = (x, any) => { const o = P.filter(q => q !== x.p && (any || F.tab[q].length) && canTab(R, x.c, q)); return o.find(q => F.tab[q].length) ?? o[0]; };
  const opens = x => x.b != null && !F.up[x.b];
  // 1. paljastavat siirrot, 2. peruspinoon, 3. käännetty kortti pöytään
  for (const x of T) if (opens(x)) { if (x.top && toF(x.c)) return { id: x.c, l: x.l, to: { t: 'found', p: fnd(x.c) }, why: 'Paljastaa piilokortin.', sure: true }; const q = goal(x, true); if (q !== undefined) return { id: x.c, l: x.l, to: { t: 'tab', p: q }, why: 'Paljastaa piilokortin.', sure: true }; }
  acc = reach(R);
  const held = c => c === F.held && (acc.some(a => fits(R, a, c)) || T.some(x => opens(x) && fits(R, x.c, c))); // juuri takaisin otettu kortti odottaa seuraajaansa
  for (const x of T) if (x.top && toF(x.c) && !held(x.c)) return { id: x.c, l: x.l, to: { t: 'found', p: fnd(x.c) }, why: F.scored[x.c] ? 'Vapauttaa alla olevan kortin.' : 'Antaa pisteitä.', sure: !F.scored[x.c] };
  if (w != null) { if (toF(w)) return { id: w, l: wl, to: { t: 'found', p: fnd(w) }, why: 'Antaa pisteitä.', sure: true }; const q = P.filter(p => canTab(R, w, p)); if (q.length) return { id: w, l: wl, to: { t: 'tab', p: q.find(p => F.tab[p].length) ?? q[0] }, why: 'Tuo pakan kortin peliin.', sure: true }; }
  // 4. pakasta löytyy vielä käyttökelpoinen kortti
  if (acc.some(c => toF(c) || P.some(p => canTab(R, c, p)))) return { draw: true, sure: true };
  // 5. siirto, joka vapauttaa jotain
  const king = has(R, 'kruunu') || acc.some(c => rank(c) === 13) || T.some(x => x.i > 0 && rank(x.c) === 13);
  for (const x of T) { const q = P.find(q => q !== x.p && F.tab[q].length && haunts(R, last(F.tab[q])) && canTab(R, x.c, q)); if (q !== undefined) return { id: x.c, l: x.l, to: { t: 'tab', p: q }, why: 'Aavekortti antaa pisteitä.' }; }
  for (const x of T) {
    const helps = x.i === 0 ? king : toF(x.b) || acc.some(a => fits(R, a, x.b)) || !fits(R, x.c, x.b);
    if (helps) { const q = goal(x, x.i > 0); if (q !== undefined) return { id: x.c, l: x.l, to: { t: 'tab', p: q }, why: x.i === 0 ? 'Tyhjentää sarakkeen.' : toF(x.b) ? 'Alta vapautuva kortti sopii peruspinoon.' : acc.some(a => fits(R, a, x.b)) ? 'Tekee paikan pakan kortille.' : 'Järjestää tukkeutuneen jonon.' }; }
  }
  // 6. kortti takaisin peruspinosta
  for (let f = 0; f < 4; f++) {
    const c = last(F.found[f]); if (c == null) continue; const q = P.find(p => canTab(R, c, p)); if (q === undefined) continue;
    const h = { id: c, l: { t: 'found', p: f, idx: F.found[f].length - 1 }, to: { t: 'tab', p: q }, back: true };
    const a = acc.find(a => fits(R, a, c)); if (a != null) return Object.assign(h, a === w ? { then: a, why: 'Tuo pakan kortin peliin.' } : { why: 'Tekee paikan pakan kortille.' });
    const x = T.find(x => opens(x) && x.p !== q && fits(R, x.c, c)); if (x) return Object.assign(h, { then: x.c, why: 'Paljastaa piilokortin.' });
  }
  return null;
}
/* Lyhin siirtosarja, joka antaa pisteitä. Palauttaa sen ensimmäisen siirron samassa muodossa kuin quick, null jos pisteitä ei voi enää saada
   ja undefined, jos haku jäi kesken. Käy läpi kaikki siirrot, myös kortit takaisin peruspinosta. Pakasta nostetaan suoraan seuraavaan sopivaan korttiin asti. */
const SEEK = 2500;
function seek(R) {
  const keep = ev, key = ({ F }) => { const t = F.tab.map(t => t.join()); if (F.boss !== 'seitti') t.sort(); return [t.join('/'), F.found.map(f => f.length), F.stock.length, F.waste.length, F.turns, F.boss === 'multa' ? F.draws : ''].join('|'); };
  const copy = R => { const F = R.F; return { ...R, stats: { ...R.stats }, F: { ...F, stock: F.stock.slice(), waste: F.waste.slice(), found: F.found.map(f => f.slice()), tab: F.tab.map(t => t.slice()), up: F.up.slice(), scored: F.scored.slice(), seen: F.seen.slice(), haunted: (F.haunted || []).slice() } }; };
  const Q = [{ S: copy(R), first: null }], known = new Set([key(R)]); let hit = null, n = 0;
  const add = (S, first) => { const k = key(S); if (!known.has(k)) { known.add(k); Q.push({ S, first }); } };
  const play = (S, l, first) => {
    if (hit || !movable(S, l)) return;
    const F = S.F, a = pile(F, l), id = a[l.idx], to = [];
    if (l.t !== 'found' && l.idx === a.length - 1) { const p = [0, 1, 2, 3].find(p => canFound(S, id, p)); if (p !== undefined) to.push({ t: 'found', p }); }
    for (let p = 0; p < 7; p++) if (!(l.t === 'tab' && (l.p === p || (!l.idx && !F.tab[p].length))) && canTab(S, id, p)) to.push({ t: 'tab', p });
    for (const t of to) {
      const C = copy(S), start = first || { id, l, to: t, back: l.t === 'found', why: 'Avaa uuden siirron.' };
      ev = []; move(C, l, t); if (ev.some(e => e.t === 'pts')) { hit = start; return; }
      add(C, start);
    }
  };
  for (; n < Q.length && n < SEEK && !hit; n++) {
    const { S, first } = Q[n], F = S.F; Q[n] = null;
    F.tab.forEach((t, p) => t.forEach((_, idx) => play(S, { t: 'tab', p, idx }, first)));
    F.found.forEach((f, p) => { if (f.length) play(S, { t: 'found', p, idx: f.length - 1 }, first); });
    if (F.waste.length) play(S, { t: 'waste', idx: F.waste.length - 1 }, first);
    for (const D = copy(S), start = first || { draw: true }; !hit && draw(D);) {
      if (D.F.waste.length) play(D, { t: 'waste', idx: D.F.waste.length - 1 }, start);
      if (F.boss === 'multa') add(copy(D), start); // Haudankaivaja muuttaa pöytää nostojen välissä
    }
  }
  ev = keep; return hit || (n < Q.length ? undefined : null);
}
/* Paras löytyvä siirto. Selvästi etenevät siirrot tulevat säännöistä, muuten lyhin tie seuraaviin pisteisiin.
   Null vasta, kun haku on todennut, ettei pisteitä voi enää saada. */
function hint(R) {
  const h = quick(R);
  if (h && h.sure) return h;
  const s = seek(R); return s === undefined ? h : s;
}
const useful = R => !!hint(R);
/* ----- kerrosten väli ----- */
const freeRelics = R => Object.keys(RELICS).filter(k => !has(R, k) && (!LOCKED.includes(k) || R.unl.includes(k)));
/* Kolikot tavoitteen ylityksestä: yksi jokaisesta 50 prosentista */
const EXTRA = 5, extra = R => Math.max(0, Math.min(EXTRA, Math.floor((R.F.score / R.F.quota - 1) * 2)));
/* Saaliin rivi: [syy, arvo, löytö]. Löytö { t, k } näytetään kuvan kanssa. */
function endFloor(R) {
  const F = R.F, out = []; seedAt(R, 'kauppa');
  const coins = (n, why) => { if (n > 0) { R.coins += n; out.push([why, '+' + n]); } };
  coins(4, 'Kerros selvitetty');
  coins(extra(R), 'Tavoitteen ylitys');
  coins(F.turns, 'Käyttämättä jääneet kierrokset');
  if (has(R, 'arkku')) coins(3, 'Pieni arkku');
  if (F.boss) { coins(5, 'Vartija voitettu'); R.stats.bosses++; }
  if (has(R, 'avain')) coins(Math.min(6, 2 * F.tab.filter(t => !t.length).length), 'Luuavain');
  if (F.rew === 'kolikot') coins(5, 'Oven palkkio');
  if (F.rew === 'aarre') {
    const k = pick(freeRelics(R));
    if (k && R.relics.length < slots(R)) { addRelic(R, k); out.push(['Oven palkkio', RELICS[k].n, { t: 'relic', k }]); } else coins(5, 'Aarrepaikat täynnä');
  }
  if (F.rew === 'rohto') {
    if (R.potions.length < POTS) { const k = pick(Object.keys(POTIONS)); R.potions.push(k); out.push(['Oven palkkio', POTIONS[k].n, { t: 'potion', k }]); } else coins(3, 'Taikapaikat täynnä');
  }
  if (F.rew === 'kynttila') { if (R.candles < maxCandles(R)) { R.candles++; out.push(['Oven palkkio', '+1 kynttilä', { t: 'candle', k: 'candle' }]); } else coins(5, 'Kynttilöitä on jo täysi määrä'); }
  if (cleared(R)) { R.stats.cleared++; coins(4, 'Koko pakka pelattu'); }
  R.loot = out;
  if (R.floor >= FLOORS) { R.phase = 'won'; return; }
  R.phase = 'shop'; R.reroll = R.hero === 'kauppias' ? 0 : 2; stockShop(R);
  if (R.asc >= 6) curse(R, 1).forEach(id => out.push(['Kirous tarttui korttiin', { id }]));
  if (R.bosses[R.floor + 1]) R.doors = [{ boss: R.bosses[R.floor + 1], hz: ['rauha'], rew: null }];
  else {
    const h = shuffle(Object.keys(HAZ).filter(k => k !== 'rauha')), w = shuffle(Object.keys(REWARD).filter(k => R.asc < 1 || k !== 'kynttila'));
    R.doors = [0, 1, 2].slice(0, has(R, 'kartta') ? 3 : 2).map(i => ({ hz: R.asc >= 7 ? [h[i * 2], h[i * 2 + 1]] : [h[i]], rew: w[i] }));
    if (R.asc < 1 && rnd(2)) R.doors[0] = { hz: ['rauha'], rew: null };
  }
}
const maxCandles = R => (R.omen === 'sormet' ? 4 : 3) - (R.asc >= 2 ? 1 : 0);
const price = (R, p) => p + (R.asc >= 2 ? 1 : 0) + (R.omen === 'kuume' ? 2 : 0) - (R.hero === 'kauppias' ? 1 : 0);
function stockShop(R) {
  const S = shuffle(freeRelics(R)).slice(0, 2).map(k => ({ t: 'relic', k, p: price(R, RELICS[k].p) }));
  const k = pick(Object.keys(POTIONS)); S.push({ t: 'potion', k, p: price(R, POTIONS[k].p) });
  S.push({ t: 'candle', p: price(R, 8 + 2 * (R.stats.bought || 0)) });
  const free = shuffle([...Array(52).keys()].filter(id => !R.ench[id] || R.ench[id] === 'kirous')).slice(0, 3);
  S.push({ t: 'ench', p: price(R, 4), c: free.map(id => ({ id, e: pick(Object.keys(ENCH).filter(k => k !== 'kirous')) })) });
  R.shop = S;
}
function why(R, o) {
  if (o.sold) return 'Myyty';
  if (R.coins < o.p) return 'Kolikot eivät riitä';
  if (o.t === 'relic' && R.relics.length >= slots(R)) return 'Aarrepaikat täynnä';
  if (o.t === 'candle' && R.candles >= maxCandles(R)) return 'Kynttilöitä on jo täysi määrä';
  if (o.t === 'potion' && R.potions.length >= POTS) return 'Taikapaikat täynnä';
  return '';
}
function buy(R, i, j) {
  const o = R.shop[i]; if (why(R, o)) return false;
  R.coins -= o.p; o.sold = true;
  if (o.t === 'relic') addRelic(R, o.k);
  if (o.t === 'potion') R.potions.push(o.k);
  if (o.t === 'candle') { R.candles++; R.stats.bought = (R.stats.bought || 0) + 1; }
  if (o.t === 'ench') { R.ench[o.c[j].id] = o.c[j].e; o.got = j; }
  return true;
}
function reroll(R) { if (R.coins < R.reroll) return false; R.coins -= R.reroll; R.reroll = R.reroll ? R.reroll + 1 : 2; A = R; stockShop(R); return true; }
const value = k => Math.floor(RELICS[k].p / 2);
function sell(R, k) { const i = R.relics.indexOf(k); if (i < 0) return; R.relics.splice(i, 1); R.coins += value(k); }
return { VER, FLOORS, POTS, EXTRA, extra, LOCKED, TIERS, OMENS, slots, hard, webbed, hz, omens, hash, migrate, QUOTA, RELICS, POTIONS, ENCH, HAZ, BOSS, REWARD, HEROES, suit, rank, red, last, has, flush, newRun, startFloor, cap,
  locate, pile, fits, movable, canFound, canTab, move, draw, candle, usePotion, met, cleared, canFinish, finishStep, useful, hint, helping, maxCandles, endFloor, why, buy, reroll, value, sell };
})();
