# Vodič za Grip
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
  <a href="guide.md">🇭🇷&nbsp;Hrvatski</a> ·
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
  <sub>Ovu smo stranicu preveli automatski. Nešto zvuči čudno? <a href="https://github.com/bestboystudio/grip/issues/new?template=translation.yml&language=hr&where=guide">Javi nam</a></sub>
</p>
<!-- /languages -->

Sve što Grip radi, u jednoj datoteci: slike i snimke, prezentiranje, automatsko dotjerivanje, uređivač, izgled, izvoz, privatnost, prečaci, agenti, kako radi i kako ga buildati.
Kraća verzija je [README](README.md).

## Slike i snimke jednim prečacem
<!-- en capture-in-one-keystroke 1779d456f672 -->

Pritisni svoj prečac, može i macOS-ov za slike zaslona, ili klikni ikonu u traci s izbornicima.
Zaslon se zamrzne ispod Gripova nadsloja, u načinu rada od prošlog puta.
Povuci područje ili klikni na zadnje: njegov je obris još tu.
Kopiraj ga ili snimi, a prije kopiranja crtaj ravno po zamrznutom zaslonu.

Grip čeka u traci s izbornicima, pa se nadsloj pojavi **8 ms** nakon tvog prečaca.
To je 12 puta brže od najbržeg treptaja (oko 100 ms) i 2 puta brže od jednog zamaha kolibrićevih krila (oko 20 ms), a u jedan otkucaj srca u mirovanju (oko 0,8 s) stane stotinu puta.
Zamrznuta slika stiže oko 100 ms kasnije: toliko macOS-u treba da preda sliku zaslona.

<p align="center">
  <img src="../../../.github/readme/capture.webp" width="100%" alt="Gripov nadsloj na zamrznutom zaslonu: odabrano područje web aplikacije s crvenim pravokutnikom oko polja Project name, crvenom strelicom i natpisom „Name it, then create” koji pokazuje na gumb Create project, žutom crtom olovke ispod naslova i dva pikselizirana naziva projekata. Uz područje je traka s alatima (strelica, pravokutnik, olovka, tekst, pikselizacija i šest boja), a ispod njega traka s gumbom Copy ⌘C.">
</p>

<p align="center">
  <sub>Jedan prečac, par crteža, a ⌘C stavi sliku u memorijski pretinac.</sub>
</p>

- **Snimi ga.** Pritisni **↩︎** za odbrojavanje 3-2-1, pa snimaj.
  Odbrojavanje pokazuje je li automatski zum uključen, a **Z** to mijenja.
  Gumb za izvor bira cijeli zaslon, jedan prozor, područje ili iPhone i iPad preko USB-a te pokazuje tvoj zadnji izbor.
  Neka iPhone ili iPad cijelu snimku ostane u istom položaju: ako se usput okrene, od tog trenutka slika ide postrance.
  Kamera, mikrofon i zvuk sustava uz njega imaju svaki svoju ikonu.
  Zvuk sustava je sve što puštaju druge aplikacije, pa su u njemu i glasovi s poziva.
- **Ili ga uslikaj.** **⌘C** odmah kopira područje, a **Spremi na radnu površinu** u prozorčiću koji slijedi čuva ga kao datoteku.
  Kad biraš zaslon ili prozor, **⌘C** kopira njega; prozor izlazi sam, s prozirnim kutovima.
  Kopirana ili spremljena odavde, slika zaslona zadržava boje Display P3 koje koristi macOS.
  Videi izlaze u sRGB, kao i slika zaslona koju dotjeraš u uređivaču.
- **Prvo crtaj po slici.** Strelica, pravokutnik, olovka i tekst u šest boja te pikselizacija, svaki alat na svojoj tipki (**A R P T B**).
  Olovka crta glatke poteze koji se stanjuju s brzinom ili s pritiskom stylusa.
  Povuci točku na sredini strelice da je saviješ.
  Povuci bilo koji pravokutnik, tekst ili pikselizirani dio da ga pomakneš, a poništavanje pokriva svaki potez.
  Kad odabereš alat, i **↩︎** kopira sliku zaslona: crteži odavde ne ulaze u snimku.
- **Točna veličina.** Povuci ručke, upiši veličinu, zaključaj 16:9, 4:3, 1:1 ili 9:16, ili prozoru daj gotovu veličinu.
  Veličina područja je u pikselima.
  Gotove veličine prozora su u točkama: 1280 × 720 na Retina zaslonu izađe kao 2560 × 1440 piksela.
  Da promijeni veličinu prozora, Gripu treba System & App Protection Override (Pristupačnost prije macOS 27).
  Na macOS 27.0 do 27.2 to se dopuštenje zove Upravljanje uređajem i pristup podacima.
  Dok određuješ veličinu, crte dijele područje na trećine.
  Plave crte mjere u pikselima razmak od strana koje povlačiš do onoga što je na zaslonu, a **Shift** na kutu izjednačava obje strane.
  Drži **Z** i dobiješ stakleno povećalo nad pikselima koje ciljaš.
  Gurni područje u rub zaslona i zaslon se odmakne, pa prozor uz rub na slici zaslona dobije marginu.
- **Alatna traka koja te nađe.** Prati pokazivač na zaslon na kojem radiš, a kad pokažeš na gumb, ispiše njegov naziv i tipku ako je ima.

### Dok snimaš
<!-- en while-you-record 3521b5cb3141 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/ink-light.avif">
    <img src="../../../.github/readme/ink.avif" width="100%" alt="Skica landing stranice na tapeti od crne svile osvijetljene od plave do narančaste: nakon što se ⌥⇧⌘D pojavi kao tipke na zaslonu, crveni potez zaokruži naslov „Get paid in days, not weeks.”, strelica se spusti do gumba Start free trial, a crta podvuče cijenu od $24. Slika se odmakne na cijelu stranicu i potezi izblijede.">
  </picture>
</p>

<p align="center">
  <sub>Dok snimaš, crtaj po zaslonu s ⌥⇧⌘D.
  Potezi sami izblijede.</sub>
</p>

- **Kamera, mikrofon i zvuk sustava po istom satu**, pa usne i zvuk satima ostaju usklađeni.
- **Kružić s kamerom** odmah ispod kamere, pa gledaš u objektiv.
  Izblijedi kad pokažeš na njega, možeš ga povući kamo god želiš i ne ulazi u video: mjesto kamere u videu biraš pri montaži.
- **Crtaj po zaslonu** s **⌥⇧⌘D**.
  Potezi na zaslonu blijede isto kao što će u videu.
- **Bilješke govornika** u prompteru koji se skrola i vidiš ga samo ti.
- **Grip ne ulazi u kadar.** Njegovi se prozori nikad ne vide na snimci, a možeš sakriti i ikone na radnoj površini.
  Kad imaš više zaslona, kontrole se otvore tamo gdje je bila alatna traka i ondje ostaju kamo god miš ode.
- **Pauziraj, nastavi ili obriši** snimku iz kontrola snimanja, iz trake s izbornicima ili prečacem.
  **Ispočetka** je gumb među kontrolama.
  I snimanje ispočetka i brisanje pitaju prije nego što izgubiš snimku.
- **Upozorenja na vrijeme.** Grip ti javi kad mikrofon utihne ili se odspoji, prije nego što snimka propadne.

### Prezentiraj na pozivu
<!-- en present-on-a-call 6384687dd0f2 -->

<p align="center">
  <img src="../../../.github/readme/present.webp" width="100%" alt="Grip prezentira na dijeljenom zaslonu: zamrznuta nadzorna ploča s prihodima ispod trake za prezentaciju, na kojoj su gumb Capture, pozadine Frozen, Blank i Live, alati za crtanje s odabranom olovkom, šest boja, poništavanje i brisanje. Crveni potez zaokružuje skok na grafu rasta MRR-a, crvena strelica pokazuje na njega od riječi „Launch day”, a žuta crta podvlači MRR od $84,210.">
</p>

<p align="center">
  <sub>Prezentiranje na pozivu: zaslon se zamrzne, a olovka je spremna.</sub>
</p>

Podijeli zaslon, pritisni svoj prečac i klikni **Prezentiraj** u alatnoj traci.
Zaslon pod pokazivačem se zamrzne i olovka je spremna, pa odmah crtaš za one koji gledaju.

- **Tri pozadine.** Crtaj po zaslonu kakav je bio (**1**), po praznoj ploči (**2**) ili po zaslonu uživo (**3**).
  Svaka čuva svoj crtež i svoje poništavanje, a jedna se pretapa u drugu.
  Kad se sa zaslona uživo vratiš na zamrznuti, Grip zamrzne zaslon kakav je sada, bez ičega nacrtanog na njemu.
- **Alati kao na slikama zaslona.** Strelica, pravokutnik, olovka i tekst u šest boja te pikselizacija (**A R P T B**), uz gumicu (**E**) koja briše svaki oblik preko kojeg prijeđeš.
  Pikselizaciji trebaju pikseli ispod nje, pa radi na zamrznutom zaslonu.
  **Obriši sve** uklanja sve odjednom, a poništavanje to vrati.
- **Zaslon uživo ostaje tvoj.** Potezi ondje sami izblijede nakon nekoliko sekundi, kao i potezi na snimci.
  Odaberi pokazivač (**V**) i miš i tipke opet idu tvojim aplikacijama, ispod trake.
  Pritisneš li tada **P**, dobit će ga aplikacija, pa za ponovno crtanje klikni olovku na traci.
- **Traka koju možeš pomaknuti.** Povuci je za ručku na lijevom kraju.
  Svaki zaslon pamti gdje stoji, a ako je spustiš blizu prvotnog mjesta, vrati se na njega.
- **Natrag na slike i snimke.** **Uhvati** na traci otvara alatnu traku, a tvoj prečac ili gumb za zatvaranje na traci zatvara prezentaciju.
  Zatvara je i **Esc**, osim na zaslonu uživo s pokazivačem: tada tu tipku dobiva tvoja aplikacija, pa najprije odaberi alat na traci.

Kad druga aplikacija dijeli tvoj zaslon, gumb **Prezentiraj** na alatnoj traci kaže „Dijeliš zaslon”.
Grip nikad ne počne prezentaciju sam od sebe: otvaraš je ti, pa odluka je tvoja.
Gripovi prozori ne ulaze u tvoje snimke, ali prezentacija je tu da se vidi, pa je aplikacija koja dijeli zaslon prikazuje.

### Pa podijeli, ne prekidajući posao
<!-- en then-share-it-before-you-leave-the-flow 2f784d36f712 -->

Svako snimanje završi malim prozorčićem sa snimkom:

- **Kopiraj** MP4 manji od 20 MB, spreman za lijepljenje.
  Da stane, dulja snimka prijeđe na 30 fps, a zatim i na manju sliku.
  Nakon otprilike 11 minuta široka snimka više ne može stati i Grip to kaže: skrati je ili je izvezi bez ograničenja veličine.
- **GIF** manji od 10 MB, po mjeri za README i issueove na GitHubu.
- **Link** na stranicu za dijeljenje koji radi i prije nego što prijenos završi.
- **Uredi** otvara cijeli uređivač.

Kad **Kopiraj** ili **GIF** naprave datoteku, povuci pregled u drugu aplikaciju i spusti ga ondje.
Sliku zaslona povučeš odmah.
**Nedavno** u traci s izbornicima ponovno otvara zadnjih stotinu slika zaslona i snimaka te nedavne projekte, s minijaturama razvrstanima pod datumima.

I prozorčić sa slikom ima **Uredi**, da je dotjeraš za objavu.
Otvara sliku zaslona u uređivaču, u izgledu s kojim počinju nove snimke.
Odaberi preset, tapetu, marginu, kutove, sjenu i oblik: 16:9, 4:5, 1:1 ili 9:16.
„Automatski” i 16:9 prikazuju cijelu široku sliku zaslona, a u ostala tri oblika njezine strane ispadnu, osim ako u **Obreži** odabereš **Uklopi**.
Ondje dodaj još strelica, pravokutnika i teksta te pomakni one iz nadsloja.
**⌘C** kopira sliku, a **⌘S** sprema je na radnu površinu, u njezinoj izvornoj veličini, do 8000 px po duljoj strani.
Isto radi i kad bilo koji PNG povučeš na Grip.

## Dotjerano od prve
<!-- en polished-by-default 04945d09c95c -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/loupe-light.avif">
    <img src="../../../.github/readme/loupe.avif" width="100%" alt="Nadzorna ploča s prihodima na tapeti od crne svile osvijetljene od plave do narančaste: stakleno povećalo prati kursor duž grafa rasta MRR-a i uveća iznos za svaki dan, zatim klizne gore do brojki Net new MRR i MRR, pa uveća gumb Export CSV dok se mijenja u Exported.">
  </picture>
</p>

<p align="center">
  <sub>Stakleno povećalo uveća jedno mjesto, a ostatak nadzorne ploče ostaje u kadru.</sub>
</p>

- **Automatski zum.** Uključi ga u Postavkama, pa klikovi i tipkanje postanu zumovi.
  Dok ga ne uključiš, isključen je: snimka se reproducira onako kako je snimljena.
  Odaberi stil: kamera se približi onome na čemu radiš, stakleno povećalo to uveća dok slika miruje, ili oboje.
  U stilu s kamerom slika unutar zuma miruje, a jedan usamljen klik ne dobiva zum.
  Jačinu, „Blaga”, „Srednja” ili „Jaka”, biraj prema tome koliko velik tekst treba biti u videu.
  Grip dubinu računa iz veličine zaslona koji snimaš, za tekst od 13 pt, uobičajenu veličinu na Macu.
  Gdje se to već dobro čita, kao često u malom prozoru, zuma nema.
  Grip ne mjeri tekst u tvojoj aplikaciji, pa gdje je tvoj manji, u uređivaču pritisni `Z` i dodaj zum.
  Svaki zum je obična stavka na vremenskoj liniji koju možeš pomaknuti, vremenski prilagoditi ili isključiti.
  Odaberi „Glatku” animaciju, koja klizi, ili „Hitru”, koja se brzo smiri.
- **Stakleno povećalo.** Uveća jedno mjesto, a ostatak zaslona ostaje u kadru.
  Stoji mirno nad onim na čemu radiš ili prati kursor duž grafa ili retka teksta.
  Lomi svjetlo kao pravo staklo, a kad želiš da se rasteže, postane tekuće.
  Odaberi mu veličinu, a svaki zum koji dodaš zadrži zadnji odabrani izgled.
- **Oštar tekst izbliza.** Tekst na koji zumiraš ostaje oštar, u pregledu i u izvozu, a ništa ne moraš uključivati.
- **Kursor koji je užitak gledati.** Iznova nacrtan iz događaja: zaglađen, prolazi točno kroz svaki klik, skriva se kad miruje i ima zamućenje pokreta.
  Svaki klik zapulsira samim zaslonom, a povećalo i zumovi to prenose.
  Ili odaberi svijetli val, meki krug ili prsten za fokus koji se zakači za klik, uz zvukove klika, veći kursor ili krug poput dodira.
- **Tipke na zaslonu.** Prečaci se pojavljuju kao macOS tipke, u tvom rasporedu tipkovnice.
  Slova koja tipkaš nikad se ne vide, kao ni prečaci od jednog slova.
  Drži **⇧**, **⌥** ili **⌘** dok klikaš i video pokaže i to.
  Dozvoli System & App Protection Override da Grip čuje tvoje tipke: bez toga nema tipki na zaslonu, a tipkanje ne donosi zum.
  Polja za lozinku ostaju privatna.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/captions-light.avif">
    <img src="../../../.github/readme/captions.avif" width="100%" alt="Popis stvari za lansiranje s naslovom Relay 2.0 launch: dok glas pripovijeda, veliki titlovi riječ po riječ ispisuju „Okay, launch day.”, „Changelog, done.”, „Demo video, done.” i „Pricing page, done.”, stavke se jedna po jedna označavaju kvačicom i traka napretka se puni, a zatim se ispiše „And…” prije nego što se označi i zadnja stavka, Go live, a status prijeđe u Live.">
  </picture>
</p>

<p align="center">
  <sub>Titlovi riječ po riječ prenose priču i bez zvuka.</sub>
</p>

- **Titlovi nastaju na tvom Macu.** NVIDIA Parakeet v3 transkribira 25 europskih jezika na samom uređaju i zna vrijeme svake riječi.
  U kartici Titlovi pritisni **Transkribiraj** i titlovi se pokažu u pregledu i u MP4-u.
  Biraj redak po redak ili riječ po riječ, s postupnim pojavljivanjem ili uklizavanjem.
  Transkribira i kartica Transkript, ali ne uključuje titlove: to radi **Prikaži titlove** u kartici Titlovi.
  Tih 25 jezika su bugarski, hrvatski, češki, danski, nizozemski, engleski, estonski, finski, francuski, njemački, grčki, mađarski, talijanski, latvijski, litavski, malteški, poljski, portugalski, rumunjski, ruski, slovački, slovenski, španjolski, švedski i ukrajinski.
- **Glas kao iz studija.** DeepFilterNet3 na tvom Macu stišava pozadinsku buku, de-esser ublažava oštro „s”, a spora automatika za glasnoću pazi da se tihe rečenice čuju.
  Glas ti svira na -14 LUFS, kao videi na internetu, uz limiter da ništa ne krči.
- **Čist kadar, a odluka je tvoja.** Nove snimke prikazuju zaslon od ruba do ruba.
  Odaberi tapetu i Grip doda marginu da se vidi, a jedno poništavanje vrati oboje.
  Do zaobljenih kutova i meke sjene dijeli te jedan klizač.

## Uređuj video kao dokument
<!-- en edit-a-video-like-a-doc e6ce922e2919 -->

<p align="center">
  <img src="../../../.github/readme/editor.webp" width="100%" alt="Gripov uređivač: u pregledu je stakleno povećalo iznad gumba Create project s titlom ispod, u panelu s transkriptom prekrižene su tri poštapalice, a na vremenskoj liniji stoje zum i povećalo iznad klipova razdvojenih na mjestima gdje su poštapalice izrezane.">
</p>

- **Montaža preko transkripta.** Odaberi riječi i pritisni Delete, a s njima nestane i taj dio videa.
  Grip pronalazi poštapalice i duge pauze: jedan klik ih sve označi, a drugi izreže poštapalice ili skrati pauze.
  Pauza dulja od 1 s skrati se na 0,5 s, osim ako u njoj ima klik, pritisak tipke ili skrolanje: tada je Grip ne dira.
  Poštapalice su glasovi kao što su „um” i „uh”, a nikad prave riječi kao engleska „like”.
  Grip ih prepoznaje na 14 od tih 25 jezika: češkom, danskom, nizozemskom, engleskom, francuskom, njemačkom, talijanskom, poljskom, portugalskom, ruskom, slovačkom, španjolskom, švedskom i ukrajinskom.
  Hrvatskog među njima nema, pa hrvatske poštapalice izrežeš ručno u transkriptu.
  Dvaput klikni riječ da joj ispraviš titl.
- **Vremenska linija za tipkovnicu.** `C` reže, `X` briše bez rupe, `Z` dodaje zum, a `⌘K` otvara svaku radnju.
  Kopiraj, lijepi, dupliciraj i spajaj klipove, resetiraj skraćivanje ili vrati bilo što izrezano.
  Zumovi, rasporedi kamere i maske stoje u trakama iznad videa, a pojedina se traka pojavi kad u njoj nešto bude.
  Odaberi traku i rezovi i brisanja vrijede samo za nju, a ostale ostaju kakve jesu.
- **Klipovi koji se vide.** Svaki klip sličicama pokazuje što je u njemu.
  Povuci klip na novo mjesto i njegovi zumovi i titlovi idu s njim.
- **Skraćivanje do sličice.** Povuci rub klipa i pregled pokaže tu sličicu, a u povećalu za skraćivanje pomičeš se sličicu po sličicu.
- **Obreži** snimku na dio koji je važan, a zumovi ciljaju unutar obrezanog dijela.
  U **Obreži** odaberi oblik, pa **Ispuni** da ga snimka ispuni ili **Uklopi** da cijela stane unutra.
- **Brzina bez glasa kao iz crtića.** Svaki klip od 0.25× do 8×, uz rastezanje vremena koje čuva visinu glasa.
- **Presnimi rečenicu naracijom.** Pritisni `V` i govori preko videa od kliznika reprodukcije: mikrofon sa snimke ispod toga je utišan, a zvuk sustava svira dalje.
  Novi glas prolazi kroz isto poboljšanje, a titlovi pokazuju što kažeš.
- **Zvuk i kursor po klipu.** Mikrofon i zvuk sustava postavi svaki od isključenog do 200%, sakrij kursor ili mu za jedan klip isključi glatko klizanje.
  Glazbena podloga leži ispod miksa i ponavlja se bez prekida.
- **Rasporedi kamere.** Slika u slici, cijeli zaslon, podijeljeni zaslon ili skrivena, uz animirane prijelaze.
  Podijeljeni zaslon u svakom formatu pokazuje cijelu snimku.
  Uz sliku u slici ili skrivenu kameru format odlučuje koliko se snimke vidi.
- **Maske.** Zamagli ili pikseliziraj sve osjetljivo ili istakni ono što je važno.
  U svakom trenutku vidi se jedna maska i ostaje na svom mjestu kroz zumove.
  Ne prati skrolanje: kad se stranica pomakne, ono što je bilo pokriveno može iskliznuti ispod maske.
  Maska pokriva video koji izvezeš, a projekt čuva ono što je ispod nje.
- **Sigurno samo od sebe.** Sirova snimka nikad se ne mijenja.
  Izmjene se spremaju usput, a poništavanje pokriva svaku.

## Po svom ukusu
<!-- en make-it-yours 623d98ba0875 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/macbook-light.avif">
    <img src="../../../.github/readme/macbook.avif" width="100%" alt="Aplikacija s kalendarom u okviru MacBooka na tapeti od crne svile osvijetljene od plave do narančaste: slika se približi dok nastaje novi događaj s naslovom „Design review”, bojom kadulje i Mayom Chen među gostima, a nakon spremanja odmakne se do cijelog laptopa s tim događajem u tjednu.">
  </picture>
</p>

<p align="center">
  <sub>Okvir MacBooka i tapeta, dodani nakon snimanja.</sub>
</p>

<p align="center">
  <img src="../../../.github/readme/wallpapers.webp" width="100%" alt="Mreža od 28 Gripovih tapeta: svijetle proljetne dine, tople dine u zalasku sunca, ružičasti i ljubičasti nabori, vatrene boje na tamnoplavoj, biserni nabori, siva svila na crnoj te neonski sjajevi, tragovi i prstenovi.">
</p>

- **166 tapeta** u 7 zbirki: Proljeće, Zalazak sunca, Blistavo, Energija, Sedef, Ponoć i Neon.
  Svaku GPU crta uživo, pa je oštra u svakoj veličini i formatu.
  Ili uzmi svoje macOS tapete, gradijent, boju ili bilo koju sliku, uz zamagljenje po želji.
  Dodaj svoju sliku jednom i čeka te u svakom projektu.
- **Obrub** oko snimke, u bilo kojoj boji.
- **Okviri uređaja** za MacBook, iPhone i iPad.
- **Svaki format:** 16:9, 9:16, 4:5, 1:1 ili vlastiti.
  „Automatski” oblikuje video prema snimci, a i široki format kao 16:9 prikazuje cijelu snimku.
  Odaberi 1:1, 4:5 ili 9:16 u izborniku formata i široka snimka ispuni visinu: njezine strane ispadnu iz slike, a kadar prati kursor.
  Od snimke 16:10 u 1:1 vidi se otprilike 62% širine, u 4:5 50%, a u 9:16 35%.
  Da odabereš koji se dio vidi, otvori **Obreži**, ondje odaberi oblik pa **Ispuni**: dio koji uokviriš ispuni oblik i ondje ostaje.
  Odaberi ondje **Uklopi** i cijela snimka sjedne unutar oblika, preko pozadine, a zumovi rade kao u širokom videu.
  Izbornik formata tada pokazuje „Uklopi u 9:16”, a format koji odabereš u tom izborniku opet ispunjava visinu.
- **Stilovi kamere:** krug, zaobljeni kutovi ili kvadrat, zrcaljeno ili ne, uz uklanjanje pozadine, praćenje lica i skrivanje kad šutiš.
  Boje joj podesi ugrađenim izgledom ili svojim `.cube` LUT-om.
- **Preseti** spremaju cijeli izgled u prenosivu datoteku `.grippreset`, sa slikama i opcijom **Uklopi**.

## Izvoz i dijeljenje
<!-- en export-and-share 2ffaf67b4c94 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/formats-light.avif">
    <img src="../../../.github/readme/formats.avif" width="100%" alt="Jedna snimka chata izvezena na tri načina i puštena usporedno: 16:9 za YouTube, 1:1 za LinkedIn i 9:16 za Reels. Na svakoj slika ostaje na poslu dok korisnik otvara thread, odgovara „Safari + iOS look good. Ship it 🚀”, šalje s ⌘↩︎ i reagira s 🎉.">
  </picture>
</p>

<p align="center">
  <sub>Jedna snimka, tri formata.
  Kvadratni i visoki prate kursor, a strane snimke ostaju izvan kadra.</sub>
</p>

- **MP4** u H.264 ili HEVC, od 720p do 4K pri 30 ili 60 fps.
  Medijski sklop tvog Maca kodira ga s B-sličicama ravno s GPU-a, pa pri istoj veličini čuva više detalja.
  Kvaliteta ide od najveće datoteke do najmanje: „Studio”, „Društvene mreže”, „Web” i „Mala datoteka”.
  Na početku su odabrane „Društvene mreže”.
  Odaberi ograničenje veličine, 5, 10, 15 ili 20 MB, i Grip smjesti datoteku ispod njega.
- **GIF** s paletom za svaku scenu, da boje ne trepere, uz broj ponavljanja i ista ograničenja veličine.
- **U datoteku, u memorijski pretinac ili na link.** Izvozi čekaju na red u pozadini dok montiraš dalje, a skupni izvoz odjednom izrađuje više projekata.
- **Titlovi** kao SRT ili VTT, usklađeni kroz svaki rez i svaku promjenu brzine.
- **Linkovi za dijeljenje** s komentarima vezanim za vrijeme, privatni linkovi i broj gledanja.
  Prvi link projekta javan je, i onaj napravljen iz prozorčića sa snimkom: gleda ga svatko tko ga ima.
  Želiš li odmah privatni, prije nego što ga napraviš odaberi **Privatni link** pod **Podijeli** u uređivaču.
  Nakon toga novi link na video dobije istu privatnost kao najnoviji koji projekt još ima, bio on iz prozorčića ili od agenta koji ne kaže kakav treba biti.
  Novi link na projekt na isti se način ravna prema najnovijem linku na projekt.
  Ako nijedan nije ostao ili prijenos najnovijeg nije uspio, Grip se ravna prema onome što je bilo zadnje: napravljeni ili promijenjeni link, bilo koje vrste, ili izbor pod **Vidljivost**.
  Zato nakon brisanja privatnog linka sljedeći može biti javan: prije nego što ga napraviš, pogledaj **Vidljivost** pod **Podijeli**.
  Kad link postane privatan, dobije novu adresu, a stara prestane raditi.
  Prijenosi se nastavljaju nakon prekida veze ili restarta.
  Podijeli i cijeli projekt za montažu: druga ga strana otvara u Gripu jednim linkom.
  S njim dobiva i sirovu snimku: ono što je izrezano, ono pod zamagljenjem ili drugom maskom i svaku pritisnutu tipku, osim u poljima za lozinku.

## Privatno od temelja
<!-- en private-by-design 068e677670e3 -->

Snimanje, montaža, transkripcija i uklanjanje pozadine odvijaju se na tvom Macu.
Za snimanje i montažu ne treba račun, a za dijeljenje linka jednom se prijaviš na bestboy.dev.
Desnim klikom na ikonu u traci s izbornicima prijaviš se ili odjaviš.
Nijedna postavka ne isključuje dijeljenje: video ili projekt odlazi na internet samo kad ga podijeliš ti ili agent.
U projektu ima više nego što se vidi u videu, pa kad sirova snimka treba ostati kod tebe, podijeli video.
Grip šalje statistiku upotrebe, primjerice o dovršenoj snimci ili izvozu, a nikad ono što snimaš.
Uz prijavu statistika nosi tvoj račun, a bez prijave nasumični ID napravljen za ovu instalaciju, koji se nikad ne povezuje s tobom ni s tvojim računom.
Broji i dane u kojima koristiš Grip te korake postavljanja do kojih dođeš, svaki korak jednom.
To piše i pri prvom postavljanju, a statistiku možeš isključiti u Postavkama: tada Grip pošalje još jednu zadnju, bez ID-a, i obriše ID instalacije.
Uz postavljen `DO_NOT_TRACK=1` Grip ne šalje nikakvu statistiku, ali i dalje provjerava ažuriranja.
Izvještaji o rušenju ostaju na tvom disku.
Grip se na internet spaja samo radi ovoga i ničeg drugog:

- **Ažuriranja**, s `github.com`: provjera kad se Grip otvori i otprilike svaka 4 sata, a zatim preuzimanje.
  Provjera nosi nasumični ID napravljen za ovu instalaciju, odvojen od onog u statistici.
- **Statistika upotrebe**, na `bestboy.dev`: ona opisana gore, dok je ne isključiš.
- **Model za govor**, s `huggingface.co`: oko 670 MB, jednom, kad ti ili agent prvi put transkribirate snimku.
- **Tvoj račun**, na `bestboy.dev`: pri prijavi i odjavi, a uz prijavu i svaki put kad otvoriš snimku u uređivaču.
- **Linkovi za dijeljenje**, na `bestboy.dev`: kad ti ili agent prenesete video ili projekt, kad promijeniš tko smije gledati ili obrišeš link i kad otvoriš **Podijeli**, gdje Grip čita broj gledanja i komentara.
  Prekinuti prijenos nastavlja se kad se Grip sljedeći put otvori.
- **Komentari na linku**, na `bestboy.dev`: kad ih agent čita ili na njih odgovara.
- **Podijeljeni projekt**, s adrese u njegovu linku: kad taj link otvoriš u Gripu.
- **Stranica koju agent snima**, na adresi koju agent zada: učitava se kao u pregledniku, sa svime što je na njoj.

Linkovi na koje klikneš, poput ovog vodiča u izborniku Pomoć, otvaraju se u tvom pregledniku.

Grip živi u traci s izbornicima, a kad se otvara pri prijavi, ondje se pokrene tiho.
Ažuriranja se preuzimaju u pozadini i instaliraju dok te nema, nikad tijekom snimanja ili izvoza.

## Prečaci
<!-- en shortcuts 59ca4d416da8 -->

| Bilo gdje | |
| --- | --- |
| **Tvoj prečac** | Slike i snimke: otvori nadsloj ili završi snimanje (postavlja se pri prvom postavljanju ili u Postavkama) |
| **⌥⇧⌘P** | Pauziraj ili nastavi |
| **⌥⇧⌘D** | Crtaj po zaslonu dok snimaš |
| **⌥⇧⌘⌫** | Obriši snimku, nakon što te Grip pita |
| **⌥⌘.** | Pokreni ili zaustavi prompter s bilješkama govornika |

| U nadsloju | |
| --- | --- |
| **↩︎** | Snimi područje, prozor ili zaslon; s odabranim alatom za crtanje kopiraj sliku zaslona |
| **Z** | Tijekom odbrojavanja: uključi ili isključi automatski zum |
| **⌘C** | Kopiraj sliku zaslona |
| **A R P T B** | Strelica, pravokutnik, olovka, tekst, pikselizacija |
| **Z** (drži) | Dok određuješ veličinu područja: stakleno povećalo nad njim |
| **⇧** (drži) | Na kutu: jednak razmak s obje strane |
| **Esc** | Zatvori nadsloj |

| Dok prezentiraš | |
| --- | --- |
| **1** / **2** / **3** | Zamrznuti zaslon / prazna ploča / zaslon uživo |
| **A R P T B** / **E** | Strelica, pravokutnik, olovka, tekst, pikselizacija / gumica |
| **V** | Pokazivač: na zaslonu uživo miš i tipke idu tvojim aplikacijama, dok ne klikneš alat na traci |
| **⌘Z** | Poništi |
| **Tvoj prečac** / **Esc** | Zatvori prezentaciju / isto, osim na zaslonu uživo s pokazivačem |

| U uređivaču | |
| --- | --- |
| **Space** | Reproduciraj ili pauziraj |
| **C** ili **⌘B** | Reži kod kliznika reprodukcije |
| **Q** / **W** | Obriši početak klipa do kliznika / kraj, od kliznika nadalje |
| **S** ili drži **⌥** | Alat za razdvajanje |
| **X** | Brisanje bez rupe |
| **Z** / **1**-**9**, **0** / **E** | Dodaj zum / postavi mu razinu od 1.5× do 6× / uključi ga ili isključi |
| **B** | Dodaj zamagljenje |
| **L** / **M** | Dodaj raspored kamere / isključi zvuk klipa |
| **V** | Snimi naraciju i zaustavi je |
| **← →** / **↑ ↓** | Pomak za 0,5 s (1 s uz **⇧**) / skok između rezova |
| **Home** / **End** | Idi na početak / na kraj |
| **⌘C** / **⌘V** / **⌘D** | Kopiraj / zalijepi kod kliznika / dupliciraj |
| **⌘X** / **⌘A** | Izreži odabrano, da ga zalijepiš drugdje / odaberi sve |
| **⌘Z** / **⇧⌘Z** | Poništi / ponovi |
| **⌘+** / **⌘-** / **⌘0** | Povećaj / smanji vremensku liniju / prikaži je cijelu |
| **⌘E** / **⇧⌘E** | Ponovi zadnji izvoz ili prvi put otvori izbornik za izvoz / otvori izbornik |
| **⌘C** / **⌘S** | Slika zaslona: kopiraj sliku / spremi je na radnu površinu |
| **⌘O** / **⌘I** | Otvori projekt / uvezi video |
| **⇧⌘R** | Prikaži projekt u Finderu |
| **⌘,** | Otvori Postavke |
| **⌘K** | Izbornik naredbi: sve radnje, uz pretragu |

| U prozoru Obreži | |
| --- | --- |
| **← → ↑ ↓** | Pomakni izrez za 1 px, ili za 10 px uz **⇧** |
| **⇧** / **⌥** (drži) | Pri promjeni veličine: zadrži oblik / mijenjaj od sredine |
| **↩︎** / **Esc** | Obreži / zatvori bez promjena |

Gripom upravljaj iz Raycasta, aplikacije Prečaci ili skripte preko linkova `grip://`:

```sh
open "grip://record?mode=area"   # opens the picker, and you start the recording; also display, window, device; no mode opens the last one
open "grip://stop"               # finishes the recording
open "grip://open?path=/Users/me/Movies/Demo.grip"
open "grip://open?url=https://bestboy.dev/v/x7Kq2mP9aB3c"   # a shared project
```

## Agenti
<!-- en agents d8ced593cb7e -->

Grip je MCP server: agentske aplikacije njegovim alatima popisuju, režu, ubrzavaju, zumiraju, titlaju, izvoze i dijele tvoje projekte.
Izmjene u projektu otvorenom u uređivaču pojavljuju se pred tvojim očima, kao jedan korak koji možeš poništiti.
Agent čita i komentare koje kolege ostave na linku, svaki na svom trenutku i mjestu u videu, sa sličicom s tog mjesta.
Popravi što traže, odgovori na svaki thread i označi ga riješenim.
Nijedan alat ništa ne briše, izvoz nikad ne zamjenjuje postojeću datoteku, a agent kojem treba Grip pokrene ga u traci s izbornicima.

Dodaj Grip u Claude Code:

```sh
claude mcp add --scope user grip -- /Applications/Grip.app/Contents/Resources/grip-mcp
```

Za Claude Desktop dodaj ga u `~/Library/Application Support/Claude/claude_desktop_config.json`.
Grok Build (ranije Cursor) prima isti JSON u `~/.cursor/mcp.json`, a Devin Desktop (ranije Windsurf) u `~/.config/devin/mcp_config.json`:

```json
{
  "mcpServers": {
    "grip": { "command": "/Applications/Grip.app/Contents/Resources/grip-mcp" }
  }
}
```

Postavke pod Agenti pokazuju naredbu i JSON, uz gumbe Kopiraj.

Agent koji je promijenio web aplikaciju može tu promjenu snimiti, a da nitko nije za tipkovnicom.
`record_demo` otvori stranicu tamo gdje je nitko ne vidi pa klika, prelazi mišem, tipka, pritišće tipke, skrola i čeka, s pokazivačem koji se kreće poput ruke.
Rezultat je običan Gripov projekt s glatkim kursorom, efektima klika i automatskim zumom ako je uključen u Postavkama, a uz njega MP4, GIF, po jedna sličica za svaki korak i link za dijeljenje ako se zatraži.
Koliko će zumirati ovisi o odabranoj jačini i veličini stranice.
Pri zadanoj veličini, 1440 × 900, i bez preseta, početna jačina „Blaga” pušta demo u širokom kadru, bez zuma.
„Srednja” približi kameru na 1.3×, a „Jaka” na 1.65×.
Polje `say` u koraku daje mu naslov i postaje poglavlje linka.
Uz link ranijeg dema novi video postaje njegova sljedeća verzija, pa pull request ili chat s tim linkom pokazuje popravak bez nove objave.
Datoteke idu u mapu zadnjeg izvoza, a dok takve nema, na radnu površinu.
Za njih, kao ni za ijedan agentov izvoz, nema ograničenja veličine, pa GIF dugog dema može prijeći 10 MB.
Ne treba mu dopuštenje Snimanje zaslona i zvuka sustava, a korak koji ne uspije kaže koji je i zašto te ne sprema ništa.

Svaki alat radi i iz shella, za skripte i agente bez MCP-a:

```sh
grip=/Applications/Grip.app/Contents/Resources/grip
$grip                                  # list the tools
$grip list_projects
$grip record_demo '{"url": "http://localhost:5173", "steps": [
  {"type": "Ship it", "into": "#task", "say": "Add a task"},
  {"click": "text=Add task"},
  {"wait": "text=\"Ship it\""}]}'
```

Ispisuje odgovor i njegove podatke kao JSON, slike sprema u privremenu mapu i ispisuje im putanje, a kad poziv ne uspije, izlazi s kodom različitim od nule.

Izvoz, dijeljenje, transkripcija ili demo koji traje dulje od 45 s tada već odgovori, sa stanjem `running`, a posao teče dalje.
`export_status` s ID-om koji dobiješ čeka ostatak, a za transkripciju ponovno pozoveš `transcribe_project`.

## Ispod haube
<!-- en under-the-hood d93892bb5a14 -->

Grip stoji na tri pravila, pa bugovi tipični za programe za snimanje zaslona nemaju gdje nastati.

- **Sirovi izvori, zasebne trake.** Zaslon bez kursora, kamera, mikrofon, zvuk sustava i tok ulaznih događaja.
  Kursor se iznova crta iz događaja, pa su zato mogući zaglađivanje, skrivanje i efekti klika.
- **Jedna vremenska mapa.** Svaki zum, riječ u titlu i pritisnuta tipka živi u vremenu izvora i u izlaz se preslikava kroz jednu zajedničku mapu rezova i promjena brzine.
  Titlovi i zvuk ostaju usklađeni i nakon stotina rezova.
- **Čisti render.** Sličica u trenutku *t* funkcija je projekta i *t*.
  Pregled i izvoz dijele jedan WebGPU renderer i jedan audio graf, pa se izvoz i pregled podudaraju sličicu po sličicu.

Tehnologije: Electron i Svelte 5 za aplikaciju, Rust dodatak (napi-rs, objc2) za ScreenCaptureKit, AVFoundation, CoreGraphics event tapove, Vision i kodiranje kroz VideoToolbox, WebGPU compositor čije sličice do VideoToolboxa dolaze bez napuštanja GPU-a, WebCodecs za dekodiranje i [mediabunny](https://github.com/Vanilagy/mediabunny) za muxing.

## Buildaj iz izvornog koda
<!-- en build-from-source ad9e88e41a76 -->

Treba ti macOS 15 ili noviji na Macu s čipom Apple silicon, Node 24, Rust i Xcodeovi alati naredbenog retka.

```sh
git clone https://github.com/bestboystudio/grip && cd grip
npm ci
npm run build:native   # the Rust addon
npm run dev            # the app, with hot reload
```

Nemaš vremena snimati? Generiraj demo projekt od 24 sekunde (treba `ffmpeg`) i otvori ga:

```sh
npx electron scripts/fixture/make.ts
npm run dev -- --open ".context/fixtures/Demo #1 ✨ café.grip"
```

Provjere pokreni s `npm test`, `npm run check` i `cd native && cargo test`.
