# Traditional Chinese for Taiwan (zh-Hant)

This sheet is for readers in Taiwan.
Write it on its own, never by converting `zh-Hans`: the words differ, not only the characters.

## Address

Grip says 你, as macOS itself does, and a team is 你們.
Never write 您, which sounds like a bank, and never 妳, which marks gender.
Chinese has no courtesy capital, and 您 is the only polite form, so there is nothing else to mark.
Most sentences need no pronoun at all.
A button, a menu item and a label start with the verb: 「複製連結」, 「關閉相機」, 「儲存」.
An instruction is the bare verb too: 「按 ⌘C，再貼上。」
請 belongs in an error message that asks for something, not in every step.
"We" is 我們.

- 「截圖一貼，AI 代理馬上知道你在說哪裡。」
- 「你點哪裡，Grip 就放大哪裡，你只要負責講就好。」

## Gender

你 covers every reader; 妳 would mark a woman, so never use it.
他 and 她 mark a third person, so name the role.

- 「妳的錄影已經存好了。」 becomes 「錄影已經存好了。」
- 「把連結傳給他。」 becomes 「把連結傳給同事。」

Chinese has no plural form, so a `plural` key takes `other` alone.

## Typography

- Quotation marks are 「 and 」, and 『 and 』 inside them, never “ and ”.
  The full stop goes inside when the quote is a whole sentence, and outside when it is a word or a button.
- Punctuation is full-width: ， 。 ！ ？ ： ； （ ）.
  Short items in a row take 、, as in 「螢幕、相機和麥克風」.
- The full stop is 。, and headings, buttons and labels take none.
- One half-width space goes between Chinese characters and Latin letters, digits or key glyphs: 「用 Grip 錄影」, 「按 ⌘C 複製」, 「8 ms 後」, 「匯出 MP4」.
  No space goes next to full-width punctuation: 「按 ⌘C，再貼上」.
  The three macOS patterns with Grip's name take no space, see macOS names.
- A spec stays exactly as in English: `8 ms`, `10 MB`, `4K 60 fps`, `0.25×`.
- A number keeps its digits, because the check compares them: 「20,000 個字」, not 「2 萬個字」.
- Counters: 「3 段錄影」, 「3 張截圖」, 「3 個專案」, 「3 則留言」, 「3 次觀看」.
- Where English has a dash, use ， or ： or start a new sentence, never the Chinese double dash.
- An ellipsis on a button or a menu item is one centered ⋯ (U+22EF), as on macOS in Taiwan: 「匯出⋯」.
- Taiwan's forms of the characters: 裡, 台灣, 平台, 為, 著, 線上, 群組.
- A Chinese character takes the room of two Latin letters in a search result.
  A `title` or a `metaTitle` has at most 26 Chinese characters, or 30 when it names Grip, and two half-width characters count as one.
  The site adds ` - Grip` to one that does not name Grip.
  A description has about 80, and the first 50 carry the answer.
  `node site/i18n.ts check` counts every character as one, up to 60 for the title with its ` - Grip` and 160 for the description, so it passes a title that a search result cuts.
  It counts the words of a `lede` in English only, so yours has no limit there.

## Words

Buttons take the form in this table, and prose takes any form of the same word.
A macOS thing takes Apple's word; one of Grip's own things takes the word people say, when the two differ.

| English | Traditional Chinese | Note |
| --- | --- | --- |
| Grip | Grip | In Latin letters, with no Chinese name. |
| screenshot | 截圖 | |
| recording, take | 錄影 | One word for both, 「螢幕錄影」 at first mention; sound alone is 「錄音」. |
| screen recorder | 螢幕錄影軟體 | |
| record | 錄影 | In prose 「錄」: 「邊講邊錄」; a voice alone is 「錄音」. |
| stop, finish a recording | 停止 | 「停止錄影」; 「結束」 is Quit. |
| pause, resume | 暫停、繼續 | |
| restart a take | 重新錄影 | On a small button 「重錄」; restarting Grip or the Mac is 「重新啟動」. |
| capture (noun) | 截圖 or 錄影 | Say which one; 「截圖和錄影」 when it is both. |
| capture (button) | 擷取 | |
| area | 區域 | |
| window | 視窗 | |
| display, screen | 螢幕 | 「顯示器」 for the hardware, or for one of several. |
| toolbar | 工具列 | |
| shortcut | 快速鍵 | 「捷徑」 is the Shortcuts app of macOS; people also type 「快捷鍵」. |
| countdown | 倒數 | |
| overlay | 覆蓋層 | What Grip lays over the screen; the place where you pick what to capture is 「選取畫面」. |
| draw on screen | 在螢幕上標註 | In prose 「畫」; what was drawn is 「標註」. |
| arrow | 箭頭 | The arrow keys are 「方向鍵」. |
| rectangle, box | 矩形 | In prose 「框」: 「畫個紅框」. |
| pen | 畫筆 | |
| text | 文字 | |
| pixelate | 馬賽克 | The verb is 「打馬賽克」; 「打碼」 is mainland usage. |
| blur | 模糊 | |
| highlight | 突顯 | 「高亮」 is mainland usage. |
| eraser | 橡皮擦 | |
| pointer (the tool) | 指標 | |
| copy | 複製 | The word people say, for Grip's own buttons and commands; Copy in the Edit menu of the menu bar is Apple's 「拷貝」, in Grip as in every app. |
| save | 儲存 | |
| clipboard | 剪貼簿 | The word people say; Apple's 「剪貼板」 only when the text names a macOS control. |
| delete | 刪除 | |
| discard | 捨棄 | For edits, 「捨棄更動」; a recording is 「刪除」. |
| reset | 重置 | 「還原」 is Undo. |
| present, present mode | 簡報、簡報模式 | 「演示」 is mainland usage. |
| speaker notes | 演講者備忘稿 | The word people say, not Apple's 「發表人附註」; the prompter is 「提詞機」. |
| camera bubble | 相機小視窗 | 「泡泡」 is a calque. |
| editor | 編輯器 | |
| edit a video | 剪輯 | The button is 「編輯」. |
| timeline | 時間軸 | The word people say, not Apple's 「時間列」. |
| playhead | 播放磁頭 | |
| clip | 片段 | |
| track, lane | 軌道 | One word for both. |
| cut, split at the playhead | 分割 | The place is 「剪接點」, and Cut in the Edit menu and the command menu is 「剪下」. The timeline's Cut button is 「分割」, and the button that takes out filler words is 「剪掉」. |
| cut out, remove a part | 剪掉 | |
| trim | 修剪 | Not Apple's 「裁剪」, which reads as crop. |
| crop | 裁切 | |
| speed | 速度 | In prose 「2 倍速」. |
| zoom | 縮放 | The verb is 「放大」. |
| auto-zoom | 自動縮放 | One spelling for "Auto zoom" and "auto-zoom". |
| loupe, lens, glass | 放大鏡 | One word for all three. |
| cursor | 游標 | In prose also 「滑鼠」; 「指標」 is the pointer tool. |
| smooth cursor | 滑順游標 | |
| click effect | 點擊效果 | "Click" in a sentence is 「點」 or 「按一下」. |
| motion blur | 動態模糊 | |
| keystrokes | 按鍵 | |
| camera | 相機 | The word on the permission; 「攝像頭」 is mainland usage. |
| microphone, mic | 麥克風 | |
| system audio | 系統聲音 | The word people say; 「系統錄音」 only in the name of the permission. |
| voiceover | 旁白 | The screen reader VoiceOver has the same name on macOS, so say 「錄旁白」 where it can confuse. |
| voice clean-up, enhance voice | 人聲增強 | |
| background noise | 背景雜音 | The word people say for sound, not Apple's 「雜訊」; taking it down is 「降噪」. |
| music track | 背景音樂 | Its section is 「音樂」. |
| captions, subtitles | 字幕 | One word for both; Grip does not transcribe Chinese, see Search words. |
| transcript | 逐字稿 | The act is 「轉成逐字稿」. |
| filler words | 贅詞 | At first mention 「『嗯』『呃』這類贅詞」. |
| wallpaper | 桌布 | The word people say; Apple's 「背景圖片」 only names the macOS setting. |
| background, backdrop | 背景 | One word for both. |
| padding, margin | 邊距 | In prose 「留白」. |
| corners, rounded corners | 邊角、圓角 | "Clear corners" are 「透明圓角」; the camera shape Rounded is 「圓角矩形」, and the caption font Rounded is 「圓體」. |
| shadow | 陰影 | |
| device frame | 裝置外框 | 「MacBook 外框」, 「iPhone 外框」. |
| frame (of video) | 影格 | "Frame by frame" is 「逐格」. |
| aspect ratio | 畫面比例 | |
| picture in picture | 子母畫面 | 「畫中畫」 is mainland usage. |
| split screen | 分割畫面 | A narrow item of the timeline has 「分割」. |
| background removal | 去背 | The word people say, not Apple's 「移除背景」. |
| export | 匯出 | The word people say, not Apple's 「輸出」. |
| preset | 預設集 | 「預設」 alone means default. |
| share | 分享 | |
| link, share link | 連結 | 「分享連結」 at first mention. |
| upload | 上傳 | |
| sign in, sign out | 登入、登出 | |
| watermark | 浮水印 | |
| project | 專案 | The word people say, not Apple's 「計畫案」. |
| agent | AI 代理 | Always with AI, since 「代理」 alone reads as a proxy or a dealer. |
| settings | 設定 | |
| permission | 權限 | Its button Allow is 「允許」. |
| update | 更新 | |
| MCP, MP4, GIF, HEVC, H.264, SRT, VTT | as in English | Names of other products stay too, and so do code, a key in backticks such as `Esc` or `Shift`, and the name of a wallpaper, such as Coral Bay. A wallpaper collection, such as Spring, takes its word from the app's catalog. |
| result card | 小卡片 | At first mention 「錄完跳出來的小卡片」. |
| tab (of the editor) | 頁籤 | For every tab in Grip, as in 「『游標』頁籤」. A browser's tab is 「分頁」, as Chrome calls it. |
| frozen screen, freeze frame | 定格畫面 | The verb is 「定格」, and so is the button in a presentation. |
| live screen | 即時畫面 | Its button is 「即時」. |
| blank board | 白板 | The word people say in a call; its button is 「白板」 too. |
| recording controls | 錄影控制列 | The buttons on screen during a take; 「工具列」 is the toolbar before it. |
| ink, strokes | 筆跡 | The whole of them is 「標註」. |
| callout | 說明框 | 「對話框」 is a dialog, and 「提示文字」 is a tooltip. |
| step number | 步驟編號 | |
| spotlight | 聚光燈 | The search of macOS stays Spotlight. |
| highlighter | 螢光筆 | |
| arrowhead | 箭頭尖端 | 「箭頭」 alone is the whole arrow. |
| tooltip | 提示文字 | |
| dropdown | 下拉式選單 | |
| tile | 縮圖 | |
| gear icon | 齒輪圖示 | An icon is 「圖示」, the word people say, not Apple's 「圖像」. |
| check mark | 勾號 | In prose 「打勾」. |
| waveform | 波形 | |
| title card | 字卡 | The word people who edit video say. |
| mask box | 遮罩框 | The mask itself is 「遮罩」. |
| scrolling capture | 長截圖 | The word people type; 「捲動截圖」 fits running text. |
| on-device | 裝置端 | In prose 「在裝置上」, and about Grip 「在你的 Mac 上」. |
| video, a video | 影片 | One word for the medium, the file and one finished film; 「視訊」 is only a video call. |
| preview | 預覽 | A version before its release is 「預覽版」. |
| frame rate | 影格速率 | 「幀率」 is mainland usage. |
| codec | 編解碼器 | |
| bitrate | 位元率 | 「碼率」 is mainland usage. |
| B-frame | B 影格 | 「B 影格（B-frame）」 at first mention. |
| encoder | 編碼器 | |
| clipping | 爆音 | |
| punch-in | 快速推近 | 「punch-in」 in brackets at first mention; a punch-in voiceover is 「補錄」. |
| ripple delete | 漣漪刪除 | 「ripple delete」 in brackets at first mention; the act is 「刪掉後，後面自動接上」. |
| banding | 色彩斷層 | The steps are 「一條條的色帶」 and the rings 「一圈圈的色環」. |
| glow | 光暈 | |
| streak | 光軌 | Of light; the smear that motion leaves is 「殘影」. |
| pull request | pull request | 「PR」 after the first mention. |
| branch | 分支 | |
| build | 建置版本 | The verb is 「建置」. |
| diff | diff | |
| merged | 已合併 | The verb is 「合併」, for clips too. |
| deployment | 部署 | The button Deploy of another app stays in English. |
| preview deployment | 預覽部署 | At first mention 「用分支部署的預覽網站」. |
| release notes | 版本說明 | The heading "What's new" is 「新功能」. |
| changelog | 更新紀錄 | 「紀錄」 is the noun, never 「記錄」. |
| feed | 動態 | Of a social network, 「滑動態」; the feed of a blog is 「RSS」. |
| landing page | landing page | The word people who build one say; not 「登陸頁」, which is mainland usage. |
| issue, ticket | issue | One word for both among people who build software, 「開 issue」; a customer's ticket is 「客服單」. |
| thread | 討論串 | |
| reviewer | reviewer | The word developers say; in prose also 「幫你 review 的人」. |
| dashboard | 儀表板 | |
| workspace | 工作空間 | As Slack calls it. |
| help center | 說明中心 | 「幫助中心」 is mainland usage. |
| early access | 搶先體驗 | 「搶先體驗期間免費」. |
| script (of a demo) | 腳本 | What a computer runs is a 「script」, and what you read aloud from the prompter is 「稿子」. |
| shell | shell | 「終端機」 is the window it runs in. |
| command | 指令 | For the command menu too, 「指令選單」; the command line is 「命令列」. |
| tool call | 工具呼叫 | |
| symlink | 符號連結 | 「符號連結（symlink）」 at first mention. |
| signed and notarized | 已簽署並經 Apple 公證 | |
| subscription | 訂閱 | |
| one-time purchase, lifetime license | 一次買斷、終身授權 | Beside a price 「買斷」: 「$35 買斷」. |
| renewal | 續訂 | |
| trial | 試用期 | 「試用版」 is the copy of the app that is free to try. |
| billed yearly | 年繳 | 「或年繳 $16」; by the month is 「月繳」. |
| per seat | 每人 | 「每人每月 $10」, and in prose 「不按人頭收費」. |
| included | 內含 | 「內含」 alone in a cell. |
| free plan | 免費方案 | 「Free 方案」 when the maker calls it so. |
| branding | 品牌標誌 | 「帶有 Loom 的品牌標誌」. A customer's own is 「自家品牌」. |
| data processing agreement | 資料處理協議 | 「資料處理協議（DPA）」 at first mention. |
| subprocessor | 次處理者 | At first mention 「次處理者，也就是代為處理資料的廠商」. |
| camera layout | 相機版面 | Where the camera sits at one moment: 子母畫面, 全螢幕, 分割畫面 or 隱藏. |
| zoom level | 倍率 | 「縮放倍率」 where the context does not show the zoom. |
| edits, changes | 更動 | The verb is 「編輯」, and the state of a file is 「已編輯」, as on macOS. |
| open, turn on | 打開, 開啟 | An app, a file or a window is 「打開」, as on macOS; a switch or a permission is 「開啟」, and off is 「關閉」. |
| app | App | 「應用程式」 is only the folder. |
| inset (around a recording) | 邊框 | 「裝置外框」 is the device frame. |
| speech model | 語音模型 | |
| rendering | 算圖 | 「渲染」 is mainland usage. |
| camera (the zoom style) | 鏡頭 | The view that moves in, beside 放大鏡; 「相機」 is only the webcam. |
| Show in Finder (Grip's own button) | 在 Finder 中顯示 | The item of the File menu is Apple's 「顯示於Finder」. |
| waiting (an export in the queue) | 排隊中 | |
| Apple silicon | Apple 晶片 | As Apple Taiwan writes it: 「配備 Apple 晶片的 Mac」. |
| macOS 15 or later | macOS 15 以上 | In a sentence too: 「需要 macOS 15 以上」. |
| maker (of an app) | 開發商 | "The maker's own page" is 「官方網頁」, and "what its maker states" is 「官方說法」. |
| the benchmark (Grip's page) | 比較總表 | It holds facts and no measurements, so not 「評測」. |
| comparisons (the pages under `vs`) | 軟體比較 | On a narrow button 「比較」. |
| guides (the pages) | 教學 | The one guide to the app is 「Grip 使用指南」, as in the app; "docs" are 「文件」. |
| glossary | 名詞解釋 | |
| use case | 使用情境 | |
| demo | 示範影片 | The film, as in the app; the act is 「示範」, and a demo project is 「示範專案」. |
| context (of an agent) | context | 「放進 AI 代理的 context」. |
| usage stats | 使用統計 | As in the app. |
| free and open source | 免費開源 | |
| picker (where you pick what to capture) | 選取畫面 | The overlay that the shortcut opens. |
| inspector (of the editor) | 設定面板 | |
| desktop (a Space of macOS) | 桌面 | 「另一個桌面」. |
| keycap | 鍵帽 | As in the app. |
| point (the unit) | 點 | 「寬 402 點」; the size of text is 「13 點」 too. |
| stylus | 觸控筆 | |
| limiter | 限幅器 | 「限幅器（limiter）」 at first mention. |
| headphones | 耳機 | What plays out loud is 「喇叭」. |
| de-esser | 齒音消除器 | 「齒音消除器（de-esser）」 at first mention; S sounds are 「齒音」. |
| compressor (of sound) | 壓縮器 | 「壓縮器（compressor）」 at first mention. |
| fade in, fade out | 淡入、淡出 | |
| API key | API 金鑰 | A token stays 「token」. |
| jump cut | 跳接 | 「跳接（jump cut）」 at first mention. |
| quicklink (in Raycast) | Quicklink | Raycast has no Chinese version, so its names stay in English. |
| CSS selector | CSS 選擇器 | |
| exit code | exit code | |
| remux | 轉封裝 | 「轉封裝（remux）」 at first mention. |
| extension (of a browser) | 擴充功能 | As Chrome calls it: 「Chrome 擴充功能」. |
| interactive demo | 互動示範 | People click through it: 「能一步步點的示範」 in prose. |
| hotspot (in an interactive demo) | 熱點 | |
| mockup | mockup | The word designers use; a flat one in Grip is 「裝置外框」. |
| license key, license code | 授權碼 | The license itself is 「授權」. |
| hosting | 代管 | 「代管帳號」. |
| private window (of a browser) | 無痕視窗 | |
| halo (around the cursor) | 光環 | 「游標光環」. |
| live zoom | 即時縮放 | The verb is 「即時放大」. ZoomIt's own Live Zoom stays in English. |
| break timer | 休息倒數 | |
| closed source | 閉源 | |
| preview build, preview version | 預覽版 | 「供測試用的預覽版」. |
| number badge (on a screenshot) | 數字標記 | |
| shader | 著色器 | 「著色器（shader）」 at first mention; the graphics chip is 「GPU」. |
| neural network | 神經網路 | |
| dithering | 抖色 | 「抖色（dithering）」 at first mention. |
| dim (of the picture around a thing) | 壓暗 | The verb and the noun. |
| handle (of a curve) | 控制把手 | |
| bilinear, bicubic scaling | 雙線性內插、雙三次內插 | The English in brackets at first mention. |
| fragment (of an MP4 file) | 分段 | 「分段（fragment）」 at first mention; 「片段」 is a clip. |
| time map | 時間對照表 | |
| hash | 雜湊值 | |
| data residency | 資料落地 | 「資料落地（data residency）」 at first mention. |
| customer agreement | 客戶協議 | As in 「資料處理協議」. |
| trader (on the App Store, under EU law) | 商家 | As Apple's help for developers in Taiwan calls it. |
| format (the shape of a video) | 格式 | The label and the menu in the app, 「格式選單」; where a sentence is about the numbers, such as 16:9, 「比例」. |
| presentation bar | 簡報工具列 | 「工具列」 alone is the capture toolbar, or this bar once the section has named it. |
| raw sources | 原始素材 | The separate files; the whole take is 「原始錄影」. |
| media engine (of a Mac) | 媒體引擎 | |
| palette (of a GIF) | 調色盤 | The glossary page is 「GIF 調色盤」. |
| smear (of motion blur) | 殘影 | The effect itself is 「動態模糊」. |
| color space, set of colors (sRGB, Display P3) | 色域 | |
| time-stretch | 變速不變調 | 「變速不變調（time-stretch）」 at first mention. |
| S sounds, sibilance | 齒音 | A Chinese page names 「ㄙ、ㄕ、ㄒ」 where the English spells an S. |
| peak (of sound) | 峰值 | In light text 「最大聲的瞬間」. |
| addon (native) | 附加模組 | |
| muxing | 封裝 | 「轉封裝」 is remux. |
| motion designer | 動態設計師 | |
| free for work | 商用免費 | In titles and labels; in prose 「工作用也免費」. |
| blocks (of a pixelated area) | 色塊 | 「變成一格格的色塊」 where the reader has not seen them yet; not 「方格」. |
| unlimited, no limit | 不限 | As on the size menu in the app; not 「無上限」. |
| plugin | 外掛 | Not 「外掛程式」; a browser's extension is 「擴充功能」. |
| Google Drive | Google 雲端硬碟 | As Google calls it in Taiwan. |
| webcam | 相機 | 「網路攝影機」 where people search for the word, or for the hardware on its own. |
| event, guest (of a calendar) | 活動、來賓 | A week view is 「週行事曆」. |
| take up (space, time) | 佔 | Not 「占」. |
| Apple Account (formerly Apple ID) | Apple 帳號 | Apple's word; macOS writes it with no space, 「Apple帳號」. |
| formerly (an earlier name) | 原名 | 「Grok Build（原名 Cursor）」. |

Words outside the table follow Taiwan too: 影片, 軟體, 檔案, 資料夾, 預設, 滑鼠, 使用者, 網路, 品質, 資訊, 程式, 視訊會議.
Never let the mainland 視頻, 軟件, 文件夾, 默認, 鼠標, 用戶, 網絡, 質量 or 信息 through in traditional characters.

## Patterns

- A comparison is 「Grip vs Loom」, with half-width spaces, and its `metaTitle` adds 比較 and the gain after a colon: 「Grip vs Loom 比較：免費開源，免註冊」.
- A European alternative is 「Loom 的歐洲替代方案」.
- A glossary page is the term alone, the Chinese word first and the English one in brackets where people type it: 「位元率（bitrate）」, and its question is 「位元率是什麼？」.
  A term that Taiwan leaves in English stays: 「LUT」, 「LUFS」.
- A round-up is 「會顯示滑鼠點擊的 Mac 螢幕錄影軟體」, and as a question 「哪些 Mac 螢幕錄影軟體會顯示滑鼠點擊？」.
  Its `metaTitle` holds 「Mac 螢幕錄影軟體」 or 「Mac 截圖軟體」 unbroken, the words people type.
- A how-to guide is 「Mac 怎麼錄螢幕」: 「Mac 怎麼」, the verb, the thing, and no question mark.
  With a word before the verb it stays in one breath: 「Mac 怎麼只錄一個視窗」.
- A product name never changes: it stays in Latin letters, with one half-width space on each side, 「把 Loom 的影片下載下來」, and takes no quotation marks.
  A name that opens or ends a sentence takes no space next to full-width punctuation: 「換掉 Loom，不用註冊。」
- A place on Windows is 「在 Windows 上」, 「從 Windows 換過來」 and 「Windows 版」, and on macOS 「在 macOS 上」.
  "On a Mac" is 「在 Mac 上」, and in a title 「Mac」 alone goes first: 「Mac 截圖怎麼加箭頭」.
- An audience has one name, as a title and as a label:

  | Page | Title | Label |
  | --- | --- | --- |
  | agents | 給用 AI 代理寫程式的人 | 用 AI 代理寫程式的人 |
  | developers | 給開發者 | 開發者 |
  | founders | 給獨立創業者 | 獨立創業者 |
  | designers | 給設計師 | 設計師 |
  | product-managers | 給產品經理 | 產品經理 |
  | qa | 給測試和 QA 人員 | 測試和 QA 人員 |
  | open-source-maintainers | 給開源專案維護者 | 開源專案維護者 |
  | support | 給客服團隊 | 客服團隊 |
  | sales | 給業務人員 | 業務人員 |
  | teachers | 給老師 | 老師 |
  | docs-writers | 給寫文件的人 | 寫文件的人 |
  | creators | 給影片創作者 | 影片創作者 |
  | remote-teams | 給遠距團隊 | 遠距團隊 |
  | privacy-first-teams | 給資料不能外傳的團隊 | 資料不能外傳的團隊 |

- A button or menu name is bold where the English has bold, and stands in 「」 where it has none, never both.
  The name of a tab or a section stands in 「」 before its noun, 頁籤 or 區段: in the text of a page, 「游標」頁籤 and 「AI 代理」區段.
- The headings that many pages share, each decided once: "Side by side" 「比較表」, "Who it helps" 「適合誰用」, "How it works inside" 「背後怎麼運作」, "Which one to use" 「該用哪一種」, "Moving to Grip" 「換到 Grip」, "With Grip" 「用 Grip」, "What each one does" 「各自能做什麼」, "How to choose" 「怎麼選」, "In Grip" 「在 Grip 裡」, "How to use one" 「怎麼套用桌布」, "What to watch for" 「要注意的地方」, "What to press" 「怎麼操作」, "What it costs" 「這麼做的代價」, and the heading with a product's name, "Pick Loom if" 「這些情況選 Loom」 beside "Pick Grip if" 「這些情況選 Grip」.
  Each item under 「這些情況選 Loom」 is a full sentence that names one case: 「團隊用 Windows 工作。」
  "What it costs" is the price of a decision, never money.
  A name in these headings takes one half-width space on each side that has a Chinese character, and no quotation marks: 「這些情況選 CleanShot X」.

## macOS names

| English | Traditional Chinese |
| --- | --- |
| System Settings | 系統設定 |
| Privacy & Security | 隱私權與安全性 |
| Screen & System Audio Recording | 螢幕與系統錄音 |
| Accessibility | 輔助使用 |
| Device Control and Data Access (the Accessibility permission on macOS 27.0 to 27.2) | 裝置控制和資料取用 |
| System & App Protection Override (the same permission from macOS 27.3) | System & App Protection Override (unverified) |
| Input Monitoring | 輸入監控 |
| Microphone | 麥克風 |
| Camera | 相機 |
| Allow (in a permission prompt) | 允許 |
| Open System Settings | 打開「系統設定」 |
| Keyboard | 鍵盤 |
| Keyboard Shortcuts | 鍵盤快速鍵 |
| Screenshots (in Keyboard Shortcuts) | 截圖 |
| Restore Defaults | 回復預設值 |
| Desktop & Dock | 桌面與Dock |
| Desktop & Stage Manager | 桌面與幕前調度 |
| Show items | 顯示項目 |
| On Desktop | 在桌面上 |
| Focus | 專注模式 |
| Do Not Disturb | 勿擾模式 |
| Sticky Keys | 暫留按鍵 |
| Live Captions | 即時字幕 |
| Apple Intelligence | Apple Intelligence |
| Siri | Siri |
| Siri AI | Siri AI (unverified) |
| Touch Bar | 觸控列 |
| Desktop | 桌面 |
| Dock | Dock |
| Finder | Finder |
| menu bar | 選單列 |
| Apple menu | 「蘋果」選單 |
| Trash | 垃圾桶 |
| Documents (the folder) | 文件 |
| Movies (the folder) | 影片 |
| Pictures (the folder) | 圖片 |
| Applications (the folder) | 應用程式 |
| iCloud Drive | iCloud雲碟 |
| Desktop & Documents Folders (in the iCloud settings) | 桌面與文件檔案夾 |
| iCloud Mail | iCloud郵件 |
| Quick Look | 快速查看 |
| Show Package Contents | 顯示套件內容 |
| Use Stacks | 使用堆疊 |
| Home Screen (of an iPhone) | 主畫面 |
| Screenshot (the app) | 截圖 |
| QuickTime Player | QuickTime Player |
| Preview | 預覽程式 |
| Photos | 照片 |
| Mail | 郵件 |
| Messages | 訊息 |
| Shortcuts (the app) | 捷徑 |
| TextEdit | 文字編輯 |
| FaceTime | FaceTime |
| App Store | App Store |
| TV (the app) | TV |
| Keynote | Keynote |
| iMovie | iMovie |
| iPhone Mirroring | iPhone鏡像輸出 |
| Digital Color Meter | 數位測色計 |
| Capture Entire Screen | 擷取整個螢幕 |
| Capture Selected Window | 擷取所選視窗 |
| Capture Selected Portion | 擷取所選部分 |
| Record Entire Screen | 錄製整個螢幕 |
| Record Selected Window | 錄製所選視窗 |
| Record Selected Portion | 錄製所選部分 |
| Options | 選項 |
| Capture (the button) | 擷取 |
| Record (the button) | 錄製 |
| Save to | 儲存到 |
| Other Location | 其他位置 |
| Timer | 計時器 |
| None | 無 |
| Include System Audio | 包含系統音訊 |
| Show Mouse Clicks | 顯示滑鼠點按 |
| Show Floating Thumbnail | 顯示浮動縮覽圖 |
| Remember Last Selection | 記住上一次所選範圍 |
| Save to Clipboard | 儲存到剪貼板 |
| Done | 完成 |
| Markup | 標示 |
| New Movie Recording | 新增影片錄製 |
| New Audio Recording | 新增音訊錄製 |
| New Screen Recording | 新增螢幕錄影 |
| Show Mouse Clicks in Recording | 在錄製時顯示滑鼠點按 |
| Export As | 輸出為 |
| Trim | 裁剪 |
| Split Clip | 分割剪輯片段 |
| Save | 儲存 |
| Take Screenshot | 拍攝截圖 |
| From Window | 從視窗 |
| Tools | 工具 |
| Adjust Size | 調整大小 |
| Fill Color | 填充顏色 |
| Border Color | 邊線顏色 |
| Clean Up (in Photos) | 清除 |
| Make GIF (in Shortcuts) | 製作GIF |
| Use Mail Drop (in Mail) | 使用「郵包投送」 |
| Audio and Video Controls (the Video menu in the menu bar) | 音訊和影片控制項目 |
| Mic Mode | 麥克風模式 |
| Voice Isolation | 語音隔離 |
| Presenter Overlay | 發表人置前 |
| Large, Small (in Presenter Overlay) | 大、小 |
| Screen Sharing (the Screen Share button in the Video menu) | 螢幕共享 |
| Share Entire Screen | 共享整個螢幕 |
| Speed (in iMovie) | 速度 |
| Fast (in iMovie) | 快 |
| Slow (in iMovie) | 慢 |
| Custom (in iMovie) | 自訂 |
| Preserve Pitch (in iMovie) | 維持音高 |
| Picture in Picture (in iMovie) | 子母畫面 |
| Noise reduction and equalizer (in iMovie) | 噪音消除和等化器 |
| Reduce background noise (in iMovie) | 消除背景雜訊 |
| Titles (in iMovie) | 字幕 |
| New App Preview (in iMovie) | 新增 App 預覽 |
| Share (in iMovie) | 分享 |
| App Preview (in iMovie) | App 預覽 |
| Apply (in iMovie) | 套用 |
| Generate Captions, Subtitles, Generate, Add Shape Mask (in Final Cut Pro) | Generate Captions (unverified), Subtitles (unverified), Generate (unverified), Add Shape Mask (unverified) |
| Gaussian (in Final Cut Pro) | Gaussian (unverified) |
| Animated Image, Animated (in Compressor) | Animated Image (unverified), Animated (unverified) |
| Image Sequence (in Compressor) | 影像序列 |
| About Grip | 關於Grip (the macOS pattern `關於%@`) |
| Settings… | 設定⋯ |
| Services | 服務 |
| Hide Grip | 隱藏Grip (the macOS pattern `隱藏%@`) |
| Hide Others | 隱藏其他 |
| Show All | 顯示全部 |
| Quit Grip | 結束Grip (the macOS pattern `結束%@`) |
| File, Edit, View, Window, Help | 檔案、編輯、顯示方式、視窗、輔助說明 |
| Open Recent | 打開最近使用過的檔案 |
| Clear Menu | 清除選單 |
| Undo | 還原 |
| Redo | 重做 |
| Cut | 剪下 |
| Copy | 拷貝 (in prose 「複製」) |
| Paste | 貼上 |
| Paste and Match Style | 貼上並符合樣式 |
| Select All | 全選 |
| Substitutions | 替代 |
| Show Substitutions | 顯示替代視窗 |
| Smart Quotes | 智慧型引號 |
| Smart Dashes | 智慧型破折號 |
| Text Replacement | 替代文字 |
| Speech | 語音 |
| Start Speaking | 開始朗讀 |
| Stop Speaking | 停止朗讀 |
| Enter Full Screen | 進入全螢幕 |
| Exit Full Screen | 離開全螢幕 |
| Minimize | 縮到最小 |
| Zoom | 縮放 |
| Close, Close Window | 關閉、關閉視窗 |
| Bring All to Front | 將此程式所有視窗移至最前 |
| Show in Finder | 顯示於Finder |
| Move to Trash | 丟到垃圾桶 |
| Command, Option, Control, Shift | Command, Option, Control, Shift (「Command 鍵」) |

macOS stores the three patterns and 「顯示於Finder」 with no space before a Latin name; a sentence about them has the space: 「結束 Grip」.

The names come from the files of macOS 27.2.1 and iMovie 10.4.4 on a Mac.
Final Cut Pro and Compressor were not on that Mac, so their names stay in English and `(unverified)`.

## Search words

The translator's judgment: no keyword tool was used.
People in Taiwan search on Google, and they type Mac and MacBook in Latin letters.
Grip transcribes 25 European languages, and Chinese is not one of them.
A page about captions says so early, and no title or description promises automatic captions for Chinese speech.

| Idea | What people in Taiwan type |
| --- | --- |
| screen recorder | 螢幕錄影軟體, 螢幕錄影程式, 電腦螢幕錄影 |
| screen recording on Mac | Mac 螢幕錄影, MacBook 螢幕錄影, Mac 怎麼錄螢幕 |
| screenshot on Mac | Mac 截圖, MacBook 截圖, Mac 截圖快捷鍵 |
| screenshot with an arrow | 截圖加箭頭, 截圖標註, Mac 截圖軟體 |
| show clicks in a recording | 螢幕錄影 顯示滑鼠點擊, 滑鼠游標特效, 錄影 滑鼠放大 |
| record screen with sound | Mac 螢幕錄影 聲音, Mac 螢幕錄影 內部聲音, 螢幕錄影沒有聲音 |
| screen recorder without watermark | 螢幕錄影 無浮水印, 無浮水印錄影軟體 |
| free screen recorder | 螢幕錄影軟體 免費, 免費螢幕錄影程式 |
| GIF from a screen recording | 螢幕錄影轉 GIF, 影片轉 GIF, GIF 錄製軟體 |
| subtitles for a video | 影片上字幕, 自動上字幕, 影片字幕軟體 |

「快捷鍵」 fits an article's description or running text; a button and a label say 「快速鍵」.

## Sounds translated

1. Taiwan's words, not mainland words in traditional characters.
   Write 「把錄影匯出成影片檔。」, not 「把錄屏導出為視頻文件。」
2. No 你的 where Chinese hears it anyway.
   Write 「貼上截圖，繼續做事。」, not 「貼上你的截圖並返回你的工作。」
3. A plain verb, not 進行 with a noun.
   Write 「螢幕、相機和麥克風一起錄。」, not 「Grip 支援對螢幕、相機和麥克風進行同時錄製。」
4. Active, not 被.
   Write 「Grip 會剪掉贅詞。」, not 「贅詞會被 Grip 移除。」
5. The act itself, not 你可以.
   Write 「系統聲音也會一起錄進去。」, not 「你還可以錄製系統聲音。」
6. Short clauses in order, not 當…時.
   Write 「放開滑鼠，圖就截好了。」, not 「當你放開滑鼠時，截圖將會完成。」
7. A short phrase, not "is not required".
   Write 「不用註冊，也沒有浮水印。」, not 「帳號不是必需的，且不會加入浮水印。」
8. No 成功 for "successfully".
   Write 「錄影存好了。」, not 「你的錄影已被成功儲存。」
