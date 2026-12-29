# Hướng dẫn Grip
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
  <a href="guide.md">🇻🇳&nbsp;Tiếng&nbsp;Việt</a> ·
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
  <sub>Trang này được dịch tự động. Có chỗ nào nghe chưa ổn? <a href="https://github.com/bestboystudio/grip/issues/new?template=translation.yml&language=vi&where=guide">Báo cho chúng tôi</a></sub>
</p>
<!-- /languages -->

Mọi thứ Grip làm được, gói trong một tệp: chụp và quay, trình bày, phần trau chuốt tự động, trình chỉnh sửa, kiểu video, xuất, quyền riêng tư, phím tắt, agent, cách hoạt động bên trong và cách build.
Bản ngắn là [README](README.md).

## Chụp và quay bằng một phím tắt
<!-- en capture-in-one-keystroke 1779d456f672 -->

Nhấn phím tắt của riêng bạn, kể cả phím chụp màn hình của macOS, hoặc bấm vào biểu tượng trên thanh menu.
Màn hình đóng băng dưới lớp phủ của Grip, ở đúng chế độ bạn dùng lần trước.
Kéo một vùng, hoặc bấm vào vùng lần trước: đường viền của nó vẫn còn đó.
Rồi sao chép, hoặc quay luôn, và trước khi sao chép, bạn vẽ được ngay lên màn hình đóng băng.

Grip chờ sẵn trên thanh menu, nên lớp phủ hiện ra **8 ms** sau khi bạn nhấn phím tắt.
Như vậy là nhanh gấp 12 lần cú chớp mắt nhanh nhất (khoảng 100 ms), nhanh gấp 2 lần một lần vỗ cánh của chim ruồi (khoảng 20 ms), và trong một nhịp tim lúc nghỉ (khoảng 0,8 giây) thì kịp hiện cả trăm lần.
Hình đóng băng đến sau đó khoảng 100 ms: macOS cần chừng ấy thời gian để đưa hình của cả một màn hình.

<p align="center">
  <img src="../../../.github/readme/capture.webp" width="100%" alt="Lớp phủ của Grip trên màn hình đóng băng: một vùng chọn trên ứng dụng web, có khung đỏ quanh ô Project name, mũi tên đỏ và dòng chữ “Name it, then create” chỉ vào nút Create project, một nét bút vàng gạch dưới tiêu đề, và hai tên dự án bị che mosaic. Bên cạnh vùng chọn là dải công cụ có mũi tên, hình chữ nhật, bút, văn bản, che mosaic và sáu màu, còn thanh bên dưới có nút Copy ⌘C.">
</p>

<p align="center">
  <sub>Một phím tắt, vài nét vẽ, rồi ⌘C đưa ảnh vào bảng nhớ tạm.</sub>
</p>

- **Quay.** Nhấn **↩︎**, Grip đếm ngược 3-2-1 rồi quay.
  Lúc đếm ngược, Grip cho biết zoom tự động có đang bật không, và nhấn **Z** là bật hoặc tắt.
  Nút chọn nguồn quay cho bạn chọn cả màn hình, một cửa sổ, một vùng, hoặc iPhone hay iPad qua USB, và nút này hiện lựa chọn lần trước của bạn.
  Giữ iPhone hoặc iPad đúng một chiều suốt lúc quay: nếu xoay giữa chừng, từ đó trở đi video sẽ nằm nghiêng.
  Camera, micrô và âm thanh hệ thống nằm ngay bên cạnh, mỗi thứ một biểu tượng.
  Âm thanh hệ thống là mọi thứ các ứng dụng khác phát ra, nên có cả tiếng của mọi người trong cuộc họp online.
- **Hoặc chụp.** **⌘C** sao chép ngay vùng đó, còn **Lưu ra màn hình nền** trên tấm thẻ nhỏ hiện ra sau đó giữ lại ảnh thành tệp.
  Khi bạn đang chọn một màn hình hay một cửa sổ, **⌘C** sao chép đúng thứ đó; cửa sổ được chụp riêng, góc trong suốt.
  Ảnh chụp bạn sao chép hoặc lưu từ đây giữ màu Display P3 mà macOS dùng.
  Video xuất ra ở sRGB, và ảnh chụp bạn trang trí trong trình chỉnh sửa cũng vậy.
- **Vẽ lên trước đã.** Mũi tên, hình chữ nhật, bút và văn bản với sáu màu, thêm che mosaic, mỗi công cụ một phím (**A R P T B**).
  Bút ra nét mượt, mảnh đi khi bạn vẽ nhanh, hoặc dày mảnh theo lực ấn của bút cảm ứng.
  Kéo chấm tròn ở giữa mũi tên để uốn cong mũi tên.
  Kéo khung, chữ hay phần đã che mosaic để dời đi, và nét nào cũng hoàn tác được.
  Khi bạn đã chọn một công cụ, **↩︎** cũng sao chép ảnh chụp: những gì vẽ ở đây không vào bản quay.
- **Kích cỡ chính xác.** Kéo các tay nắm, gõ kích cỡ, khóa 16:9, 4:3, 1:1 hoặc 9:16, hoặc đưa cửa sổ về một cỡ đặt sẵn.
  Kích cỡ của vùng tính bằng pixel.
  Các cỡ đặt sẵn của cửa sổ tính bằng point: 1280 × 720 sẽ ra 2560 × 1440 pixel trên màn hình Retina.
  Để đổi kích cỡ cửa sổ, Grip cần quyền System & App Protection Override (trước macOS 27 là Trợ năng).
  Trên macOS 27.0 đến 27.2, quyền này tên là “Điều khiển thiết bị và truy cập dữ liệu”.
  Khi bạn chỉnh kích cỡ vùng, đường lưới chia vùng thành ba phần đều nhau.
  Các đường màu xanh dương đếm pixel từ cạnh bạn đang kéo đến những gì có trên màn hình, và giữ **Shift** khi kéo một góc thì khoảng trống hai bên đều nhau.
  Giữ **Z** để có kính lúp soi từng pixel ở chỗ bạn đang nhắm.
  Đẩy vùng chọn vào mép màn hình, và màn hình lùi lại, nên cửa sổ nằm sát mép vẫn có lề trong ảnh chụp.
- **Thanh công cụ tự tìm đến bạn.** Thanh theo con trỏ chuột đến màn hình bạn đang làm việc, và khi bạn rê chuột lên một nút, nút đó hiện tên, kèm phím tắt nếu có.

### Trong lúc bạn quay
<!-- en while-you-record 3521b5cb3141 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/ink-light.avif">
    <img src="../../../.github/readme/ink.avif" width="100%" alt="Bản nháp của một landing page trên hình nền lụa đen ánh từ xanh dương sang cam: sau khi ⌥⇧⌘D hiện lên thành hình phím, nét đỏ khoanh tròn tiêu đề “Get paid in days, not weeks.”, một mũi tên lượn xuống nút Start free trial, và một đường kẻ gạch dưới mức giá $24. Hình lùi ra cho thấy cả trang, rồi nét vẽ mờ dần.">
  </picture>
</p>

<p align="center">
  <sub>Vẽ lên màn hình bằng ⌥⇧⌘D trong lúc quay.
  Nét vẽ tự mờ đi.</sub>
</p>

- **Camera, micrô và âm thanh hệ thống chạy chung một đồng hồ**, nên quay hàng giờ liền thì tiếng vẫn khớp với khẩu hình.
- **Khung camera tròn** nằm ngay dưới camera, để bạn nhìn vào ống kính.
  Khung mờ đi khi bạn rê chuột vào, kéo đi đâu cũng được, và không lọt vào video: camera nằm ở đâu trong video là do bạn đặt lúc chỉnh sửa.
- **Vẽ lên màn hình** bằng **⌥⇧⌘D**.
  Nét vẽ mờ đi trên màn hình thế nào thì trong video cũng y như vậy.
- **Ghi chú thuyết trình** cuộn trong máy nhắc chữ chỉ mình bạn thấy.
- **Grip không lọt vào hình.** Cửa sổ của Grip không bao giờ có trong bản quay, và biểu tượng trên màn hình nền cũng ẩn được.
  Nếu bạn dùng nhiều màn hình, thanh điều khiển quay mở ra ở chỗ thanh công cụ vừa nằm, và ở yên đó dù chuột có đi đâu.
- **Tạm dừng, tiếp tục hoặc xóa** bản quay từ thanh điều khiển quay, từ thanh menu hoặc bằng phím tắt.
  **Quay từ đầu** là một nút trên thanh điều khiển.
  Quay từ đầu hay xóa thì Grip cũng hỏi lại trước khi bạn mất bản quay.
- **Cảnh báo đúng lúc.** Grip báo khi micrô im bặt hoặc mất kết nối, trước khi cả bản quay thành ra bỏ đi.

### Trình bày khi họp online
<!-- en present-on-a-call 6384687dd0f2 -->

<p align="center">
  <img src="../../../.github/readme/present.webp" width="100%" alt="Grip đang trình bày trên một màn hình được chia sẻ: một dashboard doanh thu đóng băng bên dưới thanh trình bày. Trên thanh có Capture, ba loại nền Frozen, Blank và Live, các công cụ vẽ với bút đang được chọn, sáu màu, nút hoàn tác và nút xóa. Nét đỏ khoanh chỗ tăng vọt trên biểu đồ MRR growth, một mũi tên đỏ chỉ vào đó từ dòng chữ “Launch day”, và một nét vàng gạch dưới con số MRR $84,210.">
</p>

<p align="center">
  <sub>Trình bày khi họp online: màn hình đóng băng, và bút đã sẵn sàng.</sub>
</p>

Chia sẻ màn hình, nhấn phím tắt của bạn rồi bấm **Trình bày** trên thanh công cụ.
Màn hình có con trỏ chuột của bạn đóng băng và bút đã sẵn sàng, nên bạn vẽ được ngay cho mọi người xem.

- **Ba loại nền.** Vẽ lên màn hình đóng băng (**1**), lên bảng trắng (**2**) hoặc lên màn hình trực tiếp (**3**).
  Mỗi loại giữ nét vẽ riêng và hoàn tác riêng, và loại này tan dần sang loại kia.
  Khi bạn từ màn hình trực tiếp quay về màn hình đóng băng, Grip đóng băng màn hình đúng như lúc đó, chưa có nét vẽ nào.
- **Đủ bộ công cụ như khi chụp màn hình.** Mũi tên, hình chữ nhật, bút và văn bản với sáu màu, che mosaic (**A R P T B**), thêm tẩy (**E**), quét qua hình nào là xóa hình đó.
  Che mosaic cần có pixel bên dưới, nên chỉ dùng được trên màn hình đóng băng.
  **Xóa tất cả** bỏ hết trong một bước, và hoàn tác lấy lại được.
- **Màn hình trực tiếp vẫn là của bạn.** Nét vẽ ở đó tự mờ đi sau vài giây, như nét vẽ trong bản quay.
  Chọn con trỏ (**V**), và các ứng dụng bên dưới thanh lại nhận chuột và phím của bạn.
  Khi đó, phím **P** bạn nhấn sẽ vào ứng dụng, nên muốn vẽ tiếp thì bấm vào bút trên thanh.
- **Thanh này dời được.** Kéo thanh bằng tay nắm ở đầu bên trái.
  Trên mỗi màn hình, thanh ở đúng chỗ bạn đã để, và nếu bạn thả gần chỗ ban đầu thì thanh về lại chỗ đó.
- **Trở về chụp và quay.** **Chụp** trên thanh mở thanh công cụ, còn phím tắt của bạn hoặc nút đóng trên thanh thì đóng chế độ trình bày.
  **Esc** cũng đóng, trừ khi bạn đang dùng con trỏ trên màn hình trực tiếp: lúc đó ứng dụng của bạn nhận phím này, nên hãy chọn một công cụ trên thanh trước.

Khi một ứng dụng khác đang chia sẻ màn hình của bạn, nút **Trình bày** trên thanh công cụ ghi “Bạn đang chia sẻ màn hình”.
Grip không bao giờ tự bắt đầu trình bày: bạn là người mở Grip, nên việc đó do bạn chọn.
Grip giữ cửa sổ của mình ngoài bản quay của bạn, nhưng trình bày là để cho người khác xem, nên ứng dụng đang chia sẻ màn hình sẽ cho mọi người thấy.

### Rồi chia sẻ luôn, không đứt mạch làm việc
<!-- en then-share-it-before-you-leave-the-flow 2f784d36f712 -->

Quay xong bản nào cũng có một tấm thẻ nhỏ hiện ra:

- **Sao chép** một tệp MP4 dưới 20 MB, chỉ việc dán.
  Để vừa mức đó, bản quay dài hơn được hạ xuống 30 fps, rồi mới đến thu nhỏ hình.
  Quá khoảng 11 phút thì bản quay ngang không thể vừa, và Grip nói rõ điều đó: hãy cắt ngắn, hoặc xuất không giới hạn dung lượng.
- **GIF** dưới 10 MB, vừa vặn cho README và issue trên GitHub.
- **Link** đến một trang chia sẻ, mở được từ khi còn chưa tải lên xong.
- **Chỉnh sửa** để mở trình chỉnh sửa đầy đủ.

Khi **Sao chép** hoặc **GIF** đã tạo xong tệp, kéo hình xem trước sang ứng dụng khác để thả tệp vào đó.
Ảnh chụp màn hình thì kéo được ngay.
**Gần đây** trên thanh menu mở lại một trăm ảnh chụp và bản quay mới nhất, cùng các dự án gần đây của bạn, có hình thu nhỏ, xếp theo từng ngày.

Tấm thẻ của ảnh chụp cũng có **Chỉnh sửa**, để bạn trang trí ảnh trước khi đăng.
Nút này mở ảnh trong trình chỉnh sửa, với đúng kiểu ban đầu của mọi bản quay mới.
Chọn preset, hình nền, lề, góc bo tròn, bóng đổ và tỷ lệ: 16:9, 4:5, 1:1 hoặc 9:16.
“Tự động” và 16:9 hiện trọn một ảnh ngang, còn ở ba tỷ lệ kia, hai bên ảnh bị khuất ra ngoài, trừ khi bạn chọn **Vừa khung** trong **Cắt khung**.
Ở đó, bạn vẽ thêm được mũi tên, khung và chữ lên ảnh, và dời cả những hình đã vẽ lúc chụp.
**⌘C** sao chép ảnh và **⌘S** lưu ảnh ra màn hình nền, đúng kích cỡ của ảnh chụp, tối đa 8000 px ở cạnh dài.
Thả một tệp PNG bất kỳ vào Grip thì cũng làm được như vậy.

## Đẹp sẵn từ lúc quay xong
<!-- en polished-by-default 04945d09c95c -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/loupe-light.avif">
    <img src="../../../.github/readme/loupe.avif" width="100%" alt="Một dashboard doanh thu trên hình nền lụa đen ánh từ xanh dương sang cam: kính lúp đi theo con trỏ chuột dọc biểu đồ MRR growth, phóng to chữ gợi ý của từng ngày, lướt lên hai con số Net new MRR và MRR, rồi phóng to nút Export CSV khi nút chuyển thành Exported.">
  </picture>
</p>

<p align="center">
  <sub>Kính lúp phóng to một chỗ mà vẫn để thấy phần còn lại của dashboard.</sub>
</p>

- **Zoom tự động.** Bật trong Cài đặt, và những chỗ bạn bấm hay gõ phím sẽ được phóng to.
  Bạn chưa bật thì không có gì tự zoom: bạn quay thế nào, video phát y như vậy.
  Chọn một kiểu: máy quay tiến lại gần chỗ bạn đang làm, kính lúp phóng to chỗ đó trong lúc hình đứng yên, hoặc cả hai.
  Với kiểu “Máy quay”, khung hình đứng yên suốt một zoom, và một cú bấm lẻ không có zoom.
  Chọn độ mạnh, “Nhẹ”, “Vừa” hoặc “Sát”, tùy bạn muốn chữ trong video to đến đâu.
  Grip tính xem cần zoom gần bao nhiêu từ kích cỡ màn hình bạn quay, với chữ 13 pt, cỡ thông thường của máy Mac.
  Chỗ nào cỡ chữ đó đã dễ đọc, như thường thấy trong một cửa sổ nhỏ, thì không có zoom.
  Grip không đo chữ trong ứng dụng của bạn, nên nếu chữ của bạn nhỏ hơn, hãy nhấn `Z` trong trình chỉnh sửa để thêm zoom.
  Mỗi zoom là một mục bình thường trên timeline mà bạn dời, đổi thời gian hoặc tắt được.
  Chọn chuyển động “Mượt” để hình lướt êm, hoặc “Tập trung” để hình dừng lại thật nhanh.
- **Kính lúp.** Phóng to một chỗ mà vẫn thấy phần còn lại của màn hình.
  Kính lúp đứng yên trên chỗ bạn đang làm, hoặc theo con trỏ chuột dọc một biểu đồ hay một dòng chữ.
  Kính khúc xạ như thủy tinh thật, và co giãn khi bạn bật “Đàn hồi”.
  Chọn cỡ kính, và zoom nào bạn thêm sau đó cũng giữ kiểu bạn chọn lần trước.
- **Nhìn gần, chữ vẫn sắc nét.** Chữ bạn phóng to vẫn sắc nét, cả trong khung xem trước lẫn trong video xuất ra, không phải bật gì cả.
- **Con trỏ chuột đáng để nhìn theo.** Con trỏ được vẽ lại từ luồng sự kiện: mượt, đi qua đúng từng cú bấm, tự ẩn khi đứng yên, có nhòe chuyển động.
  Mỗi cú bấm làm gợn chính màn hình, và gợn hiện cả trong kính lúp lẫn trong zoom.
  Hoặc chọn sóng sáng, vòng tròn nhẹ nhàng, hay vòng ngắm khóa vào cú bấm, rồi thêm tiếng bấm chuột, con trỏ to hơn, hoặc một hình tròn như đầu ngón tay.
- **Phím đã nhấn hiện thành hình phím.** Phím tắt hiện lên thành hình phím macOS, theo đúng bố cục bàn phím của bạn.
  Chữ bạn gõ không bao giờ hiện, và phím tắt chỉ có một chữ cái cũng không.
  Giữ **⇧**, **⌥** hoặc **⌘** trong lúc bấm chuột, video cũng hiện phím đó.
  Hãy cho phép System & App Protection Override để Grip nhận được phím bạn nhấn: không có quyền này thì không có hình phím, và gõ phím cũng không tạo ra zoom.
  Ô mật khẩu luôn được giữ kín.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/captions-light.avif">
    <img src="../../../.github/readme/captions.avif" width="100%" alt="Một danh sách việc có tiêu đề Relay 2.0 launch: theo giọng thuyết minh, phụ đề lớn hiện từng từ “Okay, launch day.”, “Changelog, done.”, “Demo video, done.” và “Pricing page, done.”, trong lúc từng mục được đánh dấu tích và thanh tiến trình đầy dần. Sau đó “And…” hiện ra trước khi mục cuối cùng, Go live, được đánh dấu tích và trạng thái chuyển sang Live.">
  </picture>
</p>

<p align="center">
  <sub>Phụ đề hiện từng từ kể trọn câu chuyện, kể cả khi tắt tiếng.</sub>
</p>

- **Phụ đề viết ngay trên máy Mac.** NVIDIA Parakeet v3 chép lời 25 ngôn ngữ châu Âu ngay trên máy (tiếc là không có tiếng Việt), và canh thời gian cho từng từ.
  Bấm **Chép lời** trong tab Phụ đề của trình chỉnh sửa, và phụ đề hiện trong khung xem trước lẫn trong tệp MP4.
  Chọn hiện từng dòng hay từng từ, hiện dần hay trượt vào.
  Tab Bản chép lời cũng chép lời được, nhưng không bật phụ đề: muốn bật thì dùng **Hiện phụ đề** trong tab Phụ đề.
  25 ngôn ngữ đó là tiếng Anh, Ba Lan, Bồ Đào Nha, Bulgaria, Croatia, Đan Mạch, Đức, Estonia, Hà Lan, Hungary, Hy Lạp, Latvia, Litva, Malta, Nga, Phần Lan, Pháp, Romania, Séc, Slovakia, Slovenia, Tây Ban Nha, Thụy Điển, Ukraina và Ý.
- **Giọng nói như thu trong phòng thu.** DeepFilterNet3 khử ồn ngay trên máy Mac của bạn, một de-esser làm dịu âm “s” gắt, và một bộ cân âm lượng chạy chậm giữ cho những câu nói nhỏ vẫn nghe rõ.
  Giọng bạn phát ở mức -14 LUFS như các video khác trên mạng, kèm limiter để không chỗ nào vỡ tiếng.
- **Khung hình gọn gàng, trang trí tùy bạn.** Bản quay mới hiện trọn màn hình, sát đến tận mép.
  Chọn một hình nền, Grip thêm lề cho hình nền lộ ra, và hoàn tác một lần là bỏ cả hai.
  Góc bo tròn và bóng đổ mềm thì kéo thanh trượt là có.

## Chỉnh sửa video như sửa văn bản
<!-- en edit-a-video-like-a-doc e6ce922e2919 -->

<p align="center">
  <img src="../../../.github/readme/editor.webp" width="100%" alt="Trình chỉnh sửa của Grip: khung xem trước có kính lúp trên nút Create project và một dòng phụ đề bên dưới, bản chép lời có ba từ đệm bị gạch ngang, còn timeline có một zoom và một kính lúp nằm trên các clip đã tách ở những chỗ cắt bỏ từ đệm.">
</p>

- **Chỉnh sửa bằng bản chép lời.** Chọn từ rồi nhấn Delete, video cũng được cắt theo (với lời nói tiếng Việt thì bạn cắt trên timeline).
  Grip tìm ra từ đệm và những khoảng lặng dài: bấm một cái để đánh dấu tất cả, bấm cái nữa để cắt bỏ từ đệm hoặc rút ngắn khoảng lặng.
  Khoảng lặng dài hơn 1 giây rút còn 0,5 giây, trừ khi trong đó có cú bấm chuột, phím nhấn hay thao tác cuộn: khi đó Grip để nguyên.
  Từ đệm là những tiếng như “um” và “uh”, không bao giờ là từ có nghĩa như “like”.
  Grip nhận ra từ đệm trong 14 trên 25 ngôn ngữ đó: tiếng Anh, Ba Lan, Bồ Đào Nha, Đan Mạch, Đức, Hà Lan, Nga, Pháp, Séc, Slovakia, Tây Ban Nha, Thụy Điển, Ukraina và Ý.
  Bấm đúp vào một từ để sửa phụ đề của từ đó.
- **Timeline việc gì cũng có phím tắt.** `C` để tách, `X` để xóa và dồn, `Z` để thêm zoom, còn `⌘K` có mọi thao tác.
  Sao chép, dán, nhân bản, gộp clip, đặt lại phần cắt ngắn, hoặc lấy lại bất cứ thứ gì đã cắt.
  Zoom, bố cục camera và mặt nạ nằm trên các track phía trên video, và track nào có nội dung thì mới hiện ra.
  Chọn một track thì tách hay xóa chỉ tác động đến track đó, các track khác giữ nguyên.
- **Nhìn clip là biết bên trong có gì.** Mỗi clip hiện hình của chính đoạn đó.
  Kéo clip sang chỗ mới, zoom và phụ đề của nó đi theo.
- **Cắt ngắn đúng đến từng khung hình.** Kéo mép clip, và khung xem trước hiện đúng khung hình ở đó, kèm kính lúp để nhích từng khung hình một.
- **Cắt khung** bản quay cho còn đúng phần quan trọng, và zoom nhắm bên trong khung cắt.
  Trong Cắt khung, chọn một tỷ lệ, rồi chọn **Lấp đầy** để bản quay phủ kín khung, hoặc **Vừa khung** để giữ trọn bản quay bên trong.
- **Tăng tốc mà không ra giọng sóc chuột.** Clip nào cũng đổi được tốc độ từ 0.25× đến 8×, và cao độ giọng nói giữ nguyên.
- **Nói lại một câu bằng lời thuyết minh.** Nhấn `V` rồi nói đè lên video từ đầu phát.
  Tiếng micrô của bản quay tắt đi ở đoạn đó, còn âm thanh hệ thống vẫn phát tiếp.
  Giọng mới cũng được làm rõ như giọng cũ, và phụ đề hiện lời bạn vừa nói.
- **Âm thanh và con trỏ chuột riêng cho từng clip.** Chỉnh micrô và âm thanh hệ thống, mỗi thứ từ tắt tiếng đến 200%, ẩn con trỏ chuột, hoặc tắt làm mượt con trỏ trong riêng một clip.
  Nhạc nền nằm dưới mọi âm thanh khác và lặp lại mà không hở khoảng nào.
- **Bố cục camera.** Hình trong hình, toàn màn hình, chia đôi màn hình hoặc ẩn, đổi qua lại có hiệu ứng động.
  Chia đôi màn hình hiện trọn bản quay ở mọi tỷ lệ.
  Với hình trong hình hoặc khi ẩn camera, bản quay hiện ra bao nhiêu là tùy tỷ lệ.
- **Mặt nạ.** Làm mờ hoặc che mosaic những gì nhạy cảm, hoặc làm nổi bật thứ quan trọng.
  Mỗi lúc chỉ hiện được một mặt nạ, và mặt nạ bám đúng chỗ khi video zoom.
  Mặt nạ không chạy theo khi trang cuộn: trang di chuyển thì thứ bạn đã che có thể trượt ra ngoài.
  Mặt nạ che trong video bạn xuất, còn dự án vẫn giữ những gì nằm bên dưới.
- **An toàn sẵn từ đầu.** Bản quay gốc không bao giờ thay đổi.
  Bạn sửa đến đâu, Grip tự động lưu đến đó, và chỉnh sửa nào cũng hoàn tác được.

## Theo ý bạn
<!-- en make-it-yours 623d98ba0875 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/macbook-light.avif">
    <img src="../../../.github/readme/macbook.avif" width="100%" alt="Một ứng dụng lịch trong khung MacBook, trên hình nền lụa đen ánh từ xanh dương sang cam: hình tiến lại gần khi người dùng kéo ra một sự kiện mới, gõ “Design review”, mời thêm Maya Chen, chọn màu xanh lá dịu rồi lưu, sau đó lùi ra cho thấy cả chiếc laptop với sự kiện mới nằm trong tuần.">
  </picture>
</p>

<p align="center">
  <sub>Một khung MacBook và một hình nền, thêm vào sau khi quay xong.</sub>
</p>

<p align="center">
  <img src="../../../.github/readme/wallpapers.webp" width="100%" alt="Lưới 28 hình nền của Grip: cồn cát mùa xuân tươi sáng, cồn cát hoàng hôn ấm áp, nếp gấp hồng và tím, màu nóng trên nền xanh navy, nếp gấp ngọc trai, lụa xám trên nền đen, cùng những quầng sáng, vệt sáng và vòng sáng neon.">
</p>

- **166 hình nền** trong 7 bộ sưu tập: Mùa xuân, Hoàng hôn, Rực rỡ, Năng lượng, Óng ánh, Nửa đêm và Neon.
  Hình nào cũng được GPU vẽ trực tiếp, nên sắc nét ở mọi kích cỡ và mọi tỷ lệ.
  Hoặc dùng hình nền macOS của bạn, gradient, màu trơn hay ảnh bất kỳ, thích thì làm mờ thêm.
  Thêm ảnh của bạn một lần, và ảnh đó chờ sẵn trong mọi dự án.
- **Viền** quanh bản quay, màu nào cũng được.
- **Khung thiết bị** cho MacBook, iPhone và iPad.
- **Mọi tỷ lệ:** 16:9, 9:16, 4:5, 1:1 hoặc tùy chỉnh.
  Với “Tự động”, video theo tỷ lệ của bản quay, và một khung ngang như 16:9 cũng hiện trọn bản quay.
  Chọn 1:1, 4:5 hoặc 9:16 trong menu tỷ lệ, và bản quay ngang lấp đầy chiều cao: hai bên bị khuất ra ngoài, còn khung đi theo con trỏ chuột.
  Với bản quay 16:10, khung 1:1 hiện khoảng 62% bề ngang, khung 4:5 hiện 50% và khung 9:16 hiện 35%.
  Muốn tự chọn phần nào hiện ra, mở **Cắt khung**, chọn tỷ lệ ở đó rồi chọn **Lấp đầy**: phần bạn khoanh phủ kín khung và đứng yên.
  Chọn **Vừa khung** ở đó, và cả bản quay nằm gọn trong khung, phía trên nền, còn zoom hoạt động như trong video ngang.
  Khi đó menu tỷ lệ ghi “Vừa khung 9:16”, và chọn một tỷ lệ trong menu đó thì bản quay lại lấp đầy chiều cao.
- **Kiểu camera:** tròn, bo góc hoặc vuông, có lật gương hay không, cùng với xóa nền, theo khuôn mặt và ẩn khi im lặng.
  Chỉnh màu bằng một tông có sẵn hoặc LUT `.cube` của riêng bạn.
- **Preset** lưu trọn một kiểu thành tệp `.grippreset` để mang sang máy khác, gồm cả ảnh và **Vừa khung**.

## Xuất và chia sẻ
<!-- en export-and-share 2ffaf67b4c94 -->

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../../../.github/readme/formats-light.avif">
    <img src="../../../.github/readme/formats.avif" width="100%" alt="Một bản quay cuộc chat được xuất theo ba tỷ lệ và phát cạnh nhau: 16:9 cho YouTube, 1:1 cho LinkedIn và 9:16 cho Reels. Ở bản nào, hình cũng bám theo việc đang làm khi người dùng mở một chuỗi trò chuyện, trả lời “Safari + iOS look good. Ship it 🚀”, gửi đi bằng ⌘↩︎ rồi thả 🎉.">
  </picture>
</p>

<p align="center">
  <sub>Một bản quay, ba tỷ lệ.
  Khung vuông và khung dọc đi theo con trỏ chuột, còn hai bên của bản quay bị khuất ra ngoài.</sub>
</p>

- **MP4** dạng H.264 hoặc HEVC, từ 720p đến 4K ở 30 hoặc 60 fps.
  Media Engine trong chip của máy Mac mã hóa thẳng từ GPU, có B-frame, nên cùng dung lượng mà giữ được nhiều chi tiết hơn.
  Chất lượng xếp từ tệp lớn nhất đến tệp nhỏ nhất: “Studio”, “Mạng xã hội”, “Web” và “Nhỏ”.
  Ban đầu, Grip chọn “Mạng xã hội”.
  Chọn dung lượng tối đa, 5, 10, 15 hoặc 20 MB, và Grip lo cho tệp nằm gọn dưới mức đó.
- **GIF** có bảng màu riêng cho từng cảnh nên màu không nhấp nháy, thêm số lần lặp và cũng những giới hạn dung lượng đó.
- **Ra tệp, bảng nhớ tạm hoặc link.** Các bản xuất xếp hàng chạy trong nền khi bạn vẫn đang chỉnh sửa, và xuất hàng loạt thì làm nhiều dự án trong một lượt.
- **Phụ đề** dạng SRT hoặc VTT, khớp qua mọi chỗ cắt và mọi lần đổi tốc độ (không có cho lời nói tiếng Việt).
- **Link chia sẻ** có bình luận đúng từng giây, link riêng tư và số lượt xem.
  Link đầu tiên của một dự án là link công khai, kể cả khi bạn tạo từ tấm thẻ: ai có link cũng xem được.
  Muốn bắt đầu bằng một link riêng tư, chọn **Link riêng tư** trong **Chia sẻ** ở trình chỉnh sửa trước khi tạo link.
  Sau đó, link video mới có riêng tư hay không là theo link mới nhất mà dự án còn giữ, kể cả khi bạn tạo từ tấm thẻ, hoặc khi agent tạo mà không nói rõ loại nào.
  Link dự án mới cũng theo link dự án mới nhất như vậy.
  Nếu không còn link nào, hoặc link mới nhất bị lỗi lúc tải lên, Grip theo điều xảy ra sau cùng: một link bạn đã tạo hoặc đã đổi, thuộc loại nào cũng tính, hoặc một lựa chọn ở mục **Ai xem được**.
  Vì vậy, sau khi bạn xóa một link riêng tư, link tiếp theo có thể là link công khai: hãy nhìn mục **Ai xem được** trong **Chia sẻ** trước khi tạo.
  Khi bạn chuyển một link thành riêng tư, link có địa chỉ mới và địa chỉ cũ ngừng hoạt động.
  Mất mạng hay khởi động lại, Grip vẫn tải lên tiếp từ chỗ đã dừng.
  Bạn chia sẻ được cả dự án để người khác chỉnh sửa: họ mở dự án trong Grip bằng một link.
  Họ nhận luôn cả bản quay gốc: những gì bạn đã cắt, những gì nằm dưới vùng làm mờ hay một mặt nạ khác, và mọi phím bạn đã gõ, trừ trong ô mật khẩu.

## Riêng tư từ khâu thiết kế
<!-- en private-by-design 068e677670e3 -->

Quay, chỉnh sửa, chép lời (không có cho tiếng Việt) và xóa nền đều chạy ngay trên máy Mac của bạn.
Quay và chỉnh sửa không cần tài khoản; chỉ khi chia sẻ link mới phải đăng nhập bestboy.dev, một lần là đủ.
Bấm chuột phải vào biểu tượng trên thanh menu để đăng nhập hoặc đăng xuất.
Không có cài đặt nào tắt hẳn việc chia sẻ: một video hay dự án chỉ được tải lên khi bạn hoặc một agent chia sẻ nó.
Dự án chứa nhiều hơn những gì video cho thấy, nên hãy chia sẻ video nếu bản quay gốc cần ở lại với bạn.
Grip gửi số liệu sử dụng, như một bản quay vừa xong hay một lần xuất, và không bao giờ gửi nội dung bạn quay.
Khi bạn đang đăng nhập, số liệu đi kèm tài khoản của bạn; khi bạn không đăng nhập, số liệu đi kèm một ID ngẫu nhiên tạo riêng cho lần cài đặt này, không bao giờ gắn với bạn hay tài khoản của bạn.
Số liệu cũng đếm những ngày bạn dùng Grip và những bước thiết lập bạn đã đi qua, mỗi bước một lần.
Grip nói rõ điều này lúc thiết lập, và bạn tắt được số liệu trong Cài đặt: khi đó Grip gửi một số liệu cuối cùng không có ID, rồi xóa ID của lần cài đặt này.
Khi bạn đặt `DO_NOT_TRACK=1`, Grip không gửi số liệu nào, nhưng vẫn kiểm tra bản cập nhật.
Báo cáo sự cố nằm lại trên ổ đĩa của bạn.
Grip chỉ lên mạng cho những thứ sau, ngoài ra không gì khác:

- **Bản cập nhật**, từ `github.com`: kiểm tra khi Grip mở và khoảng 4 giờ một lần, rồi tải xuống.
  Lần kiểm tra đi kèm một ID ngẫu nhiên tạo riêng cho lần cài đặt này, khác với ID trong số liệu sử dụng.
- **Số liệu sử dụng**, gửi đến `bestboy.dev`: những số liệu nói ở trên, cho đến khi bạn tắt.
- **Mô hình nhận dạng giọng nói**, từ `huggingface.co`: khoảng 670 MB, một lần, khi bạn hoặc agent chép lời một bản quay lần đầu tiên.
- **Tài khoản của bạn**, tại `bestboy.dev`: khi bạn đăng nhập hoặc đăng xuất, và mỗi lần bạn mở một bản quay trong trình chỉnh sửa khi đang đăng nhập.
- **Link chia sẻ**, tại `bestboy.dev`: khi bạn hoặc agent tải lên một video hay một dự án, khi bạn đổi người được xem hoặc xóa link, và khi bạn mở **Chia sẻ**, vì lúc đó Grip đọc lượt xem và số bình luận.
  Lần tải lên bị ngắt giữa chừng sẽ chạy tiếp khi Grip mở lần sau.
- **Bình luận trên một link**, tại `bestboy.dev`: khi agent đọc hoặc trả lời bình luận.
- **Một dự án được chia sẻ**, từ địa chỉ trong link của dự án đó: khi bạn mở link đó trong Grip.
- **Một trang web mà agent quay**, tại địa chỉ agent đưa ra: trang tải y như trong trình duyệt, với mọi thứ có trên trang.

Link bạn bấm, chẳng hạn bài hướng dẫn này trong menu Trợ giúp, mở ra trong trình duyệt của bạn.

Grip nằm trên thanh menu, và nếu được mở lúc bạn đăng nhập vào máy thì Grip lặng lẽ khởi động ở đó.
Bản cập nhật được tải xuống trong nền và tự cài lúc bạn không ngồi máy, không bao giờ xen vào khi đang quay hay đang xuất.

## Phím tắt
<!-- en shortcuts 59ca4d416da8 -->

| Ở bất cứ đâu | |
| --- | --- |
| **Phím tắt của bạn** | Chụp và quay: mở lớp phủ để chọn chỗ quay, hoặc dừng quay (đặt phím này lúc thiết lập hoặc trong Cài đặt) |
| **⌥⇧⌘P** | Tạm dừng hoặc tiếp tục |
| **⌥⇧⌘D** | Vẽ lên màn hình trong lúc quay |
| **⌥⇧⌘⌫** | Xóa bản quay, sau khi hỏi bạn |
| **⌥⌘.** | Chạy hoặc dừng máy nhắc chữ |

| Trong lớp phủ | |
| --- | --- |
| **↩︎** | Quay vùng, cửa sổ hoặc màn hình; nếu bạn đã chọn một công cụ vẽ thì sao chép ảnh chụp |
| **Z** | Trong lúc đếm ngược: bật hoặc tắt zoom tự động |
| **⌘C** | Sao chép ảnh chụp |
| **A R P T B** | Mũi tên, hình chữ nhật, bút, văn bản, che mosaic |
| **Z** (giữ) | Khi chỉnh kích cỡ vùng: hiện kính lúp soi từng pixel |
| **⇧** (giữ) | Khi kéo một góc: khoảng trống hai bên đều nhau |
| **Esc** | Đóng lớp phủ |

| Trong lúc trình bày | |
| --- | --- |
| **1** / **2** / **3** | Màn hình đóng băng / bảng trắng / màn hình trực tiếp |
| **A R P T B** / **E** | Mũi tên, hình chữ nhật, bút, văn bản, che mosaic / tẩy |
| **V** | Con trỏ: trên màn hình trực tiếp, các ứng dụng nhận chuột và phím của bạn, cho đến khi bạn bấm vào một công cụ trên thanh |
| **⌘Z** | Hoàn tác |
| **Phím tắt của bạn** / **Esc** | Đóng chế độ trình bày / cũng đóng, trừ khi bạn đang dùng con trỏ trên màn hình trực tiếp |

| Trong trình chỉnh sửa | |
| --- | --- |
| **Space** | Phát hoặc tạm dừng |
| **C** hoặc **⌘B** | Tách tại đầu phát |
| **Q** / **W** | Xóa phần clip nằm trước đầu phát / phần clip nằm sau đầu phát |
| **S** hoặc giữ **⌥** | Công cụ tách |
| **X** | Xóa rồi dồn phần sau lên |
| **Z** / **1**-**9**, **0** / **E** | Thêm zoom / đặt mức phóng từ 1.5× đến 6× / bật hoặc tắt zoom |
| **B** | Thêm vùng làm mờ |
| **L** / **M** | Thêm bố cục camera / tắt tiếng clip |
| **V** | Thu lời thuyết minh, và dừng thu |
| **← →** / **↑ ↓** | Đi 0,5 giây (thêm **⇧** thì 1 giây) / nhảy từ chỗ cắt này sang chỗ cắt khác |
| **Home** / **End** | Đến đầu / đến cuối |
| **⌘C** / **⌘V** / **⌘D** | Sao chép / dán tại đầu phát / nhân bản |
| **⌘X** / **⌘A** | Cắt phần đã chọn để dán sang chỗ khác / chọn tất cả |
| **⌘Z** / **⇧⌘Z** | Hoàn tác / làm lại |
| **⌘+** / **⌘-** / **⌘0** | Phóng to timeline / thu nhỏ / xem toàn bộ |
| **⌘E** / **⇧⌘E** | Lặp lại lần xuất trước, còn lần đầu thì mở menu xuất / mở menu xuất |
| **⌘C** / **⌘S** | Với ảnh chụp: sao chép ảnh / lưu ảnh ra màn hình nền |
| **⌘O** / **⌘I** | Mở một dự án / nhập một video |
| **⇧⌘R** | Hiện dự án trong Finder |
| **⌘,** | Mở Cài đặt |
| **⌘K** | Menu lệnh, nơi bạn tìm được mọi thao tác |

| Trong cửa sổ Cắt khung | |
| --- | --- |
| **← → ↑ ↓** | Dời khung cắt 1 px, thêm **⇧** thì 10 px |
| **⇧** / **⌥** (giữ) | Khi đổi kích cỡ: giữ nguyên tỷ lệ / đổi kích cỡ từ giữa ra |
| **↩︎** / **Esc** | Cắt khung / đóng cửa sổ, không đổi gì |

Tự động hóa Grip từ Raycast, ứng dụng Phím tắt hoặc script bằng link `grip://`:

```sh
open "grip://record?mode=area"   # opens the picker, and you start the recording; also display, window, device; no mode opens the last one
open "grip://stop"               # finishes the recording
open "grip://open?path=/Users/me/Movies/Demo.grip"
open "grip://open?url=https://bestboy.dev/v/x7Kq2mP9aB3c"   # a shared project
```

## Agent
<!-- en agents d8ced593cb7e -->

Grip là một MCP server: ứng dụng agent dùng công cụ của Grip để liệt kê, cắt, tăng tốc, zoom, thêm phụ đề (trừ lời nói tiếng Việt), xuất và chia sẻ dự án của bạn.
Nếu dự án đang mở trong trình chỉnh sửa, những gì agent sửa hiện ra ngay trước mắt bạn, và cả lượt là một bước hoàn tác.
Agent còn đọc bình luận đồng nghiệp để lại trên link chia sẻ, mỗi bình luận kèm đúng thời điểm, đúng chỗ trong video và khung hình ở đó.
Agent sửa những gì mọi người yêu cầu, rồi trả lời trong từng chuỗi và đóng chuỗi đó lại.
Không công cụ nào xóa thứ gì, bản xuất không bao giờ đè lên tệp cũ, và agent nào cần Grip thì tự khởi động Grip trên thanh menu.

Thêm Grip vào Claude Code:

```sh
claude mcp add --scope user grip -- /Applications/Grip.app/Contents/Resources/grip-mcp
```

Với Claude Desktop, thêm Grip vào `~/Library/Application Support/Claude/claude_desktop_config.json`.
Grok Build (trước đây là Cursor) dùng cùng đoạn JSON đó trong `~/.cursor/mcp.json`, còn Devin Desktop (trước đây là Windsurf) thì trong `~/.config/devin/mcp_config.json`:

```json
{
  "mcpServers": {
    "grip": { "command": "/Applications/Grip.app/Contents/Resources/grip-mcp" }
  }
}
```

Trong Cài đặt, mục Agent có sẵn dòng lệnh và đoạn JSON này, kèm nút Sao chép.

Agent vừa sửa một ứng dụng web thì tự quay lại được thay đổi đó, không cần ai ngồi trước bàn phím.
`record_demo` mở trang ở nơi không ai thấy rồi bấm, rê chuột, gõ chữ, nhấn phím, cuộn và chờ, với con trỏ chuột di như có tay người cầm.
Kết quả là một dự án Grip bình thường, có con trỏ mượt, hiệu ứng bấm chuột, và zoom tự động nếu bạn đã bật trong Cài đặt, cùng một MP4, một GIF, mỗi bước một khung hình, và link chia sẻ khi được yêu cầu.
Zoom gần đến đâu là tùy độ mạnh bạn đã chọn và kích cỡ của trang.
Ở kích cỡ mặc định, 1440 × 900, và khi không dùng preset, độ mạnh ban đầu là “Nhẹ”, nên demo hiện cả trang, không zoom.
Mức “Vừa” đưa máy quay lại gần đến 1.3×, còn mức “Sát” thì đến 1.65×.
Phần `say` của một bước đặt tên cho bước đó, và thành một chương trên link.
Khi có link của một demo trước đó, video mới thành phiên bản tiếp theo của demo ấy, nên pull request hay cuộc chat có link hiện luôn bản đã sửa mà không cần đăng thêm gì.
Các tệp nằm trong thư mục bạn xuất lần gần nhất, hoặc trên màn hình nền nếu bạn chưa xuất lần nào.
Các tệp này không có giới hạn dung lượng, và mọi bản xuất của agent cũng vậy, nên GIF của một demo dài có thể vượt 10 MB.
Việc này không cần quyền Bản ghi âm thanh hệ thống & màn hình, và nếu một bước bị lỗi thì Grip cho biết bước nào, vì sao, và không giữ lại gì.

Mọi công cụ cũng chạy được từ shell, cho script và cho những agent không có MCP:

```sh
grip=/Applications/Grip.app/Contents/Resources/grip
$grip                                  # list the tools
$grip list_projects
$grip record_demo '{"url": "http://localhost:5173", "steps": [
  {"type": "Ship it", "into": "#task", "say": "Add a task"},
  {"click": "text=Add task"},
  {"wait": "text=\"Ship it\""}]}'
```

Lệnh in ra câu trả lời kèm dữ liệu dạng JSON, lưu ảnh vào một thư mục tạm rồi in ra đường dẫn, và có exit code khác 0 khi lượt gọi thất bại.

Lượt xuất, chia sẻ, chép lời hay quay demo nào lâu hơn 45 giây thì đến lúc đó trả lời với trạng thái `running`, còn công việc vẫn chạy tiếp.
Gọi `export_status` với id nhận được để chờ nốt phần còn lại, riêng với chép lời thì gọi lại `transcribe_project`.

## Bên trong
<!-- en under-the-hood d93892bb5a14 -->

Grip dựa trên ba quy tắc, nên những lỗi điển hình của phần mềm quay màn hình không có chỗ để xảy ra.

- **Bản gốc nguyên vẹn, mỗi nguồn một track.** Màn hình (không có con trỏ chuột), camera, micrô, âm thanh hệ thống và luồng sự kiện của chuột và bàn phím.
  Con trỏ chuột được vẽ lại từ luồng sự kiện, nhờ vậy mới làm mượt, ẩn con trỏ và thêm hiệu ứng bấm chuột được.
- **Một bản đồ thời gian.** Mỗi zoom, mỗi từ phụ đề và mỗi phím đã nhấn đều nằm trong thời gian gốc, rồi đi vào video xuất ra qua một bản đồ chung của các chỗ cắt và các lần đổi tốc độ.
  Sau hàng trăm chỗ cắt, phụ đề và âm thanh vẫn khớp nhau.
- **Dựng hình thuần túy.** Khung hình ở thời điểm *t* là một hàm của dự án và *t*.
  Khung xem trước và video xuất ra dùng chung một bộ dựng hình WebGPU và một đồ thị âm thanh, nên video xuất ra giống khung xem trước đến từng khung hình.

Công nghệ bên dưới: Electron và Svelte 5 cho ứng dụng, một addon Rust (napi-rs, objc2) cho ScreenCaptureKit, AVFoundation, event tap của CoreGraphics, Vision và việc mã hóa bằng VideoToolbox, một compositor WebGPU đưa khung hình đến VideoToolbox mà không rời khỏi GPU, WebCodecs để giải mã, và [mediabunny](https://github.com/Vanilagy/mediabunny) để ghép hình và tiếng thành tệp video.

## Build từ mã nguồn
<!-- en build-from-source ad9e88e41a76 -->

Bạn cần máy Mac dùng chip Apple, macOS 15 trở lên, Node 24, Rust và bộ công cụ dòng lệnh của Xcode.

```sh
git clone https://github.com/bestboystudio/grip && cd grip
npm ci
npm run build:native   # the Rust addon
npm run dev            # the app, with hot reload
```

Không có thời gian quay? Tạo một dự án demo dài 24 giây (cần có `ffmpeg`) rồi mở nó:

```sh
npx electron scripts/fixture/make.ts
npm run dev -- --open ".context/fixtures/Demo #1 ✨ café.grip"
```

Chạy các lệnh kiểm tra bằng `npm test`, `npm run check` và `cd native && cargo test`.
