# Japanese (ja)

## Address

Grip speaks in the polite です/ます form and never names the reader: no あなた, no お客様, no ユーザー様.
Where English says "your", leave it out, or write 自分の when the sentence needs an owner.
Japanese has no courtesy capital, and politeness ends at です/ます: no ございます, no お and ご on ordinary words.
A button, a label and a menu item end in a noun or a plain verb: 「リンクをコピー」, 「カメラをオフ」, 「保存」.
A step in a list ends in ます: 「⌘Cを押します」.
A tip in running text may end in ください or だけです: 「⌘Cを押すだけです」.
Break a row of ます with a sentence that ends in a noun now and then, as a friend does in a message.
"We" is 私たち, and most sentences do better with Grip as the subject or with no subject.

- 「スクショを貼り付ければ、エージェントにもすぐ伝わります。」
- 「クリックした場所にGripがズームするので、あとは話すだけです。」

## Gender

Japanese does not mark the reader's gender.
彼 and 彼女 do mark a third person, so name the role.

- 「彼にリンクを送ります。」 becomes 「同僚にリンクを送ります。」
- 「彼女のコメントに返信します。」 becomes 「届いたコメントに返信します。」

Japanese has no plural form either, so a `plural` key takes `other` alone.

## Typography

- Quotation marks are 「 and 」, and 『 and 』 inside them, also where macOS shows “ and ” around a file name.
  The full stop goes inside when the quote is a whole sentence, and outside when it is a word or a button.
- Punctuation is full-width: 、 。 ！ ？ ： （ ）.
  A sentence that follows ！ or ？ on the same line comes after one full-width space.
- The full stop is 。, and headings, buttons and labels take none.
- Latin letters, digits and key glyphs are half-width and touch the Japanese text with no space: 「Macで録画」, 「⌘Cを押す」, 「MP4で書き出す」, 「Gripを開く」.
  The space inside a spec stays: 「8 ms後」, 「10 MB以下」, `4K 60 fps`.
- A number keeps its digits, because the check compares them: 「20,000語」, not 「2万語」.
- Counters: 「録画3件」, 「コメント3件」, 「書き出し3件」, 「ズーム3個」, 「再生3回」.
- Where English has a dash, use 、 or start a new sentence.
  The long vowel mark ー belongs to a word and is never a dash.
- An ellipsis is one … right after the word, as on macOS: 「書き出し…」.
- Long vowels: ユーザー, サーバー, タイマー and レコーダー end in ー.
  エディタ, ポインタ, フォルダ, ブラウザ and エンコーダ do not, as Mac users read them on macOS.
- A full-width character takes the room of two Latin ones in a search result.
  A `title` or a `metaTitle` has at most 26 full-width characters, or 30 when it names Grip, and two half-width characters count as one.
  The site adds ` - Grip` to one that does not name Grip.
  A description has about 80, and the first 50 carry the answer.
  `node site/i18n.ts check` counts every character as one, up to 60 for the title with its ` - Grip` and 160 for the description, so it passes a title that a search result cuts.
  It counts the words of a `lede` in English only, so yours has no limit there.

## Words

Buttons take the form in this table, and prose takes any form of the same word.
A macOS thing takes Apple's word; one of Grip's own things takes the word people say, when the two differ.

| English | Japanese | Note |
| --- | --- | --- |
| Grip | Grip | In Latin letters, never 「グリップ」: 「Gripで」, 「Gripを」. |
| screenshot | スクリーンショット | 「スクショ」 is what people say, and it fits prose, never a button. |
| recording, take | 録画 | One word for both; sound alone is 「録音」, and Apple's 「収録」 only names macOS features. |
| screen recorder | 画面録画ソフト | Grip itself is an 「アプリ」. |
| record | 録画 | In prose 「録画する」 or 「録る」; a voice alone is 「録音」. |
| stop, finish a recording | 停止 | 「録画を停止」; 「終了」 is Quit. |
| pause, resume | 一時停止、再開 | |
| restart a take | 撮り直す | Keep, its other answer, is 「続ける」, and 「残す」 where the question is about deleting. Restarting Grip or the Mac is 「再起動」; "Record again" is about a voiceover, 「もう一度録音」. |
| capture (noun) | スクリーンショット or 録画 | Say which one; 「スクリーンショットと録画」 when it is both. |
| capture (button) | キャプチャ | Not Apple's 「取り込む」, which reads as import. |
| area | 範囲 | |
| window | ウインドウ | Apple's spelling with a large イ; people type 「ウィンドウ」. |
| display, screen | 画面 | 「ディスプレイ」 for the hardware, or for one of several. |
| toolbar | ツールバー | |
| shortcut | ショートカット | 「キーボードショートカット」 at first mention, since 「ショートカット」 is also an app on macOS. |
| countdown | カウントダウン | |
| overlay | オーバーレイ | |
| draw on screen | 画面に書き込む | What was drawn is 「書き込み」. |
| arrow | 矢印 | |
| rectangle, box | 四角形 | In prose 「四角」: 「赤い四角で囲む」; 「フレーム」 is a device frame. |
| pen | ペン | |
| text | テキスト | In prose 「文字」. |
| pixelate | モザイク | The word people say, 「モザイクをかける」; 「ピクセル化」 is a calque. |
| blur | ぼかし | The verb is 「ぼかす」; not Apple's 「ブラー」. |
| highlight | ハイライト | In prose 「目立たせる」. |
| eraser | 消しゴム | |
| pointer (the tool) | ポインタ | |
| copy | コピー | |
| save | 保存 | |
| clipboard | クリップボード | |
| delete | 削除 | |
| discard | 破棄 | For edits, and the button is 「変更を破棄」; a recording is 「削除」. |
| reset | リセット | 「元に戻す」 reads as Undo. |
| present, present mode | プレゼン、プレゼンモード | |
| speaker notes | 発表者ノート | |
| camera bubble | カメラのワイプ | The word people say for a face in the corner; 「バブル」 is a calque. |
| editor | エディタ | |
| edit a video | 編集 | |
| timeline | タイムライン | |
| playhead | 再生ヘッド | |
| clip | クリップ | |
| track, lane | トラック | One word for both. |
| cut, split at the playhead | 分割 | The place is 「カット」, as in 「次のカット」; the timeline's button Cut is 「分割」, while Cut in the Edit menu, in the command menu and for filler words is 「カット」. |
| cut out, remove a part | カットする | 「いらない部分をカットする」. |
| trim | トリム | Never 「トリミング」, which many people read as crop. |
| crop | 切り抜き | The word people say, not Apple's 「クロップ」; the verb is 「切り抜く」. |
| speed | 速度 | In prose 「2倍速」. |
| zoom | ズーム | The verb is 「ズームする」; 「拡大/縮小」 is only the macOS menu item. |
| auto-zoom | 自動ズーム | One spelling for "Auto zoom" and "auto-zoom". |
| loupe, lens, glass | ルーペ | One word for all three. |
| cursor | カーソル | 「ポインタ」 is the pointer tool. |
| smooth cursor | なめらかなカーソル | |
| click effect | クリックエフェクト | |
| motion blur | モーションブラー | |
| keystrokes | キー入力 | In prose 「押したキー」. |
| camera | カメラ | |
| microphone, mic | マイク | |
| system audio | システム音声 | The word people say; Apple's 「システムオーディオ」 only in the name of the permission. |
| voiceover | ナレーション | 「VoiceOver」 is the screen reader of macOS. |
| voice clean-up, enhance voice | 声をきれいにする | The noun is 「声の補正」. |
| background noise | ノイズ | 「背景ノイズ」 is a calque; taking it down is 「ノイズ除去」. |
| music track | BGM | The word people say; its button is 「BGMを追加…」. |
| captions, subtitles | 字幕 | One word for both; Grip does not transcribe Japanese, see Search words. |
| transcript | 文字起こし | The text and the act. |
| filler words | フィラー | At first mention 「『um』のようなフィラー」, since Grip finds none in Japanese. 「えー」 fits only speech in general. |
| wallpaper | 壁紙 | |
| background, backdrop | 背景 | One word for both. |
| padding, margin | 余白 | |
| corners, rounded corners | 角、角丸 | "Clear corners" are 「透明な角」. |
| shadow | 影 | Not Apple's 「シャドウ」. |
| device frame | デバイスフレーム | 「MacBookのフレーム」, 「iPhoneのフレーム」. |
| frame (of video) | フレーム | "Frame by frame" is 「1コマずつ」. |
| aspect ratio | アスペクト比 | |
| picture in picture | ピクチャインピクチャ | |
| split screen | 画面分割 | The word people say, not Apple's 「スプリットスクリーン」; a narrow item of the timeline has 「分割」. |
| background removal | 背景を削除 | In prose 「背景を消す」. |
| export | 書き出し | The verb is 「書き出す」; 「エクスポート」 is only a search word. |
| preset | プリセット | |
| share | 共有 | |
| link, share link | リンク | 「共有リンク」 at first mention. |
| upload | アップロード | |
| sign in, sign out | ログイン、ログアウト | The words people say, not Apple's 「サインイン」. |
| watermark | 透かし | |
| project | プロジェクト | |
| agent | エージェント | 「AIエージェント」 at first mention. |
| settings | 設定 | |
| permission | アクセス権 | Its button Allow is 「許可」. |
| update | アップデート | Noun and verb; 「更新」 is for the date of a page. |
| MCP, MP4, GIF, HEVC, H.264, SRT, VTT | as in English | Names of other products stay too, and so do code, a key in backticks such as `Esc` or `Shift`, and the name of a wallpaper, such as Coral Bay. A wallpaper collection, such as Spring, takes its word from the app's catalog. |
| result card | カード | At first mention 「録画のあとに出る小さなカード」. |
| tab (of the editor) | タブ | 「『カーソル』タブで」; a browser's tab is 「タブ」 too, so name the browser there. |
| frozen screen, freeze frame | 静止画 | 「静止画に書き込む」, 「画面を静止画にする」; the button is 「静止画」. Never 「フリーズ」, which says that the Mac hangs. |
| live screen | ライブ画面 | In prose 「動いたままの画面」; the button is 「ライブ」. |
| blank board | ボード | At first mention 「無地のボード」; the button is 「ボード」. |
| recording controls | 録画コントロール | In prose 「録画中に出るボタン」. |
| ink, strokes | 線 | The whole drawing is 「書き込み」. |
| callout | 吹き出し | 「ツールチップ」 is a tooltip. |
| step number | 手順の番号 | In prose 「番号」: 「番号を振る」. |
| spotlight | スポットライト | 「Spotlight」 in Latin letters is the search of macOS. |
| highlighter | 蛍光ペン | 「ハイライト」 is the effect in a video. |
| arrowhead | 矢印の先 | |
| tooltip | ツールチップ | |
| dropdown | プルダウン | The word people say; 「ドロップダウン」 is rarer. |
| tile | サムネイル | A video's thumbnail takes the same word; macOS spells its own 「サムネール」. |
| gear icon | 歯車のアイコン | |
| check mark | チェックマーク | |
| waveform | 波形 | |
| title card | タイトル画面 | |
| mask box | マスク | |
| scrolling capture | スクロールキャプチャ | People also type 「縦長スクショ」 and 「ページ全体 スクショ」. |
| on-device | Macの中で処理 | 「このMacの中で処理します」; 「オンデバイス」 only in a table cell, in a maker's own words, and as the term that the glossary explains. |
| video, a video | 動画 | One word for the medium, the file and a finished film; 「映像」 is the picture without its sound, and 「ビデオ」 only stands in macOS names. |
| preview | プレビュー | A version before its release is 「プレビュー版」. |
| frame rate | フレームレート | |
| codec | コーデック | |
| bitrate | ビットレート | |
| B-frame | Bフレーム | |
| encoder | エンコーダ | |
| clipping | 音割れ | The word people say; the verb is 「音が割れる」, and 「クリッピング」 fits only beside it in the glossary. |
| punch-in | パンチイン | At first mention 「パンチイン（一気に寄るズーム）」; for a voice 「ナレーションの一部を録り直す」. |
| ripple delete | リップル削除 | At first mention 「リップル削除（消した分だけ後ろを詰める）」; in the app 「削除して間を詰める」. |
| banding | バンディング | The steps are 「段差」 and the rings 「輪の模様」; people also type 「トーンジャンプ」. |
| glow | グロー | In prose 「ぼんやりした光」. |
| streak | 光の筋 | Of motion 「残像の筋」. |
| pull request | プルリクエスト | In prose 「プルリク」. |
| branch | ブランチ | |
| build | ビルド | The verb is 「ビルドする」. |
| diff | 差分 | |
| merged | マージ済み | The verb is 「マージする」; clips are 「結合」. |
| deployment | デプロイ | |
| preview deployment | プレビューデプロイ | |
| release notes | リリースノート | The heading "What's new" is 「変更点」. |
| changelog | 変更履歴 | |
| feed | フィード | |
| landing page | ランディングページ | 「LP」 once the page has named it. |
| issue, ticket | Issue、チケット | 「Issue」 on GitHub and Linear, 「チケット」 in a support tool. |
| thread | スレッド | |
| reviewer | レビュアー | |
| dashboard | ダッシュボード | |
| workspace | ワークスペース | |
| help center | ヘルプセンター | |
| early access | 早期アクセス | |
| script (of a demo) | 台本 | 「スクリプト」 is what a computer runs. |
| shell | シェル | 「ターミナル」 is the window it runs in. |
| command | コマンド | "Command menu" is 「コマンドメニュー」; the key is 「Commandキー」 in Latin letters. |
| tool call | ツール呼び出し | |
| symlink | シンボリックリンク | |
| signed and notarized | 署名、公証済み | 「公証」 is Apple's word; in prose 「Appleの公証を受けたアプリ」. |
| subscription | サブスク | The word people say; 「サブスクリプション」 only when a maker's plan is called so. |
| one-time purchase, lifetime license | 買い切り、永久ライセンス | Beside a price 「$35（買い切り）」. |
| renewal | 契約更新 | 「更新日」 is the date of a page, and a new version is 「アップデート」. |
| trial | 無料体験 | The copy of an app that is free to try is 「体験版」. |
| billed yearly | 年払い | 「月$16（年払い）」. |
| per seat | 1ユーザーあたり | 「1ユーザーあたり月$10」. |
| included | 料金込み | Alone in a table cell; in prose 「料金に含まれます」. |
| free plan | 無料プラン | |
| branding | ロゴ表示 | A customer's own is 「自社ブランド」. |
| data processing agreement | データ処理契約（DPA） | |
| subprocessor | サブプロセッサー | At first mention 「サブプロセッサー（データを扱う再委託先）」. |
| import | 読み込み | The verb is 「読み込む」, as on macOS; 「インポート」 is only a search word. |
| camera layout | カメラレイアウト | |
| fullscreen (a camera layout) | 全画面 | 「フルスクリーン」 is the window state of macOS. |
| pause (in speech) | 無音 | 「一時停止」 is the button, and 「間」 reads two ways. |
| prompter | プロンプター | |
| zoom level | 倍率 | 「ズーム倍率」 where the zoom is not named beside it; its value None is 「ズームなし」. |
| look (of a project) | 見た目 | |
| speech model | 音声認識モデル | The voice model is 「声の補正モデル」. |
| person matte | 背景除去データ | "Matte" means nothing to a reader outside film. |
| camera (a zoom style) | カメラワーク | The view moves in as a film camera does; 「カメラ」 is the webcam. |
| rounded (a caption font) | 丸ゴシック | 「角丸」 is a shape. |
| Apple silicon | Appleシリコン | Apple's word; "a Mac with Apple silicon" is 「Appleシリコン搭載のMac」. |
| use case | 活用例 | 「ユースケース」 is jargon. |
| cheat sheet | 早見表 | |
| usage stats | 利用統計 | As in the app's Settings. |
| maker (of an app) | 開発元 | 「メーカー」 makes hardware. |
| fact (of a comparison) | 情報 | 「事実」 only where the text says that something is true; its source is 「出典」. |
| picker | 選択画面 | What the shortcut opens over the screen, to choose what to record or copy. |
| inspector | 設定パネル | The panel of the editor with its tabs. |
| desktop (a Space of macOS) | デスクトップ | 「別のデスクトップ」; Apple's 「操作スペース」 only names the Mission Control setting. |
| source (of a recording) | 録画する対象 | 「撮る対象」 where it is a screenshot too. The source button of the toolbar is 「録画する対象のボタン」, or 「撮る対象のボタン」; the source of a fact is 「出典」. |
| mirror (the camera) | 左右反転 | What writing on a shirt then turns into is 「鏡文字」. |
| interactive demo | インタラクティブデモ | At first mention in prose 「クリックして進めるデモ（インタラクティブデモ）」. |
| webcam | Webカメラ | Only where another product says webcam; in Grip it is 「カメラ」. |
| redact | 黒塗り | |
| browser extension | 拡張機能 | 「Chrome拡張機能」. |
| Coming soon | 近日対応 | |
| de-esser | ディエッサー | What it turns down is 「サ行のきつい音」. |
| compressor | コンプレッサー | |
| limiter | リミッター | |
| LUFS | LUFS | As in English: 「-14 LUFS」. |
| keycap (in a video) | キーキャップ | At first mention, where nothing shows it, 「キーの形をした表示（キーキャップ）」. |
| chapter (of a video) | チャプター | 「章」 is of a book. |
| step (of an agent's demo) | 手順 | 「手順ごとに1フレーム」; 「ステップ」 stays out. |
| exit code | 終了コード | |
| views (of a link) | 再生回数 | 「再生4回」, as in the app. |
| visibility (of a link) | 公開範囲 | Its two values are 「リンクを知っている全員」 and 「非公開リンク」. |
| crash report | クラッシュレポート | |
| gradient | グラデーション | |
| Apple’s page on trimming (a link) | Appleの説明ページ：トリミング | The form of every such link; in running text 「Appleのページ」. |
| quicklink (of Raycast) | Quicklink | Raycast shows its interface in English, so its command stays 「Create Quicklink」 too. |
| CSS selector | CSSセレクタ | |
| call (a video call) | 通話 | 「ビデオ通話」 in a title, or where 「通話」 alone could mean a phone call. |
| inspector (of a browser), developer tools | 開発者ツール | 「設定パネル」 is only the editor's own panel. |
| hover state | ホバー中の表示 | In a sentence, say what happens: 「カーソルを乗せている間」. |
| mockup | モックアップ | |
| record buttons (of the Mac's own toolbar) | 収録ボタン | The three buttons whose names end in 「を収録」; the button that starts the recording is 「収録」. |
| live streaming | ライブ配信 | |
| text recognition (OCR) | 文字認識 | In prose 「画像から文字を取り出す」. |
| seat price (as an idea, with no number) | 人数分の料金 | Beside a price it is 「1ユーザーあたり」. |
| remux | 再多重化 | The video goes into another container without a new encode. |
| help desk (an app, such as Zendesk) | 問い合わせ管理ツール | |
| admin console | 管理コンソール | The admin page of a customer's own web app is 「管理画面」. |
| single sign-on | シングルサインオン | 「SSO」 only in a table cell or a list of plan features. |
| screen reader | スクリーンリーダー | |
| alt text | 代替テキスト | |
| keyframe | キーフレーム | |
| transition | トランジション | |
| B-roll | Bロール | At first mention 「差し込み映像（Bロール）」. |
| region (where data is stored) | 地域 | 「決まった1つの地域に置く」; a cloud's own name keeps its form, 「US-East-1」. |
| incorporated in, registered office, headquarters | 設立、登記上の事務所、本社 | Three legal facts, never one for another; "established in" is 「拠点を置く」. |
| governed by the laws of | 準拠法 | 「利用規約の準拠法はデラウェア州法です」. |
| who makes them, and where (a heading) | どこの国の誰が作っているか | On every European page. |
| where your recordings go, where your captures go (a heading) | 録画の行き先、撮ったものの行き先 | On the European pages. |
| purchasing, procurement | 購買部門 | The form it sends is 「申請書」. |
| resolution | 解像度 | |
| pitch (of a sound) | 音の高さ | Of a voice 「声の高さ」; 「ピッチ」 only in iMovie's 「ピッチを保持」 and once on the glossary page. |
| time-stretch | タイムストレッチ | In prose 「音の高さを変えずに速さだけを変える」. |
| palette (of a GIF) | カラーパレット | The colors in it are 「使える色」. |
| stripe (of banding) | 縞 | Beside 「段差」 and 「輪の模様」 of the row on banding. |
| typing (what starts a zoom) | タイピング | 「クリックとタイピングに合わせてズームする」; 「入力」 alone can mean any input. "Where you click and type" is 「クリックや入力をした場所」, as in the app. |
| free and open source | 無料でオープンソース | As a label or before a noun, 「無料でオープンソースのMac用画面録画ソフト」. As what a sentence says of an app it is 「無料のオープンソースです」. |
| not needed | 要りません | 「アカウントは要りません」, in kanji; a part to throw away is 「いらない部分」. As a label 「アカウント不要」. |
| burn in (captions) | 焼き込む | 「字幕を動画に焼き込む」. |
| license activation | ライセンス認証 | The verb is 「認証する」. |
| private window (of a browser) | プライベートウインドウ | |
| freehand | 手描き | |
| whiteboard (of another app) | ホワイトボード | Grip's own is 「ボード」. |
| time map | タイムマップ | At first mention 「カットと速度変更をまとめた時間の対応表（タイムマップ）」. |
| source time | 元の録画の時間 | Its other side, output time, is 「出力の時間」. |
| input events, event stream | 操作の記録 | As in the app. |
| compositor | コンポジタ | |
| renderer | レンダラー | |
| audio graph | オーディオグラフ | |
| shader | シェーダ | Without ー, as エンコーダ; at first mention 「GPUが動かす小さなプログラム」. |
| neural network | ニューラルネットワーク | In a title 「ニューラルネット」. |
| dithering | ディザリング | |
| leveler | レベラー | |
| index (of an MP4 file) | 目次 | |
| piece (of an export made ahead) | パーツ | 「2秒ずつのパーツ」. |
| map (of time, in the story on the blog) | 地図 | The page plays on the picture of a map; everywhere else it is 「タイムマップ」. |
| dune, wave, slope, fold, band (in a wallpaper) | 砂丘、波、斜面、ひだ、帯 | A picture reads 「ピンクの空の下に、青い砂丘」. |
| peach, coral, teal, aqua, lilac, mauve, navy (in a wallpaper) | 桃色、コーラル、青緑、水色、薄紫、くすんだ薄紫、紺色 | "Hot pink" is 「鮮やかなピンク」, and violet and purple are both 「紫」. |
| Apple Account | Apple Account | In Latin letters, as macOS shows it in Japanese; 「Apple ID」 is its earlier name. |
| US keyboard | アメリカのキーボード | Beside 「ドイツのキーボード」; the letters on its keys are 「英字」. |

## Patterns

- A comparison is 「GripとLoomの比較」, and its `metaTitle` adds the gain after ：, 「GripとLoomの比較：無料で透かしなし」.
  People type 「Loom 代わり」 and 「Loom 比較」, so the description holds 「代わり」.
- A European alternative is 「Loomに代わるヨーロッパ製アプリ」.
- A glossary page is the term alone, 「ビットレート」, and its `metaTitle` is 「ビットレートとは」, the words people type.
  The question is 「ビットレートとは何ですか？」, and an English term that people type too follows in brackets, 「音割れ（クリッピング）」.
- A round-up is 「クリックを表示できるMacの画面録画ソフト」, and as a question 「クリックを表示できるMacの画面録画ソフトはどれですか？」.
  「画面録画ソフト」 always closes the title, and 「おすすめ」 stays out, since the page ranks nothing.
- A how-to guide is 「Macの画面を録画する方法」: the thing with を, the verb in its plain form, and 方法 at the end.
- A product name stays in its maker's Latin letters and takes its particle with no space: 「Loomで」, 「Screen Studioの」, 「GitHubに」.
  It never turns into katakana, so 「Zoom」 is the meeting app and 「ズーム」 is the zoom.
- Windows and macOS take a particle too: 「Windowsで」, 「Windowsから」, 「macOSで」, and "a version for Windows" is 「Windows版」.
  With a version number the space inside the name stays: 「Windows 10で」, 「macOS 15以降」.
- An audience has one name, bare as a label, and with 向け as a title:

  | Page | Title | Label |
  | --- | --- | --- |
  | agents | エージェントとコードを書く人向け | エージェントとコードを書く人 |
  | developers | 開発者向け | 開発者 |
  | founders | ひとり起業家向け | ひとり起業家 |
  | designers | デザイナー向け | デザイナー |
  | product-managers | プロダクトマネージャー向け | プロダクトマネージャー |
  | qa | テスター、QA向け | テスター、QA |
  | open-source-maintainers | オープンソースのメンテナー向け | オープンソースのメンテナー |
  | support | カスタマーサポート向け | カスタマーサポート |
  | sales | 営業向け | 営業 |
  | teachers | 先生向け | 先生 |
  | docs-writers | ドキュメントを書く人向け | ドキュメントを書く人 |
  | creators | 動画を作る人向け | 動画を作る人 |
  | remote-teams | リモートチーム向け | リモートチーム |
  | privacy-first-teams | アップロードできないチーム向け | アップロードできないチーム |

- A button or menu name is bold where the English has bold, with no 「」 in the bold, and stands in 「」 where the English has none.
  A tab stands in 「」 before its noun in both cases: 「カーソル」タブ, 「エージェント」セクション.
  A path through menus takes ` > ` between its names: 「システム設定 > プライバシーとセキュリティ」.
- The headings that many pages share: "Side by side" is 「比較表」, "Who it helps" 「こんな人に便利」, "How it works inside" 「仕組み」, "Which one to use" 「使い分け」, "Moving to Grip" 「Gripへの乗り換え」, "With Grip" 「Gripを使う方法」, "What each one does" 「それぞれにできること」, "How to choose" 「選び方」, "In Grip" 「Gripの場合」, "How to use one" 「壁紙の使い方」, "What to watch for" 「注意点」, "What to press" 「操作方法」, "What it costs" 「デメリット」, "Pick Loom if" 「こんなときはLoom」 and "Pick Grip if" 「こんなときはGrip」.
  Each item under 「こんなときはLoom」 opens with a phrase that ends in とき: 「チームでWindowsを使っているとき。」
  "Pick the Mac’s own tool if" is 「こんなときはMac標準の機能」.
  Another app beside Grip takes the same form: "With QuickTime Player" is 「QuickTime Playerを使う方法」, and "In iMovie" is 「iMovieの場合」.
  "What it costs" stands in the blog over what a decision makes worse, never over a price.

## macOS names

| English | Japanese |
| --- | --- |
| System Settings | システム設定 |
| Privacy & Security | プライバシーとセキュリティ |
| Screen & System Audio Recording | 画面収録とシステムオーディオ録音 |
| Accessibility | アクセシビリティ |
| Device Control and Data Access (the Accessibility permission on macOS 27.0 to 27.2) | デバイスの制御とデータへのアクセス |
| System & App Protection Override (the same permission from macOS 27.3) | System & App Protection Override (unverified) |
| Input Monitoring | 入力監視 |
| Microphone | マイク |
| Camera | カメラ |
| Allow (in a permission prompt) | 許可 |
| Open System Settings | システム設定を開く |
| Keyboard | キーボード |
| Keyboard Shortcuts | キーボードショートカット |
| Screenshots (in Keyboard Shortcuts) | スクリーンショット |
| Restore Defaults | デフォルトに戻す |
| Desktop & Dock | デスクトップとDock |
| Desktop & Stage Manager | デスクトップとステージマネージャ |
| Show items | 項目を表示 |
| On Desktop | デスクトップに |
| Focus | 集中モード |
| Do Not Disturb | おやすみモード |
| Sticky Keys | 複合キー |
| Live Captions | ライブキャプション |
| Apple Intelligence | Apple Intelligence |
| Siri | Siri |
| Siri AI | Siri AI (unverified) |
| Touch Bar | Touch Bar |
| Desktop | デスクトップ |
| Dock | Dock |
| Finder | Finder |
| menu bar | メニューバー |
| Apple menu | アップルメニュー |
| Trash | ゴミ箱 |
| Documents (the folder) | 書類 |
| Movies (the folder) | ムービー |
| Pictures (the folder) | ピクチャ |
| Applications (the folder) | アプリケーション |
| iCloud Drive | iCloud Drive |
| Desktop & Documents Folders (in the iCloud settings) | “デスクトップ”フォルダと“書類”フォルダ |
| iCloud Mail | iCloudメール |
| Quick Look | クイックルック |
| Show Package Contents | パッケージの内容を表示 |
| Use Stacks | スタックを使用 |
| Home Screen (of an iPhone) | ホーム画面 |
| Screenshot (the app) | スクリーンショット |
| QuickTime Player | QuickTime Player |
| Preview | プレビュー |
| Photos | 写真 |
| Mail | メール |
| Messages | メッセージ |
| Shortcuts (the app) | ショートカット |
| TextEdit | テキストエディット |
| FaceTime | FaceTime |
| App Store | App Store |
| TV (the app) | TV |
| Keynote | Keynote |
| iMovie | iMovie |
| iPhone Mirroring | iPhoneミラーリング |
| Digital Color Meter | Digital Color Meter |
| Capture Entire Screen | 画面全体を取り込む |
| Capture Selected Window | 選択したウインドウを取り込む |
| Capture Selected Portion | 選択部分を取り込む |
| Record Entire Screen | 画面全体を収録 |
| Record Selected Window | 選択したウインドウを収録 |
| Record Selected Portion | 選択部分を収録 |
| Options | オプション |
| Capture (the button) | 取り込む |
| Record (the button) | 収録 |
| Save to | 保存先 |
| Other Location | その他の場所 |
| Timer | タイマー |
| None | なし |
| Include System Audio | システムのオーディオを含める |
| Show Mouse Clicks | マウスクリックを表示 |
| Show Floating Thumbnail | フローティングサムネールを表示 |
| Remember Last Selection | 最後の選択部分を記憶 |
| Save to Clipboard | クリップボードに保存 |
| Done | 完了 |
| Markup | マークアップ |
| New Movie Recording | 新規ムービー収録 |
| New Audio Recording | 新規オーディオ収録 |
| New Screen Recording | 新規画面収録 |
| Show Mouse Clicks in Recording | 収録にマウスのクリックを表示 |
| Export As | 書き出す |
| Trim | トリミング |
| Split Clip | クリップを分割 |
| Save | 保存 |
| Take Screenshot | スクリーンショットを撮る |
| From Window | ウインドウ |
| Tools | ツール |
| Adjust Size | サイズを調整 |
| Fill Color | 塗りつぶしのカラー |
| Border Color | 枠のカラー |
| Clean Up (in Photos) | クリーンアップ |
| Make GIF (in Shortcuts) | GIFを作成 |
| Use Mail Drop (in Mail) | Mail Dropを使用 |
| Audio and Video Controls (the Video menu in the menu bar) | オーディオとビデオのコントロール |
| Mic Mode | マイクモード |
| Voice Isolation | 声を分離 |
| Presenter Overlay | 発表者オーバーレイ |
| Large, Small (in Presenter Overlay) | 大、小 |
| Screen Sharing (the Screen Share button in the Video menu) | 画面共有 |
| Share Entire Screen | 画面全体を共有 |
| Speed (in iMovie) | 速度 |
| Fast (in iMovie) | 速く |
| Slow (in iMovie) | 遅く |
| Custom (in iMovie) | カスタム |
| Preserve Pitch (in iMovie) | ピッチを保持 |
| Picture in Picture (in iMovie) | ピクチャインピクチャ |
| Noise reduction and equalizer (in iMovie) | ノイズリダクションおよびイコライザ |
| Reduce background noise (in iMovie) | 背景ノイズを軽減 |
| Titles (in iMovie) | タイトル |
| New App Preview (in iMovie) | 新規アプリケーションプレビュー |
| Share (in iMovie) | 共有 |
| App Preview (in iMovie) | プレビュー |
| Apply (in iMovie) | 適用 |
| Generate Captions, Subtitles, Generate, Add Shape Mask (in Final Cut Pro) | Generate Captions (unverified), Subtitles (unverified), Generate (unverified), Add Shape Mask (unverified) |
| Gaussian (in Final Cut Pro) | Gaussian (unverified) |
| Animated Image, Animated (in Compressor) | Animated Image (unverified), Animated (unverified) |
| Image Sequence (in Compressor) | イメージシーケンス |
| About Grip | Gripについて (the macOS pattern `%@について`) |
| Settings… | 設定… |
| Services | サービス |
| Hide Grip | Gripを非表示 (the macOS pattern `%@を非表示`) |
| Hide Others | ほかを非表示 |
| Show All | すべてを表示 |
| Quit Grip | Gripを終了 (the macOS pattern `%@を終了`) |
| File, Edit, View, Window, Help | ファイル、編集、表示、ウインドウ、ヘルプ |
| Open Recent | 最近使った項目を開く |
| Clear Menu | メニューを消去 |
| Undo | 取り消す |
| Redo | やり直す |
| Cut | カット |
| Copy | コピー |
| Paste | ペースト (in prose 「貼り付ける」) |
| Paste and Match Style | ペーストしてスタイルを合わせる |
| Select All | すべてを選択 |
| Substitutions | 自動置換 |
| Show Substitutions | 自動置換を表示 |
| Smart Quotes | スマート引用符 |
| Smart Dashes | スマートダッシュ記号 |
| Text Replacement | テキストの置換 |
| Speech | スピーチ |
| Start Speaking | 読み上げを開始 |
| Stop Speaking | 読み上げを停止 |
| Enter Full Screen | フルスクリーンにする |
| Exit Full Screen | フルスクリーンを解除 |
| Minimize | しまう |
| Zoom | 拡大/縮小 |
| Close, Close Window | 閉じる、ウインドウを閉じる |
| Bring All to Front | すべてを手前に移動 |
| Show in Finder | Finderに表示 |
| Move to Trash | ゴミ箱に入れる |
| Command, Option, Control, Shift | Command, Option, Control, Shift (「Commandキー」) |

The names come from the files of macOS 27.2.1 and iMovie 10.4.4 on a Mac.
Final Cut Pro and Compressor were not on that Mac, so their names stay in English and `(unverified)`.

## Search words

The translator's judgment: no keyword tool was used.
People search on Google and Yahoo! JAPAN and type separate words with spaces between them.
A title joins them into a phrase: 「mac 画面録画 音声」 becomes 「Macの画面を音声つきで録画する方法」.
Grip transcribes 25 European languages, and Japanese is not one of them.
A page about captions says so early, and no title or description promises automatic captions for Japanese speech.

| Idea | What Japanese speakers type |
| --- | --- |
| screen recorder | 画面録画ソフト, 画面録画 アプリ, パソコン 画面録画 |
| screen recording on Mac | mac 画面録画, macbook 画面録画 やり方, mac 画面収録 |
| screenshot on Mac | mac スクショ, mac スクリーンショット, macbook スクショ やり方 |
| screenshot with an arrow | スクショ 矢印 入れ方, mac スクリーンショット 書き込み, スクリーンショット 編集 mac |
| show clicks in a recording | 画面録画 クリック 表示, mac マウスカーソル 強調, 画面録画 カーソル 目立たせる |
| record screen with sound | mac 画面録画 音声, mac 画面録画 内部音声, 画面録画 音が入らない mac |
| screen recorder without watermark | 画面録画 透かしなし, 画面録画ソフト ウォーターマークなし, 画面録画 ロゴなし |
| free screen recorder | 画面録画ソフト 無料, mac 画面録画 フリーソフト, 画面録画 無料 |
| GIF from a screen recording | 画面録画 gif, mac 動画 gif 変換, 画面 gif 作成 |
| subtitles for a video | 動画 字幕 付け方, 動画 字幕 自動, 字幕 自動生成 |

「スクショ」 and 「画面収録」 fit a description or running text; a button says 「スクリーンショット」 and 「録画」.

## Sounds translated

1. No pronoun and no "your".
   Write 「スクショを貼り付けたら、そのまま作業に戻れます。」, not 「あなたのスクリーンショットを貼り付けて、あなたの作業に戻ってください。」
2. The short potential form, not することができます.
   Write 「システム音声も録れます。」, not 「システム音声を録音することもできます。」
3. What happens, not a tool that enables or provides it.
   Write 「画面もカメラもマイクも、まとめて録れます。」, not 「Gripは画面、カメラ、マイクの同時録画を可能にします。」
4. A verb, not a chain of Chinese-style nouns with 可能.
   Write 「録画を止めたら、すぐコピーできます。」, not 「録画の停止後、即時のコピーが可能です。」
5. Active, not によって with a passive.
   Write 「Gripがフィラーをカットします。」, not 「フィラーはGripによって削除されます。」
6. A short phrase, not "is not required".
   Write 「アカウント不要、透かしなし。」, not 「アカウントは必要とされず、透かしは追加されません。」
7. No 正常に for "successfully".
   Write 「録画を保存しました。」, not 「録画が正常に保存されました。」
8. Plain politeness, not a pile of honorifics.
   Write 「仕事でも無料で使えます。」, not 「お仕事でも無料でご利用いただくことが可能でございます。」
