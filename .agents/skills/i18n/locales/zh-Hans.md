# Simplified Chinese (zh-Hans)

This sheet is for readers in mainland China.
Write it on its own, never by converting `zh-Hant`: the words differ, not only the characters.

## Address

Grip says 你, as macOS itself does, and a team is 你们.
Never write 您: from an app that talks like a friend it sounds like customer service.
Chinese has no courtesy capital, and 您 is the only polite form, so there is nothing else to mark.
Most sentences need no pronoun at all.
A button, a menu item and a label start with the verb: “复制链接”, “关闭摄像头”, “保存”.
An instruction is the bare verb too: “按 ⌘C，再粘贴。”
请 belongs in an error message that asks for something, not in every step.
"We" is 我们.

- “截图一贴，智能体马上就知道你指的是哪儿。”
- “你点哪里，Grip 就放大哪里，你只管讲。”

## Gender

Chinese does not mark the reader's gender.
他 and 她 do mark a third person in writing, so name the role.

- “把链接发给他。” becomes “把链接发给同事。”
- “她留下的评论都在这里。” becomes “大家的评论都在这里。”

Chinese has no plural form, so a `plural` key takes `other` alone.

## Typography

- Quotation marks are “ and ”, and ‘ and ’ inside them.
  The full stop goes inside when the quote is a whole sentence, and outside when it is a word or a button.
- Punctuation is full-width: ， 。 ！ ？ ： ； （ ）.
  Short items in a row take 、, as in “屏幕、摄像头和麦克风”.
- The full stop is 。, and headings, buttons and labels take none.
- One half-width space goes between Chinese characters and Latin letters, digits or key glyphs: “用 Grip 录屏”, “按 ⌘C 复制”, “8 ms 后”, “导出 MP4”.
  No space goes next to full-width punctuation: “按 ⌘C，再粘贴”.
  The three macOS patterns with Grip's name take no space, see macOS names.
- A spec stays exactly as in English: `8 ms`, `10 MB`, `4K 60 fps`, `0.25×`.
- A number keeps its digits, because the check compares them: “20,000 个词”, not “2 万个词”.
- Counters: “3 段录屏”, “3 张截图”, “3 个项目”, “3 条评论”, “3 次观看”.
- Where English has a dash, use ， or ： or start a new sentence, never the Chinese double dash.
- An ellipsis is one … right after the word, as on macOS: “导出…”.
- A Chinese character takes the room of two Latin letters in a search result.
  A `title` or a `metaTitle` has at most 26 Chinese characters, or 30 when it names Grip, and two half-width characters count as one.
  The site adds ` - Grip` to one that does not name Grip.
  A description has about 80, and the first 50 carry the answer.
  `node site/i18n.ts check` counts every character as one, up to 60 for the title with its ` - Grip` and 160 for the description, so it passes a title that a search result cuts.
  It counts the words of a `lede` in English only, so yours has no limit there.

## Words

Buttons take the form in this table, and prose takes any form of the same word.
A macOS thing takes Apple's word; one of Grip's own things takes the word people say, when the two differ.

| English | Simplified Chinese | Note |
| --- | --- | --- |
| Grip | Grip | In Latin letters, with no Chinese name. |
| screenshot | 截图 | The word people say; Apple's “截屏” only names the macOS app and feature. |
| recording, take | 录屏 | One word for both: “这段录屏”; sound alone is “录音”. |
| screen recorder | 录屏软件 | |
| record | 录制 | In prose “录”: “边讲边录”; a voice alone is “录音”. |
| stop, finish a recording | 停止 | “停止录制”; “退出” is Quit. |
| pause, resume | 暂停、继续 | |
| restart a take | 重新录制 | On a small button “重录”; restarting Grip or the Mac is “重启”. |
| capture (noun) | 截图 or 录屏 | Say which one; “截图和录屏” when it is both. |
| capture (button) | 截取 | |
| area | 区域 | |
| window | 窗口 | |
| display, screen | 屏幕 | “显示器” for the hardware, or for one of several. |
| toolbar | 工具栏 | |
| shortcut | 快捷键 | “快捷指令” is the Shortcuts app of macOS. |
| countdown | 倒计时 | |
| overlay | 浮层 | |
| draw on screen | 在屏幕上标注 | In prose “画”; what was drawn is “标注”. |
| arrow | 箭头 | The arrow keys are “方向键”. |
| rectangle, box | 矩形 | In prose “框”: “画个红框”. |
| pen | 画笔 | |
| text | 文字 | Not Apple's “文本”. |
| pixelate | 马赛克 | The verb is “打马赛克”, and in prose “打码”. |
| blur | 模糊 | |
| highlight | 高亮 | |
| eraser | 橡皮擦 | |
| pointer (the tool) | 指针 | |
| copy | 复制 | The word people say; Apple's “拷贝” only in the Edit menu. |
| save | 保存 | |
| clipboard | 剪贴板 | |
| delete | 删除 | |
| discard | 放弃 | For edits, “放弃修改”; a recording is “删除”. |
| reset | 重置 | “恢复” when something comes back. |
| present, present mode | 演示、演示模式 | |
| speaker notes | 演讲者备注 | The word people say, not Apple's “演讲者注释”; the prompter is “提词器”. |
| camera bubble | 摄像头小窗 | “气泡” is a calque. |
| editor | 编辑器 | |
| edit a video | 剪辑 | The button is “编辑”. |
| timeline | 时间线 | |
| playhead | 播放头 | |
| clip | 片段 | |
| track, lane | 轨道 | One word for both. |
| cut, split at the playhead | 分割 | The place is “切点”. The button Cut above the timeline is “分割” too; “剪切” only takes a selection to the clipboard, as in the Edit menu. |
| cut out, remove a part | 剪掉 | Also the button that confirms a cut of filler words. |
| trim | 修剪 | In prose “掐头去尾”. |
| crop | 裁剪 | One character apart from trim, so check which one the English means. |
| speed | 速度 | In prose “2 倍速”. |
| zoom | 缩放 | The verb is “放大”. |
| auto-zoom | 自动缩放 | One spelling for "Auto zoom" and "auto-zoom". |
| loupe, lens, glass | 放大镜 | One word for all three. |
| cursor | 光标 | In prose also “鼠标”; “指针” is the pointer tool. |
| smooth cursor | 平滑光标 | |
| click effect | 点击效果 | "Click" is “点击” or “点”, not Apple's “点按”. The effect Circle is “圆圈”; the camera shape is “圆形”. |
| motion blur | 运动模糊 | |
| keystrokes | 按键 | |
| camera | 摄像头 | “相机” is a photo camera. The auto-zoom style Camera is “镜头”: the view moves, not the webcam. |
| microphone, mic | 麦克风 | |
| system audio | 系统声音 | The word people say; “系统录音” only in the name of the permission. |
| voiceover | 配音 | Not “旁白”, which is the screen reader VoiceOver on a Chinese Mac. |
| voice clean-up, enhance voice | 人声增强 | |
| background noise | 背景噪音 | Taking it down is “降噪”. |
| music track | 背景音乐 | Its section is “音乐”. |
| captions, subtitles | 字幕 | One word for both; Grip does not transcribe Chinese, see Search words. |
| transcript | 文字稿 | The act is “转写”; not Apple's “听写文本”. |
| filler words | 语气词 | Of speech in general “‘嗯’‘呃’这类语气词”. What Grip finds stays “um” and “uh” in Latin letters, since it knows no Chinese ones. |
| wallpaper | 壁纸 | The word people say; Apple's “墙纸” only names the macOS setting. |
| background, backdrop | 背景 | One word for both. |
| padding, margin | 边距 | In prose “留白”. |
| corners, rounded corners | 边角、圆角 | "Clear corners" are “透明圆角”. The camera shape Rounded is “圆角矩形”, and the font Rounded is “圆体”. |
| shadow | 阴影 | |
| device frame | 设备边框 | “MacBook 边框”, “iPhone 边框”; people search for “带壳截图”. |
| frame (of video) | 帧 | "Frame by frame" is “逐帧”. |
| aspect ratio | 画面比例 | The word people say, not Apple's “宽高比”. |
| picture in picture | 画中画 | |
| split screen | 分屏 | |
| background removal | 移除背景 | In prose “抠像”. |
| export | 导出 | |
| preset | 预设 | The word people say, not Apple's “预置”; a default is “默认”. |
| share | 分享 | The word people say; Apple's “共享” only names a macOS control. |
| link, share link | 链接 | “分享链接” at first mention. |
| upload | 上传 | |
| sign in, sign out | 登录、退出登录 | “退出” alone is Quit; not Apple's “注销”. |
| watermark | 水印 | |
| project | 项目 | |
| agent | 智能体 | At first mention “AI 智能体（Agent）”. |
| settings | 设置 | |
| permission | 权限 | Its button Allow is “允许”. |
| update | 更新 | |
| MCP, MP4, GIF, HEVC, H.264, SRT, VTT | as in English | Names of other products stay too, and so do code, a key in backticks such as `Esc` or `Shift`, and the name of a wallpaper, such as Coral Bay. A wallpaper collection, such as Spring, takes its word from the app's catalog. |
| result card | 卡片 | At first mention “录完后弹出的小卡片”. |
| tab (of the editor) | 标签页 | “在‘光标’标签页里”; a browser's tab is “浏览器标签页”. |
| frozen screen, freeze frame | 定格画面 | “在定格画面上标注”; the button is “定格”. Never “冻结”, which says that the Mac hangs. |
| live screen | 实时画面 | The button is “实时”. |
| blank board | 白板 | Its button too. |
| recording controls | 录制控制条 | |
| ink, strokes | 笔迹 | The whole of them is “标注”, as the switch “显示标注” calls it. |
| callout | 气泡框 | “标注” is everything drawn on a picture. |
| step number | 步骤编号 | In prose “序号”: “标上序号 1、2、3”. |
| spotlight | 聚光灯 | “聚焦” is the search of macOS. |
| highlighter | 荧光笔 | “高亮” is the effect. |
| arrowhead | 箭头尖 | |
| tooltip | 悬停提示 | “气泡框” is a callout. |
| dropdown | 下拉菜单 | |
| tile | 缩略图 | A video's thumbnail takes the same word, as in macOS. |
| gear icon | 齿轮图标 | |
| check mark | 对勾 | |
| waveform | 波形 | |
| title card | 标题画面 | “卡片” is the result card. |
| mask box | 遮罩 | Not “蒙版”; the act is “遮住”. |
| scrolling capture | 滚动截图 | People also type “长截图”. |
| on-device | 本地处理 | In a sentence about Grip “在这台 Mac 上处理”, and alone in a cell “本地”. |
| video, a video | 视频 | One word for the medium, the file and a finished film; “影片” only names the folder of macOS. |
| preview | 预览 | A version before its release is “预览版”. |
| frame rate | 帧率 | |
| codec | 编码格式 | “编解码器” is the program, and only its glossary page needs it. |
| bitrate | 码率 | “比特率” at first mention in the glossary. |
| B-frame | B 帧 | |
| encoder | 编码器 | |
| clipping | 爆音 | The word people say; “削波” only beside it in the glossary. |
| punch-in | 推近 | At first mention “推近（punch-in）”; for a voice “补录”. |
| ripple delete | 波纹删除 | At first mention “波纹删除（删掉后，后面自动补上）”. |
| banding | 色带 | The steps are “一条条的色阶” and the rings “一圈圈的环”; people also type “色彩断层”. |
| glow | 光晕 | |
| streak | 光痕 | Of motion “拖影”. |
| pull request | PR | “Pull Request（PR）” at first mention, never “拉取请求”. |
| branch | 分支 | |
| build | 构建 | The noun and the verb; the app that comes out is “构建版本”. |
| diff | diff | “看 diff”; for a reader who does not code “代码改动”. |
| merged | 已合并 | The verb is “合并”, for clips too. |
| deployment | 部署 | The button Deploy of another app stays in English. |
| preview deployment | 预览部署 | |
| release notes | 更新说明 | The heading "What's new" is “更新内容”. |
| changelog | 更新日志 | |
| feed | 信息流 | Of a social network; the RSS feed of the blog is “RSS 订阅”. |
| landing page | 落地页 | |
| issue, ticket | issue、工单 | GitHub's stays “issue”; a support ticket is “工单”. |
| thread | 评论串 | In prose “一条评论和它的回复”. |
| reviewer | 审阅者 | In prose “审 PR 的人” or “看视频的同事”. |
| dashboard | 仪表盘 | |
| workspace | 工作区 | |
| help center | 帮助中心 | |
| early access | 抢先体验 | |
| script (of a demo) | 演示脚本 | “脚本” alone is what a computer runs. |
| shell | shell | “终端” is the window it runs in. |
| command | 命令 | One word with “命令菜单”; the command line is “命令行”. |
| tool call | 工具调用 | |
| symlink | 软链接 | The word people say, not “符号链接”. |
| signed and notarized | 已签名并经 Apple 公证 | |
| subscription | 订阅 | |
| one-time purchase, lifetime license | 买断、终身授权 | Beside a price “买断”: “$35 买断”. |
| renewal | 续费 | |
| trial | 试用期 | “试用版” is the copy of the app that is free to try. |
| billed yearly | 按年付费 | “或每月 $16，按年付费”. |
| per seat | 每用户 | “每用户每月 $10”, and in prose “不按人数收费”. "Per person" is “每人”. |
| included | 包含 | “包含” alone in a cell. |
| free plan | 免费版 | “Free 版” when the maker calls it so; a plan is “方案”. |
| branding | 品牌标识 | “带 Loom 标识”; a customer's own is “自定义品牌”. |
| data processing agreement | 数据处理协议 | “数据处理协议（DPA）” at first mention. |
| subprocessor | 次级处理者 | |
| app | App | As macOS says it: “在任何 App 里”; “应用” is the button Apply, and “应用程序” the folder. |
| image, picture | 图片 | “画面” is what a video or the screen shows. |
| zoom level | 缩放倍数 | “倍数” on a narrow label. |
| look (of a project) | 外观 | What a preset saves. |
| turn on, turn off | 打开、关闭 | For a permission and a switch; a zoom is “启用、停用”. |
| waiting (of an export) | 正在排队 | It waits for its turn; “正在等待” waits for an answer. |
| account | 账户 | As the app and macOS say it; "no account" is “不用注册”. |
| usage stats | 使用统计 | As in the app. |
| Apple silicon | Apple 芯片 | “搭载 Apple 芯片的 Mac”. |
| macOS 15 or later | macOS 15 或更高版本 | |
| guide | 教程 | The pages under Guides. Grip's one long guide is “Grip 使用指南”, as in the app. |
| use case | 使用场景 | |
| benchmark (the page) | 横评 | “录屏软件横评”; it holds no measurements, so never “基准测试” or “跑分”. |
| maker (of another product) | 开发商 | “开发者” is a person who codes; a project of volunteers is “开发团队”. |
| wallpaper collection | 合集 | As in the app: “春日”合集. |
| captions not in Chinese (the note) | 不支持中文语音 | In brackets after the word for captions: “字幕（不支持中文语音）”. |
| license (of an app you buy) | 授权 | “买断授权”; an open-source license, such as AGPL-3.0, is “许可证”, and the text of a maker's agreement “许可协议”. |
| fact (with its source) | 信息 | “每条信息都附来源”, never “事实”. |
| terms, privacy policy | 条款、隐私政策 | |
| legal advice | 法律意见 | “这些内容都不是法律意见。” |
| picker (what the shortcut opens) | 浮层 | The same thing as the overlay: “Grip 的浮层”. |
| inspector (of the editor) | 设置面板 | Not “检查器”; the browser's inspector is “开发者工具”. |
| desktop (a Space of macOS) | 桌面 | “另一个桌面”; never “空间”. |
| de-esser | 齿音消除器 | The act is “柔化齿音”; the harsh S sounds are “刺耳的齿音”. |
| limiter | 限制器 | |
| compressor (of sound) | 压缩器 | “压缩” alone is the size of a file. |
| fade in, fade out | 淡入、淡出 | |
| source, source button (what gets recorded) | 来源、来源按钮 | “点工具栏上的来源按钮”; “源代码” is the code. |
| speech bubble | 对话气泡 | The shape in another app's drawing tools; “气泡框” is a callout. |
| redact, redaction (of text in a PDF) | 涂黑 | |
| hover state | 悬停状态 | “悬停提示” is the tooltip. |
| level bar, level meter (of a mic) | 音量条 | |
| product spec | 需求文档 | Its bullet points are “条目”. |
| standup, status meeting | 站会、进度会 | |
| churn (of a business) | 流失率 | Money lost is “流失金额”. |
| size limit | 大小上限 | The name of the setting; as what people search for, “大小限制”. |
| place (where a video gets posted) | 平台 | The head of a table's first column; “发到哪儿” in prose. |
| closed captions | 隐藏式字幕 | Only for the feature of another app; Grip's are “字幕”. |
| jump cut | 跳切 | |
| quicklink (of Raycast) | Quicklink | Raycast shows it in English. |
| interactive demo | 交互式演示 | A demo that people click through is “能点着走的演示”; its hotspots are “热点”. |
| mockup (of a device) | 样机 | “3D 样机”; Grip's own flat one is “设备边框”. |
| credits (of a plan) | 积分 | “250 个积分”. |
| keycap (drawn in the video) | 键帽 | |
| graphics chip | 图形芯片 | |
| shader | 着色器 | |
| dithering | 抖动 | At first mention “抖动（dithering）”, since a shaky hand is “手抖”. |
| dim (the rest of the picture) | 压暗 | The noun and the verb. |
| neural network | 神经网络 | |
| map of time (`timemap.ts`) | 时间对照表 | “对照表” after the first mention; never “地图”. |
| fragment (of an MP4) | 分片 | |
| washed out (of colors) | 发灰 | |
| leveler (of a voice) | 音量调节器 | The act is “把音量拉匀”; not “均衡器”, which is an equalizer. |
| coding agent | 编程智能体 | At first mention “AI 编程智能体（Agent）”. |
| config file | 配置文件 | A VS Code profile is “配置文件（Profile）”. |
| session (of an agent) | 会话 | One conversation in a terminal agent; in a chat app “聊天”. |
| selector | 选择器 | |
| data residency | 数据驻留 | |
| order form (of an enterprise plan) | 订购单 | |
| trader (on an App Store page) | 交易商 | |
| resolution (pixels of a video) | 分辨率 | |
| I-frame, P-frame | I 帧、P 帧 | |
| palette (of a GIF) | 调色板 | |
| LUT | LUT | “颜色查找表” once, on its glossary page. |
| loudness, LUFS | 响度、LUFS | |
| pitch (of a sound) | 音高 | |
| peak (of a sound) | 峰值 | |
| time-stretch | 变速不变调 | “变速不变调（Time-stretch）” in the title of its glossary page. |
| gap (on the timeline) | 空当 | |
| MCP server | MCP 服务器 | |
| speech model | 语音模型 | |
| cloud | 云端 | |
| format menu (above the preview: 16:9, 9:16) | 比例菜单 | “格式” is MP4 or GIF, as in the export menu; 9:16 is “竖屏”, and only 4:5 is “竖版”. |
| make a link (with Grip) | 创建链接 | The name of the button. In prose “生成链接” is right too, and for another app it is the usual one. |
| Apple Account (formerly Apple ID) | Apple账户 | Apple's word in macOS, with no space inside: “用你的 Apple账户”. |
| US keyboard | 美式键盘 | Another one takes its language: “德语键盘”. |

Words outside the table follow the mainland too: 视频, 软件, 文件, 文件夹, 默认, 鼠标, 用户, 网络, 质量, 信息, 视频会议.
Never let the Taiwanese 影片, 軟體, 檔案, 預設, 滑鼠, 網路 or 資訊 through in simplified characters.

## Patterns

- A comparison is “Grip vs Loom”, with "vs" in Latin letters as people type it, and its `metaTitle` adds the gain after a colon: “Grip vs Loom：免费开源的 Mac 录屏软件，不用注册”.
- A European alternative is “Loom 的欧洲替代软件”.
- A glossary page is the term alone, the Chinese word first and the English one in brackets where people type it: “B 帧（B-frame）”.
  “码率” is the page of "Bitrate", and its question is “码率是什么？”.
- A round-up is “能显示鼠标点击的 Mac 录屏软件”, and as a question “哪些 Mac 录屏软件能显示鼠标点击？”.
  Its `metaTitle` opens with “Mac 录屏软件”, the words people type.
- A how-to guide is “Mac 怎么录屏”: “Mac” first, then “怎么” and the verb, with no question mark.
  Its description or its first paragraph says “苹果电脑” once.
- A product name never changes, takes no Chinese name, and has a space on each side: “用 Loom 录”, “Screen Studio 的缩放”.
  Beside full-width punctuation the space goes.
- A place on Windows is “在 Windows 上”, leaving it is “从 Windows 换到 Mac”, and a version is “Windows 版”.
  macOS takes the same forms: “在 macOS 上”, “macOS 版”.
- An audience has one name, as a title and as a label:

  | Page | Title | Label |
  | --- | --- | --- |
  | agents | 给用智能体写代码的人 | 用智能体写代码的人 |
  | developers | 给开发者 | 开发者 |
  | founders | 给独立创业者 | 独立创业者 |
  | designers | 给设计师 | 设计师 |
  | product-managers | 给产品经理 | 产品经理 |
  | qa | 给测试和 QA | 测试和 QA |
  | open-source-maintainers | 给开源项目维护者 | 开源项目维护者 |
  | support | 给客服团队 | 客服团队 |
  | sales | 给销售 | 销售 |
  | teachers | 给老师 | 老师 |
  | docs-writers | 给写文档的人 | 写文档的人 |
  | creators | 给做视频的人 | 做视频的人 |
  | remote-teams | 给远程团队 | 远程团队 |
  | privacy-first-teams | 给不能上传资料的团队 | 不能上传资料的团队 |

- A button or menu name is bold where the English has bold, and stands in “ ” where it has none.
  The name of a tab, a section or a pane of System Settings stands in “ ” too: “在‘字幕’标签页里”, “打开‘系统设置’”.
  A path is quoted once, as a whole: “系统设置 > 隐私与安全 > 摄像头”.
- The headings that many pages share, each decided once: "Side by side" “逐项对比”, "Who it helps" “谁用得上”, "How it works inside" “背后的原理”, "Which one to use" “该用哪个”, "Moving to Grip" “换到 Grip”, "With Grip" “用 Grip 怎么做”, "What each one does" “各自能做什么”, "How to choose" “怎么选”, "In Grip" “在 Grip 里”, "How to use one" “怎么用”, "What to watch for" “要注意的地方”, "What to press" “按哪些键”, "What it costs" “代价”, and the heading with a product's name, "Pick Loom if" “这些情况选 Loom” beside "Pick Grip if" “这些情况选 Grip”.
  Each item under “这些情况选 Loom” is a whole sentence that names one situation, with no 如果: “团队用的是 Windows。”
  Another name takes the same form and the same space: “用 QuickTime Player 怎么做”, “在 iMovie 里”, “这些情况选 Mac 自带的工具”.
  “代价” is what a decision gives up, and a price is never called so.

## macOS names

| English | Simplified Chinese |
| --- | --- |
| System Settings | 系统设置 |
| Privacy & Security | 隐私与安全 (macOS 26 and earlier: 隐私与安全性) |
| Screen & System Audio Recording | 录屏与系统录音 |
| Accessibility | the pane of settings: 无障碍 (macOS 26 and earlier: 辅助功能); the permission, up to macOS 26: 辅助功能 (its later names are the two rows below) |
| Device Control and Data Access (the Accessibility permission on macOS 27.0 to 27.2) | 设备控制和数据访问 |
| System & App Protection Override (the same permission from macOS 27.3) | System & App Protection Override (unverified) |
| Input Monitoring | 输入监控 |
| Microphone | 麦克风 |
| Camera | 摄像头 |
| Allow (in a permission prompt) | 允许 |
| Open System Settings | 打开系统设置 |
| Keyboard | 键盘 |
| Keyboard Shortcuts | 键盘快捷键 |
| Screenshots (in Keyboard Shortcuts) | 截屏 |
| Restore Defaults | 恢复默认 |
| Desktop & Dock | 桌面与程序坞 |
| Desktop & Stage Manager | 桌面与台前调度 |
| Show items | 显示项目 |
| On Desktop | 桌面上 |
| Focus | 专注模式 |
| Do Not Disturb | 勿扰模式 |
| Sticky Keys | 粘滞键 |
| Live Captions | 实时字幕 |
| Apple Intelligence | Apple智能 |
| Siri | Siri |
| Siri AI | Siri AI (unverified) |
| Touch Bar | 触控栏 |
| Desktop | 桌面 |
| Dock | 程序坞 |
| Finder | 访达 |
| menu bar | 菜单栏 |
| Apple menu | 苹果菜单 |
| Trash | 废纸篓 |
| Documents (the folder) | 文稿 |
| Movies (the folder) | 影片 |
| Pictures (the folder) | 图片 |
| Applications (the folder) | 应用程序 |
| iCloud Drive | iCloud云盘 |
| Desktop & Documents Folders (in the iCloud settings) | 桌面与文稿文件夹 |
| iCloud Mail | iCloud邮件 |
| Quick Look | 快速查看 |
| Show Package Contents | 显示包内容 |
| Use Stacks | 使用叠放 |
| Home Screen (of an iPhone) | 主屏幕 |
| Screenshot (the app) | 截屏 |
| QuickTime Player | QuickTime Player |
| Preview | 预览 |
| Photos | 照片 |
| Mail | 邮件 |
| Messages | 信息 |
| Shortcuts (the app) | 快捷指令 |
| TextEdit | 文本编辑 |
| FaceTime | FaceTime通话 |
| App Store | App Store |
| TV (the app) | TV |
| Keynote | Keynote讲演 |
| iMovie | iMovie 剪辑 |
| iPhone Mirroring | iPhone镜像 |
| Digital Color Meter | 数码测色计 |
| Capture Entire Screen | 全屏截屏 |
| Capture Selected Window | 所选窗口截屏 |
| Capture Selected Portion | 所选部分截屏 |
| Record Entire Screen | 录制整个屏幕 |
| Record Selected Window | 录制所选窗口 |
| Record Selected Portion | 录制所选部分 |
| Options | 选项 |
| Capture (the button) | 截屏 |
| Record (the button) | 录制 |
| Save to | 保存到 |
| Other Location | 其他位置 |
| Timer | 计时器 |
| None | 无 |
| Include System Audio | 包括系统音频 |
| Show Mouse Clicks | 显示鼠标点按 |
| Show Floating Thumbnail | 显示浮动缩略图 |
| Remember Last Selection | 记住上一次选择 |
| Save to Clipboard | 保存到剪贴板 |
| Done | 完成 |
| Markup | 标记 |
| New Movie Recording | 新建录影 |
| New Audio Recording | 新建录音 |
| New Screen Recording | 新建录屏 |
| Show Mouse Clicks in Recording | 在录制中显示鼠标点按 |
| Export As | 导出为 |
| Trim | 修剪 |
| Split Clip | 分离剪辑 |
| Save | 保存 |
| Take Screenshot | 截屏 |
| From Window | 从窗口 |
| Tools | 工具 |
| Adjust Size | 调整大小 |
| Fill Color | 填充颜色 |
| Border Color | 边框颜色 |
| Clean Up (in Photos) | 消除 |
| Make GIF (in Shortcuts) | 制作GIF |
| Use Mail Drop (in Mail) | 使用邮包 |
| Audio and Video Controls (the Video menu in the menu bar) | 音频和视频控制 |
| Mic Mode | 麦克风模式 |
| Voice Isolation | 语音突显 |
| Presenter Overlay | 演讲者前置 |
| Large, Small (in Presenter Overlay) | 大、小 |
| Screen Sharing (the Screen Share button in the Video menu) | 屏幕共享 |
| Share Entire Screen | 共享整个屏幕 |
| Speed (in iMovie) | 速度 |
| Fast (in iMovie) | 快速 |
| Slow (in iMovie) | 慢速 |
| Custom (in iMovie) | 自定义 |
| Preserve Pitch (in iMovie) | 保留音高 |
| Picture in Picture (in iMovie) | 画中画 |
| Noise reduction and equalizer (in iMovie) | 降噪和均衡器 |
| Reduce background noise (in iMovie) | 背景降噪 |
| Titles (in iMovie) | 字幕 |
| New App Preview (in iMovie) | 新建 App 预览 |
| Share (in iMovie) | 共享 |
| App Preview (in iMovie) | App 预览 |
| Apply (in iMovie) | 应用 |
| Generate Captions, Subtitles, Generate, Add Shape Mask (in Final Cut Pro) | Generate Captions (unverified), Subtitles (unverified), Generate (unverified), Add Shape Mask (unverified) |
| Gaussian (in Final Cut Pro) | Gaussian (unverified) |
| Animated Image, Animated (in Compressor) | Animated Image (unverified), Animated (unverified) |
| Image Sequence (in Compressor) | 图像序列 |
| About Grip | 关于Grip (the macOS pattern `关于%@`) |
| Settings… | 设置… |
| Services | 服务 |
| Hide Grip | 隐藏Grip (the macOS pattern `隐藏%@`) |
| Hide Others | 隐藏其他 |
| Show All | 全部显示 |
| Quit Grip | 退出Grip (the macOS pattern `退出%@`) |
| File, Edit, View, Window, Help | 文件、编辑、显示、窗口、帮助 |
| Open Recent | 打开最近使用 |
| Clear Menu | 清除菜单 |
| Undo | 撤销 |
| Redo | 重做 |
| Cut | 剪切 |
| Copy | 拷贝 (in prose “复制”) |
| Paste | 粘贴 |
| Paste and Match Style | 粘贴并匹配样式 |
| Select All | 全选 |
| Substitutions | 替换 |
| Show Substitutions | 显示替换 |
| Smart Quotes | 智能引号 |
| Smart Dashes | 智能破折号 |
| Text Replacement | 文本替换 |
| Speech | 语音 |
| Start Speaking | 开始朗读 |
| Stop Speaking | 停止朗读 |
| Enter Full Screen | 进入全屏幕 |
| Exit Full Screen | 退出全屏幕 |
| Minimize | 最小化 |
| Zoom | 缩放 |
| Close, Close Window | 关闭、关闭窗口 |
| Bring All to Front | 前置全部窗口 |
| Show in Finder | 在访达中显示 |
| Move to Trash | 移到废纸篓 |
| Command, Option, Control, Shift | Command, Option, Control, Shift (“Command 键”) |

macOS 27 renamed two panes, and Grip runs on macOS 15 or later.
A button or a short label takes the new name.
A sentence that sends the reader there gives both: “‘无障碍’设置（以前叫‘辅助功能’）”.
It gives no macOS version, because `check` compares the numbers with the English.
macOS stores the three patterns with no space before a Latin name; a sentence about them has the space: “退出 Grip”.
The older names are on the macOS 15 and macOS 26 versions of Apple's page mh43185.

The names come from the files of macOS 27.2.1 and iMovie 10.4.4 on a Mac.
Final Cut Pro and Compressor were not on that Mac, so their names stay in English and `(unverified)`.

## Search words

The translator's judgment: no keyword tool was used.
People search on Baidu and Bing, and they call the computer 苹果电脑 as often as Mac.
Baidu weighs the start of a title most, so the search words come first.
Grip transcribes 25 European languages, and Chinese is not one of them.
A page about captions says so early, and no title or description promises automatic captions for Chinese speech.

| Idea | What people in mainland China type |
| --- | --- |
| screen recorder | 录屏软件, 屏幕录制软件, 电脑录屏软件 |
| screen recording on Mac | Mac 录屏, 苹果电脑怎么录屏, MacBook 录屏快捷键 |
| screenshot on Mac | Mac 截图, 苹果电脑怎么截图, Mac 截图快捷键 |
| screenshot with an arrow | 截图加箭头, 截图标注工具, Mac 截图软件 |
| show clicks in a recording | 录屏显示鼠标点击, 录屏鼠标高亮, 录屏突出鼠标 |
| record screen with sound | Mac 录屏带声音, Mac 录屏内录, 录屏没有声音怎么办 |
| screen recorder without watermark | 无水印录屏软件, 录屏软件无水印 |
| free screen recorder | 免费录屏软件, 录屏软件免费版 |
| GIF from a screen recording | 录屏转 GIF, GIF 录制工具, 视频转 GIF |
| subtitles for a video | 视频加字幕, 自动生成字幕, 视频字幕怎么做 |

“苹果电脑” fits an article's description or running text; a title and a button say “Mac”.

## Sounds translated

1. No 你的 where Chinese hears it anyway.
   Write “贴上截图，接着干活。”, not “粘贴你的截图并返回你的工作。”
2. A plain verb, not 进行 with a noun.
   Write “屏幕、摄像头和麦克风一起录。”, not “Grip 支持对屏幕、摄像头和麦克风进行同时录制。”
3. Active, not 被.
   Write “Grip 会剪掉语气词。”, not “语气词会被 Grip 移除。”
4. The act itself, not 你可以.
   Write “系统声音也会一起录下来。”, not “你还可以录制系统声音。”
5. Short clauses in order, not 当…时.
   Write “松开鼠标，图就截好了。”, not “当你松开鼠标时，截图将会完成。”
6. A short phrase, not "is not required".
   Write “不用注册，也没有水印。”, not “账户不是必需的，且不会添加水印。”
7. Two short sentences, not one long chain of 的.
   Write “窗口单独截出来，四角透明。”, not “这是一张带有透明圆角的单个窗口的截图。”
8. No 成功 for "successfully".
   Write “录屏已保存。”, not “你的录屏已被成功保存。”
