# Ghidul Grip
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
  <a href="guide.md">🇷🇴&nbsp;Română</a> ·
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
  <sub>Am tradus automat această pagină. Ceva sună ciudat? <a href="https://github.com/bestboystudio/grip/issues/new?template=translation.yml&language=ro&where=guide">Spune-ne</a></sub>
</p>
<!-- /languages -->

Tot ce face Grip, într-un singur fișier: capturile, prezentările, retușurile pe care le face singur, editorul, aspectul, exportul, confidențialitatea, scurtăturile, agenții, cum funcționează și cum îi faci build.
Varianta scurtă e în [README](README.md).

## Capturi și înregistrări dintr-o singură scurtătură
<!-- en capture-in-one-keystroke 1779d456f672 -->

Apasă scurtătura ta, chiar și una dintre tastele de captură din macOS, sau dă clic pe pictograma din bara de meniu.
Ecranul îngheață sub stratul lui Grip, în modul folosit ultima dată.
Trage o zonă sau dă clic pe ultima: conturul ei e încă acolo.
Copiaz-o sau înregistreaz-o, iar înainte să copiezi, desenează direct pe ecranul înghețat.

Grip așteaptă în bara de meniu, așa că stratul apare la **8 ms** după scurtătură.
E de 12 ori mai rapid decât cea mai scurtă clipire (cam 100 ms), de 2 ori mai rapid decât o bătaie din aripi a unui colibri (cam 20 ms) și încape de o sută de ori într-o bătaie de inimă în repaus (cam 0,8 s).
Imaginea înghețată vine cam la 100 ms după aceea: atât îi ia lui macOS să livreze imaginea unui ecran.

<p align="center">
  <img src="../../../.github/readme/capture.webp" width="100%" alt="Stratul lui Grip pe un ecran înghețat: o zonă aleasă dintr-o aplicație web, cu un dreptunghi roșu în jurul câmpului Project name, o săgeată roșie care duce de la textul „Name it, then create” la butonul Create project, o linie galbenă de stilou sub titlu și două nume de proiecte pixelate. Lângă zonă e o bară cu săgeată, dreptunghi, stilou, text, pixelare și șase culori, iar sub ea, altă bară are butonul Copy ⌘C.">
</p>

<p align="center">
  <sub>O scurtătură, câteva semne, iar ⌘C pune totul în clipboard.</sub>
</p>

- **Înregistrează.** Apasă **↩︎**, iar înregistrarea pornește după o numărătoare inversă 3-2-1.
  În timpul ei vezi dacă zoomul automat e pornit, iar **Z** îl pornește sau îl oprește.
  Din butonul sursei alegi un ecran întreg, o fereastră, o zonă sau un iPhone ori iPad prin USB, iar pe el vezi ce ai ales ultima dată.
  Ține iPhone-ul sau iPadul în aceeași poziție toată înregistrarea: dacă îl întorci pe parcurs, de acolo încolo se vede culcat.
  Lângă buton, camera, microfonul și sunetul sistemului au fiecare pictograma lor.
  Sunetul sistemului e tot ce se aude din celelalte aplicații, deci și vocile dintr-un call.
- **Sau fă o captură.** **⌘C** copiază zona pe loc, iar **Salvează pe desktop**, de pe cardul care apare, o păstrează ca fișier.
  Când alegi un ecran sau o fereastră, **⌘C** copiază exact ce ai ales, iar fereastra iese singură, cu colțuri transparente.
  Copiată sau salvată de aici, o captură păstrează culorile Display P3 din macOS.
  Videourile ies în sRGB, la fel ca o captură aranjată în editor.
- **Întâi desenează pe ea.** Ai săgeată, dreptunghi, stilou și text în șase culori, plus pixelare, fiecare pe câte o tastă (**A R P T B**).
  Stiloul trage linii netede, care se subțiază după viteză sau, cu un stylus, după cât apeși.
  Trage de punctul din mijlocul unei săgeți ca să o îndoi.
  Muți orice dreptunghi, text sau loc pixelat dacă tragi de el și poți anula orice linie.
  După ce ai ales un instrument, și **↩︎** copiază captura: ce desenezi aici nu intră într-o înregistrare.
- **Alege mărimea exactă.** Trage de mânere, scrie o mărime, blochează 16:9, 4:3, 1:1 sau 9:16 ori adu o fereastră la o mărime presetată.
  Mărimea unei zone e în pixeli.
  Mărimile presetate ale unei ferestre sunt în puncte: 1280 × 720 iese de 2560 × 1440 de pixeli pe un ecran Retina.
  Ca să redimensioneze o fereastră, Grip are nevoie de System & App Protection Override (Accesibilitate înainte de macOS 27).
  De la macOS 27.0 la 27.2, permisiunea se numește Control al dispozitivului și acces la date.
  Cât potrivești mărimea zonei, niște linii o împart în treimi.
  Linii albastre măsoară, în pixeli, spațiul dintre laturile pe care le tragi și ce e pe ecran, iar **Shift** pe un colț lasă același spațiu pe ambele părți.
  Ține apăsat **Z** ca să ai o lupă peste pixelii pe care îi țintești.
  Împinge zona în marginea ecranului, iar ecranul se dă înapoi, așa că o fereastră lipită de margine primește spațiu în jur în captură.
- **O bară de instrumente care te găsește.** Îți urmează cursorul pe ecranul pe care lucrezi, iar când ajungi pe un buton, îi vezi numele și, dacă are, tasta.

### Cât înregistrezi
<!-- en while-you-record 3521b5cb3141 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/ink-light.avif">
    <img src="../../../.github/readme/ink.avif" width="100%" alt="O schiță de landing page pe un wallpaper cu mătase neagră luminată de la albastru la portocaliu: apar desenate tastele ⌥⇧⌘D, apoi o linie roșie încercuiește titlul „Get paid in days, not weeks.”, o săgeată coboară spre butonul Start free trial, iar o linie subliniază prețul de $24. Imaginea se depărtează până se vede toată pagina, iar liniile dispar.">
  </picture>
</p>

<p align="center">
  <sub>Desenezi pe ecran cu ⌥⇧⌘D cât înregistrezi.
  Liniile dispar singure.</sub>
</p>

- **Camera, microfonul și sunetul sistemului merg după același ceas**, așa că buzele rămân sincronizate cu vocea ore în șir.
- **Bula camerei** stă chiar sub camera ta, ca să te uiți în obiectiv.
  Se face transparentă când duci cursorul pe ea, o poți trage oriunde și nu apare în video: acolo, camera o așezi la editare.
- **Desenezi pe ecran** cu **⌥⇧⌘D**.
  Liniile dispar de pe ecran exact cum o să dispară și din video.
- **Notițele de prezentare** curg într-un prompter pe care îl vezi doar tu.
- **Grip nu intră în cadru.** Ferestrele lui nu apar niciodată în înregistrare și poți ascunde și pictogramele de pe desktop.
  Când ai mai multe ecrane, butoanele de înregistrare se deschid unde era bara de instrumente și rămân acolo oriunde merge mouse-ul.
- **Pui pe pauză, reiei sau ștergi** o înregistrare din butoanele de înregistrare, din bara de meniu sau cu o scurtătură.
  **De la capăt** e unul dintre butoanele de înregistrare.
  Și când o iei de la capăt, și când ștergi, Grip te întreabă înainte să pierzi înregistrarea.
- **Avertismente care contează.** Grip îți spune când microfonul amuțește sau se deconectează, înainte să se ducă toată înregistrarea pe apa sâmbetei.

### Prezinți într-un call
<!-- en present-on-a-call 6384687dd0f2 -->

<p align="center">
  <img src="../../../.github/readme/present.webp" width="100%" alt="Grip prezintă pe un ecran partajat: un dashboard de venituri înghețat sub bara de prezentare, pe care stau Capture, fundalurile Frozen, Blank și Live, instrumentele de desen cu stiloul ales, șase culori, anularea și ștergerea. O linie roșie încercuiește saltul din graficul MRR growth, o săgeată roșie arată spre el dinspre cuvintele „Launch day”, iar o linie galbenă subliniază suma MRR, $84,210.">
</p>

<p align="center">
  <sub>Prezinți într-un call: ecranul îngheață, iar stiloul e gata.</sub>
</p>

Partajează-ți ecranul, apasă scurtătura și dă clic pe **Prezintă** în bara de instrumente.
Ecranul pe care ți-e cursorul îngheață, iar stiloul e gata, așa că desenezi imediat pentru cei care se uită.

- **Trei fundaluri.** Desenezi pe ecranul așa cum era (**1**), pe o tablă goală (**2**) sau pe ecranul live (**3**).
  Fiecare își păstrează desenul și anulările, iar unul se topește în celălalt.
  Când te întorci de pe ecranul live pe cel înghețat, Grip îngheață ecranul așa cum e acum, fără niciun desen pe el.
- **Aceleași instrumente ca la capturi.** Săgeată, dreptunghi, stilou și text în șase culori, plus pixelare (**A R P T B**) și o radieră (**E**), care șterge fiecare formă peste care trece.
  Pixelarea are nevoie de pixeli dedesubt, așa că merge doar pe ecranul înghețat.
  **Șterge tot** ia totul dintr-un foc, iar dacă anulezi, revine tot.
- **Ecranul live rămâne al tău.** Liniile de acolo dispar singure după câteva secunde, ca într-o înregistrare.
  Alege indicatorul (**V**), iar mouse-ul și tastele ajung din nou la aplicațiile tale, sub bară.
  Atunci și un **P** apăsat merge la aplicația ta, așa că dă clic pe stiloul din bară ca să desenezi din nou.
- **O bară pe care o poți muta.** Trage-o de mânerul din capătul stâng.
  Pe fiecare ecran rămâne unde ai lăsat-o, iar dacă îi dai drumul aproape de locul ei de la început, se întoarce acolo.
- **Înapoi la capturi.** **Capturează**, din bară, deschide bara de instrumente, iar scurtătura ta sau butonul de închidere din bară închide prezentarea.
  O închide și **Esc**, dar nu pe ecranul live cu indicatorul ales: acolo tasta merge la aplicația ta, așa că alege întâi un instrument din bară.

Când altă aplicație îți partajează ecranul, pe butonul **Prezintă** din bara de instrumente scrie „Ecranul tău este partajat”.
Grip nu pornește niciodată o prezentare de capul lui: tu l-ai deschis, deci tu alegi.
Grip își ține ferestrele în afara înregistrărilor tale, dar o prezentare e făcută ca să fie văzută, așa că aplicația care îți partajează ecranul o arată.

### Apoi distribui, fără să-ți pierzi firul
<!-- en then-share-it-before-you-leave-the-flow 2f784d36f712 -->

Fiecare înregistrare se termină cu un card mic:

- **Copiază** îți dă un MP4 care rămâne sub 20 MB, gata de lipit.
  Ca să încapă, o înregistrare mai lungă trece la 30 fps, apoi la o imagine mai mică.
  Peste vreo 11 minute, una lată nu mai are cum să încapă, iar Grip îți spune: scurteaz-o sau export-o fără limită de mărime.
- **GIF** iese sub 10 MB, pe măsura README-urilor și a issue-urilor de pe GitHub.
- **Link** duce la o pagină care merge înainte să se termine încărcarea.
- **Editează** deschide editorul complet.

După ce **Copiază** sau **GIF** a făcut fișierul, trage previzualizarea în altă aplicație și dă-i drumul acolo.
O captură o poți trage imediat.
**Recente**, din bara de meniu, redeschide ultimele o sută de capturi și înregistrări și proiectele recente, cu miniaturi, grupate după dată.

Și cardul unei capturi are **Editează**, ca să o aranjezi pentru o postare.
Captura se deschide în editor cu aspectul cu care pornesc înregistrările noi.
Alege un preset, un wallpaper, margine, colțuri, o umbră și o formă: 16:9, 4:5, 1:1 sau 9:16.
„Auto” și 16:9 arată toată captura, chiar dacă e lată, iar la celelalte trei părțile ei laterale rămân pe dinafară, dacă nu alegi **Încadrează** în **Decupează**.
Tot acolo mai desenezi săgeți, dreptunghiuri și text și le muți pe cele desenate în selectorul de captură.
**⌘C** copiază imaginea, iar **⌘S** o salvează pe desktop, la mărimea capturii, cu cel mult 8000 px pe latura lungă.
Dacă tragi orice PNG peste Grip, ajungi în același loc.

## Înregistrări puse la punct din start
<!-- en polished-by-default 04945d09c95c -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/loupe-light.avif">
    <img src="../../../.github/readme/loupe.avif" width="100%" alt="Un dashboard de venituri pe un wallpaper cu mătase neagră luminată de la albastru la portocaliu: o lupă de sticlă urmărește cursorul de-a lungul graficului MRR growth și mărește tooltipul fiecărei zile, urcă la sumele Net new MRR și MRR, apoi mărește butonul Export CSV, care devine Exported.">
  </picture>
</p>

<p align="center">
  <sub>O lupă de sticlă mărește un singur loc și lasă restul dashboardului la vedere.</sub>
</p>

- **Zoom automat.** Pornește-l din Configurări, iar clicurile și tastarea se transformă în zoomuri.
  Până atunci e oprit: înregistrarea se vede așa cum ai făcut-o.
  Alege un stil: imaginea se apropie de locul în care lucrezi, o lupă de sticlă îl mărește cât imaginea stă pe loc, sau amândouă.
  În stilul „Apropiere”, imaginea stă pe loc cât ține un zoom, iar un clic singur nu primește zoom.
  Alege intensitatea, „Discret”, „Echilibrat” sau „Puternic”, după cât de mare vrei să se vadă textul în video.
  Grip calculează cât se apropie după mărimea ecranului pe care îl înregistrezi, pentru text de 13 pt, cât are de obicei pe Mac.
  Unde textul acela se citește deja bine, cum se întâmplă des într-o fereastră mică, nu apare niciun zoom.
  Grip nu măsoară textul din aplicația ta, așa că, dacă al tău e mai mic, apasă `Z` în editor ca să adaugi un zoom.
  Fiecare zoom e un element obișnuit din timeline, pe care îl muți, îl lungești, îl scurtezi sau îl oprești.
  Alege o mișcare fluidă sau una fermă, care se oprește repede.
- **O lupă de sticlă.** Mărești un singur loc, iar restul ecranului rămâne la vedere.
  Lupa stă pe loc acolo unde lucrezi sau urmărește cursorul de-a lungul unui grafic ori al unui rând de text.
  Curbează imaginea ca sticla adevărată, iar dacă o faci elastică, se întinde când se mișcă.
  Îi alegi mărimea, iar fiecare zoom pe care îl adaugi păstrează aspectul ales ultima dată.
- **Text clar de aproape.** Textul pe care dai zoom rămâne clar, și în previzualizare, și în export, fără să pornești nimic.
- **Un cursor pe care merită să-l urmărești.** E redesenat din evenimente: fluid, trece exact prin fiecare clic, dispare când stă și are estompare la mișcare.
  Fiecare clic trimite un puls chiar prin ecran, iar pulsul se vede și în lupă, și în zoomuri.
  Sau alege o undă luminată, un cerc moale ori un inel de focalizare care se strânge pe clic, plus sunete la clic, un cursor mai mare sau un cerc ca la atingere.
- **Tastele, desenate ca pe Mac.** Scurtăturile apar în video ca taste de Mac, după tastatura ta.
  Literele pe care le scrii nu se văd niciodată, și nici scurtăturile dintr-o singură literă.
  Ține apăsat **⇧**, **⌥** sau **⌘** când dai clic, iar în video se vede și asta.
  Permite System & App Protection Override, ca Grip să-ți vadă tastele: fără ea nu apare nicio tastă, iar tastarea nu aduce zoomuri.
  Câmpurile de parolă rămân private.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/captions-light.avif">
    <img src="../../../.github/readme/captions.avif" width="100%" alt="O listă de lansare cu titlul Relay 2.0 launch: în timp ce o voce povestește, subtitrări mari apar cuvânt cu cuvânt, „Okay, launch day.”, „Changelog, done.”, „Demo video, done.” și „Pricing page, done.”, iar punctele din listă se bifează pe rând și bara de progres se umple. Urmează „And…”, apoi e bifat și ultimul punct, Go live, iar starea devine Live.">
  </picture>
</p>

<p align="center">
  <sub>Cu subtitrări cuvânt cu cuvânt, povestea se înțelege și fără sunet.</sub>
</p>

- **Subtitrări scrise pe Macul tău.** NVIDIA Parakeet v3 transcrie 25 de limbi europene direct pe el și știe când cade fiecare cuvânt.
  Apasă **Transcrie** în fila Subtitrări din editor, iar subtitrările apar în previzualizare și în MP4.
  Alege rând cu rând sau cuvânt cu cuvânt, cu apariție treptată sau glisantă.
  Poți transcrie și din fila Transcriere, dar de acolo subtitrările nu se pornesc: asta face **Afișează subtitrările** din fila Subtitrări.
  Cele 25 de limbi sunt bulgară, cehă, croată, daneză, engleză, estonă, finlandeză, franceză, germană, greacă, italiană, letonă, lituaniană, maghiară, malteză, neerlandeză, polonă, portugheză, română, rusă, slovacă, slovenă, spaniolă, suedeză și ucraineană.
- **O voce ca din studio.** DeepFilterNet3 reduce zgomotul de fundal pe Macul tău, un de-esser înmoaie sunetele „s” prea ascuțite, iar un nivelator lent scoate în față frazele spuse încet.
  Vocea ta se aude la -14 LUFS, ca videourile online, cu un limiter care are grijă ca nimic să nu distorsioneze.
- **Un cadru curat, cum vrei tu.** Înregistrările noi arată ecranul de la o margine la alta.
  Alege un wallpaper, iar Grip adaugă marginea în care se vede; o singură anulare le scoate pe amândouă.
  Pentru colțuri rotunjite și o umbră moale muți câte un glisor.

## Editezi videoul ca pe un document
<!-- en edit-a-video-like-a-doc e6ce922e2919 -->

<p align="center">
  <img src="../../../.github/readme/editor.webp" width="100%" alt="Editorul Grip: în previzualizare, o lupă stă peste butonul Create project, cu o subtitrare dedesubt. În transcriere sunt tăiate cu o linie trei ticuri verbale, iar timeline-ul are un zoom și o lupă deasupra clipurilor, împărțite în locurile de unde au fost scoase ticurile.">
</p>

- **Editezi prin transcriere.** Selectează cuvinte și apasă Delete, iar videoul se ia după text.
  Grip găsește ticurile verbale și pauzele lungi: un clic le marchează pe toate, al doilea taie ticurile sau scurtează pauzele.
  O pauză mai lungă de 1 s se scurtează la 0,5 s, dacă nu are în ea un clic, o tastă apăsată sau o derulare: atunci Grip o lasă în pace.
  Ticurile sunt sunete ca „um” și „uh”, niciodată cuvinte adevărate, ca „like”.
  Grip le știe în 14 dintre cele 25 de limbi: cehă, daneză, engleză, franceză, germană, italiană, neerlandeză, polonă, portugheză, rusă, slovacă, spaniolă, suedeză și ucraineană.
  Româna nu e printre ele, așa că pe cele în română le tai tu, din transcriere.
  Dă dublu clic pe un cuvânt ca să-l corectezi în subtitrare.
- **Un timeline făcut pentru tastatură.** `C` taie, `X` șterge fără să lase gol, `Z` adaugă un zoom, iar din `⌘K` ajungi la orice acțiune.
  Copiezi, lipești, dublezi și unești clipuri, resetezi o scurtare sau aduci înapoi orice ai tăiat.
  Zoomurile, layouturile camerei și măștile stau pe piste deasupra videoului, iar o pistă apare abia când are ceva pe ea.
  Selectează o pistă, iar tăieturile și ștergerile se fac doar pe ea, în timp ce celelalte rămân cum sunt.
- **Clipuri în care vezi ce e înăuntru.** Fiecare clip arată imagini din el.
  Trage un clip în alt loc, iar zoomurile și subtitrările lui vin cu el.
- **Scurtezi exact la cadru.** Trage de marginea unui clip, iar previzualizarea arată cadrul la care ai ajuns, cu o lupă în care mergi cadru cu cadru.
- **Decupezi** înregistrarea până rămâne partea care contează, iar zoomurile țintesc în interiorul decupajului.
  În „Decupează” alegi o formă, apoi **Umple**, ca înregistrarea să o acopere toată, sau **Încadrează**, ca să încapă întreagă în ea.
- **Viteză fără voce de heliu.** Orice clip merge de la 0.25× la 8×, cu tonul vocii neschimbat.
- **Spui din nou o propoziție, ca voce din off.** Apasă `V` și vorbește peste video, de la capul de redare: sub vocea nouă, microfonul din înregistrare tace, dar sunetul sistemului merge mai departe.
  Vocea nouă e îmbunătățită la fel ca prima, iar subtitrările arată ce ai spus.
- **Sunet și cursor pentru fiecare clip.** Reglezi microfonul și sunetul sistemului, fiecare de la „Fără sunet” la 200%, ascunzi cursorul sau oprești cursorul fluid într-un singur clip.
  Muzica de fundal stă sub tot restul și o ia de la capăt fără pauză.
- **Layouturi de cameră.** Imagine în imagine, pe tot ecranul, ecran divizat sau ascunsă, cu trecere animată de la una la alta.
  Ecranul divizat arată toată înregistrarea, în orice format.
  La imagine în imagine sau cu camera ascunsă, formatul hotărăște cât se vede din înregistrare.
- **Măști.** Estompezi sau pixelezi ce e sensibil ori evidențiezi ce contează.
  Se vede câte o mască pe rând, iar ea rămâne pe locul ei când se face zoom.
  Nu se ia după derulare: când pagina se mișcă, ce ai acoperit poate ieși de sub mască.
  O mască acoperă videoul pe care îl exporți, iar proiectul păstrează ce e sub ea.
- **În siguranță din start.** Înregistrarea brută nu se schimbă niciodată.
  Modificările se salvează singure din mers și o poți anula pe oricare.

## Pe gustul tău
<!-- en make-it-yours 623d98ba0875 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/macbook-light.avif">
    <img src="../../../.github/readme/macbook.avif" width="100%" alt="O aplicație de calendar într-o ramă de MacBook, pe un wallpaper cu mătase neagră luminată de la albastru la portocaliu: imaginea se apropie cât un eveniment nou e tras pe calendar, primește titlul „Design review”, pe Maya Chen la invitați și o culoare verde-salvie, apoi e salvat. La final, imaginea se depărtează până se vede tot laptopul, cu evenimentul nou în săptămâna aceea.">
  </picture>
</p>

<p align="center">
  <sub>O ramă de MacBook și un wallpaper, adăugate după înregistrare.</sub>
</p>

<p align="center">
  <img src="../../../.github/readme/wallpapers.webp" width="100%" alt="O grilă cu 28 de wallpapere din Grip: dune luminoase de primăvară, dune calde la apus, falduri roz și violet, culori aprinse pe bleumarin, falduri sidefate, mătase gri pe negru și străluciri, dâre și inele de neon.">
</p>

- **166 de wallpapere** în 7 colecții: Primăvară, Apus, Radiant, Energie, Irizat, Miezul nopții și Neon.
  Fiecare e desenat live de GPU, așa că rămâne clar la orice mărime și în orice format.
  Sau folosește wallpaperele din macOS, un gradient, o culoare sau orice imagine, cu estompare dacă vrei.
  Îți adaugi imaginea o singură dată și te așteaptă în orice proiect.
- **Un contur** în jurul înregistrării, în orice culoare.
- **Rame de dispozitiv** pentru MacBook, iPhone și iPad.
- **Toate formatele:** 16:9, 9:16, 4:5, 1:1 sau personalizat.
  „Auto” dă videoului forma înregistrării, iar un format lat, ca 16:9, arată și el toată înregistrarea.
  Alege 1:1, 4:5 sau 9:16 în meniul de formate, iar o înregistrare lată umple înălțimea: părțile laterale rămân pe dinafară, iar imaginea urmărește cursorul.
  Dintr-o înregistrare 16:10 se vede cam 62% din lățime în 1:1, 50% în 4:5 și 35% în 9:16.
  Ca să alegi ce parte se vede, deschide **Decupează**, alege acolo forma, apoi **Umple**: partea pe care o încadrezi umple forma și stă pe loc.
  Dacă alegi **Încadrează**, toată înregistrarea stă în interiorul formei, peste fundal, cu zoomuri care merg ca într-un video lat.
  În meniul de formate scrie atunci „Încadrat 9:16”, iar orice format ales din meniul acela umple din nou înălțimea.
- **Stiluri de cameră:** cerc, rotunjită sau pătrată, oglindită sau nu, cu fundalul eliminat, cu urmărirea feței și ascunsă când taci.
  Culorile i le schimbi cu un efect inclus sau cu LUT-ul tău `.cube`.
- **Preseturile** salvează tot aspectul într-un fișier `.grippreset` pe care îl iei cu tine oriunde, cu tot cu imagini și cu **Încadrează**.

## Export și distribuire
<!-- en export-and-share 2ffaf67b4c94 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/formats-light.avif">
    <img src="../../../.github/readme/formats.avif" width="100%" alt="O singură înregistrare a unui chat, exportată în trei feluri și redată alăturat: 16:9 pentru YouTube, 1:1 pentru LinkedIn și 9:16 pentru Reels. În fiecare, imaginea rămâne pe locul în care se lucrează: se deschide un fir, răspunsul „Safari + iOS look good. Ship it 🚀” pleacă cu ⌘↩︎ și apare reacția 🎉.">
  </picture>
</p>

<p align="center">
  <sub>O singură înregistrare, trei formate.
  Cel pătrat și cel înalt urmăresc cursorul, iar părțile laterale ale înregistrării rămân pe dinafară.</sub>
</p>

- **MP4** în H.264 sau HEVC, de la 720p la 4K, la 30 sau 60 fps.
  Motorul media al Macului îl codează cu cadre B (B-frames), direct din GPU, așa că păstrează mai multe detalii la aceeași mărime.
  Calitatea merge de la fișierul cel mai mare la cel mai mic: „Studio”, „Social”, „Web” și „Mic”.
  Din start e pe „Social”.
  Alege o limită de mărime, 5, 10, 15 sau 20 MB, iar Grip face fișierul să încapă sub ea.
- **GIF** cu câte o paletă pentru fiecare scenă, ca să nu pâlpâie culorile, plus număr de repetări și aceleași limite de mărime.
- **Într-un fișier, în clipboard sau ca link.** Exporturile stau la coadă în fundal cât editezi, iar când ai mai multe proiecte, le exporți pe toate dintr-un foc.
- **Subtitrări** SRT sau VTT, potrivite la fiecare tăietură și la fiecare schimbare de viteză.
- **Linkuri** cu comentarii la secunda exactă, linkuri private și numărul de vizualizări.
  Primul link al unui proiect e public, și când îl faci de pe card: oricine îl are se poate uita.
  Ca să începi cu unul privat, alege **Link privat** la **Distribuie**, în editor, înainte să-l faci.
  După aceea, un link nou către video e la fel de privat ca cel mai nou pe care îl mai are proiectul, și când îl faci de pe card, și când îl face un agent care nu spune ce fel de link vrea.
  Un link nou către proiect se ia, la fel, după cel mai nou link către proiect.
  Dacă nu a mai rămas niciunul sau dacă încărcarea celui mai nou nu a reușit, Grip se ia după ce ai făcut ultima dată: un link făcut sau schimbat, către video ori către proiect, sau o alegere la **Vizibilitate**.
  Așa că, după ce ștergi un link privat, următorul poate fi public: uită-te la **Vizibilitate**, în **Distribuie**, înainte să-l faci.
  Dacă treci un link pe privat, primește o adresă nouă, iar cea veche nu mai merge.
  Încărcările continuă după ce pică netul sau după o repornire.
  Poți distribui și tot proiectul, gata de editat: celălalt îl deschide în Grip dintr-un singur link.
  Primește și înregistrarea brută: ce ai tăiat, ce e sub o estompare sau sub altă mască și fiecare tastă apăsată, în afară de cele din câmpurile de parolă.

## Privat din start
<!-- en private-by-design 068e677670e3 -->

Înregistrarea, editarea, transcrierea și eliminarea fundalului se fac toate pe Macul tău.
Înregistrezi și editezi fără cont, iar la bestboy.dev te conectezi doar ca să distribui un link, o singură dată.
Dă clic dreapta pe pictograma din bara de meniu ca să te conectezi sau să te deconectezi.
Nu există o opțiune care să oprească de tot distribuirea: un video sau un proiect ajunge online doar când îl distribui tu sau un agent.
Într-un proiect e mai mult decât se vede în video, așa că distribuie videoul când înregistrarea brută trebuie să rămână la tine.
Grip trimite statistici de utilizare, de exemplu că s-a terminat o înregistrare sau un export, dar niciodată ce înregistrezi.
Dacă te-ai conectat, statisticile sunt legate de contul tău, iar dacă nu, au un ID aleatoriu făcut pentru instalarea asta, care nu e legat niciodată de tine sau de contul tău.
Mai numără zilele în care folosești Grip și pașii din configurarea inițială la care ai ajuns, fiecare o singură dată.
Afli asta chiar la configurarea inițială, iar statisticile le poți opri din Configurări: Grip mai trimite una singură, fără ID, și șterge ID-ul instalării.
Cu `DO_NOT_TRACK=1` setat, Grip nu trimite niciuna, dar caută în continuare actualizări.
Rapoartele de crash rămân pe discul tău.
Grip iese pe internet pentru lucrurile de mai jos și pentru nimic altceva:

- **Actualizări**, de pe `github.com`: o verificare când se deschide Grip și cam la fiecare 4 ore, apoi descărcarea.
  Verificarea pleacă cu un ID aleatoriu făcut pentru instalarea asta, altul decât cel din statistici.
- **Statisticile de utilizare**, către `bestboy.dev`: cele de mai sus, până le oprești.
- **Modelul de transcriere**, de pe `huggingface.co`: vreo 670 MB, o singură dată, la prima transcriere cerută de tine sau de un agent.
- **Contul tău**, la `bestboy.dev`: când te conectezi sau te deconectezi și, cât ai contul conectat, de fiecare dată când deschizi o înregistrare în editor.
- **Linkurile**, la `bestboy.dev`: când încarci un video sau un proiect ori o face un agent, când schimbi cine se poate uita sau ștergi un link și când deschizi **Distribuie**, care citește vizualizările și numărul de comentarii.
  O încărcare întreruptă continuă data viitoare când se deschide Grip.
- **Comentariile de la un link**, la `bestboy.dev`: când un agent le citește sau răspunde la ele.
- **Un proiect distribuit**, de la adresa din linkul lui: când deschizi linkul acela în Grip.
- **O pagină filmată de un agent**, la adresa dată de el: se încarcă la fel ca într-un browser, cu tot ce are pe ea.

Linkurile pe care dai clic, cum e ghidul ăsta din meniul „Ajutor”, se deschid în browser.

Grip stă în bara de meniu, iar dacă se deschide la login, pornește acolo, fără să te deranjeze.
Actualizările se descarcă în fundal și se instalează singure cât nu ești la Mac, niciodată în timpul unei înregistrări sau al unui export.

## Scurtături
<!-- en shortcuts 59ca4d416da8 -->

| Oriunde | |
| --- | --- |
| **Scurtătura ta** | Captură: deschide selectorul sau oprește înregistrarea (o alegi la configurarea inițială sau în Configurări) |
| **⌥⇧⌘P** | Pune pe pauză sau reia |
| **⌥⇧⌘D** | Desenează pe ecran cât înregistrezi |
| **⌥⇧⌘⌫** | Șterge înregistrarea, după ce te întreabă |
| **⌥⌘.** | Pornește sau oprește prompterul cu notițe |

| În selector | |
| --- | --- |
| **↩︎** | Înregistrează zona, fereastra sau ecranul; cu un instrument de desen ales, copiază captura |
| **Z** | În timpul numărătorii inverse: pornește sau oprește zoomul automat |
| **⌘C** | Copiază captura |
| **A R P T B** | Săgeată, dreptunghi, stilou, text, pixelare |
| **Z** (ținut apăsat) | Cât potrivești o zonă: o lupă peste ea |
| **⇧** (ținut apăsat) | Pe un colț: același spațiu pe ambele părți |
| **Esc** | Închide selectorul |

| Cât prezinți | |
| --- | --- |
| **1** / **2** / **3** | Ecranul înghețat / o tablă goală / ecranul live |
| **A R P T B** / **E** | Săgeată, dreptunghi, stilou, text, pixelare / radieră |
| **V** | Indicator: pe ecranul live, mouse-ul și tastele ajung la aplicațiile tale, până dai clic pe un instrument din bară |
| **⌘Z** | Anulează |
| **Scurtătura ta** / **Esc** | Închide prezentarea / tot o închide, dar nu pe ecranul live cu indicatorul ales |

| În editor | |
| --- | --- |
| **Space** | Redă sau pune pe pauză |
| **C** sau **⌘B** | Taie la capul de redare |
| **Q** / **W** | Șterge începutul clipului, până la capul de redare / sfârșitul lui, de la capul de redare încolo |
| **S** sau **⌥** ținut apăsat | Instrumentul de împărțire |
| **X** | Șterge fără să lase gol (ripple delete) |
| **Z** / **1**-**9**, **0** / **E** | Adaugă un zoom / îi pune nivelul, de la 1.5× la 6× / îl oprește sau îl pornește la loc |
| **B** | Adaugă o estompare |
| **L** / **M** | Adaugă un layout de cameră / oprește sunetul unui clip |
| **V** | Înregistrează o voce din off și o oprește |
| **← →** / **↑ ↓** | Merge cu 0,5 s (cu **⇧**, 1 s) / sare de la o tăietură la alta |
| **Home** / **End** | Sare la început / la sfârșit |
| **⌘C** / **⌘V** / **⌘D** | Copiază / lipește la capul de redare / dublează |
| **⌘X** / **⌘A** | Taie selecția, ca să o lipești în altă parte / selectează tot |
| **⌘Z** / **⇧⌘Z** | Anulează / refă |
| **⌘+** / **⌘-** / **⌘0** | Mărește timeline-ul / îl micșorează / îl arată tot |
| **⌘E** / **⇧⌘E** | Repetă ultimul export, iar prima dată deschide meniul de export / deschide meniul |
| **⌘C** / **⌘S** | La o captură: copiază imaginea / o salvează pe desktop |
| **⌘O** / **⌘I** | Deschide un proiect / importă un video |
| **⇧⌘R** | Afișează proiectul în Finder |
| **⌘,** | Deschide Configurări |
| **⌘K** | Meniul de comenzi: toate acțiunile, cu căutare |

| În fereastra „Decupează” | |
| --- | --- |
| **← → ↑ ↓** | Mută decupajul cu 1 px sau, cu **⇧**, cu 10 px |
| **⇧** / **⌥** (ținut apăsat) | Cât redimensionezi: păstrează forma / redimensionează din centru |
| **↩︎** / **Esc** | Decupează / închide fereastra și nu schimbă nimic |

Automatizezi Grip din Raycast, din Scurtături sau dintr-un script, cu linkuri `grip://`:

```sh
open "grip://record?mode=area"   # opens the picker, and you start the recording; also display, window, device; no mode opens the last one
open "grip://stop"               # finishes the recording
open "grip://open?path=/Users/me/Movies/Demo.grip"
open "grip://open?url=https://bestboy.dev/v/x7Kq2mP9aB3c"   # a shared project
```

## Agenți
<!-- en agents d8ced593cb7e -->

Grip e un server MCP: cu instrumentele lui, aplicațiile cu agenți îți văd lista de proiecte, le taie, le schimbă viteza, dau zoom, pun subtitrări, le exportă și le distribuie.
Când proiectul e deschis în editor, modificările apar acolo sub ochii tăi, ca un singur pas pe care îl poți anula.
Un agent citește și comentariile lăsate de colegi la un link, fiecare cu momentul și locul lui din video și cu cadrul de acolo.
Repară ce i s-a cerut, apoi răspunde în fiecare fir și îl marchează ca rezolvat.
Niciun instrument nu șterge nimic, un export nu înlocuiește niciodată un fișier, iar un agent care are nevoie de Grip îl pornește în bara de meniu.

Adaugă Grip în Claude Code:

```sh
claude mcp add --scope user grip -- /Applications/Grip.app/Contents/Resources/grip-mcp
```

Pentru Claude Desktop, adaugă-l în `~/Library/Application Support/Claude/claude_desktop_config.json`.
Grok Build (fostul Cursor) primește același JSON în `~/.cursor/mcp.json`, iar Devin Desktop (fostul Windsurf) în `~/.config/devin/mcp_config.json`:

```json
{
  "mcpServers": {
    "grip": { "command": "/Applications/Grip.app/Contents/Resources/grip-mcp" }
  }
}
```

Găsești comanda și JSON-ul și în Configurări, în secțiunea Agenți, cu butoane „Copiază”.

Un agent care a schimbat o aplicație web poate filma schimbarea fără nimeni la tastatură.
`record_demo` deschide pagina unde nu o vede nimeni și dă clic, ține cursorul peste elemente, scrie, apasă taste, derulează și așteaptă, cu un cursor care se mișcă de parcă l-ar duce o mână.
Iese un proiect Grip obișnuit, cu cursor fluid, efecte de clic și zoom automat, dacă îl ai pornit în Configurări, plus un MP4, un GIF, câte un cadru pentru fiecare pas și, la cerere, un link.
Cât de mult se apropie depinde de intensitatea aleasă de tine și de mărimea paginii.
La mărimea implicită, 1440 × 900, și fără preset, intensitatea de la început, „Discret”, arată pagina întreagă, fără zoom.
„Echilibrat” dă zoom de 1.3×, iar „Puternic” de 1.65×.
Un pas cu `say` primește un nume, care devine un capitol la link.
Dacă agentul pornește de la linkul unui demo mai vechi, videoul nou devine următoarea lui versiune, așa că pull requestul sau chatul în care e linkul arată reparația fără alt mesaj.
Fișierele ajung în dosarul în care ai exportat ultima dată sau pe desktop, dacă n-ai exportat încă.
N-au nicio limită de mărime, la fel ca orice export făcut de un agent, așa că GIF-ul unui demo lung poate trece de 10 MB.
Un demo nu are nevoie de permisiunea Înregistrare ecran și audio sistem, iar când un pas nu reușește, agentul află care și de ce, fără să se păstreze nimic.

Orice instrument merge și din shell, pentru scripturi și pentru agenți fără MCP:

```sh
grip=/Applications/Grip.app/Contents/Resources/grip
$grip                                  # list the tools
$grip list_projects
$grip record_demo '{"url": "http://localhost:5173", "steps": [
  {"type": "Ship it", "into": "#task", "say": "Add a task"},
  {"click": "text=Add task"},
  {"wait": "text=\"Ship it\""}]}'
```

Comanda afișează răspunsul și datele lui ca JSON, salvează imaginile într-un dosar temporar și le afișează căile, iar când apelul nu reușește, se termină cu un cod diferit de zero.

Un export, o distribuire, o transcriere sau un demo care durează peste 45 s răspunde atunci cu starea `running`, iar treaba merge mai departe.
`export_status`, cu id-ul primit, așteaptă restul, iar pentru o transcriere apelezi din nou `transcribe_project`.

## Sub capotă
<!-- en under-the-hood d93892bb5a14 -->

Grip se ține de trei reguli, așa că bugurile tipice pentru programele de înregistrat ecranul n-au cum să apară.

- **Surse brute, piste separate.** Ecranul fără cursor, camera, microfonul, sunetul sistemului și fluxul de evenimente de la mouse și tastatură.
  Cursorul e redesenat din evenimente, și de asta poate fi făcut fluid, ascuns și însoțit de efecte de clic.
- **O singură hartă a timpului.** Fiecare zoom, fiecare cuvânt din subtitrări și fiecare tastă stau în timpul înregistrării și ajung în video printr-o singură hartă a tăieturilor și a schimbărilor de viteză.
  Subtitrările și sunetul rămân sincronizate și după sute de tăieturi.
- **Randare pură.** Cadrul de la momentul *t* e o funcție de proiect și de *t*.
  Previzualizarea și exportul folosesc același motor de randare WebGPU și același graf audio, așa că se potrivesc cadru cu cadru.

Tehnologiile: Electron și Svelte 5 pentru aplicație, un addon în Rust (napi-rs, objc2) pentru ScreenCaptureKit, AVFoundation, event tap-urile din CoreGraphics, Vision și codarea cu VideoToolbox, un compozitor WebGPU ale cărui cadre ajung la VideoToolbox fără să iasă din GPU, WebCodecs pentru decodare și [mediabunny](https://github.com/Vanilagy/mediabunny) pentru muxing.

## Build din codul sursă
<!-- en build-from-source ad9e88e41a76 -->

Ai nevoie de macOS 15 sau mai nou pe un Mac cu cip Apple, de Node 24, de Rust și de instrumentele Xcode pentru linia de comandă.

```sh
git clone https://github.com/bestboystudio/grip && cd grip
npm ci
npm run build:native   # the Rust addon
npm run dev            # the app, with hot reload
```

N-ai timp să înregistrezi? Generează un proiect demo de 24 de secunde (ai nevoie de `ffmpeg`) și deschide-l:

```sh
npx electron scripts/fixture/make.ts
npm run dev -- --open ".context/fixtures/Demo #1 ✨ café.grip"
```

Rulează verificările cu `npm test`, `npm run check` și `cd native && cargo test`.
