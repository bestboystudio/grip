# Guide till Grip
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
  <a href="../fi/guide.md">🇫🇮&nbsp;Suomi</a> ·
  <a href="guide.md">🇸🇪&nbsp;Svenska</a> ·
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
  <sub>Den här sidan är automatiskt översatt. Låter något konstigt? <a href="https://github.com/bestboystudio/grip/issues/new?template=translation.yml&language=sv&where=guide">Säg till</a></sub>
</p>
<!-- /languages -->

Allt Grip gör, i en enda fil: fånga skärmen, presentera, det Grip snyggar till åt dig, redigeraren, utseenden, export, integritet, kortkommandon, agenter, hur det fungerar och hur du bygger det.
Kortversionen är [README-filen](README.md).

## Fånga skärmen med ett enda kortkommando
<!-- en capture-in-one-keystroke 1779d456f672 -->

Tryck på ditt eget kortkommando, som gärna får vara macOS egna tangenter för skärmdumpar, eller klicka på ikonen i menyraden.
Skärmen fryser under Grips överlägg, i det läge du använde senast.
Dra över ett område, eller klicka på ditt senaste: konturen finns kvar.
Kopiera det eller spela in det, och innan du kopierar kan du rita direkt på den frysta skärmen.

Grip väntar i menyraden, så överlägget är uppe **8 ms** efter ditt kortkommando.
Det är 12 gånger snabbare än den snabbaste blinkningen (ungefär 100 ms) och 2 gånger snabbare än ett vingslag av en kolibri (ungefär 20 ms), och det hinner hända hundra gånger under ett hjärtslag i vila (ungefär 0,8 s).
Den frysta bilden kommer ungefär 100 ms senare: så lång tid tar det för macOS att lämna över en skärm.

<p align="center">
  <img src="../../../.github/readme/capture.webp" width="100%" alt="Grips överlägg på en fryst skärm: ett valt område av en webbapp med en röd rektangel runt fältet Project name, en röd pil och texten ”Name it, then create” som pekar på knappen Create project, ett gult pennstreck under rubriken och två pixlade projektnamn. Bredvid området sitter en rad verktyg med pil, rektangel, penna, text, pixling och sex färger, och under det ett fält med Copy ⌘C.">
</p>

<p align="center">
  <sub>Ett kortkommando, några streck, och med ⌘C ligger bilden i urklipp.</sub>
</p>

- **Spela in det.** Tryck på **↩︎**, så spelar du in efter nedräkningen 3-2-1.
  Nedräkningen visar om autozoom är på, och **Z** slår på eller av den.
  Med källknappen väljer du en hel skärm, ett fönster, ett område eller en iPhone eller iPad via USB, och den visar ditt senaste val.
  Håll din iPhone eller iPad åt samma håll under hela inspelningen: vrider du den mitt i ligger videon på sidan därifrån.
  Kameran, mikrofonen och systemljudet har varsin symbol bredvid.
  Systemljudet är allt som dina andra appar spelar upp, så rösterna i ett möte är också med.
- **Eller ta en skärmdump.** **⌘C** kopierar området direkt, och med **Spara på skrivbordet** på det lilla kortet som dyker upp får du det som fil.
  Väljer du en hel skärm eller ett fönster kopierar **⌘C** det i stället, och ett fönster kommer ensamt, med genomskinliga hörn.
  En skärmdump som du kopierar eller sparar härifrån behåller färgerna i Display P3, som macOS använder.
  Videor blir sRGB, och det blir också en skärmdump som du snyggar till i redigeraren.
- **Rita på den först.** Pil, rektangel, penna och text i sex färger, och pixling, med en tangent var (**A R P T B**).
  Pennan drar mjuka streck som blir tunnare när du drar snabbt, eller följer trycket från en digital penna.
  Dra i punkten på mitten av en pil för att böja den.
  Dra en rektangel, en text eller en pixlad del dit du vill ha den, och ångra vilket streck som helst.
  När du har valt ett verktyg kopierar **↩︎** också skärmdumpen: det du ritar här kommer inte med i en inspelning.
- **Välj storleken exakt.** Dra i handtagen, skriv in en storlek, lås 16:9, 4:3, 1:1 eller 9:16, eller ge ett fönster en färdig storlek.
  Storleken på ett område är i pixlar.
  De färdiga storlekarna för fönster är i punkter: 1280 × 720 blir 2560 × 1440 pixlar på en Retina-skärm.
  Grip behöver System & App Protection Override (Hjälpmedel före macOS 27) för att ändra storlek på ett fönster.
  I macOS 27.0 till 27.2 heter behörigheten Enhetskontroll och dataåtkomst.
  Linjer delar området i tredjedelar medan du ändrar storleken.
  Blå linjer mäter, i pixlar, avståndet från sidorna du drar till det som finns på skärmen, och med **skift** i ett hörn blir båda sidorna lika.
  Håll ner **Z** för en glaslupp över pixlarna du siktar på.
  Tryck ett område mot skärmens kant, så backar skärmen, och ett fönster vid kanten får en marginal i skärmdumpen.
- **Ett verktygsfält som hittar dig.** Det följer muspekaren till skärmen du jobbar på, och pekar du på en knapp ser du vad den heter, och vilken tangent den har om det finns en.

### Medan du spelar in
<!-- en while-you-record 3521b5cb3141 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/ink-light.avif">
    <img src="../../../.github/readme/ink.avif" width="100%" alt="Ett utkast till en landningssida på en bakgrundsbild av svart siden belyst från blått till orange: först syns tangenterna ⌥⇧⌘D, sedan ringar ett rött streck in rubriken ”Get paid in days, not weeks.”, en pil sveper ner till knappen Start free trial, och en linje stryker under priset $24. Bilden zoomar ut till hela sidan, och strecken bleknar bort.">
  </picture>
</p>

<p align="center">
  <sub>Rita på skärmen med ⌥⇧⌘D medan du spelar in.
  Strecken bleknar bort av sig själva.</sub>
</p>

- **Kamera, mikrofon och systemljud efter samma klocka**, så rösten följer läpparna i timmar.
- **En kamerabubbla** precis under kameran, så att du tittar in i den.
  Den tonas ner när du pekar på den, går att dra vart som helst och kommer inte med i videon: var kameran ska ligga där väljer du när du redigerar.
- **Rita på skärmen** med **⌥⇧⌘D**.
  Strecken bleknar bort på skärmen precis som de gör i videon.
- **Stödanteckningar** i en prompter som scrollar och som bara du ser.
- **Grip håller sig ur bild.** Grips fönster syns aldrig i inspelningen, och skrivbordsikonerna går också att dölja.
  Har du flera skärmar öppnas reglagen där verktygsfältet var, och de stannar där vart du än går med musen.
- **Pausa, fortsätt eller radera** en inspelning från inspelningsreglagen, menyraden eller med ett kortkommando.
  **Börja om** är en knapp bland reglagen.
  Både när du börjar om och när du raderar frågar Grip innan inspelningen försvinner.
- **Varningar som gör nytta.** Grip säger till när mikrofonen tystnar eller kopplas från, innan inspelningen är bortkastad.

### Presentera i ett möte
<!-- en present-on-a-call 6384687dd0f2 -->

<p align="center">
  <img src="../../../.github/readme/present.webp" width="100%" alt="Grip presenterar på en delad skärm: en dashboard med intäkter är fryst under presentationsfältet, som har Capture, bakgrunderna Frozen, Blank och Live, ritverktygen med pennan vald, sex färger och knappar för att ångra och rensa. Ett rött streck ringar in hoppet i diagrammet MRR growth, en röd pil pekar på det från orden ”Launch day”, och en gul linje stryker under $84,210 MRR.">
</p>

<p align="center">
  <sub>Presentera i ett möte: skärmen fryser, och pennan är redo.</sub>
</p>

Dela skärmen, tryck på ditt kortkommando och klicka på **Presentera** i verktygsfältet.
Skärmen där muspekaren är fryser, och pennan är redo, så du kan genast börja rita för dem som tittar.

- **Tre bakgrunder.** Rita på skärmen som den såg ut nyss (**1**), på en tom tavla (**2**) eller på skärmen live (**3**).
  Var och en minns sina egna streck och ångrar bara dem, och den ena tonar över i den andra.
  När du går från skärmen live tillbaka till den frysta fryser Grip skärmen som den ser ut nu, utan något ritat på.
- **Samma verktyg som för skärmdumpar.** Pil, rektangel, penna och text i sex färger, och pixling (**A R P T B**), plus ett suddgummi (**E**) som tar bort varje form det går över.
  Pixling behöver pixlar under sig, så den fungerar på den frysta skärmen.
  **Rensa allt** tar bort alltihop i ett steg, och ångrar du kommer det tillbaka.
- **Skärmen live är fortfarande din.** Strecken där bleknar bort av sig själva efter några sekunder, precis som i en inspelning.
  Välj pekaren (**V**), så får apparna tillbaka musen och tangenterna, under fältet.
  Trycker du på **P** då går det till din app, så klicka på pennan i fältet för att rita igen.
- **Ett fält som går att flytta.** Dra det i handtaget längst till vänster.
  På varje skärm ligger det kvar där du lämnade det, och släpper du det nära sin första plats hoppar det tillbaka dit.
- **Tillbaka till skärmdumpar och inspelning.** **Fånga** i fältet öppnar verktygsfältet, och ditt kortkommando eller fältets stängknapp avslutar presentationen.
  **Esc** gör det också, utom på skärmen live med pekaren: då får din app den tangenten, så välj ett verktyg i fältet först.

När en annan app delar skärmen står det ”Skärmen delas” på knappen **Presentera** i verktygsfältet.
Grip startar aldrig en presentation på egen hand: du öppnade Grip, så du väljer.
Grip håller sina fönster utanför dina egna inspelningar, men en presentation är till för att synas, så appen som delar skärmen visar den.

### Dela innan du tappar tråden
<!-- en then-share-it-before-you-leave-the-flow 2f784d36f712 -->

Varje inspelning slutar med ett litet kort som dyker upp:

- **Kopiera** ger dig en MP4 under 20 MB, redo att klistras in.
  För att en längre inspelning ska rymmas går den ner till 30 fps, och sedan till en mindre bild.
  Efter ungefär 11 minuter får en bred inspelning inte plats, och det säger Grip till om: trimma den, eller exportera den utan storleksgräns.
- **GIF** under 10 MB, lagom stor för en README eller ett ärende på GitHub.
- **Länk** till en sida som fungerar innan uppladdningen ens är klar.
- **Redigera** öppnar hela redigeraren.

När **Kopiera** eller **GIF** har gjort filen kan du dra förhandsvisningen till en annan app och släppa den där.
En skärmdump går att dra direkt.
Under **Senaste** i menyraden öppnar du dina hundra senaste skärmdumpar och inspelningar igen, och dina senaste projekt, med miniatyrer under varje datum.

Kortet efter en skärmdump har också **Redigera**, för när du vill snygga till den inför ett inlägg.
Då öppnas skärmdumpen i redigeraren, med samma utseende som nya inspelningar börjar med.
Välj en preset, en bakgrundsbild, marginal, hörn, en skugga och ett format: 16:9, 4:5, 1:1 eller 9:16.
Auto och 16:9 visar hela en bred skärmdump, och i de tre andra hamnar sidorna utanför, om du inte väljer **Anpassa** under **Beskär**.
Där kan du rita fler pilar, rektanglar och texter på den, och flytta dem du ritade i väljaren.
**⌘C** kopierar bilden och **⌘S** sparar den på skrivbordet, i skärmdumpens egen storlek, upp till 8000 px på långsidan.
Släpper du en PNG på Grip får du göra samma sak med den.

## Snyggt från början
<!-- en polished-by-default 04945d09c95c -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/loupe-light.avif">
    <img src="../../../.github/readme/loupe.avif" width="100%" alt="En dashboard med intäkter på en bakgrundsbild av svart siden belyst från blått till orange: en glaslupp följer muspekaren längs diagrammet MRR growth och förstorar siffran för varje dag, glider upp till Net new MRR och MRR och förstorar sedan knappen Export CSV när den ändras till Exported.">
  </picture>
</p>

<p align="center">
  <sub>En glaslupp förstorar ett ställe medan resten av dashboarden är kvar i bild.</sub>
</p>

- **Autozoom.** Slå på den i Inställningar, så blir klick och skrivande till zoomningar.
  Den är av tills dess: en inspelning spelas upp precis som du gjorde den.
  Välj en stil: hela bilden zoomar in där du jobbar, en glaslupp förstorar stället medan bilden står still, eller båda.
  I stilen Kamera står bilden still inne i en zoomning, och ett ensamt klick får ingen zoomning.
  Välj en styrka, Lätt, Lagom eller Nära, efter hur stor texten ska se ut i videon.
  Hur djupt det blir räknar Grip ut från storleken på skärmen du spelar in, för text på 13 punkter, som är vanligast på Mac.
  Går texten redan bra att läsa, som ofta i ett litet fönster, blir det ingen zoomning.
  Grip mäter inte texten i din app, så om den är mindre än så trycker du på `Z` i redigeraren för att lägga till en zoomning.
  Varje zoomning ligger på tidslinjen, där du kan flytta den, ändra dess tid eller stänga av den.
  Välj en mjuk glidning, eller en fokuserad rörelse som snabbt står still.
- **En glaslupp.** Förstora ett ställe medan resten av skärmen är kvar i bild.
  Luppen står still där du jobbar, eller följer muspekaren längs ett diagram eller en textrad.
  Den bryter ljuset som riktigt glas, och blir flytande när du vill att den ska tänjas.
  Välj storleken, så får varje ny zoomning utseendet du valde senast.
- **Skarp text på nära håll.** Text som du zoomar in på är skarp, både i förhandsvisningen och i exporten, och du behöver inte slå på något.
- **En muspekare som är värd att titta på.** Grip ritar om den från händelserna: mjuk, exakt genom varje klick, dold när den är stilla och med rörelseoskärpa.
  Varje klick sväller genom själva skärmen, och luppen och zoomningarna följer med.
  Eller välj en ljus våg, en mjuk cirkel eller en fokusring som låser sig vid klicket, och dessutom klickljud, en större storlek eller en cirkel som liknar en fingertopp.
- **Tangenttryckningar som tangenter i bild.** Kortkommandon syns som macOS-tangenter i din egen tangentbordslayout.
  Bokstäverna du skriver syns aldrig, och inte heller kortkommandon med en enda bokstav.
  Håll ner **⇧**, **⌥** eller **⌘** när du klickar, så visar videon det också.
  Tillåt System & App Protection Override så att Grip kan se dina tangenter: annars syns inga tangenter i bild, och skrivande ger ingen zoomning.
  Lösenordsfält förblir privata.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/captions-light.avif">
    <img src="../../../.github/readme/captions.avif" width="100%" alt="En checklista inför en lansering med rubriken Relay 2.0 launch: medan en röst berättar visar stora undertexter, ord för ord, ”Okay, launch day.”, ”Changelog, done.”, ”Demo video, done.” och ”Pricing page, done.”. Punkterna bockas av en efter en, och förloppsindikatorn fylls. Sedan kommer ”And…”, den sista punkten, Go live, bockas av, och statusen blir Live.">
  </picture>
</p>

<p align="center">
  <sub>Undertexter ord för ord bär berättelsen, även utan ljud.</sub>
</p>

- **Undertexter som skrivs på din Mac.** NVIDIA Parakeet v3 transkriberar 25 europeiska språk på din Mac, med tiden för varje ord.
  Klicka på **Transkribera** på redigerarens flik Undertexter, så syns de i förhandsvisningen och i MP4-filen.
  Välj en rad eller ett ord i taget, som tonar in eller glider in.
  Fliken Transkription transkriberar också, men slår inte på undertexterna: det gör **Visa undertexter** på fliken Undertexter.
  De 25 språken är bulgariska, danska, engelska, estniska, finska, franska, grekiska, italienska, kroatiska, lettiska, litauiska, maltesiska, nederländska, polska, portugisiska, rumänska, ryska, slovakiska, slovenska, spanska, svenska, tjeckiska, tyska, ukrainska och ungerska.
- **En röst som låter som i en studio.** DeepFilterNet3 dämpar bakgrundsljudet på din Mac, en de-esser mjukar upp vassa s-ljud, och en långsam nivåutjämning gör att det du säger tyst hörs ändå.
  Rösten spelas på -14 LUFS, som annan video på nätet, med en limiter så att inget sprakar.
- **En ren bild, om du vill.** Nya inspelningar visar skärmen kant till kant.
  Välj en bakgrundsbild, så lägger Grip till marginalen som får den att synas, och ångrar du en gång är båda borta.
  Rundade hörn och en mjuk skugga är ett reglage bort.

## Redigera video som ett dokument
<!-- en edit-a-video-like-a-doc e6ce922e2919 -->

<p align="center">
  <img src="../../../.github/readme/editor.webp" width="100%" alt="Grips redigerare: förhandsvisningen visar en glaslupp över knappen Create project med en undertext under, i transkriptionen är tre utfyllnadsord överstrukna, och på tidslinjen ligger en zoomning och en lupp ovanför klipp som är delade där utfyllnadsorden klipptes bort.">
</p>

- **Redigera i transkriptionen.** Markera ord och tryck på backsteg, så följer videon med.
  Grip hittar utfyllnadsord och långa pauser: ett klick markerar alla, och ett till klipper bort orden eller kortar pauserna.
  En paus som är längre än 1 s krymper till 0,5 s, om du inte klickade, tryckte på en tangent eller scrollade under den: då låter Grip den vara.
  Utfyllnadsord är ljud som ”öh” och ”ehm”, aldrig riktiga ord som ”typ”.
  Grip kan dem på 14 av de 25 språken: danska, engelska, franska, italienska, nederländska, polska, portugisiska, ryska, slovakiska, spanska, svenska, tjeckiska, tyska och ukrainska.
  Dubbelklicka på ett ord för att rätta det i undertexterna.
- **En tidslinje gjord för tangentbordet.** `C` klipper, `X` raderar och stänger luckan, `Z` lägger till en zoomning, och på `⌘K` finns alla kommandon.
  Kopiera, klistra in, duplicera, slå ihop klipp, återställ en trimning eller ta tillbaka det du har klippt bort.
  Zoomningar, kameralayouter och masker ligger på egna spår ovanför videon, och ett spår syns först när det finns något på det.
  Markera ett spår, så gäller klipp och raderingar bara det, medan de andra spåren är kvar som de är.
- **Klipp som du ser.** Varje klipp visar bilder av det som är i det.
  Dra ett klipp till ett nytt ställe, så följer zoomningarna och undertexterna med.
- **Trimma på bildrutan när.** Dra i kanten på ett klipp, så visar förhandsvisningen den bildrutan, och i en lupp trimmar du en bildruta i taget.
- **Beskär** inspelningen till den del som är viktig, så siktar zoomningarna innanför beskärningen.
  Under Beskär väljer du ett format, och sedan **Fyll** för att fylla det med inspelningen eller **Anpassa** för att få med hela.
- **Snabbt utan Kalle Anka-röst.** Vilket klipp som helst går från 0.25× till 8×, och tonhöjden är densamma.
- **Säg en rad igen med en voiceover.** Tryck på `V` och prata ovanpå videon från spelhuvudet, så är inspelningens mikrofon tyst under tiden, medan systemljudet spelas vidare.
  Den nya rösten förbättras på samma sätt, och undertexterna visar det du sa.
- **Eget ljud och egen muspekare i varje klipp.** Ställ in mikrofonen och systemljudet från tyst till 200 % var för sig, dölj muspekaren eller stäng av den mjuka rörelsen i ett enda klipp.
  Bakgrundsmusiken ligger under alltihop och loopar utan glapp.
- **Kameralayouter.** Bild-i-bild, helskärm, delad skärm eller dold, med mjuka övergångar.
  Delad skärm visar hela inspelningen i alla format.
  Med bild-i-bild eller dold kamera avgör formatet hur mycket av inspelningen som syns.
- **Masker.** Gör det som är känsligt oskarpt, pixla det, eller framhäv det som är viktigt.
  En mask syns i taget, och den ligger kvar på sitt ställe genom zoomningar.
  Den följer inte med när du scrollar: rör sig sidan kan det du har täckt glida fram.
  En mask täcker i videon du exporterar, och projektet har kvar det som ligger under.
- **Tryggt från början.** Den råa inspelningen ändras aldrig.
  Dina ändringar sparas automatiskt medan du jobbar, och alla går att ångra.

## Gör den till din
<!-- en make-it-yours 623d98ba0875 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/macbook-light.avif">
    <img src="../../../.github/readme/macbook.avif" width="100%" alt="En kalenderapp i en MacBook-ram på en bakgrundsbild av svart siden belyst från blått till orange: bilden zoomar in när en ny händelse dras ut, får namnet ”Design review”, Maya Chen som gäst och en salviagrön färg och sparas, och backar sedan ut till hela datorn med den nya händelsen i veckan.">
  </picture>
</p>

<p align="center">
  <sub>En MacBook-ram och en bakgrundsbild, tillagda efter inspelningen.</sub>
</p>

<p align="center">
  <img src="../../../.github/readme/wallpapers.webp" width="100%" alt="Ett rutnät med 28 av Grips bakgrundsbilder: ljusa vårdyner, varma dyner i solnedgång, veck i rosa och violett, starka färger på marinblått, veck i pärlemor, grått siden på svart och neon med sken, strimmor och ringar.">
</p>

- **166 bakgrundsbilder** i 7 samlingar: Vår, Solnedgång, Strålande, Energi, Skimrande, Midnatt och Neon.
  Var och en ritas live av GPU:n, så den är skarp i alla storlekar och format.
  Eller använd bakgrundsbilderna från macOS, en toning, en färg eller vilken bild som helst, med oskärpa om du vill.
  Lägg till en egen bild en gång, så väntar den på dig i alla projekt.
- **En kant** runt inspelningen, i valfri färg.
- **Enhetsramar** för MacBook, iPhone och iPad.
- **Alla format:** 16:9, 9:16, 4:5, 1:1 eller ett eget.
  Auto formar videon efter inspelningen, och ett brett format som 16:9 visar också hela inspelningen.
  Välj 1:1, 4:5 eller 9:16 i formatmenyn, så fyller en bred inspelning höjden: sidorna hamnar utanför, och bilden följer muspekaren.
  Av en inspelning i 16:10 syns ungefär 62 % av bredden i 1:1, 50 % i 4:5 och 35 % i 9:16.
  Vill du bestämma vilken del som syns öppnar du **Beskär**, väljer formatet där och sedan **Fyll**: delen du ramar in fyller formatet och står still.
  Välj **Anpassa** där, så får hela inspelningen plats i formatet, ovanpå bakgrunden, med zoomningar som fungerar som i en bred video.
  Då står det ”Anpassa till 9:16” i formatmenyn, och ett format som du väljer i den menyn fyller höjden igen.
- **Kamerans utseende:** cirkel, rundad eller kvadrat, spegelvänd eller inte.
  Du kan ta bort bakgrunden, låta bilden följa ansiktet och dölja kameran när du är tyst.
  Ge den färg med ett inbyggt filter eller din egen LUT i en `.cube`-fil.
- **Presets** sparar hela utseendet i en `.grippreset`-fil som du kan ta med dig, med bilder och **Anpassa**.

## Exportera och dela
<!-- en export-and-share 2ffaf67b4c94 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/formats-light.avif">
    <img src="../../../.github/readme/formats.avif" width="100%" alt="En inspelning av en chatt, exporterad på tre sätt och uppspelad sida vid sida: 16:9 för YouTube, 1:1 för LinkedIn och 9:16 för Reels. I alla tre följer bilden med när någon öppnar en tråd, svarar ”Safari + iOS look good. Ship it 🚀”, skickar svaret med ⌘↩︎ och reagerar med 🎉.">
  </picture>
</p>

<p align="center">
  <sub>En inspelning, tre format.
  De kvadratiska och stående följer muspekaren, och inspelningens sidor hamnar utanför.</sub>
</p>

- **MP4** i H.264 eller HEVC, från 720p till 4K i 30 eller 60 fps.
  Mediemotorn i din Mac kodar den med B-frames, direkt från GPU:n, så den får fler detaljer med samma filstorlek.
  Kvaliteten går från den största filen till den minsta: Studio, Sociala medier, Webb och Liten fil.
  Den börjar på Sociala medier.
  Välj en storleksgräns, 5, 10, 15 eller 20 MB, så ser Grip till att filen ryms under den.
- **GIF** med en färgpalett för varje scen, så att färgerna inte flimrar, och så många loopar du vill och samma storleksgränser.
- **Till en fil, urklipp eller en länk.** Exporter ställer sig i kö i bakgrunden medan du redigerar vidare, och många projekt går att exportera på en gång.
- **Undertexter** som SRT eller VTT, som stämmer genom varje klipp och varje ändrad hastighet.
- **Länkar** med kommentarer på exakt rätt sekund, privata länkar och antal visningar.
  Ett projekts första länk är öppen, även en som du skapar från det lilla kortet: alla som har den kan titta.
  Vill du börja med en privat väljer du **Privat länk** under **Dela** i redigeraren innan du skapar den.
  Efter det blir en ny videolänk lika privat som den nyaste som finns kvar i projektet, även från kortet, och från en agent som inte säger vilken sort den vill ha.
  En ny projektlänk går på samma sätt efter den nyaste projektlänken.
  Finns det ingen kvar, eller om uppladdningen till den nyaste länken misslyckades, går Grip efter det som kom sist: en länk du skapade eller ändrade, av vilken sort som helst, eller ett val under **Synlighet**.
  Så när du har raderat en privat länk kan nästa bli öppen: titta på **Synlighet** under **Dela** innan du skapar den.
  Gör du en länk privat får den en ny adress, och den gamla slutar fungera.
  Uppladdningar fortsätter när nätet har brutits eller Grip har startats om.
  Du kan dela hela projektet också, redo att redigeras: den andra personen öppnar det i Grip med en länk.
  Då följer den råa inspelningen med: det du har klippt bort, det som ligger under en oskärpa eller någon annan mask och varje tangent du tryckte på, utom i lösenordsfält.

## Privat från grunden
<!-- en private-by-design 068e677670e3 -->

Grip spelar in, redigerar, transkriberar och tar bort bakgrunden på din Mac.
För att spela in och redigera behöver du inget konto, och för att dela en länk loggar du in på bestboy.dev en enda gång.
Högerklicka på ikonen i menyraden för att logga in eller ut.
Det finns ingen inställning som stänger av delning: en video eller ett projekt laddas upp bara när du eller en agent delar det.
Ett projekt innehåller mer än det som syns i videon, så dela videon när den råa inspelningen ska stanna hos dig.
Grip delar användningsstatistik, till exempel att en inspelning eller en export blev klar, och aldrig det du spelar in.
Är du inloggad följer ditt konto med, och är du utloggad följer i stället ett slumpat ID med, gjort för den här installationen och aldrig kopplat till dig eller ditt konto.
Statistiken räknar också dagarna du använder Grip och stegen du når när du ställer in appen, varje steg en gång.
Det får du veta när du ställer in Grip, och du kan stänga av statistiken i Inställningar.
Då skickas en sista uppgift utan ID, och installationens ID raderas.
Med `DO_NOT_TRACK=1` skickar Grip ingen statistik alls, men letar fortfarande efter uppdateringar.
Kraschrapporter stannar på din disk.
Grip går ut på nätet för de här sakerna och inget annat:

- **Uppdateringar**, från `github.com`: en sökning när Grip öppnas och ungefär var 4:e timme, och sedan hämtningen.
  Med sökningen följer ett slumpat ID som gjordes för den här installationen, ett annat än det i statistiken.
- **Användningsstatistik**, till `bestboy.dev`: den som beskrivs här ovanför, tills du stänger av den.
- **Talmodellen**, från `huggingface.co`: ungefär 670 MB, en gång, när du eller en agent transkriberar en inspelning för första gången.
- **Ditt konto**, på `bestboy.dev`: när du loggar in eller ut, och varje gång du öppnar en inspelning i redigeraren medan du är inloggad.
- **Länkar**, på `bestboy.dev`: när du eller en agent laddar upp en video eller ett projekt, när du ändrar vem som får titta eller raderar en länk, och när du öppnar **Dela**, som hämtar antalet visningar och kommentarer.
  En uppladdning som bröts fortsätter nästa gång Grip öppnas.
- **Kommentarer på en länk**, på `bestboy.dev`: när en agent läser dem eller svarar.
- **Ett delat projekt**, från adressen i länken: när du öppnar den länken i Grip.
- **En sida som en agent spelar in**, på adressen som agenten ger: den laddas som i en webbläsare, med allt som finns på den.

Länkar du klickar på, som den här guiden i menyn Hjälp, öppnas i webbläsaren.

Grip bor i menyraden, och öppnas det vid inloggning startar det tyst där.
Uppdateringar hämtas i bakgrunden och installeras medan du är borta, aldrig under en inspelning eller en export.

## Kortkommandon
<!-- en shortcuts 59ca4d416da8 -->

| Var som helst | |
| --- | --- |
| **Ditt kortkommando** | Öppna väljaren, eller stoppa inspelningen (du väljer det när du ställer in Grip, eller i Inställningar) |
| **⌥⇧⌘P** | Pausa eller fortsätt |
| **⌥⇧⌘D** | Rita på skärmen medan du spelar in |
| **⌥⇧⌘⌫** | Radera inspelningen, efter att Grip har frågat |
| **⌥⌘.** | Starta eller stoppa promptern med stödanteckningar |

| I väljaren | |
| --- | --- |
| **↩︎** | Spela in området, fönstret eller skärmen; har du valt ett ritverktyg kopieras skärmdumpen |
| **Z** | Under nedräkningen: slå på eller av autozoom |
| **⌘C** | Kopiera skärmdumpen |
| **A R P T B** | Pil, rektangel, penna, text, pixling |
| **Z** (håll ner) | Medan du drar ut ett område: en glaslupp över det |
| **⇧** (håll ner) | I ett hörn: lika mycket luft på båda sidor |
| **Esc** | Stäng väljaren |

| När du presenterar | |
| --- | --- |
| **1** / **2** / **3** | Den frysta skärmen / en tom tavla / skärmen live |
| **A R P T B** / **E** | Pil, rektangel, penna, text, pixling / suddgummi |
| **V** | Pekare: på skärmen live får apparna musen och tangenterna, tills du klickar på ett verktyg i fältet |
| **⌘Z** | Ångra |
| **Ditt kortkommando** / **Esc** | Stäng presentationen / stäng den också, utom på skärmen live med pekaren |

| I redigeraren | |
| --- | --- |
| **Mellanslag** | Spela upp eller pausa |
| **C** eller **⌘B** | Klipp vid spelhuvudet |
| **Q** / **W** | Radera början av klippet, fram till spelhuvudet / slutet, från spelhuvudet |
| **S** eller håll ner **⌥** | Klippverktyg |
| **X** | Radera och stäng luckan |
| **Z** / **1**-**9**, **0** / **E** | Lägg till en zoomning / ställ in den från 1.5× till 6× / slå på eller av den |
| **B** | Lägg till en oskärpa |
| **L** / **M** | Lägg till en kameralayout / stäng av ljudet i ett klipp |
| **V** | Spela in en voiceover, och stoppa den |
| **← →** / **↑ ↓** | Flytta 0,5 s (1 s med **⇧**) / hoppa mellan klippunkter |
| **Home** / **End** | Gå till början / slutet |
| **⌘C** / **⌘V** / **⌘D** | Kopiera / klistra in vid spelhuvudet / duplicera |
| **⌘X** / **⌘A** | Klipp ut det markerade, för att klistra in det någon annanstans / markera allt |
| **⌘Z** / **⇧⌘Z** | Ångra / gör om |
| **⌘+** / **⌘-** / **⌘0** | Zooma in tidslinjen / zooma ut / visa hela |
| **⌘E** / **⇧⌘E** | Gör om den senaste exporten, eller öppna exportmenyn första gången / öppna menyn |
| **⌘C** / **⌘S** | En skärmdump: kopiera bilden / spara den på skrivbordet |
| **⌘O** / **⌘I** | Öppna ett projekt / importera en video |
| **⇧⌘R** | Visa projektet i Finder |
| **⌘,** | Öppna Inställningar |
| **⌘K** | Kommandomenyn: alla kommandon, och du kan söka bland dem |

| I fönstret Beskär | |
| --- | --- |
| **← → ↑ ↓** | Flytta beskärningen 1 px, eller 10 px med **⇧** |
| **⇧** / **⌥** (håll ner) | Medan du ändrar storleken: behåll formen / ändra från mitten |
| **↩︎** / **Esc** | Beskär / stäng utan att ändra något |

Styr Grip från Raycast, Genvägar eller ett skript med `grip://`-länkar:

```sh
open "grip://record?mode=area"   # opens the picker, and you start the recording; also display, window, device; no mode opens the last one
open "grip://stop"               # finishes the recording
open "grip://open?path=/Users/me/Movies/Demo.grip"
open "grip://open?url=https://bestboy.dev/v/x7Kq2mP9aB3c"   # a shared project
```

## Agenter
<!-- en agents d8ced593cb7e -->

Grip är en MCP-server: med Grips verktyg kan agentappar lista, klippa, snabba upp, zooma, texta, exportera och dela dina projekt.
Är projektet öppet i redigeraren landar ändringarna där medan du tittar på, som ett enda steg som du kan ångra.
En agent läser också kommentarerna som kollegor lämnar på en länk, var och en på sitt ögonblick och sitt ställe i videon, med bildrutan därifrån.
Den rättar det de bad om, svarar sedan i varje tråd och stänger den.
Inget verktyg raderar något, en export ersätter aldrig en fil, och en agent som behöver Grip startar det i menyraden.

Lägg till Grip i Claude Code:

```sh
claude mcp add --scope user grip -- /Applications/Grip.app/Contents/Resources/grip-mcp
```

För Claude Desktop lägger du till det i `~/Library/Application Support/Claude/claude_desktop_config.json`.
Grok Build (tidigare Cursor) tar samma JSON i `~/.cursor/mcp.json`, och Devin Desktop (tidigare Windsurf) i `~/.config/devin/mcp_config.json`:

```json
{
  "mcpServers": {
    "grip": { "command": "/Applications/Grip.app/Contents/Resources/grip-mcp" }
  }
}
```

Kommandot och JSON-koden finns i Inställningar, under Agenter, med knappar för att kopiera.

En agent som har ändrat en webbapp kan spela in ändringen utan att någon sitter vid tangentbordet.
`record_demo` öppnar sidan där ingen ser den och klickar, pekar, skriver, trycker på tangenter, scrollar och väntar, med en muspekare som rör sig som om en hand styrde den.
Resultatet är ett vanligt Grip-projekt med mjuk muspekare, klickeffekter och autozoom om du har den på i Inställningar, plus en MP4, en GIF, en bildruta från varje steg och en länk om du ber om det.
Hur långt in den zoomar beror på styrkan du har valt och på sidans storlek.
I standardstorleken, 1440 × 900, och utan preset visar Lätt, styrkan som är vald från början, din demo i helbild, utan zoomning.
Lagom zoomar in till 1.3×, och Nära till 1.65×.
Med `say` får ett steg ett namn, som blir ett kapitel på länken.
Får agenten länken till en tidigare demo blir den nya videon nästa version av den, så pull requesten eller chatten som har länken visar rättningen utan ett nytt inlägg.
Filerna hamnar i mappen du senast exporterade till, eller på skrivbordet om du inte har exporterat något än.
Ingen storleksgräns gäller för dem, eller för någon annan export som en agent gör, så GIF:en av en lång demo kan bli större än 10 MB.
Det behövs ingen behörighet för Skärm- och systemljudsinspelning, och när ett steg misslyckas får agenten veta vilket och varför, och inget sparas.

Alla verktyg går också att köra från ett shell, för skript och för agenter utan MCP:

```sh
grip=/Applications/Grip.app/Contents/Resources/grip
$grip                                  # list the tools
$grip list_projects
$grip record_demo '{"url": "http://localhost:5173", "steps": [
  {"type": "Ship it", "into": "#task", "say": "Add a task"},
  {"click": "text=Add task"},
  {"wait": "text=\"Ship it\""}]}'
```

Kommandot skriver ut svaret och dess data som JSON, sparar bilder i en tillfällig mapp och skriver ut deras sökvägar, och avslutas med en annan kod än noll när anropet misslyckas.

En export, en delning, en transkription eller en demo som tar mer än 45 s svarar då, med läget `running`, medan jobbet fortsätter.
`export_status` med ID:t du får väntar på resten, och för en transkription anropar du `transcribe_project` igen.

## Under huven
<!-- en under-the-hood d93892bb5a14 -->

Grip bygger på tre regler, och därför kan skärminspelarnas vanliga buggar inte uppstå.

- **Råa källor, separata spår.** Skärmen utan muspekare, kameran, mikrofonen, systemljudet och strömmen av händelser från mus och tangentbord.
  Muspekaren ritas om från händelserna, och det är därför den går att göra mjukare eller dölja, och därför klickeffekterna finns.
- **En enda tidskarta.** Varje zoomning, varje ord i undertexterna och varje tangenttryckning lever i källtid och hamnar i videon genom en gemensam karta över klipp och ändrade hastigheter.
  Undertexter och ljud är i takt även efter hundratals klipp.
- **Ren rendering.** Bildrutan vid tiden *t* är en funktion av projektet och *t*.
  Förhandsvisningen och exporten delar en WebGPU-renderare och en ljudgraf, så exporten stämmer med förhandsvisningen bildruta för bildruta.

Det här är Grip byggt av: Electron och Svelte 5 för appen, ett tillägg i Rust (napi-rs, objc2) för ScreenCaptureKit, AVFoundation, händelser från CoreGraphics, Vision och kodning med VideoToolbox, en WebGPU-kompositor vars bildrutor når VideoToolbox utan att lämna GPU:n, WebCodecs för avkodning och [mediabunny](https://github.com/Vanilagy/mediabunny) för muxning.

## Bygg från källkoden
<!-- en build-from-source ad9e88e41a76 -->

Du behöver macOS 15 eller senare på Apple silicon, Node 24, Rust och Xcodes kommandoradsverktyg.

```sh
git clone https://github.com/bestboystudio/grip && cd grip
npm ci
npm run build:native   # the Rust addon
npm run dev            # the app, with hot reload
```

Hinner du inte spela in något? Skapa ett demoprojekt på 24 sekunder (kräver `ffmpeg`) och öppna det:

```sh
npx electron scripts/fixture/make.ts
npm run dev -- --open ".context/fixtures/Demo #1 ✨ café.grip"
```

Kör testerna med `npm test`, `npm run check` och `cd native && cargo test`.
