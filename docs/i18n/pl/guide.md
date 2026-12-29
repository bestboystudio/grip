# Przewodnik po Gripie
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
  <a href="guide.md">🇵🇱&nbsp;Polski</a> ·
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
  <sub>Tę stronę przetłumaczyliśmy automatycznie. Coś brzmi nie tak? <a href="https://github.com/bestboystudio/grip/issues/new?template=translation.yml&language=pl&where=guide">Daj nam znać</a></sub>
</p>
<!-- /languages -->

Wszystko, co robi Grip, w jednym pliku: zrzuty i nagrania, prezentacje, automatyczne dopracowanie, edytor, wygląd, eksport, prywatność, skróty i agenci, a na koniec jak to działa i jak zbudować Gripa ze źródeł.
Krótsza wersja to [README](README.md).

## Zrzut albo nagranie jednym skrótem
<!-- en capture-in-one-keystroke 1779d456f672 -->

Naciśnij swój skrót, nawet ten od zrzutów ekranu z macOS, albo kliknij ikonę na pasku menu.
Ekran zamiera pod nakładką Gripa, w ostatnio używanym trybie.
Zaznacz obszar albo kliknij poprzedni: jego kontur nadal tam jest.
Skopiuj go albo nagraj, a zanim skopiujesz, rysuj od razu po zamrożonym ekranie.

Grip czeka na pasku menu, więc nakładka jest na ekranie **8 ms** po naciśnięciu skrótu.
To 12 razy szybciej niż najszybsze mrugnięcie (około 100 ms) i 2 razy szybciej niż jedno machnięcie skrzydeł kolibra (około 20 ms), a w jednym spokojnym uderzeniu serca (około 0,8 s) zmieści się sto razy.
Zamrożony obraz pojawia się jakieś 100 ms później: tyle macOS potrzebuje, żeby oddać obraz ekranu.

<p align="center">
  <img src="../../../.github/readme/capture.webp" width="100%" alt="Nakładka Gripa na zamrożonym ekranie: zaznaczony obszar aplikacji webowej, czerwony prostokąt wokół pola Project name, czerwona strzałka z podpisem „Name it, then create” wskazująca przycisk Create project, żółta kreska pisaka pod nagłówkiem i dwie zapikselowane nazwy projektów. Obok obszaru stoi pasek ze strzałką, prostokątem, pisakiem, tekstem, pikselizacją i sześcioma kolorami, a pod nim pasek z przyciskiem Copy ⌘C.">
</p>

<p align="center">
  <sub>Jeden skrót, parę kresek i ⌘C, a zrzut jest w schowku.</sub>
</p>

- **Nagraj.** Naciśnij **↩︎**, a po odliczaniu 3-2-1 ruszy nagranie.
  Odliczanie pokazuje, czy automatyczny zoom jest włączony, a **Z** go przełącza.
  Przyciskiem źródła wybierasz cały ekran, jedno okno, obszar albo iPhone’a lub iPada przez USB, a przycisk pokazuje Twój ostatni wybór.
  iPhone’a albo iPada trzymaj przez całe nagranie tak samo: jeśli obrócisz go w trakcie, od tego miejsca obraz będzie leżał na boku.
  Kamera, mikrofon i dźwięk systemowy to trzy ikony obok.
  Dźwięk systemowy to wszystko, co grają inne aplikacje, więc głosy z rozmowy też się nagrają.
- **Albo zrób zrzut.** **⌘C** od razu kopiuje obszar, a **Zapisz na biurku** na karcie, która się potem pokaże, zachowa go też jako plik.
  Gdy wybierasz ekran albo okno, **⌘C** kopiuje właśnie je, a okno wychodzi samo, z przezroczystymi rogami.
  Zrzut, który stąd skopiujesz albo zapiszesz, zachowuje kolory Display P3, których używa macOS.
  Wideo wychodzi w sRGB, tak samo jak zrzut dopracowany w edytorze.
- **Najpierw coś dorysuj.** Strzałka, prostokąt, pisak i tekst w sześciu kolorach oraz pikselizacja, każde pod jednym klawiszem (**A R P T B**).
  Pisak zostawia gładką kreskę, która cienieje przy szybkim ruchu, a z rysikiem reaguje na nacisk.
  Strzałkę wygniesz, ciągnąc za kropkę na środku.
  Prostokąt, tekst i zapikselowany fragment możesz przeciągnąć, a cofnąć da się każdą kreskę.
  Gdy wybierzesz narzędzie, **↩︎** też kopiuje zrzut: to, co tu narysujesz, nie trafia do nagrania.
- **Ustaw dokładny rozmiar.** Ciągnij za uchwyty, wpisz wymiary, zablokuj 16:9, 4:3, 1:1 albo 9:16, albo nadaj oknu gotowy rozmiar.
  Rozmiar obszaru jest w pikselach.
  Gotowe rozmiary okna są w punktach: 1280 × 720 daje na ekranie Retina 2560 × 1440 pikseli.
  Żeby zmienić rozmiar okna, Grip potrzebuje uprawnienia „System & App Protection Override” (przed macOS 27 „Dostępność”).
  Na macOS od 27.0 do 27.2 nazywa się ono „Sterowanie urządzeniami i dostęp do danych”.
  Gdy ustawiasz obszar, linie dzielą go na trzy części.
  Niebieskie linie mierzą w pikselach odstęp od krawędzi, które ciągniesz, do tego, co jest na ekranie, a **Shift** na rogu wyrównuje go z obu stron.
  Przytrzymaj **Z**, a lupa powiększy piksele, w które celujesz.
  Dociśnij obszar do krawędzi ekranu, a ekran się cofnie, więc okno przy krawędzi też dostanie margines na zrzucie.
- **Pasek narzędzi sam Cię znajdzie.** Idzie za kursorem na ten ekran, na którym pracujesz, a każdy przycisk po najechaniu pokazuje swoją nazwę i klawisz, jeśli go ma.

### Podczas nagrywania
<!-- en while-you-record 3521b5cb3141 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/ink-light.avif">
    <img src="../../../.github/readme/ink.avif" width="100%" alt="Szkic landing page’a na tapecie z czarnego jedwabiu podświetlonej od błękitu po pomarańcz: na ekranie pojawiają się klawisze ⌥⇧⌘D, czerwona kreska zakreśla nagłówek „Get paid in days, not weeks.”, strzałka zjeżdża do przycisku Start free trial, a linia podkreśla cenę $24. Widok oddala się do całej strony, a kreski znikają.">
  </picture>
</p>

<p align="center">
  <sub>Podczas nagrywania rysuj po ekranie z ⌥⇧⌘D.
  Kreski same znikają.</sub>
</p>

- **Kamera, mikrofon i dźwięk systemowy według jednego zegara**, więc usta zgadzają się z głosem nawet po kilku godzinach.
- **Kółko z kamerą** tuż pod kamerą Maca, więc patrzysz prosto w obiektyw.
  Blednie, gdy na nie najedziesz, da się je przeciągnąć w dowolne miejsce i nie widać go na filmie: kamerę ustawiasz tam podczas montażu.
- **Rysowanie po ekranie** z **⌥⇧⌘D**.
  Kreski znikają z ekranu tak samo, jak znikną na filmie.
- **Notatki prezentera** w przewijanym prompterze, który widzisz tylko Ty.
- **Grip nie wchodzi w kadr.** Jego okna nigdy nie trafiają do nagrania, a ikony na biurku też da się schować.
  Przy kilku ekranach przyciski nagrywania pojawiają się tam, gdzie był pasek narzędzi, i zostają tam, gdziekolwiek pójdzie mysz.
- **Pauza, wznowienie albo usunięcie** nagrania z przycisków nagrywania, z paska menu albo skrótem.
  **Od nowa** to jeden z przycisków nagrywania.
  Zanim zaczniesz od nowa albo usuniesz nagranie, Grip zapyta, żeby nic Ci nie przepadło.
- **Ostrzeżenia, które mają sens.** Grip mówi, że mikrofon milczy albo się odłączył, zanim nagranie pójdzie na marne.

### Prezentuj na rozmowie
<!-- en present-on-a-call 6384687dd0f2 -->

<p align="center">
  <img src="../../../.github/readme/present.webp" width="100%" alt="Prezentacja w Gripie na udostępnionym ekranie: panel przychodów zamrożony pod paskiem prezentacji, a na pasku Capture, tła Frozen, Blank i Live, narzędzia do rysowania z wybranym pisakiem, sześć kolorów, cofanie i czyszczenie. Czerwona kreska zakreśla skok na wykresie MRR growth, czerwona strzałka wskazuje go od słów „Launch day”, a żółta linia podkreśla $84,210 MRR.">
</p>

<p align="center">
  <sub>Prezentacja na rozmowie: ekran zamiera, a pisak już czeka.</sub>
</p>

Udostępnij ekran, naciśnij skrót i kliknij **Prezentuj** na pasku narzędzi.
Ekran pod kursorem zamiera, a pisak już czeka, więc od razu rysujesz dla tych, którzy patrzą.

- **Trzy tła.** Rysuj po zamrożonym ekranie (**1**), po pustej tablicy (**2**) albo po ekranie na żywo (**3**).
  Każde ma własny rysunek i własne cofanie, a jedno płynnie przechodzi w drugie.
  Gdy wracasz z ekranu na żywo do zamrożonego, Grip zamraża go od nowa, z tym, co widać teraz, i bez żadnych rysunków.
- **Narzędzia jak przy zrzucie.** Strzałka, prostokąt, pisak i tekst w sześciu kolorach oraz pikselizacja (**A R P T B**), a do tego gumka (**E**), która usuwa każdy kształt, po którym przejdzie.
  Pikselizacja musi mieć pod sobą piksele, więc działa na zamrożonym ekranie.
  **Wyczyść** usuwa wszystko naraz, a cofnięcie to przywraca.
- **Ekran na żywo nadal jest Twój.** Kreski same z niego znikają po kilku sekundach, tak jak na nagraniu.
  Wybierz wskaźnik (**V**), a mysz i klawisze wrócą do Twoich aplikacji pod paskiem.
  **P** trafia wtedy do aplikacji, więc żeby znów rysować, kliknij pisak na pasku.
- **Pasek, który przesuniesz.** Przeciągnij go za uchwyt na lewym końcu.
  Każdy ekran pamięta, gdzie go zostawiasz, a upuszczony blisko pierwszego miejsca pasek sam tam wraca.
- **Z powrotem do zrzutów i nagrań.** **Przechwyć** na pasku otwiera pasek narzędzi, a skrót albo przycisk zamykania na pasku kończy prezentację.
  **Esc** też ją zamyka, chyba że masz ekran na żywo i wybrany wskaźnik: wtedy ten klawisz dostaje aplikacja, więc najpierw wybierz na pasku jakieś narzędzie.

Gdy inna aplikacja udostępnia Twój ekran, przycisk **Prezentuj** na pasku narzędzi mówi „Udostępniasz ekran”.
Grip nigdy nie zaczyna prezentacji sam: to Ty ją włączasz, więc Ty decydujesz.
W Twoich nagraniach okien Gripa nie ma, ale prezentacja jest po to, żeby ją widzieć, więc aplikacja, która udostępnia ekran, ją pokazuje.

### A potem wyślij, zanim wypadniesz z rytmu
<!-- en then-share-it-before-you-leave-the-flow 2f784d36f712 -->

Każde nagranie kończy się małą kartą:

- **Kopiuj** daje MP4 poniżej 20 MB, gotowe do wklejenia.
  Żeby się zmieścić, dłuższe nagranie schodzi do 30 fps, a potem do mniejszego obrazu.
  Szerokie nagranie dłuższe niż mniej więcej 11 minut już się nie zmieści i Grip o tym powie: przytnij je albo wyeksportuj bez limitu rozmiaru.
- **GIF** poniżej 10 MB, w rozmiarze pod README i zgłoszenia na GitHubie.
- **Link** do strony, która działa, zanim plik w ogóle się wyśle.
- **Edytuj** otwiera cały edytor.

Gdy **Kopiuj** albo **GIF** zrobi już plik, przeciągnij podgląd do innej aplikacji, a plik tam wyląduje.
Zrzut przeciągniesz od razu.
**Ostatnie** na pasku menu otwiera sto ostatnich zrzutów i nagrań oraz ostatnie projekty, z miniaturami, pod datami.

Na karcie zrzutu też jest **Edytuj**, żeby dopracować go pod post.
Zrzut otwiera się w edytorze z takim wyglądem, z jakim zaczynają nowe nagrania.
Wybierz preset, tapetę, marginesy, rogi, cień i kształt: 16:9, 4:5, 1:1 albo 9:16.
Auto i 16:9 pokazują szeroki zrzut w całości, a w pozostałych trzech jego boki zostają poza kadrem, chyba że w oknie **Kadruj** wybierzesz **Zmieść**.
Dorysuj tam kolejne strzałki, prostokąty i tekst, a te narysowane na nakładce przesuń, jak chcesz.
**⌘C** kopiuje obraz, a **⌘S** zapisuje go na biurku, w rozmiarze samego zrzutu, do 8000 px na dłuższym boku.
Tak samo zadziała każdy plik PNG upuszczony na Gripa.

## Dopracowane od razu
<!-- en polished-by-default 04945d09c95c -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/loupe-light.avif">
    <img src="../../../.github/readme/loupe.avif" width="100%" alt="Panel przychodów na tapecie z czarnego jedwabiu podświetlonej od błękitu po pomarańcz: lupa idzie za kursorem wzdłuż wykresu MRR growth i powiększa podpowiedzi z kolejnych dni, sunie w górę do kwot Net new MRR i MRR, a potem powiększa przycisk Export CSV, który zmienia się w Exported.">
  </picture>
</p>

<p align="center">
  <sub>Lupa powiększa jedno miejsce, a reszta panelu zostaje w kadrze.</sub>
</p>

- **Automatyczny zoom.** Włącz go w Ustawieniach, a kliknięcia i pisanie zamienią się w zoomy.
  Domyślnie jest wyłączony, a nagranie wygląda dokładnie tak, jak powstało.
  Wybierz styl: kamera podjeżdża do tego, co robisz, lupa to powiększa, a obraz stoi w miejscu, albo jedno i drugie.
  Gdy przybliża kamera, widok stoi podczas zoomu nieruchomo, a pojedyncze kliknięcie nie dostaje zoomu.
  Wybierz siłę, Delikatny, Średni albo Mocny, zależnie od tego, jak duży tekst ma być na filmie.
  Grip wylicza, jak mocno przybliżyć, z rozmiaru nagrywanego ekranu, dla tekstu 13 pt, bo taki zwykle jest na Macu.
  Gdy taki tekst już dobrze się czyta, a w małym oknie często tak jest, zoomu nie ma.
  Tekstu w Twojej aplikacji Grip nie mierzy, więc jeśli jest mniejszy, naciśnij `Z` w edytorze i dodaj zoom.
  Każdy zoom leży na osi czasu: przesuniesz go, zmienisz jego długość albo go wyłączysz.
  Do wyboru jest ruch płynny albo zwinny, który szybko się zatrzymuje.
- **Lupa.** Powiększ jedno miejsce, a resztę ekranu zostaw w kadrze.
  Stoi nad tym, co robisz, albo idzie za kursorem wzdłuż wykresu czy linijki tekstu.
  Załamuje obraz jak prawdziwe szkło, a jeśli ma się przy tym rozciągać, wybierz elastyczną.
  Wybierz jej rozmiar, a każdy zoom, który dodasz, zachowa ostatnio wybrany wygląd.
- **Ostry tekst z bliska.** Przybliżony tekst jest ostry i w podglądzie, i w eksporcie, i niczego nie trzeba włączać.
- **Kursor, na który miło patrzeć.** Rysowany od nowa ze zdarzeń: wygładzony, przechodzi dokładnie przez każde kliknięcie, znika, gdy stoi, i ma rozmycie ruchu.
  Każde kliknięcie rozchodzi się pulsem po samym ekranie, a lupa i zoomy też go pokazują.
  Możesz też wybrać świetlną falę, miękkie kółko albo pierścień, który zaciska się na kliknięciu, a do tego dźwięki kliknięć, większy rozmiar albo kółko jak przy dotyku.
- **Naciskane klawisze na filmie.** Skróty pojawiają się jako klawisze w stylu macOS, w Twoim układzie klawiatury.
  Wpisywanych liter nie widać nigdy, a skrótów jednoliterowych też nie.
  Przytrzymaj **⇧**, **⌥** albo **⌘** podczas kliknięcia, a na filmie też będzie to widać.
  Włącz „System & App Protection Override”, żeby Grip wiedział, co naciskasz: bez tego nie ma klawiszy na filmie, a pisanie nie daje zoomu.
  Haseł Grip nigdy nie pokazuje.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/captions-light.avif">
    <img src="../../../.github/readme/captions.avif" width="100%" alt="Lista przed premierą zatytułowana Relay 2.0 launch: w rytm głosu duże napisy pokazują słowo po słowie „Okay, launch day.”, „Changelog, done.”, „Demo video, done.” i „Pricing page, done.”, kolejne punkty się odhaczają, a pasek postępu rośnie. Potem pada „And…”, odhacza się ostatni punkt, Go live, a status zmienia się na Live.">
  </picture>
</p>

<p align="center">
  <sub>Napisy słowo po słowie opowiedzą wszystko nawet bez dźwięku.</sub>
</p>

- **Napisy powstają na Twoim Macu.** NVIDIA Parakeet v3 robi transkrypcję na urządzeniu, w 25 językach europejskich, i zna czas każdego słowa.
  W edytorze, w zakładce Napisy, kliknij **Zrób transkrypcję**, a pojawią się i w podglądzie, i w MP4.
  Mogą iść po linijce albo po słowie, pojawiać się płynnie lub się wsuwać.
  Transkrypcję zrobisz też w zakładce Transkrypcja, ale to nie włącza napisów: włącza je **Pokaż napisy** w zakładce Napisy.
  Te 25 języków to angielski, bułgarski, chorwacki, czeski, duński, estoński, fiński, francuski, grecki, hiszpański, litewski, łotewski, maltański, niderlandzki, niemiecki, polski, portugalski, rosyjski, rumuński, słowacki, słoweński, szwedzki, ukraiński, węgierski i włoski.
- **Głos jak ze studia.** DeepFilterNet3 usuwa na Twoim Macu szum tła, de-esser łagodzi ostre „s”, a powolne wyrównywanie głośności podbija ciche fragmenty.
  Twój głos ma -14 LUFS, jak wideo w sieci, a limiter pilnuje, żeby nic nie trzeszczało.
- **Czysty kadr, a reszta to Twoja decyzja.** Nowe nagrania pokazują ekran od krawędzi do krawędzi.
  Wybierz tapetę, a Grip doda marginesy, żeby było ją widać; jedno cofnięcie zdejmuje i tapetę, i marginesy.
  Zaokrąglone rogi i miękki cień ustawisz suwakiem.

## Montuj wideo jak dokument
<!-- en edit-a-video-like-a-doc e6ce922e2919 -->

<p align="center">
  <img src="../../../.github/readme/editor.webp" width="100%" alt="Edytor Gripa: w podglądzie lupa nad przyciskiem Create project i napis pod spodem, w panelu transkrypcji trzy skreślone przerywniki, a na osi czasu zoom i lupa nad klipami rozciętymi w miejscach, gdzie były przerywniki.">
</p>

- **Montaż w transkrypcji.** Zaznacz słowa i naciśnij Delete, a znikną też z wideo.
  Grip znajduje przerywniki, takie jak „yyy”, i długie pauzy: jedno kliknięcie zaznacza je wszystkie, a drugie wycina przerywniki albo skraca pauzy.
  Pauza dłuższa niż 1 s skraca się do 0,5 s, chyba że jest w niej kliknięcie, naciśnięty klawisz albo przewijanie: wtedy Grip jej nie rusza.
  Przerywniki to dźwięki, takie jak „yyy” i „eee”, a nigdy prawdziwe słowa, takie jak „jakby”.
  Grip zna je w 14 z 25 języków: angielskim, czeskim, duńskim, francuskim, hiszpańskim, niderlandzkim, niemieckim, polskim, portugalskim, rosyjskim, słowackim, szwedzkim, ukraińskim i włoskim.
  Kliknij słowo dwa razy, żeby poprawić je w napisach.
- **Oś czasu pod klawiaturę.** `C` tnie, `X` usuwa i dosuwa resztę, `Z` dodaje zoom, a pod `⌘K` są wszystkie polecenia.
  Kopiuj, wklejaj, powielaj i łącz klipy, zresetuj przycięcie albo przywróć wszystko, co wycięte.
  Zoomy, układy kamery i maski leżą na ścieżkach nad wideo, a ścieżka pojawia się dopiero wtedy, gdy coś na niej jest.
  Zaznacz ścieżkę, a cięcie i usuwanie zadziała tylko na niej, reszta zostanie bez zmian.
- **Klipy, które widać.** Na każdym klipie są obrazki z tego, co w nim jest.
  Przeciągnij klip w nowe miejsce, a jego zoomy i napisy pójdą za nim.
- **Przycinanie co do klatki.** Ciągnij za krawędź klipu, a podgląd pokaże właśnie tę klatkę; z lupą przejdziesz o jedną klatkę naraz.
- **Wykadruj** nagranie do tego, co ważne, a zoomy będą celować w to, co zostało w kadrze.
  Podczas kadrowania wybierz kształt, a potem **Wypełnij**, żeby nagranie zajęło go całego, albo **Zmieść**, żeby było w nim widać wszystko.
- **Szybciej, ale bez głosu wiewiórki.** Każdy klip przyspieszysz lub zwolnisz od 0.25× do 8×, a ton zostanie bez zmian.
- **Popraw zdanie narracją.** Naciśnij `V` i mów do wideo od miejsca głowicy, a mikrofon z nagrania pod spodem zamilknie, za to dźwięk systemowy gra dalej.
  Nowy głos Grip ulepsza tak samo, a napisy pokazują to, co mówisz teraz.
- **Dźwięk i kursor osobno w każdym klipie.** Mikrofon i dźwięk systemowy ustawisz od ciszy do 200%, a kursor w jednym klipie możesz ukryć albo wyłączyć mu wygładzanie.
  Podkład muzyczny gra pod całością i leci w pętli bez przerw.
- **Układy kamery.** Obraz w obrazie, pełny ekran, podzielony ekran albo bez kamery, z animacją przy każdej zmianie.
  Podzielony ekran pokazuje całe nagranie w każdym formacie.
  Przy obrazie w obrazie albo bez kamery to format decyduje, ile nagrania widać.
- **Maski.** Rozmyj albo zapikseluj to, czego nikt nie powinien widzieć, albo wyróżnij to, co ważne.
  Naraz działa jedna maska i trzyma się swojego miejsca także podczas zoomu.
  Za przewijaniem nie idzie: gdy strona się przesunie, to, co było zasłonięte, może wyjechać spod maski.
  Maska zasłania wideo, które eksportujesz, a w projekcie zostaje to, co jest pod spodem.
- **Niczego nie zepsujesz.** Surowe nagranie nigdy się nie zmienia.
  Zmiany zapisują się na bieżąco, a każdą możesz cofnąć.

## Po swojemu
<!-- en make-it-yours 623d98ba0875 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/macbook-light.avif">
    <img src="../../../.github/readme/macbook.avif" width="100%" alt="Kalendarz w ramce MacBooka na tapecie z czarnego jedwabiu podświetlonej od błękitu po pomarańcz: widok przybliża się, gdy ktoś przeciąga nowe wydarzenie, wpisuje „Design review”, zaprasza Mayę Chen, wybiera szałwiowy kolor i zapisuje, a potem oddala się do całego laptopa z nowym wydarzeniem w tygodniu.">
  </picture>
</p>

<p align="center">
  <sub>Ramka MacBooka i tapeta, dodane już po nagraniu.</sub>
</p>

<p align="center">
  <img src="../../../.github/readme/wallpapers.webp" width="100%" alt="Siatka 28 tapet Gripa: jasne wiosenne wydmy, ciepłe wydmy o zachodzie słońca, różowe i fioletowe fałdy, gorące kolory na granacie, perłowe fałdy, szary jedwab na czerni oraz neonowe poświaty, smugi i pierścienie.">
</p>

- **166 tapet** w 7 kolekcjach: Wiosna, Zachód słońca, Blask, Energia, Opal, Północ i Neon.
  Każdą rysuje na żywo GPU, więc jest ostra w każdym rozmiarze i formacie.
  Możesz też użyć tapet z macOS, gradientu, koloru albo dowolnego obrazka, z rozmyciem lub bez.
  Własny obrazek dodajesz raz i czeka w każdym projekcie.
- **Obwódka** wokół nagrania, w dowolnym kolorze.
- **Ramki urządzeń**: MacBook, iPhone i iPad.
- **Każdy format:** 16:9, 9:16, 4:5, 1:1 albo własny.
  Auto dopasowuje kształt wideo do nagrania, a szeroki format, taki jak 16:9, też pokazuje całe nagranie.
  Wybierz w menu formatu 1:1, 4:5 albo 9:16, a szerokie nagranie wypełni całą wysokość: boki zostaną poza kadrem, a widok pójdzie za kursorem.
  Z nagrania 16:10 widać w 1:1 około 62% szerokości, w 4:5 50%, a w 9:16 35%.
  Żeby wybrać, którą część widać, otwórz **Kadruj**, wybierz tam kształt, a potem **Wypełnij**: ta część, którą wykadrujesz, wypełni kształt i nigdzie się nie ruszy.
  Wybierz tam **Zmieść**, a całe nagranie zmieści się w tym kształcie, na tle, z zoomami, które działają jak w szerokim wideo.
  W menu formatu widać wtedy „Zmieść w 9:16”, a gdy wybierzesz w nim inny format, nagranie znów wypełni całą wysokość.
- **Style kamery:** okrągła, zaokrąglona albo kwadratowa, z odbiciem lustrzanym lub bez, z usuwaniem tła, podążaniem za twarzą i ukrywaniem, gdy milczysz.
  Kolory zmienisz gotowym stylem albo własnym plikiem LUT `.cube`.
- **Presety** zapisują cały wygląd, razem z obrazkami i opcją **Zmieść**, w przenośnym pliku `.grippreset`.

## Eksportuj i udostępnij
<!-- en export-and-share 2ffaf67b4c94 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/formats-light.avif">
    <img src="../../../.github/readme/formats.avif" width="100%" alt="Jedno nagranie czatu wyeksportowane na trzy sposoby i odtwarzane obok siebie: 16:9 na YouTube, 1:1 na LinkedIn i 9:16 na Reels. W każdym widok trzyma się tego, co się dzieje: otwiera się wątek, pada odpowiedź „Safari + iOS look good. Ship it 🚀”, wysłana klawiszami ⌘↩︎, a na koniec pojawia się reakcja 🎉.">
  </picture>
</p>

<p align="center">
  <sub>Jedno nagranie, trzy formaty.
  W kwadracie i w pionie widok idzie za kursorem, a boki nagrania zostają poza kadrem.</sub>
</p>

- **MP4** w H.264 albo HEVC, od 720p do 4K, przy 30 lub 60 fps.
  Koduje je sprzętowy koder Twojego Maca, z klatkami B, prosto z GPU, więc przy tym samym rozmiarze zostaje więcej szczegółów.
  Jakość idzie od największego pliku do najmniejszego: Studio, Social, Web i Mały plik.
  Na początek ustawione jest Social.
  Wybierz limit rozmiaru, 5, 10, 15 albo 20 MB, a Grip zmieści w nim plik.
- **GIF** z paletą dobraną do każdej sceny, więc kolory nie migoczą, a do tego z liczbą powtórzeń i tymi samymi limitami rozmiaru.
- **Do pliku, do schowka albo pod link.** Eksporty czekają w kolejce w tle, a Ty montujesz dalej; eksport zbiorczy zrobi wiele projektów za jednym razem.
- **Napisy** jako SRT albo VTT, dopasowane do każdego cięcia i każdej zmiany prędkości.
- **Linki** z komentarzami co do sekundy, linki prywatne i licznik wyświetleń.
  Pierwszy link projektu jest publiczny, także ten z karty po nagraniu: obejrzy każdy, kto go ma.
  Jeśli wolisz zacząć od prywatnego, wybierz w edytorze, pod **Udostępnij**, opcję **Link prywatny**, zanim go utworzysz.
  Potem nowy link do wideo jest prywatny albo publiczny, tak jak najnowszy z tych, które projekt jeszcze ma.
  Dotyczy to też linku z karty i od agenta, który nie powie, jaki ma być.
  Z linkami do całego projektu jest tak samo: nowy jest taki jak najnowszy z nich.
  Gdy żadnego już nie ma albo najnowszy się nie wysłał, decyduje to, co było ostatnie: nowy albo zmieniony link, do wideo lub do projektu, albo wybór w polu **Widoczność**.
  Dlatego po usunięciu linku prywatnego następny może być publiczny: zanim go utworzysz, sprawdź **Widoczność** pod **Udostępnij**.
  Gdy zrobisz z linku prywatny, dostanie nowy adres, a stary przestanie działać.
  Wysyłanie rusza dalej po zerwanym połączeniu albo restarcie.
  Udostępnisz też cały projekt do dalszego montażu: druga osoba otworzy go w Gripie z jednego linku.
  Dostanie razem z nim surowe nagranie: to, co wycinasz, to, co jest pod rozmyciem albo inną maską, i każdy naciśnięty klawisz, poza tymi w polach haseł.

## Prywatny z założenia
<!-- en private-by-design 068e677670e3 -->

Nagrywanie, montaż, transkrypcja i usuwanie tła dzieją się na Twoim Macu.
Do nagrywania i montażu nie trzeba konta, a żeby udostępnić link, logujesz się raz do bestboy.dev.
Zalogujesz się i wylogujesz, klikając ikonę na pasku menu prawym przyciskiem.
Udostępniania nie wyłączysz żadnym ustawieniem: wideo albo projekt trafia do sieci tylko wtedy, gdy udostępnisz go Ty albo agent.
W projekcie jest więcej, niż widać na filmie, więc gdy surowe nagranie ma zostać u Ciebie, udostępnij wideo.
Grip wysyła statystyki użycia, na przykład że nagranie albo eksport się udały, i nigdy to, co nagrywasz.
Po zalogowaniu są powiązane z Twoim kontem, a bez logowania mają losowy identyfikator tej instalacji, nigdy niepowiązany z Tobą ani z Twoim kontem.
Liczą też dni, w których używasz Gripa, i kroki konfiguracji, do których docierasz, każdy raz.
Grip mówi o tym przy pierwszym uruchomieniu, a statystyki wyłączysz w Ustawieniach: wychodzi wtedy jeszcze jedna, ostatnia, bez identyfikatora, a identyfikator instalacji znika.
Z ustawionym `DO_NOT_TRACK=1` Grip nie wysyła żadnych, ale aktualizacje nadal sprawdza.
Raporty o awariach zostają na Twoim dysku.
Grip łączy się z siecią w tych sprawach i w żadnych innych:

- **Aktualizacje**, z `github.com`: sprawdza je przy otwarciu i mniej więcej co 4 godziny, a potem pobiera nową wersję.
  Przy sprawdzaniu podaje losowy identyfikator tej instalacji, inny niż ten w statystykach.
- **Statystyki użycia**, do `bestboy.dev`: te opisane wyżej, dopóki ich nie wyłączysz.
- **Model mowy**, z `huggingface.co`: około 670 MB, raz, przy pierwszej transkrypcji, Twojej albo agenta.
- **Twoje konto**, w `bestboy.dev`: gdy się logujesz albo wylogowujesz, a po zalogowaniu także za każdym razem, gdy otwierasz nagranie w edytorze.
- **Linki**, w `bestboy.dev`: gdy wysyłasz wideo lub projekt albo robi to agent, gdy zmieniasz, kto może oglądać, lub usuwasz link, i gdy otwierasz **Udostępnij**, bo Grip sprawdza wtedy liczbę wyświetleń i komentarzy.
  Przerwane wysyłanie rusza dalej, gdy następnym razem otworzysz Gripa.
- **Komentarze pod linkiem**, w `bestboy.dev`: gdy agent je czyta albo na nie odpowiada.
- **Udostępniony projekt**, spod adresu z linku: gdy otwierasz ten link w Gripie.
- **Strona, którą nagrywa agent**, pod adresem, który agent poda: wczytuje się jak w przeglądarce, ze wszystkim, co na niej jest.

Linki, które klikasz, takie jak ten przewodnik w menu Pomoc, otwierają się w Twojej przeglądarce.

Grip mieszka na pasku menu, a otwierany przy logowaniu startuje tam po cichu.
Aktualizacje pobierają się w tle i instalują, kiedy Cię nie ma, nigdy w trakcie nagrywania ani eksportu.

## Skróty
<!-- en shortcuts 59ca4d416da8 -->

| Wszędzie | |
| --- | --- |
| **Twój skrót** | Zrzut albo nagranie: otwiera nakładkę lub zatrzymuje nagranie (ustawisz go na początku albo w Ustawieniach) |
| **⌥⇧⌘P** | Wstrzymaj lub wznów |
| **⌥⇧⌘D** | Rysuj po ekranie podczas nagrywania |
| **⌥⇧⌘⌫** | Usuń nagranie, ale najpierw Grip zapyta |
| **⌥⌘.** | Włącz lub zatrzymaj prompter z notatkami prezentera |

| Na nakładce | |
| --- | --- |
| **↩︎** | Nagraj obszar, okno albo ekran, a z wybranym narzędziem do rysowania skopiuj zrzut |
| **Z** | Podczas odliczania: włącz lub wyłącz automatyczny zoom |
| **⌘C** | Kopiuj zrzut |
| **A R P T B** | Strzałka, prostokąt, pisak, tekst, pikselizacja |
| **Z** (przytrzymaj) | Gdy ustawiasz obszar: lupa nad nim |
| **⇧** (przytrzymaj) | Na rogu: równe odstępy z obu stron |
| **Esc** | Zamknij nakładkę |

| Podczas prezentacji | |
| --- | --- |
| **1** / **2** / **3** | Zamrożony ekran / pusta tablica / ekran na żywo |
| **A R P T B** / **E** | Strzałka, prostokąt, pisak, tekst, pikselizacja / gumka |
| **V** | Wskaźnik: na ekranie na żywo mysz i klawisze wracają do Twoich aplikacji, dopóki nie klikniesz narzędzia na pasku |
| **⌘Z** | Cofnij |
| **Twój skrót** / **Esc** | Zamknij prezentację / też ją zamknij, chyba że masz ekran na żywo i wybrany wskaźnik |

| W edytorze | |
| --- | --- |
| **Spacja** | Odtwórz lub wstrzymaj |
| **C** albo **⌘B** | Podziel przy głowicy |
| **Q** / **W** | Usuń początek klipu, aż do głowicy / jego koniec, od głowicy dalej |
| **S** albo przytrzymaj **⌥** | Narzędzie podziału |
| **X** | Usuń i dosuń resztę |
| **Z** / **1**-**9**, **0** / **E** | Dodaj zoom / ustaw jego poziom od 1.5× do 6× / włącz go lub wyłącz |
| **B** | Dodaj rozmycie |
| **L** / **M** | Dodaj układ kamery / wycisz klip |
| **V** | Nagraj narrację, a potem ją zatrzymaj |
| **← →** / **↑ ↓** | Przejdź o 0,5 s (z **⇧** o 1 s) / skacz między cięciami |
| **Home** / **End** | Przejdź na początek / na koniec |
| **⌘C** / **⌘V** / **⌘D** | Kopiuj / wklej przy głowicy / powiel |
| **⌘X** / **⌘A** | Wytnij zaznaczone, żeby wkleić gdzie indziej / zaznacz wszystko |
| **⌘Z** / **⇧⌘Z** | Cofnij / przywróć |
| **⌘+** / **⌘-** / **⌘0** | Przybliż oś czasu / oddal / pokaż całą |
| **⌘E** / **⇧⌘E** | Powtórz ostatni eksport, a za pierwszym razem otwórz menu eksportu / otwórz to menu |
| **⌘C** / **⌘S** | Zrzut: kopiuj obraz / zapisz go na biurku |
| **⌘O** / **⌘I** | Otwórz projekt / importuj wideo |
| **⇧⌘R** | Pokaż projekt w Finderze |
| **⌘,** | Otwórz Ustawienia |
| **⌘K** | Menu poleceń: wszystkie polecenia, z wyszukiwaniem |

| W oknie Kadruj | |
| --- | --- |
| **← → ↑ ↓** | Przesuń kadr o 1 px, a z **⇧** o 10 px |
| **⇧** / **⌥** (przytrzymaj) | Gdy zmieniasz rozmiar: zachowaj kształt / zmieniaj rozmiar od środka |
| **↩︎** / **Esc** | Wykadruj / zamknij bez zmian |

Gripem możesz sterować z Raycasta, Skrótów albo skryptu, przez linki `grip://`:

```sh
open "grip://record?mode=area"   # opens the picker, and you start the recording; also display, window, device; no mode opens the last one
open "grip://stop"               # finishes the recording
open "grip://open?path=/Users/me/Movies/Demo.grip"
open "grip://open?url=https://bestboy.dev/v/x7Kq2mP9aB3c"   # a shared project
```

## Agenci
<!-- en agents d8ced593cb7e -->

Grip jest serwerem MCP: aplikacje z agentami AI przejrzą Twoje projekty, potną je, przyspieszą, dodadzą zoomy i napisy, wyeksportują je i udostępnią.
Gdy projekt jest otwarty w edytorze, zmiany agenta pojawiają się w nim na Twoich oczach, jako jeden krok, który możesz cofnąć.
Agent czyta też komentarze, które zespół zostawia pod linkiem: każdy z chwilą i miejscem na filmie, razem z klatką.
Poprawia to, o co proszą, a potem odpowiada w każdym wątku i go zamyka.
Żadne narzędzie niczego nie usuwa, eksport nigdy nie nadpisuje pliku, a agent, który potrzebuje Gripa, sam uruchamia go na pasku menu.

Dodaj Gripa do Claude Code:

```sh
claude mcp add --scope user grip -- /Applications/Grip.app/Contents/Resources/grip-mcp
```

W Claude Desktop dopisz go do `~/Library/Application Support/Claude/claude_desktop_config.json`.
Grok Build (dawniej Cursor) przyjmie ten sam JSON w `~/.cursor/mcp.json`, a Devin Desktop (dawniej Windsurf) w `~/.config/devin/mcp_config.json`:

```json
{
  "mcpServers": {
    "grip": { "command": "/Applications/Grip.app/Contents/Resources/grip-mcp" }
  }
}
```

Komenda i JSON są w Ustawieniach, w sekcji Agenci, z przyciskami Kopiuj.

Agent, który zmienia aplikację webową, może nagrać tę zmianę, gdy przy klawiaturze nie ma nikogo.
`record_demo` otwiera stronę tam, gdzie nikt jej nie widzi, i klika, najeżdża, pisze, naciska klawisze, przewija i czeka, a kursor porusza się jak prowadzony ręką.
Wychodzi z tego zwykły projekt Gripa z płynnym kursorem, efektami kliknięć i automatycznym zoomem, jeśli masz go włączonego w Ustawieniach, a do tego MP4, GIF, po jednej klatce z każdego kroku i link, jeśli agent o niego poprosi.
To, jak mocno przybliża, zależy od wybranej siły i od rozmiaru strony.
Przy domyślnym rozmiarze, 1440 × 900, i bez presetu siła, od której zaczynasz, czyli Delikatny, pokazuje demo w całości, bez zoomu.
Średni przybliża do 1.3×, a Mocny do 1.65×.
`say` w kroku podpisuje go i staje się rozdziałem pod linkiem.
Gdy agent poda link do wcześniejszego demo, nowy film zostanie jego następną wersją, więc pull request albo czat z tym linkiem pokaże poprawkę bez nowego posta.
Pliki trafiają do folderu ostatniego eksportu, a gdy jeszcze żadnego nie było, na biurko.
Limit rozmiaru ich nie dotyczy, tak jak żadnego eksportu, który robi agent, więc GIF z długiego demo może przekroczyć 10 MB.
Nie potrzeba do tego uprawnienia „Nagrywanie ekranu i dźwięku systemowego”, a krok, który się nie uda, mówi, który to i dlaczego, i niczego po sobie nie zostawia.

Każde narzędzie uruchomisz też z powłoki, ze skryptu albo agentem bez MCP:

```sh
grip=/Applications/Grip.app/Contents/Resources/grip
$grip                                  # list the tools
$grip list_projects
$grip record_demo '{"url": "http://localhost:5173", "steps": [
  {"type": "Ship it", "into": "#task", "say": "Add a task"},
  {"click": "text=Add task"},
  {"wait": "text=\"Ship it\""}]}'
```

Komenda wypisuje odpowiedź i jej dane jako JSON, zapisuje obrazy w folderze tymczasowym i podaje ich ścieżki, a gdy coś się nie uda, kończy się kodem innym niż zero.

Gdy eksport, udostępnianie, transkrypcja albo demo trwa ponad 45 s, narzędzie odpowiada po tym czasie ze stanem `running`, a praca toczy się dalej.
`export_status` z podanym id czeka na resztę, a przy transkrypcji agent wywołuje `transcribe_project` jeszcze raz.

## Pod maską
<!-- en under-the-hood d93892bb5a14 -->

Grip stoi na trzech zasadach, więc typowe błędy programów do nagrywania ekranu nie mają tu jak powstać.

- **Surowe źródła na osobnych ścieżkach.** Ekran bez kursora, kamera, mikrofon, dźwięk systemowy i strumień zdarzeń z myszy i klawiatury.
  Kursor jest rysowany od nowa ze zdarzeń i dzięki temu da się go wygładzić, ukryć i dodać mu efekty kliknięć.
- **Jedna mapa czasu.** Każdy zoom, każde słowo napisów i każdy klawisz żyje w czasie źródła i trafia na film przez jedną wspólną mapę cięć i zmian prędkości.
  Napisy i dźwięk zgadzają się nawet po setkach cięć.
- **Czysty render.** Klatka w chwili *t* to funkcja projektu i *t*.
  Podgląd i eksport mają wspólny renderer WebGPU i wspólny graf dźwięku, więc eksport zgadza się z podglądem klatka w klatkę.

Z czego jest zrobiony: aplikacja w Electronie i Svelte 5, dodatek w Ruście (napi-rs, objc2) do ScreenCaptureKit, AVFoundation, zdarzeń z CoreGraphics, Vision i kodowania w VideoToolbox, kompozytor WebGPU, którego klatki trafiają do VideoToolbox bez wychodzenia z GPU, WebCodecs do dekodowania i [mediabunny](https://github.com/Vanilagy/mediabunny) do składania plików.

## Zbuduj ze źródeł
<!-- en build-from-source ad9e88e41a76 -->

Potrzebujesz macOS 15 lub nowszego na Apple silicon, Node 24, Rusta i narzędzi wiersza poleceń Xcode.

```sh
git clone https://github.com/bestboystudio/grip && cd grip
npm ci
npm run build:native   # the Rust addon
npm run dev            # the app, with hot reload
```

Nie masz czasu nagrywać? Wygeneruj 24-sekundowy projekt demo (potrzebny jest `ffmpeg`) i otwórz go:

```sh
npx electron scripts/fixture/make.ts
npm run dev -- --open ".context/fixtures/Demo #1 ✨ café.grip"
```

Testy uruchomisz przez `npm test`, `npm run check` i `cd native && cargo test`.
