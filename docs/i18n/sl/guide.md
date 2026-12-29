# Vodnik po Gripu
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
  <a href="guide.md">🇸🇮&nbsp;Slovenščina</a> ·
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
  <sub>To stran smo prevedli samodejno. Se kaj sliši čudno? <a href="https://github.com/bestboystudio/grip/issues/new?template=translation.yml&language=sl&where=guide">Sporoči nam</a></sub>
</p>
<!-- /languages -->

Vse, kar zna Grip, v eni datoteki: zajem, predstavljanje, samodejna dodelava, urejevalnik, videzi, izvoz, zasebnost, bližnjice, agenti, kako deluje od znotraj in kako ga zgradiš.
Kratka različica je [README](README.md).

## Zajem z eno bližnjico
<!-- en capture-in-one-keystroke 1779d456f672 -->

Pritisni svojo bližnjico, lahko tudi tipke macOS za posnetke zaslona, ali klikni ikono v menijski vrstici.
Zaslon zamrzne pod Gripovim prekrivnim slojem v zadnje uporabljenem načinu.
Povleci čez območje ali klikni zadnje: njegov obris je še vedno tam.
Kopiraj ga ali ga posnemi, pred kopiranjem pa riši kar po zamrznjenem zaslonu.

Grip čaka v menijski vrstici, zato je prekrivni sloj na zaslonu **8 ms** po bližnjici.
To je 12-krat hitreje od najhitrejšega mežika (okoli 100 ms), 2-krat hitreje od enega zamaha kolibrijevih kril (okoli 20 ms), v en sam srčni utrip v mirovanju (okoli 0,8 s) pa gre kar stokrat.
Zamrznjena slika pride približno 100 ms pozneje: toliko časa macOS potrebuje, da preda sliko zaslona.

<p align="center">
  <img src="../../../.github/readme/capture.webp" width="100%" alt="Gripov prekrivni sloj za zajem na zamrznjenem zaslonu: izbrano območje spletne aplikacije z rdečim pravokotnikom okoli polja Project name, rdeča puščica z napisom »Name it, then create«, ki kaže na gumb Create project, rumena podčrtava s pisalom pod naslovom in dve pikselizirani imeni projektov. Ob območju je trak z orodji: puščica, pravokotnik, pisalo, besedilo, pikselizacija in šest barv, v vrstici pod njim pa je Copy ⌘C.">
</p>

<p align="center">
  <sub>Ena bližnjica, nekaj oznak, ⌘C in posnetek je v odložišču.</sub>
</p>

- **Posnemi ga.** Pritisni **↩︎** in po odštevanju 3-2-1 se začne snemanje.
  Odštevanje pokaže, ali je samodejna povečava vklopljena, **Z** pa jo preklopi.
  Z gumbom za vir izbereš cel zaslon, eno okno, območje ali iPhone oziroma iPad prek USB, na njem pa vidiš zadnjo izbiro.
  iPhone ali iPad naj med celim posnetkom ostane obrnjen enako: če ga vmes zasukaš, se od tam naprej predvaja postrani.
  Kamera, mikrofon in sistemski zvok so zraven, vsak s svojo ikono.
  Sistemski zvok je vse, kar predvajajo druge aplikacije, zato so v njem tudi glasovi s klica.
- **Ali ga samo zajemi.** **⌘C** takoj kopira območje, **Shrani na namizje** na kartici, ki se nato pokaže, pa ga obdrži kot datoteko.
  Ko izbiraš zaslon ali okno, **⌘C** kopira prav to; pri oknu je na posnetku samo okno, s prosojnimi vogali.
  Posnetek zaslona, ki ga tu kopiraš ali shraniš, ohrani barve Display P3, kakršne uporablja macOS.
  Videi nastanejo v sRGB, prav tako posnetek zaslona, ki ga olepšaš v urejevalniku.
- **Najprej ga označi.** Puščica, pravokotnik, pisalo in besedilo v šestih barvah ter pikselizacija, vsako na svoji tipki (**A R P T B**).
  Pisalo riše gladke poteze, ki se s hitrostjo tanjšajo, pri digitalnem pisalu pa se debelina ravna po pritisku.
  Povleci piko na sredini puščice in puščica se upogne.
  Vsak pravokotnik, besedilo ali pikseliziran del premakneš z vlečenjem, vsako potezo pa tudi razveljaviš.
  Ko izbereš orodje, tudi **↩︎** kopira posnetek zaslona: kar tu narišeš, ne gre v videoposnetek.
- **Nastavi velikost do piksla.** Povleci ročaje, vtipkaj velikost, zakleni razmerje 16:9, 4:3, 1:1 ali 9:16 ali daj oknu eno od prednastavljenih velikosti.
  Velikost območja je v pikslih.
  Prednastavljene velikosti oken so v točkah: 1280 × 720 je na zaslonu Retina 2560 × 1440 pikslov.
  Za spreminjanje velikosti okna potrebuje Grip dovoljenje System & App Protection Override (pred macOS 27 Dostopnost).
  V macOS od 27.0 do 27.2 se dovoljenje imenuje Upravljanje naprave in dostop do podatkov.
  Črte med nastavljanjem velikosti delijo območje na tretjine.
  Modre črte v pikslih merijo razmik med stranicami, ki jih vlečeš, in tem, kar je na zaslonu, **Shift** na vogalu pa izenači oba razmika.
  Drži **Z** in nad piksli, kamor meriš, se pokaže steklena lupa.
  Potisni območje v rob zaslona in zaslon se umakne, tako da okno ob robu na posnetku dobi okoli sebe nekaj prostora.
- **Orodna vrstica, ki te najde.** Sledi kazalcu na zaslon, na katerem delaš, in ko pokažeš na gumb, vidiš njegovo ime in tipko, če jo ima.

### Med snemanjem
<!-- en while-you-record 3521b5cb3141 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/ink-light.avif">
    <img src="../../../.github/readme/ink.avif" width="100%" alt="Osnutek pristajalne strani na tapeti iz črne svile, osvetljene z modro in oranžno svetlobo: ko se ⌥⇧⌘D prikaže kot narisane tipke, rdeča poteza obkroži naslov »Get paid in days, not weeks.«, puščica zavije navzdol do gumba Start free trial, črta pa podčrta ceno $24. Pogled se oddalji na celo stran in risba zbledi.">
  </picture>
</p>

<p align="center">
  <sub>Med snemanjem riši po zaslonu z ⌥⇧⌘D.
  Poteze same zbledijo.</sub>
</p>

- **Ena ura za kamero, mikrofon in sistemski zvok**, zato se ustnice in glas ujemajo tudi po več urah.
- **Krogec s kamero** tik pod kamero, da gledaš v objektiv.
  Ko s kazalcem pokažeš nanj, zbledi, povlečeš ga kamor koli in v videu ga ni: kamero v video postaviš pri urejanju.
- **Riši po zaslonu** z **⌥⇧⌘D**.
  Poteze na zaslonu zbledijo tako kot pozneje v videu.
- **Zapiski govornika** v drsečem teleprompterju, ki ga vidiš samo ti.
- **Grip ne leze v kader.** Njegovih oken na videoposnetku ni nikoli, skriješ pa lahko tudi ikone na namizju.
  Pri več zaslonih se gumbi za snemanje odprejo tam, kjer je bila orodna vrstica, in tam ostanejo, ne glede na to, kam gre miška.
- **Začasno ustavi, nadaljuj ali izbriši** posnetek z gumbi za snemanje, iz menijske vrstice ali z bližnjico.
  **Znova** je eden od gumbov za snemanje.
  Preden posnetek zavržeš ali začneš znova, te Grip vpraša.
- **Opozorila, ki štejejo.** Grip ti pove, ko mikrofon utihne ali se odklopi, še preden je posnetek zapravljen.

### Predstavi na klicu
<!-- en present-on-a-call 6384687dd0f2 -->

<p align="center">
  <img src="../../../.github/readme/present.webp" width="100%" alt="Grip med predstavitvijo na deljenem zaslonu: nadzorna plošča s prihodki, zamrznjena pod predstavitveno vrstico, ki ima Capture, podlage Frozen, Blank in Live, risalna orodja z izbranim pisalom, šest barv, razveljavitev in brisanje. Rdeča poteza obkroži skok na grafu rasti MRR, rdeča puščica z besedama »Launch day« kaže nanj, rumena črta pa podčrta $84,210 MRR.">
</p>

<p align="center">
  <sub>Predstavitev na klicu: zaslon zamrzne in pisalo je pripravljeno.</sub>
</p>

Deli zaslon, pritisni bližnjico in v orodni vrstici klikni **Predstavi**.
Zaslon pod kazalcem zamrzne in pisalo je pripravljeno, zato gledalcem takoj kaj narišeš.

- **Tri podlage.** Riši po zaslonu, kakršen je bil (**1**), po prazni tabli (**2**) ali po zaslonu v živo (**3**).
  Vsaka ima svojo risbo in svojo razveljavitev, ena pa se prelije v drugo.
  Ko se z zaslona v živo vrneš na zamrznjenega, Grip zamrzne zaslon, kakršen je zdaj, brez risb na njem.
- **Enaka orodja kot pri posnetku zaslona.** Puščica, pravokotnik, pisalo in besedilo v šestih barvah ter pikselizacija (**A R P T B**), zraven pa še radirka (**E**), ki izbriše vsako obliko, čez katero povlečeš.
  Pikselizacija potrebuje piksle pod sabo, zato deluje na zamrznjenem zaslonu.
  **Počisti vse** v enem koraku odstrani celotno risbo, z razveljavitvijo pa se vrne.
- **Zaslon v živo ostane tvoj.** Poteze na njem po nekaj sekundah same zbledijo, tako kot v videoposnetku.
  Izberi kazalnik (**V**) in miška in tipke spet delujejo v tvojih aplikacijah, vrstica pa ostane nad njimi.
  Tudi pritisk na **P** gre takrat v tvojo aplikacijo, zato za ponovno risanje v vrstici klikni pisalo.
- **Vrstica, ki jo prestaviš.** Povleci jo za ročaj na levem koncu.
  Vsak zaslon si zapomni, kje je ostala, če pa jo spustiš blizu prvotnega mesta, se vrne tja.
- **Nazaj na zajem.** **Zajemi** v vrstici odpre orodno vrstico, bližnjica ali gumb za zapiranje v vrstici pa zapre predstavitev.
  Zapre jo tudi **Esc**, razen na zaslonu v živo s kazalnikom: tam tipko dobi aplikacija, zato najprej v vrstici izberi orodje.

Ko druga aplikacija deli tvoj zaslon, na gumbu **Predstavi** v orodni vrstici piše »Deliš zaslon«.
Grip predstavitve nikoli ne začne sam: odpreš jo ti, zato je odločitev tvoja.
Grip svojih oken v tvojih videoposnetkih ne pokaže, predstavitev pa naj bo vidna, zato jo aplikacija, ki deli zaslon, prikaže.

### Nato ga deli kar sredi dela
<!-- en then-share-it-before-you-leave-the-flow 2f784d36f712 -->

Vsak videoposnetek se konča z majhno kartico:

- **Kopiraj** MP4, manjši od 20 MB, ki ga samo še prilepiš.
  Da pride pod mejo, daljši posnetek najprej pade na 30 fps, nato se mu zmanjša še slika.
  Širok posnetek, daljši od približno 11 minut, pod mejo ne gre več in Grip to pove: skrajšaj ga ali izvozi brez omejitve velikosti.
- **GIF** pod 10 MB, ravno prav velik za datoteke README in zahtevke na GitHubu.
- **Povezava** do strani za deljenje, ki deluje, še preden se nalaganje konča.
- **Uredi** odpre celoten urejevalnik.

Ko **Kopiraj** ali **GIF** naredi datoteko, povleci predogled v drugo aplikacijo in ga tja spusti.
Posnetek zaslona povlečeš takoj.
**Nedavno** v menijski vrstici znova odpre zadnjih sto posnetkov zaslona in videoposnetkov ter nedavne projekte, s sličicami, razvrščenimi po datumih.

Tudi kartica posnetka zaslona ima **Uredi**, da ga olepšaš za objavo.
Odpre posnetek zaslona v urejevalniku z videzom, s katerim se začnejo novi videoposnetki.
Izberi prednastavitev, tapeto, rob, vogale, senco in obliko: 16:9, 4:5, 1:1 ali 9:16.
Samodejno in 16:9 pokažeta cel širok posnetek zaslona, pri ostalih treh pa stranice ostanejo zunaj, razen če v oknu **Obreži** izbereš **Prilagodi**.
Tam nanj nariši še puščice, pravokotnike in besedilo ter premakni tiste iz izbirnika.
**⌘C** kopira sliko, **⌘S** pa jo shrani na namizje v izvirni velikosti posnetka zaslona, do 8000 px po daljši stranici.
Enako narediš s katerim koli PNG-jem: spusti ga na Grip.

## Privzeto dodelano
<!-- en polished-by-default 04945d09c95c -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/loupe-light.avif">
    <img src="../../../.github/readme/loupe.avif" width="100%" alt="Nadzorna plošča s prihodki na tapeti iz črne svile, osvetljene z modro in oranžno svetlobo: steklena lupa sledi kazalcu po grafu rasti MRR in povečuje namig vsakega dne, zdrsne gor do številk Net new MRR in MRR, nato pa poveča gumb Export CSV, ko se ta spremeni v Exported.">
  </picture>
</p>

<p align="center">
  <sub>Steklena lupa poveča eno mesto, preostanek nadzorne plošče pa ostane viden.</sub>
</p>

- **Samodejna povečava.** Vklopi jo v Nastavitvah in kliki ter tipkanje postanejo povečave.
  Dokler je ne vklopiš, je izklopljena: videoposnetek se predvaja tak, kot je nastal.
  Izberi slog: kamera se približa tvojemu delu, steklena lupa ga poveča, medtem ko slika stoji, ali pa oboje.
  V slogu Kamera pogled med povečavo miruje, en sam klik pa povečave ne sproži.
  Jakost (Rahla, Zmerna ali Močna) izberi po tem, kako veliko naj bo besedilo v videu.
  Globino povečave Grip izračuna iz velikosti zaslona, ki ga snemaš, in sicer za besedilo velikosti 13 pt, ki je na Macu običajno.
  Če je takšno besedilo že dobro berljivo, kar v majhnem oknu pogosto je, povečave ni.
  Besedila v tvoji aplikaciji Grip ne meri, zato tam, kjer je manjše, v urejevalniku pritisni `Z` in dodaj povečavo.
  Vsaka povečava je navaden element na časovnici, ki ga premakneš, mu spremeniš čas ali ga izklopiš.
  Izberi gladek zdrs ali odločen premik, ki se hitro ustali.
- **Steklena lupa.** Povečaj eno mesto, preostanek zaslona pa naj ostane viden.
  Lupa miruje nad tem, kar delaš, ali sledi kazalcu po grafu ali vrstici besedila.
  Svetlobo lomi kot pravo steklo, če želiš, da se razteza, pa postane tekoča.
  Izberi velikost in vsaka nova povečava obdrži nazadnje izbrani videz.
- **Ostro besedilo od blizu.** Besedilo, ki ga približaš, ostane ostro, v predogledu in v izvozu, ne da bi bilo treba kaj vklopiti.
- **Kazalec, ki ga je lepo gledati.** Znova izrisan iz dogodkov: zglajen, natančno skozi vsak klik, skrit, ko miruje, z zameglitvijo gibanja.
  Ob vsakem kliku rahlo zavalovi sam zaslon, val pa se vidi tudi skozi lupo in v povečavah.
  Ali pa izberi svetel val, mehak krog ali fokusni obroč, ki se zaskoči na klik, zraven pa še zvoke klikov, večji kazalec ali krog, kakršen je pri dotiku.
- **Pritisnjene tipke na zaslonu.** Bližnjice se pokažejo kot tipke, kakršne ima Mac, v tvoji razporeditvi tipkovnice.
  Črke, ki jih tipkaš, se nikoli ne pokažejo, enočrkovne bližnjice pa tudi ne.
  Če med klikom držiš **⇧**, **⌥** ali **⌘**, video pokaže tudi to.
  Gripu vklopi dovoljenje System & App Protection Override, da sliši tipke: brez njega ni prikazanih tipk in tipkanje ne sproži povečave.
  Polja za gesla ostanejo zasebna.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/captions-light.avif">
    <img src="../../../.github/readme/captions.avif" width="100%" alt="Seznam opravil pred izidom z naslovom Relay 2.0 launch: medtem ko glas pripoveduje, veliki podnapisi beseda za besedo kažejo »Okay, launch day.«, »Changelog, done.«, »Demo video, done.« in »Pricing page, done.«, vsaka točka se odkljuka in vrstica napredka se polni, nato se pokaže »And…«, preden zadnja točka, Go live, dobi kljukico in se stanje spremeni v Live.">
  </picture>
</p>

<p align="center">
  <sub>Podnapisi beseda za besedo povejo zgodbo tudi brez zvoka.</sub>
</p>

- **Podnapisi, napisani na tvojem Macu.** NVIDIA Parakeet v3 na Macu prepiše 25 evropskih jezikov in pri vsaki besedi zapiše čas.
  V urejevalniku v zavihku Podnapisi pritisni **Ustvari prepis** in podnapisi se pokažejo v predogledu in v MP4.
  Izberi, ali naj se prikazujejo po vrsticah ali po besedah in ali naj se postopoma pokažejo ali pridrsijo.
  Prepis ustvariš tudi v zavihku Prepis, a tam se podnapisi ne vklopijo: vklopiš jih z **Prikaži podnapise** v zavihku Podnapisi.
  Teh 25 jezikov so: angleščina, bolgarščina, češčina, danščina, estonščina, finščina, francoščina, grščina, hrvaščina, italijanščina, latvijščina, litovščina, madžarščina, malteščina, nemščina, nizozemščina, poljščina, portugalščina, romunščina, ruščina, slovaščina, slovenščina, španščina, švedščina in ukrajinščina.
- **Glas, ki zveni studijsko.** DeepFilterNet3 na Macu utiša šum v ozadju, de-esser omehča ostre sičnike, počasen izravnalnik pa poskrbi, da se tihi stavki slišijo.
  Glas se predvaja pri -14 LUFS, kot videi na spletu, omejevalnik pa poskrbi, da nič ne hrešči.
- **Čista slika, po tvoje.** Novi videoposnetki pokažejo zaslon od roba do roba.
  Izberi tapeto in Grip doda rob, da se tapeta vidi, ena razveljavitev pa odstrani oboje.
  Do zaobljenih vogalov in mehke sence te loči en drsnik.

## Uredi video kot dokument
<!-- en edit-a-video-like-a-doc e6ce922e2919 -->

<p align="center">
  <img src="../../../.github/readme/editor.webp" width="100%" alt="Urejevalnik Gripa: v predogledu je steklena lupa nad gumbom Create project s podnapisom spodaj, na plošči s prepisom so tri prečrtana mašila, na časovnici pa povečava in lupa nad klipi, razdeljenimi tam, kjer so bila mašila izrezana.">
</p>

- **Urejanje po prepisu.** Izberi besede, pritisni Delete in iz videa se izrežejo.
  Grip poišče mašila in dolge premore: en klik jih označi vse, drugi pa izreže mašila ali skrajša premore.
  Premor, daljši od 1 s, se skrči na 0,5 s, razen če je v njem klik, pritisk tipke ali drsenje po strani: takrat ga Grip pusti pri miru.
  Mašila so glasovi, kot sta »um« in »uh«, nikoli prave besede, kot je »like«.
  Grip jih pozna v 14 od 25 jezikov: angleščini, češčini, danščini, francoščini, italijanščini, nemščini, nizozemščini, poljščini, portugalščini, ruščini, slovaščini, španščini, švedščini in ukrajinščini.
  Slovenščine med njimi ni, zato mašila v prepisu izrežeš ročno.
  Dvoklikni besedo, da popraviš njen podnapis.
- **Časovnica, ki jo vodiš s tipkovnico.** `C` razdeli, `X` izbriše in zapre vrzel, `Z` doda povečavo, `⌘K` pa pripelje do vsakega dejanja.
  Klipe kopiraj, prilepi, podvoji in združi, ponastavi skrajšanje ali vrni, kar koli je izrezano.
  Povečave, postavitve kamere in maske imajo svoje sledi nad videom in sled se pokaže šele, ko v njej kaj je.
  Če izbereš sled, razdelitve in brisanja veljajo samo zanjo, druge sledi pa ostanejo, kakršne so.
- **Klipi, ki jih vidiš.** Na vsakem klipu so slike tega, kar je v njem.
  Povleci klip na novo mesto in njegove povečave in podnapisi gredo z njim.
- **Skrajšaj na sličico natančno.** Povleci rob klipa in predogled pokaže tisto sličico, z lupo za krajšanje pa se premikaš po eno sličico.
- **Obreži** videoposnetek na del, ki šteje, in povečave potem merijo znotraj izreza.
  V oknu Obreži izberi obliko, nato **Zapolni**, da jo videoposnetek zapolni, ali **Prilagodi**, da ostane ves v njej.
- **Hitrost brez piskajočih glasov.** Vsak klip od 0.25× do 8×, s časovnim raztezanjem, ki ohrani višino glasu.
- **Posnemi stavek znova z glasovnim komentarjem.** Pritisni `V` in od predvajalne glave naprej govori čez video.
  Mikrofon videoposnetka pod komentarjem utihne, sistemski zvok pa se predvaja naprej.
  Novi glas dobi enako izboljšavo, podnapisi pa pokažejo, kar je rečeno.
- **Zvok in kazalec za vsak klip.** Mikrofon in sistemski zvok nastavi vsakega posebej, od »Brez zvoka« do 200%, skrij kazalec ali mu za en klip izklopi glajenje.
  Glasbena podlaga teče pod drugim zvokom in se ponavlja brez presledkov.
- **Postavitve kamere.** Slika v sliki, čez cel zaslon, razdeljen zaslon ali skrita, z animacijo ob menjavi.
  Razdeljen zaslon pokaže cel videoposnetek v vsakem formatu.
  Pri sliki v sliki ali skriti kameri format odloča, koliko videoposnetka se vidi.
- **Maske.** Zamegli ali pikseliziraj, kar je občutljivo, ali poudari, kar šteje.
  Naenkrat se kaže ena maska in na svojem mestu ostane tudi ob povečavah.
  Drsenju ne sledi: ko se stran premakne, lahko to, kar je pokrito, zdrsne izpod nje.
  V izvoženem videu maska to prekrije, v projektu pa ostane, kar je pod njo.
- **Varno že v osnovi.** Surovi videoposnetek se nikoli ne spremeni.
  Spremembe se sproti samodejno shranjujejo in vsako razveljaviš.

## Naredi po svoje
<!-- en make-it-yours 623d98ba0875 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/macbook-light.avif">
    <img src="../../../.github/readme/macbook.avif" width="100%" alt="Aplikacija za koledar v okviru MacBooka na tapeti iz črne svile, osvetljene z modro in oranžno svetlobo: pogled se približa, ko uporabnik povleče nov dogodek, vtipka »Design review«, med goste doda Maya Chen, izbere žajbljevo barvo in shrani, nato se umakne na cel prenosnik z novim dogodkom v tednu.">
  </picture>
</p>

<p align="center">
  <sub>Okvir MacBooka in tapeta, dodana po snemanju.</sub>
</p>

<p align="center">
  <img src="../../../.github/readme/wallpapers.webp" width="100%" alt="Mreža 28 Gripovih tapet: svetle pomladne sipine, tople sipine ob sončnem zahodu, rožnate in vijolične gube, vroče barve na temno modri, biserne gube, siva svila na črni ter neonski siji, proge in kolobarji.">
</p>

- **166 tapet** v 7 zbirkah: Pomlad, Sončni zahod, Sijaj, Energija, Mavrični lesk, Polnoč in Neon.
  Vsaka se izrisuje v živo na GPU, zato ostane ostra v vsaki velikosti in vsakem formatu.
  Ali pa uporabi tapete macOS, preliv, barvo ali katero koli sliko, po želji zamegljeno.
  Svojo sliko dodaš enkrat in te čaka v vsakem projektu.
- **Obroba** okoli videoposnetka v kateri koli barvi.
- **Okvirji naprav** za MacBook, iPhone in iPad.
- **Vsak format:** 16:9, 9:16, 4:5, 1:1 ali po meri.
  »Samodejno« prilagodi obliko videa videoposnetku, tudi širok format, kot je 16:9, pa pokaže cel videoposnetek.
  V meniju s formati izberi 1:1, 4:5 ali 9:16 in širok videoposnetek zapolni višino: stranice ostanejo zunaj slike, pogled pa sledi kazalcu.
  Od videoposnetka 16:10 se pri 1:1 vidi približno 62% širine, pri 4:5 50% in pri 9:16 35%.
  Če želiš izbrati, kateri del se vidi, odpri **Obreži**, tam izberi obliko in nato **Zapolni**: uokvirjeni del zapolni obliko in ostane na mestu.
  Če tam izbereš **Prilagodi**, je cel videoposnetek znotraj oblike, na ozadju, povečave pa delujejo kot v širokem videu.
  Meni s formati nato pokaže »Prilagodi v 9:16«, format, ki ga izbereš v tem meniju, pa spet zapolni višino.
- **Slogi kamere:** krog, zaobljena ali kvadrat, zrcaljena ali ne, z odstranitvijo ozadja, sledenjem obrazu in skrivanjem med tišino.
  Barve ji nastavi z vgrajenim videzom ali s svojim LUT `.cube`.
- **Prednastavitve** shranijo cel videz v prenosljivo datoteko `.grippreset`, skupaj s slikami in možnostjo **Prilagodi**.

## Izvozi in deli
<!-- en export-and-share 2ffaf67b4c94 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/formats-light.avif">
    <img src="../../../.github/readme/formats.avif" width="100%" alt="En videoposnetek klepeta, izvožen v treh formatih, ki se predvajajo drug ob drugem: 16:9 za YouTube, 1:1 za LinkedIn in 9:16 za Reels. V vsakem pogled sledi dogajanju, ko uporabnik odpre nit, odgovori »Safari + iOS look good. Ship it 🚀«, odgovor pošlje z ⌘↩︎ in se odzove z 🎉.">
  </picture>
</p>

<p align="center">
  <sub>En videoposnetek, trije formati.
  Kvadratni in pokončni sledita kazalcu, stranice videoposnetka pa ostanejo zunaj.</sub>
</p>

- **MP4** v H.264 ali HEVC, od 720p do 4K pri 30 ali 60 fps.
  Medijski pogon Maca ga kodira s sličicami B (B-frames), naravnost z GPU, zato pri isti velikosti ohrani več podrobnosti.
  Kakovosti si sledijo od največje datoteke do najmanjše: Studio, Družbena omrežja, Splet in Majhno.
  Na začetku je izbrana kakovost Družbena omrežja.
  Izberi omejitev velikosti, 5, 10, 15 ali 20 MB, in Grip spravi datoteko pod njo.
- **GIF** z barvno paleto za vsak prizor, da barve ne utripajo, s številom ponovitev in enakimi omejitvami velikosti.
- **V datoteko, odložišče ali kot povezava.** Izvozi čakajo v vrsti v ozadju, medtem ko urejaš naprej, skupinski izvoz pa izriše več projektov naenkrat.
- **Podnapisi** SRT ali VTT, ki se ujemajo tudi po vsakem rezu in spremembi hitrosti.
- **Povezave za deljenje** s komentarji, vezanimi na trenutek videa, zasebne povezave in štetje ogledov.
  Prva povezava projekta je javna, tudi tista s kartice: video si ogleda vsak, ki jo ima.
  Če naj bo prva zasebna, pred ustvarjanjem v urejevalniku pod **Deli** izberi **Zasebna povezava**.
  Potem je vsaka nova povezava do videa enako zasebna kot najnovejša, ki jo projekt še ima, naj jo ustvariš s kartice ali jo ustvari agent, ki ne pove, kakšna naj bo.
  Nova povezava do projekta se enako ravna po najnovejši povezavi do projekta.
  Če ni ostala nobena ali nalaganje najnovejše ni uspelo, se Grip ravna po tem, kar je bilo zadnje: po ustvarjeni ali spremenjeni povezavi katere koli od obeh vrst ali po izbiri v **Vidnost**.
  Zato je po brisanju zasebne povezave naslednja lahko javna: preden jo ustvariš, poglej **Vidnost** pod **Deli**.
  Povezava, ki jo narediš zasebno, dobi nov naslov, stari pa neha delovati.
  Prekinjeno nalaganje se po izpadu povezave ali ponovnem zagonu nadaljuje.
  Deliš lahko tudi cel projekt, ki ga je mogoče urejati: prejemnik ga z eno povezavo odpre v Gripu.
  Z njim dobi surovi videoposnetek: kar je izrezano, kar je pod zameglitvijo ali drugo masko, in vse vtipkane tipke, razen tistih v poljih za gesla.

## Zasebnost že v zasnovi
<!-- en private-by-design 068e677670e3 -->

Snemanje, urejanje, prepis in odstranjevanje ozadja tečejo na tvojem Macu.
Za snemanje in urejanje ne potrebuješ računa; za deljenje povezave se enkrat prijaviš v bestboy.dev.
Z desnim klikom na ikono v menijski vrstici se prijaviš ali odjaviš.
Deljenja ne izklopi nobena nastavitev: video ali projekt se naloži samo, ko ga deliš ti ali agent.
V projektu je več, kot kaže video, zato deli video, če naj surovi videoposnetek ostane pri tebi.
Grip pošilja statistiko uporabe, na primer o končanem videoposnetku ali izvozu, nikoli pa tega, kar posnameš.
Če je v Gripu prijavljen tvoj račun, statistika nosi ta račun, sicer pa naključni ID, narejen za to namestitev, ki ni nikoli povezan s tabo ali tvojim računom.
Šteje tudi dneve, ko uporabljaš Grip, in korake začetne nastavitve, do katerih prideš, vsak korak enkrat.
Grip to pove že ob prvem zagonu, statistiko pa izklopiš v Nastavitvah: ob tem Grip pošlje še en zadnji podatek brez ID-ja in izbriše ID namestitve.
Če je nastavljen `DO_NOT_TRACK=1`, Grip statistike ne pošilja, posodobitve pa še vedno preverja.
Poročila o sesutjih ostanejo na disku.
Grip se poveže s spletom samo za to:

- **Posodobitve** z `github.com`: preverjanje ob zagonu Gripa in približno vsake 4 ure, nato prenos.
  Zraven se pošlje naključni ID, narejen za to namestitev, ločen od tistega v statistiki.
- **Statistika uporabe** na `bestboy.dev`: zgoraj opisana, dokler je ne izklopiš.
- **Govorni model** s `huggingface.co`: približno 670 MB, enkrat, ko se prvič naredi prepis videoposnetka, ki ga zahtevaš ti ali agent.
- **Tvoj račun** na `bestboy.dev`: ko se prijaviš ali odjaviš, in vsakič, ko ob prijavljenem računu v urejevalniku odpreš videoposnetek.
- **Povezave za deljenje** na `bestboy.dev`: ko video ali projekt naložiš ti ali agent, ko spremeniš, kdo si ga sme ogledati, ali izbrišeš povezavo, in ko odpreš **Deli**, ki prebere število ogledov in komentarjev.
  Prekinjeno nalaganje se nadaljuje, ko se Grip naslednjič odpre.
- **Komentarji na povezavi** na `bestboy.dev`: ko jih agent prebere ali nanje odgovori.
- **Deljen projekt** z naslova v povezavi: ko to povezavo odpreš v Gripu.
- **Stran, ki jo agent snema**, na naslovu, ki ga poda agent: naloži se kot v brskalniku, z vsem, kar je na njej.

Povezave, ki jih klikneš, na primer ta vodnik v meniju Pomoč, se odprejo v brskalniku.

Grip živi v menijski vrstici in ob prijavi v macOS se tam tiho zažene.
Posodobitve se prenesejo v ozadju in se namestijo, ko te ni, nikoli med snemanjem ali izvozom.

## Bližnjice
<!-- en shortcuts 59ca4d416da8 -->

| Kjer koli | |
| --- | --- |
| **Tvoja bližnjica** | Zajem: odpri izbirnik ali ustavi snemanje (nastaviš jo ob prvem zagonu ali v Nastavitvah) |
| **⌥⇧⌘P** | Začasno ustavi ali nadaljuj |
| **⌥⇧⌘D** | Riši po zaslonu med snemanjem |
| **⌥⇧⌘⌫** | Izbriši videoposnetek (prej te vpraša) |
| **⌥⌘.** | Zaženi ali ustavi teleprompter z zapiski govornika |

| V izbirniku | |
| --- | --- |
| **↩︎** | Posnemi območje, okno ali zaslon; z izbranim risalnim orodjem kopiraj posnetek zaslona |
| **Z** | Med odštevanjem: vklopi ali izklopi samodejno povečavo |
| **⌘C** | Kopiraj posnetek zaslona |
| **A R P T B** | Puščica, pravokotnik, pisalo, besedilo, pikselizacija |
| **Z** (drži) | Med nastavljanjem velikosti območja: steklena lupa nad njim |
| **⇧** (drži) | Na vogalu: enak prostor na obeh straneh |
| **Esc** | Zapri izbirnik |

| Med predstavitvijo | |
| --- | --- |
| **1** / **2** / **3** | Zamrznjen zaslon / prazna tabla / zaslon v živo |
| **A R P T B** / **E** | Puščica, pravokotnik, pisalo, besedilo, pikselizacija / radirka |
| **V** | Kazalnik: na zaslonu v živo aplikacije prevzamejo miško in tipke, dokler v vrstici ne klikneš orodja |
| **⌘Z** | Razveljavi |
| **Tvoja bližnjica** / **Esc** | Zapri predstavitev / zapre jo tudi, razen na zaslonu v živo s kazalnikom |

| V urejevalniku | |
| --- | --- |
| **Space** | Predvajaj ali začasno ustavi |
| **C** ali **⌘B** | Razdeli pri predvajalni glavi |
| **Q** / **W** | Izbriši začetek klipa do predvajalne glave / konec klipa od predvajalne glave naprej |
| **S** ali drži **⌥** | Orodje za razdelitev |
| **X** | Izbriši in zapri vrzel |
| **Z** / **1**-**9**, **0** / **E** | Dodaj povečavo / nastavi stopnjo od 1.5× do 6× / vklopi ali izklopi jo |
| **B** | Dodaj zameglitev |
| **L** / **M** | Dodaj postavitev kamere / izklopi zvok klipa |
| **V** | Posnemi glasovni komentar in ga ustavi |
| **← →** / **↑ ↓** | Premik za 0,5 s (z **⇧** za 1 s) / skok med rezi |
| **Home** / **End** | Na začetek / na konec |
| **⌘C** / **⌘V** / **⌘D** | Kopiraj / prilepi pri predvajalni glavi / podvoji |
| **⌘X** / **⌘A** | Izreži izbor, da ga prilepiš drugam / izberi vse |
| **⌘Z** / **⇧⌘Z** | Razveljavi / uveljavi |
| **⌘+** / **⌘-** / **⌘0** | Povečaj časovnico / pomanjšaj jo / prikaži celo |
| **⌘E** / **⇧⌘E** | Ponovi zadnji izvoz ali prvič odpri meni za izvoz / odpri meni |
| **⌘C** / **⌘S** | Posnetek zaslona: kopiraj sliko / shrani jo na namizje |
| **⌘O** / **⌘I** | Odpri projekt / uvozi video |
| **⇧⌘R** | Prikaži projekt v aplikaciji Finder |
| **⌘,** | Odpri Nastavitve |
| **⌘K** | Ukazni meni: vsa dejanja, z iskanjem |

| V oknu Obreži | |
| --- | --- |
| **← → ↑ ↓** | Premakni izrez za 1 px, z **⇧** pa za 10 px |
| **⇧** / **⌥** (drži) | Med spreminjanjem velikosti: ohrani obliko / spreminjaj od sredine |
| **↩︎** / **Esc** | Obreži / zapri brez sprememb |

S povezavami `grip://` avtomatiziraš Grip iz Raycasta, aplikacije Bližnjice ali skripte:

```sh
open "grip://record?mode=area"   # opens the picker, and you start the recording; also display, window, device; no mode opens the last one
open "grip://stop"               # finishes the recording
open "grip://open?path=/Users/me/Movies/Demo.grip"
open "grip://open?url=https://bestboy.dev/v/x7Kq2mP9aB3c"   # a shared project
```

## Agenti
<!-- en agents d8ced593cb7e -->

Grip je strežnik MCP: aplikacije z agenti z njegovimi orodji izpisujejo tvoje projekte, jih režejo, pospešujejo, približujejo, podnaslavljajo, izvažajo in delijo.
Spremembe projekta, odprtega v urejevalniku, se pojavljajo pred tvojimi očmi kot en sam korak, ki ga lahko razveljaviš.
Agent prebere tudi komentarje, ki jih sodelavci pustijo na povezavi za deljenje, vsakega z njegovim trenutkom in mestom v videu ter s sličico od tam.
Popravi, kar so želeli, nato odgovori v vsaki niti in jo razreši.
Nobeno orodje nič ne izbriše, izvoz nikoli ne zamenja datoteke, agent, ki potrebuje Grip, pa ga zažene v menijski vrstici.

Dodaj Grip v Claude Code:

```sh
claude mcp add --scope user grip -- /Applications/Grip.app/Contents/Resources/grip-mcp
```

Za Claude Desktop ga dodaj v `~/Library/Application Support/Claude/claude_desktop_config.json`.
Grok Build (prej Cursor) isti JSON bere iz `~/.cursor/mcp.json`, Devin Desktop (prej Windsurf) pa iz `~/.config/devin/mcp_config.json`:

```json
{
  "mcpServers": {
    "grip": { "command": "/Applications/Grip.app/Contents/Resources/grip-mcp" }
  }
}
```

Nastavitve v razdelku Agenti pokažejo ukaz in JSON, z gumbi »Kopiraj«.

Agent, ki je spremenil spletno aplikacijo, spremembo posname sam, ne da bi kdo sedel za tipkovnico.
`record_demo` odpre stran, kjer je nihče ne vidi, ter klika, se s kazalcem ustavlja nad elementi, vpisuje besedilo, pritiska tipke, drsi in čaka, kazalec pa se premika, kot bi ga vodila roka.
Rezultat je običajen projekt Grip z gladkim kazalcem, učinki klika in samodejno povečavo, če je vklopljena v Nastavitvah, zraven pa še MP4, GIF, po ena sličica za vsak korak in, če jo zahtevaš, povezava za deljenje.
Kako močno približa, je odvisno od izbrane jakosti in velikosti strani.
Pri privzeti velikosti 1440 × 900 in brez prednastavitve začetna jakost, Rahla, pokaže demo v celoti, brez povečave.
Zmerna približa kamero na 1.3×, Močna pa na 1.65×.
Besedilo v `say` poimenuje korak in postane poglavje na povezavi.
Če mu podaš povezavo prejšnjega dema, novi video postane njegova naslednja različica, zato se v pull requestu ali klepetu s to povezavo popravek pokaže brez nove objave.
Datoteke gredo v mapo zadnjega izvoza ali na namizje, če izvoza še ni bilo.
Omejitev velikosti zanje ne velja, pa tudi za noben drug izvoz agenta ne, zato lahko GIF dolgega dema preseže 10 MB.
Dovoljenja Snemanje zaslona in sistemskega zvoka ne potrebuje, če kak korak ne uspe, pa pove, kateri in zakaj, in ne shrani ničesar.

Vsako orodje zaženeš tudi iz lupine, za skripte in agente brez MCP:

```sh
grip=/Applications/Grip.app/Contents/Resources/grip
$grip                                  # list the tools
$grip list_projects
$grip record_demo '{"url": "http://localhost:5173", "steps": [
  {"type": "Ship it", "into": "#task", "say": "Add a task"},
  {"click": "text=Add task"},
  {"wait": "text=\"Ship it\""}]}'
```

Izpiše odgovor in njegove podatke kot JSON, slike shrani v začasno mapo in izpiše njihove poti.
Če klic ne uspe, se konča z izhodno kodo, različno od nič.

Če izvoz, deljenje, prepis ali demo traja več kot 45 s, klic po tem času odgovori s stanjem `running`, delo pa teče naprej.
`export_status` z vrnjenim id-jem počaka do konca, pri prepisu pa znova pokličeš `transcribe_project`.

## Pod pokrovom
<!-- en under-the-hood d93892bb5a14 -->

Grip stoji na treh pravilih, zato napake, značilne za programe za snemanje zaslona, že zaradi zasnove niso mogoče.

- **Surovi viri, ločene sledi.** Zaslon brez kazalca, kamera, mikrofon, sistemski zvok in tok vhodnih dogodkov.
  Kazalec se znova izriše iz dogodkov in prav zato so mogoči glajenje, skrivanje in učinki klika.
- **En časovni zemljevid.** Vsaka povečava, vsaka beseda v podnapisu in vsak pritisk tipke je zapisan v izvornem času in se v izhod preslika prek enega skupnega zemljevida rezov in sprememb hitrosti.
  Podnapisi in zvok se ujemajo tudi po več sto rezih.
- **Čisto izrisovanje.** Sličica ob času *t* je funkcija projekta in *t*.
  Predogled in izvoz si delita en izrisovalnik WebGPU in en zvočni graf, zato se izvoz s predogledom ujema sličico za sličico.

Tehnologije: Electron in Svelte 5 za aplikacijo, dodatek v Rustu (napi-rs, objc2) za ScreenCaptureKit, AVFoundation, prestrezanje dogodkov s CoreGraphics, Vision in kodiranje z VideoToolbox, sestavljalnik WebGPU, katerega sličice pridejo do VideoToolbox, ne da bi zapustile GPU, WebCodecs za dekodiranje in [mediabunny](https://github.com/Vanilagy/mediabunny) za sestavljanje datotek (muxing).

## Gradnja iz izvorne kode
<!-- en build-from-source ad9e88e41a76 -->

Potrebuješ macOS 15 ali novejši na Macu s čipom Apple silicon, Node 24, Rust in orodja ukazne vrstice Xcode.

```sh
git clone https://github.com/bestboystudio/grip && cd grip
npm ci
npm run build:native   # the Rust addon
npm run dev            # the app, with hot reload
```

Ni časa za snemanje? Ustvari 24-sekundni demo projekt (potrebuje `ffmpeg`) in ga odpri:

```sh
npx electron scripts/fixture/make.ts
npm run dev -- --open ".context/fixtures/Demo #1 ✨ café.grip"
```

Preverjanja poženeš z `npm test`, `npm run check` in `cd native && cargo test`.
