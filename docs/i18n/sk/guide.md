# Príručka Gripu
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
  <a href="guide.md">🇸🇰&nbsp;Slovenčina</a> ·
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
  <sub>Túto stránku sme preložili automaticky. Niečo znie čudne? <a href="https://github.com/bestboystudio/grip/issues/new?template=translation.yml&language=sk&where=guide">Daj nám vedieť</a></sub>
</p>
<!-- /languages -->

Všetko, čo Grip vie, v jednom súbore: snímky a nahrávky, prezentovanie, automatické ladenie, editor, vzhľad, export, súkromie, skratky, agenti, ako to funguje vnútri a ako si Grip zostaviť.
Krátka verzia je [README](README.md).

## Snímka aj nahrávka jednou skratkou
<!-- en capture-in-one-keystroke 1779d456f672 -->

Stlač svoju skratku, pokojne aj tú, ktorou robí snímky macOS, alebo klikni na ikonu na lište.
Obrazovka sa zmrazí pod prekrytím Gripu, v tom istom režime ako naposledy.
Vyznač oblasť myšou alebo klikni na poslednú: jej obrys tam stále je.
Skopíruj ju alebo nahraj, a než ju skopíruješ, kresli rovno na zmrazenú obrazovku.

Grip čaká na lište, takže prekrytie je hore **8 ms** po stlačení skratky.
To je 12-krát rýchlejšie než najrýchlejšie žmurknutie (asi 100 ms), 2-krát rýchlejšie než jedno mávnutie kolibríka krídlami (asi 20 ms) a za jeden úder srdca v pokoji (asi 0,8 s) by sa to stihlo stokrát.
Zmrazený obraz dorazí asi o 100 ms neskôr: toľko macOS trvá, kým odovzdá celú obrazovku.

<p align="center">
  <img src="../../../.github/readme/capture.webp" width="100%" alt="Prekrytie Gripu na zmrazenej obrazovke: vybraná oblasť webovej apky, červený obdĺžnik okolo poľa Project name a červená šípka s textom „Name it, then create“, ktorá mieri na tlačidlo Create project. Pod nadpisom je žltá čiara perom a dva názvy projektov sú rozpixelované. Vedľa oblasti je panel so šípkou, obdĺžnikom, perom, textom, pixelizáciou a šiestimi farbami a pod ňou panel s tlačidlom Copy ⌘C.">
</p>

<p align="center">
  <sub>Jedna skratka, pár ťahov a ⌘C to dá do schránky.</sub>
</p>

- **Nahraj to.** Stlač **↩︎** a po odpočítavaní 3-2-1 sa nahráva.
  Pri odpočítavaní vidíš, či je zapnutý automatický zoom, a **Z** ho prepne.
  Tlačidlo na výber zdroja ponúka celú obrazovku, jedno okno, oblasť alebo iPhone či iPad cez USB a ukazuje, čo bolo vybrané naposledy.
  iPhone alebo iPad drž počas celej nahrávky rovnako: keď ho uprostred otočíš, od toho miesta sa prehrá nabok.
  Kamera, mikrofón a systémový zvuk majú hneď vedľa každý svoju ikonu.
  Systémový zvuk je všetko, čo hrajú ostatné apky, takže sú v ňom aj hlasy z hovoru.
- **Alebo urob snímku.** **⌘C** skopíruje oblasť hneď a cez **Uložiť na plochu** na kartičke, ktorá sa potom ukáže, ju máš aj ako súbor.
  Keď vyberáš obrazovku alebo okno, **⌘C** skopíruje ich; okno je na snímke samo, s priehľadnými rohmi.
  Snímka skopírovaná alebo uložená odtiaľto si nechá farby Display P3, ktoré používa macOS.
  Videá sú v sRGB a snímka, ktorú si vyladíš v editore, tiež.
- **Najprv do nej kresli.** Šípka, obdĺžnik, pero a text v šiestich farbách a pixelizácia, každý nástroj má svoj kláves (**A R P T B**).
  Pero kreslí plynulý ťah, ktorý je pri rýchlom pohybe tenší, alebo sa riadi tlakom stylusu.
  Potiahni bodku v strede šípky a šípka sa ohne.
  Každý obdĺžnik, text aj rozpixelované miesto presunieš ťahaním a každý ťah sa dá odvolať.
  Keď už máš vybraný nástroj, snímku skopíruje aj **↩︎**: táto kresba sa do nahrávky nedostane.
- **Nastav presnú veľkosť.** Potiahni úchytky, napíš rozmer, zamkni pomer 16:9, 4:3, 1:1 alebo 9:16, alebo nastav oknu hotovú veľkosť.
  Veľkosť oblasti je v pixeloch.
  Hotové veľkosti okien sú v bodoch: z 1280 × 720 je na displeji Retina 2560 × 1440 pixelov.
  Aby Grip mohol zmeniť veľkosť okna, potrebuje povolenie System & App Protection Override (pred macOS 27 Prístupnosť).
  Na macOS 27.0 až 27.2 sa toto povolenie volá Ovládanie zariadenia a prístup k dátam.
  Kým meníš veľkosť oblasti, čiary ju delia na tretiny.
  Modré čiary merajú v pixeloch, koľko miesta je od strán, ktoré ťaháš, k tomu, čo je na obrazovke, a **Shift** na rohu obe strany vyrovná.
  Podrž **Z** a nad pixelmi, na ktoré mieriš, sa ukáže lupa.
  Zatlač oblasť do kraja obrazovky a obrazovka ustúpi, takže aj okno pri kraji má na snímke okolo seba miesto.
- **Panel, ktorý si ťa nájde.** Panel s nástrojmi ide za kurzorom na tú obrazovku, na ktorej pracuješ, a keď na tlačidlo prejdeš kurzorom, ukáže sa jeho názov, prípadne aj kláves.

### Počas nahrávania
<!-- en while-you-record 3521b5cb3141 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/ink-light.avif">
    <img src="../../../.github/readme/ink.avif" width="100%" alt="Návrh landing page na tapete z čierneho hodvábu nasvieteného od modrej po oranžovú: najprv sa ukážu klávesy ⌥⇧⌘D, potom červený ťah zakrúžkuje nadpis „Get paid in days, not weeks.“, šípka sa stočí dole k tlačidlu Start free trial a čiara podčiarkne cenu $24. Obraz sa vzdiali na celú stránku a ťahy zmiznú.">
  </picture>
</p>

<p align="center">
  <sub>Počas nahrávania kresli na obrazovku cez ⌥⇧⌘D.
  Ťahy samy zmiznú.</sub>
</p>

- **Kamera, mikrofón aj systémový zvuk podľa jedných hodín**, takže pery sedia so zvukom aj po hodinách nahrávania.
- **Krúžok s kamerou** hneď pod kamerou, takže sa pozeráš do objektívu.
  Keď naň prejdeš kurzorom, spriesvitnie, potiahneš ho kamkoľvek a vo videu ho nevidno: miesto pre kameru vyberieš až pri strihu.
- **Kreslenie na obrazovku** cez **⌥⇧⌘D**.
  Ťahy zmiznú z obrazovky presne tak, ako potom zmiznú vo videu.
- **Poznámky rečníka** v teleprompteri, ktorý sa roluje a vidíš ho len ty.
- **Grip sa do záberu nepletie.** Jeho okná sa v nahrávke nikdy neukážu a skryť sa dajú aj ikony na ploche.
  Keď máš viac obrazoviek, ovládanie sa otvorí tam, kde bol panel s nástrojmi, a ostane tam, nech ide myš kamkoľvek.
- **Pozastav nahrávanie, pokračuj v ňom alebo nahrávku vymaž** z ovládania nahrávania, z lišty alebo skratkou.
  **Znova** je tlačidlo v ovládaní.
  „Znova“ aj vymazanie sa najprv opýtajú, než o nahrávku prídeš.
- **Upozornenia, na ktorých záleží.** Grip ti povie, že mikrofón stíchol alebo sa odpojil, kým sa ešte dá nahrávka zachrániť.

### Prezentuj počas hovoru
<!-- en present-on-a-call 6384687dd0f2 -->

<p align="center">
  <img src="../../../.github/readme/present.webp" width="100%" alt="Prezentácia v Gripe na zdieľanej obrazovke: dashboard s tržbami je zmrazený pod panelom prezentácie, na ktorom je Capture, pozadia Frozen, Blank a Live, nástroje na kreslenie s vybraným perom, šesť farieb, odvolanie a vymazanie. Červený ťah obkružuje skok v grafe MRR growth, od slov „Launch day“ k nemu vedie červená šípka a žltá čiara podčiarkuje MRR $84,210.">
</p>

<p align="center">
  <sub>Prezentovanie počas hovoru: obrazovka sa zmrazí a pero je pripravené.</sub>
</p>

Zdieľaj obrazovku, stlač svoju skratku a na paneli s nástrojmi klikni na **Prezentovať**.
Obrazovka, na ktorej máš kurzor, sa zmrazí a pero je pripravené, takže ľuďom, čo sa pozerajú, kreslíš hneď.

- **Tri pozadia.** Kresli na zmrazenú obrazovku (**1**), na prázdnu tabuľu (**2**) alebo na obrazovku naživo (**3**).
  Každé má vlastnú kresbu, kroky v nej odvolávaš zvlášť a jedno pozadie sa plynulo zmení na druhé.
  Keď sa z obrazovky naživo vrátiš na zmrazenú, Grip zmrazí obrazovku takú, aká je práve teraz, bez akejkoľvek kresby.
- **Tie isté nástroje ako pri snímke.** Šípka, obdĺžnik, pero a text v šiestich farbách, pixelizácia (**A R P T B**) a k tomu guma (**E**), ktorá zmaže každý tvar, cez ktorý prejde.
  Pixelizácia potrebuje pod sebou pixely, takže funguje na zmrazenej obrazovke.
  **Vymazať všetko** zmaže celú kresbu naraz, a keď to odvoláš, vráti sa.
- **Obrazovka naživo ostáva tvoja.** Ťahy na nej po pár sekundách samy zmiznú, rovnako ako v nahrávke.
  Vyber ukazovateľ (**V**) a myš aj klávesy majú pod panelom znova tvoje apky.
  Keď potom stlačíš **P**, dostane ho tvoja apka, takže ak chceš znova kresliť, klikni na paneli na pero.
- **Panel sa dá presunúť.** Potiahni ho za úchytku na ľavom konci.
  Na každej obrazovke ostane tam, kde ho necháš, a keď ho pustíš blízko pôvodného miesta, vráti sa naň.
- **Späť k snímkam.** **Zachytiť** na paneli otvorí panel s nástrojmi a prezentáciu zavrie tvoja skratka alebo tlačidlo na zatvorenie na paneli.
  Zavrie ju aj **Esc**, len nie na obrazovke naživo s ukazovateľom: ten kláves dostane tvoja apka, takže najprv vyber na paneli niektorý nástroj.

Keď tvoju obrazovku zdieľa iná apka, na tlačidle **Prezentovať** je napísané „Obrazovka sa práve zdieľa“.
Grip sám od seba prezentáciu nikdy nespustí: otváraš ju ty, takže rozhoduješ ty.
Do tvojich nahrávok Grip svoje okná nepustí, ale prezentáciu má byť vidno, takže apka, ktorá zdieľa obrazovku, ju ukáže.

### Zdieľaj to hneď, kým si v tom
<!-- en then-share-it-before-you-leave-the-flow 2f784d36f712 -->

Na konci každej nahrávky sa ukáže malá kartička:

- **Kopírovať** dá do schránky MP4, ktoré má menej ako 20 MB a môžeš ho rovno vložiť.
  Aby sa zmestilo, pri dlhšej nahrávke klesne na 30 fps a potom sa zmenší obraz.
  Široká nahrávka dlhšia ako približne 11 minút sa už nezmestí a Grip ti to povie: skráť ju alebo ju exportuj bez limitu veľkosti.
- **GIF** má menej ako 10 MB a takú veľkosť, aby sa hodil do README a tiketov na GitHube.
- **Odkaz** vedie na stránku s videom, ktorá funguje skôr, než sa odosielanie vôbec dokončí.
- **Upraviť** otvorí celý editor.

Keď **Kopírovať** alebo **GIF** súbor vytvorí, potiahni náhľad do inej apky a súbor je v nej.
Snímka obrazovky sa dá potiahnuť hneď.
**Posledné** na lište znova otvorí posledných sto snímok a nahrávok aj posledné projekty, s miniatúrami pod dátumami.

**Upraviť** má aj kartička snímky, ak ju chceš vyladiť do príspevku.
Snímka sa otvorí v editore s rovnakým vzhľadom, s akým začínajú nové nahrávky.
Vyber predvoľbu, tapetu, okraje, rohy, tieň a tvar: 16:9, 4:5, 1:1 alebo 9:16.
„Automatický“ a 16:9 ukážu širokú snímku celú a pri ostatných troch jej boky ostanú mimo, ak v okne **Orezať** nevyberieš **Vmestiť**.
V editore do nej dokreslíš ďalšie šípky, obdĺžniky a text a posunieš aj tie, ktoré vznikli ešte v prekrytí.
**⌘C** obrázok skopíruje a **⌘S** ho uloží na plochu, v pôvodnej veľkosti snímky, najviac 8000 px na dlhšej strane.
To isté spravíš s akýmkoľvek PNG, keď ho potiahneš na Grip.

## Vyladené samo od seba
<!-- en polished-by-default 04945d09c95c -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/loupe-light.avif">
    <img src="../../../.github/readme/loupe.avif" width="100%" alt="Dashboard s tržbami na tapete z čierneho hodvábu nasvieteného od modrej po oranžovú: lupa ide za kurzorom pozdĺž grafu MRR growth a zväčšuje popisok každého dňa, presunie sa hore k hodnotám Net new MRR a MRR a potom zväčší tlačidlo Export CSV, ktoré sa mení na Exported.">
  </picture>
</p>

<p align="center">
  <sub>Lupa zväčší jedno miesto a zvyšok dashboardu ostane v zábere.</sub>
</p>

- **Automatický zoom.** Zapni ho v Nastaveniach a z klikania a písania sa stanú zoomy.
  Dovtedy je vypnutý: nahrávka sa prehrá presne tak, ako vznikla.
  Vyber štýl: kamera sa priblíži k tomu, na čom pracuješ, lupa to zväčší a obraz stojí na mieste, alebo oboje.
  Keď približuje kamera, obraz sa počas zoomu nehýbe a jedno samotné kliknutie zoom nedostane.
  Intenzitu „Jemne“, „Vyvážene“ alebo „Zblízka“ vyber podľa toho, aký veľký má byť text vo videu.
  Ako veľmi priblížiť, si Grip vypočíta z veľkosti nahrávanej obrazovky, pre text s veľkosťou 13 pt, ktorá je na Macu bežná.
  Kde sa taký text dobre číta aj tak, čo je v malom okne časté, tam sa obraz nepriblíži.
  Text v tvojej apke Grip nemeria, takže ak je menší, stlač v editore `Z` a pridaj zoom.
  Každý zoom je bežná položka na časovej osi: posunieš ho, zmeníš mu dĺžku alebo ho vypneš.
  Vyber si plynulý pohyb alebo svižný, ktorý sa rýchlo ustáli.
- **Sklenená lupa.** Zväčší jedno miesto a zvyšok obrazovky ostane v zábere.
  Stojí nad tým, na čom pracuješ, alebo ide za kurzorom po grafe či po riadku textu.
  Láme svetlo ako skutočné sklo, a ak chceš, aby sa pri pohybe naťahovala, urob z nej tekutú.
  Vyber jej veľkosť a každý ďalší zoom si nechá vzhľad, ktorý je vybraný naposledy.
- **Ostrý text aj zblízka.** Text, ktorý priblížiš, je ostrý v náhľade aj v exporte a nič na to netreba zapínať.
- **Kurzor, na ktorý sa dobre pozerá.** Kreslí sa nanovo zo záznamu udalostí: je vyhladený, každým kliknutím prejde presne, skryje sa, keď stojí, a má rozmazanie pohybom.
  Pri každom kliknutí sa vyduje samotný obraz a vydutie vidno aj v lupe a pri zoomoch.
  Alebo si vyber vlnu, ktorá chytá svetlo, jemný kruh či zaostrenie, ktoré sa na kliknutie zameria, a k tomu zvuky kliknutia, väčší kurzor alebo krúžok, aký poznáš z dotykových obrazoviek.
- **Stlačené klávesy vo videu.** Skratky sa ukážu ako klávesy macOS v tvojom rozložení klávesnice.
  Písmená, ktoré píšeš, sa neukážu nikdy a skratky z jedného písmena tiež nie.
  Keď pri klikaní podržíš **⇧**, **⌥** alebo **⌘**, vo videu vidno aj to.
  Povoľ System & App Protection Override, aby Grip o stlačených klávesoch vedel: bez neho vo videu žiadne klávesy nie sú a písanie nič nepriblíži.
  Polia s heslom ostanú súkromné.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/captions-light.avif">
    <img src="../../../.github/readme/captions.avif" width="100%" alt="Zoznam úloh pred spustením produktu s názvom Relay 2.0 launch: hlas rozpráva a veľké titulky slovo po slove ukazujú „Okay, launch day.“, „Changelog, done.“, „Demo video, done.“ a „Pricing page, done.“. Položky sa pritom jedna po druhej odškrtávajú a ukazovateľ priebehu sa plní. Potom príde „And…“, odškrtne sa posledná položka Go live a stav sa zmení na Live.">
  </picture>
</p>

<p align="center">
  <sub>Titulky slovo po slove povedia všetko aj bez zvuku.</sub>
</p>

- **Titulky vznikajú na tvojom Macu.** NVIDIA Parakeet v3 prepisuje priamo na ňom 25 európskych jazykov a pri každom slove vie, kedy zaznelo.
  Na karte Titulky v editore klikni na **Vytvoriť prepis** a titulky sa ukážu v náhľade aj v MP4.
  Vyber si ich po riadkoch alebo po slovách, s prelínaním alebo posunom.
  Prepis vytvorí aj karta Prepis, ale titulky nezapne: na to je **Zobraziť titulky** na karte Titulky.
  Tých 25 jazykov je angličtina, bulharčina, čeština, dánčina, estónčina, fínčina, francúzština, gréčtina, holandčina, chorvátčina, litovčina, lotyština, maďarčina, maltčina, nemčina, poľština, portugalčina, rumunčina, ruština, slovenčina, slovinčina, španielčina, švédčina, taliančina a ukrajinčina.
- **Hlas ako zo štúdia.** DeepFilterNet3 stíši priamo na tvojom Macu šum v pozadí, de-esser zjemní ostré S a pomalé vyrovnávanie sa postará, aby bolo počuť aj tiché vety.
  Hlas hrá na -14 LUFS ako videá na webe a limiter stráži, aby nič nechrčalo.
- **Čistý záber, zvyšok je na tebe.** Nové nahrávky ukazujú obrazovku od okraja po okraj.
  Vyber tapetu a Grip pridá aj okraje, aby ju bolo vidno, a obe zmeny odvoláš jedným krokom.
  Zaoblené rohy a jemný tieň nastavíš posuvníkom.

## Strihaj video ako text
<!-- en edit-a-video-like-a-doc e6ce922e2919 -->

<p align="center">
  <img src="../../../.github/readme/editor.webp" width="100%" alt="Editor Gripu: v náhľade je lupa nad tlačidlom Create project a pod ňou titulok, v prepise sú tri prečiarknuté výplnkové slová a na časovej osi je zoom a lupa nad klipmi, rozdelenými tam, odkiaľ tie slová zmizli.">
</p>

- **Strih podľa prepisu.** Vyber slová, stlač Delete a zmiznú aj z videa.
  Grip nájde výplnkové slová aj dlhé pauzy: jedným kliknutím ich všetky označíš, druhým vystrihneš slová alebo skrátiš pauzy.
  Pauza dlhšia ako 1 s sa skráti na 0,5 s, no ak je v nej kliknutie, stlačený kláves alebo rolovanie, Grip ju nechá na pokoji.
  Výplnkové slová sú zvuky ako „ehm“ a „eee“, nikdy nie skutočné slová ako „proste“.
  Grip ich pozná v 14 z tých 25 jazykov: v angličtine, češtine, dánčine, francúzštine, holandčine, nemčine, poľštine, portugalčine, ruštine, slovenčine, španielčine, švédčine, taliančine a ukrajinčine.
  Titulok opravíš dvojitým kliknutím na slovo.
- **Časová os na klávesnicu.** `C` strihne, `X` vymaže a prisunie zvyšok, `Z` pridá zoom a cez `⌘K` sa dostaneš ku každej akcii.
  Klipy kopíruj, vkladaj, duplikuj a spájaj, zruš skrátenie alebo vráť čokoľvek, čo je vystrihnuté.
  Zoomy, rozloženia kamery a masky majú stopy nad videom a stopa sa ukáže, až keď v nej niečo je.
  Vyber stopu a strihy aj mazanie platia len pre ňu, ostatné stopy ostanú, ako sú.
- **Na klipoch vidíš, čo v nich je.** Každý klip ukazuje obrázky zo svojej nahrávky.
  Potiahni klip na nové miesto a jeho zoomy aj titulky idú s ním.
- **Skracovanie na snímku presne.** Potiahni okraj klipu a v náhľade vidíš presne tú snímku, na ktorej si, a v lupe na skracovanie sa posúvaš po jednej.
- **Orež** nahrávku na to, na čom záleží, a zoomy budú mieriť dovnútra výrezu.
  V okne na orezanie vyber tvar a potom **Vyplniť**, aby ho nahrávka vyplnila, alebo **Vmestiť**, aby v ňom bola celá.
- **Rýchlosť bez šmolkov.** Každý klip môže ísť od 0.25× do 8× a výška hlasu ostane.
- **Povedz vetu znova hlasovým komentárom.** Stlač `V` a hovor k videu od prehrávacej hlavy: mikrofón z nahrávky sa pod tebou stíši, no jej systémový zvuk hrá ďalej.
  Nový hlas dostane rovnaké vylepšenie a v titulkoch bude to, čo hovoríš.
- **Zvuk a kurzor pre každý klip zvlášť.** Mikrofón aj systémový zvuk nastavíš od úplného ticha po 200 %, a v jednom klipe môžeš skryť kurzor alebo vypnúť jeho vyhladenie.
  Pod tým všetkým hrá hudba v pozadí, dokola a bez medzery.
- **Rozloženia kamery.** Obraz v obraze, celá obrazovka, rozdelená obrazovka alebo kamera skrytá, a každá zmena je animovaná.
  Rozdelená obrazovka ukáže celú nahrávku v každom formáte.
  Pri obraze v obraze, alebo keď je kamera skrytá, závisí od formátu, koľko z nahrávky vidno.
- **Masky.** Rozmaž alebo rozpixeluj, čo je citlivé, alebo zvýrazni, na čom záleží.
  Naraz vidno jednu masku a na svojom mieste sa drží aj pri zoomoch.
  Rolovanie nesleduje: keď sa stránka pohne, to, čo zakrýva, môže spod nej vykĺznuť.
  Maska zakryje exportované video a v projekte ostane aj to, čo je pod ňou.
- **Nič nepokazíš.** Surová nahrávka sa nikdy nezmení.
  Úpravy sa ukladajú priebežne a každá sa dá odvolať.

## Uprav si to podľa seba
<!-- en make-it-yours 623d98ba0875 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/macbook-light.avif">
    <img src="../../../.github/readme/macbook.avif" width="100%" alt="Kalendár v rámiku MacBooku na tapete z čierneho hodvábu nasvieteného od modrej po oranžovú: obraz sa priblíži, keď niekto ťahaním vytvorí novú udalosť, napíše „Design review“, pozve Mayu Chen, vyberie šalviovú farbu a udalosť uloží, a potom sa vráti na celý notebook s novou udalosťou v týždni.">
  </picture>
</p>

<p align="center">
  <sub>Rámik MacBooku a tapeta, obe pridané až po nahrávaní.</sub>
</p>

<p align="center">
  <img src="../../../.github/readme/wallpapers.webp" width="100%" alt="Mriežka 28 tapiet Gripu: svetlé jarné duny, teplé duny pri západe slnka, ružové a fialové záhyby, žiarivé farby na tmavomodrej, perleťové záhyby, sivý hodváb na čiernej a neónové žiary, šmuhy a kruhy.">
</p>

- **166 tapiet** v 7 kolekciách: Jar, Západ slnka, Žiarivé, Energia, Dúhové, Polnoc a Neón.
  Každú kreslí GPU naživo, takže je ostrá v každej veľkosti aj v každom formáte.
  Alebo použi tapety z macOS, prechod, farbu či akýkoľvek obrázok, ak chceš, aj rozmazaný.
  Vlastný obrázok pridaj raz a bude ťa čakať v každom projekte.
- **Obruba** okolo nahrávky v ľubovoľnej farbe.
- **Rámiky zariadení** pre MacBook, iPhone a iPad.
- **Každý formát:** 16:9, 9:16, 4:5, 1:1 alebo vlastný.
  „Automatický“ prispôsobí tvar videa nahrávke a široký formát, napríklad 16:9, ju tiež ukáže celú.
  Vyber v menu s formátmi 1:1, 4:5 alebo 9:16 a široká nahrávka vyplní celú výšku: jej boky ostanú mimo obrazu a záber ide za kurzorom.
  Z nahrávky 16:10 vidno asi 62 % šírky v 1:1, 50 % v 4:5 a 35 % v 9:16.
  Ak chceš určiť, ktorú časť vidno, otvor **Orezať**, vyber tam tvar a potom **Vyplniť**: časť, ktorú vyznačíš, vyplní celý tvar a nehýbe sa.
  Keď tam vyberieš **Vmestiť**, celá nahrávka sa zmestí dovnútra tvaru, na pozadie, a zoomy fungujú ako v širokom videu.
  V menu s formátmi potom stojí „Vmestiť do 9:16“, a keď v ňom vyberieš formát, nahrávka znova vyplní celú výšku.
- **Štýly kamery:** kruh, zaoblený tvar alebo štvorec, zrkadlovo aj normálne, s odstránením pozadia, sledovaním tváre a skrytím, keď mlčíš.
  Farby jej doladíš hotovým štýlom alebo vlastným LUT zo súboru `.cube`.
- **Predvoľby** uložia celý vzhľad do prenosného súboru `.grippreset`, aj s obrázkami a voľbou **Vmestiť**.

## Export a zdieľanie
<!-- en export-and-share 2ffaf67b4c94 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/formats-light.avif">
    <img src="../../../.github/readme/formats.avif" width="100%" alt="Jedna nahrávka chatu exportovaná tromi spôsobmi a prehrávaná vedľa seba: 16:9 na YouTube, 1:1 na LinkedIn a 9:16 na Reels. V každej sa záber drží toho, čo sa deje: niekto otvorí vlákno, odpíše „Safari + iOS look good. Ship it 🚀“, odošle to cez ⌘↩︎ a zareaguje 🎉.">
  </picture>
</p>

<p align="center">
  <sub>Jedna nahrávka, tri formáty.
  V štvorcovom a vysokom ide záber za kurzorom a boky nahrávky ostanú mimo.</sub>
</p>

- **MP4** v H.264 alebo HEVC, od 720p do 4K pri 30 alebo 60 fps.
  Kóduje ho mediálny engine tvojho Macu s B-snímkami, rovno z GPU, takže pri rovnakej veľkosti ostane viac detailov.
  Kvalita ide od najväčšieho súboru po najmenší: „Štúdio“, „Siete“, „Web“ a „Úsporná“.
  Na začiatku sú nastavené „Siete“.
  Vyber limit veľkosti, 5, 10, 15 alebo 20 MB, a Grip súbor podeň zmestí.
- **GIF** má vlastnú paletu pre každú scénu, takže farby neblikajú, a k tomu počet opakovaní a rovnaké limity veľkosti.
- **Do súboru, do schránky alebo ako odkaz.** Exporty idú v pozadí jeden za druhým, kým ty striháš ďalej, a dávkový export spraví viac projektov naraz.
- **Titulky** ako SRT alebo VTT, ktoré sedia po každom strihu aj zmene rýchlosti.
- **Odkazy na zdieľanie** s komentármi na presnú sekundu, súkromné odkazy a počet zhliadnutí.
  Prvý odkaz projektu je verejný, aj ten z kartičky po nahrávaní: pozrie si ho každý, kto ho má.
  Ak chceš začať súkromným, vyber v editore cez **Zdieľať** možnosť **Súkromný odkaz** skôr, než ho vytvoríš.
  Každý ďalší odkaz na video je potom taký súkromný ako ten najnovší, ktorý projekt ešte má, aj keď vznikne na kartičke alebo ho vytvorí agent, ktorý nepovie, aký má byť.
  Nový odkaz na projekt sa rovnako riadi najnovším odkazom na projekt.
  Ak už žiadny nemá alebo sa odosielanie najnovšieho nepodarilo, Grip sa riadi tým, čo bolo naposledy: odkazom, ktorý vznikol alebo sa zmenil, na video aj na projekt, alebo voľbou v časti **Viditeľnosť**.
  Keď teda súkromný odkaz vymažeš, ďalší môže byť verejný: než ho vytvoríš, pozri sa cez **Zdieľať** na **Viditeľnosť**.
  Keď odkaz zmeníš na súkromný, dostane novú adresu a tá stará prestane fungovať.
  Odosielanie pokračuje aj po výpadku pripojenia alebo po reštarte.
  Zdieľať môžeš aj celý projekt na úpravy: druhá strana ho otvorí v Gripe jedným odkazom.
  Dostane s ním aj surovú nahrávku: čo je vystrihnuté, čo je pod rozmazaním či inou maskou, aj každý kláves, ktorý pri nahrávaní stlačíš, okrem tých v poliach s heslom.

## Súkromie od základu
<!-- en private-by-design 068e677670e3 -->

Nahrávanie, strih, prepis aj odstránenie pozadia sa dejú priamo na tvojom Macu.
Na nahrávanie ani strih netreba účet a na bestboy.dev sa prihlásiš raz, až keď chceš zdieľať odkaz.
Prihlásiš aj odhlásiš sa pravým kliknutím na ikonu na lište.
Zdieľanie sa v nastaveniach vypnúť nedá: video alebo projekt sa odošle, len keď ho zdieľaš ty alebo agent.
V projekte je viac, než ukazuje video, takže ak má surová nahrávka ostať u teba, zdieľaj video.
Grip zdieľa štatistiky používania, napríklad že sa skončila nahrávka alebo export, a nikdy nie to, čo nahrávaš.
Keď je Grip prihlásený, ide s nimi tvoj účet.
Keď nie je, ide s nimi náhodné ID tejto inštalácie, ktoré sa s tebou ani s tvojím účtom nikdy nespojí.
Rátajú aj dni, v ktorých Grip používaš, a kroky úvodného nastavenia, ku ktorým sa dostaneš, každý len raz.
Úvodné nastavenie ti o nich povie a vypneš ich v Nastaveniach: Grip potom pošle ešte jeden posledný údaj bez ID a ID inštalácie vymaže.
S `DO_NOT_TRACK=1` neposiela Grip žiadne, ale aktualizácie hľadá ďalej.
Záznamy o páde ostávajú na tvojom disku.
Na internet sa Grip pripája len kvôli týmto veciam a kvôli ničomu inému:

- **Aktualizácie** z `github.com`: kontrola, keď sa Grip otvorí, a potom asi každé 4 hodiny, a nakoniec stiahnutie.
  S kontrolou ide náhodné ID tejto inštalácie, iné než to v štatistikách.
- **Štatistiky používania** na `bestboy.dev`: tie spomenuté vyššie, kým ich nevypneš.
- **Rečový model** z `huggingface.co`: asi 670 MB, raz, pri prvom prepise, ktorý si vypýtaš ty alebo agent.
- **Tvoj účet** na `bestboy.dev`: keď sa prihlásiš alebo odhlásiš, a kým je Grip prihlásený, aj vždy, keď v editore otvoríš nahrávku.
- **Odkazy na zdieľanie** na `bestboy.dev`: keď video alebo projekt odošleš ty alebo agent, keď zmeníš, kto sa môže pozerať, alebo odkaz vymažeš, a keď otvoríš **Zdieľať**, kde sa načítajú zhliadnutia a počet komentárov.
  Prerušené odosielanie pokračuje, keď sa Grip znova otvorí.
- **Komentáre pri odkaze** na `bestboy.dev`: keď ich agent číta alebo na ne odpovedá.
- **Zdieľaný projekt** z adresy v jeho odkaze: keď ten odkaz otvoríš v Gripe.
- **Stránka, ktorú nahráva agent**, na adrese, ktorú agent zadá: načíta sa ako v prehliadači, so všetkým, čo na nej je.

Odkazy, na ktoré klikneš, napríklad táto príručka v menu Pomocník, sa otvoria v prehliadači.

Grip býva na lište, a keď sa otvára pri prihlásení, spustí sa tam potichu.
Aktualizácie sa sťahujú v pozadí a nainštalujú sa samy, keď pri Macu nie si, nikdy nie počas nahrávania či exportu.

## Skratky
<!-- en shortcuts 59ca4d416da8 -->

| Kdekoľvek | |
| --- | --- |
| **Tvoja skratka** | Otvorí prekrytie alebo zastaví nahrávanie (nastavíš ju pri úvodnom nastavení alebo v Nastaveniach) |
| **⌥⇧⌘P** | Pozastaví nahrávanie alebo v ňom pokračuje |
| **⌥⇧⌘D** | Kreslenie na obrazovku počas nahrávania |
| **⌥⇧⌘⌫** | Vymaže nahrávku, ale najprv sa opýta |
| **⌥⌘.** | Spustí alebo zastaví teleprompter s poznámkami rečníka |

| V prekrytí | |
| --- | --- |
| **↩︎** | Nahrá oblasť, okno alebo obrazovku; s vybraným nástrojom na kreslenie skopíruje snímku |
| **Z** | Počas odpočítavania: zapne alebo vypne automatický zoom |
| **⌘C** | Skopíruje snímku |
| **A R P T B** | Šípka, obdĺžnik, pero, text, pixelizácia |
| **Z** (drž) | Kým meníš veľkosť oblasti: lupa nad ňou |
| **⇧** (drž) | Na rohu: rovnaká medzera na oboch stranách |
| **Esc** | Zavrie prekrytie |

| Počas prezentácie | |
| --- | --- |
| **1** / **2** / **3** | Zmrazená obrazovka / prázdna tabuľa / obrazovka naživo |
| **A R P T B** / **E** | Šípka, obdĺžnik, pero, text, pixelizácia / guma |
| **V** | Ukazovateľ: na obrazovke naživo majú myš aj klávesy tvoje apky, kým na paneli neklikneš na nástroj |
| **⌘Z** | Odvolá posledný krok |
| **Tvoja skratka** / **Esc** | Zavrie prezentáciu / zavrie ju tiež, len nie na obrazovke naživo s ukazovateľom |

| V editore | |
| --- | --- |
| **Space** | Prehrá alebo pozastaví |
| **C** alebo **⌘B** | Strihne pri prehrávacej hlave |
| **Q** / **W** | Vymaže začiatok klipu až po prehrávaciu hlavu / jeho koniec od prehrávacej hlavy |
| **S** alebo drž **⌥** | Nástroj na rozdelenie |
| **X** | Vymaže a prisunie zvyšok |
| **Z** / **1**-**9**, **0** / **E** | Pridá zoom / nastaví mu úroveň od 1.5× do 6× / zapne ho alebo vypne |
| **B** | Pridá rozmazanie |
| **L** / **M** | Pridá rozloženie kamery / stíši klip |
| **V** | Začne nahrávať hlasový komentár a zastaví ho |
| **← →** / **↑ ↓** | Posun o 0,5 s (s **⇧** o 1 s) / skok na predošlý či ďalší strih |
| **Home** / **End** | Na začiatok / na koniec |
| **⌘C** / **⌘V** / **⌘D** | Skopíruje / vloží pri prehrávacej hlave / duplikuje |
| **⌘X** / **⌘A** | Vystrihne výber, aby sa dal vložiť inam / vyberie všetko |
| **⌘Z** / **⇧⌘Z** | Odvolá / obnoví |
| **⌘+** / **⌘-** / **⌘0** | Priblíži časovú os / vzdiali ju / zobrazí ju celú |
| **⌘E** / **⇧⌘E** | Zopakuje posledný export, prvý raz otvorí menu exportu / otvorí menu exportu |
| **⌘C** / **⌘S** | Pri snímke obrazovky: skopíruje obrázok / uloží ho na plochu |
| **⌘O** / **⌘I** | Otvorí projekt / importuje video |
| **⇧⌘R** | Zobrazí projekt vo Finderi |
| **⌘,** | Otvorí Nastavenia |
| **⌘K** | Menu príkazov, v ktorom vyhľadáš každú akciu |

| V okne na orezanie | |
| --- | --- |
| **← → ↑ ↓** | Posunie výrez o 1 px, s **⇧** o 10 px |
| **⇧** / **⌥** (drž) | Pri zmene veľkosti: zachová tvar / mení veľkosť od stredu |
| **↩︎** / **Esc** | Oreže nahrávku / zavrie okno a nič nezmení |

Grip ovládneš aj z Raycastu, z apky Skratky alebo zo skriptu, cez odkazy `grip://`:

```sh
open "grip://record?mode=area"   # opens the picker, and you start the recording; also display, window, device; no mode opens the last one
open "grip://stop"               # finishes the recording
open "grip://open?path=/Users/me/Movies/Demo.grip"
open "grip://open?url=https://bestboy.dev/v/x7Kq2mP9aB3c"   # a shared project
```

## Agenti
<!-- en agents d8ced593cb7e -->

Grip je server MCP: apky s agentmi vedia cez jeho nástroje nájsť tvoje projekty, strihať ich, zrýchliť, pridať im zoomy a titulky, exportovať ich a zdieľať.
Keď máš projekt otvorený v editore, úpravy sa v ňom objavia pred tvojimi očami, ako jeden krok, ktorý sa dá odvolať.
Agent číta aj komentáre, ktoré kolegovia nechajú pri odkaze, každý aj s časom, miestom vo videu a snímkou, ku ktorej patrí.
Opraví, čo treba, potom odpovie v každom vlákne a uzavrie ho.
Žiadny nástroj nič nevymaže, export nikdy neprepíše súbor a agent, ktorý Grip potrebuje, ho spustí na lište.

Pridaj Grip do Claude Code:

```sh
claude mcp add --scope user grip -- /Applications/Grip.app/Contents/Resources/grip-mcp
```

Pre Claude Desktop ho pridaj do `~/Library/Application Support/Claude/claude_desktop_config.json`.
Grok Build (predtým Cursor) berie ten istý JSON v `~/.cursor/mcp.json` a Devin Desktop (predtým Windsurf) v `~/.config/devin/mcp_config.json`:

```json
{
  "mcpServers": {
    "grip": { "command": "/Applications/Grip.app/Contents/Resources/grip-mcp" }
  }
}
```

Príkaz aj JSON nájdeš v Nastaveniach v sekcii Agenti, s tlačidlami „Kopírovať“.

Agent, ktorý zmení webovú apku, vie tú zmenu aj nahrať a nikto pri klávesnici byť nemusí.
`record_demo` otvorí stránku tam, kde ju nikto nevidí, kliká, prechádza kurzorom, píše, stláča klávesy, roluje a čaká, a kurzor sa pri tom hýbe ako v ľudskej ruke.
Výsledkom je bežný projekt Gripu s plynulým kurzorom, efektmi kliknutia a s automatickým zoomom, ak ho máš v Nastaveniach zapnutý, a k tomu MP4, GIF, jedna snímka na každý krok, a ak si ho agent vypýta, aj odkaz na zdieľanie.
Ako veľmi sa priblíži, závisí od vybranej intenzity a od veľkosti stránky.
Pri predvolenej veľkosti 1440 × 900, bez predvoľby a s intenzitou „Jemne“, ktorá je nastavená na začiatku, sa demo prehrá celé naširoko, bez zoomu.
Pri „Vyvážene“ sa kamera priblíži na 1.3× a pri „Zblízka“ na 1.65×.
`say` dá kroku názov a na odkaze je z neho kapitola.
Keď agent dostane odkaz na staršie demo, nové video sa stane jeho ďalšou verziou, takže pull request alebo chat s tým odkazom ukáže opravu bez nového príspevku.
Súbory sa uložia do priečinka, do ktorého išiel tvoj posledný export, alebo na plochu, ak ešte žiadny nebol.
Limit veľkosti pre ne neplatí, rovnako ako pre žiadny export od agenta, takže GIF z dlhého dema môže mať aj viac ako 10 MB.
Povolenie Nahrávanie obrazovky a systémového audia na to netreba, a keď niektorý krok zlyhá, dozvieš sa, ktorý a prečo, a nič sa neuloží.

Každý nástroj spustíš aj zo shellu, pre skripty a agentov bez MCP:

```sh
grip=/Applications/Grip.app/Contents/Resources/grip
$grip                                  # list the tools
$grip list_projects
$grip record_demo '{"url": "http://localhost:5173", "steps": [
  {"type": "Ship it", "into": "#task", "say": "Add a task"},
  {"click": "text=Add task"},
  {"wait": "text=\"Ship it\""}]}'
```

Príkaz vypíše odpoveď a jej dáta ako JSON, obrázky uloží do dočasného priečinka a vypíše cesty k nim, a keď volanie zlyhá, skončí s nenulovým návratovým kódom.

Export, zdieľanie, prepis alebo demo, ktoré trvá dlhšie ako 45 s, odpovie v tej chvíli so stavom `running` a práca beží ďalej.
Na zvyšok počká `export_status` s id z tej odpovede a pri prepise sa znova zavolá `transcribe_project`.

## Pod kapotou
<!-- en under-the-hood d93892bb5a14 -->

Grip stojí na troch pravidlách, takže bežné chyby nahrávacích programov v ňom nemajú ako vzniknúť.

- **Surové zdroje v samostatných stopách.** Obrazovka bez kurzora, kamera, mikrofón, systémový zvuk a záznam udalostí z myši a klávesnice.
  Kurzor sa kreslí nanovo z udalostí, a práve preto sa dá vyhladiť, skryť aj doplniť efektmi kliknutia.
- **Jedna mapa času.** Každý zoom, slovo v titulkoch aj stlačený kláves žije v čase zdroja a do videa sa dostane cez jednu spoločnú mapu strihov a zmien rýchlosti.
  Titulky a zvuk držia spolu aj po stovkách strihov.
- **Čisté vykresľovanie.** Snímka v čase *t* je funkcia projektu a *t*.
  Náhľad aj export majú spoločný renderer WebGPU a spoločný graf zvuku, takže sedia snímka po snímke.

Z čoho je postavený: apka v Electrone a Svelte 5, doplnok v Ruste (napi-rs, objc2) pre ScreenCaptureKit, AVFoundation, zachytávanie udalostí cez CoreGraphics, Vision a kódovanie cez VideoToolbox, kompozítor WebGPU, z ktorého snímky idú do VideoToolbox bez toho, aby opustili GPU, WebCodecs na dekódovanie a [mediabunny](https://github.com/Vanilagy/mediabunny) na muxovanie.

## Zostav si Grip zo zdrojového kódu
<!-- en build-from-source ad9e88e41a76 -->

Potrebuješ macOS 15 alebo novší na Macu s čipom Apple, Node 24, Rust a nástroje príkazového riadka Xcode.

```sh
git clone https://github.com/bestboystudio/grip && cd grip
npm ci
npm run build:native   # the Rust addon
npm run dev            # the app, with hot reload
```

Nemáš čas nahrávať? Vygeneruj si 24-sekundový ukážkový projekt (treba na to `ffmpeg`) a otvor ho:

```sh
npx electron scripts/fixture/make.ts
npm run dev -- --open ".context/fixtures/Demo #1 ✨ café.grip"
```

Kontroly spustíš cez `npm test`, `npm run check` a `cd native && cargo test`.
