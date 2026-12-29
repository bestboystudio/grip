# Grip-handleiding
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
  <a href="guide.md">🇳🇱&nbsp;Nederlands</a> ·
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
  <sub>Deze pagina is automatisch vertaald. Klinkt er iets vreemd? <a href="https://github.com/bestboystudio/grip/issues/new?template=translation.yml&language=nl&where=guide">Laat het ons weten</a></sub>
</p>
<!-- /languages -->

Alles wat Grip doet, in één bestand: screenshots en opnames, presenteren, wat Grip vanzelf oppoetst, de editor, looks, exporteren, privacy, sneltoetsen, agents, hoe het werkt en hoe je het zelf bouwt.
De korte versie is de [README](README.md).

## Eén sneltoets voor screenshot en opname
<!-- en capture-in-one-keystroke 1779d456f672 -->

Druk op je eigen sneltoets, en dat mag ook een van de screenshottoetsen van macOS zijn, of klik op het icoon in de menubalk.
Het scherm bevriest onder de overlay van Grip, in de modus die je het laatst gebruikte.
Sleep een gebied, of klik op je vorige: de omtrek staat er nog.
Kopieer het of neem het op, en teken voordat je kopieert gewoon op het bevroren scherm.

Grip wacht in de menubalk, dus de overlay staat er **8 ms** na je sneltoets.
Dat is 12 keer sneller dan de snelste oogknippering (ongeveer 100 ms) en 2 keer sneller dan één vleugelslag van een kolibrie (ongeveer 20 ms), en het past honderd keer in één hartslag in rust (ongeveer 0,8 s).
Het bevroren beeld volgt ongeveer 100 ms later: zo lang doet macOS erover om een scherm door te geven.

<p align="center">
  <img src="../../../.github/readme/capture.webp" width="100%" alt="De overlay van Grip op een bevroren scherm: een geselecteerd gebied van een webapp met een rode rechthoek om het veld Project name, een rode pijl met de tekst ‘Name it, then create’ die naar de knop Create project wijst, een gele penlijn onder de kop en twee gepixeleerde projectnamen. Naast het gebied staat een balk met pijl, rechthoek, pen, tekst, pixelering en zes kleuren, en op een balk eronder staat Copy ⌘C.">
</p>

<p align="center">
  <sub>Eén sneltoets, een paar lijnen, en met ⌘C staat het op je klembord.</sub>
</p>

- **Neem het op.** Druk op **↩︎**, en na 3-2-1 aftellen begint de opname.
  Bij het aftellen zie je of automatische zoom aanstaat, en met **Z** zet je die om.
  Met de bronknop kies je een heel scherm, één venster, een gebied, of een iPhone of iPad via USB, en hij laat zien wat je het laatst koos.
  Houd de iPhone of iPad de hele opname in dezelfde stand: draai je hem halverwege, dan ligt de video vanaf daar op zijn kant.
  De camera, de microfoon en systeemaudio hebben er elk een icoon naast.
  Systeemaudio is alles wat je andere apps afspelen, dus de stemmen in een call horen daar ook bij.
- **Of maak er een screenshot van.** **⌘C** kopieert het gebied meteen, en met **Zet op bureaublad** op het kaartje dat verschijnt bewaar je het als bestand.
  Kies je een scherm of een venster, dan kopieert **⌘C** dat; een venster komt er los uit, met transparante hoeken.
  Een screenshot die je hier kopieert of opslaat, houdt de Display P3-kleuren van macOS.
  Video’s komen eruit in sRGB, net als een screenshot die je in de editor aankleedt.
- **Teken er eerst op.** Pijl, rechthoek, pen en tekst in zes kleuren, en pixelering, elk onder één toets (**A R P T B**).
  De pen tekent een vloeiende lijn die dunner wordt als je sneller gaat, of met een stylus de druk volgt.
  Versleep de stip in het midden van een pijl om hem te buigen.
  Sleep een rechthoek, een tekst of een gepixeleerd stuk naar een andere plek, en maak elke lijn ongedaan.
  Heb je een tool gekozen, dan kopieert **↩︎** ook de screenshot: wat je hier tekent, komt niet in een opname.
- **Maak het precies op maat.** Sleep aan de randen, typ een maat, zet 16:9, 4:3, 1:1 of 9:16 vast, of geef een venster een standaardmaat.
  De maat van een gebied is in pixels.
  De standaardmaten van een venster zijn in punten: 1280 × 720 wordt op een Retina-scherm 2560 × 1440 pixels.
  Om de grootte van een venster aan te passen heeft Grip System & App Protection Override nodig (Toegankelijkheid vóór macOS 27).
  Op macOS 27.0 tot en met 27.2 heet die toestemming Apparaatbeheer en gegevenstoegang.
  Lijnen verdelen het gebied in drieën terwijl je het op maat sleept.
  Blauwe lijnen meten in pixels hoeveel ruimte er zit tussen de kanten die je versleept en wat er op het scherm staat, en met **Shift** op een hoek worden beide kanten gelijk.
  Houd **Z** ingedrukt voor een glazen loep boven de pixels waar je op mikt.
  Duw een gebied tegen de rand van het scherm, en het scherm doet een stap terug, zodat een venster aan de rand een marge krijgt in de screenshot.
- **Een werkbalk die naar je toe komt.** Hij volgt je cursor naar het scherm waar je werkt, en wijs je een knop aan, dan zie je zijn naam, en zijn toets als hij die heeft.

### Tijdens het opnemen
<!-- en while-you-record 3521b5cb3141 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/ink-light.avif">
    <img src="../../../.github/readme/ink.avif" width="100%" alt="Een ontwerp voor een landingspagina op een wallpaper van zwarte zijde in licht van blauw tot oranje: eerst verschijnt ⌥⇧⌘D als toetsen in beeld, dan omcirkelt een rode lijn de kop ‘Get paid in days, not weeks.’, zwaait een pijl omlaag naar de knop Start free trial en komt er een streep onder de prijs van $24. Het beeld zoomt uit naar de hele pagina, en de lijnen vervagen.">
  </picture>
</p>

<p align="center">
  <sub>Teken op het scherm met ⌥⇧⌘D terwijl je opneemt.
  De lijnen verdwijnen vanzelf.</sub>
</p>

- **Camera, microfoon en systeemaudio op één klok**, dus beeld en stem lopen ook na uren nog gelijk.
- **Een camerarondje** vlak onder je camera, zodat je in de lens kijkt.
  Het vervaagt als je het aanwijst, je sleept het overal heen en het blijft buiten de video: waar de camera in beeld komt, kies je bij het bewerken.
- **Teken op het scherm** met **⌥⇧⌘D**.
  De lijnen vervagen op je scherm precies zoals straks in de video.
- **Sprekersnotities** in een scrollende autocue die alleen jij ziet.
- **Grip blijft buiten beeld.** De vensters van Grip staan nooit in de opname, en de bureaubladiconen kun je ook verbergen.
  Heb je meer schermen, dan verschijnen de opnameknoppen waar de werkbalk stond, en daar blijven ze, waar de muis ook heen gaat.
- **Pauzeer, hervat of verwijder** een opname met de opnameknoppen, in de menubalk of met een sneltoets.
  **Neem opnieuw op** is een van de opnameknoppen.
  Bij opnieuw opnemen en bij verwijderen vraagt Grip het je eerst, voordat je de opname kwijt bent.
- **Waarschuwingen waar je iets aan hebt.** Grip zegt het als je microfoon stilvalt of loskomt, voordat de opname voor niets was.

### Presenteren tijdens een call
<!-- en present-on-a-call 6384687dd0f2 -->

<p align="center">
  <img src="../../../.github/readme/present.webp" width="100%" alt="Grip presenteert op een gedeeld scherm: een omzetdashboard, bevroren onder de presentatiebalk met Capture, de achtergronden Frozen, Blank en Live, de tekentools met de pen gekozen, zes kleuren, ongedaan maken en wissen. Een rode lijn omcirkelt de sprong in de grafiek MRR growth, een rode pijl wijst ernaar vanaf de woorden ‘Launch day’, en een gele lijn onderstreept het MRR-bedrag van $84,210.">
</p>

<p align="center">
  <sub>Presenteren tijdens een call: het scherm bevriest, en de pen ligt klaar.</sub>
</p>

Deel je scherm, druk op je sneltoets en klik op **Presenteer** in de werkbalk.
Het scherm waar je cursor staat, bevriest, en de pen ligt klaar, dus je tekent meteen voor wie meekijkt.

- **Drie achtergronden.** Teken op het scherm zoals het was (**1**), op een leeg vel (**2**) of op je livescherm (**3**).
  Elk houdt zijn eigen tekening, ongedaan maken geldt alleen daar, en de een vloeit over in de ander.
  Ga je van het livescherm terug naar het bevroren scherm, dan bevriest Grip het scherm zoals het nu is, zonder tekening erop.
- **De tools van de screenshot.** Pijl, rechthoek, pen en tekst in zes kleuren, en pixelering (**A R P T B**), plus een gum (**E**) die elke vorm weghaalt waar hij overheen gaat.
  Pixelering heeft pixels nodig, dus die werkt op het bevroren scherm.
  **Wis alles** haalt alles in één stap weg, en ongedaan maken brengt het terug.
- **Het livescherm blijft van jou.** Lijnen verdwijnen daar na een paar seconden vanzelf, net als in een opname.
  Kies de aanwijzer (**V**), en onder de balk gaan de muis en de toetsen weer naar je apps.
  Druk je dan op **P**, dan gaat die naar je app, dus klik op de pen in de balk om weer te tekenen.
- **Een balk die je kunt verplaatsen.** Versleep hem aan de greep links.
  Op elk scherm blijft hij waar je hem liet, en zet je hem neer in de buurt van zijn eerste plek, dan springt hij daarheen terug.
- **Terug naar screenshots en opnames.** **Leg vast** op de balk opent de werkbalk, en met je sneltoets of de sluitknop van de balk sluit je de presentatie.
  **Esc** sluit die ook, behalve op het livescherm met de aanwijzer: daar gaat die toets naar je app, dus kies eerst een tool in de balk.

Deelt een andere app je scherm, dan zegt de knop **Presenteer** in de werkbalk ‘Je scherm wordt gedeeld’.
Grip begint nooit uit zichzelf met presenteren: jij hebt het geopend, dus jij kiest.
Uit je eigen opnames houdt Grip zijn vensters weg, maar een presentatie is er om gezien te worden, dus de app die je scherm deelt, laat die wel zien.

### Deel het terwijl je er nog in zit
<!-- en then-share-it-before-you-leave-the-flow 2f784d36f712 -->

Elke opname eindigt met een klein kaartje:

- **Kopieer** geeft je een MP4 die onder de 20 MB blijft, klaar om te plakken.
  Om dat te halen gaat een langere opname eerst naar 30 fps, en daarna naar een kleiner beeld.
  Vanaf ongeveer 11 minuten past een brede opname niet meer, en dan zegt Grip dat: kort hem in, of exporteer hem zonder groottelimiet.
- **GIF** blijft onder de 10 MB, op maat voor README’s en issues op GitHub.
- **Link** opent een pagina om te delen die al werkt voordat de upload klaar is.
- **Bewerk** opent de volledige editor.

Heeft **Kopieer** of **GIF** het bestand gemaakt, dan sleep je de preview naar een andere app om het daar neer te zetten.
Een screenshot kun je meteen slepen.
Onder **Recent** in de menubalk open je je laatste honderd screenshots en opnames weer, en je recente projecten, met miniaturen onder een datum.

Op het kaartje van een screenshot staat ook **Bewerk**, om hem aan te kleden voor een post.
De screenshot opent dan in de editor, met de look waarmee nieuwe opnames beginnen.
Kies een preset, een wallpaper, een marge, hoeken, een schaduw en een vorm: 16:9, 4:5, 1:1 of 9:16.
‘Automatisch’ en 16:9 laten een brede screenshot helemaal zien, en in de andere drie vallen de zijkanten erbuiten, tenzij je in **Snij bij** voor **Passend** kiest.
Teken er daar nog meer pijlen, rechthoeken en tekst op, en verplaats wat je in de overlay al had getekend.
**⌘C** kopieert de afbeelding en **⌘S** zet hem op het bureaublad, zo groot als de screenshot zelf, tot 8000 px aan de lange kant.
Sleep een PNG naar Grip, en je doet er hetzelfde mee.

## Vanzelf opgepoetst
<!-- en polished-by-default 04945d09c95c -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/loupe-light.avif">
    <img src="../../../.github/readme/loupe.avif" width="100%" alt="Een omzetdashboard op een wallpaper van zwarte zijde in licht van blauw tot oranje: een glazen loep volgt de cursor langs de grafiek MRR growth en vergroot de tooltip van elke dag, glijdt omhoog naar de cijfers Net new MRR en MRR, en vergroot daarna de knop Export CSV, die verandert in Exported.">
  </picture>
</p>

<p align="center">
  <sub>Een glazen loep vergroot één plek en houdt de rest van het dashboard in beeld.</sub>
</p>

- **Automatische zoom.** Zet hem aan in Instellingen, en waar je klikt en typt, ontstaan zooms.
  Tot die tijd staat hij uit: een opname speelt af zoals je hem maakte.
  Kies een stijl: het beeld gaat naar je werk toe, een glazen loep vergroot je werk terwijl het beeld stilstaat, of allebei.
  In de stijl ‘Beeld’ staat het beeld binnen een zoom stil, en krijgt één losse klik geen zoom.
  Kies een sterkte, ‘Subtiel’, ‘Gemiddeld’ of ‘Dichtbij’, op basis van hoe groot tekst in de video moet zijn.
  Hoe ver Grip inzoomt, hangt af van de grootte van het scherm dat je opneemt, en Grip rekent met tekst van 13 punten, de gewone maat op een Mac.
  Is die al goed te lezen, zoals vaak in een klein venster, dan komt er geen zoom.
  Grip meet de tekst in je app niet, dus is die van jou kleiner, druk dan in de editor op `Z` om een zoom toe te voegen.
  Elke zoom staat gewoon op de tijdlijn, en je kunt hem verplaatsen, langer of korter maken of uitzetten.
  Kies een beweging die vloeiend glijdt, of een strakke die snel stilstaat.
- **Een glazen loep.** Vergroot één plek en houd de rest van het scherm in beeld.
  De loep blijft stil boven je werk staan, of volgt de cursor langs een grafiek of een regel tekst.
  Hij breekt het beeld als echt glas, en wordt vloeibaar als je wilt dat hij uitrekt.
  Kies zijn grootte, en elke zoom die je toevoegt, houdt de look die je het laatst koos.
- **Scherpe tekst van dichtbij.** Tekst waarop je inzoomt blijft scherp, in de preview en in de export, en je hoeft er niets voor aan te zetten.
- **Een cursor waar je graag naar kijkt.** Opnieuw getekend uit je bewegingen: vloeiend, precies door elke klik heen, verborgen als je stilstaat, met bewegingsonscherpte.
  Elke klik geeft een puls in het scherm zelf, en de loep en de zooms nemen die mee.
  Of kies een golf die licht vangt, een zachte cirkel of een focusring die zich om de klik sluit, en verder klikgeluiden, een grotere cursor of een rondje als een vingertop.
- **Je toetsaanslagen in beeld.** Sneltoetsen verschijnen als macOS-toetsen, in je eigen toetsenbordindeling.
  Letters die je typt, zie je nooit, en sneltoetsen van één letter ook niet.
  Houd **⇧**, **⌥** of **⌘** ingedrukt terwijl je klikt, en de video laat dat ook zien.
  Sta System & App Protection Override toe, zodat Grip je toetsen kan horen: anders komen er geen toetsen in beeld, en geeft typen geen zoom.
  Wachtwoordvelden blijven privé.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/captions-light.avif">
    <img src="../../../.github/readme/captions.avif" width="100%" alt="Een checklist met de titel Relay 2.0 launch: terwijl een stem vertelt, verschijnt er grote ondertiteling, woord voor woord: ‘Okay, launch day.’, ‘Changelog, done.’, ‘Demo video, done.’ en ‘Pricing page, done.’ Intussen wordt elk punt afgevinkt en loopt de voortgangsbalk vol. Dan volgt ‘And…’, het laatste punt, Go live, wordt afgevinkt en de status springt op Live.">
  </picture>
</p>

<p align="center">
  <sub>Ondertiteling, woord voor woord, vertelt het verhaal ook zonder geluid.</sub>
</p>

- **Ondertiteling, gemaakt op je Mac.** NVIDIA Parakeet v3 schrijft op je Mac uit wat je zegt, in 25 Europese talen, met de tijd van elk woord erbij.
  Klik in de editor op het tabblad Ondertiteling op **Transcribeer**, en de ondertiteling staat in de preview en in de MP4.
  Toon die per regel of per woord, en kies of de tekst infadet of inschuift.
  Transcriberen kan ook op het tabblad Transcript, maar dat zet de ondertiteling niet aan: dat doet **Toon ondertiteling** op het tabblad Ondertiteling.
  De 25 talen zijn Bulgaars, Deens, Duits, Engels, Ests, Fins, Frans, Grieks, Hongaars, Italiaans, Kroatisch, Lets, Litouws, Maltees, Nederlands, Oekraïens, Pools, Portugees, Roemeens, Russisch, Sloveens, Slowaaks, Spaans, Tsjechisch en Zweeds.
- **Een stem alsof je in een studio zat.** DeepFilterNet3 brengt op je Mac het achtergrondgeluid omlaag, een de-esser maakt scherpe s-klanken zachter, en een trage volumeregeling houdt zachte zinnen verstaanbaar.
  Je stem klinkt op -14 LUFS, net als andere online video’s, met een limiter zodat niets overstuurt.
- **De aankleding kies jij.** Nieuwe opnames tonen het scherm van rand tot rand.
  Kies een wallpaper, en Grip voegt de marge toe om hem te laten zien.
  Eén keer ongedaan maken haalt ze allebei weer weg.
  Voor afgeronde hoeken en een zachte schaduw versleep je een schuifregelaar.

## Bewerk een video als een document
<!-- en edit-a-video-like-a-doc e6ce922e2919 -->

<p align="center">
  <img src="../../../.github/readme/editor.webp" width="100%" alt="De editor van Grip: in de preview staat een glazen loep boven een knop Create project, met ondertiteling eronder. In het transcript zijn drie stopwoordjes doorgestreept, en op de tijdlijn staan een zoom en een loep boven clips die zijn gesplitst waar de stopwoordjes zijn weggeknipt.">
</p>

- **Bewerk via het transcript.** Selecteer woorden en druk op Delete, en de video volgt.
  Grip vindt stopwoordjes en lange pauzes: één klik markeert ze allemaal, en een tweede knipt de stopwoordjes weg of maakt de pauzes korter.
  Van een pauze langer dan 1 s blijft 0,5 s over, tenzij je intussen klikte, een toets indrukte of scrolde: dan laat Grip die met rust.
  Stopwoordjes zijn klanken zoals ‘eh’ en ‘uhm’, nooit echte woorden zoals ‘dus’.
  Grip kent ze in 14 van de 25 talen: Deens, Duits, Engels, Frans, Italiaans, Nederlands, Oekraïens, Pools, Portugees, Russisch, Slowaaks, Spaans, Tsjechisch en Zweeds.
  Dubbelklik op een woord om het in de ondertiteling te verbeteren.
- **Een tijdlijn voor het toetsenbord.** `C` splitst, `X` verwijdert en schuift de rest op, `Z` voegt een zoom toe, en met `⌘K` kom je bij elke actie.
  Kopieer, plak, dupliceer, voeg clips samen, reset een inkorting, of haal terug wat je hebt weggeknipt.
  Zooms, camera-indelingen en maskers hebben hun eigen spoor boven de video, en een spoor verschijnt zodra er iets in staat.
  Selecteer een spoor, en je knipt en verwijdert alleen daarin, terwijl de andere sporen blijven zoals ze zijn.
- **Clips die laten zien wat erin zit.** Op elke clip staan beelden uit de video.
  Sleep een clip naar een andere plek, en de zooms en de ondertiteling gaan mee.
- **Kort in tot op het frame.** Sleep aan de rand van een clip, en de preview toont dat frame, met een loep om frame voor frame te verschuiven.
- **Snij bij** tot het stuk waar het om gaat, en zooms mikken binnen de uitsnede.
  Kies in ‘Snij bij’ een vorm, en dan **Vullend** om die met de opname te vullen, of **Passend** om de hele opname erbinnen te houden.
- **Sneller, zonder smurfenstem.** Elke clip van 0.25× tot 8×, en de toonhoogte blijft gelijk.
- **Doe een zin over met een voice-over.** Druk op `V` en praat vanaf de afspeelkop over de video heen: de microfoon van de opname valt eronder stil, en de systeemaudio loopt door.
  De nieuwe stem krijgt dezelfde poetsbeurt, en de ondertiteling toont wat je zei.
- **Geluid en cursor per clip.** Zet de microfoon en de systeemaudio elk van stil tot 200%, verberg de cursor, of zet de vloeiende beweging uit voor één clip.
  Achtergrondmuziek ligt onder de mix en herhaalt zich zonder gat.
- **Camera-indelingen.** Beeld in beeld, volledig scherm, gesplitst scherm of verborgen, met een vloeiende overgang ertussen.
  Een gesplitst scherm toont in elk formaat de hele opname.
  Bij beeld in beeld of een verborgen camera bepaalt het formaat hoeveel ervan te zien is.
- **Maskers.** Vervaag of pixeleer wat niemand mag zien, of markeer waar het om gaat.
  Er is één masker tegelijk in beeld, en dat blijft bij een zoom op zijn plek.
  Met scrollen gaat het niet mee: verschuift de pagina, dan kan wat je bedekte eronder vandaan glijden.
  Een masker bedekt de video die je exporteert, maar in het project zit nog steeds wat eronder staat.
- **Vanzelf veilig.** Je ruwe opname verandert nooit.
  Bewerkingen worden steeds automatisch opgeslagen, en je kunt ze allemaal ongedaan maken.

## Jouw stijl
<!-- en make-it-yours 623d98ba0875 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/macbook-light.avif">
    <img src="../../../.github/readme/macbook.avif" width="100%" alt="Een agenda-app in een MacBook-kader op een wallpaper van zwarte zijde in licht van blauw tot oranje: het beeld komt dichterbij terwijl iemand een nieuwe afspraak sleept, ‘Design review’ typt, Maya Chen uitnodigt, een saliegroene kleur kiest en opslaat. Daarna gaat het terug naar de hele laptop, met de nieuwe afspraak in de week.">
  </picture>
</p>

<p align="center">
  <sub>Een MacBook-kader en een wallpaper, na de opname toegevoegd.</sub>
</p>

<p align="center">
  <img src="../../../.github/readme/wallpapers.webp" width="100%" alt="Een raster van 28 wallpapers van Grip: frisse lenteduinen, warme duinen bij zonsondergang, roze en paarse plooien, felle kleuren op marineblauw, plooien van parelmoer, grijze zijde op zwart, en gloed, strepen en ringen van neon.">
</p>

- **166 wallpapers** in 7 collecties: Lente, Zonsondergang, Stralend, Energie, Parelmoer, Middernacht en Neon.
  Elke wallpaper wordt live getekend door de GPU, dus hij blijft scherp op elke grootte en in elk formaat.
  Of gebruik je macOS-wallpapers, een verloop, een kleur of een afbeelding, vervaagd als je wilt.
  Voeg je eigen afbeelding één keer toe, en hij staat in elk project klaar.
- **Een rand** om de opname, in elke kleur.
- **Apparaatkaders** van MacBook, iPhone en iPad.
- **Elk formaat:** 16:9, 9:16, 4:5, 1:1 of aangepast.
  ‘Automatisch’ geeft de video de vorm van de opname, en ook een breed formaat zoals 16:9 toont de hele opname.
  Kies 1:1, 4:5 of 9:16 in het formaatmenu, en een brede opname vult de hoogte: de zijkanten vallen buiten beeld, en het beeld volgt de cursor.
  Van een opname in 16:10 zie je in 1:1 ongeveer 62% van de breedte, in 4:5 50% en in 9:16 35%.
  Wil je zelf kiezen welk stuk te zien is, open dan **Snij bij**, kies daar de vorm en dan **Vullend**: het stuk dat je uitkiest, vult de vorm en blijft staan.
  Kies daar **Passend**, en de hele opname past binnen de vorm, op de achtergrond, met zooms die werken zoals in een brede video.
  In het formaatmenu staat dan ‘Passend in 9:16’, en kies je in dat menu weer een formaat, dan vult de opname opnieuw de hoogte.
- **Camerastijlen:** cirkel, afgeronde hoeken of vierkant, gespiegeld of niet, met achtergrond verwijderen, je gezicht volgen en verbergen bij stilte.
  Geef het beeld een ingebouwde look of je eigen `.cube`-LUT.
- **Presets** bewaren een hele look als een `.grippreset`-bestand dat je overal mee naartoe neemt, met de afbeeldingen en **Passend** erbij.

## Exporteren en delen
<!-- en export-and-share 2ffaf67b4c94 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/formats-light.avif">
    <img src="../../../.github/readme/formats.avif" width="100%" alt="Eén opname van een chat, op drie manieren geëxporteerd en naast elkaar afgespeeld: 16:9 voor YouTube, 1:1 voor LinkedIn en 9:16 voor Reels. In elk formaat blijft het beeld bij het werk terwijl iemand een thread opent, ‘Safari + iOS look good. Ship it 🚀’ antwoordt, dat met ⌘↩︎ verstuurt en met 🎉 reageert.">
  </picture>
</p>

<p align="center">
  <sub>Eén opname, drie formaten.
  Het vierkante en het staande formaat volgen de cursor, en de zijkanten van de opname vallen buiten beeld.</sub>
</p>

- **MP4** in H.264 of HEVC, van 720p tot 4K met 30 of 60 fps.
  De media-engine van je Mac codeert de video met B-frames, rechtstreeks vanaf de GPU, dus er blijft meer detail over bij dezelfde grootte.
  De kwaliteit loopt van het grootste bestand naar het kleinste: ‘Studio’, ‘Social’, ‘Web’ en ‘Klein’.
  Je begint op ‘Social’.
  Kies een groottelimiet, 5, 10, 15 of 20 MB, en Grip houdt het bestand eronder.
- **GIF** met een eigen palet voor elke scène, zodat kleuren niet flikkeren, plus een aantal herhalingen en dezelfde groottelimieten.
- **Naar een bestand, het klembord of een link.** Exports staan op de achtergrond in de rij terwijl jij verder bewerkt, en je exporteert ook een hele reeks projecten in één keer.
- **Ondertiteling** als SRT of VTT, die na elke knip en elke snelheidswisseling gelijk loopt.
- **Links om te delen** met reacties op de exacte seconde, privélinks en het aantal weergaven.
  De eerste link van een project is openbaar, ook als je die vanaf het kaartje maakt: iedereen die hem heeft, kan kijken.
  Wil je met een privélink beginnen, kies dan in de editor onder **Deel** voor **Privélink** voordat je hem maakt.
  Daarna is een nieuwe videolink net zo privé als de nieuwste die het project nog heeft, ook vanaf het kaartje, en ook van een agent die er niets over zegt.
  Een nieuwe projectlink volgt op dezelfde manier de nieuwste projectlink.
  Is er geen meer over, of is de upload van de nieuwste link mislukt, dan gaat Grip af op wat het laatst kwam: een link die je maakte of wijzigde, van welke soort ook, of een keuze bij **Zichtbaarheid**.
  Dus heb je een privélink verwijderd, dan kan de volgende openbaar zijn: kijk onder **Deel** bij **Zichtbaarheid** voordat je hem maakt.
  Maak je een link privé, dan krijgt hij een nieuw adres, en het oude werkt niet meer.
  Uploads gaan verder na een verbroken verbinding of een herstart.
  Je kunt ook het hele project delen: de ander opent het met één link in Grip en kan het bewerken.
  De ruwe opname gaat dan mee: wat je wegknipte, wat er onder een vervaging of een ander masker zit, en elke toets die je typte, behalve in wachtwoordvelden.

## Privacy is ingebouwd
<!-- en private-by-design 068e677670e3 -->

Opnemen, bewerken, transcriberen en de achtergrond verwijderen: het gebeurt allemaal op je Mac.
Opnemen en bewerken kan zonder account; om een link te delen log je één keer in bij bestboy.dev.
Klik met de rechtermuisknop op het icoon in de menubalk om in of uit te loggen.
Een instelling om delen uit te zetten is er niet: een video of project gaat alleen online als jij of een agent het deelt.
In een project zit meer dan de video laat zien, dus deel de video als de ruwe opname bij jou moet blijven.
Grip deelt gebruiksgegevens, bijvoorbeeld dat een opname of een export klaar is, en nooit wat je opneemt.
Ben je ingelogd, dan staat je account erbij; ben je uitgelogd, dan is dat een willekeurig ID voor deze installatie, dat nooit aan jou of je account wordt gekoppeld.
Grip telt ook de dagen waarop je het gebruikt en de stappen die je bij het instellen haalt, elke stap één keer.
Dat lees je al bij het instellen, en uitzetten doe je in Instellingen: dan gaat er nog één laatste melding zonder ID uit, en wordt het ID van de installatie verwijderd.
Met `DO_NOT_TRACK=1` stuurt Grip geen gebruiksgegevens, maar zoekt het nog wel naar updates.
Crashrapporten blijven op je schijf.
Voor deze dingen gaat Grip online, en verder nergens voor:

- **Updates**, van `github.com`: zoeken als Grip opent en daarna ongeveer om de 4 uur, en dan de download.
  Bij het zoeken gaat een willekeurig ID voor deze installatie mee, een ander dan dat in de gebruiksgegevens.
- **Gebruiksgegevens**, naar `bestboy.dev`: die van hierboven, tot je ze uitzet.
- **Het spraakmodel**, van `huggingface.co`: ongeveer 670 MB, één keer, als jij of een agent voor het eerst een opname transcribeert.
- **Je account**, bij `bestboy.dev`: als je in- of uitlogt, en elke keer dat je een opname in de editor opent terwijl je bent ingelogd.
- **Links om te delen**, bij `bestboy.dev`: als jij of een agent een video of project uploadt, als je wijzigt wie mag kijken of een link verwijdert, en als je **Deel** opent, want dan haalt Grip de weergaven en het aantal reacties op.
  Een onderbroken upload gaat verder als je Grip weer opent.
- **Reacties bij een link**, bij `bestboy.dev`: als een agent ze leest of beantwoordt.
- **Een gedeeld project**, van het adres in de link: als je die link in Grip opent.
- **Een pagina die een agent opneemt**, op het adres dat de agent geeft: die laadt zoals in een browser, met alles wat erop staat.

Links waar je op klikt, zoals deze handleiding in het Help-menu, openen in je browser.

Grip woont in de menubalk, en als het bij het inloggen opent, begint het daar in stilte.
Updates worden op de achtergrond gedownload en geïnstalleerd als je even weg bent, nooit tijdens een opname of een export.

## Sneltoetsen
<!-- en shortcuts 59ca4d416da8 -->

| In elke app | |
| --- | --- |
| **Je sneltoets** | De overlay openen, of de opname stoppen (je kiest hem als je Grip instelt, of later in Instellingen) |
| **⌥⇧⌘P** | Pauzeren of hervatten |
| **⌥⇧⌘D** | Op het scherm tekenen tijdens het opnemen |
| **⌥⇧⌘⌫** | De opname verwijderen, maar Grip vraagt het je eerst |
| **⌥⌘.** | De autocue met je sprekersnotities starten of stoppen |

| In de overlay | |
| --- | --- |
| **↩︎** | Het gebied, het venster of het scherm opnemen; met een tekentool gekozen: de screenshot kopiëren |
| **Z** | Tijdens het aftellen: automatische zoom aan of uit |
| **⌘C** | De screenshot kopiëren |
| **A R P T B** | Pijl, rechthoek, pen, tekst, pixelering |
| **Z** (ingedrukt) | Terwijl je een gebied op maat sleept: een glazen loep erboven |
| **⇧** (ingedrukt) | Op een hoek: evenveel ruimte aan beide kanten |
| **Esc** | De overlay sluiten |

| Tijdens het presenteren | |
| --- | --- |
| **1** / **2** / **3** | Het bevroren scherm / een leeg vel / het livescherm |
| **A R P T B** / **E** | Pijl, rechthoek, pen, tekst, pixelering / gum |
| **V** | Aanwijzer: op het livescherm gaan de muis en de toetsen naar je apps, tot je op een tool in de balk klikt |
| **⌘Z** | Ongedaan maken |
| **Je sneltoets** / **Esc** | De presentatie sluiten / die ook sluiten, behalve op het livescherm met de aanwijzer |

| In de editor | |
| --- | --- |
| **Space** | Afspelen of pauzeren |
| **C** of **⌘B** | Splitsen bij de afspeelkop |
| **Q** / **W** | Het begin van de clip verwijderen, tot de afspeelkop / het einde, vanaf de afspeelkop |
| **S** of **⌥** ingedrukt | Splitsgereedschap |
| **X** | Verwijderen en opschuiven (ripple delete) |
| **Z** / **1**-**9**, **0** / **E** | Een zoom toevoegen / het niveau kiezen, van 1.5× tot 6× / hem uit- of aanzetten |
| **B** | Een vervaging toevoegen |
| **L** / **M** | Een camera-indeling toevoegen / het geluid van een clip uitzetten |
| **V** | Een voice-over opnemen, en weer stoppen |
| **← →** / **↑ ↓** | 0,5 s terug of verder (1 s met **⇧**) / van knip naar knip springen |
| **Home** / **End** | Naar het begin / het einde |
| **⌘C** / **⌘V** / **⌘D** | Kopiëren / plakken bij de afspeelkop / dupliceren |
| **⌘X** / **⌘A** | De selectie knippen, om ergens anders te plakken / alles selecteren |
| **⌘Z** / **⇧⌘Z** | Ongedaan maken / opnieuw |
| **⌘+** / **⌘-** / **⌘0** | Inzoomen op de tijdlijn / uitzoomen / de hele video tonen |
| **⌘E** / **⇧⌘E** | De laatste export herhalen, of de eerste keer het exportmenu openen / het menu openen |
| **⌘C** / **⌘S** | Bij een screenshot: de afbeelding kopiëren / op het bureaublad zetten |
| **⌘O** / **⌘I** | Een project openen / een video importeren |
| **⇧⌘R** | Het project in de Finder tonen |
| **⌘,** | Instellingen openen |
| **⌘K** | Commandomenu: elke actie, met een zoekveld |

| In het venster ‘Snij bij’ | |
| --- | --- |
| **← → ↑ ↓** | De uitsnede 1 px verschuiven, of 10 px met **⇧** |
| **⇧** / **⌥** (ingedrukt) | Terwijl je de grootte aanpast: de vorm houden / vanuit het midden werken |
| **↩︎** / **Esc** | Bijsnijden / sluiten en niets veranderen |

Bedien Grip vanuit Raycast, Opdrachten of een script met `grip://`-links:

```sh
open "grip://record?mode=area"   # opens the picker, and you start the recording; also display, window, device; no mode opens the last one
open "grip://stop"               # finishes the recording
open "grip://open?path=/Users/me/Movies/Demo.grip"
open "grip://open?url=https://bestboy.dev/v/x7Kq2mP9aB3c"   # a shared project
```

## Agents
<!-- en agents d8ced593cb7e -->

Grip is een MCP-server: met de tools van Grip kunnen agent-apps je projecten opzoeken, knippen, versnellen, zoomen, ondertitelen, exporteren en delen.
Heb je een project open in de editor, dan zie je de bewerkingen daar binnenkomen, als één stap die je ongedaan kunt maken.
Een agent leest ook de reacties die je team bij een link achterlaat, elk op zijn moment en plek in de video, met het frame erbij.
Hij past aan wat ze vragen, antwoordt in elke thread en markeert die als opgelost.
Geen enkele tool verwijdert iets, een export vervangt nooit een bestand, en een agent die Grip nodig heeft, start het in de menubalk.

Voeg Grip toe aan Claude Code:

```sh
claude mcp add --scope user grip -- /Applications/Grip.app/Contents/Resources/grip-mcp
```

Voor Claude Desktop zet je het in `~/Library/Application Support/Claude/claude_desktop_config.json`.
Grok Build (voorheen Cursor) heeft dezelfde JSON nodig in `~/.cursor/mcp.json`, en Devin Desktop (voorheen Windsurf) in `~/.config/devin/mcp_config.json`:

```json
{
  "mcpServers": {
    "grip": { "command": "/Applications/Grip.app/Contents/Resources/grip-mcp" }
  }
}
```

In Instellingen staan het commando en de JSON in het gedeelte Agents, met knoppen om ze te kopiëren.

Heeft een agent een webapp veranderd, dan kan hij die wijziging opnemen zonder dat er iemand achter het toetsenbord zit.
`record_demo` opent de pagina buiten beeld, en klikt, wijst aan, typt, drukt op toetsen, scrolt en wacht, met een cursor die beweegt als een hand.
Het resultaat is een gewoon Grip-project met een vloeiende cursor, klikeffecten en automatische zoom als je die in Instellingen aan hebt staan, plus een MP4, een GIF, één frame per stap, en een link als de agent daarom vraagt.
Hoe ver het inzoomt, hangt af van de sterkte die je koos en de grootte van de pagina.
Met de standaardgrootte, 1440 × 900, en zonder preset laat ‘Subtiel’, de sterkte waarmee je begint, de demo helemaal zien, zonder zoom.
‘Gemiddeld’ brengt het beeld tot 1.3× dichterbij, en ‘Dichtbij’ tot 1.65×.
De `say` van een stap geeft die een naam en wordt een hoofdstuk bij de link.
Geeft de agent de link van een eerdere demo mee, dan wordt de nieuwe video daar de volgende versie van, dus de pull request of chat met die link toont de fix zonder nieuw bericht.
De bestanden gaan naar de map van je laatste export, of naar het bureaublad als die er nog niet is.
Er geldt geen groottelimiet voor, en ook niet voor andere exports van een agent, dus de GIF van een lange demo kan boven de 10 MB uitkomen.
De toestemming voor Scherm- en systeemaudio-opname is er niet voor nodig, en mislukt er een stap, dan zegt Grip welke en waarom, en bewaart het niets.

Elke tool werkt ook vanuit een shell, voor scripts en voor agents zonder MCP:

```sh
grip=/Applications/Grip.app/Contents/Resources/grip
$grip                                  # list the tools
$grip list_projects
$grip record_demo '{"url": "http://localhost:5173", "steps": [
  {"type": "Ship it", "into": "#task", "say": "Add a task"},
  {"click": "text=Add task"},
  {"wait": "text=\"Ship it\""}]}'
```

Het commando geeft het antwoord en de gegevens als JSON, slaat afbeeldingen op in een tijdelijke map en toont waar ze staan, en eindigt met een foutcode als de aanroep mislukt.

Duurt een export, een upload, een transcript of een demo langer dan 45 s, dan komt er op dat moment een antwoord met de status `running`, terwijl het werk doorgaat.
Met het id uit dat antwoord wacht `export_status` op de rest, en voor een transcript roep je `transcribe_project` nog eens aan.

## Onder de motorkap
<!-- en under-the-hood d93892bb5a14 -->

Grip is gebouwd op drie regels, en daardoor kunnen de typische bugs van schermrecorders niet eens ontstaan.

- **Ruwe bronnen, aparte sporen.** Het scherm zonder cursor, de camera, de microfoon, de systeemaudio en alle klikken, toetsen en bewegingen.
  De cursor wordt uit die laatste lijst opnieuw getekend, en daarom kun je hem vloeiend maken, verbergen en klikeffecten geven.
- **Eén omrekentabel voor de tijd.** Elke zoom, elk woord ondertiteling en elke toetsaanslag staat vast in de tijd van de ruwe opname, en komt via één gedeelde tabel met knippen en snelheden op zijn plek in de video.
  Ondertiteling en geluid lopen ook na honderden knippen nog gelijk.
- **Puur renderen.** Het frame op tijdstip *t* is een functie van het project en *t*.
  De preview en de export delen één WebGPU-renderer en één audiograaf, dus de export is frame voor frame gelijk aan de preview.

De techniek: Electron en Svelte 5 voor de app, een Rust-addon (napi-rs, objc2) voor ScreenCaptureKit, AVFoundation, de event taps van CoreGraphics, Vision en het coderen met VideoToolbox, een WebGPU-compositor waarvan de frames bij VideoToolbox komen zonder de GPU te verlaten, WebCodecs voor het decoderen, en [mediabunny](https://github.com/Vanilagy/mediabunny) voor het muxen.

## Zelf bouwen vanuit de broncode
<!-- en build-from-source ad9e88e41a76 -->

Je hebt macOS 15 of nieuwer op Apple silicon nodig, met Node 24, Rust en de commandlinetools van Xcode.

```sh
git clone https://github.com/bestboystudio/grip && cd grip
npm ci
npm run build:native   # the Rust addon
npm run dev            # the app, with hot reload
```

Geen tijd om iets op te nemen?
Maak een demoproject van 24 seconden (daar is `ffmpeg` voor nodig) en open het:

```sh
npx electron scripts/fixture/make.ts
npm run dev -- --open ".context/fixtures/Demo #1 ✨ café.grip"
```

Draai de tests met `npm test`, `npm run check` en `cd native && cargo test`.
