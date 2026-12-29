# Gripi juhend
<!-- en grip-guide 2b4703a734f7 -->

<!-- languages -->
<p align="center">
  <a href="../../guide.md">🇺🇸&nbsp;English</a> ·
  <a href="../id/guide.md">🇮🇩&nbsp;Bahasa&nbsp;Indonesia</a> ·
  <a href="../cs/guide.md">🇨🇿&nbsp;Čeština</a> ·
  <a href="../da/guide.md">🇩🇰&nbsp;Dansk</a> ·
  <a href="../de/guide.md">🇩🇪&nbsp;Deutsch</a> ·
  <a href="guide.md">🇪🇪&nbsp;Eesti</a> ·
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
  <a href="../fi/guide.md">🇫🇮&nbsp;Suomi</a> ·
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
  <sub>See leht on tõlgitud automaatselt. Kas midagi kõlab imelikult? <a href="https://github.com/bestboystudio/grip/issues/new?template=translation.yml&language=et&where=guide">Anna meile teada</a></sub>
</p>
<!-- /languages -->

Kõik, mida Grip teeb, ühes failis: jäädvustamine, esitlemine, automaatne lihv, redaktor, kujundused, eksport, privaatsus, kiirklahvid, AI-agendid, see, kuidas Grip töötab, ja kuidas seda kompileerida.
Lühike versioon on [README](README.md).

## Jäädvusta ühe klahvivajutusega
<!-- en capture-in-one-keystroke 1779d456f672 -->

Vajuta oma kiirklahvi, kas või macOS-i ekraanipildi klahve, või klõpsa menüüriba ikoonil.
Ekraan külmub Gripi kihi all viimati kasutatud režiimis.
Lohista ala või klõpsa viimasel: selle piirjoon on alles.
Kopeeri see või lindista.
Enne kopeerimist saad joonistada otse külmutatud ekraanile.

Grip ootab menüüribal, nii et kiht on ees **8 ms** pärast kiirklahvi.
See on 12 korda kiirem kui kõige kiirem silmapilgutus (umbes 100 ms) ja 2 korda kiirem kui üks koolibri tiivalöök (umbes 20 ms) ning ühte rahulikku südamelööki (umbes 0,8 s) mahub see sada korda.
Külmutatud pilt tuleb umbes 100 ms hiljem: nii kaua läheb macOS-il, et ekraani pilt üle anda.

<p align="center">
  <img src="../../../.github/readme/capture.webp" width="100%" alt="Gripi jäädvustuskiht külmutatud ekraanil: veebirakenduses on valitud ala, kus punane ristkülik ümbritseb välja Project name, punane nool ja silt „Name it, then create“ näitavad nupule Create project, kollane pliiatsijoon tõmbab pealkirjale alla ja kaks projekti nime on pikseldatud. Ala kõrval on tööriistariba, kus on nool, ristkülik, pliiats, tekst, pikseldus ja kuus värvi, ning selle all riba, mis pakub nuppu Copy ⌘C.">
</p>

<p align="center">
  <sub>Üks klahvivajutus, paar märget ja ⌘C paneb pildi lõikelauale.</sub>
</p>

- **Lindista.** Vajuta **↩︎**: tuleb 3-2-1 loendus ja siis algab lindistus.
  Loendus näitab, kas automaatsuum on sees, ja **Z** vahetab seda.
  Allikanupp valib terve ekraani, ühe akna, ala või USB kaudu ühendatud iPhone’i või iPadi ja näitab sinu viimast valikut.
  Hoia iPhone’i või iPadi kogu lindistuse ajal sama pidi: kui pöörad seda poole pealt, on pilt sealt edasi külili.
  Kaameral, mikrofonil ja süsteemi helil on igaühel nupu kõrval oma ikoon.
  Süsteemi heli on kõik, mida su teised rakendused mängivad, nii et ka kõnes kostvad hääled on sees.
- **Või tee ekraanipilt.** **⌘C** kopeerib ala kohe.
  Seejärel ilmub ekraanile väike kaart, mille nupp **Salvesta töölauale** hoiab pildi failina alles.
  Kui valid ekraani või akna, kopeerib **⌘C** selle; aken tuleb üksi, läbipaistvate nurkadega.
  Siit kopeeritud või salvestatud ekraanipildil jäävad alles macOS-i Display P3 värvid.
  Videod tulevad sRGB-s ja samamoodi ekraanipilt, mida redaktoris kujundad.
- **Märgi enne ära.** Nool, ristkülik, pliiats ja tekst kuues värvis ning pikseldus, igaüks ühe klahvi peal (**A R P T B**).
  Pliiats tõmbab sujuva joone, mis peeneneb kiiruse või stiiluse surve järgi.
  Noole kõverdamiseks lohista selle keskel olevat punkti.
  Ristkülikut, teksti või pikseldatud kohta saad lohistades nihutada ja iga joone saab tagasi võtta.
  Kui tööriist on valitud, kopeerib ekraanipildi ka **↩︎**: siinsed joonistused lindistusse ei lähe.
- **Määra täpne suurus.** Lohista käepidemeid, trüki suurus, lukusta 16:9, 4:3, 1:1 või 9:16 või sea aken eelsätte suurusele.
  Ala suurus on pikslites.
  Akna eelsätted on punktides: 1280 × 720 tuleb Retina ekraanil välja 2560 × 1440 pikslina.
  Akna suuruse muutmiseks vajab Grip luba System & App Protection Override (enne versiooni macOS 27 on selle nimi Accessibility).
  macOS-i versioonides 27.0 kuni 27.2 on loa nimi „Device Control and Data Access“.
  Suuruse määramise ajal jagavad jooned ala kolmandikeks.
  Sinised jooned mõõdavad pikslites vahemaad lohistatavatest külgedest selleni, mis on ekraanil, ja **Shift** nurga lohistamisel teeb vahed mõlemal küljel võrdseks.
  Hoia all **Z** ja näed sihitavaid piksleid klaasist luubiga.
  Lükka ala vastu ekraani serva ja ekraan taandub, nii et ääres olev aken saab ekraanipildil veerise.
- **Tööriistariba, mis leiab su üles.** See järgneb osutile sellele ekraanile, kus sa töötad, ja kui sellele osutad, näitab iga nupp oma nime ja ka klahvi, kui tal see on.

### Lindistamise ajal
<!-- en while-you-record 3521b5cb3141 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/ink-light.avif">
    <img src="../../../.github/readme/ink.avif" width="100%" alt="Maandumislehe mustand mustast siidist taustapildil, mida valgustab sinisest oranžini ulatuv kuma: kui ⌥⇧⌘D on ilmunud klahvinuppudena, tõmbab punane joon ringi ümber pealkirjale „Get paid in days, not weeks.“, nool viib alla nupuni Start free trial ja joon tõmbab alla hinnale $24. Vaade suumib välja kogu lehele ja jooned hääbuvad.">
  </picture>
</p>

<p align="center">
  <sub>Lindistamise ajal joonistad ekraanile klahvidega ⌥⇧⌘D.
  Jooned hääbuvad ise.</sub>
</p>

- **Kaamera, mikrofon ja süsteemi heli ühel kellal**, nii et huuled ja hääl püsivad tunde sünkroonis.
- **Kaameramull** otse su kaamera all, nii et vaatad objektiivi.
  See muutub läbipaistvaks, kui sellele osutad, seda saab lohistada kuhu iganes ja videosse see ei jää: kaamerapildi koha valid töötlemise ajal.
- **Joonista ekraanile** klahvidega **⌥⇧⌘D**.
  Jooned hääbuvad ekraanil täpselt nii nagu videos.
- **Ettekandemärkmed** kerivas teleprompteris, mida näed ainult sina.
- **Grip ei tüki pildile.** Selle aknad ei satu kunagi lindistusse ja ka töölaua ikoonid saab peita.
  Mitme ekraani puhul avanevad lindistusnupud seal, kus oli tööriistariba, ja jäävad sinna, kuhu hiir ka ei läheks.
- **Pane pausile, jätka või kustuta** lindistus lindistusnuppudelt, menüüribalt või kiirklahviga.
  **Uuesti** on nupp lindistusnuppude seas.
  Nii uuesti alustamine kui ka kustutamine küsivad üle, enne kui lindistus kaob.
- **Hoiatused, millel on mõtet.** Grip annab teada, kui mikrofon vaikib või ühendus katkeb, enne kui lindistus läheb raisku.

### Esitle kõne ajal
<!-- en present-on-a-call 6384687dd0f2 -->

<p align="center">
  <img src="../../../.github/readme/present.webp" width="100%" alt="Grip esitleb jagatud ekraanil: tulude juhtpaneel on külmutatud esitlusriba all, millel on Capture, taustad Frozen, Blank ja Live, joonistusriistad, millest on valitud pliiats, kuus värvi, tagasivõtmine ja kustutamine. Punane joon piirab MRR-i kasvugraafiku hüppe ringiga, punane nool viib sinna sõnadelt „Launch day“ ja kollane joon tõmbab alla $84,210 MRR-ile.">
</p>

<p align="center">
  <sub>Esitle kõne ajal: ekraan külmub ja pliiats on valmis.</sub>
</p>

Jaga ekraani, vajuta oma kiirklahvi ja klõpsa tööriistaribal **Esitle**.
Osuti all olev ekraan külmub ja pliiats on valmis, nii et saad vaatajatele kohe joonistada.

- **Kolm tausta.** Joonista ekraanile sellisena, nagu see oli (**1**), tühjale tahvlile (**2**) või otsepildile (**3**).
  Igaüks hoiab oma joonistust ja oma tagasivõtmist ning üks sulab sujuvalt teiseks.
  Kui lähed otsepildilt tagasi külmutatud ekraanile, külmutab Grip ekraani sellisena, nagu see praegu on, ilma ühegi joonistuseta.
- **Ekraanipildi tööriistad.** Nool, ristkülik, pliiats ja tekst kuues värvis ning pikseldus (**A R P T B**), lisaks kustutuskumm (**E**), mis eemaldab iga kujundi, millest üle tõmbad.
  Pikseldus vajab enda all piksleid, nii et see töötab külmutatud ekraanil.
  **Kustuta kõik** koristab ühe korraga kõik ära ja tagasivõtmine toob need tagasi.
- **Otsepildil jääb juhtimine sinu kätte.** Sealsed jooned hääbuvad mõne sekundi pärast ise, nagu lindistuses.
  Vali osuti (**V**) ja su rakendused saavad riba all hiire ja klahvid tagasi.
  Siis vajutatud **P** läheb rakendusse, nii et uuesti joonistamiseks klõpsa ribal pliiatsit.
- **Riba, mida saab liigutada.** Lohista seda vasakus otsas olevast käepidemest.
  Iga ekraan jätab selle sinna, kuhu sa selle jätsid, ja kui lased selle lahti algse koha lähedal, läheb see sinna tagasi.
- **Tagasi jäädvustamise juurde.** Riba nupp **Jäädvusta** avab tööriistariba ning kiirklahv või riba sulgemisnupp sulgevad esitluse.
  Ka **Esc** sulgeb selle, välja arvatud siis, kui oled osutiga otsepildil: siis saab selle klahvi rakendus, nii et vali enne ribalt tööriist.

Kui teine rakendus jagab su ekraani, on tööriistariba nupul **Esitle** kirjas „Sinu ekraani jagatakse“.
Grip ei alusta esitlust kunagi ise: sina avasid selle, sina otsustad.
Sinu lindistustest hoiab Grip enda aknad väljas, aga esitlus on vaatamiseks, nii et ekraani jagav rakendus näitab seda.

### Jaga, enne kui hoog raugeb
<!-- en then-share-it-before-you-leave-the-flow 2f784d36f712 -->

Iga lindistus lõpeb väikese kaardiga:

- **Kopeeri** MP4, mis jääb alla 20 MB ja on kleepimiseks valmis.
  Et ära mahtuda, läheb pikem lindistus kõigepealt 30 fps peale ja siis väiksema pildi peale.
  Umbes 11 minutist pikem lai lindistus enam ära ei mahu ja Grip ütleb seda: kärbi seda või ekspordi ilma suurusepiiranguta.
- **GIF** alla 10 MB, GitHubi README-de ja piletite jaoks paraja suurusega.
- **Link** jagamislehele, mis töötab juba enne, kui üleslaadimine lõpeb.
- **Töötle** avab täisredaktori.

Kui **Kopeeri** või **GIF** on faili valmis teinud, lohista eelvaade teise rakendusse ja fail jõuab sinna.
Ekraanipilti saab lohistada kohe.
Menüüriba **Viimatised** avab uuesti su sada viimast ekraanipilti ja lindistust ning hiljutised projektid, pisipiltidega ja kuupäeva järgi rühmitatult.

Ekraanipildi kaardil on samuti **Töötle**, et pilt postituse jaoks ilusaks teha.
See avab ekraanipildi redaktoris sama kujundusega, millega uued lindistused alustavad.
Vali eelsäte, taustapilt, veeris, nurgad, vari ja kuju: 16:9, 4:5, 1:1 või 9:16.
„Automaatne“ ja 16:9 näitavad laia ekraanipilti tervikuna ning ülejäänud kolmes jäävad selle küljed välja, kui sa ei vali aknas **Kadreeri** valikut **Mahuta**.
Joonista sinna veel nooli, ristkülikuid ja teksti ning nihuta neid, mille valikuvaates joonistasid.
**⌘C** kopeerib pildi ja **⌘S** salvestab selle töölauale ekraanipildi enda suuruses, pikem külg kuni 8000 px.
Sama saad teha, kui lohistad mõne PNG Gripi peale.

## Kohe viimistletud
<!-- en polished-by-default 04945d09c95c -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/loupe-light.avif">
    <img src="../../../.github/readme/loupe.avif" width="100%" alt="Tulude juhtpaneel mustast siidist taustapildil, mida valgustab sinisest oranžini ulatuv kuma: klaasist luup järgib kursorit mööda MRR-i kasvugraafikut ja suurendab iga päeva kohtspikrit, liugleb üles näitajate Net new MRR ja MRR juurde ning suurendab siis nuppu Export CSV, kui sellest saab Exported.">
  </picture>
</p>

<p align="center">
  <sub>Klaasist luup suurendab ühte kohta ja hoiab ülejäänud juhtpaneeli näha.</sub>
</p>

- **Automaatsuum.** Lülita see seadetes sisse ja klõpsudest ning tippimisest saavad suumid.
  See on väljas, kuni sa selle sisse lülitad: lindistus mängib nii, nagu sa selle tegid.
  Vali stiil: kogu pilt liigub su töö juurde, klaasist luup suurendab seda, samal ajal kui pilt püsib paigal, või mõlemad.
  Stiilis „Kogu pilt“ püsib vaade suumi sees paigal ja üksik klõps suumi ei saa.
  Vali tugevus („Kerge“, „Tasakaalus“ või „Lähedal“) selle järgi, kui suur peab tekst videos paistma.
  Grip arvutab suumi sügavuse lindistatava ekraani suuruse järgi 13 pt teksti jaoks, mis on Maci tavaline suurus.
  Kui see on juba hästi loetav, nagu väikeses aknas sageli on, siis suumi ei tule.
  Grip ei mõõda sinu rakenduse teksti.
  Kui see on sul väiksem, vajuta redaktoris `Z` ja lisa suum.
  Iga suum on tavaline element ajajoonel, mida saad nihutada, ümber ajastada või välja lülitada.
  Vali sujuv liuglemine või nobe liikumine, mis jõuab kiiresti paigale.
- **Klaasist luup.** Suurenda ühte kohta ja hoia ülejäänud ekraan näha.
  Luup püsib su töö juures paigal või järgib kursorit mööda graafikut või tekstirida.
  See murrab valgust nagu päris klaas ja muutub elastseks, kui tahad, et see veniks.
  Vali selle suurus ja iga lisatud suum jätab alles viimati valitud välimuse.
- **Terav tekst ka lähivaates.** Tekst, millele suumid, püsib terav nii eelvaates kui ka ekspordis, ilma et peaksid midagi sisse lülitama.
- **Kursor, mida tasub jälgida.** Sündmuste järgi uuesti joonistatud: silutud, läbib täpselt iga klõpsu, jõude olles peidus, liikumishäguga.
  Iga klõps paisub läbi ekraani enda ning luup ja suumid kannavad selle kaasa.
  Või vali helendav laine, pehme ring või fookusring, mis klõpsule lukustub, lisaks klõpsude helid, suurem kursor või puutestiilis ring.
- **Klahvivajutused klahvinuppudena.** Kiirklahvid ilmuvad macOS-i klahvinuppudena sinu enda klaviatuuripaigutuses.
  Trükitud tähti ei näidata kunagi ja ühetähelisi kiirklahve samuti mitte.
  Hoia klõpsamise ajal all **⇧**, **⌥** või **⌘** ja videos näeb ka seda.
  Anna luba System & App Protection Override, et Grip kuuleks su klahve: ilma selleta klahvinuppe pole ja tippimine ei too suumi.
  Parooliväljad jäävad privaatseks.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/captions-light.avif">
    <img src="../../../.github/readme/captions.avif" width="100%" alt="Väljalaske kontrollnimekiri pealkirjaga Relay 2.0 launch: hääl jutustab ja suured sõna haaval ilmuvad subtiitrid näitavad „Okay, launch day.“, „Changelog, done.“, „Demo video, done.“ ja „Pricing page, done.“, samal ajal kui iga punkt saab linnukese ja edenemisriba täitub. Siis tuleb „And…“, viimane punkt Go live märgitakse ja olekuks saab Live.">
  </picture>
</p>

<p align="center">
  <sub>Sõna haaval ilmuvad subtiitrid jutustavad loo ka ilma helita.</sub>
</p>

- **Subtiitrid valmivad sinu Macis.** NVIDIA Parakeet v3 transkribeerib 25 Euroopa keelt otse Macis ja ajastab iga sõna.
  Vajuta redaktoris vahekaardil Subtiitrid **Transkribeeri** ja subtiitrid ilmuvad eelvaates ning MP4-s.
  Vali rida või sõna korraga, sisse hajudes või libisedes.
  Ka vahekaart Transkriptsioon transkribeerib, aga ei lülita subtiitreid sisse: seda teeb **Kuva subtiitrid** vahekaardil Subtiitrid.
  Need 25 keelt on bulgaaria, horvaadi, tšehhi, taani, hollandi, inglise, eesti, soome, prantsuse, saksa, kreeka, ungari, itaalia, läti, leedu, malta, poola, portugali, rumeenia, vene, slovaki, sloveeni, hispaania, rootsi ja ukraina keel.
- **Hääl nagu stuudiost.** DeepFilterNet3 vähendab sinu Macis taustamüra, de-esser pehmendab teravaid S-häälikuid ja aeglane tasandaja hoiab vaiksed laused kuuldaval.
  Su hääl kõlab -14 LUFS juures nagu veebivideotes ja piiraja (limiter) hoolitseb, et valjud kohad ei ragiseks.
- **Puhas pilt, sinu valik.** Uued lindistused näitavad ekraani servast servani.
  Vali taustapilt ja Grip lisab veerise, et see näha oleks.
  Üks tagasivõtmine eemaldab mõlemad.
  Ümarad nurgad ja pehme vari on ühe liuguri kaugusel.

## Töötle videot nagu dokumenti
<!-- en edit-a-video-like-a-doc e6ce922e2919 -->

<p align="center">
  <img src="../../../.github/readme/editor.webp" width="100%" alt="Gripi redaktor: eelvaates on klaasist luup nupu Create project kohal ja selle all subtiiter, transkriptsiooni paneelil on kolm parasiitsõna läbi kriipsutatud ning ajajoonel on suum ja luup klippide kohal, mis on poolitatud sealt, kust parasiitsõnad välja lõigati.">
</p>

- **Töötlemine transkriptsiooni kaudu.** Vali sõnad, vajuta Delete ja video läheb kaasa.
  Grip leiab parasiitsõnad ja pikad pausid: üks klõps märgib need kõik ära ja teine lõikab parasiitsõnad välja või lühendab pause.
  Üle 1 s pikkune paus kahaneb 0,5 sekundile, välja arvatud siis, kui selle sees on klõps, klahvivajutus või kerimine: siis jätab Grip selle rahule.
  Parasiitsõnad on häälitsused nagu „um“ ja „uh“, mitte kunagi päris sõnad nagu „like“.
  Grip tunneb neid 25 keelest 14-s: tšehhi, taani, hollandi, inglise, prantsuse, saksa, itaalia, poola, portugali, vene, slovaki, hispaania, rootsi ja ukraina keeles.
  Eesti keelt nende hulgas pole, nii et eestikeelsed lõikad transkriptsioonist ise välja.
  Subtiitrisõna parandamiseks tee sellel topeltklõps.
- **Klaviatuurile loodud ajajoon.** `C` lõikab, `X` kustutab ja sulgeb lünga (ripple delete), `Z` lisab suumi ja `⌘K` viib iga tegevuseni.
  Kopeeri, kleebi, dubleeri ja ühenda klippe, lähtesta kärpimine või too tagasi kõik, mille välja lõikasid.
  Suumid, kaamera paigutused ja maskid on video kohal oma radadel ja rada ilmub siis, kui sellel on midagi.
  Vali rada ning lõiked ja kustutused puudutavad ainult seda, teised rajad jäävad puutumata.
- **Klipid, mille sisse näed.** Igal klipil on pildid sellest, mis seal sees on.
  Lohista klipp uude kohta ja selle suumid ning subtiitrid lähevad kaasa.
- **Kärbi kaadri täpsusega.** Lohista klipi serva ja eelvaade näitab seda kaadrit.
  Kärpimisluubiga saad liikuda kaaderhaaval.
- **Kadreeri** lindistusest välja see osa, mis loeb, ja suumid sihivad kadreeringu sisse.
  Aknas „Kadreeri“ vali kuju, seejärel **Täida**, et lindistus täidaks selle, või **Mahuta**, et kogu lindistus selle sisse jääks.
- **Kiirus ilma oravahäälteta.** Mis tahes klipp kiirusel 0.25× kuni 8× ja helikõrgus säilib.
- **Tee repliik pealelugemisega uuesti.** Vajuta `V` ja räägi video peale alates esituskohast: lindistuse mikrofon on selle all vaigistatud, süsteemi heli aga mängib edasi.
  Uus hääl saab sama puhastuse ja subtiitrid näitavad, mida sa ütlesid.
- **Heli ja kursor klipi kaupa.** Sea mikrofoni ja süsteemi heli tugevus eraldi, vaigistatust kuni 200%-ni, peida kursor või lülita ühes klipis sujuv kursor välja.
  Taustamuusika rada on kogu heli all ja kordub ilma pausita.
- **Kaamera paigutused.** Pilt pildis, täisekraan, poolitatud ekraan või peidus, animeeritud üleminekutega.
  Poolitatud ekraan näitab kogu lindistust igas vormingus.
  Kui kaamera on „pilt pildis“ või peidus, otsustab vorming, kui palju lindistusest näha on.
- **Maskid.** Hägusta või pikselda kõik tundlik või tõsta esile oluline.
  Korraga on näha üks mask ja suumi ajal püsib see oma kohal.
  Kerimist see ei järgi: kui leht liigub, võib kaetud koht selle alt välja libiseda.
  Mask katab eksporditud video, projekt aga hoiab alles selle, mis maski all on.
- **Vaikimisi turvaline.** Sinu toores lindistus ei muutu kunagi.
  Muudatused salvestatakse töö käigus automaatselt ja igaüht saab tagasi võtta.

## Tee see enda omaks
<!-- en make-it-yours 623d98ba0875 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/macbook-light.avif">
    <img src="../../../.github/readme/macbook.avif" width="100%" alt="Kalendrirakendus MacBooki raamis mustast siidist taustapildil, mida valgustab sinisest oranžini ulatuv kuma: vaade läheb lähemale, kui kasutaja lohistab uue sündmuse, kirjutab „Design review“, lisab külaliseks Maya Cheni, valib salveirohelise värvi ja salvestab, ning tõmbub siis tagasi kogu sülearvutile, kus uus sündmus on nädalas olemas.">
  </picture>
</p>

<p align="center">
  <sub>MacBooki raam ja taustapilt, mis on lisatud pärast lindistamist.</sub>
</p>

<p align="center">
  <img src="../../../.github/readme/wallpapers.webp" width="100%" alt="28 Gripi taustapildi ruudustik: erksad kevadised luited, soojad päikeseloojangu luited, roosad ja violetsed voldid, kuumad värvid tumesinisel, pärlmutrised voldid, hall siid mustal ning neoonkumad, viirud ja rõngad.">
</p>

- **166 taustapilti** 7 kogus: Kevad, Päikeseloojang, Särav, Energia, Sillerdav, Kesköö ja Neoon.
  Igaüht joonistab GPU reaalajas, nii et see püsib terav igas suuruses ja igas vormingus.
  Või kasuta oma macOS-i taustapilte, gradienti, värvi või mis tahes pilti, soovi korral hägustatult.
  Lisa oma pilt korra ja see ootab sind igas projektis.
- **Ääris** lindistuse ümber, mis tahes värvi.
- **Seadme raamid** MacBookile, iPhone’ile ja iPadile.
- **Kõik vormingud:** 16:9, 9:16, 4:5, 1:1 või oma.
  „Automaatne“ annab videole lindistuse kuju ja lai vorming, näiteks 16:9, näitab samuti kogu lindistust.
  Vali vormingumenüüst 1:1, 4:5 või 9:16 ja lai lindistus täidab kõrguse: küljed jäävad pildist välja ja vaade järgib kursorit.
  16:10 lindistuse laiusest on 1:1 vormingus näha umbes 62%, 4:5 puhul 50% ja 9:16 puhul 35%.
  Kui tahad valida, milline osa näha jääb, ava **Kadreeri**, vali seal kuju ja siis **Täida**: sinu valitud osa täidab kuju ja püsib paigal.
  Vali seal **Mahuta** ja kogu lindistus jääb kuju sisse tausta peale ning suumid töötavad nagu laias videos.
  Vormingumenüüs on siis kirjas „Mahuta 9:16“ ja sealt valitud vorming täidab jälle kõrguse.
- **Kaamera stiilid:** ring, ümarate nurkadega või ruut, peegeldatult või mitte, koos tausta eemaldamise, näo jälgimise ja vaikimise ajal peitmisega.
  Värvi saab anda sisseehitatud kujunduse või oma `.cube` LUT-iga.
- **Eelsätted** salvestavad terve kujunduse teisaldatavasse `.grippreset`-faili, koos piltide ja valikuga **Mahuta**.

## Eksport ja jagamine
<!-- en export-and-share 2ffaf67b4c94 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/formats-light.avif">
    <img src="../../../.github/readme/formats.avif" width="100%" alt="Üks vestluse lindistus, mis on eksporditud kolmel viisil ja mängib kõrvuti: 16:9 YouTube’ile, 1:1 LinkedInile ja 9:16 Reelsile. Igaühes püsib vaade tööl, kui kasutaja avab lõime, vastab „Safari + iOS look good. Ship it 🚀“, saadab selle klahvidega ⌘↩︎ ja reageerib emojiga 🎉.">
  </picture>
</p>

<p align="center">
  <sub>Üks lindistus, kolm vormingut.
  Ruudukujuline ja püstine järgivad kursorit ning lindistuse küljed jäävad välja.</sub>
</p>

- **MP4** kodekiga H.264 või HEVC, 720p kuni 4K, 30 või 60 fps.
  Sinu Maci meediamootor kodeerib selle B-kaadritega (B-frame) otse GPU-st, nii et sama suuruse juures jääb alles rohkem detaile.
  Kvaliteedid suurimast failist väikseimani on Stuudio, Sotsiaalmeedia, Veeb ja Väike.
  Alguses on valitud Sotsiaalmeedia.
  Vali suurusepiirang 5, 10, 15 või 20 MB ja Grip mahutab faili selle alla.
- **GIF** stseenipõhiste palettidega, et värvid ei väreleks, lisaks korduste arv ja samad suurusepiirangud.
- **Faili, lõikelauale või lingile.** Ekspordid ootavad taustal järjekorras, kuni sa edasi töötled, ja hulgieksport renderdab mitu projekti ühe korraga.
- **Subtiitrid** SRT- või VTT-failina, mis püsivad paigas iga lõike ja kiirusemuutuse juures.
- **Jagamislingid** ajatemplitega kommentaaride, privaatsete linkide ja vaatamiste arvuga.
  Projekti esimene link on avalik, ka kaardilt tehtud: igaüks, kellel see on, saab vaadata.
  Kui tahad alustada privaatsega, vali enne lingi tegemist redaktoris nupu **Jaga** alt **Privaatne link**.
  Edaspidi on uus videolink sama privaatne kui projekti uusim allesolev link, ka kaardilt tehes või agendi puhul, kes ei ütle, kumba ta tahab.
  Uus projektilink järgib samamoodi uusimat projektilinki.
  Kui ühtegi linki pole alles või uusima lingi üleslaadimine ebaõnnestus, lähtub Grip viimasena tehtust: sinu loodud või muudetud lingist, ükskõik kumba liiki, või valikust menüüs **Nähtavus**.
  Nii võib pärast privaatse lingi kustutamist järgmine olla avalik: vaata enne lingi tegemist nupu **Jaga** alt **Nähtavus** üle.
  Privaatseks muudetud link saab uue aadressi ja vana lakkab töötamast.
  Üleslaadimine jätkub pärast ühenduse katkemist või taaskäivitust.
  Jagada saab ka kogu muudetavat projekti: teine pool avab selle Gripis ühe lingiga.
  Koos sellega saab ta ka toore lindistuse: selle, mis sa välja lõikasid, selle, mis on hägususe või muu maski all, ja iga trükitud klahvi, välja arvatud parooliväljadel trükitud.

## Privaatne juba ülesehituselt
<!-- en private-by-design 068e677670e3 -->

Lindistamine, töötlemine, transkribeerimine ja tausta eemaldamine käivad kõik sinu Macis.
Lindistamiseks ja töötlemiseks pole kontot vaja; lingi jagamiseks logid korra sisse aadressil bestboy.dev.
Sisse- ja väljalogimiseks paremklõpsa menüüriba ikoonil.
Ükski seade ei lülita jagamist välja: video või projekt läheb üles ainult siis, kui sina või agent seda jagab.
Projektis on rohkem, kui videos näha, nii et kui toores lindistus peab sulle jääma, jaga videot.
Grip saadab kasutusstatistikat, näiteks valminud lindistuse või ekspordi kohta, aga mitte kunagi seda, mida lindistad.
Kui oled sisse logitud, käib statistikaga kaasas sinu konto; välja logituna käib kaasas selle paigalduse jaoks tehtud juhuslik ID, mida ei seota kunagi sinu ega sinu kontoga.
Statistika loeb ka päevi, mil Gripi kasutad, ja seadistussamme, milleni jõuad, iga sammu ühe korra.
Sellest räägib Grip juba esmasel seadistamisel ja statistika saad seadetes välja lülitada; siis läheb teele veel üks viimane teade ilma ID-ta ja paigalduse ID kustutatakse.
Kui `DO_NOT_TRACK=1` on seatud, ei saada Grip midagi, aga uuendusi otsib ikka.
Krahhiaruanded jäävad sinu kettale.
Grip läheb võrku ainult nende asjade pärast ja ei millegi muu pärast:

- **Uuendused** aadressilt `github.com`: kontroll Gripi avamisel ja umbes iga 4 tunni järel, seejärel allalaadimine.
  Kontrolliga läheb kaasa selle paigalduse jaoks tehtud juhuslik ID, mis ei ole sama, mis statistikas.
- **Kasutusstatistika** aadressile `bestboy.dev`: see, millest eespool juttu, kuni sa selle välja lülitad.
- **Kõnemudel** aadressilt `huggingface.co`: umbes 670 MB, ühe korra, kui sina või agent esimest korda lindistust transkribeerib.
- **Sinu konto** aadressil `bestboy.dev`: kui logid sisse või välja ning sisse logituna iga kord, kui avad redaktoris lindistuse.
- **Jagamislingid** aadressil `bestboy.dev`: kui sina või agent laadib üles video või projekti, kui muudad, kes saab vaadata, või kustutad lingi ja kui avad **Jaga**, mis loeb vaatamiste ja kommentaaride arvu.
  Katkenud üleslaadimine jätkub järgmisel korral, kui Grip avaneb.
- **Lingi kommentaarid** aadressil `bestboy.dev`: kui agent neid loeb või neile vastab.
- **Jagatud projekt** lingis olevalt aadressilt: kui avad selle lingi Gripis.
- **Leht, mida agent filmib**, agendi antud aadressilt: see laaditakse nagu brauseris, koos kõigega, mis seal on.

Lingid, millel klõpsad, näiteks see juhend menüüs „Abi“, avanevad sinu brauseris.

Grip elab menüüribal ja sisselogimisel käivitudes alustab seal vaikselt.
Uuendused laaditakse alla taustal ja paigaldatakse siis, kui sind pole arvuti juures, mitte kunagi lindistamise ega eksportimise ajal.

## Kiirklahvid
<!-- en shortcuts 59ca4d416da8 -->

| Igal pool | |
| --- | --- |
| **Sinu kiirklahv** | Jäädvustamine: ava valikuvaade või lõpeta lindistus (määrad esmasel seadistamisel või seadetes) |
| **⌥⇧⌘P** | Pane pausile või jätka |
| **⌥⇧⌘D** | Joonista lindistamise ajal ekraanile |
| **⌥⇧⌘⌫** | Kustuta lindistus; enne küsitakse üle |
| **⌥⌘.** | Käivita või peata ettekandemärkmete teleprompter |

| Valikuvaates | |
| --- | --- |
| **↩︎** | Lindista ala, aken või ekraan; kui joonistusriist on valitud, kopeeri ekraanipilt |
| **Z** | Loenduse ajal: lülita automaatsuum sisse või välja |
| **⌘C** | Kopeeri ekraanipilt |
| **A R P T B** | Nool, ristkülik, pliiats, tekst, pikseldus |
| **Z** (hoia all) | Ala mõõtmise ajal: klaasist luup selle kohal |
| **⇧** (hoia all) | Nurga lohistamisel: võrdne vahe mõlemal küljel |
| **Esc** | Sulge valikuvaade |

| Esitlemise ajal | |
| --- | --- |
| **1** / **2** / **3** | Külmutatud ekraan / tühi tahvel / otsepilt |
| **A R P T B** / **E** | Nool, ristkülik, pliiats, tekst, pikseldus / kustutuskumm |
| **V** | Osuti: otsepildil saavad rakendused hiire ja klahvid, kuni klõpsad ribal mõnd tööriista |
| **⌘Z** | Võta tagasi |
| **Sinu kiirklahv** / **Esc** | Sulge esitlus / sulge see samuti, välja arvatud osutiga otsepildil |

| Redaktoris | |
| --- | --- |
| **Space** | Esita või pane pausile |
| **C** või **⌘B** | Lõika esituskohast |
| **Q** / **W** | Kustuta klipi algus kuni esituskohani / lõpp alates esituskohast |
| **S** või hoia all **⌥** | Lõikamistööriist |
| **X** | Lüngata kustutamine |
| **Z** / **1**-**9**, **0** / **E** | Lisa suum / sea selle tase 1.5× kuni 6× / lülita see sisse või välja |
| **B** | Lisa hägusus |
| **L** / **M** | Lisa kaamera paigutus / vaigista klipp |
| **V** | Lindista pealelugemine ja lõpeta see |
| **← →** / **↑ ↓** | Samm 0,5 s (klahviga **⇧** 1 s) / hüpe lõigete vahel |
| **Home** / **End** | Mine algusse / lõppu |
| **⌘C** / **⌘V** / **⌘D** | Kopeeri / kleebi esituskohta / dubleeri |
| **⌘X** / **⌘A** | Lõika valik, et see mujale kleepida / vali kõik |
| **⌘Z** / **⇧⌘Z** | Võta tagasi / tee uuesti |
| **⌘+** / **⌘-** / **⌘0** | Suumi ajajoont sisse / välja / mahuta see tervikuna |
| **⌘E** / **⇧⌘E** | Korda viimast eksporti, esimesel korral ava ekspordimenüü / ava menüü |
| **⌘C** / **⌘S** | Ekraanipilt: kopeeri pilt / salvesta see töölauale |
| **⌘O** / **⌘I** | Ava projekt / impordi video |
| **⇧⌘R** | Kuva projekt Finderis |
| **⌘,** | Ava seaded |
| **⌘K** | Käsumenüü: kõik tegevused, otsinguga |

| Kadreerimisaknas | |
| --- | --- |
| **← → ↑ ↓** | Nihuta kadreeringut 1 px võrra, klahviga **⇧** 10 px võrra |
| **⇧** / **⌥** (hoia all) | Suuruse muutmise ajal: säilita kuju / muuda suurust keskelt |
| **↩︎** / **Esc** | Kadreeri / sulge midagi muutmata |

Juhi Gripi Raycastist, Shortcutsist või skriptist `grip://`-linkidega:

```sh
open "grip://record?mode=area"   # opens the picker, and you start the recording; also display, window, device; no mode opens the last one
open "grip://stop"               # finishes the recording
open "grip://open?path=/Users/me/Movies/Demo.grip"
open "grip://open?url=https://bestboy.dev/v/x7Kq2mP9aB3c"   # a shared project
```

## Agendid
<!-- en agents d8ced593cb7e -->

Grip on MCP-server: agendirakendused saavad selle tööriistadega sinu projekte loetleda, lõigata, kiirendada, suumida, subtitreerida, eksportida ja jagada.
Redaktoris avatud projekti muudatused ilmuvad sinna su silme all, ühe sammuna, mille saad tagasi võtta.
Agent loeb ka kommentaare, mille tiimikaaslased jagamislingile jätavad, igaüht video oma hetkel ja kohas, koos sealse kaadriga.
Ta parandab, mida paluti, vastab siis igas lõimes ja märgib lõime lahendatuks.
Ükski tööriist midagi ei kustuta, eksport ei kirjuta kunagi faili üle ja Gripi vajav agent käivitab selle menüüribal.

Lisa Grip Claude Code’i:

```sh
claude mcp add --scope user grip -- /Applications/Grip.app/Contents/Resources/grip-mcp
```

Claude Desktopi jaoks lisa see faili `~/Library/Application Support/Claude/claude_desktop_config.json`.
Grok Build (varem Cursor) võtab sama JSON-i failist `~/.cursor/mcp.json` ja Devin Desktop (varem Windsurf) failist `~/.config/devin/mcp_config.json`:

```json
{
  "mcpServers": {
    "grip": { "command": "/Applications/Grip.app/Contents/Resources/grip-mcp" }
  }
}
```

Seadetes on jaotises Agendid käsk ja JSON ning nupud „Kopeeri“.

Veebirakendust muutnud agent saab muudatuse filmida, ilma et keegi klaviatuuri taga istuks.
`record_demo` avab lehe nii, et keegi seda ei näe, ning klõpsab, viib osuti elementide kohale, trükib, vajutab klahve, kerib ja ootab; osuti liigub nagu käe all.
Tulemus on tavaline Gripi projekt sujuva kursori, klõpsuefektide ja automaatsuumiga, kui see on seadetes sees, lisaks MP4, GIF, üks kaader iga sammu kohta ja soovi korral jagamislink.
Kui lähedale see suumib, sõltub valitud tugevusest ja lehe suurusest.
Vaikimisi suurusega 1440 × 900 ja ilma eelsätteta mängib algne tugevus „Kerge“ demo laialt, ilma suumita.
„Tasakaalus“ suumib 1.3× peale ja „Lähedal“ 1.65× peale.
Sammu `say` annab sammule sildi ja sellest saab lingi peatükk.
Kui annad varasema demo lingi, saab uuest videost selle järgmine versioon, nii et pull request või vestlus, kus link on, näitab parandust ilma uue postituseta.
Failid lähevad viimase ekspordi kausta või, kui seda veel pole, töölauale.
Suurusepiirang ei kehti neile ega ühelegi teisele agendi ekspordile, nii et pika demo GIF võib minna üle 10 MB.
Luba Screen & System Audio Recording pole vaja ning ebaõnnestunud samm ütleb, mis juhtus ja miks, ja midagi alles ei jää.

Iga tööriist töötab ka käsurealt, skriptide ja MCP toeta agentide jaoks:

```sh
grip=/Applications/Grip.app/Contents/Resources/grip
$grip                                  # list the tools
$grip list_projects
$grip record_demo '{"url": "http://localhost:5173", "steps": [
  {"type": "Ship it", "into": "#task", "say": "Add a task"},
  {"click": "text=Add task"},
  {"wait": "text=\"Ship it\""}]}'
```

Käsk prindib vastuse ja selle andmed JSON-ina, salvestab pildid ajutisse kausta ja prindib nende asukohad ning lõpetab nullist erineva koodiga, kui kutse ebaõnnestub.

Eksport, jagamine, transkriptsioon või demo, mis võtab üle 45 s, vastab sel hetkel olekuga `running`, töö aga käib edasi.
`export_status` koos saadud id-ga ootab ülejäänu ära ja transkriptsiooni puhul kutsud uuesti `transcribe_project`.

## Kapoti all
<!-- en under-the-hood d93892bb5a14 -->

Grip toetub kolmele reeglile, nii et ekraanisalvestite tüüpvead ei saa juba ülesehituse tõttu tekkida.

- **Toorallikad, eraldi rajad.** Ekraan ilma kursorita, kaamera, mikrofon, süsteemi heli ja sisendsündmuste voog.
  Kursor joonistatakse sündmuste järgi uuesti ja just see teeb võimalikuks silumise, peitmise ja klõpsuefektid.
- **Üks ajakaart.** Iga suum, subtiitrisõna ja klahvivajutus elab lähteajas ning jõuab väljundisse ühe ühise lõigete ja kiirusemuutuste kaardi kaudu.
  Subtiitrid ja heli püsivad sünkroonis ka pärast sadu lõikeid.
- **Puhas renderdus.** Kaader ajahetkel *t* on projekti ja *t* funktsioon.
  Eelvaadet ja eksporti teevad sama WebGPU renderdaja ja sama heligraaf, nii et eksport vastab eelvaatele kaader kaadrilt.

Tehniline alus: rakendus on tehtud Electroni ja Svelte 5-ga, Rusti lisamoodul (napi-rs, objc2) tegeleb ScreenCaptureKiti, AVFoundationi, CoreGraphicsi sündmusepüüdurite, Visioni ja VideoToolboxi kodeerimisega, WebGPU kompositori kaadrid jõuavad VideoToolboxi GPU-st lahkumata, dekodeerimiseks on WebCodecs ja multipleksimiseks [mediabunny](https://github.com/Vanilagy/mediabunny).

## Kompileeri lähtekoodist
<!-- en build-from-source ad9e88e41a76 -->

Vaja on Apple siliconiga Maci ja macOS 15 või uuemat, Node 24, Rusti ja Xcode’i käsurea tööriistu.

```sh
git clone https://github.com/bestboystudio/grip && cd grip
npm ci
npm run build:native   # the Rust addon
npm run dev            # the app, with hot reload
```

Pole aega lindistada? Genereeri 24-sekundiline näidisprojekt (vaja on `ffmpeg`) ja ava see:

```sh
npx electron scripts/fixture/make.ts
npm run dev -- --open ".context/fixtures/Demo #1 ✨ café.grip"
```

Kontrollid käivitad käskudega `npm test`, `npm run check` ja `cd native && cargo test`.
