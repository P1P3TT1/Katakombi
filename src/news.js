/* ===== Muutosloki =====
   Uusin ensin. Alkuruudun päivämäärä tulee ensimmäisestä merkinnästä. d: vuosi-kuukausi-päivä */
const NEWS = [
  { v: '1.25', d: '2026-12-30', n: 'Kauppias osaa tinkiä', l: [
    'Kauppias saa kaupan tuotteet kolikon halvemmalla, ja valikoiman ensimmäinen vaihto on ilmainen joka kaupassa. Alkukolikot ja kynttilät säilyivät ennallaan.',
    'Keskeneräisellä retkellä muutos näkyy seuraavasta kaupasta alkaen.'] },
  { v: '1.24', d: '2026-12-29', n: 'Vartijan uusi nimi', l: [
    'Hautausmies on nyt Haudankaivaja. Vartijan sääntö ei muuttunut.',
    'Pitkät nimet, kuten Huntukuningatar, katkeavat kapealla näytöllä oikeasta kohdasta.'] },
  { v: '1.23', d: '2026-12-28', n: 'Jokaiselle oma polku', l: [
    'Vaikeustasot avataan nyt jokaisella kulkijalla erikseen. Auki on yksi taso yli kulkijan korkeimman voiton, joten osa aiemmin yhteisistä tasoista voi olla joillakin kulkijoilla lukossa.',
    'Vanhat voittosi on otettu huomioon. Ennätykset, saavutukset, avatut kulkijat ja keskeneräinen retki säilyivät ennallaan.',
    'Peli muistaa jokaisen kulkijan viimeksi valitun tason. Päivän retken voitto ei edelleenkään avaa tasoja.'] },
  { v: '1.22', d: '2026-12-28', n: 'Selvempi loppu', l: [
    'Korjattu: umpikujassa peli saattoi jäädä hiljaa odottamaan, kun olit valinnut Katso pöytää ja nostanut pakan loppuun.',
    'Umpikujassa peli tarjoaa perumista vain, kun siitä voi olla apua. Muuten se kertoo suoraan, että retki päättyy.',
    'Kirotun kortin kuvaus kertoo nyt, että myös jo kerätty kaiku putoaa ykköseen. Itse kortti ei muuttunut.'] },
  { v: '1.21', d: '2026-12-28', n: 'Koko pakka riittää', l: [
    'Peli kertoo nyt, jos kerros selvisi koko pakan pelaamisella, vaikka pistetavoite jäi vajaaksi. Sääntö ei muuttunut.'] },
  { v: '1.20', d: '2026-12-28', n: 'Aarre vai taika', l: [
    'Kaupassa jokaisesta aarteesta ja taiasta näkee nyt, kumpi se on.'] },
  { v: '1.19', d: '2026-12-28', n: 'Valikko kerrosten välissä', l: [
    'Retken valikon saa auki myös saaliin, oven valinnan ja kaupan yläreunasta. Alkuvalikosta palaat samaan näkymään.',
    'Huntukuningattaren kuvaus kertoo nyt, etteivät aarteetkaan tuo pisteitä punaisista korteista. Sääntö ei muuttunut.'] },
  { v: '1.18', d: '2026-12-28', n: 'Retken valikko', l: [
    'Alkuvalikkoon paluu ja retken luovuttaminen löytyvät nyt omasta valikkopainikkeestaan pelin alareunasta. Samassa näkyvät kulkija, taso ja enne. Luovutus on merkitty punaisella.',
    'Kysymysmerkki avaa suoraan säännöt.'] },
  { v: '1.17', d: '2026-12-28', n: 'Kukkaro näkyvissä', l: [
    'Kaupan yläosa pysyy paikallaan, joten kolikot, kynttilät, aarteet ja taiat näkyvät koko ajan.'] },
  { v: '1.16', d: '2026-12-28', n: 'Ässä hihassa selitettynä', l: [
    'Kuvaus kertoo nyt, ettei valmiina olevista ässistä saa pisteitä eikä lumouksen etua. Itse aarre ei muuttunut.'] },
  { v: '1.15', d: '2026-12-28', n: 'Ensin ovi, sitten kauppa', l: [
    'Seuraava ovi valitaan omassa näkymässään ennen kauppaa, joten voit ostaa sen mukaan, mitä edessä on.',
    'Valinta on lopullinen, joten kaupan tarjonta selviää vasta sen jälkeen.'] },
  { v: '1.14', d: '2026-12-28', n: 'Kerroksen saalis', l: [
    'Kerroksen jälkeen näet ennen kauppaa, mitä kerroksesta sait. Löydetty aarre, taika tai kynttilä näkyy kuvan ja selityksen kanssa.',
    'Kaupassa näkyvät samat aarre- ja taikapaikat kuin pelipöydällä, myös tyhjät.',
    'Kutsuhuudon kuvaus kertoo, minkä kortin taika siirtää. Itse taika ei muuttunut.'] },
  { v: '1.13', d: '2026-12-28', n: 'Aavekortti selitettynä', l: [
    'Aavekortin kuvaus kertoo nyt, mihin kortin voi pinota ja milloin siitä saa pisteitä. Itse kortti ei muuttunut.'] },
  { v: '1.12', d: '2026-12-28', n: 'Mitä ylityksestä saa', l: [
    'Peli kertoo nyt säännöissä ja tavoitteen täyttyessä, että tavoitteen ylittämisestä saa kolikoita. Palkkiot eivät muuttuneet.',
    'Ylityksestä ansaitut kolikot näkyvät pistemittarissa. Kun kaikki viisi ovat koossa, ylityksestä ei saa enempää.'] },
  { v: '1.11', d: '2026-12-28', n: 'Kortit erottuvat teksteistä', l: [
    'Vihjeissä, selityksissä ja harjoituksissa mainitut kortit näkyvät pieninä kortteina, punaiset punaisina ja mustat mustina.'] },
  { v: '1.10', d: '2026-12-28', n: 'Opastus uusille kulkijoille', l: [
    'Ennen ensimmäistä retkeä voi kerrata pasianssin säännöt neljällä pienellä harjoituksella. Ne löytyvät myöhemmin ?-napista.',
    'Kun siirto ei käy, peli kertoo syyn ja sopivat kortit.',
    'Korjattu: keskeneräinen retki saattoi kadota, jos peli oli auki kahdessa välilehdessä.'] },
  { v: '1.9', d: '2026-12-28', n: 'Umpikuja on oikea umpikuja', l: [
    'Korjattu: peli saattoi ilmoittaa umpikujasta tai päättää retken, vaikka pöydällä oli vielä usean siirron päässä oleva keino.',
    'Vihje löytää nyt myös pidemmät siirtosarjat.',
    'Toivomuskaivo antaa kolikoita myös silloin, kun kaiku on jo täynnä.'] },
  { v: '1.8', d: '2026-12-28', n: 'Luuavain maltillistui', l: [
    'Luuavain antaa kerroksesta enintään kuusi kolikkoa. Tyhjäksi pelattu pöytä antoi niitä neljätoista, ja loppuretkestä tuli liian helppo.',
    'Korjattu: keskeneräinen retki saattoi kadota, jos pelin sulki alkuruudussa ennen retken jatkamista.'] },
  { v: '1.7', d: '2026-12-27', n: 'Jaa päivän retki', l: [
    'Päivän retken tuloksen voi kopioida ja lähettää viestinä. Nappi on retken lopussa ja Päivän retki -ikkunassa, jossa näkyy päivän paras tulos.'] },
  { v: '1.6', d: '2026-12-27', n: 'Eloa alkuruutuun', l: [
    'Kynttilöiden liekit lepattavat ja valaisevat ympäristöään.',
    'Peliin tuli tämä muutosloki. Alkuruudusta näkee, milloin peliä on viimeksi päivitetty.',
    'Katakombin seinissä voi piillä myös salaisuus.'] },
  { v: '1.5', d: '2026-12-27', n: 'Houkuttelevammat enteet', l: [
    'Enteen valinnasta saa kolme kolikkoa, ja enteiden vahvuuksia on tasattu.',
    'Aavekortti antaa pisteitä, kun sen päälle pinotaan kortti.',
    'Riimukortit ja Äänirauta nostavat kaikua myös silloin, kun pöytä on auki.',
    'Vihje kertoo, mitä hyötyä siirrosta on.'] },
  { v: '1.4', d: '2026-12-27', n: 'Kulkijat saivat kasvot', l: [
    'Jokaisella kulkijalla on oma muotokuva.',
    'Kulkija ja vaikeustaso valitaan vasta uuden retken alussa, joten alkuruutu on selkeämpi.',
    'Korjattu: piilokortti saattoi vilahtaa näkyviin, kun sitä yritti siirtää.',
    'Korjattu: vartijan puhekupla jäi puhelimessa korttien alle.'] },
  { v: '1.3', d: '2026-12-27', n: 'Reilummat kynttilät', l: [
    'Kynttilän polttaminen säilyttää näkyvät jonot ja avaa pelin aina uudelleen.',
    'Kynttilöitä on aiempaa vähemmän, ja jokainen ostettu maksaa edellistä enemmän.',
    'Umpikujassa peli tarjoaa taikoja, joista on apua, ja kertoo, kun mitään ei ole enää tehtävissä.'] },
  { v: '1.2', d: '2026-12-27', n: 'Vartijat astuvat esiin', l: [
    'Kuudella vartijalla on omat kuvat, ja ne reagoivat, kun niiden sääntö osuu.',
    'Uusi Vihje-nappi näyttää seuraavan hyödyllisen siirron.',
    'Kun pöytä on auki, loput kortit pelataan ilman kaikua. Loppukerrosten tavoitteet nousivat.'] },
  { v: '1.1', d: '2026-12-27', n: 'Enteet ja vaikeustasot', l: [
    'Kahdeksan vaikeustasoa, joista jokainen lisää uuden säännön.',
    'Retken alussa voi valita enteen, joka muuttaa koko retkeä.',
    'Mukaan tulivat päivän retki, saavutukset, päiväkirja ja kolme uutta vartijaa.',
    'Kombi on nyt kaiku.'] },
  { v: '1.0', d: '2026-12-27', n: 'Katakombi avautuu', l: [
    'Yhdeksän kerrosta, 15 aarretta, neljä taikaa, lumotut kortit, kolme kulkijaa ja kolme vartijaa.'] }
];
