# Gripin opas
<!-- en grip-guide 2b4703a734f7 -->

<!-- languages -->
<p align="center">
  <a href="../../guide.md">🇺🇸&nbsp;English</a> ·
  <a href="../id/guide.md">🇮🇩&nbsp;Bahasa&nbsp;Indonesia</a> ·
  <a href="../cs/guide.md">🇨🇿&nbsp;Čeština</a> ·
  <a href="../da/guide.md">🇩🇰&nbsp;Dansk</a> ·
  <a href="../de/guide.md">🇩🇪&nbsp;Deutsch</a> ·
  <a href="../et/guide.md">🇪🇪&nbsp;Eesti</a> ·
  <a href="../es/guide.md">🇪🇸&nbsp;Español</a> ·
  <a href="../fr/guide.md">🇫🇷&nbsp;Français</a> ·
  <a href="../hr/guide.md">🇭🇷&nbsp;Hrvatski</a> ·
  <a href="../it/guide.md">🇮🇹&nbsp;Italiano</a> ·
  <a href="../lv/guide.md">🇱🇻&nbsp;Latviešu</a> ·
  <a href="../lt/guide.md">🇱🇹&nbsp;Lietuvių</a> ·
  <a href="../hu/guide.md">🇭🇺&nbsp;Magyar</a> ·
  <a href="../mt/guide.md">🇲🇹&nbsp;Malti</a> ·
  <a href="../nl/guide.md">🇳🇱&nbsp;Nederlands</a> ·
  <a href="../nb/guide.md">🇳🇴&nbsp;Norsk</a> ·
  <a href="../pl/guide.md">🇵🇱&nbsp;Polski</a> ·
  <a href="../pt-BR/guide.md">🇧🇷&nbsp;Português&nbsp;(Brasil)</a> ·
  <a href="../pt-PT/guide.md">🇵🇹&nbsp;Português&nbsp;(Portugal)</a> ·
  <a href="../ro/guide.md">🇷🇴&nbsp;Română</a> ·
  <a href="../sk/guide.md">🇸🇰&nbsp;Slovenčina</a> ·
  <a href="../sl/guide.md">🇸🇮&nbsp;Slovenščina</a> ·
  <a href="guide.md">🇫🇮&nbsp;Suomi</a> ·
  <a href="../sv/guide.md">🇸🇪&nbsp;Svenska</a> ·
  <a href="../vi/guide.md">🇻🇳&nbsp;Tiếng&nbsp;Việt</a> ·
  <a href="../tr/guide.md">🇹🇷&nbsp;Türkçe</a> ·
  <a href="../el/guide.md">🇬🇷&nbsp;Ελληνικά</a> ·
  <a href="../bg/guide.md">🇧🇬&nbsp;Български</a> ·
  <a href="../uk/guide.md">🇺🇦&nbsp;Українська</a> ·
  <a href="../ko/guide.md">🇰🇷&nbsp;한국어</a> ·
  <a href="../ja/guide.md">🇯🇵&nbsp;日本語</a> ·
  <a href="../zh-Hans/guide.md">🇨🇳&nbsp;简体中文</a> ·
  <a href="../zh-Hant/guide.md">🇹🇼&nbsp;繁體中文</a>
</p>

<p align="center">
  <sub>Tämä sivu on käännetty automaattisesti. Kuulostaako jokin oudolta? <a href="https://github.com/bestboystudio/grip/issues/new?template=translation.yml&language=fi&where=guide">Kerro meille</a></sub>
</p>
<!-- /languages -->

Kaikki, mitä Grip tekee, yhdessä tiedostossa: kaappaaminen, esittäminen, automaattinen viimeistely, editori, ulkoasut, vienti, yksityisyys, pikanäppäimet, agentit, miten Grip toimii ja miten sen voi buildata.
Lyhyt versio on [README](README.md).

## Kuvakaappaus tai nauhoitus yhdellä painalluksella
<!-- en capture-in-one-keystroke 1779d456f672 -->

Paina omaa pikanäppäintäsi, vaikka macOS:n kuvakaappausnäppäimiä, tai klikkaa kuvaketta valikkorivillä.
Näyttö jäätyy, ja Gripin kerros avautuu sen päälle samaan tilaan kuin viimeksi.
Vedä alue tai klikkaa edellistä: sen ääriviivat ovat yhä näkyvissä.
Kopioi se tai nauhoita, ja ennen kuin kopioit, piirrä suoraan jäädytetylle näytölle.

Grip odottaa valikkorivillä, joten kerros on näytön päällä **8 ms** pikanäppäimen jälkeen.
Se on 12 kertaa nopeampi kuin nopein silmänräpäys (noin 100 ms) ja 2 kertaa nopeampi kuin kolibrin yksi siivenisku (noin 20 ms), ja yhteen sydämenlyöntiin levossa (noin 0,8 s) se mahtuu sata kertaa.
Jäädytetty kuva tulee noin 100 ms myöhemmin: niin kauan macOS:llä kestää antaa näytön kuva.

<p align="center">
  <img src="../../../.github/readme/capture.webp" width="100%" alt="Gripin kerros jäädytetyllä näytöllä: verkkosovelluksesta on valittu alue, jossa punainen suorakulmio ympäröi Project name -kenttää, punainen nuoli ja teksti ”Name it, then create” osoittavat Create project -nappia, keltainen kynänviiva alleviivaa otsikon ja kaksi projektin nimeä on pikselöity. Alueen vieressä on työkalurivi, jossa ovat nuoli, suorakulmio, kynä, teksti, pikselöinti ja kuusi väriä, ja alapuolella palkki, jossa on nappi Copy ⌘C.">
</p>

<p align="center">
  <sub>Yksi painallus, pari merkintää, ja ⌘C vie kuvan leikepöydälle.</sub>
</p>

- **Nauhoita se.** Paina **↩︎**, niin nauhoitus alkaa 3-2-1-lähtölaskennan jälkeen.
  Lähtölaskennasta näet, onko automaattizoomaus päällä, ja **Z** vaihtaa sen.
  Lähdenapista valitset koko näytön, yhden ikkunan, alueen tai USB-kaapelin päässä olevan iPhonen tai iPadin, ja siinä näkyy viimeisin valintasi.
  Pidä iPhone tai iPad samassa asennossa koko nauhoituksen ajan: jos käännät sitä kesken kaiken, video jatkuu siitä kyljellään.
  Kameralla, mikrofonilla ja järjestelmän äänellä on kullakin oma kuvakkeensa sen vieressä.
  Järjestelmän ääni on kaikki, mitä muut ohjelmasi toistavat, joten myös puhelun äänet ovat mukana.
- **Tai ota kuvakaappaus.** **⌘C** kopioi alueen saman tien, ja sen jälkeen ilmestyvän kortin **Tallenna työpöydälle** säilyttää sen tiedostona.
  Kun olet valitsemassa näyttöä tai ikkunaa, **⌘C** kopioi sen, ja ikkuna tulee kuvaan yksin, läpinäkyvin kulmin.
  Kun kopioit tai tallennat sen täältä, kuvakaappauksessa säilyvät macOS:n käyttämät Display P3 -värit.
  Videoiden värit ovat sRGB-muodossa, ja niin ovat myös kuvakaappauksen, jonka viimeistelet editorissa.
- **Tee ensin merkinnät.** Nuoli, suorakulmio, kynä ja teksti kuudessa värissä sekä pikselöinti, jokaisella oma näppäin (**A R P T B**).
  Kynä piirtää sulavaa viivaa, joka ohenee, kun vauhti kasvaa, ja piirtokynällä ratkaisee, kuinka kovaa painat.
  Taivuta nuolta vetämällä sen keskellä olevasta pisteestä.
  Siirrä suorakulmiota, tekstiä tai pikselöityä kohtaa vetämällä, ja peru mikä tahansa viiva.
  Kun olet valinnut työkalun, myös **↩︎** kopioi kuvakaappauksen: täällä tehdyt piirrokset eivät mene nauhoitukseen.
- **Säädä koko tarkasti.** Vedä kahvoista, kirjoita koko, lukitse kuvasuhteeksi 16:9, 4:3, 1:1 tai 9:16 tai anna ikkunalle valmis koko.
  Alueen koko on pikseleinä.
  Ikkunan valmiit koot ovat pisteinä: 1280 × 720 on Retina-näytöllä 2560 × 1440 pikseliä.
  Ikkunan koon muuttamiseen Grip tarvitsee luvan ”System & App Protection Override” (ennen macOS 27:ää ”Käyttöapu”).
  Versioissa macOS 27.0 - 27.2 luvan nimi on ”Laitehallinta ja tietojen käyttö”.
  Viivat jakavat alueen kolmasosiin, kun säädät sen kokoa.
  Siniset viivat mittaavat pikseleinä, kuinka kaukana vetämäsi reunat ovat siitä, mitä näytöllä on, ja kun **Shift** on kulmassa pohjassa, molemmista väleistä tulee yhtä suuret.
  Pidä **Z** pohjassa, niin luuppi suurentaa pikselit, joihin tähtäät.
  Työnnä alue näytön reunan yli, niin näyttö peräytyy ja reunassa oleva ikkuna saa kuvakaappaukseen marginaalin.
- **Työkalupalkki, joka löytää sinut.** Se seuraa kursoriasi sille näytölle, jolla työskentelet, ja kun viet kursorin napin päälle, näet napin nimen ja näppäimen, jos sillä on sellainen.

### Nauhoituksen aikana
<!-- en while-you-record 3521b5cb3141 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/ink-light.avif">
    <img src="../../../.github/readme/ink.avif" width="100%" alt="Laskeutumissivun luonnos, taustakuvana musta silkki, jonka valo vaihtuu sinisestä oranssiin: ensin näkyvät näppäinkuvat ⌥⇧⌘D, sitten punainen viiva ympyröi otsikon ”Get paid in days, not weeks.”, nuoli kaartuu alas Start free trial -nappiin ja viiva alleviivaa hinnan $24. Kuva zoomaa kauemmas, kunnes koko sivu näkyy, ja viivat häipyvät.">
  </picture>
</p>

<p align="center">
  <sub>Piirrä näytölle nauhoituksen aikana näppäimillä ⌥⇧⌘D.
  Viivat häipyvät itsestään.</sub>
</p>

- **Kamera, mikrofoni ja järjestelmän ääni saman kellon tahdissa**, joten ääni osuu huuliin vielä tuntien jälkeenkin.
- **Kamerakupla** on aivan kamerasi alla, joten katsot linssiin.
  Se häipyy, kun viet kursorin sen päälle, sen voi vetää minne vain, eikä se näy videossa: kameran paikan videossa valitset editorissa.
- **Piirrä näytölle** näppäimillä **⌥⇧⌘D**.
  Viivat häipyvät näytöltä aivan kuten ne häipyvät videossa.
- **Puhujan muistiinpanot** vierivät teleprompterissa, jonka vain sinä näet.
- **Grip pysyy poissa kuvasta.** Sen ikkunat eivät koskaan näy nauhoituksessa, ja työpöydän kuvakkeetkin voi piilottaa.
  Jos näyttöjä on monta, säätimet aukeavat siihen, missä työkalupalkki oli, ja pysyvät siinä, menipä hiiri minne tahansa.
- **Keskeytä, jatka tai poista** nauhoitus nauhoituksen säätimistä, valikkoriviltä tai pikanäppäimellä.
  **Alusta** on nappi säätimissä.
  Sekä alusta aloittaminen että poistaminen kysyvät ensin, ettet menetä nauhoitusta vahingossa.
- **Varoitukset, joista on hyötyä.** Grip kertoo, kun mikrofonisi hiljenee tai irtoaa, ennen kuin nauhoitus menee hukkaan.

### Esitä puhelun aikana
<!-- en present-on-a-call 6384687dd0f2 -->

<p align="center">
  <img src="../../../.github/readme/present.webp" width="100%" alt="Gripin esitystila jaetulla näytöllä: jäädytetty tulojen hallintapaneeli ja sen päällä esityspalkki, jossa ovat Capture, taustat Frozen, Blank ja Live, piirtotyökalut, joista valittuna on kynä, kuusi väriä, peruminen ja tyhjennys. Punainen viiva ympyröi hypyn MRR growth -käyrässä, punainen nuoli osoittaa siihen sanoista ”Launch day”, ja keltainen viiva alleviivaa MRR-luvun $84,210.">
</p>

<p align="center">
  <sub>Esitä puhelun aikana: näyttö jäätyy, ja kynä on valmiina.</sub>
</p>

Jaa näyttösi, paina pikanäppäintäsi ja klikkaa työkalupalkista **Esitä**.
Näyttö, jolla kursorisi on, jäätyy, ja kynä on valmiina, joten voit piirtää katsojille heti.

- **Kolme taustaa.** Piirrä jäädytetylle näytölle (**1**), tyhjälle taululle (**2**) tai livenäytölle (**3**).
  Jokaisella on oma piirroksensa, viivat perutaan tausta kerrallaan, ja tausta vaihtuu toiseen pehmeästi häipyen.
  Kun palaat livenäytöltä jäädytettyyn näyttöön, Grip jäädyttää näytön sellaisena kuin se on nyt, eikä siinä ole yhtään piirrosta.
- **Samat työkalut kuin kuvakaappauksissa.** Nuoli, suorakulmio, kynä ja teksti kuudessa värissä sekä pikselöinti (**A R P T B**) ja lisäksi pyyhekumi (**E**), joka vie jokaisen kuvion, jonka yli se kulkee.
  Pikselöinti tarvitsee alleen pikseleitä, joten se toimii jäädytetyllä näytöllä.
  **Tyhjennä kaikki** vie kaiken pois kerralla, ja peruminen tuo sen takaisin.
- **Livenäyttö on yhä sinun.** Siellä viivat häipyvät itsestään muutamassa sekunnissa, kuten nauhoituksessakin.
  Valitse osoitin (**V**), niin hiiri ja näppäimet kuuluvat taas ohjelmillesi palkin alla.
  Jos painat silloin **P**, se menee ohjelmallesi, joten kun haluat taas piirtää, klikkaa palkista kynää.
- **Palkki, jota voit siirtää.** Vedä sitä vasemmassa päässä olevasta kahvasta.
  Jokainen näyttö muistaa, mihin jätit sen, ja jos pudotat sen lähelle alkuperäistä paikkaansa, se palaa siihen.
- **Takaisin kaappaamaan.** Palkin **Kaappaa** avaa työkalupalkin, ja pikanäppäimesi tai palkin sulkemisnappi lopettaa esityksen.
  Myös **Esc** lopettaa sen, paitsi livenäytöllä, kun työkaluna on osoitin: silloin painallus menee ohjelmallesi, joten valitse ensin palkista jokin työkalu.

Kun toinen ohjelma jakaa näyttöäsi, työkalupalkin **Esitä**-napissa lukee ”Näyttöäsi jaetaan”.
Grip ei koskaan aloita esitystä omin päin: sinä avasit sen, joten sinä päätät.
Grip pitää ikkunansa poissa omista nauhoituksistasi, mutta esitys on tarkoitettu nähtäväksi, joten näyttöäsi jakava ohjelma näyttää sen.

### Jaa se, ennen kuin vire katoaa
<!-- en then-share-it-before-you-leave-the-flow 2f784d36f712 -->

Jokainen nauhoitus päättyy pieneen korttiin:

- **Kopioi** tekee MP4:n, joka pysyy alle 20 MB:n kokoisena ja jonka voit liittää heti.
  Jotta pitkä nauhoitus mahtuu, sen kuvataajuus laskee ensin 30 fps:ään ja sitten kuva pienenee.
  Noin 11 minuutin jälkeen leveä nauhoitus ei enää mahdu, ja Grip sanoo sen: trimmaa sitä tai vie se ilman kokorajaa.
- **GIF** on alle 10 MB ja sopivan kokoinen GitHubin READMEihin ja tiketteihin.
- **Linkki** vie sivulle, joka toimii jo ennen kuin lähetys on valmis.
- **Muokkaa** avaa koko editorin.

Kun **Kopioi** tai **GIF** on tehnyt tiedoston, vedä esikatselukuva toiseen ohjelmaan, niin tiedosto menee sinne.
Kuvakaappauksen voit vetää heti.
Valikkorivin **Äskeiset** avaa uudelleen sata viimeisintä kuvakaappaustasi ja nauhoitustasi sekä viimeisimmät projektisi, pikkukuvina päiväotsikoiden alla.

Kuvakaappauksenkin kortissa on **Muokkaa**, jos haluat koristella kuvan julkaisua varten.
Se avaa kuvakaappauksen editoriin samalla ulkoasulla, jolla uudet nauhoituksesi alkavat.
Valitse esiasetus, taustakuva, marginaali, kulmat, varjo ja muoto: 16:9, 4:5, 1:1 tai 9:16.
”Automaattinen” ja 16:9 näyttävät leveän kuvakaappauksen kokonaan, ja muissa kolmessa sen sivut jäävät ulkopuolelle, ellet valitse kohdassa **Rajaa** vaihtoehtoa **Sovita**.
Piirrä siihen lisää nuolia, suorakulmioita ja tekstiä ja siirrä niitä, jotka piirsit jo kerroksessa.
**⌘C** kopioi kuvan, ja **⌘S** tallentaa sen työpöydälle kuvakaappauksen omassa koossa, pitkä sivu enintään 8000 px.
Raahaa mikä tahansa PNG Gripiin, niin voit tehdä sille saman.

## Valmiiksi viimeistelty
<!-- en polished-by-default 04945d09c95c -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/loupe-light.avif">
    <img src="../../../.github/readme/loupe.avif" width="100%" alt="Tulojen hallintapaneeli, taustakuvana musta silkki, jonka valo vaihtuu sinisestä oranssiin: luuppi seuraa kursoria MRR growth -käyrää pitkin ja suurentaa jokaisen päivän työkaluvihjeen, liukuu ylös lukuihin Net new MRR ja MRR ja suurentaa lopuksi Export CSV -napin, kun siihen vaihtuu teksti Exported.">
  </picture>
</p>

<p align="center">
  <sub>Luuppi suurentaa yhden kohdan ja pitää muun hallintapaneelin näkyvissä.</sub>
</p>

- **Automaattizoomaus.** Ota se käyttöön asetuksissa, niin klikkauksista ja kirjoittamisesta tulee zoomauksia.
  Siihen asti se on pois päältä: nauhoitus näkyy sellaisena kuin sen teit.
  Valitse tyyli: kuva siirtyy lähelle siihen, missä työskentelet, luuppi suurentaa sen ja kuva pysyy paikallaan, tai molemmat.
  Kun tyylinä on ”Kamera”, kuva pysyy zoomauksen ajan paikallaan, eikä yksittäinen klikkaus saa zoomausta.
  Valitse voimakkuus, ”Kevyt”, ”Sopiva” tai ”Vahva”, sen mukaan, kuinka isona haluat tekstin näkyvän videossa.
  Grip laskee syvyyden nauhoittamasi näytön koosta 13 pt:n tekstille, joka on Macin tavallinen koko.
  Jos siitä saa selvää muutenkin, kuten pienessä ikkunassa usein saa, zoomausta ei tule.
  Grip ei mittaa ohjelmasi tekstiä, joten jos sinun tekstisi on pienempää, lisää zoomaus editorissa painamalla `Z`.
  Jokainen zoomaus on aikajanalla tavallinen palkki, jota voit siirtää, ajoittaa uudelleen tai ottaa pois päältä.
  Valitse sulava liuku tai napakka liike, joka asettuu nopeasti.
- **Luuppi.** Suurenna yksi kohta ja pidä muu näyttö näkyvissä.
  Luuppi pysyy paikallaan siinä, missä työskentelet, tai seuraa kursoria käyrää tai tekstiriviä pitkin.
  Se taittaa valoa kuin oikea lasi ja muuttuu joustavaksi, kun haluat sen venyvän.
  Valitse sen koko, ja jokainen lisäämäsi zoomaus näyttää samalta kuin se, jonka viimeksi valitsit.
- **Teksti on terävää läheltäkin.** Teksti, johon zoomaat, pysyy terävänä sekä esikatselussa että viedyssä videossa, eikä sinun tarvitse kytkeä mitään päälle.
- **Kursori, jota on ilo katsoa.** Grip piirtää sen uudelleen tapahtumista: sulavana, jokaisessa klikkauksessa tarkasti kohdallaan, piilossa, kun se ei liiku, ja liikesumennuksen kanssa.
  Jokainen klikkaus kulkee pulssina itse näytön läpi, ja luuppi ja zoomaukset kuljettavat sitä mukanaan.
  Tai valitse valaistu aalto, pehmeä ympyrä tai kohdistusrengas, joka lukittuu klikkaukseen, ja sen lisäksi klikkausäänet, isompi koko tai ympyrä, joka näyttää kosketukselta.
- **Näppäimet näppäinkuvina.** Pikanäppäimet näkyvät macOS:n näppäinkuvina oman näppäimistösi mukaan.
  Kirjoittamasi kirjaimet eivät näy koskaan, eivätkä yhden kirjaimen pikanäppäimet.
  Pidä **⇧**, **⌥** tai **⌘** pohjassa, kun klikkaat, niin videossa näkyy sekin.
  Anna lupa ”System & App Protection Override”, jotta Grip kuulee näppäimesi: ilman sitä ei ole näppäinkuvia, eikä kirjoittaminen tuo zoomausta.
  Salasanakentät pysyvät yksityisinä.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/captions-light.avif">
    <img src="../../../.github/readme/captions.avif" width="100%" alt="Julkaisun tarkistuslista, jonka otsikko on Relay 2.0 launch: puheen tahdissa isossa tekstityksessä lukee sana kerrallaan ”Okay, launch day.”, ”Changelog, done.”, ”Demo video, done.” ja ”Pricing page, done.”, ja samalla listan kohdat kuitataan yksi toisensa jälkeen ja edistymispalkki täyttyy. Sitten tulee ”And…”, viimeinen kohta Go live kuitataan, ja tilaksi vaihtuu Live.">
  </picture>
</p>

<p align="center">
  <sub>Sana kerrallaan etenevä tekstitys kertoo tarinan ilman ääntäkin.</sub>
</p>

- **Tekstitys syntyy omalla Macillasi.** NVIDIA Parakeet v3 litteroi paikallisesti 25 eurooppalaista kieltä ja ajoittaa jokaisen sanan.
  Klikkaa editorin Tekstitys-välilehdellä **Litteroi**, niin tekstitys näkyy esikatselussa ja MP4:ssä.
  Valitse rivi tai sana kerrallaan, häivytettynä tai liu’utettuna.
  Litterointi-välilehtikin litteroi, mutta se ei laita tekstitystä päälle: sen tekee Tekstitys-välilehden **Näytä tekstitys**.
  Kielet ovat bulgaria, englanti, espanja, hollanti, italia, kreikka, kroaatti, latvia, liettua, malta, portugali, puola, ranska, romania, ruotsi, saksa, slovakki, sloveeni, suomi, tanska, tšekki, ukraina, unkari, venäjä ja viro.
- **Puheääni kuin studiosta.** DeepFilterNet3 vaimentaa taustamelun omalla Macillasi, de-esser pehmentää terävät s-äänteet, ja hidas tasaaja pitää hiljaisetkin lauseet kuuluvina.
  Puheesi soi tasolla -14 LUFS kuten muissakin nettivideoissa, ja limitteri pitää huolen, ettei mikään säröydy.
- **Siisti kuva, jos haluat.** Uusissa nauhoituksissa näyttö ulottuu reunasta reunaan.
  Valitse taustakuva, niin Grip lisää marginaalin, jotta taustakuva näkyy, ja yksi peruminen vie molemmat.
  Pyöristetyt kulmat ja pehmeän varjon saat vetämällä säädintä.

## Muokkaa videota kuin tekstiä
<!-- en edit-a-video-like-a-doc e6ce922e2919 -->

<p align="center">
  <img src="../../../.github/readme/editor.webp" width="100%" alt="Gripin editori: esikatselussa luuppi on Create project -napin päällä ja sen alla on tekstitys, litteroinnissa on kolme yliviivattua täytesanaa, ja aikajanalla näkyvät zoomaus ja luuppi klippien yläpuolella. Klipit on katkaistu kohdista, joista täytesanat leikattiin.">
</p>

- **Muokkaa suoraan litteroinnista.** Valitse sanoja ja paina Delete, niin ne lähtevät videostakin.
  Grip löytää täytesanat ja pitkät tauot: yksi klikkaus merkitsee ne kaikki, ja toinen leikkaa täytesanat pois tai lyhentää tauot.
  Yli 1 s:n tauko lyhenee 0,5 s:iin, ellet sen aikana klikkaa, paina näppäintä tai vieritä: silloin Grip jättää sen rauhaan.
  Täytesanoja ovat äännähdykset, kuten ”um” ja ”uh”, eivät koskaan oikeat sanat, kuten ”like”.
  Grip tuntee ne 14 kielellä 25:stä, eikä suomi ole niiden joukossa: englanti, espanja, hollanti, italia, portugali, puola, ranska, ruotsi, saksa, slovakki, tanska, tšekki, ukraina ja venäjä.
  Kaksoisklikkaa sanaa, jos haluat korjata sen tekstityksessä.
- **Aikajana, jota ohjaat näppäimistöltä.** `C` katkaisee, `X` poistaa ja sulkee aukon, `Z` lisää zoomauksen, ja `⌘K` avaa valikon, josta löydät jokaisen toiminnon.
  Kopioi, liitä, monista ja yhdistä klippejä, nollaa trimmaus tai palauta mitä tahansa, minkä leikkasit pois.
  Zoomaukset, kameran asettelut ja maskit ovat omilla raidoillaan videon yläpuolella, ja raita tulee näkyviin, kun siinä on jotain.
  Valitse raita, niin katkaiseminen ja poistaminen koskevat vain sitä ja muut raidat pysyvät ennallaan.
- **Klipit, joista näet, mitä niissä on.** Jokaisessa klipissä on kuvia sen sisällöstä.
  Vedä klippi uuteen paikkaan, niin sen zoomaukset ja tekstitys siirtyvät mukana.
- **Trimmaa ruudun tarkkuudella.** Vedä klipin reunaa, niin esikatselu näyttää juuri sen ruudun, ja luupin avulla siirryt ruudun kerrallaan.
- **Rajaa** nauhoitus siihen osaan, jolla on väliä, niin zoomaukset pysyvät rajauksen sisällä.
  Valitse rajausikkunassa muoto ja sitten **Täytä**, jos nauhoituksen pitää täyttää se, tai **Sovita**, jos koko nauhoituksen pitää mahtua sen sisään.
- **Nopeutta ilman pikkuoravia.** Mikä tahansa klippi 0.25× - 8×, eikä äänenkorkeus muutu.
- **Puhu kohta uudelleen selostuksella.** Paina `V` ja puhu videon päälle toistopaikasta alkaen, niin nauhoituksen mikrofoni mykistyy sen alta ja järjestelmän ääni jatkuu.
  Uusi puhe siistitään samalla tavalla, ja tekstitys näyttää, mitä sanoit.
- **Ääni ja kursori klippi kerrallaan.** Säädä mikrofoni ja järjestelmän ääni erikseen mykistetystä 200 prosenttiin, piilota kursori tai ota sen tasoitus pois yhdestä klipistä.
  Taustamusiikki soi muun äänen alla ja toistuu ilman taukoa.
- **Kameran asettelut.** Kuva kuvassa, koko näyttö, jaettu näyttö tai piilotettu, ja vaihdot ovat animoituja.
  Jaettu näyttö näyttää nauhoituksen kokonaan jokaisessa muodossa.
  Kun asettelu on kuva kuvassa tai kamera on piilotettu, muoto ratkaisee, kuinka paljon nauhoituksesta näkyy.
- **Maskit.** Sumenna tai pikselöi arkaluonteiset kohdat tai korosta se, millä on väliä.
  Kerrallaan näkyy yksi maski, ja se pysyy kohdassaan zoomauksissakin.
  Se ei seuraa vieritystä: kun sivu liikkuu, se, minkä peitit, voi liukua näkyviin maskin alta.
  Maski peittää kohdan videossa, jonka viet, ja projektissa säilyy se, mitä sen alla on.
- **Kokeile huoletta.** Raakanauhoituksesi ei muutu koskaan.
  Muokkaukset tallentuvat itsestään sitä mukaa kuin teet niitä, ja jokaisen voi perua.

## Tee siitä omannäköisesi
<!-- en make-it-yours 623d98ba0875 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/macbook-light.avif">
    <img src="../../../.github/readme/macbook.avif" width="100%" alt="Kalenteriohjelma MacBook-kehyksessä, taustakuvana musta silkki, jonka valo vaihtuu sinisestä oranssiin: kuva siirtyy lähemmäs, kun käyttäjä vetää kalenteriin uuden tapahtuman, kirjoittaa ”Design review”, lisää vieraaksi Maya Chenin, valitsee salvianvihreän värin ja tallentaa. Sitten kuva vetäytyy näyttämään koko läppärin, ja uusi tapahtuma on viikkonäkymässä.">
  </picture>
</p>

<p align="center">
  <sub>MacBook-kehys ja taustakuva, lisätty nauhoituksen jälkeen.</sub>
</p>

<p align="center">
  <img src="../../../.github/readme/wallpapers.webp" width="100%" alt="28 Gripin taustakuvaa ruudukossa: kirkkaita kevätdyynejä, lämpimiä dyynejä auringonlaskussa, vaaleanpunaisia ja violetteja laskoksia, kuumia värejä tummansinisellä, helmiäisen hohtoisia laskoksia, harmaata silkkiä mustalla sekä neonhehkua, neonjuovia ja neonrenkaita.">
</p>

- **166 taustakuvaa** 7 kokoelmassa: Kevät, Auringonlasku, Säihke, Energia, Helmiäinen, Keskiyö ja Neon.
  GPU piirtää niistä jokaisen livenä, joten se on terävä missä koossa ja muodossa tahansa.
  Tai käytä macOS:n taustakuvia, väriliukua, väriä tai mitä tahansa kuvaa, halutessasi sumennettuna.
  Lisää oma kuvasi kerran, niin se odottaa sinua jokaisessa projektissa.
- **Reunus** nauhoituksen ympärille, missä värissä tahansa.
- **Laitekehykset** MacBookille, iPhonelle ja iPadille.
- **Kaikki muodot:** 16:9, 9:16, 4:5, 1:1 tai oma.
  ”Automaattinen” antaa videolle nauhoituksen muodon, ja myös leveä muoto, kuten 16:9, näyttää nauhoituksen kokonaan.
  Jos valitset kuvasuhdevalikosta 1:1, 4:5 tai 9:16, leveä nauhoitus täyttää korkeuden: sivut jäävät ulkopuolelle, ja kuva seuraa kursoria.
  16:10-nauhoituksen leveydestä näkyy muodossa 1:1 noin 62 %, muodossa 4:5 noin 50 % ja muodossa 9:16 noin 35 %.
  Jos haluat valita itse, mikä osa näkyy, avaa **Rajaa**, valitse siellä muoto ja sitten **Täytä**: rajaamasi osa täyttää muodon ja pysyy paikallaan.
  Jos valitset siellä **Sovita**, koko nauhoitus on muodon sisällä taustan päällä, ja zoomaukset toimivat kuin leveässä videossa.
  Kuvasuhdevalikossa lukee silloin ”Sovita: 9:16”, ja kun valitset siitä valikosta muodon, nauhoitus täyttää taas korkeuden.
- **Kameran tyylit:** ympyrä, pyöristetty tai neliö, peilikuvana tai ilman, ja lisäksi taustan poisto, kasvojen seuranta ja kameran piilotus, kun et puhu.
  Säädä värit valmiilla värisävyllä tai omalla `.cube`-LUTilla.
- **Esiasetukset** tallentavat koko ulkoasun, myös kuvat ja valinnan **Sovita**, `.grippreset`-tiedostoon, jonka voi antaa muillekin.

## Vienti ja jakaminen
<!-- en export-and-share 2ffaf67b4c94 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/formats-light.avif">
    <img src="../../../.github/readme/formats.avif" width="100%" alt="Yksi chat-ohjelman nauhoitus kolmessa muodossa rinnakkain: 16:9 YouTubeen, 1:1 LinkedIniin ja 9:16 Reelsiin. Jokaisessa kuva pysyy siinä, missä tapahtuu, kun käyttäjä avaa ketjun, vastaa ”Safari + iOS look good. Ship it 🚀”, lähettää viestin näppäimillä ⌘↩︎ ja reagoi emojilla 🎉.">
  </picture>
</p>

<p align="center">
  <sub>Yksi nauhoitus, kolme muotoa.
  Neliö ja pystyvideo seuraavat kursoria, ja nauhoituksen sivut jäävät ulkopuolelle.</sub>
</p>

- **MP4** muodossa H.264 tai HEVC, tarkkuus 720p - 4K, 30 tai 60 fps.
  Macisi mediamoottori pakkaa sen B-ruutujen (B-frame) avulla suoraan GPU:lta, joten samaan kokoon mahtuu enemmän yksityiskohtia.
  Laadut suurimmasta tiedostosta pienimpään ovat ”Studio”, ”Some”, ”Verkko” ja ”Pieni”.
  Aluksi valittuna on ”Some”.
  Valitse kokoraja 5, 10, 15 tai 20 MB, niin Grip sovittaa tiedoston sen alle.
- **GIF**, jossa joka kohtauksella on oma väripaletti, joten värit eivät välky, ja lisäksi toistojen määrä ja samat kokorajat.
- **Tiedostoon, leikepöydälle tai linkiksi.** Viennit odottavat vuoroaan taustalla, kun jatkat muokkaamista, ja erävienti renderöi monta projektia kerralla.
- **Tekstitys** SRT- tai VTT-tiedostona, kohdallaan jokaisen leikkauksen ja nopeuden muutoksen läpi.
- **Linkit**, joissa on aikaleimatut kommentit ja katselukerrat, ja halutessasi yksityinen linkki.
  Projektin ensimmäinen linkki on julkinen, myös kortista tehty: kuka tahansa, jolla on linkki, voi katsoa videon.
  Jos haluat aloittaa yksityisellä, avaa editorissa **Jaa** ja valitse **Yksityinen linkki**, ennen kuin teet linkin.
  Sen jälkeen uusi videolinkki on yhtä yksityinen kuin uusin linkki, joka projektilla vielä on, myös kortista tehtynä tai agentin tekemänä, ellei agentti kerro, kumman se haluaa.
  Uusi projektilinkki seuraa samalla tavalla uusinta projektilinkkiä.
  Jos yhtään ei ole jäljellä tai uusimman linkin lähetys epäonnistui, ratkaisee se, mikä tuli viimeksi: linkki, jonka teit tai jota muutit, kumpaa lajia tahansa, tai valinta kohdassa **Näkyvyys**.
  Kun siis poistat yksityisen linkin, seuraava voi olla julkinen: avaa **Jaa** ja katso **Näkyvyys**, ennen kuin teet sen.
  Kun muutat linkin yksityiseksi, se saa uuden osoitteen ja vanha lakkaa toimimasta.
  Lähetys jatkuu, vaikka yhteys katkeaisi tai Grip käynnistyisi uudelleen.
  Voit jakaa myös koko muokattavan projektin: vastaanottaja avaa sen Gripissä yhdellä linkillä.
  Hän saa samalla raakanauhoituksen: sen, minkä leikkasit pois, sen, mitä on sumennuksen tai muun maskin alla, ja jokaisen näppäimen, jota painoit, paitsi salasanakentissä.

## Yksityinen alusta asti
<!-- en private-by-design 068e677670e3 -->

Nauhoitus, muokkaus, litterointi ja taustan poisto tapahtuvat kaikki omalla Macillasi.
Nauhoittamiseen ja muokkaamiseen et tarvitse tiliä, ja kun jaat linkin, kirjaudut kerran sisään osoitteessa bestboy.dev.
Kirjaudu sisään tai ulos klikkaamalla valikkorivin kuvaketta hiiren oikealla.
Mikään asetus ei ota jakamista pois käytöstä: video tai projekti lähtee verkkoon vain, kun sinä tai agentti jakaa sen.
Projektissa on enemmän kuin videossa näkyy, joten jaa video, jos raakanauhoituksen pitää jäädä sinulle.
Grip lähettää käyttötilastoja, esimerkiksi tiedon valmiista nauhoituksesta tai viennistä, mutta ei koskaan sitä, mitä nauhoitat.
Kun olet kirjautunut sisään, niiden mukana on tilisi, ja kun et ole, satunnainen tunniste, joka on tehty tälle asennukselle eikä liity koskaan sinuun tai tiliisi.
Niistä näkyy myös, minä päivinä käytät Gripiä ja mihin asti pääsit käyttöönotossa, jokainen vaihe kerran.
Käyttöönotto kertoo tämän, ja voit ottaa tilastot pois päältä asetuksissa: silloin lähtee yksi viimeinen luku ilman tunnistetta, ja asennuksen tunniste poistetaan.
Kun `DO_NOT_TRACK=1` on asetettu, Grip ei lähetä yhtäkään mutta tarkistaa silti päivitykset.
Kaatumisraportit jäävät levyllesi.
Grip käy verkossa näiden asioiden takia eikä minkään muun:

- **Päivitykset**, osoitteesta `github.com`: tarkistus, kun Grip avautuu ja noin 4 tunnin välein, ja sitten lataus.
  Tarkistuksen mukana on tälle asennukselle tehty satunnainen tunniste, eri kuin tilastoissa.
- **Käyttötilastot**, osoitteeseen `bestboy.dev`: ne, joista yllä kerrotaan, kunnes otat ne pois päältä.
- **Puhemalli**, osoitteesta `huggingface.co`: noin 670 MB, kerran, kun sinä tai agentti litteroi nauhoituksen ensimmäisen kerran.
- **Tilisi**, osoitteessa `bestboy.dev`: kun kirjaudut sisään tai ulos, ja aina, kun avaat nauhoituksen editorissa sisään kirjautuneena.
- **Linkit**, osoitteessa `bestboy.dev`: kun sinä tai agentti lähettää videon tai projektin, kun vaihdat, kuka saa katsoa, tai poistat linkin, ja kun avaat kohdan **Jaa**, joka hakee katselukerrat ja kommenttien määrän.
  Katkennut lähetys jatkuu, kun Grip avataan seuraavan kerran.
- **Linkin kommentit**, osoitteessa `bestboy.dev`: kun agentti lukee niitä tai vastaa niihin.
- **Jaettu projekti**, sen linkin osoitteesta: kun avaat linkin Gripissä.
- **Sivu, jonka agentti kuvaa**, osoitteesta, jonka agentti antaa: se latautuu kuten selaimessa, kaikki sisältö mukana.

Linkit, joita klikkaat, kuten tämä opas Ohje-valikossa, avautuvat selaimeesi.

Grip asuu valikkorivillä, ja jos se avautuu, kun kirjaudut Macille, se käynnistyy sinne kaikessa hiljaisuudessa.
Päivitykset latautuvat taustalla ja asentuvat, kun olet poissa koneelta, eivät koskaan kesken nauhoituksen tai viennin.

## Pikanäppäimet
<!-- en shortcuts 59ca4d416da8 -->

| Missä tahansa | |
| --- | --- |
| **Oma pikanäppäimesi** | Avaa kerroksen tai pysäyttää nauhoituksen (valitse se käyttöönotossa tai asetuksissa) |
| **⌥⇧⌘P** | Keskeyttää nauhoituksen ja jatkaa sitä |
| **⌥⇧⌘D** | Antaa piirtää näytölle nauhoituksen aikana |
| **⌥⇧⌘⌫** | Poistaa nauhoituksen, mutta kysyy ensin |
| **⌥⌘.** | Käynnistää tai pysäyttää puhujan muistiinpanot |

| Kerroksessa | |
| --- | --- |
| **↩︎** | Nauhoittaa alueen, ikkunan tai näytön; kun piirtotyökalu on valittuna, kopioi kuvakaappauksen |
| **Z** | Lähtölaskennan aikana: laittaa automaattizoomauksen päälle tai pois päältä |
| **⌘C** | Kopioi kuvakaappauksen |
| **A R P T B** | Nuoli, suorakulmio, kynä, teksti, pikselöinti |
| **Z** (pohjassa) | Kun säädät aluetta: luuppi alueen päällä |
| **⇧** (pohjassa) | Kulmassa: sama väli molemmilla puolilla |
| **Esc** | Sulkee kerroksen |

| Kun esität | |
| --- | --- |
| **1** / **2** / **3** | Jäädytetty näyttö / tyhjä taulu / livenäyttö |
| **A R P T B** / **E** | Nuoli, suorakulmio, kynä, teksti, pikselöinti / pyyhekumi |
| **V** | Osoitin: livenäytöllä hiiri ja näppäimet kuuluvat ohjelmillesi, kunnes klikkaat palkista työkalua |
| **⌘Z** | Peru |
| **Oma pikanäppäimesi** / **Esc** | Sulkee esityksen / sulkee senkin, paitsi livenäytöllä osoittimen kanssa |

| Editorissa | |
| --- | --- |
| **Space** | Toistaa ja keskeyttää |
| **C** tai **⌘B** | Katkaisee toistopaikan kohdalta |
| **Q** / **W** | Poistaa klipin alun toistopaikkaan asti / lopun toistopaikasta alkaen |
| **S** tai **⌥** pohjassa | Katkaisutyökalu |
| **X** | Poistaa ja sulkee aukon (ripple delete) |
| **Z** / **1**-**9**, **0** / **E** | Lisää zoomauksen / säätää sen tasoksi 1.5× - 6× / ottaa sen pois käytöstä tai takaisin käyttöön |
| **B** | Lisää sumennuksen |
| **L** / **M** | Lisää kameran asettelun / mykistää klipin |
| **V** | Nauhoittaa selostuksen ja pysäyttää sen |
| **← →** / **↑ ↓** | Siirtyy 0,5 s (1 s, kun **⇧** on pohjassa) / hyppää leikkauskohdasta toiseen |
| **Home** / **End** | Siirtyy alkuun / loppuun |
| **⌘C** / **⌘V** / **⌘D** | Kopioi / liittää toistopaikkaan / monistaa |
| **⌘X** / **⌘A** | Leikkaa valinnan, jotta voit liittää sen muualle / valitsee kaiken |
| **⌘Z** / **⇧⌘Z** | Peru / tee sittenkin |
| **⌘+** / **⌘-** / **⌘0** | Zoomaa aikajanaa lähemmäs / kauemmas / sovittaa koko videon aikajanalle |
| **⌘E** / **⇧⌘E** | Toistaa edellisen viennin tai avaa ensimmäisellä kerralla vientivalikon / avaa valikon |
| **⌘C** / **⌘S** | Kuvakaappaus: kopioi kuvan / tallentaa sen työpöydälle |
| **⌘O** / **⌘I** | Avaa projektin / tuo videon |
| **⇧⌘R** | Näyttää projektin Finderissa |
| **⌘,** | Avaa asetukset |
| **⌘K** | Komentovalikko, josta voit hakea minkä tahansa toiminnon |

| Rajausikkunassa | |
| --- | --- |
| **← → ↑ ↓** | Siirtää rajausta 1 px tai 10 px, kun **⇧** on pohjassa |
| **⇧** / **⌥** (pohjassa) | Kun muutat kokoa: säilyttää muodon / muuttaa kokoa keskeltä |
| **↩︎** / **Esc** | Rajaa / sulkee ikkunan eikä muuta mitään |

Ohjaa Gripiä Raycastista, Pikakomennoista tai skriptistä `grip://`-linkeillä:

```sh
open "grip://record?mode=area"   # opens the picker, and you start the recording; also display, window, device; no mode opens the last one
open "grip://stop"               # finishes the recording
open "grip://open?path=/Users/me/Movies/Demo.grip"
open "grip://open?url=https://bestboy.dev/v/x7Kq2mP9aB3c"   # a shared project
```

## Agentit
<!-- en agents d8ced593cb7e -->

Grip on MCP-palvelin: sen työkaluilla agenttiohjelmat voivat listata, leikata, nopeuttaa, zoomata, tekstittää, viedä ja jakaa projektejasi.
Kun projekti on auki editorissa, muokkaukset ilmestyvät siihen silmiesi edessä, ja voit perua ne kaikki kerralla.
Agentti lukee myös kommentit, joita tiimisi jättää linkkiin: jokaisesta se näkee hetken, kohdan videossa ja ruudun, jota kommentti koskee.
Se korjaa sen, mitä pyydettiin, vastaa jokaiseen ketjuun ja merkitsee sen ratkaistuksi.
Mikään työkalu ei poista mitään, vienti ei koskaan korvaa tiedostoa, ja jos agentti tarvitsee Gripiä, se käynnistää sen valikkoriville.

Lisää Grip Claude Codeen:

```sh
claude mcp add --scope user grip -- /Applications/Grip.app/Contents/Resources/grip-mcp
```

Claude Desktopia varten lisää se tiedostoon `~/Library/Application Support/Claude/claude_desktop_config.json`.
Sama JSON kelpaa Grok Buildille (aiemmin Cursor) tiedostossa `~/.cursor/mcp.json` ja Devin Desktopille (aiemmin Windsurf) tiedostossa `~/.config/devin/mcp_config.json`:

```json
{
  "mcpServers": {
    "grip": { "command": "/Applications/Grip.app/Contents/Resources/grip-mcp" }
  }
}
```

Komento ja JSON ovat myös asetusten Agentit-osiossa, kummankin vieressä ”Kopioi”-nappi.

Kun agentti on muuttanut verkkosovellusta, se voi kuvata muutoksen, eikä kenenkään tarvitse istua näppäimistön ääressä.
`record_demo` avaa sivun niin, ettei kukaan näe sitä, ja klikkaa, osoittaa, kirjoittaa, painaa näppäimiä, vierittää ja odottaa, ja kursori liikkuu kuin käsi ohjaisi sitä.
Tuloksena on tavallinen Grip-projekti, jossa on sulava kursori, klikkausefektit ja automaattizoomaus, jos se on asetuksissa päällä, sekä MP4, GIF, yksi ruutu jokaisesta vaiheesta ja linkki, jos pyydät.
Se, kuinka lähelle demo zoomaa, riippuu valitsemastasi voimakkuudesta ja sivun koosta.
Oletuskoossa 1440 × 900 ja ilman esiasetusta demo näkyy kokonaan, ilman zoomausta, sillä voimakkuus on aluksi ”Kevyt”.
”Sopiva” vie kuvan lähemmäs 1.3× ja ”Vahva” 1.65×.
Vaiheen `say` antaa sille nimen, ja siitä tulee linkkiin kappale.
Jos agentti saa aiemman demon linkin, uusi video on sen seuraava versio, joten pull requestissa tai chatissa, jossa linkki on, näkyy korjaus ilman uutta viestiä.
Tiedostot menevät kansioon, johon viimeksi veit videon, tai työpöydälle, jos et ole vielä vienyt mitään.
Niitä ei koske mikään kokoraja, eikä mitään muutakaan, mitä agentti vie, joten pitkän demon GIF voi olla yli 10 MB.
Demo ei tarvitse lupaa ”Näytön ja järjestelmän äänen tallennus”, ja jos jokin vaihe epäonnistuu, se kertoo, mikä ja miksi, eikä jätä jälkeensä mitään.

Jokainen työkalu toimii myös komentotulkista, skripteille ja agenteille, joilla ei ole MCP:tä:

```sh
grip=/Applications/Grip.app/Contents/Resources/grip
$grip                                  # list the tools
$grip list_projects
$grip record_demo '{"url": "http://localhost:5173", "steps": [
  {"type": "Ship it", "into": "#task", "say": "Add a task"},
  {"click": "text=Add task"},
  {"wait": "text=\"Ship it\""}]}'
```

Se tulostaa vastauksen ja sen datan JSONina, tallentaa kuvat väliaikaiseen kansioon ja tulostaa niiden polut, ja kun kutsu epäonnistuu, paluukoodi ei ole nolla.

Vienti, jakaminen, litterointi tai demo, joka kestää yli 45 s, vastaa siinä vaiheessa tilalla `running`, ja työ jatkuu taustalla.
`export_status` odottaa loput, kun annat sille tunnisteen vastauksesta, ja litteroinnissa kutsut uudelleen työkalua `transcribe_project`.

## Konepellin alla
<!-- en under-the-hood d93892bb5a14 -->

Grip nojaa kolmeen sääntöön, joiden ansiosta nauhoitusohjelmien tyypillisiä bugeja ei voi edes syntyä.

- **Raa’at lähteet, omat raidat.** Näyttö ilman kursoria, kamera, mikrofoni, järjestelmän ääni ja syötetapahtumat.
  Kursori piirretään uudelleen tapahtumista, ja siksi sen liikettä voi tasoittaa, sen voi piilottaa ja klikkauksiin voi lisätä efektejä.
- **Yksi aikakartta.** Jokainen zoomaus, tekstityksen sana ja näppäinpainallus on kiinni nauhoituksen omassa ajassa, ja sama kartta leikkauksista ja nopeuden muutoksista kertoo sen paikan valmiissa videossa.
  Tekstitys ja ääni pysyvät tahdissa satojen leikkausten jälkeenkin.
- **Puhdas renderöinti.** Hetken *t* ruutu on funktio projektista ja hetkestä *t*.
  Esikatselulla ja viennillä on yhteinen WebGPU-moottori ja yhteinen äänigraafi, joten vienti vastaa esikatselua ruutu ruudulta.

Tekniikka: ohjelma on tehty Electronilla ja Svelte 5:llä.
Rust-lisäosa (napi-rs, objc2) hoitaa ScreenCaptureKitin, AVFoundationin, CoreGraphicsin event tapit, Visionin ja pakkaamisen VideoToolboxilla.
WebGPU-kompositorin ruudut päätyvät VideoToolboxille poistumatta GPU:lta, WebCodecs purkaa videon, ja [mediabunny](https://github.com/Vanilagy/mediabunny) kokoaa valmiin tiedoston.

## Buildaa lähdekoodista
<!-- en build-from-source ad9e88e41a76 -->

Tarvitset Macin, jossa on Applen siru ja macOS 15 tai uudempi, sekä Node 24:n, Rustin ja Xcoden komentorivityökalut.

```sh
git clone https://github.com/bestboystudio/grip && cd grip
npm ci
npm run build:native   # the Rust addon
npm run dev            # the app, with hot reload
```

Etkö ehdi nauhoittaa? Tee 24 sekunnin demoprojekti (tarvitset ohjelman `ffmpeg`) ja avaa se:

```sh
npx electron scripts/fixture/make.ts
npm run dev -- --open ".context/fixtures/Demo #1 ✨ café.grip"
```

Aja testit ja tarkistukset komennoilla `npm test`, `npm run check` ja `cd native && cargo test`.
