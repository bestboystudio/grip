# Příručka ke Gripu
<!-- en grip-guide 2b4703a734f7 -->

<!-- languages -->
<p align="center">
  <a href="../../guide.md">🇺🇸&nbsp;English</a> ·
  <a href="../id/guide.md">🇮🇩&nbsp;Bahasa&nbsp;Indonesia</a> ·
  <a href="guide.md">🇨🇿&nbsp;Čeština</a> ·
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
  <sub>Tuhle stránku jsme přeložili automaticky. Něco zní divně? <a href="https://github.com/bestboystudio/grip/issues/new?template=translation.yml&language=cs&where=guide">Dej nám vědět</a></sub>
</p>
<!-- /languages -->

Všechno, co Grip umí, v jednom souboru: snímky a nahrávky, prezentace, co se vyladí samo, editor, vzhled, export, soukromí, klávesové zkratky, agenti, jak Grip funguje uvnitř a jak si ho sestavit.
Krátká verze je [README](README.md).

## Jedna zkratka na snímky i nahrávky
<!-- en capture-in-one-keystroke 1779d456f672 -->

Stiskni svou zkratku, klidně i tu, kterou dělá snímky macOS, nebo klikni na ikonu na řádku nabídek.
Obrazovka se zmrazí pod překryvem Gripu, v posledním režimu.
Tažením vyber oblast, nebo klikni na tu minulou: její obrys tam pořád je.
Zkopíruj ji, nebo ji nahraj, a než ji zkopíruješ, kresli rovnou na zmrazenou obrazovku.

Grip čeká na řádku nabídek, takže překryv je na obrazovce **8 ms** po stisknutí zkratky.
To je 12krát rychleji než nejrychlejší mrknutí (asi 100 ms), 2krát rychleji než jedno mávnutí křídel kolibříka (asi 20 ms) a stokrát by se to vešlo do jednoho úderu srdce v klidu (asi 0,8 s).
Zmrazený obraz přijde asi o 100 ms později: tak dlouho trvá macOS, než předá celou obrazovku.

<p align="center">
  <img src="../../../.github/readme/capture.webp" width="100%" alt="Překryv Gripu na zmrazené obrazovce: vybraná oblast webové aplikace, v ní červený obdélník kolem pole Project name, červená šipka s textem „Name it, then create“ mířící na tlačítko Create project, žlutá čára perem pod nadpisem a dva rozpixelované názvy projektů. Vedle oblasti je sloupec s šipkou, obdélníkem, perem, textem, pixelizací a šesti barvami, pod ní panel s tlačítkem Copy ⌘C.">
</p>

<p align="center">
  <sub>Jedna zkratka, pár čar a ⌘C dá snímek do schránky.</sub>
</p>

- **Nahraj to.** Stiskni **↩︎**, proběhne odpočet 3-2-1 a nahrává se.
  Odpočet ukáže, jestli je zapnutý automatický zoom, a **Z** ho přepne.
  Tlačítkem zdroje vybereš celou obrazovku, jedno okno, oblast, nebo iPhone či iPad přes USB, a tvůj poslední výběr na něm zůstane vidět.
  iPhone nebo iPad drž celou nahrávku stejně: když ho v půlce otočíš, bude video od té chvíle ležet na boku.
  Kamera, mikrofon a systémový zvuk mají vedle něj každý svou ikonu.
  Systémový zvuk je všechno, co hrají ostatní aplikace, takže jsou v něm i hlasy z hovoru.
- **Nebo udělej snímek.** **⌘C** oblast hned zkopíruje a **Uložit na plochu** na malé kartičce, která pak vyskočí, z ní udělá i soubor.
  Když vybíráš obrazovku nebo okno, zkopíruje **⌘C** právě to. Okno vyjde samotné, s průhlednými rohy.
  Snímek, který odsud zkopíruješ nebo uložíš, si nechá barvy Display P3, se kterými pracuje macOS.
  Videa vycházejí v sRGB a snímek, který vyladíš v editoru, taky.
- **Nejdřív do něj kresli.** Šipka, obdélník, pero a text v šesti barvách a pixelizace, každé na jedné klávese (**A R P T B**).
  Pero kreslí plynulou čáru, která se při rychlém tahu ztenčí, a u stylusu záleží na tom, jak přitlačíš.
  Zatáhni za tečku uprostřed šipky a ohneš ji.
  Obdélník, text i rozpixelované místo přesuneš tažením a každý tah jde vrátit zpět.
  Jakmile vybereš nástroj, kopíruje snímek i **↩︎**: co tady nakreslíš, to se do nahrávky nedostane.
- **Nastav přesnou velikost.** Táhni za úchyty, napiš rozměr, zamkni 16:9, 4:3, 1:1 nebo 9:16, nebo dej oknu předvolenou velikost.
  Velikost oblasti je v pixelech.
  Předvolby oken jsou v bodech: 1280 × 720 vyjde na obrazovce Retina jako 2560 × 1440 pixelů.
  Aby Grip mohl změnit velikost okna, potřebuje „System & App Protection Override“ (před macOS 27 „Zpřístupnění“).
  Na macOS 27.0 až 27.2 se to oprávnění jmenuje „Ovládání zařízení a přístup k datům“.
  Když měníš velikost, rozdělí čáry oblast na třetiny.
  Modré čáry měří v pixelech, jak daleko je to od stran, za které táhneš, k tomu, co je na obrazovce, a **Shift** na rohu obě mezery srovná.
  Podrž **Z** a nad pixely, na které míříš, máš skleněnou lupu.
  Zatlač oblast do kraje obrazovky a ta ustoupí, takže okraj na snímku dostane i okno, které je až u kraje.
- **Panel nástrojů, který si tě najde.** Jde za kurzorem na obrazovku, na které pracuješ, a když na tlačítko najedeš myší, ukáže jeho název a klávesu, pokud nějakou má.

### Při nahrávání
<!-- en while-you-record 3521b5cb3141 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/ink-light.avif">
    <img src="../../../.github/readme/ink.avif" width="100%" alt="Návrh landing page na tapetě z černého hedvábí nasvíceného od modré po oranžovou: ukážou se klávesy ⌥⇧⌘D, červená čára zakroužkuje nadpis „Get paid in days, not weeks.“, šipka sjede k tlačítku Start free trial a další čára podtrhne cenu $24. Obraz se oddálí na celou stránku a čáry zmizí.">
  </picture>
</p>

<p align="center">
  <sub>Při nahrávání stiskni ⌥⇧⌘D a kresli na obrazovku.
  Čáry samy zmizí.</sub>
</p>

- **Kamera, mikrofon a systémový zvuk podle jedněch hodin**, takže hlas sedí na rty i po několika hodinách.
- **Kolečko s kamerou** hned pod kamerou Macu, takže se díváš do objektivu.
  Když na něj najedeš myší, zprůhlední. Přetáhneš ho kamkoliv a ve videu není: kam kameru dát, vybereš až v editoru.
- **Kreslení na obrazovku** přes **⌥⇧⌘D**.
  Čáry mizí na obrazovce přesně tak, jak pak zmizí ve videu.
- **Poznámky řečníka** v rolujícím prompteru, který vidíš jen ty.
- **Grip se do záběru neplete.** Jeho okna v nahrávce nikdy nejsou a skrýt se dají i ikony na ploše.
  Když máš víc obrazovek, otevře se ovládání nahrávky tam, kde byl panel nástrojů, a zůstane tam, ať myš jede kamkoliv.
- **Pozastav, pokračuj, nebo smaž** nahrávku z ovládání nahrávky, z řádku nabídek, nebo zkratkou.
  **Znovu** je tlačítko v ovládání a začne nahrávku od začátku.
  Než o nahrávku jedním nebo druhým přijdeš, Grip se vždycky zeptá.
- **Upozornění, na kterých záleží.** Když mikrofon ztichne nebo se odpojí, Grip ti to řekne, dokud se nahrávka dá zachránit.

### Prezentuj při hovoru
<!-- en present-on-a-call 6384687dd0f2 -->

<p align="center">
  <img src="../../../.github/readme/present.webp" width="100%" alt="Prezentace v Gripu na sdílené obrazovce: dashboard s tržbami je zmrazený pod prezentační lištou a na ní jsou Capture, pozadí Frozen, Blank a Live, nástroje na kreslení s vybraným perem, šest barev, vrácení zpět a smazání všeho. Červená čára zakroužkovala skok v grafu MRR growth, od slov „Launch day“ na něj ukazuje červená šipka a žlutá čára podtrhává $84,210 MRR.">
</p>

<p align="center">
  <sub>Prezentace při hovoru: obrazovka se zmrazí a pero je připravené.</sub>
</p>

Sdílej obrazovku, stiskni svou zkratku a na panelu nástrojů klikni na **Prezentovat**.
Obrazovka, na které máš kurzor, se zmrazí a pero je připravené, takže můžeš lidem na hovoru hned kreslit.

- **Tři pozadí.** Kresli na zmrazenou obrazovku (**1**), na prázdnou tabuli (**2**), nebo na živou obrazovku (**3**).
  Každé má vlastní kresbu i vlastní vracení zpět a jedno se prolne do druhého.
  Když se z živé obrazovky vrátíš na zmrazenou, zmrazí ji Grip tak, jak vypadá teď, a bez kresby.
- **Stejné nástroje jako na snímku.** Šipka, obdélník, pero a text v šesti barvách a pixelizace (**A R P T B**) a k nim guma (**E**), která smaže každý tvar, přes který přejede.
  Pixelizace potřebuje mít pod sebou pixely, takže funguje na zmrazené obrazovce.
  **Smazat vše** vezme všechno najednou a krok zpět to zase přinese.
- **Živá obrazovka zůstane tvoje.** Čáry na ní po pár sekundách samy zmizí, stejně jako v nahrávce.
  Vyber ukazatel (**V**) a myš i klávesy zase patří tvým aplikacím pod lištou.
  Když pak stiskneš **P**, dostane ho tvoje aplikace, takže ke kreslení se vrátíš kliknutím na pero v liště.
- **Lišta, kterou přesuneš.** Přetáhni ji za úchyt na levém konci.
  Každá obrazovka si pamatuje, kde na ní zůstala, a když ji pustíš blízko původního místa, vrátí se na něj.
- **Zpátky ke snímkům a nahrávkám.** **Zachytit** na liště otevře panel nástrojů a prezentaci zavře tvoje zkratka nebo zavírací tlačítko na liště.
  Zavře ji i **Esc**, jen ne na živé obrazovce s ukazatelem: tam tu klávesu dostane tvoje aplikace, takže nejdřív vyber na liště nějaký nástroj.

Když tvoji obrazovku sdílí jiná aplikace, stojí na tlačítku **Prezentovat** na panelu nástrojů „Tvoje obrazovka se sdílí“.
Grip sám od sebe prezentaci nikdy nespustí: otevíráš ji ty, takže rozhoduješ ty.
Z tvých nahrávek Grip vlastní okna vynechává, ale prezentace je tu od toho, aby byla vidět, takže ji aplikace, která obrazovku sdílí, ukáže.

### A sdílej to, než vypadneš z tempa
<!-- en then-share-it-before-you-leave-the-flow 2f784d36f712 -->

Po každé nahrávce vyskočí malá kartička:

- **Zkopírovat** ti dá do schránky MP4 pod 20 MB, které stačí vložit.
  Aby se vešla i delší nahrávka, klesne nejdřív na 30 fps a pak se zmenší obraz.
  Široká nahrávka delší než asi 11 minut se nevejde a Grip ti to řekne: zkrať ji, nebo ji exportuj bez limitu velikosti.
- **GIF** má pod 10 MB, akorát do README a do issues na GitHubu.
- **Odkaz** vede na stránku s videem, která funguje ještě dřív, než odesílání skončí.
- **Upravit** otevře celý editor.

Jakmile **Zkopírovat** nebo **GIF** vytvoří soubor, přetáhni náhled do jiné aplikace a pusť ho tam.
Snímek obrazovky přetáhneš hned.
**Nedávné** na řádku nabídek znovu otevře posledních sto snímků a nahrávek i tvoje nedávné projekty, s miniaturami a pod nadpisy s datem.

Na kartičce snímku je taky **Upravit**, kde ho vyšňoříš do příspěvku.
Snímek se otevře v editoru se vzhledem, jakým začínají nové nahrávky.
Vyber předvolbu, tapetu, okraje, rohy, stín a tvar: 16:9, 4:5, 1:1 nebo 9:16.
„Automatický“ a 16:9 ukážou široký snímek celý a ve zbylých třech zůstanou boky mimo, pokud v okně **Oříznout** nevybereš **Přizpůsobit**.
Dokresli do něj další šipky, obdélníky a text a pohni i s těmi, které máš nakreslené z překryvu.
**⌘C** obrázek zkopíruje a **⌘S** ho uloží na plochu, v původní velikosti snímku, nejvýš 8000 px na delší straně.
Stejně to funguje s jakýmkoliv PNG, které přetáhneš na Grip.

## Vyladí se to samo
<!-- en polished-by-default 04945d09c95c -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/loupe-light.avif">
    <img src="../../../.github/readme/loupe.avif" width="100%" alt="Dashboard s tržbami na tapetě z černého hedvábí nasvíceného od modré po oranžovou: skleněná lupa jede za kurzorem podél grafu MRR growth a zvětšuje popisek každého dne, vyjede nahoru k částkám Net new MRR a MRR a pak zvětší tlačítko Export CSV, které se mění na Exported.">
  </picture>
</p>

<p align="center">
  <sub>Skleněná lupa zvětší jedno místo a zbytek dashboardu zůstane vidět.</sub>
</p>

- **Automatický zoom.** Zapni ho v Nastavení a z klikání a psaní se stanou zoomy.
  Do té doby je vypnutý: nahrávka se přehraje tak, jak vznikla.
  Vyber styl: kamera přijede k tomu, na čem pracuješ, skleněná lupa to zvětší a obraz přitom stojí, nebo obojí.
  Ve stylu „Kamera“ obraz uvnitř zoomu stojí a jedno osamocené kliknutí zoom nedostane.
  Sílu vyber podle toho, jak velký má být text ve videu: „Jemně“, „Akorát“ nebo „Zblízka“.
  Jak blízko to bude, to Grip spočítá z velikosti obrazovky, kterou nahráváš, pro text velikosti 13 pt, jaký je na Macu běžný.
  Kde se text čte dobře i bez zoomu, často třeba v malém okně, tam žádný není.
  Velikost textu v tvojí aplikaci Grip neměří, takže když je menší, stiskni v editoru `Z` a přidej zoom.
  Každý zoom je obyčejná položka na časové ose: posuneš ji, načasuješ jinak, nebo vypneš.
  Vyber si plynulý přejezd, nebo svižný pohyb, který se rychle usadí.
- **Skleněná lupa.** Zvětši jedno místo a zbytek obrazovky nech vidět.
  Lupa stojí nad tím, na čem pracuješ, nebo jede za kurzorem podél grafu či řádku textu.
  Láme obraz jako opravdové sklo, a když se má natahovat, přepni ji na tekutou.
  Vyber jí velikost a každý další zoom, který přidáš, bude vypadat stejně jako ten poslední.
- **Ostrý text i zblízka.** Text, na který přiblížíš, zůstane ostrý v náhledu i v exportu a nic kvůli tomu nezapínáš.
- **Kurzor, na který je radost se dívat.** Grip ho kreslí znovu podle událostí: je vyhlazený, každé kliknutí trefí přesně, má rozmazání pohybem, a když stojí, zmizí.
  S každým kliknutím se vyboulí sama obrazovka a v lupě i v zoomu je to vidět taky.
  Nebo vyber osvětlenou vlnu, měkký kruh, či prstenec, který se kolem kliknutí stáhne, a k tomu zvuk kliknutí, větší kurzor, nebo kruh jako při dotyku.
- **Stisknuté klávesy ve videu.** Zkratky se ukážou jako klávesy macOS, podle rozložení tvojí klávesnice.
  Písmena, která píšeš, vidět nejsou nikdy a zkratky z jednoho písmena taky ne.
  Podrž při kliknutí **⇧**, **⌥** nebo **⌘** a video ukáže i to.
  Povol „System & App Protection Override“, ať Grip klávesy slyší: jinak ve videu žádné nejsou a psaní nepřidá zoom.
  Pole s hesly zůstávají soukromá.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/captions-light.avif">
    <img src="../../../.github/readme/captions.avif" width="100%" alt="Seznam úkolů před uvedením produktu s názvem Relay 2.0 launch: hlas mluví a velké titulky ukazují slovo za slovem „Okay, launch day.“, „Changelog, done.“, „Demo video, done.“ a „Pricing page, done.“, položky se přitom odškrtávají a ukazatel průběhu se plní. Pak zazní „And…“, odškrtne se poslední položka Go live a stav se přepne na Live.">
  </picture>
</p>

<p align="center">
  <sub>S titulky slovo za slovem je všechno jasné i bez zvuku.</sub>
</p>

- **Titulky, které vznikají na tvém Macu.** NVIDIA Parakeet v3 přímo na něm přepíše 25 evropských jazyků a u každého slova ví, kdy zaznělo.
  Klikni v editoru na záložce Titulky na **Vytvořit přepis** a titulky se ukážou v náhledu i v MP4.
  Vyber, jestli mají jít po řádcích, nebo po slovech, a jestli se mají plynule objevit, nebo přijet.
  Přepis uděláš i na záložce Přepis, ale titulky se tím nezapnou: to udělá až **Zobrazit titulky** na záložce Titulky.
  Všech 25 jazyků: angličtina, bulharština, čeština, dánština, estonština, finština, francouzština, chorvatština, italština, litevština, lotyština, maďarština, maltština, němčina, nizozemština, polština, portugalština, rumunština, ruština, řečtina, slovenština, slovinština, španělština, švédština a ukrajinština.
- **Hlas jako ze studia.** DeepFilterNet3 ztiší na tvém Macu šum na pozadí, de-esser zjemní ostré sykavky a pomalé vyrovnávání hlasitosti hlídá, aby byla slyšet i tichá místa.
  Hlas hraje na -14 LUFS jako videa na webu a limiter se stará, aby nic nechrčelo.
- **Čistý obraz, jak chceš ty.** Nové nahrávky ukazují obrazovku od kraje ke kraji.
  Vyber tapetu a Grip k ní přidá okraje, aby byla vidět. Jeden krok zpět zruší obojí.
  Na zaoblené rohy a měkký stín stačí potáhnout posuvníkem.

## Stříhej video jako text
<!-- en edit-a-video-like-a-doc e6ce922e2919 -->

<p align="center">
  <img src="../../../.github/readme/editor.webp" width="100%" alt="Editor Gripu: v náhledu je skleněná lupa nad tlačítkem Create project a pod ní titulek, v přepisu tři přeškrtnutá vycpávková slova a na časové ose zoom a lupa nad klipy, které jsou rozdělené tam, odkud ta slova zmizela.">
</p>

- **Střih podle přepisu.** Vyber slova, stiskni Delete a zmizí i z videa.
  Grip najde vycpávková slova i dlouhé pauzy: jedno kliknutí je všechny označí, druhé slova vystřihne nebo pauzy zkrátí.
  Pauza delší než 1 s se zkrátí na 0,5 s, pokud v ní není kliknutí, stisknutá klávesa ani rolování: takovou nechá Grip být.
  Vycpávková slova jsou zvuky jako „ehm“ a „eee“, nikdy skutečná slova jako „prostě“.
  Grip je zná ve 14 z těch 25 jazyků: v angličtině, češtině, dánštině, francouzštině, italštině, němčině, nizozemštině, polštině, portugalštině, ruštině, slovenštině, španělštině, švédštině a ukrajinštině.
  Dvojitým kliknutím na slovo opravíš titulek.
- **Časová osa hlavně na klávesnici.** `C` střihne, `X` smaže a přisune, `Z` přidá zoom a přes `⌘K` se dostaneš ke každé akci.
  Kopíruj, vkládej, duplikuj, spojuj klipy, resetuj zkrácení, nebo vrať cokoliv vystřiženého.
  Zoomy, rozložení kamery a masky leží ve stopách nad videem a stopa se objeví, až když v ní něco je.
  Vyber stopu a střihy i mazání platí jen pro ni. Ostatní zůstanou, jak jsou.
- **Klipy, na kterých je vidět, co v nich je.** Každý má na sobě obrázky ze svého kusu videa.
  Přetáhni klip jinam a jeho zoomy a titulky půjdou s ním.
- **Zkracování na snímek přesně.** Táhni za okraj klipu a náhled ukáže právě ten snímek. V lupě se posouváš po jednom.
- **Ořízni** nahrávku na to, na čem záleží, a zoomy budou mířit do výřezu.
  V okně Oříznout vyber tvar a pak **Vyplnit**, aby ho nahrávka vyplnila, nebo **Přizpůsobit**, aby v něm byla celá.
- **Rychlost bez šmoulů.** Kterýkoliv klip pustíš od 0.25× do 8× a výška hlasu se nezmění.
- **Přemluv větu mluveným komentářem.** Stiskni `V` a mluv přes video od přehrávací hlavy. Mikrofon z nahrávky je pod tím ztlumený a její systémový zvuk hraje dál.
  Nový hlas dostane stejné vylepšení a titulky ukážou, co říkáš teď.
- **Zvuk a kurzor pro každý klip zvlášť.** Mikrofon i systémový zvuk nastavíš od ticha po 200 % a v jednom klipu můžeš kurzor skrýt, nebo mu vypnout vyhlazování.
  Pod tím vším hraje hudba na pozadí, ve smyčce a bez mezery.
- **Rozložení kamery.** Obraz v obraze, celá obrazovka, rozdělená obrazovka, nebo skrytá, a každá změna je animovaná.
  Rozdělená obrazovka ukáže nahrávku celou v každém formátu.
  S obrazem v obraze nebo se skrytou kamerou záleží na formátu, kolik z nahrávky bude vidět.
- **Masky.** Rozmaž nebo rozpixeluj cokoliv citlivého, nebo zvýrazni, na čem záleží.
  Naráz se ukáže jen jedna maska a na svém místě drží i při zoomu.
  Za rolováním nejde: když se stránka pohne, může zpod ní zakrytá věc vyklouznout.
  Maska zakrývá video, které exportuješ, a v projektu zůstává i to, co je pod ní.
- **O nic nepřijdeš.** Syrová nahrávka se nikdy nezmění.
  Úpravy se průběžně samy ukládají a každou jde vrátit zpět.

## Podle tebe
<!-- en make-it-yours 623d98ba0875 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/macbook-light.avif">
    <img src="../../../.github/readme/macbook.avif" width="100%" alt="Kalendář v rámečku MacBooku na tapetě z černého hedvábí nasvíceného od modré po oranžovou: obraz se přiblíží, tažením vznikne nová událost, dostane název „Design review“, hosta jménem Maya Chen a šalvějovou barvu, uloží se a obraz se vrátí na celý notebook s novou událostí v týdnu.">
  </picture>
</p>

<p align="center">
  <sub>Rámeček MacBooku a tapeta, přidané až k hotové nahrávce.</sub>
</p>

<p align="center">
  <img src="../../../.github/readme/wallpapers.webp" width="100%" alt="Mřížka 28 tapet Gripu: světlé jarní duny, teplé duny při západu slunce, růžové a fialové záhyby, žhavé barvy na tmavě modré, perleťové záhyby, šedé hedvábí na černé a neonové záře, šmouhy a prstence.">
</p>

- **166 tapet** v 7 kolekcích: Jaro, Západ slunce, Zářivé, Energie, Perleť, Půlnoc a Neon.
  Každou kreslí naživo GPU, takže je ostrá v jakékoliv velikosti a v každém formátu.
  Nebo si vezmi tapety z macOS, přechod, barvu, či jakýkoliv obrázek, klidně rozmazaný.
  Vlastní obrázek přidáš jednou a čeká na tebe v každém projektu.
- **Vnitřní okraj** kolem nahrávky, v libovolné barvě.
- **Rámečky zařízení** pro MacBook, iPhone a iPad.
- **Všechny formáty:** 16:9, 9:16, 4:5, 1:1, nebo vlastní.
  „Automatický“ dá videu tvar nahrávky a celou ji ukáže i široký formát, třeba 16:9.
  Vyber v nabídce formátů 1:1, 4:5 nebo 9:16 a široká nahrávka vyplní výšku: boky zůstanou mimo obraz a záběr jde za kurzorem.
  Z nahrávky 16:10 je v 1:1 vidět asi 62 % šířky, ve 4:5 je to 50 % a v 9:16 je to 35 %.
  Která část to bude, vybereš v okně **Oříznout**: zvol tam tvar a pak **Vyplnit**. Část, kterou orámuješ, vyplní celý tvar a zůstane stát.
  Zvol tam **Přizpůsobit** a celá nahrávka se vejde dovnitř, na pozadí, a zoomy fungují jako v širokém videu.
  V nabídce formátů pak stojí „Přizpůsobit 9:16“, a když v ní vybereš jiný formát, nahrávka zase vyplní výšku.
- **Styly kamery:** kruh, zaoblený tvar, nebo čtverec, zrcadlově i normálně, s odstraněním pozadí, sledováním obličeje a skrytím, když nemluvíš.
  Barvy jí doladíš vestavěným vzhledem, nebo vlastním souborem LUT `.cube`.
- **Předvolby** uloží celý vzhled do přenosného souboru `.grippreset`, i s obrázky a s volbou **Přizpůsobit**.

## Export a sdílení
<!-- en export-and-share 2ffaf67b4c94 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/formats-light.avif">
    <img src="../../../.github/readme/formats.avif" width="100%" alt="Jedna nahrávka chatu exportovaná třikrát a přehrávaná vedle sebe: 16:9 na YouTube, 1:1 na LinkedIn a 9:16 na Reels. Ve všech se obraz drží toho, co se děje: otevře se vlákno, napíše se odpověď „Safari + iOS look good. Ship it 🚀“, odešle se klávesami ⌘↩︎ a přibude reakce 🎉.">
  </picture>
</p>

<p align="center">
  <sub>Jedna nahrávka, tři formáty.
  Čtvercový a vysoký jdou za kurzorem a boky nahrávky zůstanou mimo.</sub>
</p>

- **MP4** v H.264 nebo HEVC, od 720p do 4K při 30 nebo 60 fps.
  Kóduje ho hardwarový enkodér tvého Macu s B-snímky (B-frames), přímo z GPU, takže stejně velký soubor má víc detailů.
  Kvalita jde od největšího souboru po nejmenší: Studio, Sítě, Web a Úsporná.
  Začíná se na „Sítě“.
  Vyber limit velikosti 5, 10, 15 nebo 20 MB a Grip pod něj soubor dostane.
- **GIF** s paletou pro každou scénu, takže barvy neproblikávají, a k tomu počet opakování a stejné limity velikosti.
- **Do souboru, do schránky, nebo pod odkaz.** Exporty čekají ve frontě na pozadí, zatímco stříháš dál, a hromadný export udělá mnoho projektů najednou.
- **Titulky** jako SRT nebo VTT, které sedí po každém střihu i změně rychlosti.
- **Odkazy** s komentáři k přesné sekundě, soukromé odkazy a počet zhlédnutí.
  První odkaz, který z projektu uděláš, je veřejný, i ten z kartičky: podívá se každý, kdo ho má.
  Jestli chceš začít soukromým, vyber v editoru pod **Sdílet** volbu **Soukromý odkaz**, ještě než ho vytvoříš.
  Každý další odkaz na video je pak stejně soukromý jako nejnovější z těch, které projekt ještě má, i když ho uděláš z kartičky nebo ho vytvoří agent, který neřekne, jaký chce.
  Nový odkaz na samotný projekt se stejně řídí nejnovějším odkazem na projekt.
  Když žádný nezbyl nebo se odeslání toho nejnovějšího nepovedlo, řídí se Grip tím, co přišlo naposledy: odkazem kteréhokoliv druhu, který vznikl nebo se změnil, nebo volbou v části **Viditelnost**.
  Takže když soukromý odkaz smažeš, další může být veřejný: než ho vytvoříš, podívej se pod **Sdílet** na **Viditelnost**.
  Když z odkazu uděláš soukromý, dostane novou adresu a stará přestane fungovat.
  Odesílání po výpadku připojení nebo po restartu pokračuje.
  Sdílet jde i celý projekt k úpravám: druhá strana ho jedním odkazem otevře v Gripu.
  Dostane s ním i syrovou nahrávku: co je vystřižené, co je pod rozmazáním nebo jinou maskou, a každou klávesu, kterou při nahrávání stiskneš, kromě polí s hesly.

## Co nahraješ, zůstane u tebe
<!-- en private-by-design 068e677670e3 -->

Nahrávání, střih, přepis i odstranění pozadí běží na tvém Macu.
K nahrávání a stříhání nepotřebuješ účet.
K bestboy.dev se přihlásíš, jen když chceš sdílet odkaz, a stačí to jednou.
Přihlásíš se a odhlásíš kliknutím pravým tlačítkem na ikonu na řádku nabídek.
Žádné nastavení sdílení nevypíná: video nebo projekt se odešle, jen když je nasdílíš ty nebo agent.
V projektu je víc, než ukazuje video, takže když má syrová nahrávka zůstat u tebe, sdílej video.
Grip sdílí statistiky používání, třeba že skončila nahrávka nebo export, a nikdy to, co nahráváš.
Když je Grip přihlášený, je u nich tvůj účet. Když není, je u nich náhodné ID téhle instalace, které se s tebou ani s tvým účtem nikdy nespojí.
Počítají se i dny, kdy Grip používáš, a kroky úvodního nastavení, ke kterým se dostaneš, každý jednou.
Úvodní nastavení ti to řekne a vypnout je můžeš v Nastavení. Grip pak pošle ještě jednu poslední statistiku, bez ID, a ID instalace smaže.
S `DO_NOT_TRACK=1` neposílá Grip žádné, ale aktualizace kontroluje dál.
Hlášení o pádech zůstávají na tvém disku.
Grip se připojuje k internetu kvůli těmhle věcem a kvůli ničemu jinému:

- **Aktualizace**, z `github.com`: kontrola, když se Grip otevře, a pak zhruba každé 4 hodiny, a potom stažení.
  S kontrolou se posílá náhodné ID téhle instalace, jiné než to ve statistikách.
- **Statistiky používání**, na `bestboy.dev`: ty, o kterých je řeč výš, dokud je nevypneš.
- **Model pro přepis**, z `huggingface.co`: asi 670 MB, jednou, když ty nebo agent poprvé přepisujete nahrávku.
- **Tvůj účet**, na `bestboy.dev`: když se přihlásíš nebo odhlásíš, a s přihlášeným účtem pokaždé, když otevřeš nahrávku v editoru.
- **Odkazy**, na `bestboy.dev`: když ty nebo agent odesíláte video nebo projekt, když změníš, kdo se může dívat, nebo odkaz smažeš, a když otevřeš **Sdílet**, protože tam se načítá počet zhlédnutí a komentářů.
  Přerušené odesílání pokračuje, až Grip příště otevřeš.
- **Komentáře u odkazu**, na `bestboy.dev`: když je agent čte nebo na ně odpovídá.
- **Sdílený projekt**, z adresy v jeho odkazu: když ten odkaz otevřeš v Gripu.
- **Stránka, kterou natáčí agent**, na adrese, kterou agent zadá: načte se jako v prohlížeči, se vším, co na ní je.

Odkazy, na které klikneš, třeba tahle příručka v nabídce Nápověda, se otevřou v prohlížeči.

Grip bydlí na řádku nabídek, a když se otevírá při přihlášení, spustí se tam potichu.
Aktualizace se stáhnou na pozadí a samy se nainstalují, když u Macu nejsi, nikdy během nahrávání nebo exportu.

## Zkratky
<!-- en shortcuts 59ca4d416da8 -->

| V každé aplikaci | |
| --- | --- |
| **Tvoje zkratka** | Otevře překryv, nebo zastaví nahrávání (vybereš si ji při úvodním nastavení nebo v Nastavení) |
| **⌥⇧⌘P** | Pozastaví nahrávání a zase ho spustí |
| **⌥⇧⌘D** | Při nahrávání kreslí na obrazovku |
| **⌥⇧⌘⌫** | Smaže nahrávku, ale nejdřív se zeptá |
| **⌥⌘.** | Spustí nebo zastaví prompter s poznámkami řečníka |

| V překryvu | |
| --- | --- |
| **↩︎** | Nahraje oblast, okno, nebo obrazovku. S vybraným nástrojem na kreslení zkopíruje snímek |
| **Z** | Během odpočtu: zapne nebo vypne automatický zoom |
| **⌘C** | Zkopíruje snímek |
| **A R P T B** | Šipka, obdélník, pero, text, pixelizace |
| **Z** (podržet) | Při výběru oblasti: skleněná lupa nad ní |
| **⇧** (podržet) | Na rohu: stejná mezera na obou stranách |
| **Esc** | Zavře překryv |

| Při prezentaci | |
| --- | --- |
| **1** / **2** / **3** | Zmrazená obrazovka / prázdná tabule / živá obrazovka |
| **A R P T B** / **E** | Šipka, obdélník, pero, text, pixelizace / guma |
| **V** | Ukazatel: na živé obrazovce patří myš i klávesy tvým aplikacím, dokud neklikneš na nástroj v liště |
| **⌘Z** | Vrátí zpět |
| **Tvoje zkratka** / **Esc** | Zavře prezentaci / taky ji zavře, jen ne na živé obrazovce s ukazatelem |

| V editoru | |
| --- | --- |
| **Space** | Přehraje a pozastaví |
| **C** nebo **⌘B** | Střihne na přehrávací hlavě |
| **Q** / **W** | Smaže začátek klipu až k přehrávací hlavě / jeho konec od přehrávací hlavy dál |
| **S**, nebo podržet **⌥** | Nástroj Rozdělit |
| **X** | Smaže a zbytek přisune |
| **Z** / **1**-**9**, **0** / **E** | Přidá zoom / nastaví mu úroveň od 1.5× do 6× / vypne ho, nebo zase zapne |
| **B** | Přidá rozmazání |
| **L** / **M** | Přidá rozložení kamery / ztlumí klip |
| **V** | Nahraje mluvený komentář a zastaví ho |
| **← →** / **↑ ↓** | O 0,5 s zpět nebo vpřed (s **⇧** o 1 s) / předchozí nebo další střih |
| **Home** / **End** | Skočí na začátek / na konec |
| **⌘C** / **⌘V** / **⌘D** | Zkopíruje / vloží na přehrávací hlavu / duplikuje |
| **⌘X** / **⌘A** | Vyjme, co máš vybrané, a vložíš to jinam / vybere všechno |
| **⌘Z** / **⇧⌘Z** | Vrátí zpět / provede znovu |
| **⌘+** / **⌘-** / **⌘0** | Přiblíží časovou osu / oddálí ji / ukáže ji celou |
| **⌘E** / **⇧⌘E** | Zopakuje poslední export a napoprvé otevře nabídku exportu / otevře nabídku exportu |
| **⌘C** / **⌘S** | U snímku obrazovky: zkopíruje obrázek / uloží ho na plochu |
| **⌘O** / **⌘I** | Otevře projekt / importuje video |
| **⇧⌘R** | Ukáže projekt ve Finderu |
| **⌘,** | Otevře Nastavení |
| **⌘K** | Nabídka příkazů, kde vyhledáš jakoukoliv akci |

| V okně Oříznout | |
| --- | --- |
| **← → ↑ ↓** | Posune výřez o 1 px, s **⇧** o 10 px |
| **⇧** / **⌥** (podržet) | Při změně velikosti: zachová tvar / mění velikost od středu |
| **↩︎** / **Esc** | Ořízne / zavře okno a nic nezmění |

Z Raycastu, ze Zkratek nebo ze skriptu ovládáš Grip odkazy `grip://`:

```sh
open "grip://record?mode=area"   # opens the picker, and you start the recording; also display, window, device; no mode opens the last one
open "grip://stop"               # finishes the recording
open "grip://open?path=/Users/me/Movies/Demo.grip"
open "grip://open?url=https://bestboy.dev/v/x7Kq2mP9aB3c"   # a shared project
```

## Agenti
<!-- en agents d8ced593cb7e -->

Grip je MCP server: aplikace s AI agenty můžou jeho nástroji procházet tvoje projekty, stříhat je, zrychlovat, přidávat zoomy a titulky, exportovat je a sdílet.
Úpravy projektu, který máš otevřený v editoru, ti naskakují před očima a jedním krokem je všechny vrátíš.
Agent si přečte i komentáře, které kolegové nechají u odkazu, každý s jeho okamžikem a místem ve videu a se snímkem z té chvíle.
Opraví, co v nich je, pak v každém vlákně odpoví a zavře ho.
Žádný nástroj nic nemaže, export nikdy nepřepíše soubor, a když agent Grip potřebuje, spustí si ho na řádku nabídek.

Přidej Grip do Claude Code:

```sh
claude mcp add --scope user grip -- /Applications/Grip.app/Contents/Resources/grip-mcp
```

U Claude Desktop ho přidej do `~/Library/Application Support/Claude/claude_desktop_config.json`.
Stejný JSON bere Grok Build (dříve Cursor) v `~/.cursor/mcp.json` a Devin Desktop (dříve Windsurf) v `~/.config/devin/mcp_config.json`:

```json
{
  "mcpServers": {
    "grip": { "command": "/Applications/Grip.app/Contents/Resources/grip-mcp" }
  }
}
```

Příkaz i JSON najdeš v Nastavení, v sekci Agenti, s tlačítky „Zkopírovat“.

Když agent změní webovou aplikaci, může tu změnu natočit, i když u klávesnice nikdo není.
`record_demo` otevře stránku tam, kde ji nikdo nevidí, kliká, najíždí myší, píše, mačká klávesy, roluje a čeká, a kurzor se přitom hýbe, jako by ho vedla ruka.
Vznikne normální projekt Gripu s plynulým kurzorem, efekty kliknutí a automatickým zoomem, když ho máš v Nastavení zapnutý, a k němu MP4, GIF, jeden snímek videa ke každému kroku a na požádání i odkaz.
Jak moc se přiblíží, záleží na síle, kterou máš vybranou, a na velikosti stránky.
Ve výchozí velikosti 1440 × 900 a bez předvolby je při počáteční síle „Jemně“ pořád vidět celá stránka, bez zoomu.
„Akorát“ přibližuje na 1.3× a „Zblízka“ na 1.65×.
`say` u kroku mu dá název a na stránce s odkazem je z něj kapitola.
Dej agentovi odkaz na starší demo a nové video se stane jeho další verzí, takže pull request nebo chat, kde ten odkaz je, ukáže opravu bez nového příspěvku.
Soubory jdou do složky tvého posledního exportu, nebo na plochu, pokud ještě žádný nebyl.
Limit velikosti se na ně nevztahuje, a na žádný jiný export od agenta taky ne, takže GIF z dlouhého dema může mít přes 10 MB.
Oprávnění „Záznam obrazovky a systémového zvuku“ k tomu není potřeba, a když se nějaký krok nepovede, Grip řekne, který a proč, a nic si nenechá.

Každý nástroj jde spustit i ze shellu, pro skripty a agenty bez MCP:

```sh
grip=/Applications/Grip.app/Contents/Resources/grip
$grip                                  # list the tools
$grip list_projects
$grip record_demo '{"url": "http://localhost:5173", "steps": [
  {"type": "Ship it", "into": "#task", "say": "Add a task"},
  {"click": "text=Add task"},
  {"wait": "text=\"Ship it\""}]}'
```

Příkaz vypíše odpověď a její data jako JSON, obrázky uloží do dočasné složky a vypíše jejich cesty. Když volání selže, návratový kód není nula.

Export, sdílení, přepis nebo demo, které trvá déle než 45 s, odpoví v tu chvíli se stavem `running` a práce běží dál.
Na zbytek počká `export_status` s ID z odpovědi a u přepisu zavoláš znovu `transcribe_project`.

## Pod kapotou
<!-- en under-the-hood d93892bb5a14 -->

Grip stojí na třech pravidlech, takže chyby typické pro programy na nahrávání obrazovky v něm nemají jak vzniknout.

- **Syrové zdroje, oddělené stopy.** Obrazovka bez kurzoru, kamera, mikrofon, systémový zvuk a proud událostí z myši a klávesnice.
  Kurzor se kreslí znovu podle událostí, a právě proto ho jde vyhladit, skrýt a přidat mu efekty kliknutí.
- **Jedna mapa času.** Každý zoom, slovo titulku i stisknutá klávesa je uložená v čase zdroje a do videa se dostane přes jednu společnou mapu střihů a změn rychlosti.
  Titulky a zvuk sedí i po stovkách střihů.
- **Čisté vykreslování.** Snímek v čase *t* je funkce projektu a *t*.
  Náhled a export mají společný renderer ve WebGPU a společný zvukový graf, takže export odpovídá náhledu snímek po snímku.

Z čeho je Grip postavený: aplikace v Electronu a Svelte 5, modul v Rustu (napi-rs, objc2) pro ScreenCaptureKit, AVFoundation, odposlech událostí přes CoreGraphics, Vision a kódování ve VideoToolboxu, kompozitor ve WebGPU, jehož snímky dojdou k VideoToolboxu, aniž opustí GPU, WebCodecs na dekódování a [mediabunny](https://github.com/Vanilagy/mediabunny) na muxování.

## Sestavení ze zdrojového kódu
<!-- en build-from-source ad9e88e41a76 -->

Potřebuješ macOS 15 nebo novější na Macu s čipem Apple, Node 24, Rust a nástroje příkazového řádku Xcode.

```sh
git clone https://github.com/bestboystudio/grip && cd grip
npm ci
npm run build:native   # the Rust addon
npm run dev            # the app, with hot reload
```

Není čas nahrávat? Vygeneruj si 24sekundový ukázkový projekt (potřebuje `ffmpeg`) a otevři ho:

```sh
npx electron scripts/fixture/make.ts
npm run dev -- --open ".context/fixtures/Demo #1 ✨ café.grip"
```

Testy a kontroly spustíš přes `npm test`, `npm run check` a `cd native && cargo test`.
