# Katakombi

Roguelike-pasianssi puhelimelle ja selaimelle. Laskeudut yhdeksän kerroksen läpi, ja jokainen kerros on Klondike-jako, jossa on pistetavoite. Peräkkäiset pisteitä antavat siirrot kasvattavat kaikua, joka kertoo pisteet. Kerrosten välissä ostat aarteita, taikoja ja lumottuja kortteja sekä valitset seuraavan oven. Vartijat odottavat kerroksissa 3, 6 ja 9.

## Pelaaminen

Avaa `index.html` selaimessa. Peli on yksi tiedosto, eikä se tarvitse palvelinta tai asennusta. Fontit haetaan Google Fontsista, ja ilman verkkoyhteyttä peli käyttää laitteen omaa fonttia.

## Kehittäminen

`index.html` kootaan `src`-kansion osista, joten tee muutokset sinne ja aja:

```sh
./build.sh
```

| Tiedosto | Sisältö |
|---|---|
| `src/head.html` | HTML-runko ja tyylit |
| `src/engine.js` | Pelin säännöt ilman käyttöliittymää: jaot, pisteet, kauppa, vihje, vaikeustasot |
| `src/log.js` | Pelitietojen tallennus |
| `src/foes.js` | Vartijoiden kuvat |
| `src/heroes.js` | Kulkijoiden muotokuvat |
| `src/news.js` | Muutosloki, joka näkyy pelin alkuruudussa |
| `src/ui.js` | Käyttöliittymä |

### Muutosten tekeminen

1. Tee muutokset omaan haaraan ja kokoa toisiinsa liittyvät asiat samaan pull requestiin.
2. Lisää pelaajalle näkyvistä muutoksista merkintä `src/news.js`-tiedoston alkuun: versio, päivämäärä ja muutokset lyhyesti.
3. Aja `./build.sh` ja lisää myös uusi `index.html` committiin.

Pelitietojen rakenne, tehdyt päätökset ja testien käyttö on kuvattu tiedostossa [KEHITYS.md](KEHITYS.md).

### Tasapainon mittaaminen

Tasapainoa voi mitata simulaatiolla, jossa botti pelaa retkiä (tarvitsee Node.js:n):

```sh
node tools/simuloi.js 500 1   # 500 retkeä tasolla 1
```

## Tallennus

Keskeneräinen retki, ennätykset ja päiväkirja tallentuvat selaimen paikalliseen muistiin.

Claude-artefaktissa peli kerää omistajan ja muokkaajien pelitiedot ja palautteen artefaktin tietokantaan pelin kehittämistä varten. Muualla, esimerkiksi GitHub Pagesissa, pelitietoja ei lähetetä mihinkään eikä palautetta kysytä.
