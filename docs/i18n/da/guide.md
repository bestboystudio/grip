# Guide til Grip
<!-- en grip-guide 2b4703a734f7 -->

<!-- languages -->
<p align="center">
  <a href="../../guide.md">🇺🇸&nbsp;English</a> ·
  <a href="../id/guide.md">🇮🇩&nbsp;Bahasa&nbsp;Indonesia</a> ·
  <a href="../cs/guide.md">🇨🇿&nbsp;Čeština</a> ·
  <a href="guide.md">🇩🇰&nbsp;Dansk</a> ·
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
  <sub>Denne side er oversat automatisk. Lyder noget forkert? <a href="https://github.com/bestboystudio/grip/issues/new?template=translation.yml&language=da&where=guide">Sig til</a></sub>
</p>
<!-- /languages -->

Alt, hvad Grip kan, i én fil: skærmbilleder og optagelser, præsentation, det, Grip finpudser for dig, editoren, udseende, eksport, privatliv, genveje, agenter, hvordan det virker, og hvordan du bygger det.
Den korte udgave er [README](README.md).

## Fang skærmen med ét tastetryk
<!-- en capture-in-one-keystroke 1779d456f672 -->

Tryk på din egen tastaturgenvej, gerne macOS’ egne taster til skærmbilleder, eller klik på symbolet på menulinjen.
Skærmen fryser under Grips overlay, i den tilstand, du brugte sidst.
Træk hen over et område, eller klik på dit seneste: Omridset er der stadig.
Kopier det, eller optag det, og før du kopierer, kan du tegne direkte på den frosne skærm.

Grip venter på menulinjen, så overlayet er fremme **8 ms** efter din genvej.
Det er 12 gange hurtigere end det hurtigste blink (cirka 100 ms) og 2 gange hurtigere end ét vingeslag fra en kolibri (cirka 20 ms), og det kan nå at ske hundrede gange i løbet af ét hjerteslag i hvile (cirka 0,8 s).
Det frosne billede kommer cirka 100 ms senere: Så lang tid er macOS om at aflevere en skærm.

<p align="center">
  <img src="../../../.github/readme/capture.webp" width="100%" alt="Grips overlay på en frossen skærm: et valgt område af en webapp med et rødt rektangel om feltet Project name, en rød pil og teksten ”Name it, then create”, der peger på knappen Create project, en gul pennestreg under overskriften og to pixelerede projektnavne. Ved siden af området står en række værktøjer med pil, rektangel, pen, tekst, pixelering og seks farver, og under det er der en linje med Copy ⌘C.">
</p>

<p align="center">
  <sub>Ét tastetryk, et par streger, og ⌘C lægger billedet i din udklipsholder.</sub>
</p>

- **Optag det.** Tryk på **↩︎**, så optager du efter nedtællingen 3-2-1.
  Nedtællingen viser, om autozoom er slået til, og **Z** skifter.
  Med kildeknappen vælger du en hel skærm, ét vindue, et område eller en iPhone eller iPad via USB, og den viser dit seneste valg.
  Hold din iPhone eller iPad på samme led under hele optagelsen: Vender du den undervejs, ligger billedet på siden derfra.
  Kameraet, mikrofonen og systemlyden har hver sit ikon ved siden af.
  Systemlyd er alt, hvad dine andre apps afspiller, så stemmerne i et møde er også med.
- **Eller tag et skærmbillede.** **⌘C** kopierer området med det samme, og **Gem på skrivebordet** på det lille kort, der dukker op, gemmer det som en fil.
  Er du ved at vælge en skærm eller et vindue, kopierer **⌘C** det i stedet, og et vindue kommer med alene, med gennemsigtige hjørner.
  Et skærmbillede, du kopierer eller gemmer herfra, beholder de farver i Display P3, som macOS bruger.
  Videoer bliver sRGB, og det gør et skærmbillede også, når du pynter på det i editoren.
- **Tegn på det først.** Pil, rektangel, pen og tekst i seks farver plus pixelering, hver på sin egen tast (**A R P T B**).
  Pennen tegner bløde streger, der bliver tyndere, når du tegner hurtigt, eller retter sig efter trykket fra en digital pen.
  Træk i prikken midt på en pil for at bøje den.
  Træk i et rektangel, en tekst eller en pixeleret del for at flytte den, og fortryd hver streg, du vil.
  Når du har valgt et værktøj, kopierer **↩︎** også skærmbilledet: Det, du tegner her, kommer ikke med i en optagelse.
- **Vælg den præcise størrelse.** Træk i håndtagene, skriv en størrelse, lås 16:9, 4:3, 1:1 eller 9:16, eller giv et vindue en færdig størrelse.
  Et områdes størrelse er i pixels.
  De færdige størrelser til vinduer er i punkter: 1280 × 720 bliver til 2560 × 1440 pixels på en Retina-skærm.
  Grip skal have System & App Protection Override (Tilgængelighed før macOS 27) for at ændre størrelsen på et vindue.
  På macOS 27.0 til 27.2 hedder tilladelsen Styring af enhed og adgang til data.
  Linjer deler området i tredjedele, mens du vælger størrelsen.
  Blå linjer måler i pixels, hvor langt der er fra de sider, du trækker i, til det, der er på skærmen, og **Skift** på et hjørne gør de to afstande ens.
  Hold **Z** nede, så får du en lup over de pixels, du sigter efter.
  Skub et område ud mod skærmens kant, så træder skærmen et skridt tilbage, og et vindue ved kanten får en margen på skærmbilledet.
- **En værktøjslinje, der finder dig.** Den følger musemarkøren til den skærm, du arbejder på, og når du peger på en knap, ser du, hvad den hedder, og hvilken tast den har, hvis der er en.

### Mens du optager
<!-- en while-you-record 3521b5cb3141 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/ink-light.avif">
    <img src="../../../.github/readme/ink.avif" width="100%" alt="Et udkast til en landingsside på et baggrundsbillede af sort silke, der er lyst op fra blåt til orange: Først vises ⌥⇧⌘D som små taster, så sætter en rød streg en ring om overskriften ”Get paid in days, not weeks.”, en pil svinger ned til knappen Start free trial, og en linje understreger prisen på $24. Billedet zoomer ud til hele siden, og stregerne toner ud.">
  </picture>
</p>

<p align="center">
  <sub>Tegn på skærmen med ⌥⇧⌘D, mens du optager.
  Stregerne toner ud af sig selv.</sub>
</p>

- **Kamera, mikrofon og systemlyd efter samme ur**, så stemmen følger læberne i timevis.
- **En kameraboble** lige under kameraet, så du ser ind i linsen.
  Den toner ned, når du peger på den, du kan trække den hen, hvor du vil, og den kommer ikke med i videoen: Hvor kameraet skal sidde dér, vælger du, når du redigerer.
- **Tegn på skærmen** med **⌥⇧⌘D**.
  Stregerne toner ud på skærmen, præcis som de gør i videoen.
- **Talernoter** i en prompter, der ruller, og som kun du kan se.
- **Grip holder sig ude af billedet.** Grips vinduer kommer aldrig med i optagelsen, og symbolerne på skrivebordet kan du også skjule.
  Har du flere skærme, åbner optageknapperne dér, hvor værktøjslinjen var, og de bliver der, uanset hvor du fører musen hen.
- **Hold pause, fortsæt, eller slet** en optagelse med optageknapperne, fra menulinjen eller med en genvej.
  **Optag forfra** er en af optageknapperne.
  Både når du optager forfra, og når du sletter, spørger Grip, før du mister optagelsen.
- **Advarsler, du kan bruge til noget.** Grip siger til, når mikrofonen bliver tavs eller bliver koblet fra, før optagelsen er spildt.

### Præsenter under et møde
<!-- en present-on-a-call 6384687dd0f2 -->

<p align="center">
  <img src="../../../.github/readme/present.webp" width="100%" alt="Grip præsenterer på en delt skærm: et dashboard med omsætning, der er frosset under præsentationslinjen med Capture, baggrundene Frozen, Blank og Live, tegneværktøjerne med pennen valgt, seks farver og knapper til at fortryde og rydde. Der er en rød ring om hoppet på grafen MRR growth, en rød pil peger på det fra ordene ”Launch day”, og en gul linje understreger MRR-tallet $84,210.">
</p>

<p align="center">
  <sub>Præsenter under et møde: Skærmen fryser, og pennen er klar.</sub>
</p>

Del din skærm, tryk på din genvej, og klik på **Præsenter** på værktøjslinjen.
Den skærm, musemarkøren er på, fryser, og pennen er klar, så du kan tegne med det samme for dem, der kigger med.

- **Tre baggrunde.** Tegn på skærmen, som den så ud lige før (**1**), på en tom tavle (**2**) eller på skærmen live (**3**).
  De har hver sin tegning, Fortryd gælder kun den, du er på, og baggrundene toner over i hinanden.
  Går du fra skærmen live tilbage til den frosne, fryser Grip skærmen, som den ser ud nu, uden streger på.
- **De samme værktøjer som til skærmbilleder.** Pil, rektangel, pen og tekst i seks farver plus pixelering (**A R P T B**) og et viskelæder (**E**), der fjerner hver form, det rammer.
  Pixelering skal have pixels under sig, så den virker på den frosne skærm.
  **Ryd alt** fjerner det hele i ét trin, og Fortryd henter det tilbage.
- **Skærmen live er stadig din.** Dér toner stregerne ud af sig selv efter et par sekunder, ligesom i en optagelse.
  Vælg markøren (**V**), så får dine apps musen og tasterne igen, under linjen.
  Et tryk på **P** går nu til din app, så klik på pennen på linjen for at tegne igen.
- **En linje, du kan flytte.** Træk den i håndtaget i venstre ende.
  Den bliver, hvor du slap den, på hver skærm, og slipper du den tæt på sin første plads, hopper den tilbage dertil.
- **Tilbage til at fange skærmen.** **Fang** på linjen åbner værktøjslinjen, og din genvej eller linjens lukkeknap lukker præsentationen.
  Det gør **Esc** også, undtagen på skærmen live med markøren: Dér får din app den tast, så vælg først et værktøj på linjen.

Når en anden app deler din skærm, står der ”Du deler din skærm” på knappen **Præsenter** på værktøjslinjen.
Grip begynder aldrig at præsentere af sig selv: Det var dig, der åbnede Grip, så det er dig, der vælger.
Grip holder sine vinduer ude af dine egne optagelser, men en præsentation er lavet til at blive set, så den app, der deler din skærm, viser den.

### Del det, mens du stadig er i gang
<!-- en then-share-it-before-you-leave-the-flow 2f784d36f712 -->

Hver optagelse slutter med, at et lille kort dukker op:

- **Kopier** giver dig en MP4 på under 20 MB, klar til at sætte ind.
  For at der er plads, går en længere optagelse ned til 30 fps og derefter til et mindre billede.
  Efter cirka 11 minutter kan en bred optagelse ikke være der, og det siger Grip: Trim den, eller eksporter den uden en grænse for størrelsen.
- **GIF** på under 10 MB, i en størrelse til README-filer og issues på GitHub.
- **Link** til en side, der virker, før uploaden overhovedet er færdig.
- **Rediger** åbner hele editoren.

Når **Kopier** eller **GIF** har lavet filen, kan du trække forhåndsvisningen over i en anden app og slippe den dér.
Et skærmbillede kan du trække med det samme.
Under **Seneste** på menulinjen kan du genåbne dine sidste hundrede skærmbilleder og optagelser og dine seneste projekter, med miniaturer under hver dato.

Kortet til et skærmbillede har også **Rediger**, når det skal gøres klar til et opslag.
Så åbner skærmbilledet i editoren med det udseende, nye optagelser begynder med.
Vælg et preset, et baggrundsbillede, margen, hjørner, en skygge og et format: 16:9, 4:5, 1:1 eller 9:16.
Auto og 16:9 viser hele skærmbilledet, også når det er bredt, og i de tre andre ryger siderne udenfor, medmindre du vælger **Tilpas** under **Beskær**.
Dér kan du tegne flere pile, rektangler og tekster på det og flytte dem, du allerede har tegnet i overlayet.
**⌘C** kopierer billedet, og **⌘S** gemmer det på skrivebordet i skærmbilledets egen størrelse, op til 8000 px på den lange side.
Slip en PNG på Grip, så kan du gøre det samme med den.

## Finpudset fra starten
<!-- en polished-by-default 04945d09c95c -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/loupe-light.avif">
    <img src="../../../.github/readme/loupe.avif" width="100%" alt="Et dashboard med omsætning på et baggrundsbillede af sort silke, der er lyst op fra blåt til orange: En lup af glas følger musemarkøren langs grafen MRR growth og forstørrer tallet for hver dag, glider op til tallene Net new MRR og MRR og forstørrer så knappen Export CSV, mens den skifter til Exported.">
  </picture>
</p>

<p align="center">
  <sub>En lup af glas forstørrer ét sted, mens resten af dashboardet bliver i billedet.</sub>
</p>

- **Autozoom.** Slå det til i Indstillinger, så zoomer Grip ind, når du klikker og skriver.
  Det er slået fra, indtil du gør det: En optagelse afspilles, som du lavede den.
  Vælg en stil: Kameraet går tæt på det, du arbejder med, en lup af glas forstørrer det, mens billedet står stille, eller begge dele.
  I stilen Kamera står billedet stille inde i et zoom, og et enkelt klik for sig selv får ikke noget zoom.
  Vælg en styrke, Diskret, Balanceret eller Tæt på, efter hvor stor teksten skal være i videoen.
  Hvor tæt på det bliver, regner Grip ud fra størrelsen på den skærm, du optager, til tekst på 13 punkter, som er den normale på en Mac.
  Er den allerede let at læse, som den tit er i et lille vindue, kommer der ikke noget zoom.
  Grip måler ikke teksten i din app, så er den mindre, så tryk på `Z` i editoren for at tilføje et zoom.
  Hvert zoom ligger på tidslinjen, hvor du kan flytte det, ændre tiden eller slå det fra.
  Vælg en blød bevægelse eller en fokuseret, der hurtigt falder til ro.
- **En lup af glas.** Forstør ét sted, mens resten af skærmen bliver i billedet.
  Luppen står stille over det, du arbejder med, eller følger musemarkøren langs en graf eller en linje tekst.
  Den bryder lyset som rigtigt glas og bliver flydende, når du vil have den til at strække sig.
  Vælg størrelsen, så får hvert zoom, du tilføjer, det udseende, du valgte sidst.
- **Skarp tekst helt tæt på.** Den tekst, du zoomer ind på, er skarp, både i forhåndsvisningen og i eksporten, og du skal ikke slå noget til.
- **En musemarkør, der er værd at følge.** Grip tegner den på ny ud fra hændelser: blød, præcis gennem hvert klik, skjult, når den ligger stille, og med bevægelsessløring.
  Hvert klik går som en puls gennem selve skærmen, og den er også med i luppen og i dine zoom.
  Eller vælg en bølge, der fanger lyset, en blød cirkel eller en fokusring, der lukker sig om klikket, og dertil kliklyde, en større musemarkør eller en cirkel som en fingerspids.
- **Tastetryk, vist som små taster.** Genveje bliver vist som Mac-taster i dit eget tastaturlayout.
  De bogstaver, du skriver, bliver aldrig vist, og det gør genveje på ét bogstav heller ikke.
  Hold **⇧**, **⌥** eller **⌘** nede, mens du klikker, så viser videoen det også.
  Tillad System & App Protection Override, så Grip kan se dine taster: Ellers er der ingen små taster, og Grip zoomer ikke ind, når du skriver.
  Adgangskodefelter forbliver private.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/captions-light.avif">
    <img src="../../../.github/readme/captions.avif" width="100%" alt="En tjekliste til en lancering med overskriften Relay 2.0 launch: Mens en stemme fortæller, viser store undertekster ord for ord ”Okay, launch day.”, ”Changelog, done.”, ”Demo video, done.” og ”Pricing page, done.”. Punkterne bliver krydset af, ét efter ét, og statuslinjen bliver fyldt. Så kommer ”And…”, det sidste punkt, Go live, bliver krydset af, og status skifter til Live.">
  </picture>
</p>

<p align="center">
  <sub>Undertekster, ord for ord, bærer historien, også uden lyd.</sub>
</p>

- **Undertekster, skrevet på din Mac.** NVIDIA Parakeet v3 transskriberer 25 europæiske sprog på din Mac og kender tidspunktet for hvert ord.
  Klik på **Transskriber** på fanen Undertekster i editoren, så kan du se dem i forhåndsvisningen og i MP4’en.
  Vælg én linje eller ét ord ad gangen, som toner ind eller glider ind.
  Fanen Transskription transskriberer også, men den slår ikke underteksterne til: Det gør **Vis undertekster** på fanen Undertekster.
  De 25 sprog er bulgarsk, dansk, engelsk, estisk, finsk, fransk, græsk, hollandsk, italiensk, kroatisk, lettisk, litauisk, maltesisk, polsk, portugisisk, rumænsk, russisk, slovakisk, slovensk, spansk, svensk, tjekkisk, tysk, ukrainsk og ungarsk.
- **En stemme som i et studie.** DeepFilterNet3 dæmper baggrundsstøjen på din Mac, en de-esser gør skarpe s-lyde blødere, og en langsom niveauregulering sørger for, at de stille sætninger kan høres.
  Din stemme afspilles på -14 LUFS ligesom andre videoer på nettet, med en limiter, så ingenting skratter.
- **Et rent billede, og du bestemmer.** Nye optagelser viser skærmen fra kant til kant.
  Vælg et baggrundsbillede, så lægger Grip den margen til, der gør, at du kan se det, og fortryder du én gang, er begge dele væk.
  Afrundede hjørner og en blød skygge er kun en skyder væk.

## Rediger video som et dokument
<!-- en edit-a-video-like-a-doc e6ce922e2919 -->

<p align="center">
  <img src="../../../.github/readme/editor.webp" width="100%" alt="Grips editor: Forhåndsvisningen viser en lup af glas over knappen Create project med en undertekst nedenunder, i transskriptionen er tre fyldord streget over, og på tidslinjen ligger et zoom og en lup over klip, der er opdelt, hvor fyldordene blev klippet væk.">
</p>

- **Rediger i transskriptionen.** Vælg ord, og tryk på Delete, så følger videoen med.
  Grip finder fyldord og lange pauser: Ét klik markerer dem alle, og et klik mere klipper fyldordene væk eller forkorter pauserne.
  En pause på over 1 s skrumper til 0,5 s, medmindre du klikkede, trykkede på en tast eller scrollede i den: Så lader Grip den være.
  Fyldord er lyde som ”øh” og ”øhm”, aldrig rigtige ord som ”ligesom”.
  Grip kender dem på 14 af de 25 sprog: dansk, engelsk, fransk, hollandsk, italiensk, polsk, portugisisk, russisk, slovakisk, spansk, svensk, tjekkisk, tysk og ukrainsk.
  Dobbeltklik på et ord for at rette det i underteksterne.
- **En tidslinje, du styrer fra tastaturet.** `C` opdeler, `X` sletter og lukker hullet, `Z` tilføjer et zoom, og alle handlinger ligger på `⌘K`.
  Kopier, sæt ind, dubler, saml klip, nulstil en trimning, eller få alt det tilbage, du har klippet væk.
  Zoom, kameralayouts og masker ligger på spor over videoen, og et spor dukker op, når der er noget i det.
  Vælg et spor, så opdeler og sletter du kun i det, mens de andre spor bliver, som de er.
- **Klip, du kan se.** Hvert klip viser billeder af det, der er i det.
  Træk et klip hen til et nyt sted, så følger dets zoom og undertekster med.
- **Trim på billedet.** Træk i kanten af et klip, så viser forhåndsvisningen netop det billede, og en lup lader dig flytte kanten ét billede ad gangen.
- **Beskær** optagelsen til den del, der betyder noget, så sigter dine zoom inden for beskæringen.
  Under Beskær vælger du først et format og så **Udfyld**, der fylder det med optagelsen, eller **Tilpas**, der beholder det hele inden for det.
- **Fart på uden smølfestemme.** Hvert klip kan køre fra 0.25× til 8×, og tonehøjden er den samme.
- **Sig en replik om med en voiceover.** Tryk på `V`, og tal hen over videoen fra afspilningshovedet, så er optagelsens mikrofon slået fra under den, mens systemlyden kører videre.
  Den nye stemme bliver forbedret på samme måde, og underteksterne viser det, du sagde.
- **Lyd og musemarkør for hvert klip.** Sæt mikrofonen og systemlyden hver for sig, fra lydløs til 200 %, skjul musemarkøren, eller slå den bløde bevægelse fra i et enkelt klip.
  Baggrundsmusikken ligger under det hele og kører i loop uden huller.
- **Kameralayouts.** Billede i billede, fuld skærm, delt skærm eller skjult, med en glidende overgang, når det skifter.
  Delt skærm viser hele optagelsen i alle formater.
  Med billede i billede eller et skjult kamera bestemmer formatet, hvor meget af den der er med.
- **Masker.** Slør eller pixeler det, andre ikke må se, eller fremhæv det, der betyder noget.
  Der bliver vist én maske ad gangen, og den bliver på sit sted, når der bliver zoomet.
  Den følger ikke med, når du scroller: Flytter siden sig, kan det, du har dækket, glide ud under den.
  En maske dækker i den video, du eksporterer, og projektet har stadig det, der er under den.
- **I sikkerhed fra starten.** Din rå optagelse ændrer sig aldrig.
  Dine ændringer bliver gemt automatisk undervejs, og du kan fortryde hver eneste af dem.

## Gør det til dit eget
<!-- en make-it-yours 623d98ba0875 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/macbook-light.avif">
    <img src="../../../.github/readme/macbook.avif" width="100%" alt="En kalenderapp i en MacBook-ramme på et baggrundsbillede af sort silke, der er lyst op fra blåt til orange: Billedet zoomer ind, mens en ny begivenhed bliver trukket ud, får navnet ”Design review”, Maya Chen som gæst og en salviegrøn farve og bliver gemt, og zoomer så ud til hele computeren med den nye begivenhed i ugen.">
  </picture>
</p>

<p align="center">
  <sub>En MacBook-ramme og et baggrundsbillede, lagt på efter optagelsen.</sub>
</p>

<p align="center">
  <img src="../../../.github/readme/wallpapers.webp" width="100%" alt="Et gitter med 28 af Grips baggrundsbilleder: lyse forårsklitter, varme klitter i solnedgang, folder i pink og violet, stærke farver på marineblåt, folder i perlemor, grå silke på sort og neon med skær, strøg og ringe.">
</p>

- **166 baggrundsbilleder** i 7 samlinger: Forår, Solnedgang, Strålende, Energi, Perlemor, Midnat og Neon.
  Hvert af dem bliver tegnet live på GPU’en, så det er skarpt i alle størrelser og formater.
  Eller brug baggrundsbillederne fra macOS, en gradient, en farve eller et hvilket som helst billede, sløret, hvis du vil.
  Tilføj dit eget billede én gang, så ligger det klar i alle projekter.
- **En kant** om optagelsen i den farve, du vil have.
- **Enhedsrammer** til MacBook, iPhone og iPad.
- **Alle formater:** 16:9, 9:16, 4:5, 1:1 eller dit eget.
  Auto former videoen efter optagelsen, og et bredt format som 16:9 viser også hele optagelsen.
  Vælg 1:1, 4:5 eller 9:16 i formatmenuen, så fylder en bred optagelse hele højden: Siderne ryger udenfor, og billedet følger musemarkøren.
  Af en optagelse i 16:10 kan du se cirka 62 % af bredden i 1:1, 50 % i 4:5 og 35 % i 9:16.
  Vil du selv vælge, hvilken del man ser, så åbn **Beskær**, vælg formatet dér og så **Udfyld**: Den del, du rammer ind, fylder formatet og står stille.
  Vælg **Tilpas** dér, så ligger hele optagelsen inde i formatet, oven på baggrunden, og zoom virker som i en bred video.
  Så står der ”Tilpas til 9:16” i formatmenuen, og et format, du vælger i den menu, fylder højden igen.
- **Kameraets stil:** cirkel, afrundet eller kvadrat, spejlvendt eller ej.
  Du kan fjerne baggrunden, lade kameraet følge dit ansigt og skjule det, når du ikke taler.
  Giv det farve med et indbygget farvefilter eller din egen LUT i en `.cube`-fil.
- **Presets** gemmer hele udseendet i en `.grippreset`-fil, som du kan give videre, også billederne og **Tilpas**.

## Eksporter og del
<!-- en export-and-share 2ffaf67b4c94 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/formats-light.avif">
    <img src="../../../.github/readme/formats.avif" width="100%" alt="Én optagelse af en chat, eksporteret på tre måder og afspillet side om side: 16:9 til YouTube, 1:1 til LinkedIn og 9:16 til Reels. I dem alle følger billedet med, mens nogen åbner en tråd, svarer ”Safari + iOS look good. Ship it 🚀”, sender svaret med ⌘↩︎ og reagerer med 🎉.">
  </picture>
</p>

<p align="center">
  <sub>Én optagelse, tre formater.
  Det kvadratiske og det høje følger musemarkøren, og optagelsens sider ryger udenfor.</sub>
</p>

- **MP4** i H.264 eller HEVC, fra 720p til 4K med 30 eller 60 fps.
  Medieenheden i din Mac koder den med B-frames, direkte fra GPU’en, så der er flere detaljer i en fil på samme størrelse.
  Kvaliteten går fra den største fil til den mindste: Studio, Sociale medier, Web og Lille.
  Den står på Sociale medier fra starten.
  Vælg en grænse, 5, 10, 15 eller 20 MB, så holder Grip filen under den.
- **GIF** med en farvepalet til hver scene, så farverne ikke flimrer, så mange loops, du vil have, og de samme grænser for størrelsen.
- **Til en fil, udklipsholderen eller et link.** Eksporter stiller sig i kø i baggrunden, mens du redigerer videre, og du kan eksportere mange projekter på én gang.
- **Undertekster** som SRT eller VTT, der passer efter hvert snit og hver ændring af hastigheden.
- **Links** med kommentarer ved det præcise sekund, private links og antallet af visninger.
  Det første link til et projekt er offentligt, også når du laver det fra det lille kort: Alle, der har det, kan se videoen.
  Vil du begynde med et privat, så vælg **Privat link** under **Del** i editoren, før du laver det.
  Derefter er et nyt videolink lige så privat som det nyeste, projektet stadig har, også fra kortet og fra en agent, der ikke siger, hvilken slags det skal være.
  Et nyt projektlink retter sig på samme måde efter det nyeste projektlink.
  Er der ikke noget tilbage, eller mislykkedes uploaden til det nyeste link, går Grip efter det, der skete sidst: et link, du lavede eller ændrede, uanset slagsen, eller et valg under **Synlighed**.
  Så når du har slettet et privat link, kan det næste blive offentligt: Kig på **Synlighed** under **Del**, før du laver det.
  Gør du et link privat, får det en ny adresse, og den gamle holder op med at virke.
  Uploads fortsætter efter en tabt forbindelse eller en genstart.
  Du kan også dele hele projektet, så andre kan redigere det: De åbner det i Grip med ét link.
  De får den rå optagelse med: det, du klippede væk, det, der er under en sløring eller en anden maske, og hver tast, du trykkede på, undtagen i adgangskodefelter.

## Privat fra bunden
<!-- en private-by-design 068e677670e3 -->

Optagelse, redigering, transskription og baggrundsfjernelse foregår alt sammen på din Mac.
Du kan optage og redigere uden konto, og for at dele et link logger du ind på bestboy.dev én gang.
Højreklik på symbolet på menulinjen for at logge ind eller ud.
Der er ingen indstilling, der slår deling fra: En video eller et projekt bliver kun uploadet, når du eller en agent deler det.
Et projekt indeholder mere, end videoen viser, så del videoen, når den rå optagelse skal blive hos dig.
Grip deler brugsstatistik, for eksempel at en optagelse eller en eksport blev færdig, og aldrig det, du optager.
Når du er logget ind, følger din konto med, og når du er logget ud, følger der et tilfældigt id med, som er lavet til denne installation og aldrig bliver koblet til dig eller din konto.
Statistikken tæller også de dage, du bruger Grip, og de trin, du når, når du sætter Grip op, hvert trin én gang.
Det får du at vide, når du sætter Grip op, og i Indstillinger kan du slå statistikken fra: Så sender Grip en sidste oplysning uden id og sletter installationens id.
Med `DO_NOT_TRACK=1` sender Grip ingen statistik, men søger stadig efter opdateringer.
Nedbrudsrapporter bliver på din disk.
Grip går kun på nettet til de her ting:

- **Opdateringer**, fra `github.com`: en søgning, når Grip åbner, og derefter cirka hver 4. time, og så selve hentningen.
  Søgningen har et tilfældigt id med, som er lavet til denne installation, og det er et andet end det i statistikken.
- **Brugsstatistik**, til `bestboy.dev`: den, der står om herover, indtil du slår den fra.
- **Talemodellen**, fra `huggingface.co`: omkring 670 MB, én gang, første gang du eller en agent transskriberer en optagelse.
- **Din konto**, på `bestboy.dev`: når du logger ind eller ud, og hver gang du åbner en optagelse i editoren, mens du er logget ind.
- **Links**, på `bestboy.dev`: når du eller en agent uploader en video eller et projekt, når du ændrer, hvem der må se med, eller sletter et link, og når du åbner **Del**, som henter antallet af visninger og kommentarer.
  En upload, der blev afbrudt, fortsætter, næste gang Grip åbner.
- **Kommentarer på et link**, på `bestboy.dev`: når en agent læser eller besvarer dem.
- **Et delt projekt**, fra adressen i linket: når du åbner linket i Grip.
- **En side, som en agent filmer**, på den adresse, agenten giver: Den bliver indlæst som i en browser, med alt, hvad der er på den.

Links, du klikker på, for eksempel denne guide i menuen Hjælp, åbner i din browser.

Grip bor på menulinjen, og åbner Grip ved login, sker det stille og roligt dér.
Opdateringer bliver hentet i baggrunden og installeret, mens du er væk, aldrig under en optagelse eller en eksport.

## Genveje
<!-- en shortcuts 59ca4d416da8 -->

| I alle apps | |
| --- | --- |
| **Din genvej** | Åbn overlayet, eller stop optagelsen (du vælger den, når du sætter Grip op, eller i Indstillinger) |
| **⌥⇧⌘P** | Sæt på pause, eller fortsæt |
| **⌥⇧⌘D** | Tegn på skærmen, mens du optager |
| **⌥⇧⌘⌫** | Slet optagelsen, når Grip har spurgt dig |
| **⌥⌘.** | Start eller stop prompteren med talernoter |

| Når overlayet er åbent | |
| --- | --- |
| **↩︎** | Optag området, vinduet eller skærmen. Har du valgt et tegneværktøj, bliver skærmbilledet kopieret |
| **Z** | Under nedtællingen: slå autozoom til eller fra |
| **⌘C** | Kopier skærmbilledet |
| **A R P T B** | Pil, rektangel, pen, tekst, pixelering |
| **Z** (hold nede) | Mens du trækker et område: en lup over det |
| **⇧** (hold nede) | På et hjørne: samme afstand på begge sider |
| **Esc** | Luk overlayet |

| Mens du præsenterer | |
| --- | --- |
| **1** / **2** / **3** | Den frosne skærm / en tom tavle / skærmen live |
| **A R P T B** / **E** | Pil, rektangel, pen, tekst, pixelering / viskelæder |
| **V** | Markør: På skærmen live får dine apps musen og tasterne, indtil du klikker på et værktøj på linjen |
| **⌘Z** | Fortryd |
| **Din genvej** / **Esc** | Luk præsentationen / luk den også, undtagen på skærmen live med markøren |

| I editoren | |
| --- | --- |
| **Mellemrum** | Afspil, eller sæt på pause |
| **C** eller **⌘B** | Opdel ved afspilningshovedet |
| **Q** / **W** | Slet starten af klippet, frem til afspilningshovedet / slutningen, fra afspilningshovedet og frem |
| **S**, eller hold **⌥** nede | Opdelingsværktøj |
| **X** | Slet, og luk hullet (ripple delete) |
| **Z** / **1**-**9**, **0** / **E** | Tilføj et zoom / vælg niveauet fra 1.5× til 6× / slå det til eller fra |
| **B** | Tilføj en sløring |
| **L** / **M** | Tilføj et kameralayout / slå lyden fra i et klip |
| **V** | Optag en voiceover, og stop den |
| **← →** / **↑ ↓** | Gå 0,5 s (1 s med **⇧**) / hop mellem snit |
| **Home** / **End** | Gå til starten / slutningen |
| **⌘C** / **⌘V** / **⌘D** | Kopier / sæt ind ved afspilningshovedet / dubler |
| **⌘X** / **⌘A** | Klip det valgte ud, så du kan sætte det ind et andet sted / vælg alt |
| **⌘Z** / **⇧⌘Z** | Fortryd / gentag |
| **⌘+** / **⌘-** / **⌘0** | Zoom ind på tidslinjen / zoom ud / vis det hele |
| **⌘E** / **⇧⌘E** | Gentag den seneste eksport, eller åbn eksportmenuen første gang / åbn menuen |
| **⌘C** / **⌘S** | Et skærmbillede: kopier billedet / gem det på skrivebordet |
| **⌘O** / **⌘I** | Åbn et projekt / importer en video |
| **⇧⌘R** | Vis projektet i Finder |
| **⌘,** | Åbn Indstillinger |
| **⌘K** | Kommandomenuen: alle handlinger, og du kan søge i dem |

| I vinduet Beskær | |
| --- | --- |
| **← → ↑ ↓** | Flyt beskæringen 1 px, eller 10 px med **⇧** |
| **⇧** / **⌥** (hold nede) | Mens du ændrer størrelsen: behold formen / skift størrelse fra midten |
| **↩︎** / **Esc** | Beskær / luk uden at ændre noget |

Styr Grip fra Raycast, Genveje eller et script med `grip://`-links:

```sh
open "grip://record?mode=area"   # opens the picker, and you start the recording; also display, window, device; no mode opens the last one
open "grip://stop"               # finishes the recording
open "grip://open?path=/Users/me/Movies/Demo.grip"
open "grip://open?url=https://bestboy.dev/v/x7Kq2mP9aB3c"   # a shared project
```

## Agenter
<!-- en agents d8ced593cb7e -->

Grip er en MCP-server: Med Grips værktøjer kan agentapps finde dine projekter, klippe dem, sætte farten op, zoome, tekste, eksportere og dele dem.
Er projektet åbent i editoren, lander ændringerne dér, mens du ser på, som ét trin, du kan fortryde.
En agent læser også de kommentarer, dine kolleger skriver på et link, hver ved sit øjeblik og sit sted i videoen, med billedet derfra.
Den retter det, de bad om, svarer så i hver tråd og markerer den som løst.
Intet værktøj sletter noget, en eksport erstatter aldrig en fil, og en agent, der skal bruge Grip, starter Grip på menulinjen.

Føj Grip til Claude Code:

```sh
claude mcp add --scope user grip -- /Applications/Grip.app/Contents/Resources/grip-mcp
```

Til Claude Desktop føjer du Grip til `~/Library/Application Support/Claude/claude_desktop_config.json`.
Grok Build (tidligere Cursor) tager den samme JSON i `~/.cursor/mcp.json`, og Devin Desktop (tidligere Windsurf) i `~/.config/devin/mcp_config.json`:

```json
{
  "mcpServers": {
    "grip": { "command": "/Applications/Grip.app/Contents/Resources/grip-mcp" }
  }
}
```

I Indstillinger finder du kommandoen og JSON’en under Agenter, med knapper til at kopiere dem.

En agent, der har ændret en webapp, kan filme ændringen, uden at nogen sidder ved tastaturet.
`record_demo` åbner siden, hvor ingen ser den, og klikker, peger, skriver, trykker på taster, scroller og venter, med en musemarkør, der bevæger sig, som en hånd ville gøre.
Resultatet er et almindeligt Grip-projekt med en blød musemarkør, klikeffekter og autozoom, hvis du har slået det til i Indstillinger, plus en MP4, en GIF, ét billede fra hvert trin og et link, hvis du beder om det.
Hvor tæt den zoomer på, afhænger af den styrke, du har valgt, og af sidens størrelse.
I standardstørrelsen, 1440 × 900, og uden et preset viser Diskret, som er styrken fra starten, demoen i fuld bredde uden zoom.
Balanceret går ind til 1.3× og Tæt på til 1.65×.
Et trins `say` giver det et navn, som bliver til et kapitel på linket.
Får agenten linket til en tidligere demo, bliver den nye video til næste version af den, så den pull request eller chat, der har linket, viser rettelsen uden et nyt opslag.
Filerne havner i den mappe, du eksporterede til sidst, eller på skrivebordet, hvis du ikke har eksporteret endnu.
Der gælder ingen grænse for størrelsen på dem eller på nogen anden eksport, en agent laver, så GIF’en af en lang demo kan komme over 10 MB.
Agenten behøver ikke tilladelsen Optagelse af skærm og systemlyd, og mislykkes et trin, får den at vide hvilket og hvorfor, og intet bliver gemt.

Alle værktøjerne kan også køre fra en shell, til scripts og til agenter uden MCP:

```sh
grip=/Applications/Grip.app/Contents/Resources/grip
$grip                                  # list the tools
$grip list_projects
$grip record_demo '{"url": "http://localhost:5173", "steps": [
  {"type": "Ship it", "into": "#task", "say": "Add a task"},
  {"click": "text=Add task"},
  {"wait": "text=\"Ship it\""}]}'
```

Kommandoen skriver svaret og dets data som JSON, gemmer billeder i en midlertidig mappe og skriver, hvor de ligger, og slutter med en anden kode end nul, når kaldet mislykkes.

En eksport, en deling, en transskription eller en demo, der tager over 45 s, svarer efter den tid med tilstanden `running`, mens arbejdet fortsætter.
`export_status` med det id, du får, venter på resten, og for en transskription kalder du `transcribe_project` igen.

## Under motorhjelmen
<!-- en under-the-hood d93892bb5a14 -->

Grip er bygget på tre regler, og derfor kan de typiske fejl i skærmoptagere slet ikke opstå.

- **Rå kilder på hver sit spor.** Skærmen uden musemarkøren, kameraet, mikrofonen, systemlyden og strømmen af hændelser fra mus og tastatur.
  Musemarkøren bliver tegnet på ny ud fra hændelserne, og det er derfor, du kan gøre den blød eller skjule den og få klikeffekter på.
- **Ét tidskort.** Hvert zoom, hvert ord i underteksterne og hvert tastetryk lever i optagelsens egen tid og finder sin plads i videoen gennem ét fælles kort over snit og ændringer af hastigheden.
  Undertekster og lyd passer sammen, også efter hundredvis af snit.
- **Ren rendering.** Billedet til tiden *t* er en funktion af projektet og *t*.
  Forhåndsvisningen og eksporten deler én WebGPU-motor og én lydgraf, så eksporten svarer til forhåndsvisningen, billede for billede.

Det er Grip bygget af: Electron og Svelte 5 til appen, et Rust-modul (napi-rs, objc2) til ScreenCaptureKit, AVFoundation, event taps i CoreGraphics, Vision og kodning med VideoToolbox, en WebGPU-compositor, hvis billeder når frem til VideoToolbox uden at forlade GPU’en, WebCodecs til afkodning og [mediabunny](https://github.com/Vanilagy/mediabunny) til muxing.

## Byg fra kildekoden
<!-- en build-from-source ad9e88e41a76 -->

Du skal bruge en Mac med Apple silicon og macOS 15 eller nyere, Node 24, Rust og Xcodes kommandolinjeværktøjer.

```sh
git clone https://github.com/bestboystudio/grip && cd grip
npm ci
npm run build:native   # the Rust addon
npm run dev            # the app, with hot reload
```

Har du ikke tid til at optage noget? Lav et demoprojekt på 24 sekunder (kræver `ffmpeg`), og åbn det:

```sh
npx electron scripts/fixture/make.ts
npm run dev -- --open ".context/fixtures/Demo #1 ✨ café.grip"
```

Kør testene med `npm test`, `npm run check` og `cd native && cargo test`.
