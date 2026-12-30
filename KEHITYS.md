# Kehitysohje

Tilanne 27.12.2026, versio 1.6. Tämä täydentää README:tä: täällä on se, mitä koodista ei näe.

## Missä mikäkin on

- **Repo:** https://github.com/P1P3TT1/Katakombi. Lähde on `src/`-kansiossa, ja `./build.sh` kokoaa siitä `index.html`-tiedoston. Älä muokkaa `index.html`-tiedostoa käsin.
- **Artefakti:** https://claude.ai/artifact/6MGqM6JMt99hsYfkYHVUbW (tunniste `2b525394-020e-4e5d-9d8d-7bc5c6a4e51d`). Vain täältä kertyy pelitietoja. Päivitä aina samaa artefaktia, älä luo uutta: pelitiedot ja edistyminen ovat siinä kiinni.

## Työtapa

1. Peliä kokeillaan artefaktissa, ja palaute kirjoitetaan retken lopussa.
2. Lue palaute ja pelitiedot tietokannasta, toista ongelmakohta pelilogiikalla ja korjaa syy.
3. Päivitä artefakti heti, jotta muutosta voi kokeilla.
4. GitHubiin toisiinsa liittyvät muutokset menevät omassa haarassa ja yhtenä pull requestina. Repon omistaja yhdistää sen. Pienen korjauksen voi viedä suoraan `main`-haaraan, kun omistaja pyytää.
5. Pelaajalle näkyvistä muutoksista tulee merkintä `src/news.js`-tiedoston alkuun. Alkuruudun päivämäärä tulee uusimmasta merkinnästä. Pikkumuutoksia ei kirjata.

Tarkista ennen artefaktin päivitystä, onko siitä uudempi versio kuin viimeksi tallentamasi. Sitä voi muokata myös suoraan sivulta.

Pelin kieli on suomi. Käytä lyhyttä ajatusviivaa (–), ei pitkää.

## Pelitiedot

Artefaktin tietokannassa on kolme kokoelmaa. Vain omistaja ja muokkaajat voivat lukea ja kirjoittaa niitä.

- `runs/<id>`: yksi retki. Kerrosten yhteenvedot (`floors`), kaupat ja ovet (`shops`), tulos (`status`), tuntuma (`feel`), vapaa palaute (`note`) ja kesken pelin merkityt kohdat (`marks`).
- `moves/<id>-<kerros>`: alkujako ja jokainen siirto. Merkinnät on selitetty `src/log.js`-tiedoston alussa.
- `progress/main`: ennätykset, saavutukset ja avatut tasot.

Retken voi toistaa tarkasti: jaot, kaupat ja sekoitukset tulevat siemenluvusta (`seed`). Kenttä `ver` on lokin versio (`VER` tiedostossa `engine.js`). Nosta sitä, kun säännöt muuttuvat, jotta eri versioiden retkiä ei sekoiteta.

## Tasapaino

Botin voitto-osuus versiossa 1.5, noin 400 retkeä tasoa kohden (heitto noin ±5 prosenttiyksikköä):

| Taso | 1 | 2 | 3 | 5 | 8 |
|---|---|---|---|---|---|
| Voitot | 59 % | 61 % | 54 % | 50 % | 29 % |

Enteistä heikoimmat ovat Kultakuume (45 %) ja Kolmen laki (47 %), vahvin on Aavepakka (81 %). Mittaukset ovat tasolta 2. Botti ei osaa hyödyntää esimerkiksi Täysikuun näyttämiä kortteja. Mittaa uudelleen aina, kun säännöt muuttuvat: pienikin korjaus on siirtänyt voitto-osuutta kymmeniä prosenttiyksiköitä.

Kauppias on versiosta 1.25 alkaen tinkijä: kaupan tuotteet ovat kolikon halvempia, ja valikoiman ensimmäinen vaihto on ilmainen joka kaupassa. Pelkät alkukolikot kuluivat ensimmäisessä kaupassa, eikä kulkija erottunut muista. Botin voitot tasolla 1 nousivat 48 prosentista 66:een (Kaivaja 68 %) ja tasolla 6 19 prosentista 33:een (Kaivaja 43 %), 160 retkeä.

## Päätökset, joista kannattaa pitää kiinni

- **Vaikeus tulee säännöistä, ei isommista tavoitteista.** Jokainen taso lisää uuden säännön.
- **Termi on kaiku, ei kombi.** Se kääntyy englanniksi luontevasti (*Echo*). Koodissa muuttujan nimi on yhä `kombi`.
- **Kynttilä ei saa rikkoa näkyviä jonoja**, ja sen jälkeen pelin on päästävä etenemään.
- **Avoimella pöydällä kaiku ei kasva.** Vain riimukortit ja Äänirauta nostavat sitä. Muuten ”Pelaa loppuun” antaa valtavan pistepotin.
- **Peli kertoo umpikujasta selvästi** eikä tarjoa keinoja, joista ei ole apua.
- **Palautetta kysytään vain, kun se tallentuu.** GitHub Pagesissa ja julkisella linkillä mitään ei kerätä.
- **Ovi valitaan ennen kauppaa, eikä sitä voi vaihtaa.** Rogueliken valintoja tehdään välillä tietämättä, mitä on tulossa.
- **Kortteja ei saa paljastaa vahingossa.** Tärähdys on tehty `translate`-ominaisuudella, koska `transform` kumoaisi kortin kääntöasennon.
- **Hahmoissa ei käytetä etnisiä stereotypioita.** Vartijat ovat pääkalloja, kulkijat eläviä ihmisiä.
- **Kalahtavat kallot ovat salaisuus.** Muutosloki vain vihjaa niistä.
- **Vaikeustasot avataan kulkijakohtaisesti** (1.23). Auki on yksi taso yli kulkijan korkeimman voiton (`M.heroes`). Päivän retken voitto ei avaa tasoja. Vanhojen tallennusten siirtymä on funktiossa `levels` (`ui.js`).
- **Kielletty siirto kertoo syyn** ja kortit, jotka kävisivät. Uuden siirtosäännön selitys lisätään funktioihin `whyStay` ja `whyNot` (`ui.js`).
- Vanhojen tallennusten on avauduttava uudessa versiossa (`migrate` tiedostossa `engine.js`).

## Ideoita, joita ei ole tehty

- Päivän retken tuloksen kopiointi viestiksi.
- Kallojen silmiin satunnainen hehku.
- Pyramidi-bonushuone joidenkin ovien taakse.
- Englanninkielinen versio.
- Palautekanava GitHub Pages -versioon.

## Testit

Testit ovat kansiossa `tools/testit/`. Ne tarvitsevat Node.js:n ja kirjaston `playwright` (paitsi `enteet.js`).

- `pelaa-lapi.js`: pelaa retken ja päivän retken selaimessa ja toistaa siirtolokin.
- `tallennus.js`: palautteen ja pelitietojen näkyminen viidessä eri tilanteessa.
- `kallot.js`: alkuruudun kallojen napautus.
- `valilehdet.js`: keskeneräisen retken säilyminen alkuruudussa ja kahdessa välilehdessä.
- `opastus.js`: aloitusopastus ja kiellettyjen siirtojen selitykset. `KUVAT=/polku` tallentaa kuvakaappaukset.
- `saalis.js`: kerrosten väli, eli saalis, oven valinta ja kauppa. `KUVAT=/polku` tallentaa kuvakaappaukset.
- `umpikuja.js`: umpikujan ilmoitus, kun perumisesta on tai ei ole apua, ja ilmoituksen paluu Katso pöytää -valinnan jälkeen.
- `paivitys.js`: keskeneräinen retki versiopäivityksen yli. Vertaa vanhaa git-viitettä uuteen, esimerkiksi `node tools/testit/paivitys.js origin/main`.
- `tasot.js`: kulkijakohtaiset vaikeustasot, vanhojen tallennusten siirtymä ja kahden laitteen yhdistäminen.
- `enteet.js`: botin voitto-osuus, esimerkiksi `node tools/testit/enteet.js 400 2 kuume`.
