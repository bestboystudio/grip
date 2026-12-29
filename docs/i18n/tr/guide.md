# Grip Kılavuzu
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
  <a href="../sv/guide.md">🇸🇪&nbsp;Svenska</a> ·
  <a href="../vi/guide.md">🇻🇳&nbsp;Tiếng&nbsp;Việt</a> ·
  <a href="guide.md">🇹🇷&nbsp;Türkçe</a> ·
  <a href="../el/guide.md">🇬🇷&nbsp;Ελληνικά</a> ·
  <a href="../bg/guide.md">🇧🇬&nbsp;Български</a> ·
  <a href="../uk/guide.md">🇺🇦&nbsp;Українська</a> ·
  <a href="../ko/guide.md">🇰🇷&nbsp;한국어</a> ·
  <a href="../ja/guide.md">🇯🇵&nbsp;日本語</a> ·
  <a href="../zh-Hans/guide.md">🇨🇳&nbsp;简体中文</a> ·
  <a href="../zh-Hant/guide.md">🇹🇼&nbsp;繁體中文</a>
</p>

<p align="center">
  <sub>Bu sayfayı otomatik olarak çevirdik. Bir şey tuhaf mı duruyor? <a href="https://github.com/bestboystudio/grip/issues/new?template=translation.yml&language=tr&where=guide">Bize bildir</a></sub>
</p>
<!-- /languages -->

Grip ne yapıyorsa hepsi bu dosyada: ekran yakalama, sunum, kendiliğinden gelen dokunuşlar, düzenleyici, görünümler, dışa aktarma, gizlilik, kısayollar, ajanlar, nasıl çalıştığı ve nasıl derlendiği.
Kısası [README](README.md) dosyasında.

## Tek kısayolla yakala
<!-- en capture-in-one-keystroke 1779d456f672 -->

Kendi kısayoluna bas, macOS’in ekran görüntüsü tuşları da olur, ya da menü çubuğundaki simgeye tıkla.
Ekran donar, Grip de en son kullandığın modda açılır.
Bir alanı sürükleyerek seç ya da son alanına tıkla: çizgisi hâlâ yerinde.
Kopyala ya da kayda al, kopyalamadan önce de doğrudan donmuş ekranın üzerine çiz.

Grip menü çubuğunda bekler, o yüzden kısayolundan **8 ms** sonra karşında.
Bu, en hızlı göz kırpmadan (yaklaşık 100 ms) 12 kat, sinek kuşunun tek kanat çırpışından (yaklaşık 20 ms) 2 kat hızlı.
Dinlenirken tek bir kalp atışına da (yaklaşık 0,8 saniye) yüz kere sığar.
Donmuş görüntü ondan yaklaşık 100 ms sonra gelir: macOS’in bir ekranı vermesi o kadar sürüyor.

<p align="center">
  <img src="../../../.github/readme/capture.webp" width="100%" alt="Donmuş ekranın üzerinde Grip’in seçim ekranı: bir web uygulamasında seçilmiş bir alan. Project name alanının çevresinde kırmızı bir kutu var, “Name it, then create” yazısından Create project düğmesine kırmızı bir ok gidiyor, başlığın altı sarı kalemle çizili, iki proje adı da pikselleştirilmiş. Alanın yanındaki araç şeridinde ok, dikdörtgen, kalem, metin, pikselleştirme ve altı renk, altındaki çubukta da Copy ⌘C düğmesi duruyor.">
</p>

<p align="center">
  <sub>Tek kısayol, birkaç çizim, ⌘C ile de panonda.</sub>
</p>

- **Kayda al.** **↩︎** tuşuna bas, kayıt 3-2-1 geri sayımından sonra başlar.
  Otomatik yakınlaştırmanın açık olup olmadığını geri sayımda görürsün, **Z** açıp kapatır.
  Kaynak düğmesinden ekranın tamamını, tek bir pencereyi, bir alanı ya da USB ile bağlı bir iPhone veya iPad seçersin, en son ne seçtiysen düğmede o yazar.
  iPhone’u ya da iPad’i kayıt boyunca aynı yönde tut: ortasında çevirirsen ondan sonrası yan yatmış oynar.
  Kameranın, mikrofonun ve sistem sesinin de hemen yanında birer simgesi var.
  Sistem sesi, öteki uygulamalarının çaldığı her şeydir, yani görüşmedeki sesler de içindedir.
- **Ya da ekran görüntüsü al.** **⌘C** alanı hemen kopyalar, ardından çıkan karttaki **Masaüstüne kaydet** onu dosya olarak saklar.
  Ekran ya da pencere seçerken **⌘C** onu kopyalar, pencere de tek başına, saydam köşelerle çıkar.
  Buradan kopyaladığın ya da kaydettiğin ekran görüntüsü, macOS’in kullandığı Display P3 renklerini korur.
  Videolar sRGB olur, düzenleyicide süslediğin ekran görüntüsü de öyle.
- **Önce üzerine çiz.** Altı renkte ok, dikdörtgen, kalem ve metin, bir de pikselleştirme, her birinin tuşu ayrı (**A R P T B**).
  Kalemin çizgisi akıcıdır, hızlandıkça ya da tablet kalemine az bastıkça incelir.
  Oku bükmek için ortasındaki noktayı sürükle.
  Kutuyu, metni ya da pikselleştirdiğin yeri sürükleyip taşırsın, her çizgi de geri alınır.
  Bir araç seçtiğin anda **↩︎** da ekran görüntüsünü kopyalar: buradaki çizimler kayda girmez.
- **Boyutunu tam ver.** Tutamakları sürükle, boyutu yaz, 16:9, 4:3, 1:1 ya da 9:16 oranını kilitle ya da pencereyi hazır bir boyuta getir.
  Alanın boyutu pikseldir.
  Pencerenin hazır boyutları ise nokta: 1280 × 720, Retina ekranda 2560 × 1440 piksel çıkar.
  Grip’in pencereyi boyutlandırması için System & App Protection Override izni gerekir (macOS 27 öncesinde Erişilebilirlik).
  macOS 27.0 ile 27.2 arasında bu iznin adı Aygıt Denetimi ve Veri Erişimi.
  Sen boyutlandırırken çizgiler alanı üçe böler.
  Mavi çizgiler, sürüklediğin kenarlarla ekrandakiler arasındaki boşluğu piksel olarak ölçer, köşedeyken **Shift** iki yanı eşitler.
  **Z** tuşunu basılı tut, nişan aldığın piksellerin üzerinde cam bir büyüteç açılsın.
  Alanı ekranın kenarına it, ekran geri çekilsin, kenara dayalı bir pencerenin de ekran görüntüsünde boşluğu olsun.
- **Araç çubuğu seni bulur.** İmlecinin peşinden, çalıştığın ekrana gelir, üzerine geldiğin düğmenin adını, varsa tuşunu da gösterir.

### Kayıt sırasında
<!-- en while-you-record 3521b5cb3141 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/ink-light.avif">
    <img src="../../../.github/readme/ink.avif" width="100%" alt="Maviden turuncuya ışıklandırılmış siyah ipek bir duvar kâğıdının önünde bir açılış sayfası taslağı: ekranda ⌥⇧⌘D tuşları göründükten sonra kırmızı kalem “Get paid in days, not weeks.” başlığını daire içine alıyor, bir ok aşağıya, Start free trial düğmesine iniyor, $24 fiyatının altı da çiziliyor. Görüntü sayfanın tamamı görünene kadar uzaklaşıyor, çizgiler silinip gidiyor.">
  </picture>
</p>

<p align="center">
  <sub>Kayıt yaparken ⌥⇧⌘D ile ekrana çiz.
  Çizgiler kendiliğinden silinir.</sub>
</p>

- **Kamera, mikrofon ve sistem sesi aynı saate göre** kayda girer, dudakların saatler sonra bile sesinle aynı anda oynar.
- **Kamera baloncuğu** kameranın hemen altında durur, sen de objektife bakarsın.
  Üzerine gelince soluklaşır, istediğin yere sürüklenir, videoya girmez: kameranın videodaki yerini düzenlerken seçersin.
- **⌥⇧⌘D** ile **ekrana çiz**.
  Çizgiler ekranda nasıl siliniyorsa videoda da öyle silinir.
- **Konuşmacı notların** yalnızca senin gördüğün bir prompterde akar.
- **Grip görüntüye girmez.** Pencereleri kayıtta hiç çıkmaz, istersen masaüstü simgelerini de gizler.
  Birkaç ekranın varsa kontroller, araç çubuğunun olduğu ekranda açılır, fare nereye giderse gitsin orada kalır.
- Kaydı kontrollerden, menü çubuğundan ya da kısayolla **duraklat, devam ettir ya da sil**.
  **Baştan al** ise kontrollerdeki bir düğme.
  Baştan alırken de silerken de Grip, kayıt gitmeden önce sorar.
- **İşine yarayan uyarılar.** Mikrofonundan ses gelmezse ya da bağlantısı koparsa Grip bunu kayıt boşa gitmeden söyler.

### Görüşmede sunum yap
<!-- en present-on-a-call 6384687dd0f2 -->

<p align="center">
  <img src="../../../.github/readme/present.webp" width="100%" alt="Grip’le paylaşılan bir ekranda sunum: sunum çubuğunun altında donmuş bir gelir paneli. Çubukta Capture düğmesi, Frozen, Blank ve Live arka planları, kalemi seçili çizim araçları, altı renk, geri alma ve temizleme düğmeleri var. Kırmızı kalem MRR büyüme grafiğindeki sıçramayı daire içine almış, “Launch day” yazısından oraya kırmızı bir ok gidiyor, $84,210 MRR rakamının altı da sarıyla çizili.">
</p>

<p align="center">
  <sub>Görüşmede sunum: ekran donar, kalem hazırdır.</sub>
</p>

Ekranını paylaş, kısayoluna bas, araç çubuğunda **Sunum yap** düğmesine tıkla.
İmlecinin olduğu ekran donar, kalem de hazırdır, yani izleyenlere hemen çizerek anlatmaya başlarsın.

- **Üç arka plan.** Donmuş ekrana (**1**), boş tahtaya (**2**) ya da canlı ekrana (**3**) çiz.
  Her birinin çizimi de geri alması da ayrıdır, birinden ötekine yumuşakça geçilir.
  Canlı ekrandan donmuş ekrana döndüğünde Grip ekranı o anki hâliyle dondurur, üzerinde hiç çizgi olmaz.
- **Araçlar ekran görüntüsündekilerle aynı.** Altı renkte ok, dikdörtgen, kalem ve metin, yanında pikselleştirme (**A R P T B**), bir de üzerinden geçtiği her şekli silen silgi (**E**).
  Pikselleştirmek için altta piksel olması gerekir, o yüzden bu araç donmuş ekranda çalışır.
  **Tümünü temizle** ne varsa tek seferde siler, geri alırsan hepsi döner.
- **Canlı ekran yine senin.** Oradaki çizgiler, kayıttaki gibi, birkaç saniye sonra kendiliğinden silinir.
  İşaretçiyi seç (**V**), çubuğun altındaki uygulamaların fareyi ve tuşları geri alsın.
  Ondan sonra bastığın **P** de uygulamana gider, yeniden çizmek için çubuktaki kaleme tıkla.
- **Çubuk yer değiştirir.** Sol ucundaki tutamağından sürükle.
  Her ekranda bıraktığın yerde kalır, ilk yerine yakın bırakırsan oraya geri oturur.
- **Yakalamaya geri dön.** Çubuktaki **Yakala** düğmesi araç çubuğunu açar, sunumu ise kısayolun ya da çubuğun kapatma düğmesi kapatır.
  **Esc** de kapatır, canlı ekranda işaretçi seçiliyse kapatmaz: o tuş uygulamana gider, o yüzden önce çubuktan bir araç seç.

Başka bir uygulama ekranını paylaşıyorsa araç çubuğundaki **Sunum yap** düğmesinde “Ekranın paylaşılıyor” yazar.
Grip hiçbir zaman kendi kendine sunum başlatmaz: onu açan da sensin, seçen de.
Grip kendi pencerelerini senin kayıtlarından uzak tutar, ama sunum görülsün diye orada, o yüzden ekranını paylaşan uygulama onu gösterir.

### Konu soğumadan paylaş
<!-- en then-share-it-before-you-leave-the-flow 2f784d36f712 -->

Her kayıt küçük bir kartla biter:

- **Kopyala**, 20 MB altında kalan, yapıştırmaya hazır bir MP4 verir.
  Uzun bir kayıt sığsın diye önce 30 fps’e iner, sonra görüntüsü küçülür.
  Yaklaşık 11 dakikayı geçen geniş bir kayıt sığmaz, Grip de bunu söyler: kısalt ya da boyut sınırı koymadan dışa aktar.
- **GIF**, 10 MB altında, GitHub README’lerine ve issue’larına göre boyutlanmış bir GIF verir.
- **Bağlantı**, daha yükleme bitmeden çalışan bir paylaşım sayfası açar.
- **Düzenle**, düzenleyicinin tamamını getirir.

**Kopyala** ya da **GIF** dosyayı hazırladıktan sonra önizlemeyi başka bir uygulamaya sürükleyip oraya bırak.
Ekran görüntüsü için beklemek yok, hemen sürükle.
Menü çubuğundaki **Son Kullanılanlar**, son yüz ekran görüntünü ve kaydını, bir de son projelerini tarih başlıkları altında, küçük resimleriyle tutar, birine tıklayınca yeniden açılır.

Ekran görüntüsünün kartında da **Düzenle** var, paylaşmadan önce süsle diye.
Görüntü düzenleyicide, yeni kayıtların başladığı görünümle açılır.
Ön ayarı, duvar kâğıdını, kenar boşluğunu, köşeleri, gölgeyi ve oranı seç: 16:9, 4:5, 1:1 ya da 9:16.
“Otomatik” ve 16:9 geniş bir ekran görüntüsünün tamamını gösterir.
Öteki üçünde yanları dışarıda kalır, kalmasın istersen **Kırp** penceresinde **Sığdır** seç.
Orada yeni ok, kutu ve metin de çizersin, seçim ekranında çizdiklerini de taşırsın.
**⌘C** resmi kopyalar, **⌘S** masaüstüne kaydeder, hem de ekran görüntüsünün kendi boyutunda, uzun kenarı en fazla 8000 px.
Elindeki bir PNG dosyasını Grip’in üzerine bırak, aynısını onunla da yap.

## Hiç uğraşmadan güzel
<!-- en polished-by-default 04945d09c95c -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/loupe-light.avif">
    <img src="../../../.github/readme/loupe.avif" width="100%" alt="Maviden turuncuya ışıklandırılmış siyah ipek bir duvar kâğıdının önünde bir gelir paneli: cam büyüteç MRR büyüme grafiği boyunca imleci takip edip her günün ipucunu büyütüyor, yukarıya, Net new MRR ve MRR rakamlarına süzülüyor, sonra da yazısı Exported olan Export CSV düğmesini büyütüyor.">
  </picture>
</p>

<p align="center">
  <sub>Cam büyüteç tek bir noktayı büyütür, panelin geri kalanı görünmeye devam eder.</sub>
</p>

- **Otomatik yakınlaştırma.** Ayarlar’da aç, Grip tıkladığın ve yazdığın yere yaklaşsın.
  Sen açana kadar kapalıdır: kayıt, nasıl yaptıysan öyle oynar.
  Bir stil seç: ya görüntü çalıştığın yere yaklaşır ya görüntü yerinde dururken bir cam büyüteç orayı büyütür ya da ikisi birden olur.
  “Kamera” stilinde görüntü yaklaştıktan sonra sabit durur, tek başına kalan bir tıklamaya ise yaklaşmaz.
  Metin videoda ne kadar büyük görünsün istiyorsan ona göre bir düzey seç: “Hafif”, “Dengeli” ya da “Yakın”.
  Ne kadar yaklaşacağını Grip, kayda aldığın ekranın boyutundan hesaplar, Mac’te metnin normal boyu olan 13 puntoya göre.
  Metin zaten rahat okunuyorsa, ki küçük bir pencerede çoğu zaman öyledir, hiç yaklaşmaz.
  Grip uygulamandaki metni ölçmez, seninki daha küçükse düzenleyicide `Z` tuşuna basıp yakınlaştırmayı kendin ekle.
  Her yakınlaştırma zaman çizelgesinde durur, yerini ya da süresini değiştirir, istersen kapatırsın.
  Hareketi de seçersin: yumuşak bir süzülüş ya da çabucak yerine oturan, odaklı bir hareket.
- **Cam büyüteç.** Tek bir noktayı büyüt, ekranın kalanı görünmeye devam etsin.
  Büyüteç çalıştığın yerde sabit durur ya da bir grafik veya bir satır boyunca imleci takip eder.
  Görüntüyü gerçek cam gibi büker, esnesin istersen “Akışkan” olur.
  Boyutunu bir kez seç, eklediğin her yeni yakınlaştırma en son seçtiğin görünümle gelir.
- **Yakından da net metin.** Yaklaştığın metin önizlemede de dışa aktardığın videoda da net kalır, bunun için bir şey açman gerekmez.
- **İzlemesi keyifli bir imleç.** Kaydedilen hareketlerinden yeniden çizilir: akıcıdır, her tıklamanın tam üzerinden geçer, hareketsizken gizlenir, hareket bulanıklığı da vardır.
  Her tıklamada ekranın kendisi bir an kabarır, büyüteçte de yakınlaştırmada da bunu görürsün.
  İstersen ışıklı bir dalga, yumuşak bir daire ya da tıkladığın yere kilitlenen bir odak halkası seç.
  Tıklama sesi, daha büyük bir imleç ve parmak ucu gibi bir daire de var.
- **Bastığın tuşlar ekranda.** Kısayollar, kendi klavye düzeninle macOS tuşları olarak görünür.
  Yazdığın harfler hiç görünmez, tek harflik kısayollar da öyle.
  Tıklarken **⇧**, **⌥** ya da **⌘** tuşunu basılı tutarsan video onu da gösterir.
  Grip tuşlarını görebilsin diye System & App Protection Override iznini ver: bu izin yoksa ekranda tuş da çıkmaz, Grip yazdığın yere de yaklaşmaz.
  Parola alanları gizli kalır.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/captions-light.avif">
    <img src="../../../.github/readme/captions.avif" width="100%" alt="Relay 2.0 launch başlıklı bir lansman listesi: bir ses anlatırken kelime kelime beliren büyük altyazıda “Okay, launch day.”, “Changelog, done.”, “Demo video, done.” ve “Pricing page, done.” yazıyor, bu sırada maddeler tek tek işaretleniyor, ilerleme çubuğu da doluyor. Sonra “And…” yazıyor, son madde olan Go live işaretleniyor ve durum Live oluyor.">
  </picture>
</p>

<p align="center">
  <sub>Kelime kelime altyazı, ses kapalıyken bile hikâyeyi anlatır.</sub>
</p>

- **Altyazın Mac’inde yazılır.** NVIDIA Parakeet v3, 25 Avrupa dilini kendi Mac’inde yazıya döker (Türkçe hariç), her kelimenin zamanını da bilir.
  Düzenleyicinin Altyazı sekmesinde **Transkript oluştur** düğmesine tıkla, altyazı önizlemede de MP4’te de görünsün.
  Satır satır mı gelsin, kelime kelime mi, yerinde mi belirsin, kayarak mı gelsin, sen seç.
  Transkript sekmesi de konuşmanı yazıya döker ama altyazıyı açmaz, onu Altyazı sekmesindeki **Altyazıyı göster** açar.
  O 25 dil şunlar: Almanca, Bulgarca, Çekçe, Danca, Estonca, Felemenkçe, Fince, Fransızca, Hırvatça, İngilizce, İspanyolca, İsveççe, İtalyanca, Lehçe, Letonca, Litvanca, Macarca, Maltaca, Portekizce, Rumence, Rusça, Slovakça, Slovence, Ukraynaca ve Yunanca.
- **Stüdyodan çıkmış gibi bir ses.** DeepFilterNet3 arka plan gürültüsünü Mac’inde kısar, bir de-esser sert S seslerini yumuşatır, yavaş çalışan bir dengeleyici de alçak sesle söylediklerini duyulur tutar.
  Sesin, internetteki videolar gibi -14 LUFS düzeyinde çalar, bir sınırlayıcı (limiter) da ses patlamasını önler.
- **Sade bir görüntü, gerisi sana kalmış.** Yeni kayıtlar ekranı kenardan kenara gösterir.
  Bir duvar kâğıdı seç, Grip o görünsün diye kenar boşluğu da eklesin, bir kez geri alınca ikisi de gider.
  Köşeleri yuvarlatmak ve yumuşak bir gölge eklemek birer kaydırıcıya bakar.

## Videoyu metin gibi düzenle
<!-- en edit-a-video-like-a-doc e6ce922e2919 -->

<p align="center">
  <img src="../../../.github/readme/editor.webp" width="100%" alt="Grip düzenleyicisi: önizlemede Create project düğmesinin üzerinde cam bir büyüteç, onun altında da altyazı var. Transkript panelinde üç dolgu kelimesinin üstü çizili. Zaman çizelgesinde klipler, dolgu kelimelerinin çıkarıldığı yerlerden bölünmüş, üzerlerinde de bir yakınlaştırma ve bir büyüteç duruyor.">
</p>

- **Transkriptten düzenle.** Kelimeleri seç, Delete tuşuna bas, videodan da gitsinler (Türkçe konuşmanın transkripti olmuyor).
  Grip dolgu kelimelerini ve uzun duraklamaları bulur: ilk tıklama hepsini işaretler, ikincisi kelimeleri çıkarır ya da duraklamaları kısaltır.
  1 saniyeden uzun bir duraklama 0,5 saniyeye iner, ama o sırada tıkladıysan, bir tuşa bastıysan ya da sayfayı kaydırdıysan Grip ona dokunmaz.
  Dolgu kelimeleri “um” ve “uh” gibi seslerdir, “like” gibi gerçek kelimeler değil.
  Grip bunları 25 dilin 14’ünde tanır: Almanca, Çekçe, Danca, Felemenkçe, Fransızca, İngilizce, İspanyolca, İsveççe, İtalyanca, Lehçe, Portekizce, Rusça, Slovakça ve Ukraynaca.
  Altyazıda yanlış çıkan kelimeyi düzeltmek için ona çift tıkla.
- **Klavyeyle çalışan bir zaman çizelgesi.** `C` böler, `X` boşluksuz siler, `Z` yakınlaştırma ekler, `⌘K` de her işlemi önüne getirir.
  Kopyala, yapıştır, çoğalt, klipleri birleştir, kısaltmayı sıfırla ya da çıkardığın her şeyi geri getir.
  Yakınlaştırmalar, kamera yerleşimleri ve maskeler videonun üstündeki kanallarda durur, bir kanal da içine bir şey girince ortaya çıkar.
  Bir kanal seç, bölme ve silme yalnızca onda çalışsın, ötekiler olduğu gibi kalsın.
- **İçini gördüğün klipler.** Her klibin üzerinde, içinde ne varsa onun görüntüleri var.
  Klibi yeni bir yere sürükle, yakınlaştırmaları da altyazısı da onunla gelsin.
- **Karesi karesine kısalt.** Klibin kenarını sürükle, önizleme tam o kareyi göstersin, açılan büyüteçle de kare kare ilerle.
- Kaydı yalnızca önemli yeri kalana kadar **kırp**, yakınlaştırmalar da kırptığın alanın içinde kalır.
  **Kırp** penceresinde bir oran seç, sonra kayıt onu doldursun istersen **Doldur**, tamamı içinde kalsın istersen **Sığdır** de.
- **Sincap sesi olmadan hız.** Her klibin hızını 0.25× ile 8× arasında ayarla, sesin tonu aynı kalır.
- **Tek cümleyi seslendirmeyle yeniden söyle.** `V` tuşuna bas, oynatma kafasından başlayarak videonun üzerine konuş, kaydın mikrofonu altında susar, sistem sesi çalmaya devam eder.
  Yeni ses de aynı adımlardan geçip iyileşir, altyazı da yeni söylediğini gösterir.
- **Her klibin sesi ve imleci ayrı.** Mikrofonu ve sistem sesini ayrı ayrı, sessizden %200 düzeyine kadar ayarla, tek bir klipte imleci gizle ya da akıcı imleci kapat.
  Fon müziği hepsinin altında çalar, hiç boşluk bırakmadan başa döner.
- **Kamera yerleşimleri.** Resim içinde resim, tam ekran, bölünmüş ekran ya da gizli, aralarındaki geçiş animasyonlu.
  “Bölünmüş ekran” her formatta kaydın tamamını gösterir.
  “Resim içinde resim” ya da “Gizli” seçiliyken kaydın ne kadarının görüneceği formata bağlı.
- **Maskeler.** Kimsenin görmemesi gerekeni bulanıklaştır ya da pikselleştir, önemli olanı vurgula.
  Aynı anda tek bir maske görünür, görüntü yaklaşınca da yerinde kalır.
  Kaydırmayı takip etmez: sayfa kayınca örttüğün şey maskenin altından çıkabilir.
  Maske dışa aktardığın videoyu örter, altında ne varsa projede durur.
- **Bozmaktan korkma.** Ham kaydın hiç değişmez.
  Değişiklikler sen çalışırken kaydedilir, her biri geri alınır.

## Kendine göre
<!-- en make-it-yours 623d98ba0875 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/macbook-light.avif">
    <img src="../../../.github/readme/macbook.avif" width="100%" alt="Maviden turuncuya ışıklandırılmış siyah ipek bir duvar kâğıdının önünde, MacBook çerçevesinde bir takvim uygulaması: yeni bir etkinlik sürüklenerek açılırken görüntü yaklaşıyor. Adına “Design review” yazılıyor, Maya Chen davetlilere ekleniyor, adaçayı yeşili seçilip etkinlik kaydediliyor. Sonra görüntü geri çekiliyor, bilgisayarın tamamı ve haftanın içindeki yeni etkinlik görünüyor.">
  </picture>
</p>

<p align="center">
  <sub>MacBook çerçevesi de duvar kâğıdı da kayıttan sonra eklendi.</sub>
</p>

<p align="center">
  <img src="../../../.github/readme/wallpapers.webp" width="100%" alt="Yan yana dizilmiş 28 Grip duvar kâğıdı: parlak ilkbahar kumulları, sıcak gün batımı kumulları, pembe ve mor kıvrımlar, lacivert üzerinde canlı renkler, sedef kıvrımlar, siyah üzerinde gri ipek, bir de neon parıltılar, ışık izleri ve halkalar.">
</p>

- 7 koleksiyonda **166 duvar kâğıdı**: İlkbahar, Gün batımı, Işıltı, Enerji, Yanardöner, Gece yarısı ve Neon.
  Her biri GPU’da canlı çizilir, o yüzden hangi boyutta, hangi formatta olursa olsun net kalır.
  macOS duvar kâğıtların, bir gradyan, bir renk ya da istediğin bir resim de olur, istersen bulanıklaştır.
  Kendi resmini bir kez ekle, her projede seni beklesin.
- Kaydın çevresinde, istediğin renkte bir **iç boşluk**.
- MacBook, iPhone ve iPad için **cihaz çerçeveleri**.
- **Her format:** 16:9, 9:16, 4:5, 1:1 ya da kendi ölçülerin.
  “Otomatik” videoya kaydın biçimini verir, 16:9 gibi geniş bir format da kaydın tamamını gösterir.
  Format menüsünden 1:1, 4:5 ya da 9:16 seçersen geniş bir kayıt yüksekliği doldurur: yanları dışarıda kalır, görüntü imleci takip eder.
  16:10 bir kaydın genişliğinin yaklaşık %62’si 1:1’de, %50’si 4:5’te, %35’i 9:16’da görünür.
  Hangi parçanın görüneceğini kendin seçmek için **Kırp** penceresini aç, oranı orada seç, sonra **Doldur** de: çerçevelediğin parça formatı doldurur ve yerinde durur.
  Orada **Sığdır** seçersen kaydın tamamı çerçevenin içine, arka planın önüne yerleşir, yakınlaştırmalar da geniş videodaki gibi çalışır.
  Format menüsünde o zaman “Sığdır: 9:16” yazar, o menüden bir format seçersen kayıt yeniden yüksekliği doldurur.
- **Kamera stilleri:** daire, yuvarlak köşeli ya da kare, aynadaki gibi ya da düz, arka planı kaldırma, yüz takibi ve sessizken gizleme de cabası.
  Rengini hazır bir görünümle ya da kendi `.cube` LUT dosyanla ayarla.
- **Ön ayarlar** bütün görünümü, istediğin yere taşıyabileceğin bir `.grippreset` dosyasına koyar, resimler ve **Sığdır** dahil.

## Dışa aktar ve paylaş
<!-- en export-and-share 2ffaf67b4c94 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/formats-light.avif">
    <img src="../../../.github/readme/formats.avif" width="100%" alt="Bir sohbet kaydı üç oranda dışa aktarılmış, yan yana oynuyor: YouTube için 16:9, LinkedIn için 1:1, Reels için 9:16. Bir mesaj dizisi açılıyor, “Safari + iOS look good. Ship it 🚀” cevabı yazılıp ⌘↩︎ ile gönderiliyor, 🎉 ile tepki veriliyor. Görüntü üçünde de olan biteni takip ediyor.">
  </picture>
</p>

<p align="center">
  <sub>Tek kayıt, üç format.
  Kare ve dikey olanlar imleci takip eder, kaydın yanları dışarıda kalır.</sub>
</p>

- **MP4**, H.264 ya da HEVC ile, 720p’den 4K’ya, 30 ya da 60 fps.
  Mac’inin medya motoru onu B kareleriyle (B-frame), doğrudan GPU’dan alıp kodlar, o yüzden aynı boyutta daha çok ayrıntı kalır.
  Kalite, en büyük dosyadan en küçüğüne: “Stüdyo”, “Sosyal medya”, “Web” ve “Küçük”.
  Başta “Sosyal medya” seçilidir.
  Boyut sınırı olarak 5, 10, 15 ya da 20 MB seç, Grip dosyayı onun altına sığdırsın.
- **GIF** her sahnede kendi renk paletini kullanır, yani renkler titremez, döngü sayısı ve aynı boyut sınırları onda da var.
- **Dosyaya, panoya ya da bağlantıya.** Sen düzenlemeye devam ederken dışa aktarmalar arka planda sıraya girer, toplu dışa aktarma da birçok projeyi tek seferde hazırlar.
- **Altyazı dosyası** SRT ya da VTT olur, her kesime ve her hız değişimine uyar.
- **Paylaşım bağlantıları**, tam saniyesine yazılan yorumlar, gizli bağlantılar ve izlenme sayısıyla birlikte gelir.
  Bir projenin ilk bağlantısı herkese açıktır, kayıt bitince çıkan karttan oluşturduğun da: bağlantısı olan herkes izleyebilir.
  Gizli bir bağlantıyla başlamak için onu oluşturmadan önce düzenleyicide, **Paylaş** altında **Gizli bağlantı** seç.
  Ondan sonra yeni bir video bağlantısı, karttan da oluştursan, türünü söylemeyen bir ajan da oluştursa, projede hâlâ duran en yeni video bağlantısı kadar gizlidir.
  Yeni bir proje bağlantısı da aynı şekilde en yeni proje bağlantısına uyar.
  Hiç bağlantı kalmadıysa ya da en yeni bağlantının yüklemesi başarısız olduysa Grip en son ne yaptığına bakar: oluşturduğun ya da değiştirdiğin bir bağlantıya, video da olsa proje de olsa, ya da **Görünürlük** seçimine.
  Yani gizli bir bağlantıyı sildikten sonra sıradaki herkese açık olabilir: onu oluşturmadan önce **Paylaş** altında **Görünürlük** ayarına bak.
  Bir bağlantıyı gizli yaparsan yeni bir adres alır, eskisi çalışmaz olur.
  Yükleme, internet kopsa ya da araya yeniden başlatma girse de kaldığı yerden sürer.
  Düzenlenebilir projenin tamamını da paylaşabilirsin: karşındaki kişi onu tek bağlantıyla Grip’te açar.
  Ham kayıt da ona gider: çıkardıkların, bulanıklığın ya da başka bir maskenin altındakiler ve bastığın her tuş, parola alanlarına yazdıkların hariç.

## Kayıtların sende kalır
<!-- en private-by-design 068e677670e3 -->

Kayıt, düzenleme, transkript ve arka planı kaldırma, hepsi kendi Mac’inde olup biter.
Kayıt ve düzenleme için hesap gerekmez, yalnızca bağlantı paylaşırken bestboy.dev hesabına giriş yaparsın, o da bir kez.
Giriş ya da çıkış yapmak için menü çubuğundaki simgeye sağ tıkla.
Paylaşmayı kapatan bir ayar yok: bir video ya da proje ancak sen ya da bir ajan onu paylaşınca yüklenir.
Projede, videoda görünenden fazlası vardır, o yüzden ham kayıt sende kalsın istiyorsan videoyu paylaş.
Grip, biten bir kayıt ya da dışa aktarma gibi kullanım istatistiklerini paylaşır, neyi kayda aldığını asla.
Giriş yaptıysan yanlarında hesabın gider.
Yapmadıysan bu kurulum için üretilmiş rastgele bir kimlik gider, o da seninle ya da hesabınla hiçbir zaman eşleştirilmez.
Grip’i kullandığın günler ve kurulumda geldiğin adımlar da sayılır, her adım bir kez.
Grip bunu ilk kurulumda söyler, istatistikleri de Ayarlar’dan kapatırsın: kimliksiz, son bir istatistik gider ve bu kurulumun kimliği silinir.
`DO_NOT_TRACK=1` ayarlıysa Grip hiç istatistik göndermez, güncellemeleri ise yine kontrol eder.
Çökme raporları diskinde kalır.
Grip yalnızca şunlar için internete bağlanır, başka hiçbir şey için bağlanmaz:

- **Güncellemeler**, `github.com` adresinden: Grip açılınca ve yaklaşık 4 saatte bir kontrol eder, sonra indirir.
  Kontrolün yanında bu kurulum için üretilmiş rastgele bir kimlik gider, istatistiklerdeki kimlikten ayrıdır.
- **Kullanım istatistikleri**, `bestboy.dev` adresine: yukarıda yazanlar, sen kapatana kadar.
- **Konuşma modeli**, `huggingface.co` adresinden: yaklaşık 670 MB, bir kez, sen ya da bir ajan bir kaydın transkriptini ilk kez oluşturunca.
- **Hesabın**, `bestboy.dev` adresinde: giriş ya da çıkış yaparken, bir de giriş yapmışken düzenleyicide her kayıt açtığında.
- **Paylaşım bağlantıları**, `bestboy.dev` adresinde: sen ya da bir ajan bir video veya proje yükleyince, kimin izleyebileceğini değiştirince, bir bağlantıyı silince, bir de **Paylaş** düğmesine tıklayınca, çünkü izlenme ve yorum sayıları o zaman okunur.
  Yarıda kesilen yükleme, Grip yeniden açılınca sürer.
- **Bağlantıdaki yorumlar**, `bestboy.dev` adresinde: bir ajan onları okurken ya da cevaplarken.
- **Paylaşılan bir proje**, bağlantısındaki adresten: o bağlantıyı Grip’te açınca.
- **Ajanın kayda aldığı sayfa**, ajanın verdiği adreste: tarayıcıda nasıl açılırsa öyle açılır, üzerindeki her şeyle birlikte.

Yardım menüsündeki bu kılavuz gibi, tıkladığın bağlantılar tarayıcında açılır.

Grip menü çubuğunda yaşar, oturum açıldığında başlıyorsa da orada sessizce başlar.
Güncellemeler arka planda iner ve sen başında yokken kurulur, kayıt ya da dışa aktarma sürerken asla.

## Kısayollar
<!-- en shortcuts 59ca4d416da8 -->

| Her uygulamada | |
| --- | --- |
| **Kendi kısayolun** | Yakalama: seçim ekranını açar ya da kaydı bitirir (kurulumda ya da Ayarlar’da seçersin) |
| **⌥⇧⌘P** | Kaydı duraklatır ya da devam ettirir |
| **⌥⇧⌘D** | Kayıt sırasında ekrana çizdirir |
| **⌥⇧⌘⌫** | Sana sorduktan sonra kaydı siler |
| **⌥⌘.** | Konuşmacı notlarını prompterde başlatır ya da durdurur |

| Seçim ekranında | |
| --- | --- |
| **↩︎** | Alanı, pencereyi ya da ekranı kayda alır, bir çizim aracı seçiliyse ekran görüntüsünü kopyalar |
| **Z** | Geri sayım sırasında: otomatik yakınlaştırmayı açar ya da kapatır |
| **⌘C** | Ekran görüntüsünü kopyalar |
| **A R P T B** | Ok, dikdörtgen, kalem, metin, pikselleştirme |
| **Z** (basılı) | Alanı boyutlandırırken: üzerinde cam bir büyüteç |
| **⇧** (basılı) | Köşede: iki yanda eşit boşluk |
| **Esc** | Seçim ekranını kapatır |

| Sunum yaparken | |
| --- | --- |
| **1** / **2** / **3** | Donmuş ekran / boş tahta / canlı ekran |
| **A R P T B** / **E** | Ok, dikdörtgen, kalem, metin, pikselleştirme / silgi |
| **V** | İşaretçi: canlı ekranda fare ve tuşlar uygulamalarına gider, sen çubukta bir araca tıklayana kadar |
| **⌘Z** | Geri alır |
| **Kendi kısayolun** / **Esc** | Sunumu kapatır / o da kapatır, canlı ekranda işaretçi seçiliyse kapatmaz |

| Düzenleyicide | |
| --- | --- |
| **Space** | Oynatır ya da duraklatır |
| **C** ya da **⌘B** | Oynatma kafasının olduğu yerden böler |
| **Q** / **W** | Klibin başını oynatma kafasına kadar siler / sonunu oynatma kafasından itibaren siler |
| **S** ya da **⌥** basılı | Bölme aracı |
| **X** | Siler ve boşluğu kapatır (ripple delete) |
| **Z** / **1**-**9**, **0** / **E** | Yakınlaştırma ekler / düzeyini 1.5× ile 6× arasında ayarlar / açar ya da kapatır |
| **B** | Bulanıklık ekler |
| **L** / **M** | Kamera yerleşimi ekler / klibin sesini kapatır |
| **V** | Seslendirme kaydını başlatır, sonra bitirir |
| **← →** / **↑ ↓** | 0,5 saniye geri ya da ileri gider (**⇧** ile 1 saniye) / önceki ya da sonraki kesime atlar |
| **Home** / **End** | Başa gider / sona gider |
| **⌘C** / **⌘V** / **⌘D** | Kopyalar / oynatma kafasının olduğu yere yapıştırır / çoğaltır |
| **⌘X** / **⌘A** | Seçtiğini keser, başka yere yapıştırırsın / tümünü seçer |
| **⌘Z** / **⇧⌘Z** | Geri alır / yineler |
| **⌘+** / **⌘-** / **⌘0** | Zaman çizelgesini yakınlaştırır / uzaklaştırır / sığdırır |
| **⌘E** / **⇧⌘E** | Son dışa aktarmayı tekrarlar, ilk seferde dışa aktarma menüsünü açar / menüyü açar |
| **⌘C** / **⌘S** | Ekran görüntüsünde: resmi kopyalar / masaüstüne kaydeder |
| **⌘O** / **⌘I** | Proje açar / video içe aktarır |
| **⇧⌘R** | Projeyi Finder’da gösterir |
| **⌘,** | Ayarlar’ı açar |
| **⌘K** | Komut menüsü: her işlem orada, arayıp bulursun |

| “Kırp” penceresinde | |
| --- | --- |
| **← → ↑ ↓** | Kırpma alanını 1 px oynatır, **⇧** ile 10 px |
| **⇧** / **⌥** (basılı) | Boyutlandırırken: oranı korur / ortadan boyutlandırır |
| **↩︎** / **Esc** | Kırpar / pencereyi kapatır, hiçbir şey değişmez |

Grip’i Raycast’ten, Kestirmeler’den ya da bir script’ten `grip://` bağlantılarıyla yönet:

```sh
open "grip://record?mode=area"   # opens the picker, and you start the recording; also display, window, device; no mode opens the last one
open "grip://stop"               # finishes the recording
open "grip://open?path=/Users/me/Movies/Demo.grip"
open "grip://open?url=https://bestboy.dev/v/x7Kq2mP9aB3c"   # a shared project
```

## Ajanlar
<!-- en agents d8ced593cb7e -->

Grip bir MCP sunucusu: yapay zekâ ajanın Grip’in araçlarıyla projelerini listeler, keser, hızlandırır, yakınlaştırır, altyazı ekler (Türkçe konuşma hariç), dışa aktarır ve paylaşır.
Proje düzenleyicide açıksa değişiklikler gözünün önünde yapılır, hepsini tek adımda geri alırsın.
Ajan, ekip arkadaşlarının paylaşım bağlantısına yazdığı yorumları da okur, her birini videodaki anı, noktası ve oradaki kareyle birlikte.
İstediklerini düzeltir, sonra her yorum dizisine cevap yazar ve onu kapatır.
Hiçbir araç bir şey silmez, dışa aktarma hiçbir dosyanın üzerine yazmaz, Grip kapalıysa da ona ihtiyacı olan ajan onu menü çubuğunda başlatır.

Grip’i Claude Code’a ekle:

```sh
claude mcp add --scope user grip -- /Applications/Grip.app/Contents/Resources/grip-mcp
```

Claude Desktop için `~/Library/Application Support/Claude/claude_desktop_config.json` dosyasına ekle.
Grok Build (eski adıyla Cursor) aynı JSON’u `~/.cursor/mcp.json` dosyasında, Devin Desktop (eski adıyla Windsurf) ise `~/.config/devin/mcp_config.json` dosyasında kabul eder:

```json
{
  "mcpServers": {
    "grip": { "command": "/Applications/Grip.app/Contents/Resources/grip-mcp" }
  }
}
```

Komut da JSON da Ayarlar’da, Ajanlar bölümünde, yanlarında “Kopyala” düğmeleriyle duruyor.

Web uygulamasında bir şey değiştiren ajan, değişikliği kayda da alabilir, klavyenin başında kimse olmadan.
`record_demo` sayfayı kimsenin görmediği bir yerde açar, tıklar, düğmelerin üzerine gelir, yazar, tuşlara basar, kaydırır ve bekler, imleç de elle oynatılıyormuş gibi gider.
Ortaya sıradan bir Grip projesi çıkar: akıcı imleç ve tıklama efektleriyle, Ayarlar’da açıksa otomatik yakınlaştırmayla.
Yanında bir MP4, bir GIF, her adımdan bir kare, istenirse bir de paylaşım bağlantısı gelir.
Ne kadar yaklaşacağı seçtiğin düzeye ve sayfanın boyutuna bağlı.
Varsayılan boyutta (1440 × 900), ön ayar da yoksa, başta seçili olan “Hafif” demoyu geniş oynatır, hiç yaklaşmaz.
“Dengeli” görüntüyü 1.3× yaklaştırır, “Yakın” ise 1.65×.
Bir adımın `say` alanı o adıma ad verir, bağlantıda da bölüm olur.
Ajana önceki bir demonun bağlantısını ver, yeni video onun sonraki sürümü olsun: bağlantı hangi pull request’te ya da sohbette duruyorsa orada düzeltme görünür, yeni bir mesaj gerekmez.
Dosyalar en son dışa aktardığın klasöre gider, henüz dışa aktarmadıysan masaüstüne.
Bunlara da ajanın yaptığı başka dışa aktarmalara da boyut sınırı uygulanmaz, yani uzun bir demonun GIF’i 10 MB’ı geçebilir.
`record_demo` için Ekran ve Sistem Sesi Kaydı izni gerekmez.
Bir adım takılırsa hangisi olduğunu ve nedenini söyler, o kayıttan hiçbir şey saklamaz.

Her araç kabuktan da çalışır, script’ler ve MCP’si olmayan ajanlar için:

```sh
grip=/Applications/Grip.app/Contents/Resources/grip
$grip                                  # list the tools
$grip list_projects
$grip record_demo '{"url": "http://localhost:5173", "steps": [
  {"type": "Ship it", "into": "#task", "say": "Add a task"},
  {"click": "text=Add task"},
  {"wait": "text=\"Ship it\""}]}'
```

Komut, cevabı ve verilerini JSON olarak yazar, resimleri geçici bir klasöre kaydedip yollarını verir, çağrı başarısızsa da sıfırdan farklı bir kodla çıkar.

45 saniyeden uzun süren bir dışa aktarma, paylaşım, transkript ya da demo, o anda `running` durumuyla cevap verir, iş arka planda sürer.
Gerisini, cevaptaki id ile `export_status` bekler, transkript içinse `transcribe_project` aracını yeniden çağırırsın.

## Perde arkası
<!-- en under-the-hood d93892bb5a14 -->

Grip üç kural üzerine kurulu, o yüzden ekran kayıt programlarının bildik hataları burada baştan oluşamaz.

- **Ham kaynaklar, ayrı kanallar.** İmleçsiz ekran, kamera, mikrofon, sistem sesi, bir de fare ve klavye olayları.
  İmleç bu olaylardan yeniden çizilir: akıcı olması, gizlenebilmesi ve tıklama efektleri hep bu sayede.
- **Tek zaman haritası.** Her yakınlaştırma, altyazıdaki her kelime ve bastığın her tuş ham kaydın zamanında durur.
  Videodaki yerini, kesimleri ve hız değişimlerini tutan tek bir ortak harita söyler.
  Altyazı da ses de yüzlerce kesimden sonra bile kaymaz.
- **Saf render.** *t* anındaki kare, projenin ve *t* değerinin bir fonksiyonudur.
  Önizleme ve dışa aktarma aynı WebGPU görüntü motorunu ve aynı ses grafını kullanır, o yüzden dışa aktardığın video önizlemeyle kare kare aynıdır.

İçinde neler var: uygulama için Electron ve Svelte 5, ScreenCaptureKit, AVFoundation, CoreGraphics event tap’leri, Vision ve VideoToolbox ile kodlama için bir Rust eklentisi (napi-rs, objc2), kareleri GPU’dan hiç çıkmadan VideoToolbox’a ulaştıran bir WebGPU birleştiricisi (compositor), kod çözmek için WebCodecs, dosyayı paketlemek (muxing) için de [mediabunny](https://github.com/Vanilagy/mediabunny).

## Kaynak koddan derle
<!-- en build-from-source ad9e88e41a76 -->

Apple silicon işlemcili ve en az macOS 15 yüklü bir Mac, Node 24, Rust ve Xcode’un komut satırı araçları lazım.

```sh
git clone https://github.com/bestboystudio/grip && cd grip
npm ci
npm run build:native   # the Rust addon
npm run dev            # the app, with hot reload
```

Kayıt yapacak vaktin yok mu?
24 saniyelik bir demo projesi üret (`ffmpeg` gerekir) ve aç:

```sh
npx electron scripts/fixture/make.ts
npm run dev -- --open ".context/fixtures/Demo #1 ✨ café.grip"
```

Kontrolleri `npm test`, `npm run check` ve `cd native && cargo test` ile çalıştır.
