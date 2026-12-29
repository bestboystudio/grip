# „Grip“ vadovas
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
  <a href="guide.md">🇱🇹&nbsp;Lietuvių</a> ·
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
  <sub>Šis puslapis išverstas automatiškai. Kažkas skamba keistai? <a href="https://github.com/bestboystudio/grip/issues/new?template=translation.yml&language=lt&where=guide">Pranešk mums</a></sub>
</p>
<!-- /languages -->

Viskas, ką daro „Grip“, viename faile: fiksavimas, pristatymas, automatinis apipavidalinimas, redaktorius, išvaizda, eksportavimas, privatumas, spartieji klavišai, DI agentai, kaip tai veikia ir kaip sukompiliuoti.
Trumpa versija - [README](README.md).

## Fiksavimas vienu paspaudimu
<!-- en capture-in-one-keystroke 1779d456f672 -->

Paspausk savo klavišų kombinaciją, tinka net „macOS“ ekrano nuotraukų klavišai, arba spustelėk meniu juostos piktogramą.
Ekranas sustingsta, o „Grip“ atsidaro tuo režimu, kurį naudojai paskutinį kartą.
Apibrėžk sritį arba spustelėk ankstesnę: jos kontūras tebėra vietoje.
Nukopijuok ją arba įrašyk, o prieš kopijuojant piešk tiesiai ant sustingusio ekrano.

„Grip“ laukia meniu juostoje, todėl, paspaudus klavišus, ji ekrane jau po **8 ms**.
Tai 12 kartų greičiau už trumpiausią mirksnį (apie 100 ms), 2 kartus greičiau už vieną kolibrio sparnų mostą (apie 20 ms), o per vieną ramios širdies dūžį (apie 0,8 s) tilptų šimtas tokių.
Sustingęs vaizdas atsiranda dar po maždaug 100 ms: tiek „macOS“ užtrunka atiduoti ekrano vaizdą.

<p align="center">
  <img src="../../../.github/readme/capture.webp" width="100%" alt="„Grip“ fiksavimo perdanga sustingusiame ekrane: pažymėta internetinės programos sritis, raudonas stačiakampis apie lauką Project name, raudona rodyklė su užrašu „Name it, then create“, rodanti į mygtuką Create project, geltona rašiklio linija po antrašte ir du užpikseliuoti projektų pavadinimai. Šalia srities - įrankių juostelė su rodykle, stačiakampiu, rašikliu, tekstu, pikseliavimu ir šešiomis spalvomis, o po sritimi - juosta su Copy ⌘C.">
</p>

<p align="center">
  <sub>Vienas paspaudimas, kelios žymės, ir su ⌘C nuotrauka jau iškarpinėje.</sub>
</p>

- **Įrašyk.** Paspausk **↩︎**: po 3-2-1 atgalinio skaičiavimo prasideda įrašymas.
  Skaičiuojant matyti, ar įjungtas automatinis priartinimas, o **Z** jį perjungia.
  Šaltinio mygtuku pasirinksi visą ekraną, vieną langą, sritį arba per USB prijungtą „iPhone“ ar „iPad“, ir jis rodo, ką pasirinkai paskutinį kartą.
  Visą įrašą laikyk „iPhone“ ar „iPad“ ta pačia puse į viršų: pasukus įrašant, nuo tos vietos vaizdas rodomas šonu.
  Šalia - po vieną piktogramą kamerai, mikrofonui ir sistemos garsui.
  Sistemos garsas yra viskas, ką groja kitos programos, tad jame girdėti ir skambučio dalyvių balsai.
- **Arba nufotografuok.** **⌘C** iškart nukopijuoja sritį, o paskui pasirodančioje kortelėje **Išsaugoti į „Desktop“** palieka ją kaip failą.
  Renkantis ekraną ar langą, **⌘C** nukopijuoja jį; langas nufotografuojamas vienas, permatomais kampais.
  Iš čia nukopijuota ar išsaugota ekrano nuotrauka išlaiko Display P3 spalvas, kurias naudoja „macOS“.
  Vaizdo įrašai išeina sRGB spalvomis, kaip ir nuotrauka, kurią apipavidalini redaktoriuje.
- **Pirma pažymėk.** Rodyklė, stačiakampis, rašiklis ir tekstas šešiomis spalvomis bei pikseliavimas, kiekvienas vienu klavišu (**A R P T B**).
  Rašiklis brėžia sklandžią liniją, kuri plonėja brėžiant greičiau, o planšetės rašikliu - pagal spaudimą.
  Rodyklę išlenksi patempęs tašką jos viduryje.
  Stačiakampį, tekstą ar užpikseliuotą dalį perkelsi ją patempęs, o anuliuoti galima kiekvieną brūkšnį.
  Pasirinkus įrankį, ekrano nuotrauką nukopijuoja ir **↩︎**: šie piešiniai į vaizdo įrašą nepatenka.
- **Nustatyk tikslų dydį.** Patempk rankenėles, įvesk dydį, užrakink 16:9, 4:3, 1:1 ar 9:16 arba pritaikyk langui paruoštą dydį.
  Srities dydis nurodomas pikseliais.
  Lango šablonai - taškais: 1280 × 720 „Retina“ ekrane virsta 2560 × 1440 pikselių.
  Kad pakeistų lango dydį, „Grip“ reikia leidimo „System & App Protection Override“ (iki „macOS 27“ - „Accessibility“).
  „macOS“ sistemoje nuo 27.0 iki 27.2 šis leidimas vadinasi „Device Control and Data Access“.
  Keičiant dydį, linijos padalija sritį į trečdalius.
  Mėlynos linijos pikseliais matuoja tarpą nuo tempiamų kraštų iki to, kas yra ekrane, o **Shift** tempiant už kampo suvienodina abi puses.
  Laikyk **Z**, ir ant pikselių, į kuriuos taikai, atsiras lupa.
  Įstumk sritį į ekrano kraštą, ir ekranas atsitrauks, tad prie krašto esantis langas ekrano nuotraukoje gaus paraštę.
- **Įrankių juosta, kuri pati tave suranda.** Ji seka kursorių į ekraną, kuriame dirbi, o užvedus ant mygtuko matyti jo pavadinimas ir klavišas, jei toks yra.

### Kol įrašai
<!-- en while-you-record 3521b5cb3141 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/ink-light.avif">
    <img src="../../../.github/readme/ink.avif" width="100%" alt="Nukreipimo puslapio juodraštis ant juodo šilko fono, apšviesto nuo mėlynos iki oranžinės: pasirodžius klavišėliams ⌥⇧⌘D, raudona linija apibraukia antraštę „Get paid in days, not weeks.“, rodyklė nusileidžia prie mygtuko Start free trial, o brūkšnys pabraukia kainą $24. Vaizdas atsitraukia iki viso puslapio, ir linijos išnyksta.">
  </picture>
</p>

<p align="center">
  <sub>Kol įrašai, piešk ekrane su ⌥⇧⌘D.
  Linijos išnyksta pačios.</sub>
</p>

- **Kamera, mikrofonas ir sistemos garsas pagal vieną laikrodį**, todėl lūpos ir balsas nesiskiria net po kelių valandų.
- **Kameros skritulys** po pat kamera, todėl žiūri į objektyvą.
  Užvedus kursorių jis išblunka, jį galima nutempti bet kur, o į vaizdo įrašą jis nepatenka: kamerą ten įstatysi montuojant.
- **Piešti ekrane** su **⌥⇧⌘D**.
  Ekrane linijos išnyksta taip pat, kaip išnyks vaizdo įraše.
- **Pranešėjo užrašai** slenkančiame telesufleryje, kurį matai tik tu.
- **„Grip“ nelenda į kadrą.** Jos langai į įrašą niekada nepatenka, o darbalaukio piktogramas galima paslėpti.
  Kai ekranų keli, įrašymo mygtukai atsidaro ten, kur buvo įrankių juosta, ir lieka ten, kad ir kur nukeliautų pelė.
- **Pristabdyk, tęsk ar ištrink** įrašą įrašymo mygtukais, iš meniu juostos ar klavišų kombinacija.
  **Iš naujo** yra vienas iš įrašymo mygtukų.
  Ir įrašant iš naujo, ir ištrinant „Grip“ pirma paklaus, kad neprarastum įrašo.
- **Įspėjimai, kurių reikia.** „Grip“ praneša, kai mikrofonas nutyla ar atsijungia, kol įrašas dar nesugadintas.

### Pristatyk per skambutį
<!-- en present-on-a-call 6384687dd0f2 -->

<p align="center">
  <img src="../../../.github/readme/present.webp" width="100%" alt="„Grip“ pristatymas ekrane, kuriuo dalijamasi: pajamų valdymo skydelis sustingęs po pristatymo juosta, kurioje yra Capture, fonai Frozen, Blank ir Live, piešimo įrankiai su pasirinktu rašikliu, šešios spalvos, anuliavimas ir išvalymas. Raudona linija apibraukia šuolį MRR augimo grafike, raudona rodyklė rodo į jį nuo žodžių „Launch day“, o geltonas brūkšnys pabraukia $84,210 MRR.">
</p>

<p align="center">
  <sub>Pristatymas per skambutį: ekranas sustingsta, o rašiklis jau paruoštas.</sub>
</p>

Pradėk dalintis ekranu, paspausk klavišų kombinaciją ir įrankių juostoje spustelėk **Pristatyti**.
Ekranas po kursoriumi sustingsta, rašiklis paruoštas, tad žiūrintiems gali piešti iškart.

- **Trys fonai.** Piešk ant ekrano, koks jis buvo (**1**), ant tuščios lentos (**2**) arba gyvame ekrane (**3**).
  Kiekvienas išlaiko savo piešinį ir anuliavimo istoriją, o vienas į kitą pereina sklandžiai.
  Grįžtant iš gyvo ekrano į sustingusį, „Grip“ sustingdo ekraną tokį, koks jis yra dabar, be jokių piešinių.
- **Tie patys įrankiai kaip ekrano nuotraukoje.** Rodyklė, stačiakampis, rašiklis ir tekstas šešiomis spalvomis bei pikseliavimas (**A R P T B**), o dar trintukas (**E**), kuris nuima kiekvieną figūrą, kurią perbraukia.
  Pikseliavimui reikia pikselių po juo, todėl jis veikia sustingusiame ekrane.
  **Išvalyti viską** vienu žingsniu nuima viską, o anuliavimas tai grąžina.
- **Gyvas ekranas lieka tavo.** Linijos ten po kelių sekundžių išnyksta pačios, kaip ir įraše.
  Pasirink žymeklį (**V**), ir po juosta programos vėl priima pelę ir klavišus.
  Tada paspaustas **P** nueina į programą, tad, kad vėl pieštum, spustelėk rašiklį juostoje.
- **Juostą galima perkelti.** Tempk ją už rankenėlės kairiajame gale.
  Kiekviename ekrane ji lieka ten, kur palikai, o paleista netoli pradinės vietos, grįžta į ją.
- **Atgal prie fiksavimo.** **Užfiksuoti** juostoje atidaro įrankių juostą, o klavišų kombinacija ar juostos uždarymo mygtukas uždaro pristatymą.
  **Esc** irgi jį uždaro, išskyrus gyvame ekrane su žymekliu: tada šį klavišą gauna programa, tad pirma pasirink įrankį juostoje.

Kai tavo ekranu dalijasi kita programa, ant įrankių juostos mygtuko **Pristatyti** rašoma „Dabar daliniesi ekranu“.
„Grip“ pati pristatymo niekada nepradeda: atidarei ją tu, tad ir sprendi tu.
Savo langų „Grip“ į tavo įrašus neįtraukia, bet pristatymas yra tam, kad būtų matomas, tad programa, kuri dalijasi tavo ekranu, jį parodo.

### Pasidalink, kol neišėjai iš ritmo
<!-- en then-share-it-before-you-leave-the-flow 2f784d36f712 -->

Po kiekvieno įrašymo pasirodo maža kortelė:

- **Kopijuoti** - MP4 iki 20 MB, paruoštas įklijuoti.
  Kad tilptų, ilgesnio įrašo kadrų dažnis pirma sumažinamas iki 30 fps, o tada mažinamas ir pats vaizdas.
  Ilgesnis nei maždaug 11 minučių platus įrašas netelpa, ir „Grip“ tai pasako: patrumpink jį arba eksportuok be dydžio ribos.
- **GIF** iki 10 MB, tinkamo dydžio „GitHub“ README failams ir užklausoms.
- **Nuoroda** į dalijimosi puslapį, kuris veikia dar nepasibaigus įkėlimui.
- **Redaguoti** atidaro visą redaktorių.

Kai **Kopijuoti** ar **GIF** sukuria failą, nutempk peržiūrą į kitą programą ir ten ją paleisk.
Ekrano nuotrauką gali tempti iškart.
**Naujausi** meniu juostoje vėl atidaro šimtą paskutinių ekrano nuotraukų bei įrašų ir paskutinius projektus su miniatiūromis po datų antraštėmis.

Ekrano nuotraukos kortelėje irgi yra **Redaguoti**, kad paruoštum ją publikacijai.
Nuotrauka atsidaro redaktoriuje su tokia išvaizda, su kokia prasideda nauji įrašai.
Pasirink šabloną, fono paveikslėlį, paraštę, kampus, šešėlį ir formą: 16:9, 4:5, 1:1 ar 9:16.
„Automatinis“ ir 16:9 parodo visą plačią nuotrauką, o kituose trijuose formatuose jos šonai lieka už kadro, nebent įrankyje **Apkarpyti** pasirinksi **Sutalpinti**.
Ten galima pripiešti daugiau rodyklių, stačiakampių ir teksto bei perkelti tai, ką nupiešei pasirinkimo ekrane.
**⌘C** nukopijuoja paveikslėlį, o **⌘S** išsaugo jį į „Desktop“ jo paties dydžiu, iki 8000 px ilgesniojoje kraštinėje.
Numesk bet kurį PNG ant „Grip“, ir bus tas pats.

## Išbaigta iš karto
<!-- en polished-by-default 04945d09c95c -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/loupe-light.avif">
    <img src="../../../.github/readme/loupe.avif" width="100%" alt="Pajamų valdymo skydelis ant juodo šilko fono, apšviesto nuo mėlynos iki oranžinės: lupa seka kursorių palei MRR augimo grafiką ir didina kiekvienos dienos užuominą, nuslysta aukštyn prie Net new MRR ir MRR skaičių, tada padidina mygtuką Export CSV, kai šis virsta į Exported.">
  </picture>
</p>

<p align="center">
  <sub>Lupa padidina vieną vietą, o likęs valdymo skydelis lieka matyti.</sub>
</p>

- **Automatinis priartinimas.** Įjunk jį nustatymuose, ir spustelėjimai bei rašymas virs priartinimais.
  Kol neįjungi, jis išjungtas: įrašas rodomas toks, kokį jį padarei.
  Pasirink stilių: kamera priartėja prie vietos, kurioje dirbi, lupa ją padidina, o vaizdas nejuda, arba abi.
  Kameros stiliuje priartintas vaizdas nejuda, o pavienis spustelėjimas nepriartina.
  Stiprumą - „Švelnus“, „Vidutinis“ ar „Stiprus“ - rinkis pagal tai, kokio dydžio vaizdo įraše turi atrodyti tekstas.
  Kiek priartinti, „Grip“ apskaičiuoja pagal įrašomo ekrano dydį ir 13 pt tekstą, įprastą „Mac“ dydį.
  Kur tekstas ir taip gerai įskaitomas, kaip dažnai būna mažame lange, priartinimo nėra.
  Teksto tavo programoje „Grip“ nematuoja, todėl, kur jis mažesnis, redaktoriuje paspausk `Z` ir pridėk priartinimą.
  Kiekvienas priartinimas - paprastas laiko juostos elementas, kurį gali perkelti, perlaikyti ar išjungti.
  Rinkis sklandų slydimą arba tikslų judesį, kuris greitai sustoja.
- **Lupa.** Padidink vieną vietą, o likęs ekranas lieka matyti.
  Lupa stovi ties darbu arba seka kursorių palei grafiką ar teksto eilutę.
  Ji laužia šviesą kaip tikras stiklas, o kai nori, kad išsitemptų, tampa skysta.
  Pasirink jos dydį, ir kiekvienas pridėtas priartinimas išlaiko paskutinę tavo pasirinktą išvaizdą.
- **Aiškus tekstas iš arti.** Priartintas tekstas lieka aiškus ir peržiūroje, ir eksportavus, nieko įjungti nereikia.
- **Kursorius, į kurį malonu žiūrėti.** Nupiešiamas iš naujo pagal įvykius: išlygintas, tiksliai pereinantis per kiekvieną spustelėjimą, paslėptas, kai nejuda, su judesio suliejimu.
  Kiekvienas spustelėjimas nubanguoja per patį ekraną, o lupa ir priartinimai tai perima.
  Arba rinkis šviesos bangą, švelnų skritulį ar taikiklį, prilimpantį prie spustelėjimo, o dar spustelėjimo garsus, didesnį dydį ar skritulį kaip lietimui.
- **Paspausti klavišai kaip klavišėliai.** Klavišų kombinacijos rodomos kaip „macOS“ klavišėliai pagal tavo klaviatūros išdėstymą.
  Raidės, kurias renki, niekada nerodomos, kaip ir vienos raidės kombinacijos.
  Laikyk **⇧**, **⌥** ar **⌘** spustelėjimo metu, ir vaizdo įraše tai irgi bus matyti.
  Suteik leidimą „System & App Protection Override“, kad „Grip“ girdėtų klavišus: be jo nėra klavišėlių, o rašymas nepriartina.
  Slaptažodžių laukai lieka privatūs.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/captions-light.avif">
    <img src="../../../.github/readme/captions.avif" width="100%" alt="Paleidimo kontrolinis sąrašas pavadinimu Relay 2.0 launch: kol balsas pasakoja, dideli subtitrai po žodį rodo „Okay, launch day.“, „Changelog, done.“, „Demo video, done.“ ir „Pricing page, done.“, kiekvienas punktas pažymimas ir pildosi eigos juosta, tada pasirodo „And…“, pažymimas paskutinis punktas Go live, ir būsena virsta į Live.">
  </picture>
</p>

<p align="center">
  <sub>Subtitrai po žodį perteikia pasakojimą net be garso.</sub>
</p>

- **Subtitrai, paruošti tavo „Mac“ kompiuteryje.** „NVIDIA Parakeet v3“ transkribuoja 25 Europos kalbas įrenginyje ir pažymi kiekvieno žodžio laiką.
  Redaktoriaus skirtuke „Subtitrai“ paspausk **Transkribuoti**, ir subtitrai atsiras peržiūroje ir MP4 faile.
  Rinkis po eilutę arba po žodį, išryškėjančius arba įslenkančius.
  Skirtuke „Transkripcija“ irgi galima transkribuoti, bet subtitrų tai neįjungia: juos įjungia **Rodyti subtitrus** skirtuke „Subtitrai“.
  Tos 25 kalbos: bulgarų, kroatų, čekų, danų, olandų, anglų, estų, suomių, prancūzų, vokiečių, graikų, vengrų, italų, latvių, lietuvių, maltiečių, lenkų, portugalų, rumunų, rusų, slovakų, slovėnų, ispanų, švedų ir ukrainiečių.
- **Balsas kaip iš įrašų studijos.** „DeepFilterNet3“ tavo „Mac“ kompiuteryje slopina foninį triukšmą, šnypštimo slopintuvas (de-esser) sušvelnina aštrų „s“, o lėtas garsumo lygintuvas padeda išgirsti tylias frazes.
  Balsas skamba -14 LUFS garsumu, kaip vaizdo įrašai internete, o ribotuvas (limiter) neleidžia jam traškėti.
- **Švarus kadras, o toliau - tavo valia.** Nauji įrašai rodo ekraną nuo krašto iki krašto.
  Pasirink fono paveikslėlį, ir „Grip“ pridės paraštę, kad jis matytųsi, o vienas anuliavimas pašalins abu.
  Kampus užapvalinsi ir švelnų šešėlį pridėsi slankikliu.

## Montuok vaizdo įrašą kaip dokumentą
<!-- en edit-a-video-like-a-doc e6ce922e2919 -->

<p align="center">
  <img src="../../../.github/readme/editor.webp" width="100%" alt="„Grip“ redaktorius: peržiūroje lupa virš mygtuko Create project ir subtitras po juo, transkripcijos skydelyje trys perbraukti žodžiai parazitai, o laiko juostoje - priartinimas ir lupa virš klipų, perkirptų ten, kur žodžiai parazitai buvo iškirpti.">
</p>

- **Montuok per transkripciją.** Pažymėk žodžius, paspausk Delete, ir vaizdo įraše jų nebelieka.
  „Grip“ randa žodžius parazitus ir ilgas pauzes: vienu spustelėjimu juos visus pažymi, antru iškerpa žodžius parazitus arba sutrumpina pauzes.
  Ilgesnė nei 1 s pauzė sutrumpinama iki 0,5 s, nebent joje yra spustelėjimas, klavišo paspaudimas ar slinkimas: tada „Grip“ jos neliečia.
  Žodžiai parazitai - tai garsai, tokie kaip „um“ ir „uh“, o ne tikri žodžiai, tokie kaip angliškas „like“.
  „Grip“ juos pažįsta 14 iš 25 kalbų: čekų, danų, olandų, anglų, prancūzų, vokiečių, italų, lenkų, portugalų, rusų, slovakų, ispanų, švedų ir ukrainiečių.
  Lietuvių tarp jų nėra, tad lietuviškus iškirpk ranka transkripcijoje.
  Subtitrų žodį pataisysi dvigubu spustelėjimu.
- **Klaviatūrai pritaikyta laiko juosta.** `C` perkerpa, `X` ištrina ir suglaudžia tarpą, `Z` prideda priartinimą, o `⌘K` pasiekia visus veiksmus.
  Klipus kopijuok, įklijuok, dubliuok ir sujunk, atkurk klipo ilgį arba grąžink bet ką, ką iškirpai.
  Priartinimai, kameros išdėstymai ir kaukės laikosi takeliuose virš vaizdo, o takelis atsiranda, kai jame kas nors yra.
  Pažymėk takelį, ir kirpimai bei trynimai veiks tik jį, o kiti takeliai liks, kaip buvę.
- **Klipai, kuriuos matai.** Kiekviename klipe - jo turinio kadrai.
  Nutempk klipą į kitą vietą, ir priartinimai bei subtitrai keliaus kartu.
- **Trumpinimas kadro tikslumu.** Tempk klipo kraštą, ir peržiūra rodys tą kadrą, o trumpinimo lupa leidžia slinkti po vieną kadrą.
- **Apkarpyk** įrašą iki to, kas svarbu, ir priartinimai taikys į apkarpytą plotą.
  Įrankyje „Apkarpyti“ pasirink formą, tada **Užpildyti**, kad įrašas ją užpildytų, arba **Sutalpinti**, kad tilptų visas.
- **Greitis be voverės balso.** Bet kurio klipo greitis nuo 0.25× iki 8×, o balso aukštis nesikeičia.
- **Perrašyk eilutę įgarsinimu.** Paspausk `V` ir įgarsink vaizdą nuo galvutės: įrašo mikrofonas po juo nutildomas, o sistemos garsas skamba toliau.
  Naujas balsas išvalomas taip pat, o subtitruose matyti, ką pasakei.
- **Garsas ir kursorius kiekvienam klipui.** Mikrofoną ir sistemos garsą atskirai nustatyk nuo nutildyto iki 200%, paslėpk kursorių arba išjunk jo išlyginimą viename klipe.
  Foninės muzikos takelis skamba po visu miksu ir sukasi ratu be tarpų.
- **Kameros išdėstymai.** Vaizdas vaizde, per visą ekraną, padalytas ekranas arba paslėpta, su animuotais perėjimais.
  Padalytame ekrane kiekviename formate matyti visas įrašas.
  Rodant vaizdą vaizde ar paslėpus kamerą, formatas lemia, kiek įrašo matyti.
- **Kaukės.** Suliek ar užpikseliuok, kas jautru, arba išryškink, kas svarbu.
  Vienu metu rodoma viena kaukė, ir priartinant ji lieka savo vietoje.
  Slinkimo ji neseka: kai puslapis juda, tai, ką uždengei, gali išlįsti iš po jos.
  Kaukė uždengia eksportuotą vaizdo įrašą, o projekte tai, kas po ja, lieka.
- **Saugu be jokių nustatymų.** Neapdorotas įrašas niekada nesikeičia.
  Pakeitimai išsaugomi automatiškai, kol juos darai, ir kiekvieną galima anuliuoti.

## Padaryk savaip
<!-- en make-it-yours 623d98ba0875 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/macbook-light.avif">
    <img src="../../../.github/readme/macbook.avif" width="100%" alt="Kalendoriaus programa „MacBook“ rėmelyje ant juodo šilko fono, apšviesto nuo mėlynos iki oranžinės: vaizdas priartėja, kai naudotojas nubrėžia naują įvykį, įrašo „Design review“, pakviečia Maya Chen, parenka šalavijų spalvą ir išsaugo, tada atsitraukia iki viso nešiojamojo kompiuterio su nauju įvykiu savaitėje.">
  </picture>
</p>

<p align="center">
  <sub>„MacBook“ rėmelis ir fono paveikslėlis, pridėti po įrašymo.</sub>
</p>

<p align="center">
  <img src="../../../.github/readme/wallpapers.webp" width="100%" alt="28 „Grip“ fono paveikslėlių tinklelis: šviesios pavasario kopos, šiltos saulėlydžio kopos, rožinės ir violetinės klostės, karštos spalvos tamsiai mėlyname fone, perlamutrinės klostės, pilkas šilkas juodame fone ir neoniniai švytėjimai, ruožai bei žiedai.">
</p>

- **166 fono paveikslėliai** 7 rinkiniuose: Pavasaris, Saulėlydis, Spindesys, Energija, Perlamutras, Vidurnaktis ir Neonas.
  Kiekvienas piešiamas gyvai per GPU, todėl lieka aiškus bet kokio dydžio ir formato.
  Arba rinkis „macOS“ darbalaukio paveikslėlius, gradientą, spalvą ar bet kurį paveikslėlį, jei nori - sulietą.
  Savą paveikslėlį pridėk kartą, ir jis lauks kiekviename projekte.
- **Vidinis apvadas** aplink įrašą, bet kokios spalvos.
- **Įrenginių rėmeliai** - „MacBook“, „iPhone“ ir „iPad“.
- **Visi formatai:** 16:9, 9:16, 4:5, 1:1 arba savas.
  „Automatinis“ pritaiko vaizdo įrašo formą prie įrašo, o platus formatas, pvz., 16:9, irgi parodo visą įrašą.
  Formatų meniu pasirink 1:1, 4:5 ar 9:16, ir platus įrašas užpildys visą aukštį: šonai liks už kadro, o vaizdas seks kursorių.
  Iš 16:10 įrašo 1:1 kadre matyti apie 62% pločio, 4:5 - 50%, o 9:16 - 35%.
  Kad pasirinktum, kuri dalis matysis, atidaryk **Apkarpyti**, ten išsirink formą, o tada **Užpildyti**: apibrėžta dalis užpildys formą ir nejudės.
  Pasirink ten **Sutalpinti**, ir visas įrašas atsidurs formos viduje ant fono, o priartinimai veiks kaip plačiame vaizdo įraše.
  Tada formatų meniu rašoma „Sutalpinti į 9:16“, o tame meniu pasirinkus formatą įrašas vėl užpildys visą aukštį.
- **Kameros stiliai:** skritulys, užapvalinta ar kvadratas, veidrodinis vaizdas arba ne, su fono pašalinimu, veido sekimu ir slėpimu, kai tyli.
  Spalvas pakoreguok paruoštu stiliumi arba savo `.cube` LUT.
- **Šablonai** išsaugo visą išvaizdą nešiojamame `.grippreset` faile, įskaitant paveikslėlius ir **Sutalpinti**.

## Eksportuok ir dalinkis
<!-- en export-and-share 2ffaf67b4c94 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/formats-light.avif">
    <img src="../../../.github/readme/formats.avif" width="100%" alt="Vienas pokalbio įrašas, eksportuotas trimis formatais ir rodomas greta: 16:9 „YouTube“, 1:1 „LinkedIn“ ir 9:16 „Reels“. Kiekviename vaizdas lieka ties darbu, kai naudotojas atidaro giją, atsako „Safari + iOS look good. Ship it 🚀“, išsiunčia su ⌘↩︎ ir sureaguoja 🎉.">
  </picture>
</p>

<p align="center">
  <sub>Vienas įrašas, trys formatai.
  Kvadratinis ir vertikalus seka kursorių, o įrašo šonai lieka už kadro.</sub>
</p>

- **MP4** su H.264 arba HEVC, nuo 720p iki 4K, 30 arba 60 fps.
  „Mac“ medijos blokas koduoja jį su B kadrais (B-frames) tiesiai iš GPU, todėl tame pačiame dydyje lieka daugiau detalių.
  Kokybė eina nuo didžiausio failo iki mažiausio: „Studijinė“, „Tinklams“, „Svetainėms“ ir „Mažas failas“.
  Pradinė kokybė - „Tinklams“.
  Pasirink 5, 10, 15 arba 20 MB dydžio ribą, ir „Grip“ sutalpins failą į ją.
- **GIF** su atskira spalvų palete kiekvienai scenai, kad spalvos nemirgėtų, pasirenkamu kartojimų skaičiumi ir tomis pačiomis dydžio ribomis.
- **Į failą, iškarpinę arba nuorodą.** Kol montuoji toliau, eksportavimai fone laukia eilėje, o kelių projektų eksportavimas sukuria daug vaizdo įrašų vienu ypu.
- **Subtitrai** SRT arba VTT formatu, sutampantys po kiekvieno kirpimo ir greičio pakeitimo.
- **Dalijimosi nuorodos** su komentarais ties konkrečia akimirka, privačios nuorodos ir peržiūrų skaičius.
  Pirma projekto nuoroda, taip pat ir sukurta iš kortelės, yra vieša: žiūrėti gali visi, kas ją turi.
  Jei nori pradėti nuo privačios nuorodos, redaktoriuje po **Dalintis** pasirink **Privati nuoroda** ir tik tada ją kurk.
  Vėliau nauja vaizdo įrašo nuoroda būna tiek pat privati, kiek naujausia dar esanti projekto vaizdo įrašo nuoroda, taip pat ir sukurta iš kortelės ar agento, kuris nenurodo, kokia ji turi būti.
  Naujos projekto nuorodos privatumą taip pat lemia naujausia projekto nuoroda.
  Jei tokios neliko arba naujausios nuorodos įkėlimas nepavyko, „Grip“ remiasi tuo, kas buvo vėliausia: sukurta ar pakeista bet kurios rūšies nuoroda arba pasirinkimas ties **Matomumas**.
  Todėl, ištrynus privačią nuorodą, kita gali būti vieša: pirma patikrink **Matomumas** po **Dalintis** ir tik tada ją kurk.
  Padarius nuorodą privačią, ji gauna naują adresą, o senasis nustoja veikti.
  Nutrūkus ryšiui ar paleidus iš naujo, įkėlimas tęsiasi.
  Dalintis galima ir visu redaguojamu projektu: kitoje pusėje jis viena nuoroda atsidaro programoje „Grip“.
  Kartu gavėjai gauna ir neapdorotą įrašą: tai, ką iškirpai, kas po suliejimu ar kita kauke, ir kiekvieną tavo paspaustą klavišą, išskyrus slaptažodžių laukus.

## Privatumas nuo pat pradžių
<!-- en private-by-design 068e677670e3 -->

Įrašymas, montavimas, transkripcija ir fono pašalinimas vyksta tavo „Mac“ kompiuteryje.
Įrašymui ir montavimui paskyros nereikia, o prieš dalijantis nuoroda vieną kartą prisijungsi prie bestboy.dev.
Prisijungti ar atsijungti galima dešiniuoju pelės mygtuku spustelėjus meniu juostos piktogramą.
Nustatymo, kuris išjungtų dalijimąsi, nėra: vaizdo įrašas ar projektas įkeliamas tik tada, kai juo pasidalini tu ar agentas.
Projekte yra daugiau, nei matyti vaizdo įraše, tad, jei neapdorotas įrašas turi likti pas tave, dalinkis vaizdo įrašu.
„Grip“ siunčia naudojimo statistiką, pavyzdžiui, kad baigtas įrašas ar eksportavimas, bet niekada to, ką įrašai.
Prisijungus prie statistikos pridedama tavo paskyra; neprisijungus - atsitiktinis šiam įdiegimui sukurtas ID, niekaip nesusietas nei su tavimi, nei su paskyra.
Dar skaičiuojama, kiek dienų naudoji „Grip“ ir kuriuos sąrankos žingsnius pasieki, kiekvieną po vieną kartą.
Apie tai pasakoma pirmą kartą paleidus, o statistiką gali išjungti nustatymuose: tada išsiunčiamas paskutinis pranešimas be ID, o įdiegimo ID ištrinamas.
Nustačius `DO_NOT_TRACK=1`, „Grip“ statistikos nesiunčia, bet atnaujinimų vis tiek tikrina.
Gedimų ataskaitos lieka tavo diske.
Prie interneto „Grip“ jungiasi tik dėl šių dalykų:

- **Atnaujinimai** iš `github.com`: patikrinama, kai „Grip“ atsidaro, ir maždaug kas 4 valandas, tada atsisiunčiama.
  Su patikra siunčiamas atsitiktinis šiam įdiegimui sukurtas ID, atskiras nuo statistikos ID.
- **Naudojimo statistika** į `bestboy.dev`: ta, apie kurią rašyta aukščiau, kol jos neišjungi.
- **Kalbos atpažinimo modelis** iš `huggingface.co`: apie 670 MB, vieną kartą, kai tu ar agentas pirmąkart transkribuoja įrašą.
- **Tavo paskyra** `bestboy.dev`: prisijungiant ar atsijungiant, o kol prisijungta - kaskart redaktoriuje atidarius įrašą.
- **Dalijimosi nuorodos** `bestboy.dev`: kai tu ar agentas įkelia vaizdo įrašą ar projektą, kai pakeiti, kas gali žiūrėti, ar ištrini nuorodą, ir kai atidarai **Dalintis** - tada nuskaitomi peržiūrų ir komentarų skaičiai.
  Nutrūkęs įkėlimas tęsiamas kitą kartą atsidarius „Grip“.
- **Komentarai po nuoroda** `bestboy.dev`: kai agentas juos skaito ar atsako.
- **Projektas iš nuorodos** joje nurodytu adresu: kai tą nuorodą atidarai programoje „Grip“.
- **Agento filmuojamas puslapis** agento nurodytu adresu: jis įsikelia kaip naršyklėje, su viskuo, kas jame yra.

Spustelėtos nuorodos, pavyzdžiui, šis vadovas meniu „Žinynas“, atsidaro naršyklėje.

„Grip“ gyvena meniu juostoje, o paleista prisijungiant prie „Mac“, pasileidžia ten tyliai.
Atnaujinimai atsisiunčiami fone ir įsidiegia, kai tavęs nėra, niekada ne per įrašymą ar eksportavimą.

## Spartieji klavišai
<!-- en shortcuts 59ca4d416da8 -->

| Bet kur | |
| --- | --- |
| **Tavo klavišų kombinacija** | Fiksavimas: atidaryti pasirinkimo ekraną arba baigti įrašymą (ją nustatyk pirmą kartą paleidus arba nustatymuose) |
| **⌥⇧⌘P** | Pristabdyti arba tęsti |
| **⌥⇧⌘D** | Piešti ekrane įrašant |
| **⌥⇧⌘⌫** | Ištrinti įrašą, prieš tai paklausus |
| **⌥⌘.** | Paleisti arba sustabdyti pranešėjo užrašų telesuflerį |

| Pasirinkimo ekrane | |
| --- | --- |
| **↩︎** | Įrašyti sritį, langą ar ekraną; pasirinkus piešimo įrankį - kopijuoti ekrano nuotrauką |
| **Z** | Skaičiuojant: įjungti ar išjungti automatinį priartinimą |
| **⌘C** | Kopijuoti ekrano nuotrauką |
| **A R P T B** | Rodyklė, stačiakampis, rašiklis, tekstas, pikseliavimas |
| **Z** (laikyti) | Keičiant srities dydį: lupa virš jos |
| **⇧** (laikyti) | Tempiant už kampo: vienodi tarpai abiejose pusėse |
| **Esc** | Uždaryti pasirinkimo ekraną |

| Pristatant | |
| --- | --- |
| **1** / **2** / **3** | Sustingęs ekranas / tuščia lenta / gyvas ekranas |
| **A R P T B** / **E** | Rodyklė, stačiakampis, rašiklis, tekstas, pikseliavimas / trintukas |
| **V** | Žymeklis: gyvame ekrane programos priima pelę ir klavišus, kol juostoje nespustelėsi įrankio |
| **⌘Z** | Anuliuoti |
| **Tavo klavišų kombinacija** / **Esc** | Uždaryti pristatymą / irgi uždaryti, išskyrus gyvame ekrane su žymekliu |

| Redaktoriuje | |
| --- | --- |
| **Space** | Leisti arba pristabdyti |
| **C** arba **⌘B** | Perkirpti ties galvute |
| **Q** / **W** | Ištrinti klipo pradžią iki galvutės / jo pabaigą nuo galvutės |
| **S** arba laikyti **⌥** | Kirpimo įrankis |
| **X** | Ištrinti be tarpo |
| **Z** / **1**-**9**, **0** / **E** | Pridėti priartinimą / nustatyti jo lygį nuo 1.5× iki 6× / įjungti ar išjungti jį |
| **B** | Pridėti suliejimą |
| **L** / **M** | Pridėti kameros išdėstymą / nutildyti klipą |
| **V** | Įrašyti įgarsinimą ir jį sustabdyti |
| **← →** / **↑ ↓** | Slinkti po 0,5 s (su **⇧** po 1 s) / šokti tarp pjūvių |
| **Home** / **End** | Eiti į pradžią / į pabaigą |
| **⌘C** / **⌘V** / **⌘D** | Kopijuoti / įklijuoti ties galvute / dubliuoti |
| **⌘X** / **⌘A** | Iškirpti pažymėtą, kad įklijuotum kitur / pažymėti viską |
| **⌘Z** / **⇧⌘Z** | Anuliuoti / grąžinti |
| **⌘+** / **⌘-** / **⌘0** | Priartinti / atitolinti laiko juostą / rodyti ją visą |
| **⌘E** / **⇧⌘E** | Pakartoti paskutinį eksportavimą, o pirmą kartą atidaryti eksportavimo meniu / atidaryti meniu |
| **⌘C** / **⌘S** | Ekrano nuotraukoje: kopijuoti paveikslėlį / išsaugoti jį į „Desktop“ |
| **⌘O** / **⌘I** | Atidaryti projektą / importuoti vaizdo įrašą |
| **⇧⌘R** | Rodyti projektą programoje „Finder“ |
| **⌘,** | Atidaryti nustatymus |
| **⌘K** | Komandų meniu: visi veiksmai, su paieška |

| Lange „Apkarpyti“ | |
| --- | --- |
| **← → ↑ ↓** | Pastumti apkarpymo plotą per 1 px, o su **⇧** - per 10 px |
| **⇧** / **⌥** (laikyti) | Keičiant dydį: išlaikyti formą / keisti nuo vidurio |
| **↩︎** / **Esc** | Apkarpyti / uždaryti nieko nepakeitus |

Valdyk „Grip“ automatiškai iš „Raycast“, „Shortcuts“ ar skripto `grip://` nuorodomis:

```sh
open "grip://record?mode=area"   # opens the picker, and you start the recording; also display, window, device; no mode opens the last one
open "grip://stop"               # finishes the recording
open "grip://open?path=/Users/me/Movies/Demo.grip"
open "grip://open?url=https://bestboy.dev/v/x7Kq2mP9aB3c"   # a shared project
```

## Agentai
<!-- en agents d8ced593cb7e -->

„Grip“ yra MCP serveris: agentų programos jos įrankiais gali peržiūrėti projektų sąrašą, kirpti, greitinti, priartinti, subtitruoti, eksportuoti tavo projektus ir jais dalintis.
Redaktoriuje atidaryto projekto pakeitimai atsiranda tau matant, vienu žingsniu, kurį gali anuliuoti.
Agentas taip pat perskaito komentarus, kuriuos komandos nariai palieka po dalijimosi nuoroda, kiekvieną ties jo akimirka ir vieta vaizdo įraše, su tuo kadru.
Jis pataiso, ko prašyta, atsako kiekvienoje gijoje ir pažymi ją kaip išspręstą.
Joks įrankis nieko neištrina, eksportavimas niekada nepakeičia esamo failo, o agentas, kuriam reikia „Grip“, paleidžia ją meniu juostoje.

Pridėk „Grip“ prie „Claude Code“:

```sh
claude mcp add --scope user grip -- /Applications/Grip.app/Contents/Resources/grip-mcp
```

Jei naudoji „Claude Desktop“, pridėk ją į `~/Library/Application Support/Claude/claude_desktop_config.json`.
„Grok Build“ (anksčiau „Cursor“) priima tą patį JSON faile `~/.cursor/mcp.json`, o „Devin Desktop“ (anksčiau „Windsurf“) - faile `~/.config/devin/mcp_config.json`:

```json
{
  "mcpServers": {
    "grip": { "command": "/Applications/Grip.app/Contents/Resources/grip-mcp" }
  }
}
```

Nustatymų skiltyje „Agentai“ matyti komanda ir JSON su mygtukais „Kopijuoti“.

Žiniatinklio programą pakeitęs agentas gali nufilmuoti pakeitimą, kai prie klaviatūros nieko nėra.
`record_demo` atidaro puslapį ten, kur niekas nemato, ir spusteli, užveda kursorių, rašo, spaudo klavišus, slenka ir laukia, o kursorius juda tarsi valdomas ranka.
Gauni įprastą „Grip“ projektą su sklandžiu kursoriumi, spustelėjimo efektais ir automatiniu priartinimu, jei jis įjungtas nustatymuose, o dar MP4, GIF, po kadrą kiekvienam žingsniui ir, jei paprašyta, dalijimosi nuorodą.
Kiek priartina, priklauso nuo pasirinkto stiprumo ir puslapio dydžio.
Numatytuoju dydžiu, 1440 × 900, ir be šablono pradinis stiprumas „Švelnus“ rodo demonstraciją visu vaizdu, be priartinimo.
„Vidutinis“ priartina kamerą iki 1.3×, o „Stiprus“ - iki 1.65×.
Žingsnio `say` tampa jo pavadinimu ir nuorodos skyriumi.
Nurodžius ankstesnės demonstracijos nuorodą, naujas vaizdo įrašas tampa kita jos versija, tad pull requeste ar pokalbyje, kuriame yra nuoroda, pataisymas matyti be naujo pranešimo.
Failai atsiduria paskutinio eksportavimo aplanke, o jei jo dar nėra - „Desktop“.
Jiems, kaip ir bet kuriam agento eksportavimui, dydžio riba netaikoma, tad ilgos demonstracijos GIF gali viršyti 10 MB.
Leidimo „Screen & System Audio Recording“ tam nereikia, o nepavykus žingsniui pasakoma, kuriam ir kodėl, ir nieko neišsaugoma.

Visus įrankius galima paleisti ir iš apvalkalo - skriptams ir agentams be MCP:

```sh
grip=/Applications/Grip.app/Contents/Resources/grip
$grip                                  # list the tools
$grip list_projects
$grip record_demo '{"url": "http://localhost:5173", "steps": [
  {"type": "Ship it", "into": "#task", "say": "Add a task"},
  {"click": "text=Add task"},
  {"wait": "text=\"Ship it\""}]}'
```

Jis išveda atsakymą ir jo duomenis JSON formatu, paveikslėlius išsaugo laikiname aplanke ir išveda jų kelius, o nepavykus iškvietimui baigiasi su nenuliniu kodu.

Eksportavimas, dalijimasis, transkripcija ar demonstracija, trunkantys ilgiau nei 45 s, tada atsako su būsena `running`, o darbas tęsiasi.
`export_status` su gautu id sulaukia likusios dalies, o dėl transkripcijos iškviesk `transcribe_project` dar kartą.

## Po gaubtu
<!-- en under-the-hood d93892bb5a14 -->

„Grip“ pastatyta ant trijų taisyklių, todėl ekrano įrašymo programoms būdingų klaidų joje negali atsirasti jau dėl pačios sandaros.

- **Neapdoroti šaltiniai atskiruose takeliuose.** Ekranas be kursoriaus, kamera, mikrofonas, sistemos garsas ir įvesties įvykių srautas.
  Kursorius nupiešiamas iš naujo pagal įvykius, todėl jį galima išlyginti, paslėpti ir pridėti spustelėjimo efektų.
- **Vienas laiko žemėlapis.** Kiekvienas priartinimas, subtitrų žodis ir klavišo paspaudimas gyvena šaltinio laike ir į rezultatą perkeliamas per vieną bendrą kirpimų ir greičio pakeitimų žemėlapį.
  Subtitrai ir garsas nepasislenka net po šimtų kirpimų.
- **Grynas atvaizdavimas.** Kadras momentu *t* - tai projekto ir *t* funkcija.
  Peržiūra ir eksportavimas naudoja tą patį WebGPU piešimo variklį ir tą patį garso grafą, todėl eksportuotas įrašas kadras į kadrą sutampa su peržiūra.

Technologijos: programai - „Electron“ ir „Svelte 5“; „ScreenCaptureKit“, „AVFoundation“, „CoreGraphics“ įvykių perėmimui (event taps), „Vision“ ir „VideoToolbox“ kodavimui - „Rust“ priedas (napi-rs, objc2); „WebGPU“ kompozitorius, kurio kadrai pasiekia „VideoToolbox“ nepalikdami GPU; dekodavimui - „WebCodecs“; o sutalpinimui į failą (muxing) - [mediabunny](https://github.com/Vanilagy/mediabunny).

## Kompiliavimas iš šaltinio
<!-- en build-from-source ad9e88e41a76 -->

Reikės „macOS 15“ ar naujesnės sistemos „Mac“ kompiuteryje su „Apple“ lustu, „Node 24“, „Rust“ ir „Xcode“ komandų eilutės įrankių.

```sh
git clone https://github.com/bestboystudio/grip && cd grip
npm ci
npm run build:native   # the Rust addon
npm run dev            # the app, with hot reload
```

Nėra kada įrašyti? Sugeneruok 24 sekundžių demonstracinį projektą (reikia `ffmpeg`) ir atidaryk jį:

```sh
npx electron scripts/fixture/make.ts
npm run dev -- --open ".context/fixtures/Demo #1 ✨ café.grip"
```

Patikras paleisk komandomis `npm test`, `npm run check` ir `cd native && cargo test`.
