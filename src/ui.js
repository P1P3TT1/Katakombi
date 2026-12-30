/* ===== Käyttöliittymä ===== */
{
const $ = id => document.getElementById(id), KEY = 'katakombi-retki-v1', META = 'katakombi-meta-v1';
const SUIT = ['♠', '♥', '♦', '♣'].map(s => s + '\uFE0E'), LAB = ['', 'A', 2, 3, 4, 5, 6, 7, 8, 9, 10, 'J', 'Q', 'K'];
const SN = ['pata', 'hertta', 'ruutu', 'risti'], RN = ['', 'ässä', 2, 3, 4, 5, 6, 7, 8, 9, 10, 'jätkä', 'kuningatar', 'kuningas'];
const nf = n => n.toLocaleString('fi-FI'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const { rank, suit, last } = G;
let R = null, undoS = [], L = null, busy = false, drag = null, zT = 0, stT = 0, toT = 0, quiet = false, wasMet = false;
let M = { best: 0, wins: 0, asc: 0, pts: 0, runs: 0, feats: [], daily: {}, heroes: {}, lvls: {} }, hero = 'kaivaja', asc = 0;
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
/* Pitkä nimi saa katketa vain yhdyssanan rajalta. Pehmeä tavuviiva lisätään vasta näytölle, jotta nimet pysyvät puhtaina lokissa ja jaettavassa tekstissä. */
const soft = n => n.replace(/([a-zäö]{2})(kuningas|kuningatar|kantaja|kaivaja|tunneli|kortti)(?![a-zäö])/g, '$1\u00AD$2');
const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/* Vaikeustasot avautuvat kulkijakohtaisesti. M.heroes: kulkijan korkein voitettu taso muualla kuin päivän retkellä, joten se on myös ylimmän avoimen tason indeksi.
   M.asc: korkein taso, jonka joku kulkija on avannut. M.lvls: kulkijan viimeksi valittu taso. */
const TOP = G.TIERS.length - 1, open = h => Math.min(M.heroes[h] || 0, TOP);
const pick = h => { hero = h; asc = Math.min(M.lvls[h] ?? TOP, open(h)); };
/* Ennen versiota 1.23 tasot olivat yhteisiä. Silloin päivän retken voitto kasvatti kulkijan tasoa, vaikka se ei avannut mitään, joten se rajataan avattuun tasoon.
   Jos avatun tason voittajaa ei ole merkitty, taso jää auki kaikille. Uuteen tallennukseen tämä ei vaikuta. */
function levels(m) {
  const top = +m.asc || 0, H = {}; for (const k in G.HEROES) { const n = +(m.heroes || {})[k] || 0; H[k] = top < TOP ? Math.min(n, top) : n; }
  if (Math.max(...Object.values(H)) < top) for (const k in H) H[k] = top;
  return H;
}
/* Saavutukset: jokainen avaa uuden aarteen kaupan valikoimaan. Toinen arvo: tarkistetaan kerroksen päättyessä. */
const FEATS = {
  peili:  ['Haudan yli', 'Voita ensimmäinen vartija.', R => R.stats.bosses > 0],
  kello:  ['Kumu', 'Nosta kaiku kahdeksaan.', R => R.F.peak >= 8],
  kaivo:  ['Täysi kukkaro', 'Pidä hallussasi 25 kolikkoa.', R => R.coins >= 25],
  avain:  ['Puhdas pöytä', 'Pelaa koko pakka peruspinoihin.', R => R.stats.cleared > 0],
  muste:  ['Säästeliäs', 'Selvitä kolme ensimmäistä kerrosta polttamatta kynttilää.', (R, e) => e && R.floor === 3 && !R.stats.burnt],
  kartta: ['Uhkarohkea', 'Kulje samalla retkellä viidestä vaarallisesta ovesta.', R => R.stats.danger >= 5],
  orpo:   ['Viimeinen liekki', 'Selvitä kerros, kun kynttilöitä ei ole jäljellä.', (R, e) => e && !R.candles],
  naula:  ['Päivänvalo', 'Voita retki.', R => R.phase === 'won']
};
function feats(e) {
  const got = Object.keys(FEATS).filter(k => !M.feats.includes(k) && FEATS[k][2](R, e));
  got.forEach(k => { M.feats.push(k); if (!R.unl.includes(k)) R.unl.push(k); }); if (got.length) meta(); return got;
}
const raw = k => { try { return localStorage.getItem(k); } catch (_) { return null; } };
const store = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
const fetchS = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (_) { return null; } };
let kept = null; // tämän välilehden viimeksi tallentama retki
const save = () => { store(KEY, R && R.phase !== 'dead' && R.phase !== 'won' ? { R, undoS, log: LOG.dump() } : null); kept = raw(KEY); };
let ready = false;
const meta = () => { store(META, M); if (ready) { LOG.put('progress/main', M); LOG.flush(); } };

/* ----- kuvakkeet: b = luu, v = verdigris, r = punainen, k = kulta ----- */
const C = { b: '#fbeedd', v: '#7fd6b8', r: '#e2574f', k: '#f2b93b', d: '#a98474', n: '#1d0a12' };
const I = {
  lapio: 'd22 4h4v24h-4z|d17 3h14v4H17z|v14 25h20v8c0 6-5 10-10 13-5-3-10-7-10-13z',
  hiili: 'd8 30l6-15 13-6 13 11 1 14-12 9-14-2z|n14 28l5-10 8-4-3 12z|r26 30l8-8 3 9-7 6z',
  veri: 'r24 4c9 13 15 19 15 27a15 15 0 01-30 0C9 23 15 17 24 4z|b17 30c0-4 2-7 4-10 1 6-1 9 0 14-3 0-4-2-4-4z',
  naamio: 'b7 12c11 5 23 5 34 0 2 18-5 30-17 32C12 42 5 30 7 12z|n13 21c3-3 7-2 8 2-3 2-7 1-8-2zM35 21c-3-3-7-2-8 2 3 2 7 1 8-2zM17 33c5 3 9 3 14 0-3 6-11 6-14 0z',
  noppa: 'b24 4l18 10v20L24 44 6 34V14z|d24 24l18-10v20L24 44z|n14 13l6-3 3 3-6 3zM25 13l6-3 3 3-6 3zM11 24l4 2v5l-4-2zM30 32l4-2v5l-4 2z',
  sormus: 'k24 16a15 15 0 100 30 15 15 0 000-30zm0 6a9 9 0 110 18 9 9 0 010-18z|v24 2l9 7-9 10-9-10z',
  lyhty: 'd17 6h14v4H17zM12 40h24v5H12z|v14 10h20l3 30H11z|b24 16c6 7 6 16 0 18-6-2-6-11 0-18z',
  kaiku: 'v24 4a20 20 0 100 40 20 20 0 000-40zm0 5a15 15 0 110 30 15 15 0 010-30z|b24 13a11 11 0 100 22 11 11 0 000-22zm0 4a7 7 0 110 14 7 7 0 010-14z|r24 20a4 4 0 100 8 4 4 0 000-8z',
  kruunu: 'k5 14l10 9 9-16 4 8-4 9 7 5-3 10H9zM33 12l3 11 8-9-4 25H31l4-11-6-4z|r14 30h5v5h-5z',
  lasi: 'd9 3h30v5H9zM9 40h30v5H9z|b13 8h22c0 9-7 11-7 16s7 7 7 16H13c0-9 7-11 7-16s-7-7-7-16z|k17 13h14c-2 5-5 6-6 10h-2c-1-4-4-5-6-10zM16 39c1-5 5-7 8-9 3 2 7 4 8 9z',
  hiha: 'b20 3l18 5-6 26-18-5z|n27 12l4 9-5 5-4-7z|r4 24l32 9-4 13H4z',
  korppi: 'd6 20c4-10 14-12 20-6l16 26-14-4-6 8-4-8C8 34 4 28 6 20z|n14 18h4v4h-4z|k6 20L0 25l8 1z',
  kera: 'r24 6a18 18 0 100 36 18 18 0 000-36z|b10 18c10-4 20-2 28 6l-1 4c-8-8-18-10-28-6zM16 10c10 2 18 10 22 20l-3 4C31 22 24 15 13 13z|r34 38l12 5-1 3-14-5z',
  arkku: 'd5 20C5 8 43 8 43 20v4H5z|r5 26h38v17H5z|k20 20h8v12h-8zM5 23h38v3H5z',
  lintu: 'r24 44C10 40 6 28 10 16c4 6 8 8 10 6-2-8 2-14 6-18 0 8 12 12 12 24 0 8-6 14-14 16z|k24 42c-6-3-8-9-5-15 3 3 5 2 5-3 5 4 8 12 0 18z',
  soihtu: 'd20 24h8l-2 22h-4z|r24 2c10 10 12 17 6 24H18c-6-7-4-14 6-24z|k24 11c5 6 5 11 2 15h-4c-3-4-3-9 2-15z',
  kutsu: 'b6 18l12-2L36 6v34L18 30l-12-2z|d36 6c6 4 6 30 0 34z|r10 29l7 1 2 12h-6z',
  viima: 'v4 16h26c6 0 6-9 0-8l-1-4c12-2 13 16 1 16H4zM4 24h34c10 0 8 15-1 14l1-4c4 0 4-6 0-6H4zM4 32h20c9 0 7 13-1 12l1-4c3 0 3-4 0-4H4z',
  juoma: 'v13 3h6v17c0 7 10 7 10 0V3h6v18c0 6-4 9-8 11v13h-6V32c-4-2-8-5-8-11z|b5 8c-4 5-4 11 0 16l2-2c-3-4-3-8 0-12zM43 8c4 5 4 11 0 16l-2-2c3-4 3-8 0-12z',
  peili: 'k24 2a17 20 0 100 40 17 20 0 000-40z|v24 7a12 15 0 110 30 12 15 0 010-30z|n25 7l-5 10 7 6-6 14 3 0 7-15-7-6 4-9z|k21 40h6v7h-6z',
  muste: 'd16 22h16v23H16z|n16 22h16v7c-2 0-2 8-4 8s-1-6-4-6-2 10-4 10-1-9-4-9z|k24 2c7 7 7 15 0 16-7-1-7-9 0-16z',
  kello: 'k24 4a20 20 0 100 40 20 20 0 000-40z|b24 9a15 15 0 110 30 15 15 0 010-30z|n23 13h3v11l8 5-2 3-9-6z|r30 9l-4 9 5 4-3 8 8-9-5-4 4-6z',
  kaivo: 'd8 28h32v17H8z|n12 28h24v6H12z|r4 14L24 3l20 11v4H4z|d9 17h4v12H9zM35 17h4v12h-4z|k24 18a5 5 0 100 10 5 5 0 000-10z',
  avain: 'b14 4a11 11 0 100 22 11 11 0 000-22zm0 6a5 5 0 110 10 5 5 0 010-10z|b20 20l4-4 20 20-4 8-5-2 1-5-5 1-1-6z',
  kartta: 'b4 8l13-4 14 4 13-4v36l-13 4-14-4-13 4z|d17 4l14 4v36l-14-4z|r9 32l5-5 3 4 6-9 4 4 9-12 2 2-11 15-4-4-6 9-3-4-4 3z',
  orpo: 'n24 2a22 22 0 100 44 22 22 0 000-44z|k24 7c8 8 8 17 0 18-8-1-8-10 0-18z|b19 26h10v14H19z',
  naula: 'd12 3h24v7H12z|d20 10h8l-2 30-2 6-2-6z|b20 10h4v36l-2-6z',
  ench: 'b9 8l20-4 7 34-20 5z|v23 13l6 10-3 11-8-9z|k38 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z',
  candle: 'k24 2c7 7 7 15 0 16-7-1-7-9 0-16z|b16 19h16v26H16z|d26 19h6v26h-6z'
};
const ic = k => `<svg viewBox="0 0 48 48" aria-hidden="true">${I[k].split('|').map(s => `<path fill="${C[s[0]]}" fill-rule="evenodd" d="M${s.slice(1)}"/>`).join('')}</svg>`;
/* ----- holvit ----- */
function vault(cols, x = 200, y = 300) {
  return cols.map((c, i) => { const w = 260 - i * 40, t = y + i * 12, d = `M${x - w} 900V${t}a${w} ${w} 0 01${2 * w} 0V900z`;
    return `<path d="${d}" fill="${c}"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".08" stroke-width="13" stroke-dasharray="30 3"/>`; }).join('');
}
/* Leuka on oma osansa, jotta se voi kalahtaa napautuksesta */
const skull = (x, y, s) => `<ellipse cx="${x}" cy="${y}" rx="${s * .72}" ry="${s * .8}" fill="#1a060d"/><g transform="translate(${x - s / 2} ${y - s / 2}) scale(${s / 48})"><g class="skull"><g class="jaw"><g clip-path="url(#jawB)"><use href="#skull" width="48" height="48"/></g></g><g clip-path="url(#jawA)"><use href="#skull" width="48" height="48"/></g><g class="stare" fill="#7fd6b8"><circle cx="16" cy="23" r="5.500" opacity=".45"/><circle cx="32" cy="23" r="5.500" opacity=".45"/><circle cx="16" cy="23" r="2.800" fill="#eafff7"/><circle cx="32" cy="23" r="2.800" fill="#eafff7"/></g></g></g>`;
/* Liekki lepattaa CSS:llä. Jokaisella kynttilällä on oma rytminsä, jotta ne eivät liiku samaan tahtiin. */
let flames = 0;
const flame = (x, y) => { const t = [2.3, 2.9, 2.6, 3.3][flames % 4], d = -[0, 1.1, .5, 1.9][flames++ % 4];
  return `<g class="flame" style="--t:${t}s;--d:${d}s"><g class="halo" fill="#ffd766"><circle cx="${x}" cy="${y - 11}" r="34" opacity=".13"/><circle cx="${x}" cy="${y - 11}" r="20" opacity=".2"/></g>
  <path d="M${x} ${y + 1}v-6" stroke="#260a13" stroke-width="2"/><path class="tongue" d="M${x} ${y - 24}c10 11 9 22 0 23-9-1-10-12 0-23z" fill="#ffc04d"/><path class="core" d="M${x} ${y - 14}c5 6 5 12 0 12.500-5-.5-5-6.500 0-12.500z" fill="#fff6d2"/></g>`; };
const stick = (x, y, h) => `${flame(x, y)}<path d="M${x - 8} ${y}h16v${h}h-16z" fill="#fbeedd"/><path d="M${x + 2} ${y}h6v${h}h-6z" fill="#d9a58f"/>`;
$('scene').innerHTML = '<defs><clipPath id="jawA"><path d="M0 0h48v37.500H0z"/></clipPath><clipPath id="jawB"><path d="M0 37.500h48V48H0z"/></clipPath></defs><rect width="400" height="800" fill="#260a13"/><g transform="translate(0 -78)">' + vault(['#3a101d', '#54182a', '#7d2a36', '#ab4640', '#d97a55', '#f9dfa9'], 200, 330) +
  '<path d="M132 900l30-330h76l30 330z" fill="#ab4640"/>' + [0, 1, 2, 3, 4, 5].map(i => `<path d="M${162 - i * 4} ${572 + i * 40}h${76 + i * 8}v${8 + i * 2}h-${76 + i * 8}z" fill="#54182a"/>`).join('') +
  '<path d="M200 418c-13 0-17 12-16 24-14 20-19 70-20 122h72c-1-52-6-102-20-122 1-12-3-24-16-24z" fill="#260a13"/><path d="M200 418c13 0 17 12 16 24 14 20 19 70 20 122h-22c2-60-2-110-14-146z" fill="#54182a"/><g transform="translate(198 474) scale(.7)">' + stick(0, 0, 36) +
  '</g><path d="M219 487c-9 1-19 3-27 6-2 4-1 8 1 11 9 1 18 3 26 6z" fill="#54182a"/>' +
  skull(34, 330, 44) + skull(366, 330, 44) + skull(34, 420, 44) + skull(366, 420, 44) + skull(80, 372, 30) + skull(320, 372, 30) + stick(24, 505, 60) + stick(50, 525, 40) + stick(374, 512, 60) + '</g>';
/* Salaisuus: napautettu kallo kalauttaa leukaansa. Kuva on nappien takana, joten osuma lasketaan sijainnista. */
$('title').addEventListener('click', e => {
  if (e.target.closest('button')) return;
  const s = [...$('scene').querySelectorAll('.skull')].find(s => { const b = s.getBoundingClientRect(), m = 8; return e.clientX > b.left - m && e.clientX < b.right + m && e.clientY > b.top - m && e.clientY < b.bottom + m; });
  if (!s) return;
  s.classList.remove('clack'); void s.getBoundingClientRect(); s.classList.add('clack');
});
$('vault').innerHTML = `<g opacity=".5">${vault(['var(--g)', 'var(--g2)', 'var(--g)', 'var(--g2)'], 200, 330)}</g>`;

/* ----- ikkuna ----- */
const dlg = $('dlg');
function ask(html, acts, lock) {
  dlg.innerHTML = html + '<div class="acts"></div>';
  acts.forEach(([t, f, go]) => { const b = document.createElement('button'); b.textContent = t; if (go) b.className = go === 1 ? 'go' : go; b.onclick = () => { dlg.close(); f && f(); }; dlg.lastChild.append(b); });
  dlg.lock = !!lock; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0;
}
dlg.addEventListener('cancel', e => { if (dlg.lock) e.preventDefault(); });
dlg.addEventListener('click', e => { if (e.target === dlg && !dlg.lock) { const b = dlg.getBoundingClientRect(); if (e.clientY < b.top || e.clientY > b.bottom || e.clientX < b.left || e.clientX > b.right) dlg.close(); } });
/* Tekstissä mainittu kortti, kuten K♥, piirretään pienenä korttina maansa värillä */
const inkCards = t => esc(t).replace(/(10|[2-9AJQK])([♠♥♦♣])\uFE0E?/g, (_, r, s) => `<span class="kc${s === '♥' || s === '♦' ? ' r' : ''}">${r}${s}\uFE0E</span>`);
function toast(t, ms) { $('toast').innerHTML = inkCards(t); $('toast').hidden = false; clearTimeout(toT); toT = setTimeout(() => $('toast').hidden = true, ms || 1700); }
const RULES = `<h2>Säännöt</h2><button id="teach">Harjoittele korttien siirtämistä</button><ul>
<li><b>Pöytä.</b> Kortin päälle käy yhtä pienempi kortti, joka on eri väriä: punaisen kuninkaan päälle musta kuningatar. Valmiin jonon voi siirtää kerralla. Tyhjään sarakkeeseen käy vain kuningas.</li>
<li><b>Peruspinot.</b> Ylhäällä kerätään kutakin maata omaan pinoonsa järjestyksessä ässästä kuninkaaseen.</li>
<li><b>Tavoite.</b> Jokainen kerros on pasianssi. Kun pistetavoite täyttyy, voit laskeutua seuraavaan kerrokseen. Kerros on selvitetty myös silloin, kun saat koko pakan peruspinoihin, vaikka tavoite jäisi vajaaksi. Sama koskee vartijoita.</li>
<li><b>Pisteet.</b> Kortti peruspinoon antaa 10 pistettä ja piilokortin paljastus 5. Pisteet kerrotaan kaiulla.</li>
<li><b>Kaiku.</b> Jokainen pisteitä antava siirto nostaa kaikua yhdellä. Kortin nostaminen pakasta nollaa sen, joten säästä hyvät siirrot putkeen. Kun kaikki kortit ovat näkyvissä ja pakka on tyhjä, loput kortit pelataan ilman kaikua. Silloin vain riimukortit nostavat sitä.</li>
<li><b>Tavoitteen ylitys.</b> Voit jatkaa kerrosta, vaikka tavoite on täynnä. Pisteet eivät siirry seuraavaan kerrokseen, mutta saat kolikon jokaisesta 50 prosentista tavoitteen yli, enintään viisi. Ne näkyvät pistemittarissa. Koko pakan pelaaminen peruspinoihin antaa neljä kolikkoa lisää, ja jokainen käyttämättä jäänyt pakan kierros yhden.</li>
<li><b>Pakka.</b> Pakan voi kääntää uudelleen vain muutaman kerran. Luku näkyy tyhjässä pakkapaikassa ja pakan päällä.</li>
<li><b>Kynttilät.</b> Umpikujassa voit polttaa kynttilän: pakka ja piilokortit sekoitetaan ja saat yhden lisäkierroksen. Tarvittaessa jonojen alta nostetaan kortteja pakkaan, mutta näkyvät jonot jäävät paikoilleen. Kynttilöitä voi olla vain rajallinen määrä, ja jokainen ostettu maksaa edellistä enemmän. Kun siirrot ja kynttilät loppuvat, retki päättyy.</li>
<li><b>Vihje.</b> Näyttää seuraavan hyödyllisen siirron. Se maksaa yhden peruutuksen tai kolikon, jos peruutuksia ei ole. Kehotus nostaa pakasta on ilmainen.</li>
<li><b>Aarteet ja taiat.</b> Aarteet vaikuttavat koko retken, taiat käytetään kerran. Näet kuvauksen napauttamalla.</li>
<li><b>Vartijat</b> odottavat kerroksissa 3, 6 ja 9. Kullekin kerrokselle arvotaan yksi kahdesta.</li>
<li><b>Enteet.</b> Retken alussa voit valita enteen, joka muuttaa koko retken sääntöjä sekä hyvään että huonoon suuntaan.</li></ul>
<p>Napautus siirtää kortin parhaaseen paikkaan, raahaamalla valitset paikan itse.</p>
<p><b>Lumotut kortit:</b> ${Object.entries(G.ENCH).map(([k, e]) => `<span class="mini ${k}" style="font-size:16px;padding:1px 6px">${e.n}</span> ${e.d}`).join('. ')}.</p>
<p>Peruspinossa aavekorttikin noudattaa tavallista järjestystä: maan pitää olla oikea.</p>`;

/* ----- näkymät ----- */
function show(v) {
  ['title', 'game', 'shop'].forEach(k => $(k).hidden = k !== v);
  document.body.className = v === 'title' || !R ? '' : 'a' + Math.ceil(R.floor / 3);
}
const saved = () => { const s = fetchS(KEY); return s && s.R && (s.R.v === 1 || s.R.v === 2) ? s : null; };
function streak() { let n = 0; const d = new Date(); if (!M.daily[day(d)]) d.setDate(d.getDate() - 1); while (M.daily[day(d)]) { n++; d.setDate(d.getDate() - 1); } return n; }
function title() {
  const s = saved(); show('title');
  $('cont').hidden = !s; if (s) $('cont').textContent = `Jatka: kerros ${s.R.floor}`;
  $('new').className = s ? '' : 'go';
  newsLine(); const t = M.daily[day()], n = streak(); $('daily').textContent = 'Päivän retki' + (t ? (t.won ? ', voitettu' : `, kerros ${t.floor}`) : '') + (n > 1 ? ` (${n} päivää putkeen)` : '');
}
/* Valintaikkuna: kortit, joista yhtä napautetaan */
function choose(html, items, acts, fn) {
  ask(html + `<div class="opts">${items.map((o, i) => `<button data-i="${i}" ${o.off ? 'disabled' : ''} aria-pressed="${!!o.on}"><b>${o.t}</b><span>${o.d}</span></button>`).join('')}</div>`, acts);
  dlg.querySelector('.opts').onclick = e => { const b = e.target.closest('button'); if (b) { dlg.close(); fn(+b.dataset.i); } };
}
/* Muutosloki: piste näkyy, kunnes uusin versio on katsottu */
const fiDay = d => d.split('-').reverse().map(Number).join('.');
function newsLine() { $('news').innerHTML = `${M.seen === NEWS[0].v ? '' : '<i></i>'}<span>Päivitetty ${fiDay(NEWS[0].d)}</span>`; $('news').setAttribute('aria-label', `Mitä uutta? Päivitetty ${fiDay(NEWS[0].d)}`); }
$('news').onclick = () => {
  M.seen = NEWS[0].v; store(META, M); newsLine();
  ask(`<h2>Mitä uutta?</h2>${NEWS.map(x => `<p class="ver"><span>Versio ${x.v}</span><span>${fiDay(x.d)}</span></p><h3>${x.n}</h3><ul>${x.l.map(t => `<li>${t}</li>`).join('')}</ul>`).join('')}`, [['Sulje', null, 1]]);
};
$('rules').onclick = () => ask(RULES, [['Sulje', null, 1]]);
const omenHtml = k => `<em>${G.OMENS[k].d}</em> <i>${G.OMENS[k].m}</i>`;
function begin(o) {
  LOG.abandon(); R = G.newRun(Object.assign({ hero, asc, unl: M.feats.slice() }, o)); M.runs++; meta(); LOG.start(R, o.offered); enter(true);
}
/* Ennen ensimmäistä retkeä kysytään kerran, kerrataanko säännöt. Myös ensimmäiseen kerrokseen jäänyt pelaaja saa kysymyksen. */
function greet(next) {
  if (M.learnt || M.best > 1) return next();
  const seen = f => () => { M.learnt = true; store(META, M); f(); };
  ask('<h2>Onko pasianssi tuttu?</h2><p>Katakombin pohjana on Klondike, se tavallisin pasianssi. Jos säännöt ovat päässeet unohtumaan, kertaa ne neljällä pienellä harjoituksella. Aikaa menee noin minuutti.</p>',
    [['Kertaa säännöt', seen(() => learn(0, next)), 1], ['Osaan jo', seen(() => M.runs ? next() : learn(LESSONS.length, next))]]);
}
function fresh() {
  const seed = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  if (!M.runs) { hero = 'kaivaja'; asc = 0; return begin({ seed }); }
  setup(() => omen(seed));
}
/* Uusi retki, vaihe 1: kulkija ja vaikeustaso */
function setup(next) {
  if (!G.HEROES[hero] || M.best < G.HEROES[hero].need) hero = 'kaivaja'; pick(hero);
  ask(`<h2>Uusi retki</h2><h3>Kulkija</h3><div class="opts" id="who">${Object.entries(G.HEROES).map(([k, h]) => { const off = M.best < h.need; return `<button data-h="${k}" ${off ? 'disabled' : ''}>${face(k)}<b>${h.n}${off ? '' : `<small>Tasot ${open(k) + 1}/${TOP + 1}</small>`}</b><span>${off ? `Avautuu, kun pääset kerrokseen ${h.need}.` : h.d}</span></button>`; }).join('')}</div>
  <h3>Vaikeustaso</h3><div class="step"><button id="easier" aria-label="Helpompi">−</button><b id="lvl" aria-live="polite"></b><button id="harder" aria-label="Vaikeampi">+</button></div><p id="lvlD"></p>`,
    [['Valitse enne', () => { M.last = { hero, asc }; M.lvls[hero] = asc; store(META, M); next(); }, 1], ['Peruuta', title]]);
  const draw = () => {
    dlg.querySelectorAll('[data-h]').forEach(b => b.setAttribute('aria-pressed', b.dataset.h === hero));
    $('lvl').textContent = `${asc + 1}. ${G.TIERS[asc].n}`; $('easier').disabled = !asc; $('harder').disabled = asc >= open(hero);
    $('lvlD').textContent = G.TIERS[asc].d + (asc > 1 ? ` Myös tasojen 2–${asc} säännöt ovat voimassa.`.replace('tasojen 2–2 säännöt ovat', 'tason 2 sääntö on') : '') + (asc === open(hero) && asc < TOP ? ' Voitto avaa tälle kulkijalle seuraavan tason.' : '');
  };
  $('who').onclick = e => { const b = e.target.closest('button'); if (b) { pick(b.dataset.h); draw(); } };
  $('easier').onclick = () => { M.lvls[hero] = --asc; draw(); }; $('harder').onclick = () => { M.lvls[hero] = ++asc; draw(); }; draw();
}
/* Vaihe 2: enne */
function omen(seed) {
  const o = G.omens(seed); choose('<h2>Valitse enne</h2><p>Enne on voimassa koko retken, ja sen valinnasta saa kolme kolikkoa. Voit myös lähteä ilman.</p>', [...o.map(k => ({ t: G.OMENS[k].n, d: omenHtml(k) })), { t: 'Ei ennettä', d: 'Retki perussäännöillä, ilman etua tai haittaa.' }], [['Takaisin', () => setup(() => omen(seed))]], i => begin({ seed, omen: o[i] || null, offered: o }));
}
const guardRun = f => saved() ? ask('<h2>Uusi retki?</h2><p>Keskeneräinen retki päättyy.</p>', [['Aloita uusi', f, 1], ['Takaisin']]) : f();
$('new').onclick = () => guardRun(() => greet(fresh));
/* Päivän retken asetukset ja jaettava tulos. res = päivän paras päättynyt yritys: voitto, kerros, pisteet, kaiku */
const dayRun = d => { const h = G.hash('paiva' + d); return { hk: Object.keys(G.HEROES)[h % 3], om: G.omens('paiva' + d)[0], a: (h >>> 4) % 4 }; };
const better = (a, b) => !a || !b ? a || b : ((a.won ? 1 : 0) - (b.won ? 1 : 0) || a.floor - b.floor || a.pts - b.pts) >= 0 ? a : b;
function shareText(d, r) {
  const { hk, om, a } = dayRun(d), done = r.won ? G.FLOORS : r.floor - 1;
  return [`Katakombi – päivän retki ${fiDay(d)}`, `${G.HEROES[hk].n}, taso ${a + 1}, enne: ${G.OMENS[om].n}`,
    '🟩'.repeat(done) + (r.won ? '' : '🟥' + '⬛'.repeat(G.FLOORS - r.floor)), r.won ? 'Voitto!' : `Matka päättyi kerrokseen ${r.floor} / ${G.FLOORS}`,
    `Pisteitä ${nf(r.pts)}, suurin kaiku ×${r.kombi}`, 'Kokeile samaa jakoa: https://p1p3tt1.github.io/Katakombi/'].join('\n');
}
const copyBtn = '<button id="copy" aria-live="polite">Kopioi tulos</button>';
/* Leikepöytä voi olla estetty upotetussa sivussa. Silloin kokeillaan vanhaa tapaa, ja viimeisenä teksti näytetään valittuna. */
function wireCopy(text) {
  const b = $('copy'); if (!b) return;
  b.onclick = async () => {
    let ok = false; try { await navigator.clipboard.writeText(text); ok = true; } catch (_) {}
    if (!b.isConnected) return;
    let t = $('copyText');
    if (!ok) {
      if (!t) { t = document.createElement('textarea'); t.id = 'copyText'; t.rows = 7; t.readOnly = true; t.value = text; t.setAttribute('aria-label', 'Päivän retken tulos'); b.after(t); }
      t.focus(); t.select(); try { ok = document.execCommand('copy'); } catch (_) {}
    }
    if (ok && t) { t.remove(); b.focus(); }
    b.textContent = ok ? 'Tulos kopioitu' : 'Kopioi teksti alta';
    if (ok) setTimeout(() => { b.textContent = 'Kopioi tulos'; }, 2500);
  };
}
$('daily').onclick = () => {
  const d = day(), { hk, om, a } = dayRun(d), res = (M.daily[d] || {}).res;
  ask(`<h2>Päivän retki</h2><p>Sama jako koko päivän, joten voit yrittää samaa retkeä uudelleen. Kaikki aarteet ovat mukana.</p><dl><dt>Kulkija</dt><dd class="mugged">${face(hk)}${G.HEROES[hk].n}</dd><dt>Taso</dt><dd>${a + 1}. ${G.TIERS[a].n}</dd><dt>Enne</dt><dd>${G.OMENS[om].n}</dd></dl><p class="om">${omenHtml(om)}</p>${res ? `<h3>Paras tuloksesi tänään</h3><p>${res.won ? 'Voitto' : `Kerros ${res.floor}`}, ${nf(res.pts)} pistettä</p>${copyBtn}` : ''}`,
    [['Lähde matkaan', () => guardRun(() => greet(() => begin({ seed: 'paiva' + d, hero: hk, asc: a, omen: om, daily: d, unl: G.LOCKED.slice() }))), 1], ['Takaisin']]);
  if (res) wireCopy(shareText(d, res));
};
$('cont').onclick = () => { const s = saved(); if (!s) return title(); const old = s.R.v === 1; R = G.migrate(s.R); undoS = old ? [] : s.undoS || []; LOG.load(s.log);
  if (R.phase === 'shop') shop(); else { enter(false); if (!s.log || !s.log.T) LOG.floor(R); } };
/* Päiväkirja: retkien yhteenveto ja saavutukset */
$('diary').onclick = async () => {
  let runs = LOG.hist.slice(), more = false;
  const draw = () => {
    runs.sort((a, b) => a.started < b.started ? 1 : -1); const done = runs.filter(r => r.status !== 'kesken'), max = Math.max(1, ...G.QUOTA.map((_, i) => done.filter(r => r.status !== 'voitto' && r.floor === i + 1).length));
    const mins = r => Math.round((r.floors || []).reduce((a, f) => a + (+f.secs || 0), 0) / 60);
    ask(`<h2>Päiväkirja</h2><dl><dt>Retkiä</dt><dd>${M.runs}</dd><dt>Voittoja</dt><dd>${M.wins}</dd><dt>Paras pistemäärä</dt><dd>${nf(M.pts)}</dd><dt>Syvin kerros</dt><dd>${M.best}</dd></dl>
    ${done.length ? `<h3>Mihin retket päättyvät</h3><div class="bars">${G.QUOTA.map((_, i) => { const n = done.filter(r => r.status !== 'voitto' && r.floor === i + 1).length; return `<span>${i + 1}. kerros</span><i style="width:${n / max * 100}%"></i><b>${n}</b>`; }).join('')}</div>
    <h3>Viimeisimmät</h3><ul class="runs">${runs.slice(0, 8).map(r => `<li>${face(r.hero)}<b>${r.status === 'voitto' ? 'Voitto' : r.status === 'kesken' ? 'Kesken, kerros ' + esc(r.floor) : 'Kerros ' + esc(r.floor)}</b> ${esc((G.HEROES[r.hero] || {}).n)}, taso ${(+r.asc || 0) + 1}${G.OMENS[r.omen] ? ', ' + G.OMENS[r.omen].n : ''}${r.daily ? ', päivän retki' : ''}, ${mins(r)} min</li>`).join('')}</ul>` : '<p>Ensimmäinen retki ilmestyy tänne, kun se päättyy.</p>'}
    <h3>Saavutukset ${M.feats.length} / ${Object.keys(FEATS).length}</h3><div class="feats">${Object.entries(FEATS).map(([k, f]) => `<div class="${M.feats.includes(k) ? 'got' : ''}">${ic(k)}<p><b>${f[0]}</b> ${f[1]} <span>${M.feats.includes(k) ? 'Avattu' : 'Avaa'}: ${G.RELICS[k].n}</span></p></div>`).join('')}</div>
    ${LOG.mine ? `<h3>Pelitiedot</h3><p>Siirrot, ajat, ostokset ja palaute tallentuvat pelin kehittämistä varten. ${esc(LOG.state)}</p>` : ''}`,
      [['Sulje', null, 1], ...(LOG.mine ? [[LOG.on ? 'Lopeta tallennus' : 'Aloita tallennus', () => { LOG.on = !LOG.on; toast(LOG.on ? 'Tallennus on päällä' : 'Tallennus on pois päältä'); }]] : [])]);
  };
  draw();
  if (LOG.db) try { const q = await LOG.db.collection('runs').orderBy('started', 'desc').limit(100).get(); const ids = new Set(runs.map(r => r.id));
    q.docs.forEach(d => { const r = d.data(); if (r && r.id && !ids.has(r.id)) { runs.push(r); more = true; } }); if (more && dlg.open && /Päiväkirja/.test(dlg.textContent)) { const y = dlg.scrollTop; draw(); dlg.scrollTop = y; } } catch (_) {}
};

/* ----- pöytä ----- */
const board = $('board'), table = $('table'), els = [], pos = {}, zB = {};
const mk = c => { const d = document.createElement('div'); d.className = c; board.append(d); return d; };
const sStock = mk('slot'), sF = [0, 1, 2, 3].map(() => mk('slot')), sT = [0, 1, 2, 3, 4, 5, 6].map(() => mk('slot'));
sF.forEach(e => e.textContent = 'A');
const cardIn = id => { const r = LAB[rank(id)], s = SUIT[suit(id)]; return `<div class="in"><div class="face"><b>${r}</b><s>${s}</s><u>${rank(id) > 10 ? r : s}</u></div><div class="back"><svg><use href="#arch"/></svg></div></div>`; };
for (let id = 0; id < 52; id++) {
  const c = els[id] = mk('card'); c.dataset.id = id; c.setAttribute('role', 'img');
  c.innerHTML = cardIn(id);
}
const webs = [0, 6].map(() => { const w = mk('web'); w.innerHTML = '<svg viewBox="0 0 48 67" preserveAspectRatio="none"><path d="M0 0l48 67M48 0L0 67M24 0v67M0 33h48M24 10l13 7 6 16-6 17-13 7-13-7-6-17 6-16zM24 22l6 3 3 8-3 9-6 3-6-3-3-9 3-8z"/></svg>'; return w; });
const turns = mk('pop'); turns.style.cssText = 'animation:none;z-index:900;font-size:19px;padding:1px 7px 3px'; 
const put = (e, x, y) => e.style.transform = `translate(${x}px,${y}px)`;
function layout() {
  const W = Math.min(table.clientWidth, 640), H = Math.max(180, table.clientHeight), gap = Math.max(4, W * .014);
  const cw = Math.max(28, Math.floor(Math.min((W - 6 * gap) / 7, H / 3.4 / 1.4))), ch = Math.round(cw * 1.4), bw = 7 * cw + 6 * gap;
  board.style.cssText = `width:${bw}px;height:${H}px;margin-left:${-bw / 2}px;--cw:${cw}px;--ch:${ch}px`;
  const col = [0, 1, 2, 3, 4, 5, 6].map(i => i * (cw + gap)); L = { cw, ch, col, top: ch + gap * 2.5, H };
  put(sStock, col[0], 0); sF.forEach((e, i) => put(e, col[3 + i], 0)); sT.forEach((e, i) => put(e, col[i], L.top));
}
function place(id, x, y, z, up, moon) {
  const e = els[id], n = R.ench[id]; pos[id] = { x, y }; zB[id] = z; put(e, x, y); e.style.zIndex = z;
  e.className = 'card' + (G.red(id) ? ' red' : '') + (rank(id) > 10 ? ' court' : '') + (n ? ' ' + n : '') + (up ? '' : moon ? ' moon' : ' down');
  e.setAttribute('aria-label', up || moon ? `${SN[suit(id)]} ${RN[rank(id)]}${n ? ', ' + G.ENCH[n].n : ''}` : 'Piilokortti');
}
function render(m) {
  const F = R.F, moon = R.omen === 'kuu', { cw, ch, col, top, H } = L, peek = G.has(R, 'korppi');
  F.stock.forEach((id, i) => place(id, col[0], 0, 10 + i, peek && i === F.stock.length - 1));
  const n = F.waste.length, sh = Math.min(F.draw === 3 ? Math.max(1, F.fan) : 1, n);
  F.waste.forEach((id, i) => place(id, col[1] + Math.max(0, i - n + sh) * cw * .32, 0, 10 + i, true));
  F.found.forEach((f, p) => f.forEach((id, i) => place(id, col[3 + p], 0, 10 + i, true)));
  F.tab.forEach((t, p) => {
    let d = ch * (moon ? .27 : .13), u = ch * .31; const up = t.filter((id, i) => F.up[id] && i < t.length - 1).length, dn = t.filter(id => !F.up[id]).length;
    if (top + dn * d + up * u + ch > H) { d = ch * (moon ? .16 : .07); if (up) u = Math.max(ch * .14, Math.min(u, (H - top - ch - dn * d) / up)); }
    let y = top; t.forEach((id, i) => { place(id, col[p], y, 10 + i, F.up[id], moon); y += F.up[id] ? u : d; });
  });
  if (m && m.length) { m.forEach((id, k) => els[id].style.zIndex = 500 + k); clearTimeout(zT); zT = setTimeout(() => els.forEach((e, id) => { if (!e.classList.contains('drag')) e.style.zIndex = zB[id]; }), 300); }
  sStock.textContent = F.stock.length ? '' : F.turns && F.waste.length ? '↻' : '×';
  [sStock, ...sT, ...sF].forEach(e => e.classList.remove('hint', 'goal'));
  webs.forEach((w, i) => { w.hidden = !G.webbed(R, i * 6); put(w, col[i * 6], top); });
  turns.textContent = '↻ ' + F.turns; put(turns, col[0] + 3, ch - 26);
  hud();
}
/* Aarre- ja taikapaikat, myös tyhjät: samat pelipöydällä ja kaupassa */
const beltHtml = () => Array.from({ length: Math.max(G.slots(R), R.relics.length) }, (_, i) => { const r = R.relics[i]; return r ? `<button data-r="${r}" aria-label="${G.RELICS[r].n}">${ic(r)}</button>` : '<button disabled aria-label="Tyhjä aarrepaikka"><i></i></button>'; }).join('') +
    Array.from({ length: G.POTS }, (_, i) => { const p = R.potions[i]; return p ? `<button class="pot" data-p="${i}" aria-label="Taika: ${G.POTIONS[p].n}">${ic(p)}</button>` : '<button class="pot" disabled aria-label="Tyhjä taikapaikka"><i></i></button>'; }).join('');
/* Onko perumisesta apua: pääseekö jäljellä olevilla peruutuksilla tilanteeseen, josta löytyy vielä jotain muuta kuin turhia nostoja?
   Tulos muistetaan, koska umpikujan haku on hidas ja mittaristo piirretään usein. */
let undoMemo = {};
function undoHelps() {
  const n = Math.min(R.F.undos, undoS.length), top = undoS[undoS.length - 1]; if (!n) return false;
  if (undoMemo.top !== top || undoMemo.n !== n) undoMemo = { top, n, ok: undoS.slice(-n).reverse().some(s => { const S = JSON.parse(s); return G.met(S) || G.useful(S) || G.helping(S).length > 0; }) };
  return undoMemo.ok;
}
function hud() {
  const F = R.F, met = G.met(R), B = G.BOSS[F.boss];
  $('fl').innerHTML = `Kerros ${R.floor} / ${G.FLOORS}${R.omen ? ` <small>${G.OMENS[R.omen].n}</small>` : ''}`; $('coins').textContent = R.coins; $('cands').textContent = `${R.candles}/${G.maxCandles(R)}`;
  $('pts').textContent = `${nf(F.score)} / ${nf(F.quota)}`; $('fill').style.transform = `scaleX(${Math.min(1, F.score / F.quota)})`; $('bar').classList.toggle('met', met);
  /* Ylityksen kolikot näkyvät mittarissa. Viimeisessä kerroksessa niille ei ole käyttöä. */
  const x = met && R.floor < G.FLOORS ? G.extra(R) : -1, was = +($('extra').dataset.n ?? -1);
  $('bar').classList.toggle('over', x >= 0); $('extra').hidden = x < 0;
  if (x !== was) { $('extra').dataset.n = x; $('extra').setAttribute('aria-label', `Kolikoita ylityksestä ${Math.max(0, x)} / ${G.EXTRA}`); $('extra').innerHTML = Array.from({ length: G.EXTRA }, (_, i) => i < x ? `<svg class="${i >= was ? 'hop' : ''}" aria-hidden="true"><use href="#coin"/></svg>` : '<i></i>').join(''); }
  const k = 'Kaiku ×' + F.kombi; if ($('kombi').textContent !== k) { $('kombi').textContent = k; $('kombi').className = ''; void $('kombi').offsetWidth; if (F.kombi > 1) $('kombi').className = 'hop'; }
  $('warn').hidden = !B && F.hz[0] === 'rauha'; $('warn').className = B ? 'boss' : ''; $('warn').textContent = B ? B.d(G.hard(R)) : F.hz.map(h => `${G.HAZ[h].n}: ${G.HAZ[h].d}`).join(' ');
  if (F.boss === 'varjo' && F.lastRed !== null) $('warn').textContent += F.lastRed ? ' Nyt vuorossa musta.' : ' Nyt vuorossa punainen.';
  if (F.boss === 'multa') $('warn').textContent += ` Seuraava ${(G.hard(R) ? 4 : 6) - F.draws % (G.hard(R) ? 4 : 6)} noston päästä.`;
  if (B) { const b = document.createElement('b'); b.textContent = B.n; $('warn').prepend(b); }
  if ($('foe').dataset.k !== (F.boss || '')) { $('foe').dataset.k = F.boss || ''; $('foeArt').innerHTML = F.boss ? foeSvg(F.boss) : ''; $('foeSay').hidden = true; } $('foe').hidden = !F.boss;
  $('hint').hidden = G.canFinish(R); $('hint').disabled = busy;
  $('undo').textContent = `Peru (${F.undos})`; $('undo').disabled = busy || !F.undos || !undoS.length;
  $('burn').disabled = busy || !R.candles; $('finish').hidden = !G.canFinish(R); $('descend').hidden = !met; 
  const lost = !busy && !met && !R.candles && !G.useful(R) && !G.helping(R).length && !undoHelps();
  $('burn').hidden = met || lost; $('quit').hidden = !lost;
  $('belt').innerHTML = beltHtml();
}
function quaff(i) { const k = R.potions[i]; if (!G.usePotion(R, i)) return toast('Taialle ei ole nyt käyttöä'); undoS = []; quiet = false; LOG.ev(R, 'p ' + k); after(); }
function relicInfo(k, back) {
  ask(`<div class="pic">${ic(k)}</div><h2>${G.RELICS[k].n}</h2><p>${G.RELICS[k].d}</p>`, [['Sulje', null, 1], ...(back ? [[`Myy, +${G.value(k)} kolikkoa`, () => { G.sell(R, k); LOG.did('myi ' + k, R); save(); back(); }]] : [])]);
}
$('belt').onclick = e => {
  const b = e.target.closest('button'); if (!b || busy) return;
  if (b.dataset.r) return relicInfo(b.dataset.r);
  if (b.dataset.p) { const i = +b.dataset.p, p = G.POTIONS[R.potions[i]];
    ask(`<div class="pic">${ic(R.potions[i])}</div><h2>${p.n}</h2><p>${p.d}</p>`, [['Käytä', () => { quaff(i); }, 1], ['Säästä']]); }
};
function pops() {
  G.flush().forEach((e, i) => {
    if (e.t === 'msg') return toast(e.m);
    if (e.t === 'foe') return foe(e.m, e.big);
    const d = document.createElement('div'), p = pos[e.id]; d.className = 'pop' + (e.t === 'pts' && !e.pts ? ' zero' : '');
    d.textContent = e.t === 'coin' ? '+2 kolikkoa' : '+' + e.pts;
    d.style.transform = `translate(${Math.min(p.x, L.col[6] - 20)}px,${p.y + (e.t === 'coin' ? 34 : 6)}px)`; d.style.animationDelay = i * 60 + 'ms'; board.append(d); setTimeout(() => d.remove(), 1000 + i * 60);
  });
}
/* Vartija reagoi, kun sen sääntö osuu */
let foeT = 0;
function foe(m, big) {
  const f = $('foe'), y = $('foeSay'); y.innerHTML = inkCards(m); y.hidden = false; f.className = ''; void f.offsetWidth; f.className = big ? 'strike' : 'nod';
  clearTimeout(foeT); foeT = setTimeout(() => { y.hidden = true; f.className = ''; }, big ? 1900 : 1100);
}
/* Vihje */
let bad = 0;
const lab = id => LAB[rank(id)] + SUIT[suit(id)];
function hintText(h) {
  const t = h.to.t === 'tab' ? last(R.F.tab[h.to.p]) : null, on = t != null ? `kortin ${lab(t)} päälle` : 'tyhjään sarakkeeseen';
  if (h.back) return `Ota ${lab(h.id)} takaisin peruspinosta ${on}${h.then != null ? ` ja siirrä ${lab(h.then)} sen päälle` : ''}`;
  return `Siirrä ${lab(h.id)} ${h.to.t === 'found' ? 'peruspinoon' : on}`;
}
/* Miksi siirto ei käy. Teksti kertoo säännön ja kortit, jotka kävisivät. */
const ofRank = (r, c, any) => any ? `mikä tahansa ${LAB[r]}` : [0, 1, 2, 3].filter(s => G.red(s * 13) !== G.red(c)).map(s => lab(s * 13 + r - 1)).join(' tai ');
const ghost = id => R.ench[id] === 'aave';
function whyStay(id) {
  const F = R.F, l = G.locate(F, id), r = rank(id), a = G.pile(F, l), one = l.idx === a.length - 1;
  if (l.t === 'waste' && !one) return 'Nostetuista korteista voi pelata vain päällimmäisen.';
  if (l.t === 'found') return 'Kortti on jo peruspinossa. Takaisin pöydälle sen voi siirtää vain, jos sille on siellä paikka.';
  if (!F.up[id]) return 'Piilokortti kääntyy, kun sen päältä on siirretty kortit pois.';
  if (!G.movable(R, l)) return `Kortin ${lab(id)} päällä on kortteja, jotka eivät jatka samaa jonoa. Siirrä ne ensin.`;
  if ([0, 6].some(p => G.webbed(R, p) && !(l.t === 'tab' && l.p === p) && (F.tab[p].length ? G.fits(R, id, last(F.tab[p])) : r === 13))) return 'Ainoa sopiva sarake on seitissä.';
  const up = one && r > 1 ? `peruspinoon kortin ${lab(id - 1)} jälkeen` : '';
  if (r === 13 && l.t === 'tab' && !l.idx) return `${lab(id)} on jo sarakkeen pohjalla.${up ? ` Se käy ${up}.` : ''}`;
  const on = r === 13 ? 'tyhjään sarakkeeseen' : ghost(id) ? `minkä tahansa kortin ${LAB[r + 1]} päälle` : `kortin ${ofRank(r + 1, id)} päälle`;
  return `Kortille ${lab(id)} ei ole nyt paikkaa. Se käy ${on}${up ? ` tai ${up}` : ''}.`;
}
function whyNot(ids, to) {
  const t = last(R.F[to.t][to.p]);
  if (to.t === 'found') {
    if (t == null) return 'Tyhjään peruspinoon käy vain ässä.';
    if (rank(t) === 13) return 'Tämä peruspino on jo valmis.';
    if (ids.length > 1) return 'Peruspinoon siirretään yksi kortti kerrallaan.';
    return `Peruspinoon kerätään samaa maata ässästä ylöspäin. Tähän käy seuraavaksi ${lab(t + 1)}.`;
  }
  if (t == null) return 'Tyhjään sarakkeeseen käy vain kuningas.';
  if (rank(t) === 1) return `Ässän päälle ei pöydällä käy mikään. ${lab(t)} kuuluu peruspinoon.`;
  const any = ghost(t) || ghost(ids[0]);
  return `Kortin ${lab(t)} päälle käy ${ofRank(rank(t) - 1, t, any)}: yhtä pienempi${any ? '' : ' ja eri väriä'}.`;
}
/* ----- opastus: pieniä harjoituksia omalla pöydällään, erillään retkestä -----
   Kortin paikka on [sarake, korkeus kortteina]. go = siirrot järjestyksessä, no = selitys väärälle kortille. */
const cid = (s, r) => 'SHDC'.indexOf(s) * 13 + r - 1, KH = cid('H', 13), QH = cid('H', 12), QS = cid('S', 12), JC = cid('C', 11), AH = cid('H', 1), H2 = cid('H', 2), S2 = cid('S', 2), S8 = cid('S', 8), D7 = cid('D', 7), C4 = cid('C', 4), C9 = cid('C', 9), H8 = cid('H', 8), JD = cid('D', 11);
const LESSONS = [
  { h: 'Pöydällä väri vuorottelee', t: 'Kortin päälle käy yhtä pienempi kortti, joka on eri väriä. Suurin on kuningas K, sitten Q, J, 10 ja niin edelleen.', rows: 1.35,
    ask: `Mikä kortti käy kortin ${lab(KH)} päälle? Napauta tai raahaa.`, cards: [[KH, 0, 0], [QH, 1, 0], [JC, 2, 0], [QS, 3, 0]],
    no: { [KH]: 'Tämän päälle etsitään korttia. Valitse jokin muista.', [QH]: `${lab(QH)} on punainen, kuten ${lab(KH)}. Tarvitaan musta kortti.`, [JC]: `${lab(JC)} on musta, mutta liian pieni. Välistä puuttuu Q.` },
    go: [{ id: QS, to: [0, .31], ok: `Juuri noin. Seuraavaksi kävisi punainen J. Valmiin jonon voi siirtää kerralla.` }] },
  { h: 'Peruspinot alkavat ässästä', t: 'Ylhäällä jokainen maa kerätään omaan pinoonsa: ensin ässä A, sitten 2, 3 ja lopulta K.', rows: 2.2,
    ask: `Mikä kortti käy kortin ${lab(AH)} päälle?`, slots: [[2, 0, 'A'], [3, 0, 'A']], cards: [[AH, 3, 0], [KH, 0, 1.15], [S2, 1, 1.15], [H2, 2, 1.15]],
    no: { [AH]: 'Ässä on jo paikallaan. Valitse kortti alariviltä.', [KH]: `${lab(KH)} on oikeaa maata, mutta kuningas tulee pinoon viimeisenä.`, [S2]: `${lab(S2)} on eri maata. Se odottaa omaa ässäänsä.` },
    go: [{ id: H2, to: [3, 0], ok: 'Hienoa. Peruspinoon siirretty kortti antaa pisteitä.' }] },
  { h: 'Paljasta piilokortit', t: 'Kun siirrät piilokortin päältä kortin pois, piilokortti kääntyy ja saat pisteitä.', rows: 1.6,
    ask: 'Mikä siirto paljastaa piilokortin?', cards: [[S8, 0, 0], [JD, 1.5, 0, 1], [D7, 1.5, .16], [QH, 3, 0, 1], [C4, 3, .16]],
    no: { [S8]: `Kortille ${lab(S8)} ei ole paikkaa, mutta sen päälle voi siirtää kortin.`, [C4]: `${lab(C4)} tarvitsisi alleen punaisen vitosen.`, [JD]: 'Piilokortti kääntyy, kun siirrät sen päällä olevan kortin.', [QH]: 'Piilokortti kääntyy, kun siirrät sen päällä olevan kortin.' },
    go: [{ id: D7, to: [0, .31], flip: JD, ok: 'Piilokortti kääntyi. Kun koko sarake tyhjenee, siihen voi siirtää kuninkaan.' }] },
  { h: 'Nosta pakasta', t: 'Jos pöydällä ei ole hyvää siirtoa, nosta uusi kortti vasemman yläkulman pakasta.', rows: 2.5,
    ask: 'Napauta pakkaa.', slots: [[0, 0, '']], cards: [[H8, 0, 0, 1], [C9, 1, 1.15], [QS, 2.5, 1.15]],
    no: { [C9]: 'Pöydällä ei ole nyt siirtoa. Napauta pakkaa vasemmalla ylhäällä.', [QS]: 'Pöydällä ei ole nyt siirtoa. Napauta pakkaa vasemmalla ylhäällä.' },
    go: [{ id: H8, to: [1.15, 0], flip: H8, ok: `Sait kortin ${lab(H8)}. Siirrä se nyt sopivan kortin päälle.`, no: { [C9]: `Siirrä ${lab(H8)} tämän päälle.`, [QS]: `Siirrettävä kortti on ${lab(H8)}.` } }, { id: H8, to: [1, 1.46], ok: 'Hyvin meni. Pakan voi käydä läpi vain muutaman kerran, joten katso aina ensin pöytä.' }] }
];
const teachEnd = next => ask(`<h2>Näin Katakombi toimii</h2><div class="how">
  <svg viewBox="0 0 48 68" aria-hidden="true"><use href="#arch"/></svg><p><b>Laskeudu.</b> Kun kerroksen pistetavoite täyttyy, paina Laskeudu. Koko pasianssia ei tarvitse ratkaista.</p>
  ${ic('kaiku')}<p><b>Kasvata kaikua.</b> Peräkkäiset pisteitä antavat siirrot kasvattavat kaikua, joka kertoo pisteesi. Nosto pakasta nollaa sen.</p>
  ${ic('candle')}<p><b>Jos jäät jumiin,</b> Vihje näyttää siirron. Umpikujassa kynttilä sekoittaa pakan ja piilokortit.</p></div><p>Kaikki säännöt löydät ?-napista.</p>`, [[!next ? 'Sulje' : M.runs ? 'Jatka' : 'Aloita', next, 1]], !!next);
let relay = null; // harjoituksen asettelu uudelleen, kun ikkunan koko muuttuu
addEventListener('resize', () => { if (relay && dlg.open) relay(); });
function learn(i, next) {
  const X = LESSONS[i]; relay = null; if (!X) return teachEnd(next);
  ask(`<p class="ver"><span>Harjoitus ${i + 1} / ${LESSONS.length}</span></p><h2 class="lh">${X.h}</h2><p>${X.t}</p><div id="stage"></div><p id="say" role="status">${inkCards(X.ask)}</p>`,
    [['Seuraava', () => learn(i + 1, next), 1], ['Ohita', () => { relay = null; if (next) teachEnd(next); }]], true);
  const st = $('stage'), say = $('say'), on = dlg.querySelector('.acts .go'), C = {}, add = c => { const d = document.createElement('div'); d.className = c; st.append(d); return d; };
  let k = 0, miss = 0, w = 0, h = 0, gx = 0, d = null, top = 20, no = X.no; on.disabled = true;
  const slots = (X.slots || []).map(([x, y, t]) => { const e = add('slot'); e.textContent = t; return { e, x, y }; });
  X.cards.forEach(([id, x, y, down], n) => {
    const e = add('card' + (G.red(id) ? ' red' : '') + (rank(id) > 10 ? ' court' : '') + (down ? ' down' : ''));
    e.innerHTML = cardIn(id); e.dataset.id = id; e.tabIndex = 0; e.setAttribute('role', 'button'); e.style.zIndex = n + 1; C[id] = { e, x, y };
  });
  const name = id => C[id].e.setAttribute('aria-label', C[id].e.classList.contains('down') ? 'Piilokortti' : `${SN[suit(id)]} ${RN[rank(id)]}`);
  const at = ([x, y]) => ({ x: x * gx, y: y * h });
  const set = o => { const p = at([o.x, o.y]); put(o.e, p.x, p.y); };
  relay = () => { const W = st.clientWidth; w = Math.min(66, Math.floor((W - 30) / 4)); h = Math.round(w * 1.4); gx = (W - w) / 3; st.style.cssText = `height:${Math.ceil(h * X.rows)}px;--cw:${w}px;--ch:${h}px`; [...slots, ...Object.values(C)].forEach(set); };
  const pick = id => {
    const g = X.go[k]; if (!g) return;
    if (id !== g.id) { const e = C[id].e; e.classList.remove('nope'); void e.offsetWidth; e.classList.add('nope'); say.innerHTML = inkCards(no[id]); if (++miss > 1) C[g.id].e.classList.add('hint'); return; }
    const c = C[id]; [c.x, c.y] = g.to; c.e.classList.remove('hint'); c.e.style.zIndex = ++top; if (g.flip != null) { C[g.flip].e.classList.remove('down'); name(g.flip); }
    set(c); say.innerHTML = inkCards(g.ok); no = g.no || no; miss = 0;
    if (++k === X.go.length) { on.disabled = false; Object.values(C).forEach(c => c.e.tabIndex = -1); on.focus({ preventScroll: true }); }
  };
  X.cards.forEach(([id]) => name(id)); st.classList.add('noanim'); relay(); void st.offsetWidth; st.classList.remove('noanim');
  st.onkeydown = e => { const c = e.target.closest('.card'); if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(+c.dataset.id); } };
  st.onpointerdown = e => { const c = e.target.closest('.card'); if (d || !c || e.button > 0 || k >= X.go.length) return; d = { id: +c.dataset.id, x: e.clientX, y: e.clientY, pid: e.pointerId }; try { st.setPointerCapture(e.pointerId); } catch (_) {} };
  st.onpointermove = e => {
    if (!d || e.pointerId !== d.pid) return; const c = C[d.id], p = at([c.x, c.y]); d.dx = e.clientX - d.x; d.dy = e.clientY - d.y;
    if (!d.on && (Math.hypot(d.dx, d.dy) < 8 || c.e.classList.contains('down'))) return;
    d.on = true; c.e.classList.add('drag'); c.e.style.zIndex = 50; put(c.e, p.x + d.dx, p.y + d.dy);
  };
  st.onpointerup = e => {
    if (!d || e.pointerId !== d.pid) return; const { id, on: moved, dx, dy } = d, c = C[id], g = X.go[k]; d = null;
    if (!moved) return pick(id);
    c.e.classList.remove('drag'); c.e.style.zIndex = ++top; const a = at([c.x, c.y]), b = at(g.to); set(c);
    if (id !== g.id || Math.abs(a.x + dx - b.x) < w && Math.abs(a.y + dy - b.y) < h) pick(id);
  };
  st.onpointercancel = () => { if (d) { const c = C[d.id]; c.e.classList.remove('drag'); set(c); d = null; } };
}
dlg.addEventListener('click', e => { if (e.target.id === 'teach') { dlg.close(); learn(0); } });
$('hint').onclick = () => {
  if (busy) return; const F = R.F, h = G.hint(R); bad = 0;
  if (!h) { quiet = false; toast('Hyödyllisiä siirtoja ei ole'); return stuck(); }
  if (h.draw) { LOG.ev(R, 'h d'); (F.stock.length ? els[last(F.stock)] : sStock).classList.add('hint'); return toast(F.stock.length ? 'Nosta pakasta' : 'Käännä pakka uudelleen'); }
  let cost = '';
  if (F.hinted !== F.moves) {
    if (F.undos) { F.undos--; cost = ' (−1 peruutus)'; } else if (R.coins) { R.coins--; cost = ' (−1 kolikko)'; } else return toast('Vihjeeseen tarvitaan peruutus tai kolikko');
    F.hinted = F.moves; LOG.ev(R, `h ${LOG.cn(h.id)} ${nm(h.l)}>${nm(h.to)}`); save(); render();
  }
  G.pile(F, h.l).slice(h.l.idx).forEach(id => els[id].classList.add('hint')); if (h.then != null) els[h.then].classList.add('hint');
  const t = last(F[h.to.t][h.to.p]); (t != null ? els[t] : h.to.t === 'tab' ? sT[h.to.p] : sF[h.to.p]).classList.add('goal');
  toast(`${hintText(h)}. ${h.why || ''}${cost}`, 4200);
};
function after(m) {
  bad = 0;
  render(m); pops();
  if (G.met(R) && !wasMet) { wasMet = true; LOG.ev(R, 'g'); toast(R.floor < G.FLOORS ? 'Tavoite täynnä. Voit laskeutua tai jatkaa: ylityksestä saa kolikoita.' : 'Tavoite täynnä. Voit laskeutua tai jatkaa pelaamista.', 3200); }
  if (!G.met(R)) wasMet = false;
  feats().forEach(k => toast(`Saavutus: ${FEATS[k][0]}. Uusi aarre: ${G.RELICS[k].n}`)); save();
  if (G.cleared(R)) { busy = true; hud(); return setTimeout(() => { busy = false; descend(); }, 900); }
  stuck();
}
function snap() { undoS.push(JSON.stringify(R)); if (undoS.length > 8) undoS.shift(); }
const nm = l => l.t === 'waste' ? 'w' : l.t[0] + (l.p + 1);
function go(l, to) { snap(); quiet = false; const m = G.move(R, l, to); LOG.ev(R, `m ${LOG.cn(m[0])} ${nm(l)}>${nm(to)}`); after(m); }
function drawC() {
  const F = R.F;
  if (!F.stock.length && (!F.waste.length || !F.turns)) { if (F.waste.length) toast('Pakan kierrokset on käytetty'); return; }
  snap(); const m = G.draw(R); LOG.ev(R, m.length ? 'd' : 'r');
  if (!m.length || (!F.stock.length && !F.turns)) quiet = false; // "Katso pöytää" hiljentää umpikujailmoituksen vain siihen asti, kun pakka on käyty läpi
  after(m);
}
function nope(id) { LOG.ev(R, 'x ' + LOG.cn(id)); ++bad === 3 && G.hint(R) ? toast('Etsitkö siirtoa? Vihje näyttää seuraavan.', 2400) : toast(whyStay(id), 3600); const e = els[id]; e.classList.add('nope'); setTimeout(() => e.classList.remove('nope'), 320); }
function tap(id) {
  const F = R.F, l = G.locate(F, id); if (l.t === 'stock') return drawC(); if (!G.movable(R, l)) return nope(id);
  if (l.t !== 'found' && l.idx === G.pile(F, l).length - 1) for (let p = 0; p < 4; p++) if (G.canFound(R, id, p)) return go(l, { t: 'found', p });
  const o = [1, 2, 3, 4, 5, 6, 7].map(k => ((l.t === 'tab' ? l.p : 6) + k) % 7).filter(p => !(l.t === 'tab' && p === l.p) && G.canTab(R, id, p));
  const p = o.find(p => F.tab[p].length) ?? (l.t === 'tab' && !l.idx ? undefined : o[0]);
  p === undefined ? nope(id) : go(l, { t: 'tab', p });
}
$('undo').onclick = () => { if (busy || !undoS.length || !R.F.undos) return; const u = R.F.undos - 1; R = JSON.parse(undoS.pop()); R.F.undos = u; quiet = false; LOG.ev(R, 'u'); wasMet = G.met(R); render(); save(); stuck(); };
function burn() { undoS = []; quiet = false; const c = G.candle(R); if (!c) return; LOG.ev(R, 'c nosto' + c.lifted); after(); toast(c.lifted ? `Kynttilä paloi. ${c.lifted === 1 ? 'Yksi kortti' : c.lifted + ' korttia'} nostettiin jonojen alta pakkaan.` : 'Kynttilä paloi. Pakka ja piilokortit sekoitettiin.', 3200); }
$('burn').onclick = () => ask(`<div class="pic">${ic('candle')}</div><h2>Polta kynttilä?</h2>${(h => h ? `<p class="om"><em>${h.draw ? 'Pakassa on vielä käyttökelpoinen kortti.' : 'Pöydällä on vielä hyödyllinen siirto. Vihje näyttää sen.'}</em></p>` : '')(G.hint(R))}<p>Pakka ja piilokortit sekoitetaan ja saat yhden lisäkierroksen. Jos se ei riitä, jonojen alta nostetaan kortteja pakkaan. Näkyvät jonot jäävät paikoilleen. Kynttilöitä on ${R.candles}, eikä niitä saa takaisin kerroksen vaihtuessa. Sekoituksen jälkeen on aina ainakin yksi hyödyllinen siirto.</p>`, [['Polta', burn, 1], ['Säästä']]);
$('quit').onclick = () => end(false);
$('finish').onclick = () => { if (busy) return; busy = true; undoS = []; LOG.ev(R, 'f'); const st = () => { const m = G.canFinish(R) && G.finishStep(R); if (!m) { busy = false; return after(); } render(m); pops(); setTimeout(st, 120); }; st(); };
$('descend').onclick = () => { if (!busy) descend(); };
/* Huomio kesken pelin: tallentuu lokiin täsmälleen siihen kohtaan */
function mark() {
  ask('<h2>Merkitse kohta</h2><p>Kirjoita, mitä juuri tapahtui. Pelitilanne tallentuu mukaan.</p><textarea id="markText" rows="3" maxlength="400" aria-label="Huomio"></textarea>',
    [['Tallenna', () => { const t = $('markText').value.replace(/[|\s]+/g, ' ').trim(); LOG.mark(R, t, R.phase !== 'shop' ? '' : R.tally ? 'saalis' : R.doors[R.door] ? 'kauppa' : 'ovi'); toast('Kohta merkitty'); }, 1], ['Peruuta']]);
  $('markText').focus();
}
$('help').onclick = () => ask(RULES, [['Jatka peliä', null, 1]]);
/* Retken valikko: toiminnot ensin, tiedot niiden alla, jotta toiminnot näkyvät aina vierittämättä */
$('menu').onclick = () => {
  ask('<h2>Retkesi</h2><p>Alkuvalikosta voit palata samaan kohtaan.</p>', [['Jatka peliä', null, 1], ...(LOG.mine && LOG.on ? [['Merkitse kohta', mark]] : []), ['Alkuvalikkoon', () => { LOG.tick(); LOG.queue(); save(); title(); }], ['Luovuta retki', () => ask('<h2>Luovutetaanko?</h2><p>Retki päättyy tähän kerrokseen.</p>', [['Luovuta', () => end(false, true), 'danger'], ['Jatka peliä', null, 1]]), 'danger']]);
  dlg.insertAdjacentHTML('beforeend', `<dl class="trip"><dt>Kulkija</dt><dd class="mugged">${face(R.hero)}${G.HEROES[R.hero].n}</dd><dt>Taso</dt><dd>${R.asc + 1}. ${G.TIERS[R.asc].n}</dd>${R.omen ? `<dt>Enne</dt><dd>${G.OMENS[R.omen].n}</dd>` : ''}</dl>${R.omen ? `<p class="om">${omenHtml(R.omen)}</p>` : ''}${R.asc ? `<p>${G.TIERS.slice(1, R.asc + 1).map(t => t.d).join(' ')}</p>` : ''}`);
};
function stuck() {
  clearTimeout(stT); if (quiet || busy || G.useful(R)) return;
  stT = setTimeout(() => {
    if (busy || drag || dlg.open || $('game').hidden) return;
    LOG.ev(R, 's'); const look = ['Katso pöytää', () => quiet = true];
    if (G.met(R)) return ask('<h2>Siirrot loppuivat</h2><p>Tavoite on täynnä, joten tie alas on auki.</p>', [['Laskeudu', descend, 1], look]);
    const A = [], help = G.helping(R), und = undoHelps(), over = !R.candles && !help.length && !und, seen = new Set();
    help.forEach(i => { const k = R.potions[i]; if (!seen.has(k)) { seen.add(k); A.push([`Käytä taika: ${G.POTIONS[k].n}`, () => quaff(i), 1]); } });
    if (R.candles) A.push([`Polta kynttilä (${R.candles})`, burn, 1]);
    if (und) A.push([`Peru siirto (${R.F.undos})`, () => $('undo').onclick()]);
    if (over) A.push(['Päätä retki', () => end(false), 1]); A.push(look);
    ask(`<div class="pic"><svg viewBox="0 0 48 48"><use href="#skull"/></svg></div><h2>${over ? 'Retki päättyy tähän' : 'Umpikuja'}</h2><p>${over ? R.F.undos && undoS.length ? 'Hyödyllisiä siirtoja tai kynttilöitä ei ole jäljellä, eikä perumisesta ole enää apua.' : 'Hyödyllisiä siirtoja, kynttilöitä tai peruutuksia ei ole jäljellä.' : 'Hyödyllisiä siirtoja ei näytä olevan.'} Tavoitteesta puuttuu ${nf(R.F.quota - R.F.score)} pistettä.${R.potions.length && !help.length ? ' Taioistasi ei ole tässä apua.' : ''}</p>`, A);
  }, 650);
}

/* ----- osoitin ----- */
const over = (a, b) => Math.max(0, Math.min(a.x + L.cw, b.x + L.cw) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + L.ch, b.y + b.h) - Math.max(a.y, b.y));
board.onpointerdown = e => {
  if (busy || drag || e.button > 0) return; const c = e.target.closest('.card');
  if (!c) { if (e.target === sStock || e.target === turns) drag = { slot: 1, x: e.clientX, y: e.clientY }; else return; }
  else drag = { id: +c.dataset.id, l: G.locate(R.F, +c.dataset.id), x: e.clientX, y: e.clientY };
  drag.pid = e.pointerId; try { board.setPointerCapture(e.pointerId); } catch (_) {}
};
board.onpointermove = e => {
  if (!drag || drag.slot || drag.dead || e.pointerId !== drag.pid) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.ids) { if (Math.hypot(dx, dy) < 8) return; if (!G.movable(R, drag.l)) { drag.dead = 1; return; }
    drag.ids = G.pile(R.F, drag.l).slice(drag.l.idx); drag.ids.forEach((id, k) => { els[id].classList.add('drag'); els[id].style.zIndex = 1000 + k; }); }
  drag.dx = dx; drag.dy = dy; drag.ids.forEach(id => put(els[id], pos[id].x + dx, pos[id].y + dy));
};
board.onpointerup = e => {
  if (!drag || e.pointerId !== drag.pid) return; const d = drag; drag = null;
  if (d.slot) return drawC(); if (d.dead) return d.l.t === 'stock' ? undefined : nope(d.id); if (!d.ids) return tap(d.id);
  d.ids.forEach(id => els[id].classList.remove('drag'));
  const id = d.ids[0], r = { x: pos[id].x + d.dx, y: pos[id].y + d.dy }, c = [];
  if (d.ids.length === 1 && d.l.t !== 'found') for (let p = 0; p < 4; p++) if (G.canFound(R, id, p)) c.push({ t: 'found', p, a: over(r, { x: L.col[3 + p], y: 0, h: L.ch }) });
  for (let p = 0; p < 7; p++) if (!(d.l.t === 'tab' && d.l.p === p) && G.canTab(R, id, p)) { const t = R.F.tab[p]; c.push({ t: 'tab', p, a: over(r, { x: L.col[p], y: L.top, h: (t.length ? pos[last(t)].y : L.top) + L.ch - L.top }) }); }
  c.sort((a, b) => b.a - a.a); if (c[0] && c[0].a > 0) return go(d.l, { t: c[0].t, p: c[0].p });
  if ([0, 6].some(p => G.webbed(R, p) && !(d.l.t === 'tab' && d.l.p === p) && over(r, { x: L.col[p], y: L.top, h: L.H - L.top }) > L.cw * L.ch * .4)) foe('Tämä sarake on minun!', 1);
  else {
    /* Kerrotaan syy, kun kortti pudotettiin selvästi johonkin muualle kuin omalle paikalleen */
    const own = d.l.t === 'tab' ? 't' + d.l.p : d.l.t === 'found' ? 'f' + d.l.p : 'w', spot = [{ k: 'w', a: own === 'w' ? over(r, { ...pos[id], h: L.ch }) : 0 }];
    for (let p = 0; p < 4; p++) spot.push({ k: 'f' + p, t: 'found', p, a: over(r, { x: L.col[3 + p], y: 0, h: L.ch }) });
    for (let p = 0; p < 7; p++) { const t = R.F.tab[p]; spot.push({ k: 't' + p, t: 'tab', p, a: over(r, { x: L.col[p], y: L.top, h: (t.length ? pos[last(t)].y : L.top) + L.ch - L.top }) }); }
    const s = spot.sort((a, b) => b.a - a.a)[0]; if (s.t && s.k !== own && s.a > L.cw * L.ch * .2) toast(whyNot(d.ids, s), 3600);
  }
  render(d.ids);
};
board.onpointercancel = () => { const d = drag; drag = null; if (d && d.ids) render(); };

/* ----- kerroksen alku ja loppu ----- */
function enter(fresh) {
  if (fresh) LOG.floor(R); else LOG.wake();
  show('game'); quiet = false; busy = false; wasMet = G.met(R); G.flush();
  if (M.best < R.floor) { M.best = R.floor; meta(); }
  if (R.daily && (M.daily[R.daily] || { floor: 0 }).floor < R.floor) { M.daily[R.daily] = Object.assign(M.daily[R.daily] || {}, { floor: R.floor }); meta(); }
  if (fresh) undoS = []; hud();
  board.classList.add('noanim'); layout(); render(); 
  if (fresh && !calm.matches) {
    const o = []; for (let i = 0; i < 7; i++) R.F.tab.forEach(t => { if (t[i] != null) o.push(t[i]); });
    o.forEach(id => { put(els[id], 0, 0); els[id].classList.add('down'); }); void board.offsetWidth; board.classList.remove('noanim');
    busy = true; o.forEach((id, i) => els[id].style.transitionDelay = i * 18 + 'ms'); render();
    setTimeout(() => { o.forEach(id => els[id].style.transitionDelay = ''); busy = false; hud(); meet(); }, 800);
  } else { void board.offsetWidth; board.classList.remove('noanim'); fresh ? meet() : stuck(); }
  save();
}
function meet() {
  const B = G.BOSS[R.F.boss]; if (!B) return stuck();
  ask(`${foeSvg(R.F.boss, 'big')}<h2>${soft(B.n)}</h2><p>${B.d(G.hard(R))}</p>`, [['Kohtaa vartija', stuck, 1]], true);
}
function descend() {
  clearTimeout(stT); undoS = []; const g = feats(true); LOG.floorEnd(R, 'selvitetty'); G.endFloor(R); g.push(...feats());
  g.forEach(k => R.loot.push(['Saavutus: ' + FEATS[k][0], G.RELICS[k].n, { t: 'feat', k }]));
  if (R.phase === 'won') return end(true); R.tally = true; delete R.door; LOG.shop(R); save(); shop(); $('shop').scrollTop = 0;
}
function end(won, quit) {
  const between = R.phase === 'shop', beaten = won || between; clearTimeout(stT); R.phase = won ? 'won' : 'dead'; store(KEY, null); LOG.end(R, won ? 'voitto' : quit ? 'luovutus' : 'umpikuja');
  const rec = R.stats.pts > M.pts, opened = won && !R.daily && R.asc >= open(R.hero) && R.asc < TOP; M.pts = Math.max(M.pts, R.stats.pts);
  if (won) { M.wins++; if (!R.daily) { M.heroes[R.hero] = Math.max(M.heroes[R.hero] || 0, R.asc + 1); M.asc = Math.max(M.asc, open(R.hero)); } else M.daily[R.daily].won = true; }
  if (!R.daily) M.lvls[R.hero] = opened ? R.asc + 1 : R.asc;
  const res = R.daily ? { won, floor: R.floor, pts: R.stats.pts, kombi: R.stats.kombi } : null;
  if (res) { const t = M.daily[R.daily] = M.daily[R.daily] || { floor: R.floor }; t.res = better(t.res, res); } meta();
  const miss = between ? 0 : R.F.quota - R.F.score, again = () => { pick(M.best >= G.HEROES[R.hero].need ? R.hero : hero); fresh(); };
  ask(`${R.F.boss ? foeSvg(R.F.boss, beaten ? 'big fallen' : 'big') : '<div class="pic"><svg viewBox="0 0 48 48"><use href="#skull"/></svg></div>'}<h2>${won ? 'Katakombi on voitettu' : 'Kynttilä sammui'}</h2>
  <p>${won ? `${G.BOSS[R.F.boss].n} kaatui ja pääset takaisin päivänvaloon. ${allOut()}` + (opened ? ` ${G.HEROES[R.hero].n} sai auki tason ${R.asc + 2}: ${G.TIERS[R.asc + 1].d}` : '') : `Retki päättyi kerrokseen ${R.floor}.${miss > 0 ? ` Tavoitteesta jäi puuttumaan ${nf(miss)} pistettä.` : ''}`}</p>
  <dl><dt>Pisteitä</dt><dd>${nf(R.stats.pts)}${rec ? ' (ennätys)' : ''}</dd><dt>Suurin kaiku</dt><dd>×${R.stats.kombi}</dd><dt>Kortteja peruspinoihin</dt><dd>${R.stats.cards}</dd><dt>Kynttilöitä poltettu</dt><dd>${R.stats.burnt}</dd></dl>${res ? copyBtn : ''}
  ${LOG.mine && LOG.on ? `<h3>Miltä retki tuntui?</h3><div class="feel">${['Liian helppo', 'Sopiva', 'Liian vaikea', 'Epäreilu', 'Tylsä', 'Hauska'].map(t => `<button data-f="${t}" aria-pressed="false">${t}</button>`).join('')}</div><textarea id="note" rows="2" maxlength="600" placeholder="Huomioita kehittäjälle" aria-label="Huomioita kehittäjälle"></textarea>` : ''}`,
  [['Uusi retki', again, 1], ['Alkuvalikkoon', title]], true);
  if (res) wireCopy(shareText(R.daily, res));
  const fl = dlg.querySelector('.feel'); if (!fl) return;
  fl.onclick = e => { const b = e.target.closest('button'); if (!b) return; b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); LOG.note({ feel: [...fl.querySelectorAll('[aria-pressed=true]')].map(x => x.dataset.f) }); };
  $('note').onchange = e => LOG.note({ note: e.target.value });
}
const mini = c => `<span class="mini ${c.e || ''} ${G.red(c.id) ? 'r' : ''}">${LAB[rank(c.id)]}${SUIT[suit(c.id)]}</span>`;
const CANDLE = { n: 'Kynttilä', d: 'Pelastaa yhdestä umpikujasta.' };
const doorPic = (k, pic) => `<svg viewBox="0 0 160 130" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d="M0 0h160v130H0z" fill="var(--g3)"/><path d="M28 130V72a52 52 0 01104 0v58z" fill="none" stroke="var(--g)" stroke-width="13" stroke-dasharray="20 3"/><path d="M36 130V72a44 44 0 0188 0v58z" fill="${k === 'rauha' ? '#f9dfa9' : '#1a060d'}"/>${pic}</svg>`;
const HP = { rauha: '<path d="M58 130l10-34h24l10 34z" fill="#ab4640"/>', kuilu: '<path d="M52 130l22-70 4 28 8-34 4 40 18 36z" fill="var(--ver2)"/>', kolme: '<g fill="#fbeedd"><path d="M50 72l22-6 9 38-22 6z"/><path d="M69 62h24v40H69z" fill="#e8cdb2"/><path d="M88 66l22 6-10 38-22-6z"/></g>',
  kivi: '<path d="M42 130v-14h19v-15h19v-15h19V71h18v59z" fill="#a98474"/>', sumu: '<path d="M44 84h52v7H44zM60 98h58v7H60zM42 112h48v7H42z" fill="#d3c0e4"/>', rotat: '<path d="M46 118c0-22 16-32 34-30 14 0 26 10 34 22l-12 8z" fill="#a98474"/><circle cx="92" cy="92" r="7" fill="#d9b9a0"/><circle cx="99" cy="104" r="2.6" fill="#1a060d"/><path d="M48 116c-10 0-8 12 4 11" fill="none" stroke="#a98474" stroke-width="4"/>', tulva: '<path d="M36 96q11-10 22 0t22 0 22 0 22 0v34H36z" fill="var(--ver)"/><path d="M36 110q11-10 22 0t22 0 22 0 22 0v20H36z" fill="var(--ver2)"/>' };
/* Sama valikko kuin pelipöydällä, kerrosten välisten näkymien yläreunassa */
const menuBtn = $('menu').outerHTML.replace('id="menu"', 'class="menu"');
/* Kerroksen saalis ennen kauppaa. R.tally on tallessa, kunnes pelaaja jatkaa, joten näkymä säilyy myös sivun latauksen yli. */
/* Koko pakan pelaaminen selvittää kerroksen myös ilman tavoitetta. Se sanotaan ääneen, jotta voitto ei näytä virheeltä. */
const allOut = () => G.cleared(R) && !G.met(R) ? `Sait koko pakan peruspinoihin. Se selvittää kerroksen, vaikka tavoitteesta jäi puuttumaan ${nf(R.F.quota - R.F.score)} pistettä.` : '';
function spoils() {
  const got = { relic: ['Löysit aarteen', G.RELICS], potion: ['Löysit taian', G.POTIONS], candle: ['Löysit kynttilän', { candle: CANDLE }] };
  const kind = f => R.loot.filter(l => f(l[2])), coin = l => /^\+\d+$/.test(l[1]) ? +l[1] : 0, svg = '<svg aria-hidden="true"><use href="#coin"/></svg>';
  $('shopIn').innerHTML = `${R.F.boss ? `<div class="beat">${foeSvg(R.F.boss, 'fallen')}<h2>${soft(G.BOSS[R.F.boss].n)} voitettu</h2>${menuBtn}</div>` : `<div class="top"><h2>Kerros ${R.floor} selvitetty</h2>${menuBtn}</div>`}
  ${allOut() ? `<p class="own">${allOut()}</p>` : ''}${kind(x => x && got[x.t]).map(([, , { t, k }]) => `<div class="find">${ic(k)}<span>${got[t][0]}</span><b>${got[t][1][k].n}</b><p>${got[t][1][k].d}</p></div>`).join('')}
  <div class="loot">${kind(x => !x).map(l => `<div><span>${l[0]}</span><b>${l[1].id != null ? mini({ id: l[1].id, e: 'kirous' }) : l[1] + (coin(l) ? svg : '')}</b></div>`).join('')}<div class="sum"><span>Kolikoita yhteensä</span><b>+${R.loot.reduce((a, l) => a + coin(l), 0)}${svg}</b></div></div>
  ${kind(x => x && x.t === 'feat').map(([why, n, { k }]) => `<div class="offer won">${ic(k)}<div><strong>${why}</strong><p>Uusi aarre voi nyt tulla vastaan: ${n}.</p></div></div>`).join('')}
  <button id="toShop" class="go">Jatka</button>`;
}
/* Seuraava ovi valitaan ennen kauppaa, eikä sitä voi enää vaihtaa: valinta tehdään tietämättä, mitä kaupassa on. R.door on valitun oven numero. Vanhasta tallennuksesta se puuttuu, jolloin ovi kysytään ensin. */
const doorInfo = d => { const B = d.boss && G.BOSS[d.boss], hs = d.hz.map(k => G.HAZ[k]); return { B, pic: B ? foeDoor(d.boss) : doorPic(d.hz[0], HP[d.hz[0]]), n: B ? B.n : hs.map(x => x.n).join(' + '), d: B ? B.d(G.hard(R)) : hs.map(x => x.d).join(' '), rew: B ? '+5 kolikkoa' : d.rew ? 'Palkkio: ' + G.REWARD[d.rew] : 'Ei palkkiota' }; };
function doors() {
  const many = R.doors.length > 1;
  $('shopIn').innerHTML = `<div class="top"><h2>${many ? 'Valitse ovi' : 'Vartija odottaa'}</h2>${menuBtn}</div><p class="own">${many ? 'Valinta on lopullinen. Ennen laskeutumista pääset vielä kauppaan.' : 'Ennen laskeutumista pääset vielä kauppaan.'}</p>
  <div id="doors" class="${R.doors.length > 2 ? 'tri' : ''}">${R.doors.map((d, i) => { const D = doorInfo(d); return `<button data-d="${i}" class="${D.B ? 'boss' : ''}">${D.pic}<b>${soft(D.n)}</b><small>${D.d}</small><em>${D.rew}</em></button>`; }).join('')}</div>${many ? '' : '<button id="toShop" class="go">Jatka kauppaan</button>'}`;
}
function shop() {
  show('shop'); if (R.tally) return spoils(); if (!R.doors[R.door]) return doors(); const D = doorInfo(R.doors[R.door]), y = $('shop').scrollTop;
  const off = (o, i) => { const w = G.why(R, o), kind = { relic: 'Aarre', potion: 'Taika' }[o.t], D = { relic: () => G.RELICS[o.k], potion: () => G.POTIONS[o.k], candle: () => CANDLE, ench: () => ({ n: 'Lumottu kortti', d: `Valitse yksi. Lumous säilyy koko retken ja poistaa kirouksen. Hinta ${o.p}.` }) }[o.t]();
    const btn = `<button data-b="${i}" class="go" ${w ? 'disabled' : ''} aria-label="Osta ${kind ? kind.toLowerCase() + ' ' : ''}${D.n}, ${o.p} kolikkoa">${o.sold ? 'Myyty' : o.p + ' kol.'}</button>`;
    return `<div class="offer">${ic(o.t === 'ench' ? 'ench' : o.t === 'candle' ? 'candle' : o.k)}<div><strong>${D.n}</strong>${kind ? ` <span class="kind ${o.t}">${kind}</span>` : ''}<p>${D.d}${w && w !== 'Myyty' ? ` <b>${w}.</b>` : ''}</p></div>${o.t === 'ench' ? '' : btn}
    ${o.t === 'ench' ? `<div class="picks">${o.c.map((c, j) => `<button data-b="${i}" data-j="${j}" ${w ? 'disabled' : ''}>${mini(c)}<span>${soft(G.ENCH[c.e].n)}</span><small>${o.got === j ? 'Ostettu' : G.ENCH[c.e].d}</small></button>`).join('')}</div>` : ''}</div>`; };
  const pr = `<span class="purse"><span><svg><use href="#coin"/></svg>${R.coins}</span><span><svg><use href="#cand"/></svg>${R.candles}/${G.maxCandles(R)}</span></span>`;
  $('shopIn').innerHTML = `<div class="stall"><h3><span>Luukauppias</span>${pr}${menuBtn}</h3><div class="belt" role="group" aria-label="Aarteita ${R.relics.length} / ${G.slots(R)}, taikoja ${R.potions.length} / ${G.POTS}">${beltHtml()}</div></div>
  <div class="offer won next">${D.pic}<div><strong>${D.n}</strong><p>${D.d}</p><em>${D.rew}</em></div></div>
  ${R.shop.map(off).join('')}
  <button id="rr" ${R.coins < R.reroll ? 'disabled' : ''}>Vaihda valikoima${R.reroll ? `, ${R.reroll} kolikkoa` : ' ilmaiseksi'}</button>
  <button id="toFloor" class="go">Laskeudu kerrokseen ${R.floor + 1}</button>`;
  $('shop').scrollTop = y;
}
$('shop').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.className === 'menu') return $('menu').onclick(); const d = b.dataset;
  if (d.b) { const o = LOG.offer(R.shop[+d.b]); if (G.buy(R, +d.b, +d.j || 0)) LOG.did('osti ' + o + (d.j ? '#' + d.j : ''), R); feats(); save(); shop(); } else if (d.r) relicInfo(d.r, shop); else if (d.p) { const k = R.potions[+d.p], p = G.POTIONS[k]; ask(`<div class="pic">${ic(k)}</div><h2>${p.n}</h2><p>${p.d}</p>`, [['Sulje', null, 1]]); } else if (b.id === 'toShop' || d.d) { if (R.tally) delete R.tally; else R.door = +d.d || 0; save(); shop(); $('shop').scrollTop = 0; } else if (b.id === 'rr') { if (G.reroll(R)) LOG.did('vaihto', R); save(); shop(); } else if (b.id === 'toFloor') { const i = R.door; delete R.door; LOG.did('ovi ' + i, R); G.startFloor(R, R.doors[i]); enter(true); } };

new ResizeObserver(() => { if (!R || $('game').hidden || drag) return; board.classList.add('noanim'); layout(); render(); void board.offsetWidth; board.classList.remove('noanim'); }).observe(table);
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !$('game').hidden && !dlg.open) { e.preventDefault(); $('undo').click(); } });
M = Object.assign(M, fetchS(META) || {}); M.heroes = levels(M); if (M.last) { hero = M.last.hero; M.lvls[hero] ??= M.last.asc; } pick(hero);
/* Piilotettaessa tallennetaan vain, jos tallessa on yhä tämän välilehden retki. Alkuruudussa tai toisen välilehden pelatessa tallennusta ei saa pyyhkiä eikä korvata. */
document.addEventListener('visibilitychange', () => { if (document.hidden && R && kept && raw(KEY) === kept) save(); });
title();
/* Edistyminen seuraa mukana laitteelta toiselle */
LOG.whenDb(async db => {
  try {
    const s = await db.doc('progress/main').get(); if (!s.exists && s.metadata && s.metadata.fromCache) return;
    const P = s.exists ? s.data() : {};
    const H = levels(P); for (const k in H) M.heroes[k] = Math.max(M.heroes[k] || 0, H[k]);
    for (const k of ['best', 'wins', 'asc', 'pts', 'runs']) M[k] = Math.max(+M[k] || 0, +P[k] || 0);
    M.feats = Object.keys(FEATS).filter(k => M.feats.includes(k) || (P.feats || []).includes(k));
    for (const k in P.daily || {}) { const a = M.daily[k] || { floor: 0 }, b = P.daily[k], res = better(a.res, b.res); M.daily[k] = { floor: Math.max(a.floor, b.floor), ...(a.won || b.won ? { won: true } : {}), ...(res ? { res } : {}) }; }
    ready = true; meta(); if (!$('title').hidden && !dlg.open) { pick(hero); title(); }
  } catch (_) {}
});
}
