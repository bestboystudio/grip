# A Grip útmutatója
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
  <a href="guide.md">🇭🇺&nbsp;Magyar</a> ·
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
  <sub>Ezt az oldalt automatikusan fordítottuk. Valami furcsán hangzik? <a href="https://github.com/bestboystudio/grip/issues/new?template=translation.yml&language=hu&where=guide">Szólj nekünk</a></sub>
</p>
<!-- /languages -->

Minden, amit a Grip tud, egyetlen fájlban: felvétel, prezentálás, automatikus csiszolás, a szerkesztő, a kinézet, exportálás, adatvédelem, gyorsbillentyűk, ügynökök, hogyan működik az egész, és hogyan buildeled.
A rövid változat a [README](README.md).

## Képernyőkép és felvétel egy gombnyomással
<!-- en capture-in-one-keystroke 1779d456f672 -->

Nyomd meg a saját gyorsbillentyűdet, ami akár a macOS képernyőkép-billentyűje is lehet, vagy kattints a menüsor ikonjára.
A képernyő megáll a Grip felülete alatt, abban a módban, amit legutóbb használtál.
Jelölj ki húzással egy területet, vagy kattints a legutóbbira: a körvonala még ott van.
Másold ki, vagy vedd fel, és másolás előtt rajzolj rá egyenesen a kimerevített képernyőre.

A Grip a menüsoron várakozik, így a felülete **8 ms**-mal a gyorsbillentyűd után ott van.
Ez 12-szer gyorsabb, mint a leggyorsabb pislogás (nagyjából 100 ms), 2-szer gyorsabb, mint a kolibri egyetlen szárnycsapása (nagyjából 20 ms), és nyugalomban két szívverésed között (nagyjából 0,8 másodperc) százszor is megnyílna.
A kimerevített kép nagyjából 100 ms-mal később követi: a macOS-nek ennyi idő kell, hogy átadja egy képernyő képét.

<p align="center">
  <img src="../../../.github/readme/capture.webp" width="100%" alt="A Grip felülete egy kimerevített képernyőn: egy webapp kijelölt területe, piros téglalappal a Project name mező körül, egy piros nyíllal, amely a „Name it, then create” szavaktól a Create project gombra mutat, sárga tollvonással a címsor alatt és két kipixelezett projektnévvel. A terület mellett egy eszköztáron a nyíl, a téglalap, a toll, a szöveg, a pixelezés és hat szín, alatta egy másikon a Copy ⌘C gomb.">
</p>

<p align="center">
  <sub>Egy gombnyomás, pár jelölés, és a ⌘C már a vágólapodra is teszi.</sub>
</p>

- **Vedd fel.** Nyomj egy **↩︎**-t: jön a 3-2-1 visszaszámlálás, aztán indul a felvétel.
  A visszaszámlálás azt is mutatja, be van-e kapcsolva az automatikus zoom, és a **Z** átkapcsolja.
  A forrás gombjával egy egész képernyőt, egy ablakot, egy területet, vagy egy USB-n csatlakoztatott iPhone-t vagy iPadet választhatsz, és a gombon a legutóbbi választásod látszik.
  Az iPhone-t vagy az iPadet végig ugyanúgy tartsd: ha felvétel közben elfordítod, onnantól oldalra fekszik a kép.
  A kamera, a mikrofon és a rendszerhang egy-egy ikon mellette.
  A rendszerhang minden, amit a többi appod lejátszik, így a hívásban beszélők hangja is benne van.
- **Vagy csinálj képernyőképet.** A **⌘C** azonnal kimásolja a területet, az utána megjelenő kártyán a **Mentés az íróasztalra** pedig fájlként is megtartja.
  Ha képernyőt vagy ablakot választasz, a **⌘C** azt másolja ki, és az ablak egymagában jön ki, átlátszó sarkokkal.
  Az innen másolt vagy mentett képernyőkép megtartja a Display P3 színeket, amelyeket a macOS használ.
  A videók sRGB-ben készülnek, és az a képernyőkép is, amit a szerkesztőben csinosítasz ki.
- **Előbb rajzolj rá.** Nyíl, téglalap, toll és szöveg hat színben, meg pixelezés, mindegyik egy billentyűn (**A R P T B**).
  A toll vonala sima, gyors mozdulatnál vékonyabb, érintőceruzával pedig a nyomást követi.
  A nyilat a közepén lévő ponttal hajlíthatod meg.
  Bármelyik téglalapot, szöveget vagy kipixelezett részt arrébb húzhatod, és minden vonást visszavonhatsz.
  Ha már választottál eszközt, a **↩︎** is a képernyőképet másolja ki: az itteni rajzok nem kerülnek bele a felvételbe.
- **Állítsd be pontosan.** Húzd a fogantyúkat, írj be egy méretet, rögzítsd a 16:9, 4:3, 1:1 vagy 9:16 képarányt, vagy állíts egy ablakot kész méretre.
  A terület mérete pixelben van.
  Az ablakok kész méretei pontban: az 1280 × 720-ból egy Retina kijelzőn 2560 × 1440 pixel lesz.
  Ahhoz, hogy a Grip átméretezzen egy ablakot, a „System & App Protection Override” engedély kell (macOS 27 előtt „Kisegítő lehetőségek”).
  A macOS 27.0 és 27.2 közötti verzióiban „Eszközvezérlés és adathozzáférés” az engedély neve.
  Méretezés közben vonalak osztják harmadokra a területet.
  A kék vonalak pixelben mérik, mennyi hely marad a húzott oldalak és a képernyő tartalma között, a **Shift** pedig egy sarkon mindkét oldalt egyformára állítja.
  Tartsd nyomva a **Z** billentyűt, és nagyítót kapsz a megcélzott pixelek fölé.
  Told a területet a képernyő széléhez, és a képernyő hátrébb lép, így a szélén lévő ablaknak is jut margó a képernyőképen.
- **Egy eszköztár, ami utánad megy.** Követi a kurzorodat arra a képernyőre, ahol dolgozol, és ha rámutatsz egy gombra, látod a nevét, meg a billentyűjét, ha van neki.

### Felvétel közben
<!-- en while-you-record 3521b5cb3141 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/ink-light.avif">
    <img src="../../../.github/readme/ink.avif" width="100%" alt="Egy landing oldal vázlata kéktől narancsig megvilágított fekete selyem háttérkép előtt: megjelennek az ⌥⇧⌘D billentyűk, piros vonal karikázza be a „Get paid in days, not weeks.” főcímet, egy nyíl lefut a Start free trial gombhoz, egy vonal pedig aláhúzza az árat: $24. A kép kitávolodik az egész oldalra, és a vonalak elhalványulnak.">
  </picture>
</p>

<p align="center">
  <sub>Felvétel közben az ⌥⇧⌘D billentyűkkel rajzolhatsz a képernyőre.
  A vonal magától elhalványul.</sub>
</p>

- **A kamera, a mikrofon és a rendszerhang egyetlen órához igazodik**, így a szájmozgás órák múlva is együtt jár a hanggal.
- **Kerek kamerakép** közvetlenül a kamerád alatt, így az objektívbe nézel.
  Elhalványul, ha rámutatsz, bárhová húzhatod, és a videón nem látszik: a kamera helyét majd szerkesztés közben választod ki.
- **Rajzolj a képernyőre** az **⌥⇧⌘D** billentyűkkel.
  A vonal ugyanúgy halványul el a képernyőn, ahogy majd a videón.
- **Előadói jegyzetek** egy gördülő súgógépen, amit csak te látsz.
- **A Grip nem lóg bele a képbe.** Az ablakai sosem látszanak a felvételen, és az íróasztali ikonokat is elrejtheted.
  Ha több képernyőd van, a felvétel gombjai ott nyílnak meg, ahol az eszköztár volt, és ott is maradnak, akárhová viszed az egeret.
- **Szüneteltesd, folytasd vagy töröld** a felvételt a felvétel gombjaival, a menüsorról vagy egy gyorsbillentyűvel.
  Az **Újrakezdés** a felvétel gombjai között van.
  Az újrakezdés és a törlés is rákérdez, mielőtt elveszne a felvétel.
- **Figyelmeztetés, amikor számít.** A Grip szól, ha elnémul vagy lecsatlakozik a mikrofonod, még mielőtt kárba menne a felvétel.

### Prezentálj hívás közben
<!-- en present-on-a-call 6384687dd0f2 -->

<p align="center">
  <img src="../../../.github/readme/present.webp" width="100%" alt="A Grip egy megosztott képernyőn prezentál: egy bevételi irányítópult kimerevítve, fölötte a prezentáció eszköztára, rajta a Capture gomb, a Frozen, a Blank és a Live háttér, a rajzeszközök a kiválasztott tollal, hat szín, a visszavonás és a törlés. Piros vonal karikázza be az ugrást az MRR growth grafikonon, a „Launch day” szavaktól piros nyíl mutat rá, az MRR összegét pedig sárga vonal húzza alá: $84,210.">
</p>

<p align="center">
  <sub>Prezentálás hívás közben: a képernyő megáll, és már rajzolhatsz is.</sub>
</p>

Oszd meg a képernyődet, nyomd meg a gyorsbillentyűdet, és kattints az eszköztáron a **Prezentálás** gombra.
Megáll az a képernyő, amelyiken a kurzorod van, és a toll már ki is van választva, így azonnal rajzolhatsz azoknak, akik nézik.

- **Három háttér.** Rajzolj a kimerevített képernyőre (**1**), egy üres táblára (**2**) vagy az élő képernyőre (**3**).
  Mindegyiknek saját rajza és saját visszavonása van, és az egyik áttűnik a másikba.
  Ha az élő képernyőről visszaváltasz a kimerevítettre, a Grip a képernyő mostani állapotát merevíti ki, rajzok nélkül.
- **A képernyőkép eszközei.** Nyíl, téglalap, toll és szöveg hat színben, meg pixelezés (**A R P T B**), plusz egy radír (**E**), ami minden alakzatot elvisz, amin áthúzod.
  A pixelezéshez kellenek alatta pixelek, ezért a kimerevített képernyőn működik.
  Az **Összes törlése** egy lépésben mindent levesz, a visszavonás pedig visszahozza.
- **Az élő képernyő a tiéd marad.** Ott a vonalak pár másodperc után maguktól elhalványulnak, ahogy felvétel közben is.
  Válaszd a mutatót (**V**), és az egeret meg a billentyűket újra az appjaid kapják, az eszköztár alatt.
  A **P** ilyenkor az appodnak szól, úgyhogy ha megint rajzolnál, kattints a tollra az eszköztáron.
- **Egy eszköztár, amit arrébb tehetsz.** A bal végén lévő fogantyúnál húzhatod.
  Minden képernyőn ott marad, ahol hagytad, és ha az eredeti helye közelében engeded el, visszaugrik oda.
- **Vissza a felvételhez.** Az eszköztáron a **Rögzítés** visszavisz a felvétel eszköztárához, a gyorsbillentyűd vagy a bezárás gombja pedig bezárja a prezentációt.
  Az **Esc** is bezárja, kivéve az élő képernyőn, ha a mutató van kiválasztva: olyankor az appod kapja ezt a billentyűt, úgyhogy előbb válassz egy eszközt az eszköztáron.

Amikor egy másik app megosztja a képernyődet, az eszköztár **Prezentálás** gombján ez áll: „Meg van osztva a képernyőd”.
A Grip magától soha nem kezd prezentálni: te nyitottad meg, te döntesz.
A saját felvételeidről a Grip kihagyja az ablakait, de a prezentáció arra való, hogy lássák, így az az app, amelyik megosztja a képernyődet, mutatja is.

### Oszd meg, mielőtt kizökkennél
<!-- en then-share-it-before-you-leave-the-flow 2f784d36f712 -->

Minden felvétel végén megjelenik egy kis kártya:

- **Másolás**: egy MP4, ami 20 MB alatt marad, és már illesztheted is be.
  Hogy beleférjen, egy hosszabb felvétel 30 fps-re vált, aztán kisebb képre.
  Nagyjából 11 perc fölött egy széles felvétel már nem fér bele, és a Grip ezt meg is mondja: vágj le belőle, vagy exportáld mérethatár nélkül.
- **GIF**: 10 MB alatt, épp akkora, amekkora egy GitHub README-be vagy egy issue-ba kell.
- **Link**: egy oldal, amit megoszthatsz, és már a feltöltés vége előtt működik.
- **Szerkesztés**: megnyitja a teljes szerkesztőt.

Ha a **Másolás** vagy a **GIF** elkészítette a fájlt, húzd át az előnézetet egy másik appba, és ott is van.
Egy képernyőképet azonnal húzhatsz.
A menüsoron a **Legutóbbiak** visszahozza az utolsó száz képernyőképedet és felvételedet, meg a legutóbbi projektjeidet, bélyegképekkel, dátum szerint.

A képernyőkép kártyáján is van **Szerkesztés**, ha kicsinosítanád egy poszthoz.
A képernyőkép azzal a kinézettel nyílik meg a szerkesztőben, amivel az új felvételek indulnak.
Válassz sablont, háttérképet, margót, sarkokat, árnyékot és képarányt: 16:9, 4:5, 1:1 vagy 9:16.
Az „Automatikus” és a 16:9 egy széles képernyőkép egészét mutatja, a másik háromnál az oldalai kilógnak a képből, hacsak a **Körbevágás** alatt nem az **Igazítás** lehetőséget választod.
Itt is rajzolhatsz rá nyilat, téglalapot és szöveget, és azokat is arrébb teheted, amelyeket még a kijelölőben rajzoltál.
A **⌘C** kimásolja a képet, a **⌘S** az íróasztalra menti, a képernyőkép saját méretében, a hosszabb oldalán legfeljebb 8000 px-szel.
Bármilyen PNG-t ráhúzhatsz a Gripre, és ugyanezt megteheted vele.

## Csiszolt, mielőtt hozzányúlnál
<!-- en polished-by-default 04945d09c95c -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/loupe-light.avif">
    <img src="../../../.github/readme/loupe.avif" width="100%" alt="Egy bevételi irányítópult kéktől narancsig megvilágított fekete selyem háttérkép előtt: egy üvegnagyító követi a kurzort az MRR growth grafikonon, és felnagyítja az egyes napok buboréksúgóját, felsiklik a Net new MRR és az MRR összegéhez, aztán az Export CSV gombot nagyítja fel, amely épp Exported feliratra vált.">
  </picture>
</p>

<p align="center">
  <sub>Az üvegnagyító egyetlen helyet nagyít fel, az irányítópult többi része pedig ott marad a képen.</sub>
</p>

- **Automatikus zoom.** Kapcsold be a Beállításokban, és a kattintásaidból meg a gépelésből zoom lesz.
  Addig ki van kapcsolva: a felvételt úgy látod, ahogy felvetted.
  Válassz stílust: a kamera közelít rá arra, amin dolgozol, vagy egy üvegnagyító nagyítja fel, miközben a kép nem mozdul, vagy mindkettő.
  A „Kamera” stílusban zoom közben nem mozdul a kép, és egy magányos kattintás nem kap zoomot.
  Az erősséget aszerint válaszd, mekkora legyen a szöveg a videón: „Enyhe”, „Közepes” vagy „Közeli”.
  Hogy mennyire közelítsen, azt a Grip a felvett képernyő méretéből számolja ki, 13 pontos szöveghez, mert a Macen ez a szokásos méret.
  Ahol ez amúgy is jól olvasható, például sokszor egy kis ablakban, ott nincs zoom.
  A Grip nem méri meg, mekkora a szöveg az appodban, úgyhogy ha a tiéd kisebb, nyomd meg a szerkesztőben a `Z`-t, és tegyél be egy zoomot.
  Minden zoom ott van az idővonalon: arrébb teheted, átidőzítheted vagy kikapcsolhatod.
  Választhatsz finom siklást vagy határozott mozdulatot, ami gyorsan megállapodik.
- **Üvegnagyító.** Egyetlen helyet nagyít fel, és a képernyő többi része ott marad a képen.
  A nagyító mozdulatlanul áll ott, ahol dolgozol, vagy a kurzort követi egy grafikonon vagy egy sor szövegen.
  Úgy töri a fényt, mint az igazi üveg, és folyékony lesz, ha azt szeretnéd, hogy nyúljon.
  Válaszd ki a méretét, és minden új zoom azt a kinézetet kapja, amit legutóbb választottál.
- **Éles szöveg közelről is.** A felnagyított szöveg éles marad, az előnézetben és az exportált videóban is, és ehhez semmit sem kell bekapcsolnod.
- **Egy kurzor, amit jó nézni.** A Grip eseményekből rajzolja újra: finoman mozog, minden kattintáson pontosan átmegy, eltűnik, ha nem mozog, és mozgási elmosódása is van.
  Minden kattintás magán a képernyőn pulzál végig, az üvegnagyítóban és zoom közben is.
  Vagy válassz megvilágított hullámot, lágy kört vagy a kattintásra ráálló fókuszgyűrűt, mellé kattintáshangot, nagyobb méretet vagy egy kört, mint egy ujjbegy.
- **A lenyomott billentyűk a videón.** A gyorsbillentyűk úgy jelennek meg, mintha macOS-billentyűk lennének, a saját kiosztásod szerint.
  A begépelt betűk soha nem látszanak, és az egybetűs gyorsbillentyűk sem.
  Tartsd nyomva a **⇧**, az **⌥** vagy a **⌘** billentyűt kattintás közben, és a videó azt is mutatja.
  Add meg a „System & App Protection Override” engedélyt, hogy a Grip lássa a billentyűidet: enélkül nem lesznek ott a videón, és a gépelésből sem lesz zoom.
  Amit jelszómezőbe írsz, titokban marad.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/captions-light.avif">
    <img src="../../../.github/readme/captions.avif" width="100%" alt="Egy indulás előtti lista, a címe Relay 2.0 launch: miközben valaki beszél, nagy, szavanként megjelenő felirat mutatja, hogy „Okay, launch day.”, „Changelog, done.”, „Demo video, done.” és „Pricing page, done.”, a pontok pedig sorra kipipálódnak, és telik a folyamatjelző. Aztán jön az „And…”, kipipálódik az utolsó pont, a Go live, és az állapot Live lesz.">
  </picture>
</p>

<p align="center">
  <sub>A szavanként megjelenő felirat hang nélkül is elmeséli a történetet.</sub>
</p>

- **Felirat, ami a Maceden készül.** Az NVIDIA Parakeet v3 helyben írja le, amit mondasz, 25 európai nyelven, és minden szónak tudja az idejét.
  Nyomd meg a szerkesztő Felirat fülén az **Átirat készítése** gombot, és a felirat ott lesz az előnézetben és az MP4-ben is.
  Megjelenhet soronként vagy szavanként, áttűnéssel vagy becsúszással.
  Az Átirat fülön is készíthetsz átiratot, de az nem kapcsolja be a feliratot: arra a Felirat fülön a **Felirat megjelenítése** való.
  A 25 nyelv az angol, a bolgár, a cseh, a dán, az észt, a finn, a francia, a görög, a holland, a horvát, a lengyel, a lett, a litván, a magyar, a máltai, a német, az olasz, az orosz, a portugál, a román, a spanyol, a svéd, a szlovák, a szlovén és az ukrán.
- **Olyan hang, mintha stúdióban vetted volna fel.** A DeepFilterNet3 a Maceden halkítja le a háttérzajt, egy de-esser tompítja az éles sziszegést, egy lassú szintező pedig a halk mondatokat is hallhatóvá teszi.
  A hangod -14 LUFS-on szól, mint az online videókban, és egy limiter vigyáz arra, hogy semmi se torzítson.
- **Tiszta kép, ahogy te szeretnéd.** Az új felvétel széltől szélig a képernyőt mutatja.
  Válassz háttérképet, és a Grip margót is ad hozzá, hogy látszódjon, egyetlen visszavonás pedig mindkettőt leveszi.
  A lekerekített sarkokhoz és a lágy árnyékhoz elég egy-egy csúszka.

## Szerkeszd úgy a videót, mint egy szöveget
<!-- en edit-a-video-like-a-doc e6ce922e2919 -->

<p align="center">
  <img src="../../../.github/readme/editor.webp" width="100%" alt="A Grip szerkesztője: az előnézetben üvegnagyító egy Create project gomb fölött, alatta felirat, az átiratban három áthúzott töltelékszó, az idővonalon pedig egy zoom és egy nagyító a klipek fölött, amelyek ott vannak kettévágva, ahonnan a töltelékszavak kikerültek.">
</p>

- **Szerkesztés az átirat alapján.** Jelölj ki szavakat, nyomd meg a Delete billentyűt, és a videóból is eltűnnek.
  A Grip megtalálja a töltelékszavakat és a hosszú szüneteket: egy kattintás mindet megjelöli, a második pedig kivágja a szavakat vagy lerövidíti a szüneteket.
  Az 1 másodpercnél hosszabb szünetből 0,5 másodperc marad, hacsak nincs benne kattintás, billentyűleütés vagy görgetés: akkor a Grip nem nyúl hozzá.
  Töltelékszó az olyan hang, mint az angol „um” és „uh”, valódi szó viszont soha, például a „like” sem.
  A Grip 14 nyelven ismeri őket a 25-ből (a magyar nincs köztük): angolul, csehül, dánul, franciául, hollandul, lengyelül, németül, olaszul, oroszul, portugálul, spanyolul, svédül, szlovákul és ukránul.
  Ha egy szó rosszul van a feliratban, dupla kattintással javíthatod ki.
- **Billentyűkre tervezett idővonal.** A `C` kettévág, az `X` hézag nélkül töröl, a `Z` zoomot tesz be, a `⌘K` mögött pedig ott van minden parancs.
  Másolhatsz, beilleszthetsz, duplikálhatsz, egyesíthetsz klipeket, visszaállíthatsz egy levágást, és bármit visszahozhatsz, amit kivágtál.
  A zoomok, a kameraelrendezések és a maszkok a videó fölötti sávokban vannak, és egy sáv csak akkor jelenik meg, ha már van benne valami.
  Jelölj ki egy sávot, és a vágás meg a törlés csak arra hat, a többi marad, ahogy volt.
- **Klipek, amelyeken látod, mi van bennük.** Mindegyik klip képeket mutat abból, ami benne van.
  Húzd új helyre, és a zoomjai meg a felirata vele mennek.
- **Levágás képkockára pontosan.** Húzd a klip szélét, és az előnézet épp azt a képkockát mutatja, egy nagyítóval, amiben képkockánként léphetsz.
- **Vágd körbe** a felvételt, hogy csak az maradjon, ami számít, és a zoomok is azon belül maradnak.
  A Körbevágás ablakában válassz képarányt, aztán a **Kitöltés** lehetőséget, ha a felvétel töltse ki, vagy az **Igazítás** lehetőséget, ha az egész férjen bele.
- **Gyorsítás mókushang nélkül.** Bármelyik klip mehet 0.25× és 8× között, változatlan hangmagassággal.
- **Mondj újra egy mondatot narrációval.** Nyomd meg a `V`-t, és beszélj rá a videóra a lejátszófejtől: a felvétel mikrofonja közben néma, a rendszerhangja viszont szól tovább.
  Az új hang ugyanazt a tisztítást kapja, a felirat pedig azt mutatja, amit most mondtál.
- **Hang és kurzor klipenként.** A mikrofont és a rendszerhangot külön állíthatod, némától 200%-ig, és akár egyetlen klipben is elrejtheted a kurzort, vagy kikapcsolhatod a finom mozgását.
  Az egész alatt háttérzene szólhat, ami megszakítás nélkül ismétlődik.
- **Kameraelrendezések.** Kép a képben, teljes képernyő, osztott képernyő vagy elrejtve, animált váltással.
  Az osztott képernyő minden formátumban az egész felvételt mutatja.
  Ha a kamera kép a képben látszik, vagy el van rejtve, a formátumon múlik, mennyi látszik a felvételből.
- **Maszkok.** Mosd el vagy pixelezd ki, ami bizalmas, vagy emeld ki, ami számít.
  Egyszerre egy maszk látszik, és zoom közben is a helyén marad.
  A görgetést nem követi: ha elmozdul az oldal, kicsúszhat alóla, amit letakartál.
  A maszk az exportált videóban takar, a projektben viszont megmarad, ami alatta van.
- **Eleve biztonságos.** A nyers felvételed soha nem változik.
  A módosításaidat a Grip menet közben, magától menti, és mindegyiket visszavonhatod.

## Szabd magadra
<!-- en make-it-yours 623d98ba0875 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/macbook-light.avif">
    <img src="../../../.github/readme/macbook.avif" width="100%" alt="Egy naptárapp MacBook-keretben, kéktől narancsig megvilágított fekete selyem háttérkép előtt: a kép ráközelít, ahogy valaki húzással létrehoz egy új eseményt, beírja, hogy „Design review”, meghívja Maya Chent, zsályazöld színt választ, és elmenti. Aztán a kép visszatér a teljes laptophoz, és a hétben ott van az új esemény.">
  </picture>
</p>

<p align="center">
  <sub>MacBook-keret és háttérkép, mindkettő a felvétel után került rá.</sub>
</p>

<p align="center">
  <img src="../../../.github/readme/wallpapers.webp" width="100%" alt="A Grip 28 háttérképe egymás mellett: világos tavaszi dűnék, meleg fényű dűnék naplementében, rózsaszín és lila redők, tüzes színek sötétkéken, gyöngyházfényű redők, szürke selyem feketén, meg neonfényű ragyogások, fénycsíkok és gyűrűk.">
</p>

- **166 háttérkép** 7 gyűjteményben: Tavasz, Naplemente, Ragyogó, Energia, Irizáló, Éjfél és Neon.
  Mindegyiket élőben rajzolja a GPU, így bármekkora méretben és bármilyen formátumban éles marad.
  Vagy használd a macOS háttérképeit, egy színátmenetet, egyetlen színt vagy bármilyen képet, akár elmosva is.
  A saját képedet egyszer adod hozzá, és minden projektben ott vár.
- **Szegély** a felvétel körül, bármilyen színben.
- **Készülékkeret** MacBookhoz, iPhone-hoz és iPadhez.
- **Minden formátum:** 16:9, 9:16, 4:5, 1:1 vagy egyéni.
  Az „Automatikus” a felvételhez igazítja a videót, és egy széles formátum, például a 16:9, szintén az egész felvételt mutatja.
  Válaszd a képarány menüjében az 1:1, a 4:5 vagy a 9:16 formátumot, és egy széles felvétel a teljes magasságot kitölti: az oldalai kilógnak a képből, a kép pedig a kurzort követi.
  Egy 16:10-es felvétel szélességéből 1:1-ben nagyjából 62%, 4:5-ben 50%, 9:16-ban pedig 35% látszik.
  Ha te választanád ki, melyik része látszódjon, nyisd meg a **Körbevágás** ablakát, válaszd ki ott a képarányt, aztán azt, hogy **Kitöltés**: a kijelölt rész kitölti a képet, és nem mozdul el.
  Ha ott azt választod, hogy **Igazítás**, az egész felvétel belefér a képbe, a háttered előtt, és a zoomok úgy működnek, mint egy széles videóban.
  A képarány menüjében ilyenkor ez áll: „Igazítás: 9:16”, és ha abban a menüben választasz formátumot, a felvétel megint a teljes magasságot tölti ki.
- **Kamerastílusok:** kör, lekerekített vagy négyzet, tükrözve vagy anélkül, a háttér eltávolításával, az arcod követésével, és úgy is, hogy a kamera eltűnjön, ha nem beszélsz.
  A színeihez válassz kész színvilágot, vagy a saját `.cube` LUT-odat.
- **Sablonok**, amelyek az egész kinézetet egyetlen `.grippreset` fájlba mentik, a képekkel és az **Igazítás** beállítással együtt, és bárkinek átadhatod őket.

## Exportálás és megosztás
<!-- en export-and-share 2ffaf67b4c94 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/formats-light.avif">
    <img src="../../../.github/readme/formats.avif" width="100%" alt="Egy chat felvétele háromféleképpen exportálva és egymás mellett lejátszva: 16:9 a YouTube-ra, 1:1 a LinkedInre és 9:16 a Reelsbe. A kép mindegyiken ott marad, ahol történik valami: valaki megnyit egy szálat, beírja, hogy „Safari + iOS look good. Ship it 🚀”, elküldi a ⌘↩︎ billentyűkkel, aztán reagál rá egy 🎉 emojival.">
  </picture>
</p>

<p align="center">
  <sub>Egy felvétel, három formátum.
  A négyzetes és a függőleges a kurzort követi, a felvétel oldalai pedig kilógnak a képből.</sub>
</p>

- **MP4** H.264-ben vagy HEVC-ben, 720p-től 4K-ig, 30 vagy 60 fps-sel.
  A Maced médiamotorja kódolja, B-képkockákkal (B-frame), egyenesen a GPU-ról, így ugyanakkora fájlban több részlet marad.
  A minőség a legnagyobb fájltól a legkisebbig: „Stúdió”, „Közösségi”, „Web” és „Kicsi”.
  Alapból a „Közösségi” van kiválasztva.
  Válassz mérethatárt, 5, 10, 15 vagy 20 MB-ot, és a Grip aláviszi a fájlt.
- **GIF**, aminek minden jelenete saját színeket kap, így a színek nem villódznak, beállítható ismétléssel és ugyanezekkel a mérethatárokkal.
- **Fájlként, a vágólapra vagy linkként.** Az exportálások a háttérben sorakoznak, amíg szerkesztesz, a csoportos exportálás pedig egy menetben sok projekttel végez.
- **Felirat** SRT- vagy VTT-fájlban, ami minden vágás és sebességváltás után a helyén van.
- **Megosztható linkek**, a videó adott másodpercéhez fűzött hozzászólásokkal, privát linkekkel és a megtekintések számával.
  Egy projekt első linkje nyilvános, az is, amelyiket a kártyáról készíted: bárki megnézheti, akinek megvan.
  Ha rögtön priváttal kezdenél, válaszd a szerkesztőben a **Megosztás** alatt a **Privát link** lehetőséget, még mielőtt elkészíted.
  Utána minden új videólink a projekt legújabb meglévő linkjéhez igazodik, az is, amit a kártyáról készítesz, és az is, amit egy ügynök úgy kér, hogy nem mondja meg, melyik fajta legyen.
  Egy új projektlink ugyanígy a legújabb projektlinkhez igazodik.
  Ha már egy sincs, vagy a legújabb link feltöltése nem sikerült, a Grip azt nézi, mi történt utoljára: létrehoztál vagy módosítottál egy linket, akármelyik fajtát, vagy választottál valamit a **Láthatóság** alatt.
  Így ha törölsz egy privát linket, a következő már nyilvános is lehet: mielőtt elkészíted, nézd meg a **Megosztás** alatt, mi áll a **Láthatóság** mellett.
  Ha egy linket priváttá teszel, új címet kap, és a régi nem működik tovább.
  A feltöltés megszakadt kapcsolat vagy újraindítás után is folytatódik.
  Az egész, szerkeszthető projektet is megoszthatod: a másik fél egyetlen linkkel nyitja meg a Gripben.
  A nyers felvételt is megkapja vele: azt, amit kivágtál, azt, ami egy elmosás vagy egy másik maszk alatt van, és minden billentyűt, amit lenyomtál, kivéve a jelszómezőkben.

## A felvételeid a tieid maradnak
<!-- en private-by-design 068e677670e3 -->

A felvétel, a szerkesztés, az átirat és a háttér eltávolítása is a Maceden fut.
A felvételhez és a szerkesztéshez nem kell fiók, a linkekhez pedig elég egyszer bejelentkezned a bestboy.dev oldalon.
Be- és kijelentkezni a menüsor ikonjánál tudsz, ha jobb gombbal kattintasz rá.
A megosztást semmilyen beállítás nem kapcsolja ki: egy videó vagy egy projekt csak akkor kerül fel a netre, ha te vagy egy ügynök megosztja.
A projektben több van, mint ami a videón látszik, úgyhogy ha a nyers felvételt megtartanád magadnak, a videót oszd meg.
A Grip használati adatokat küld, például arról, hogy véget ért egy felvétel vagy egy exportálás, de azt soha, hogy mit veszel fel.
Ha be vagy jelentkezve, a fiókod is velük megy, ha nem, akkor egy véletlenszerű azonosító, ami ehhez a telepítéshez készült, és sosem kötjük össze veled vagy a fiókoddal.
Azt is számolják, hány napon használod a Gripet, és az első beállítás melyik lépéseihez jutsz el, minden lépést egyszer.
Az első beállítás ezt el is mondja, a Beállításokban pedig kikapcsolhatod őket: olyankor a Grip még elküld egy utolsó adatot azonosító nélkül, a telepítés azonosítóját pedig törli.
Ha be van állítva a `DO_NOT_TRACK=1`, a Grip egyet sem küld, de frissítést továbbra is keres.
Az összeomlási jelentések a lemezeden maradnak.
A Grip ezekért megy fel a netre, és semmi másért:

- **Frissítések**, innen: `github.com`. A Grip akkor keres újat, amikor megnyílik, aztán nagyjából 4 óránként, és le is tölti.
  A kereséssel egy véletlenszerű azonosító megy, ami ehhez a telepítéshez készült, és nem az, amelyik a használati adatokban van.
- **Használati adatok**, ide: `bestboy.dev`. A fentiek, amíg ki nem kapcsolod őket.
- **A beszédmodell**, innen: `huggingface.co`. Nagyjából 670 MB, egyszer, amikor te vagy egy ügynök először készít átiratot egy felvételből.
- **A fiókod**, itt: `bestboy.dev`. Amikor be- vagy kijelentkezel, és valahányszor bejelentkezve megnyitsz egy felvételt a szerkesztőben.
- **Megosztható linkek**, itt: `bestboy.dev`. Amikor te vagy egy ügynök feltölt egy videót vagy egy projektet, amikor átállítod, ki nézheti meg, amikor törlöd a linket, és amikor megnyitod a **Megosztás** menüt, ami lekéri a megtekintések és a hozzászólások számát.
  A félbeszakadt feltöltés akkor folytatódik, amikor legközelebb megnyílik a Grip.
- **Hozzászólások egy linken**, itt: `bestboy.dev`. Amikor egy ügynök elolvassa őket, vagy válaszol rájuk.
- **Egy megosztott projekt**, a linkjében lévő címről. Amikor megnyitod azt a linket a Gripben.
- **Egy oldal, amit egy ügynök vesz fel**, azon a címen, amit az ügynök ad meg. Úgy töltődik be, mint egy böngészőben, mindennel, ami rajta van.

Ha rákattintasz egy linkre, például erre az útmutatóra a Súgó menüben, az a böngésződben nyílik meg.

A Grip a menüsoron lakik, és ha bejelentkezéskor nyílik meg, csendben ott indul el.
A frissítések a háttérben töltődnek le, és maguktól települnek, amíg nem vagy a gépnél, felvétel vagy exportálás közben viszont soha.

## Gyorsbillentyűk
<!-- en shortcuts 59ca4d416da8 -->

| Bármelyik appban | |
| --- | --- |
| **A te gyorsbillentyűd** | Megnyitja a kijelölőt, vagy leállítja a felvételt (az első beállításkor vagy a Beállításokban adod meg) |
| **⌥⇧⌘P** | Szünetelteti a felvételt, aztán folytatja |
| **⌥⇧⌘D** | Felvétel közben rajzolhatsz vele a képernyőre |
| **⌥⇧⌘⌫** | Törli a felvételt, de előbb rákérdez |
| **⌥⌘.** | Elindítja vagy megállítja az előadói jegyzeteket a súgógépen |

| A kijelölőben | |
| --- | --- |
| **↩︎** | Felveszi a területet, az ablakot vagy a képernyőt; ha már választottál rajzeszközt, a képernyőképet másolja ki |
| **Z** | A visszaszámlálás alatt: be- vagy kikapcsolja az automatikus zoomot |
| **⌘C** | Kimásolja a képernyőképet |
| **A R P T B** | Nyíl, téglalap, toll, szöveg, pixelezés |
| **Z** (nyomva tartva) | Amíg a területet méretezed: nagyító a pixelek fölött |
| **⇧** (nyomva tartva) | Egy sarkon: ugyanakkora hely mindkét oldalon |
| **Esc** | Bezárja a kijelölőt |

| Prezentálás közben | |
| --- | --- |
| **1** / **2** / **3** | A kimerevített képernyő / egy üres tábla / az élő képernyő |
| **A R P T B** / **E** | Nyíl, téglalap, toll, szöveg, pixelezés / radír |
| **V** | Mutató: az élő képernyőn az egeret és a billentyűket az appjaid kapják, amíg nem kattintasz egy eszközre az eszköztáron |
| **⌘Z** | Visszavonás |
| **A te gyorsbillentyűd** / **Esc** | Bezárja a prezentációt / szintén bezárja, kivéve az élő képernyőn, ha a mutató van kiválasztva |

| A szerkesztőben | |
| --- | --- |
| **Space** | Elindítja és megállítja a lejátszást |
| **C** vagy **⌘B** | Kettévág a lejátszófejnél |
| **Q** / **W** | Törli a klip elejét, a lejátszófejig / a végét, a lejátszófejtől |
| **S**, vagy **⌥** nyomva tartva | Kettévágó eszköz |
| **X** | Törlés hézag nélkül |
| **Z** / **1**-**9**, **0** / **E** | Zoomot tesz be / beállítja a mértékét 1.5× és 6× között / ki- vagy visszakapcsolja |
| **B** | Elmosást tesz be |
| **L** / **M** | Kameraelrendezést tesz be / elnémítja a klipet |
| **V** | Narrációt vesz fel, aztán leállítja |
| **← →** / **↑ ↓** | 0,5 másodpercet lép (a **⇧** mellett 1 másodpercet) / a vágások között ugrál |
| **Home** / **End** | A videó eleje / a vége |
| **⌘C** / **⌘V** / **⌘D** | Másolás / beillesztés a lejátszófejnél / duplikálás |
| **⌘X** / **⌘A** | Kivágja, amit kijelöltél, hogy máshová beilleszthesd / mindent kijelöl |
| **⌘Z** / **⇧⌘Z** | Visszavonás / ismétlés |
| **⌘+** / **⌘-** / **⌘0** | Nagyítja az idővonalat / kicsinyíti / az egész videót megmutatja rajta |
| **⌘E** / **⇧⌘E** | Megismétli a legutóbbi exportálást, az első alkalommal pedig megnyitja az exportálás menüjét / megnyitja a menüt |
| **⌘C** / **⌘S** | Képernyőképnél: kimásolja a képet / az íróasztalra menti |
| **⌘O** / **⌘I** | Megnyit egy projektet / importál egy videót |
| **⇧⌘R** | Megmutatja a projektet a Finderben |
| **⌘,** | Megnyitja a Beállításokat |
| **⌘K** | Parancsmenü: bármelyik műveletre rákereshetsz |

| A Körbevágás ablakában | |
| --- | --- |
| **← → ↑ ↓** | 1 pixellel mozdítja el a kijelölést, a **⇧** mellett 10-zel |
| **⇧** / **⌥** (nyomva tartva) | Átméretezés közben: megtartja a formát / a közepétől méretez át |
| **↩︎** / **Esc** | Körbevágja / bezárja, és semmit sem változtat meg |

A Gripet a Raycastből, a Parancsok appból vagy egy szkriptből is vezérelheted, `grip://` linkekkel:

```sh
open "grip://record?mode=area"   # opens the picker, and you start the recording; also display, window, device; no mode opens the last one
open "grip://stop"               # finishes the recording
open "grip://open?path=/Users/me/Movies/Demo.grip"
open "grip://open?url=https://bestboy.dev/v/x7Kq2mP9aB3c"   # a shared project
```

## Ügynökök
<!-- en agents d8ced593cb7e -->

A Grip MCP-szerver: az ügynökappok az eszközeivel listázzák, vágják, gyorsítják, feliratozzák, exportálják és megosztják a projektjeidet, és zoomot is tesznek beléjük.
Ha egy projekt nyitva van a szerkesztőben, a módosítások a szemed láttára kerülnek be, egyetlen lépésként, amit visszavonhatsz.
Az ügynök azt is elolvassa, mit írt a csapatod a linkhez: minden hozzászólást a videó adott pillanatával és pontjával együtt kap meg, az ottani képkockával.
Kijavítja, amit kértek, aztán minden szálban válaszol, és lezárja őket.
Törölni egyik eszköz sem tud, az exportálás soha nem ír felül egy fájlt sem, és ha egy ügynöknek kell a Grip, elindítja a menüsoron.

Így adod hozzá a Gripet a Claude Code-hoz:

```sh
claude mcp add --scope user grip -- /Applications/Grip.app/Contents/Resources/grip-mcp
```

A Claude Desktophoz ebbe a fájlba kell beírnod: `~/Library/Application Support/Claude/claude_desktop_config.json`.
A Grok Build (korábban Cursor) ugyanezt a JSON-t a `~/.cursor/mcp.json` fájlban várja, a Devin Desktop (korábban Windsurf) pedig a `~/.config/devin/mcp_config.json` fájlban:

```json
{
  "mcpServers": {
    "grip": { "command": "/Applications/Grip.app/Contents/Resources/grip-mcp" }
  }
}
```

A parancsot és a JSON-t a Beállítások Ügynökök részében is megtalálod, mindkettő mellett egy Másolás gombbal.

Ha egy ügynök módosított egy webappot, fel is veheti, mi változott, és közben senkinek sem kell a billentyűzetnél ülnie.
A `record_demo` olyan helyen nyitja meg az oldalt, ahol senki sem látja, aztán kattint, rámutat, gépel, billentyűket nyom le, görget és vár, egy olyan kurzorral, ami úgy mozog, ahogy egy kéz vinné.
Az eredmény egy rendes Grip-projekt, finom kurzormozgással, kattintáseffektekkel és automatikus zoommal, ha a Beállításokban be van kapcsolva, mellé pedig egy MP4, egy GIF, minden lépésről egy képkocka, és ha kérik, egy link.
Hogy mennyire közelít, az a választott erősségen és az oldal méretén múlik.
Az alapméretben, ami 1440 × 900, sablon nélkül és a kezdő „Enyhe” erősséggel a demó végig teljes szélességében látszik, zoom nélkül.
A „Közepes” 1.3×, a „Közeli” 1.65× mértékig közelít.
A lépések `say` mezője nevet ad a lépésnek, és a linken fejezet lesz belőle.
Ha az ügynök egy korábbi demó linkjét is megkapja, az új videó annak a következő változata lesz, így abban a pull requestben vagy chatben, ahol ott a link, új hozzászólás nélkül is a javítás látszik.
A fájlok a legutóbbi exportálásod mappájába kerülnek, vagy ha még nincs ilyen, az íróasztalra.
Mérethatár nem vonatkozik rájuk, és egy ügynök többi exportálására sem, így egy hosszú demó GIF-je 10 MB fölé is mehet.
Nem kell hozzá a „Képernyő- és rendszerhangfelvétel” engedély, és ha egy lépés nem sikerül, az eszköz megmondja, melyik és miért, és semmit sem tart meg.

Minden eszköz fut a shellből is, szkriptekhez és olyan ügynökökhöz, amelyek nem ismerik az MCP-t:

```sh
grip=/Applications/Grip.app/Contents/Resources/grip
$grip                                  # list the tools
$grip list_projects
$grip record_demo '{"url": "http://localhost:5173", "steps": [
  {"type": "Ship it", "into": "#task", "say": "Add a task"},
  {"click": "text=Add task"},
  {"wait": "text=\"Ship it\""}]}'
```

A parancs JSON-ként írja ki a választ és az adatait, a képeket egy ideiglenes mappába menti, és kiírja az útvonalukat, és ha a hívás nem sikerül, nem 0 kóddal lép ki.

Ha egy exportálás, egy megosztás, egy átirat vagy egy demó 45 másodpercnél tovább tart, a válasz akkor jön meg, `running` állapottal, a munka pedig megy tovább.
Az `export_status` a kapott azonosítóval megvárja a többit, átiratnál pedig hívd meg újra a `transcribe_project` eszközt.

## A motorháztető alatt
<!-- en under-the-hood d93892bb5a14 -->

A Grip három szabályra épül, így a képernyőfelvevők szokásos hibái eleve nem fordulhatnak elő.

- **Nyers források, külön sávokon.** A képernyő kurzor nélkül, a kamera, a mikrofon, a rendszerhang és a bemeneti események sora.
  A kurzort a Grip az eseményekből rajzolja újra, ezért lehet finomítani a mozgását, elrejteni, és kattintáseffekteket tenni rá.
- **Egyetlen időtérkép.** Minden zoom, minden szó a feliratban és minden lenyomott billentyű a felvétel saját idejében él, és a vágások és sebességváltások közös térképe mondja meg, hová kerül a kész videóban.
  A felirat és a hang több száz vágás után is együtt marad a képpel.
- **Tiszta renderelés.** A *t* időpont képkockája a projekt és *t* függvénye.
  Az előnézet és az exportálás ugyanazt a WebGPU-motort és ugyanazt a hanggráfot használja, így kockáról kockára egyeznek.

Ebből áll: az app Electron és Svelte 5, egy Rust-modul (napi-rs, objc2) kezeli a ScreenCaptureKitet, az AVFoundationt, a CoreGraphics event tapjeit, a Visiont és a VideoToolbox kódolását, egy WebGPU-kompozitor állítja össze a képkockákat, amelyek úgy jutnak el a VideoToolboxig, hogy el sem hagyják a GPU-t, a dekódolást a WebCodecs, a muxolást pedig a [mediabunny](https://github.com/Vanilagy/mediabunny) végzi.

## Buildelés forrásból
<!-- en build-from-source ad9e88e41a76 -->

macOS 15 vagy újabb kell hozzá, Apple-chippel, meg a Node 24, a Rust és az Xcode parancssori eszközei.

```sh
git clone https://github.com/bestboystudio/grip && cd grip
npm ci
npm run build:native   # the Rust addon
npm run dev            # the app, with hot reload
```

Nincs időd felvenni valamit? Generálj egy 24 másodperces demóprojektet (kell hozzá az `ffmpeg`), és nyisd meg:

```sh
npx electron scripts/fixture/make.ts
npm run dev -- --open ".context/fixtures/Demo #1 ✨ café.grip"
```

Az ellenőrzéseket ezekkel futtatod: `npm test`, `npm run check` és `cd native && cargo test`.
