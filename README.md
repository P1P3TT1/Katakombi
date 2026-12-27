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
| `src/ui.js` | Käyttöliittymä |

Tasapainoa voi mitata simulaatiolla, jossa botti pelaa retkiä (tarvitsee Node.js:n):

```sh
node tools/simuloi.js 500 1   # 500 retkeä tasolla 1
```

## Tallennus

Keskeneräinen retki, ennätykset ja pelitiedot tallentuvat selaimen paikalliseen muistiin. Claude-artefaktina avattu peli siirtää pelitiedot lisäksi artefaktin tietokantaan. Muualla avattuna peli toimii samoin, mutta tiedot pysyvät vain omassa selaimessa.
