# Grip rokasgrāmata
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
  <a href="guide.md">🇱🇻&nbsp;Latviešu</a> ·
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
  <sub>Šī lapa ir tulkota automātiski. Kaut kas izklausās dīvaini? <a href="https://github.com/bestboystudio/grip/issues/new?template=translation.yml&language=lv&where=guide">Dod mums ziņu</a></sub>
</p>
<!-- /languages -->

Viss, ko prot Grip, vienā failā: uzņemšana, prezentēšana, automātiskā noslīpēšana, redaktors, izskats, eksportēšana, privātums, īsinājumtaustiņi, aģenti, kā tas strādā un kā to uzbūvēt.
Īsā versija ir [README](README.md).

## Uzņem ar vienu nospiedienu
<!-- en capture-in-one-keystroke 1779d456f672 -->

Nospied savu taustiņu kombināciju, kaut vai tos pašus taustiņus, ar ko macOS uzņem ekrānuzņēmumus, vai noklikšķini uz ikonas izvēļņu joslā.
Ekrāns sastingst zem Grip pārklājuma tajā režīmā, ko lietoji pēdējoreiz.
Apvelc apgabalu vai noklikšķini uz iepriekšējā: tā kontūra vēl ir redzama.
Nokopē to vai ieraksti, un pirms kopēšanas zīmē tieši uz sastinguša ekrāna.

Grip gaida izvēļņu joslā, tāpēc pārklājums ir klāt **8 ms** pēc taustiņiem.
Tas ir 12 reizes ātrāk par visātrāko acs mirkšķi (apmēram 100 ms), 2 reizes ātrāk par vienu kolibri spārnu vēzienu (apmēram 20 ms), un vienā sirdspuksta laikā miera stāvoklī (apmēram 0,8 s) tas paspētu simtreiz.
Sastingušais attēls parādās apmēram 100 ms vēlāk: tik ilgi macOS atdod ekrāna attēlu.

<p align="center">
  <img src="../../../.github/readme/capture.webp" width="100%" alt="Grip uzņemšanas pārklājums sastingušā ekrānā: atlasīts tīmekļa lietotnes apgabals, kurā sarkans taisnstūris apvelk lauku Project name, sarkana bultiņa un uzraksts „Name it, then create” rāda uz pogu Create project, dzeltena pildspalvas līnija pasvītro virsrakstu, un divi projektu nosaukumi ir pikselēti. Blakus apgabalam ir rīkjosla ar bultiņu, taisnstūri, pildspalvu, tekstu, pikselēšanu un sešām krāsām, bet zem tā josla piedāvā Copy ⌘C.">
</p>

<p align="center">
  <sub>Viens nospiediens, dažas atzīmes, un ar ⌘C attēls ir starpliktuvē.</sub>
</p>

- **Ieraksti.** Nospied **↩︎**, un pēc 3-2-1 atpakaļskaitīšanas sāksies ieraksts.
  Atpakaļskaitīšanā redzams, vai ir automātiskais tuvinājums, un **Z** to pārslēdz.
  Avota poga izvēlas visu ekrānu, vienu logu, apgabalu vai iPhone vai iPad caur USB un rāda pēdējo izvēli.
  Visu ieraksta laiku turi iPhone vai iPad vienā virzienā: ja pagriez pusceļā, no tās vietas video ir uz sāniem.
  Kamerai, mikrofonam un sistēmas skaņai blakus ir pa vienai ikonai.
  Sistēmas skaņa ir viss, ko atskaņo citas lietotnes, tāpēc tajā ir arī zvana balsis.
- **Vai arī uztaisi ekrānuzņēmumu.** **⌘C** uzreiz nokopē apgabalu, bet **Saglabāt mapē Desktop** kartītē, kas parādās pēc tam, saglabā to failā.
  Ja izvēlēts ekrāns vai logs, **⌘C** nokopē to; logs iznāk viens pats, ar caurspīdīgiem stūriem.
  Šeit nokopēts vai saglabāts ekrānuzņēmums patur Display P3 krāsas, ko lieto macOS.
  Video iznāk sRGB krāsās, tāpat kā ekrānuzņēmums, ko noformē redaktorā.
- **Vispirms atzīmē.** Bultiņa, taisnstūris, pildspalva un teksts sešās krāsās un pikselēšana, katram savs taustiņš (**A R P T B**).
  Pildspalva velk gludu līniju, kas, ātrāk velkot, kļūst tievāka, bet ar irbuli seko spiedienam.
  Lai bultiņu saliektu, velc punktiņu tās vidū.
  Taisnstūri, tekstu vai pikselēto daļu var aizvilkt citur, un jebkuru līniju var atsaukt.
  Kad izvēlēts rīks, arī **↩︎** nokopē ekrānuzņēmumu: šie zīmējumi ierakstā nenonāk.
- **Precīzs izmērs.** Velc aiz rokturiem, ieraksti izmēru, fiksē 16:9, 4:3, 1:1 vai 9:16 vai uzliec logam gatavu izmēru.
  Apgabala izmērs ir pikseļos.
  Loga gatavie izmēri ir punktos: 1280 × 720 Retina ekrānā iznāk 2560 × 1440 pikseļi.
  Lai mainītu loga izmēru, lietotnei Grip vajag System & App Protection Override (pirms macOS 27 to sauc Accessibility).
  No macOS 27.0 līdz 27.2 atļauju sauc Device Control and Data Access.
  Kamēr maini izmēru, līnijas dala apgabalu trīs daļās.
  Zilas līnijas pikseļos mēra atstarpi no velkamajām malām līdz tam, kas ir ekrānā, un ar **Shift** stūrī abas puses sanāk vienādas.
  Turi **Z**, un stikla lupa palielina pikseļus, uz kuriem tēmē.
  Piespied apgabalu ekrāna malai, un ekrāns atkāpjas, tāpēc logs pie malas ekrānuzņēmumā dabū piemali.
- **Rīkjosla, kas tevi atrod.** Tā seko kursoram uz ekrānu, kurā strādā, un, uzvedot kursoru, katra poga parāda nosaukumu un taustiņu, ja tāds ir.

### Kamēr ieraksti
<!-- en while-you-record 3521b5cb3141 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/ink-light.avif">
    <img src="../../../.github/readme/ink.avif" width="100%" alt="Mērķlapas uzmetums uz melna zīda fona tapetes ar gaismas pāreju no zilas līdz oranžai: kad parādās ⌥⇧⌘D taustiņu attēli, sarkana līnija apvelk virsrakstu „Get paid in days, not weeks.”, bultiņa aizslīd lejup līdz pogai Start free trial, un līnija pasvītro cenu $24. Skats attālinās uz visu lapu, un līnijas izgaist.">
  </picture>
</p>

<p align="center">
  <sub>Ierakstot zīmē uz ekrāna ar ⌥⇧⌘D.
  Līnijas pašas izgaist.</sub>
</p>

- **Kamera, mikrofons un sistēmas skaņa ar vienu kopīgu pulksteni**, tāpēc lūpas un skaņa sakrīt stundām ilgi.
- **Kameras aplītis** tieši zem kameras, lai tu skatītos objektīvā.
  Uzvedot kursoru, tas kļūst caurspīdīgs, to var aizvilkt jebkur, un video tas neparādās: kameru tur noliec montējot.
- **Zīmē uz ekrāna** ar **⌥⇧⌘D**.
  Līnijas ekrānā izgaist tieši tā, kā pēc tam video.
- **Runātāja piezīmes** ritošā suflerī, ko redzi tikai tu.
- **Grip kadrā nelien.** Tās logi ierakstā nekad neparādās, un darbvirsmas ikonas var paslēpt.
  Ja ir vairāki ekrāni, ierakstīšanas pogas atveras tur, kur bija rīkjosla, un tur arī paliek, lai kur aizietu pele.
- **Pauzē, turpini vai dzēs** ierakstu ar ierakstīšanas pogām, izvēļņu joslā vai ar taustiņu kombināciju.
  **No jauna** ir viena no ierakstīšanas pogām.
  Gan ierakstīšana no jauna, gan dzēšana pajautā, pirms ieraksts pazūd.
- **Brīdinājumi, kas noder.** Grip pasaka, kad mikrofons apklust vai atvienojas, pirms ieraksts ir vējā.

### Prezentē zvana laikā
<!-- en present-on-a-call 6384687dd0f2 -->

<p align="center">
  <img src="../../../.github/readme/present.webp" width="100%" alt="Grip prezentē ekrānā, ko redz citi: sastindzis ieņēmumu panelis zem prezentācijas joslas, kurā ir Capture, foni Frozen, Blank un Live, zīmēšanas rīki ar izvēlētu pildspalvu, sešas krāsas, atsaukšana un notīrīšana. Sarkana līnija apvelk lēcienu MRR izaugsmes grafikā, sarkana bultiņa uz to rāda no vārdiem „Launch day”, un dzeltena līnija pasvītro $84,210 MRR.">
</p>

<p align="center">
  <sub>Prezentē zvanā: ekrāns sastingst, un pildspalva jau ir rokā.</sub>
</p>

Sāc rādīt ekrānu, nospied savu taustiņu kombināciju un rīkjoslā noklikšķini uz **Prezentēt**.
Ekrāns zem kursora sastingst, pildspalva ir gatava, un tu uzreiz zīmē skatītājiem.

- **Trīs foni.** Zīmē uz sastinguša ekrāna (**1**), uz tukšas tāfeles (**2**) vai uz ekrāna tiešraidē (**3**).
  Katram ir savs zīmējums un sava atsaukšana, un viens fons plūdeni pāriet nākamajā.
  Kad no tiešraides atgriezies pie sastinguša ekrāna, Grip to sastindzina tādu, kāds tas ir tagad, bez zīmējumiem.
- **Tie paši rīki, kas ekrānuzņēmumam.** Bultiņa, taisnstūris, pildspalva un teksts sešās krāsās un pikselēšana (**A R P T B**), plus dzēšgumija (**E**), kas noņem katru figūru, kurai pārvelk pāri.
  Pikselēšanai zem tās vajag pikseļus, tāpēc tā strādā uz sastinguša ekrāna.
  **Notīrīt visu** noņem visu vienā solī, un atsaukšana to atgriež.
- **Ekrāns tiešraidē paliek tavs.** Līnijas tur pašas izgaist pēc dažām sekundēm, tāpat kā ierakstā.
  Izvēlies rādītāju (**V**), un lietotnes zem joslas atkal saņem peli un taustiņus.
  Tad nospiests **P** aiziet uz lietotni, tāpēc, lai atkal zīmētu, noklikšķini uz pildspalvas joslā.
- **Joslu var pārvietot.** Velc aiz roktura tās kreisajā galā.
  Katrs ekrāns atceras, kur to atstāji, un, nometot tuvu sākotnējai vietai, tā atgriežas turp.
- **Atpakaļ pie uzņemšanas.** **Uzņemt** joslā atver rīkjoslu, bet tava taustiņu kombinācija vai joslas aizvēršanas poga aizver prezentāciju.
  **Esc** to arī aizver, izņemot ekrānā tiešraidē ar rādītāju: šo taustiņu saņem tava lietotne, tāpēc vispirms izvēlies rīku joslā.

Kad cita lietotne dalās ar tavu ekrānu, rīkjoslas poga **Prezentēt** ziņo „Tavu ekrānu redz citi”.
Grip pati prezentāciju nekad nesāk: to atvēri tu, tāpēc izvēlies tu.
Savus logus Grip tavos ierakstos nerāda, bet prezentācija ir domāta skatītājiem, tāpēc lietotne, kas dalās ar ekrānu, to parāda.

### Tad padalies, neizkrītot no ritma
<!-- en then-share-it-before-you-leave-the-flow 2f784d36f712 -->

Katrs ieraksts beidzas ar mazu kartīti:

- **Kopēt** - MP4 zem 20 MB, gatavs ielīmēšanai.
  Lai ietilptu, garāks ieraksts vispirms pāriet uz 30 fps, tad uz mazāku attēlu.
  Ja plats ieraksts ir garāks par apmēram 11 minūtēm, tas neietilpst, un Grip to pasaka: saīsini to vai eksportē bez lieluma limita.
- **GIF** zem 10 MB, piemērots GitHub README failiem un pieteikumiem.
- **Saite** uz dalīšanās lapu, kas strādā, pirms augšupielāde vēl beigusies.
- **Rediģēt** atver pilno redaktoru.

Kad ar **Kopēt** vai **GIF** fails ir uztaisīts, velc priekšskatījumu uz citu lietotni un nomet tur.
Ekrānuzņēmumu var vilkt uzreiz.
**Nesenie** izvēļņu joslā atkal atver pēdējos simt ekrānuzņēmumus un ierakstus un nesenos projektus ar sīktēliem zem datumu virsrakstiem.

Arī ekrānuzņēmuma kartītē ir **Rediģēt**, lai to noformētu publikācijai.
Tā atver ekrānuzņēmumu redaktorā ar izskatu, ar kādu sākas jauni ieraksti.
Izvēlies sagatavi, fona tapeti, piemali, stūrus, ēnu un formu: 16:9, 4:5, 1:1 vai 9:16.
„Auto” un 16:9 rāda visu platu ekrānuzņēmumu, bet pārējos trīs formātos tā malas paliek ārpusē, ja vien logā **Apgriezt** neizvēlies **Ietilpināt**.
Tur uzzīmē vēl bultiņas, taisnstūrus un tekstu un pārvieto tos, ko uzzīmēji atlasītājā.
**⌘C** nokopē attēlu, un **⌘S** saglabā to mapē Desktop paša ekrānuzņēmuma izmērā, līdz 8000 px garākajā malā.
Uzvelc uz Grip jebkuru PNG, un notiks tas pats.

## Labi izskatās uzreiz
<!-- en polished-by-default 04945d09c95c -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/loupe-light.avif">
    <img src="../../../.github/readme/loupe.avif" width="100%" alt="Ieņēmumu panelis uz melna zīda fona tapetes ar gaismas pāreju no zilas līdz oranžai: stikla lupa seko kursoram gar MRR izaugsmes grafiku un palielina katras dienas uzrakstu, aizslīd augšup pie rādītājiem Net new MRR un MRR, tad palielina pogu Export CSV, kamēr tā kļūst par Exported.">
  </picture>
</p>

<p align="center">
  <sub>Stikla lupa palielina vienu vietu, bet pārējais panelis paliek redzams.</sub>
</p>

- **Automātiskais tuvinājums.** Ieslēdz to iestatījumos, un klikšķi un rakstīšana pārtop tuvinājumos.
  Līdz tam tas ir izslēgts: ieraksts izskatās tā, kā to ierakstīji.
  Izvēlies stilu: kamera pietuvojas tavam darbam, stikla lupa to palielina, kamēr attēls nekustas, vai abi.
  Kameras stilā skats tuvinājuma laikā stāv mierā, un viens atsevišķs klikšķis tuvinājumu nedabū.
  Izvēlies stiprumu, „Viegls”, „Vidējs” vai „Tuvs”, pēc tā, cik lielam tekstam jāizskatās video.
  Dziļumu Grip izrēķina no ierakstāmā ekrāna izmēra, rēķinot uz 13 pt tekstu, kas ir parastais Mac teksta izmērs.
  Kur tāds teksts jau tāpat labi salasāms, kā nereti mazā logā, tuvinājuma nav.
  Tekstu tavā lietotnē Grip nemēra, tāpēc, kur tas ir sīkāks, redaktorā nospied `Z` un pievieno tuvinājumu.
  Katrs tuvinājums ir parasts elements laika skalā, ko var pārvietot, pārlikt citā laikā vai izslēgt.
  Izvēlies plūdenu slīdēšanu vai veiklu kustību, kas ātri nomierinās.
- **Stikla lupa.** Palielini vienu vietu, bet pārējo ekrānu atstāj redzamu.
  Lupa stāv mierā uz tava darba vai seko kursoram gar grafiku vai teksta rindu.
  Tā lauž gaismu kā īsts stikls un kļūst elastīga, kad gribi, lai tā stiepjas.
  Izvēlies tās izmēru, un katrs jaunais tuvinājums patur pēdējo izvēlēto izskatu.
- **Ass teksts arī tuvplānā.** Pietuvināts teksts paliek ass priekšskatījumā un eksportā, un nekas nav jāieslēdz.
- **Kursors, ko patīk skatīties.** Grip to uzzīmē pēc notikumiem: nogludinātu, tieši caur katru klikšķi, paslēptu, kad nekustas, ar kustības izpludinājumu.
  Katrs klikšķis ar pulsu iziet cauri pašam ekrānam, un lupa un tuvinājumi to nes līdzi.
  Vai izvēlies izgaismotu vilni, mīkstu apli vai fokusa gredzenu, kas pieķeras klikšķim, un vēl klikšķa skaņas, lielāku izmēru vai pieskāriena stila apli.
- **Nospiestie taustiņi kā taustiņu attēli.** Taustiņu kombinācijas parādās kā Mac taustiņu attēli tavā klaviatūras izkārtojumā.
  Burti, ko raksti, neparādās nekad, un viena burta kombinācijas arī ne.
  Ja klikšķinot turi **⇧**, **⌥** vai **⌘**, video parāda arī to.
  Atļauj System & App Protection Override, lai Grip dzirdētu taustiņus: bez tā taustiņu attēlu nav un rakstīšana nerada tuvinājumu.
  Paroļu lauki paliek privāti.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/captions-light.avif">
    <img src="../../../.github/readme/captions.avif" width="100%" alt="Palaišanas kontrolsaraksts ar virsrakstu Relay 2.0 launch: balsij stāstot, lieli subtitri vārds pa vārdam rāda „Okay, launch day.”, „Changelog, done.”, „Demo video, done.” un „Pricing page, done.”, kamēr katru punktu atzīmē un progresa josla pildās. Tad parādās „And…”, pēc tam atzīmēts pēdējais punkts Go live un statuss kļūst Live.">
  </picture>
</p>

<p align="center">
  <sub>Subtitri vārds pa vārdam nes stāstu arī bez skaņas.</sub>
</p>

- **Subtitri, kas top tavā Mac datorā.** NVIDIA Parakeet v3 ierīcē transkribē 25 Eiropas valodas un katram vārdam nosaka laiku.
  Redaktora cilnē Subtitri nospied **Transkribēt**, un tie parādās priekšskatījumā un MP4 failā.
  Izvēlies rādīšanu pa rindai vai pa vārdam, ar izgaišanu vai ieslīdēšanu.
  Arī cilne Transkripts transkribē, bet subtitrus neieslēdz: to dara **Rādīt subtitrus** cilnē Subtitri.
  Šīs 25 valodas ir angļu, bulgāru, čehu, dāņu, franču, grieķu, holandiešu, horvātu, igauņu, itāļu, krievu, latviešu, lietuviešu, maltiešu, poļu, portugāļu, rumāņu, slovāku, slovēņu, somu, spāņu, ukraiņu, ungāru, vācu un zviedru.
- **Balss, kas skan kā studijā.** DeepFilterNet3 tavā Mac datorā noklusina fona troksni, de-esser (S skaņu slāpētājs) mīkstina asus S, un lēns skaļuma izlīdzinātājs neļauj klusām frāzēm pazust.
  Balss skan ar -14 LUFS kā tiešsaistes video, un limiteris neļauj nekam krakšķēt.
- **Tīrs kadrs, tu izlem.** Jaunos ierakstos ekrāns ir no malas līdz malai.
  Izvēlies fona tapeti, un Grip pievieno piemali, lai tapeti redzētu, un viena atsaukšana noņem abas.
  Noapaļoti stūri un maiga ēna ir viena slīdņa attālumā.

## Montē video kā dokumentu
<!-- en edit-a-video-like-a-doc e6ce922e2919 -->

<p align="center">
  <img src="../../../.github/readme/editor.webp" width="100%" alt="Grip redaktors: priekšskatījumā stikla lupa virs pogas Create project un zem tās subtitrs, transkripta panelī trīs pārsvītroti liekvārdi, bet laika skalā tuvinājums un lupa virs klipiem, kas pārgriezti vietās, kur liekvārdi izgriezti.">
</p>

- **Montē pēc transkripta.** Iezīmē vārdus un nospied Delete, un tie pazūd arī no video.
  Grip atrod liekvārdus un garas pauzes: viens klikšķis tos visus iezīmē, otrs izgriež liekvārdus vai saīsina pauzes.
  Pauze, kas garāka par 1 s, saraujas līdz 0,5 s, ja vien tajā nav klikšķa, taustiņa nospiešanas vai ritināšanas: tad Grip to neaiztiek.
  Liekvārdi ir tādas skaņas kā „um” un „uh”, nekad īsti vārdi, piemēram, „like”.
  Grip tos atpazīst 14 no 25 valodām: angļu, čehu, dāņu, franču, holandiešu, itāļu, krievu, poļu, portugāļu, slovāku, spāņu, ukraiņu, vācu un zviedru.
  Latviešu valodas starp tām nav, tāpēc latviešu liekvārdus izgriez transkriptā ar roku.
  Veic dubultklikšķi uz vārda, lai labotu tā subtitru.
- **Laika skala, kas paklausa klaviatūrai.** `C` pārgriež, `X` izdzēš un sabīda pārējo, `Z` pievieno tuvinājumu, un ar `⌘K` tiec pie jebkuras darbības.
  Kopē, ielīmē, dublē un apvieno klipus, atiestati saīsinājumu vai atgūsti to, ko izgriezi.
  Tuvinājumi, kameras izkārtojumi un maskas ir savos celiņos virs video, un celiņš parādās, kad tajā kaut kas ir.
  Atlasi celiņu, un griešana un dzēšana skar tikai to, bet pārējie paliek, kā bija.
- **Klipi, ko var redzēt.** Katrs klips rāda kadrus no tā, kas tajā iekšā.
  Aizvelc klipu uz citu vietu, un tā tuvinājumi un subtitri brauc līdzi.
- **Saīsini līdz kadram.** Velc klipa malu, un priekšskatījums rāda tieši to kadru, ar saīsināšanas lupu, lai pārvietotos pa vienam kadram.
- **Apgriez** ierakstu līdz svarīgajai daļai, un tuvinājumi tēmē apgrieztajā laukumā.
  Logā „Apgriezt” izvēlies formu, tad **Aizpildīt**, lai ieraksts to aizpildītu, vai **Ietilpināt**, lai viss paliktu iekšā.
- **Ātrums bez burunduku balsīm.** Jebkuru klipu no 0.25× līdz 8×, saglabājot balss toņa augstumu.
- **Pārrunā repliku ar aizkadra balsi.** Nospied `V` un runā pāri video no atskaņošanas galviņas: ieraksta mikrofons zem tā apklust, bet sistēmas skaņa skan tālāk.
  Jauno balsi Grip uzlabo tāpat, un subtitri rāda to, ko tagad pateici.
- **Skaņa un kursors katram klipam.** Mikrofonu un sistēmas skaņu var atsevišķi iestatīt no izslēgtas līdz 200%, un vienam klipam var paslēpt kursoru vai izslēgt tā plūdenumu.
  Fona mūzika skan zem visa pārējā un atkārtojas bez spraugas.
- **Kameras izkārtojumi.** Attēls attēlā, pa visu ekrānu, sadalīts ekrāns vai paslēpta kamera, ar animētu pāreju.
  Sadalītā ekrānā viss ieraksts redzams jebkurā formātā.
  Ja kamera ir attēlā attēlā vai paslēpta, to, cik no ieraksta redzēs, nosaka formāts.
- **Maskas.** Izpludini vai pikselē visu jutīgo vai izcel svarīgo.
  Vienlaikus redzama viena maska, un tā paliek savā vietā arī tuvinājumos.
  Ritināšanai tā neseko: kad lapa kustas, tas, ko nosedzi, var izslīdēt no maskas apakšas.
  Maska nosedz eksportēto video, bet projekts patur to, kas ir zem tās.
- **Droši jau no sākuma.** Neapstrādātais ieraksts nekad nemainās.
  Izmaiņas saglabājas pašas, un jebkuru var atsaukt.

## Pielāgo sev
<!-- en make-it-yours 623d98ba0875 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/macbook-light.avif">
    <img src="../../../.github/readme/macbook.avif" width="100%" alt="Kalendāra lietotne MacBook rāmī uz melna zīda fona tapetes ar gaismas pāreju no zilas līdz oranžai: skats pietuvinās, kamēr lietotājs izvelk jaunu notikumu, ieraksta „Design review”, pievieno viesu sarakstā Maya Chen, izvēlas salvijas zaļu krāsu un saglabā, tad attālinās uz visu portatīvo datoru, kur jaunais notikums jau ir nedēļas skatā.">
  </picture>
</p>

<p align="center">
  <sub>MacBook rāmis un fona tapete, pievienoti pēc ieraksta.</sub>
</p>

<p align="center">
  <img src="../../../.github/readme/wallpapers.webp" width="100%" alt="28 Grip fona tapešu režģis: spilgtas pavasara kāpas, siltas saulrieta kāpas, rozā un violetas krokas, karstas krāsas uz tumši zila, pērļainas krokas, pelēks zīds uz melna un neona mirdzumi, švīkas un gredzeni.">
</p>

- **166 fona tapetes** 7 kolekcijās: Pavasaris, Saulriets, Starojums, Enerģija, Zaigojums, Pusnakts un Neons.
  Katru GPU zīmē uz vietas, tāpēc tā paliek asa jebkurā izmērā un formātā.
  Vai arī lieto savas macOS fona tapetes, gradientu, krāsu vai jebkuru attēlu, pēc izvēles izpludinātu.
  Pievieno savu attēlu vienreiz, un tas gaida katrā projektā.
- **Apmale** ap ierakstu jebkurā krāsā.
- **Ierīču rāmji:** MacBook, iPhone un iPad.
- **Jebkurš formāts:** 16:9, 9:16, 4:5, 1:1 vai savs.
  „Auto” pielāgo video formu ierakstam, un arī plats formāts, piemēram, 16:9, rāda visu ierakstu.
  Formātu izvēlnē izvēlies 1:1, 4:5 vai 9:16, un plats ieraksts aizpilda augstumu: tā malas paliek ārpus kadra, un skats seko kursoram.
  No 16:10 ieraksta platuma 1:1 formātā redzami apmēram 62%, 4:5 formātā 50% un 9:16 formātā 35%.
  Lai izvēlētos redzamo daļu, atver **Apgriezt**, tur izvēlies formu un tad **Aizpildīt**: ierāmētā daļa aizpilda formu un nekustas.
  Tur izvēlies **Ietilpināt**, un viss ieraksts ir formas iekšpusē, uz fona, un tuvinājumi strādā kā platā video.
  Formātu izvēlnē tad rakstīts „Ietilpināt 9:16”, un tur izvēlēts formāts atkal aizpilda augstumu.
- **Kameras stili:** aplis, noapaļota vai kvadrāta, ar spoguļattēlu vai bez, ar fona noņemšanu, sekošanu sejai un paslēpšanu klusumā.
  Krāsas pieslīpē ar iebūvētu izskatu vai savu `.cube` LUT.
- **Sagataves** saglabā visu izskatu pārnēsājamā `.grippreset` failā, ieskaitot attēlus un **Ietilpināt**.

## Eksportēšana un dalīšanās
<!-- en export-and-share 2ffaf67b4c94 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/formats-light.avif">
    <img src="../../../.github/readme/formats.avif" width="100%" alt="Viens tērzēšanas ieraksts, eksportēts trīs veidos un atskaņots blakus: 16:9 pakalpojumam YouTube, 1:1 tīklam LinkedIn un 9:16 formātam Reels. Katrā skats paliek uz darba, kamēr lietotājs atver pavedienu, atbild „Safari + iOS look good. Ship it 🚀”, nosūta ar ⌘↩︎ un reaģē ar 🎉.">
  </picture>
</p>

<p align="center">
  <sub>Viens ieraksts, trīs formāti.
  Kvadrāts un vertikālais formāts seko kursoram, un ieraksta malas paliek ārpusē.</sub>
</p>

- **MP4** ar H.264 vai HEVC, no 720p līdz 4K ar 30 vai 60 fps.
  To ar B kadriem (B-frame) kodē Mac multivides dzinējs, tieši no GPU, tāpēc tādā pašā izmērā paliek vairāk detaļu.
  Kvalitātes no lielākā faila līdz mazākajam: „Studija”, „Soctīkli”, „Tīmeklis” un „Mazs”.
  Sākumā ir „Soctīkli”.
  Izvēlies lieluma limitu, 5, 10, 15 vai 20 MB, un Grip ietilpina failu tajā.
- **GIF** ar savu paleti katrai ainai, lai krāsas nemirgo, kā arī atkārtojumu skaitu un tiem pašiem lieluma limitiem.
- **Failā, starpliktuvē vai saitē.** Eksporti stājas rindā fonā, kamēr montē tālāk, un daudzus projektus var eksportēt vienā piegājienā.
- **Subtitri** SRT vai VTT formātā, kas sakrīt arī pēc katra griezuma un ātruma maiņas.
- **Dalīšanās saites** ar komentāriem laika zīmēs, privātām saitēm un skatījumu skaitu.
  Projekta pirmā saite ir publiska, arī tā, ko uztaisa no kartītes: skatīties var ikviens, kam tā ir.
  Lai sāktu ar privātu, pirms saites veidošanas redaktorā zem **Dalīties** izvēlies **Privāta saite**.
  Pēc tam jauna video saite ir tikpat privāta kā jaunākā, kas projektam vēl ir: arī tad, ja to taisa no kartītes vai aģents nepasaka, kādu.
  Jauna projekta saite tāpat seko jaunākajai projekta saitei.
  Ja nevienas vairs nav vai jaunākās saites augšupielāde neizdevās, Grip vadās pēc tā, kas bija pēdējais: jebkura veida saite, ko uztaisīji vai mainīji, vai izvēle sadaļā **Redzamība**.
  Tāpēc pēc privātas saites dzēšanas nākamā var būt publiska: pirms tās veidošanas paskaties zem **Dalīties**, kas izvēlēts sadaļā **Redzamība**.
  Padarot saiti privātu, tā dabū jaunu adresi, un vecā vairs nestrādā.
  Augšupielādes turpinās pēc pazuduša savienojuma vai restartēšanas.
  Var dalīties arī ar visu rediģējamo projektu: otrā puse to ar vienu saiti atver lietotnē Grip.
  Līdzi aiziet neapstrādātais ieraksts: tas, ko izgriezi, tas, kas ir zem izpludinājuma vai citas maskas, un katrs nospiestais taustiņš, izņemot paroļu laukos.

## Privāts no pamatiem
<!-- en private-by-design 068e677670e3 -->

Ierakstīšana, montēšana, transkribēšana un fona noņemšana notiek tavā Mac datorā.
Ierakstīšanai un montēšanai kontu nevajag, bet, lai dalītos ar saiti, vienreiz jāpierakstās vietnē bestboy.dev.
Lai pierakstītos vai izrakstītos, ar labo peles pogu noklikšķini uz ikonas izvēļņu joslā.
Dalīšanos neizslēdz neviens iestatījums: video vai projektu augšupielādē tikai tad, kad tu vai aģents ar to dalās.
Projektā ir vairāk, nekā redzams video, tāpēc, ja neapstrādātajam ierakstam jāpaliek pie tevis, dalies ar video.
Grip sūta lietošanas statistiku, piemēram, par pabeigtu ierakstu vai eksportu, bet nekad to, ko ieraksti.
Kad esi kontā, statistikā ir tavs konts, bet bez pierakstīšanās tajā ir nejaušs ID, kas izveidots šai instalācijai un nekad nav saistīts ne ar tevi, ne ar tavu kontu.
Statistika skaita arī dienas, kurās lieto Grip, un sākotnējās iestatīšanas soļus, līdz kuriem tiec, katru vienreiz.
To pasaka jau sākuma ceļvedis, un statistiku var izslēgt iestatījumos: tad aiziet vēl viens, pēdējais ziņojums bez ID, un Grip izdzēš instalācijas ID.
Ja iestatīts `DO_NOT_TRACK=1`, Grip nesūta nekādu statistiku, bet atjauninājumus pārbauda joprojām.
Avāriju ziņojumi paliek tavā diskā.
Internetam Grip pieslēdzas tikai šādos gadījumos:

- **Atjauninājumi** no `github.com`: pārbaude, kad Grip atveras, un apmēram ik pēc 4 stundām, pēc tam lejupielāde.
  Pārbaudē ir šai instalācijai izveidots nejaušs ID, atsevišķs no statistikas ID.
- **Lietošanas statistika** uz `bestboy.dev`: tā, kas minēta augstāk, līdz to izslēdz.
- **Runas modelis** no `huggingface.co`: apmēram 670 MB, vienreiz, kad tu vai aģents pirmoreiz transkribē ierakstu.
- **Tavs konts** vietnē `bestboy.dev`: kad pierakstās vai izrakstās un, kamēr esi kontā, katru reizi, kad redaktorā atver ierakstu.
- **Dalīšanās saites** vietnē `bestboy.dev`: kad tu vai aģents augšupielādē video vai projektu, kad maini, kurš drīkst skatīties, vai dzēs saiti, un kad atver **Dalīties**, kur ielādējas skatījumu un komentāru skaits.
  Pārtraukta augšupielāde turpinās, kad Grip atveras nākamreiz.
- **Komentāri pie saites** vietnē `bestboy.dev`: kad aģents tos lasa vai atbild.
- **Atsūtīts projekts** no adreses, kas ir tā saitē: kad šo saiti atver lietotnē Grip.
- **Lapa, ko aģents filmē**, aģenta norādītajā adresē: tā ielādējas kā pārlūkā, ar visu, kas tajā ir.

Saites, uz kurām noklikšķini, piemēram, šī rokasgrāmata izvēlnē „Palīdzība”, atveras pārlūkā.

Grip dzīvo izvēļņu joslā, un, ja to palaiž pierakstīšanās brīdī, tā klusi ieslēdzas tieši tur.
Atjauninājumi lejupielādējas fonā un instalējas, kad tu neesi pie datora, bet nekad ieraksta vai eksportēšanas laikā.

## Īsinājumtaustiņi
<!-- en shortcuts 59ca4d416da8 -->

| Jebkur | |
| --- | --- |
| **Tava kombinācija** | Uzņemšana: atvērt atlasītāju vai pabeigt ierakstu (iestata sākuma ceļvedī vai iestatījumos) |
| **⌥⇧⌘P** | Pauzēt vai turpināt |
| **⌥⇧⌘D** | Zīmēt uz ekrāna ierakstīšanas laikā |
| **⌥⇧⌘⌫** | Dzēst ierakstu, vispirms pajautājot |
| **⌥⌘.** | Palaist vai apturēt runātāja piezīmju sufleri |

| Atlasītājā | |
| --- | --- |
| **↩︎** | Ierakstīt apgabalu, logu vai ekrānu; ja izvēlēts zīmēšanas rīks, nokopēt ekrānuzņēmumu |
| **Z** | Atpakaļskaitīšanā: ieslēgt vai izslēgt automātisko tuvinājumu |
| **⌘C** | Nokopēt ekrānuzņēmumu |
| **A R P T B** | Bultiņa, taisnstūris, pildspalva, teksts, pikselēšana |
| **Z** (turot) | Kamēr maini apgabala izmēru: stikla lupa virs tā |
| **⇧** (turot) | Stūrī: vienādas atstarpes abās pusēs |
| **Esc** | Aizvērt atlasītāju |

| Prezentējot | |
| --- | --- |
| **1** / **2** / **3** | Sastindzis ekrāns / tukša tāfele / ekrāns tiešraidē |
| **A R P T B** / **E** | Bultiņa, taisnstūris, pildspalva, teksts, pikselēšana / dzēšgumija |
| **V** | Rādītājs: ekrānā tiešraidē lietotnes saņem peli un taustiņus, līdz joslā noklikšķini uz rīka |
| **⌘Z** | Atsaukt |
| **Tava kombinācija** / **Esc** | Aizvērt prezentāciju / arī aizvērt, izņemot ekrānā tiešraidē ar rādītāju |

| Redaktorā | |
| --- | --- |
| **Space** | Atskaņot vai pauzēt |
| **C** vai **⌘B** | Pārgriezt pie galviņas |
| **Q** / **W** | Dzēst klipa sākumu līdz galviņai / tā beigas, sākot no galviņas |
| **S** vai turi **⌥** | Griešanas rīks |
| **X** | Izdzēst un sabīdīt |
| **Z** / **1**-**9**, **0** / **E** | Pievienot tuvinājumu / iestatīt tā līmeni no 1.5× līdz 6× / ieslēgt vai izslēgt |
| **B** | Pievienot izpludinājumu |
| **L** / **M** | Pievienot kameras izkārtojumu / izslēgt klipa skaņu |
| **V** | Ierunāt aizkadra balsi un pabeigt |
| **← →** / **↑ ↓** | Solis 0,5 s (ar **⇧** 1 s) / lēkt starp griezumiem |
| **Home** / **End** | Uz sākumu / uz beigām |
| **⌘C** / **⌘V** / **⌘D** | Kopēt / ielīmēt pie galviņas / dublēt |
| **⌘X** / **⌘A** | Izgriezt atlasīto, lai ielīmētu citur / atlasīt visu |
| **⌘Z** / **⇧⌘Z** | Atsaukt / atkārtot |
| **⌘+** / **⌘-** / **⌘0** | Pietuvināt / attālināt laika skalu / rādīt visu |
| **⌘E** / **⇧⌘E** | Atkārtot pēdējo eksportu vai pirmoreiz atvērt eksportēšanas izvēlni / atvērt izvēlni |
| **⌘C** / **⌘S** | Ekrānuzņēmums: kopēt attēlu / saglabāt mapē Desktop |
| **⌘O** / **⌘I** | Atvērt projektu / importēt video |
| **⇧⌘R** | Parādīt projektu Finder logā |
| **⌘,** | Atvērt iestatījumus |
| **⌘K** | Komandu izvēlne: visas darbības, ar meklēšanu |

| Logā „Apgriezt” | |
| --- | --- |
| **← → ↑ ↓** | Pārvietot apgriezuma laukumu par 1 px, ar **⇧** par 10 px |
| **⇧** / **⌥** (turot) | Mainot izmēru: saglabāt formu / mainīt no vidus |
| **↩︎** / **Esc** | Apgriezt / aizvērt, neko nemainot |

Grip var automatizēt no Raycast, Shortcuts vai skripta ar `grip://` saitēm:

```sh
open "grip://record?mode=area"   # opens the picker, and you start the recording; also display, window, device; no mode opens the last one
open "grip://stop"               # finishes the recording
open "grip://open?path=/Users/me/Movies/Demo.grip"
open "grip://open?url=https://bestboy.dev/v/x7Kq2mP9aB3c"   # a shared project
```

## Aģenti
<!-- en agents d8ced593cb7e -->

Grip ir MCP serveris: ar tā rīkiem aģentu lietotnes var uzskaitīt, griezt, paātrināt, pietuvināt, subtitrēt un eksportēt tavus projektus un dalīties ar tiem.
Izmaiņas redaktorā atvērtā projektā parādās tavā acu priekšā kā viens solis, ko var atsaukt.
Aģents izlasa arī komentārus, ko komandas biedri atstāj dalīšanās saitē, katru savā video brīdī un vietā, ar tās vietas kadru.
Tas salabo prasīto, tad atbild katrā pavedienā un to atrisina.
Neviens rīks neko nedzēš, eksports nekad neaizstāj esošu failu, un aģents, kam vajag Grip, to palaiž izvēļņu joslā.

Pievieno Grip rīkam Claude Code:

```sh
claude mcp add --scope user grip -- /Applications/Grip.app/Contents/Resources/grip-mcp
```

Lietotnei Claude Desktop pievieno to failā `~/Library/Application Support/Claude/claude_desktop_config.json`.
Grok Build (agrāk Cursor) to pašu JSON ņem no `~/.cursor/mcp.json`, bet Devin Desktop (agrāk Windsurf) no `~/.config/devin/mcp_config.json`:

```json
{
  "mcpServers": {
    "grip": { "command": "/Applications/Grip.app/Contents/Resources/grip-mcp" }
  }
}
```

Iestatījumos sadaļā Aģenti redzama komanda un JSON, ar pogām „Kopēt”.

Aģents, kas mainījis tīmekļa lietotni, var nofilmēt izmaiņu, un pie klaviatūras nevienu nevajag.
`record_demo` atver lapu tur, kur neviens to neredz, un klikšķina, uzved kursoru, raksta, spiež taustiņus, ritina un gaida, ar kursoru, kas kustas kā cilvēka rokā.
Iznāk parasts Grip projekts ar plūdenu kursoru, klikšķa efektiem un automātisko tuvinājumu, ja tas ieslēgts iestatījumos, kā arī MP4, GIF, viens kadrs par katru soli un dalīšanās saite, ja palūdz.
Tuvinājuma dziļums ir atkarīgs no izvēlētā stipruma un lapas izmēra.
Noklusējuma izmērā, 1440 × 900, un bez sagataves sākuma stiprums „Viegls” rāda demo visā platumā, bez tuvinājuma.
„Vidējs” pietuvina kameru līdz 1.3×, bet „Tuvs” līdz 1.65×.
Soļa `say` to nosauc un kļūst par saites nodaļu.
Ja iedod agrāka demo saiti, jaunais video kļūst par tā nākamo versiju, tāpēc pull request vai čats, kur saite jau ir, rāda labojumu, un neko jaunu nevajag publicēt.
Faili nonāk pēdējā eksporta mapē vai, ja tādas vēl nav, mapē Desktop.
Lieluma limits uz tiem neattiecas, tāpat kā uz jebkuru aģenta eksportu, tāpēc gara demo GIF var pārsniegt 10 MB.
Atļauju Screen & System Audio Recording tam nevajag, un neizdevies solis pasaka, kurš tas bija un kāpēc, un neko nesaglabā.

Katru rīku var palaist arī no čaulas, skriptiem un aģentiem bez MCP:

```sh
grip=/Applications/Grip.app/Contents/Resources/grip
$grip                                  # list the tools
$grip list_projects
$grip record_demo '{"url": "http://localhost:5173", "steps": [
  {"type": "Ship it", "into": "#task", "say": "Add a task"},
  {"click": "text=Add task"},
  {"wait": "text=\"Ship it\""}]}'
```

Komanda izdrukā atbildi un tās datus JSON formātā, saglabā attēlus pagaidu mapē un izdrukā to ceļus, un, ja izsaukums neizdodas, beidzas ar kodu, kas nav nulle.

Eksports, dalīšanās, transkripcija vai demo, kas ilgst vairāk par 45 s, tad atbild ar stāvokli `running`, kamēr darbs turpinās.
`export_status` ar iedoto id sagaida pārējo, bet transkripcijai vēlreiz izsauc `transcribe_project`.

## Zem pārsega
<!-- en under-the-hood d93892bb5a14 -->

Grip turas uz trim noteikumiem, tāpēc ekrāna ierakstīšanas programmām raksturīgās kļūdas te nemaz nevar rasties.

- **Neapstrādāti avoti, atsevišķi celiņi.** Ekrāns bez kursora, kamera, mikrofons, sistēmas skaņa un ievades notikumu plūsma.
  Kursoru zīmē no jauna pēc notikumiem, tāpēc to var nogludināt un paslēpt un tam pievienot klikšķa efektus.
- **Viena laika karte.** Katrs tuvinājums, subtitru vārds un nospiestais taustiņš dzīvo avota laikā, un uz gala video to pārceļ viena kopīga griezumu un ātruma maiņu karte.
  Subtitri un skaņa sakrīt arī pēc simtiem griezumu.
- **Tīra renderēšana.** Kadrs laikā *t* ir projekta un *t* funkcija.
  Priekšskatījumam un eksportam ir viens WebGPU renderētājs un viens skaņas grafs, tāpēc eksports sakrīt ar priekšskatījumu kadru pa kadram.

Tehnoloģijas: lietotnei Electron un Svelte 5, Rust modulis (napi-rs, objc2) darbam ar ScreenCaptureKit, AVFoundation, CoreGraphics notikumu pārtveršanu, Vision un VideoToolbox kodēšanu, WebGPU kompozitors, kura kadri nonāk VideoToolbox, neatstājot GPU, WebCodecs dekodēšanai un [mediabunny](https://github.com/Vanilagy/mediabunny) celiņu apvienošanai failā (muxing).

## Būvēšana no avota koda
<!-- en build-from-source ad9e88e41a76 -->

Vajag Apple silicon Mac ar macOS 15 vai jaunāku versiju, Node 24, Rust un Xcode komandrindas rīkus.

```sh
git clone https://github.com/bestboystudio/grip && cd grip
npm ci
npm run build:native   # the Rust addon
npm run dev            # the app, with hot reload
```

Nav laika ierakstīt? Uzģenerē 24 sekunžu demo projektu (vajag `ffmpeg`) un atver to:

```sh
npx electron scripts/fixture/make.ts
npm run dev -- --open ".context/fixtures/Demo #1 ✨ café.grip"
```

Pārbaudes palaid ar `npm test`, `npm run check` un `cd native && cargo test`.
