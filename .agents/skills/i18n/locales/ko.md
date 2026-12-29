# Korean (ko)

## Address

Grip speaks in the 해요 form everywhere: in the app, on the site and in the guide.
Never mix it with the 합니다 form, and never use Apple's 하십시오.
Grip never names the reader: no 당신, no 너, no 귀하, no 사용자님.
Where English says "your", leave it out, or write 내 when the sentence needs an owner: “내 Mac에만 저장돼요.”
Korean has no courtesy capital; the 해요 ending carries the politeness.
A button, a label and a menu item end in a noun: ‘링크 복사’, ‘녹화 중지’, ‘저장’.
A native verb takes -기 there: ‘카메라 끄기’, ‘편집기에서 열기’.
An instruction ends in -세요: “⌘C를 누르세요.”
"We" is 저희.

- “스크린샷만 붙여넣으면 에이전트가 바로 알아들어요.”
- “클릭한 곳은 Grip이 알아서 확대하니까, 설명만 하면 돼요.”

## Gender

Korean does not mark the reader's gender.
그 and 그녀 do mark a third person and read as translated, so name the role.

- “그에게 링크를 보내세요.” becomes “동료에게 링크를 보내세요.”
- “그녀가 남긴 댓글을 확인하세요.” becomes “팀원이 남긴 댓글을 확인하세요.”

Korean needs no plural form, so a `plural` key takes `other` alone.

## Typography

- Quotation marks are “ and ” around words that someone says, and ‘ and ’ around the name of a button, a menu item, a file or a project.
  macOS writes names in ‘ and ’ too.
- Punctuation is half-width, with no space before it and one space after it: . , ? ! : ( ).
  The full stop is a period, and headings, buttons and labels take none.
- A space goes between words, and a particle joins the word before it, also after Latin letters, digits and glyphs: “Mac에서”, “⌘C를”, “MP4로”, “8 ms 만에”.
- A particle follows the sound of the name as people read it.
  Grip ends in a consonant: Grip은, Grip이, Grip을, Grip과, Grip으로.
  So do Mac은 and Dock은; Finder는, GIF를, MP4를, MCP를 and ⌘C를 end in a vowel.
- After a placeholder, put a noun that carries the particle: “‘{name}’ 프로젝트를 저장했어요.”, never “‘{name}’을(를) 저장했어요.”
- A counter joins its number: “3개”, “5초”, “2시간”.
  A spec stays exactly as in English: `8 ms`, `10 MB`, `4K 60 fps`, `0.25×`.
- A number keeps its digits, because the check compares them: “20,000단어”, not “2만 단어”.
- Where English has a dash, use a comma or start a new sentence.
- An ellipsis is one … right after the word, as on macOS: ‘내보내기…’.
- 붙여넣기, 붙여넣다, 배경화면 and 재생헤드 are one word; 화면 녹화, 자동 줌 and 배경 음악 are two.
- A Korean syllable takes the room of two Latin letters in a search result.
  A `title` or a `metaTitle` has at most 30 characters with spaces, or 34 when it names Grip.
  The site adds ` - Grip` to one that does not name Grip.
  A description has about 80, and the first 50 carry the answer.
  `node site/i18n.ts check` counts every character as one, up to 60 for the title with its ` - Grip` and 160 for the description, so it passes a title that a search result cuts.

## Words

Buttons take the form in this table, and prose takes any form of the same word.
A macOS thing takes Apple's word; one of Grip's own things takes the word people say, when the two differ.

| English | Korean | Note |
| --- | --- | --- |
| Grip | Grip | In Latin letters, never ‘그립’; the particles are those after a consonant. |
| screenshot | 스크린샷 | People also say ‘캡처’, which is the button here. |
| recording, take | 녹화 | One word for both, and ‘녹화 영상’ for the file; sound alone is ‘녹음’, and Apple's ‘기록’ only names macOS features. |
| screen recorder | 화면 녹화 프로그램 | Grip itself is an ‘앱’. |
| record | 녹화 | In prose ‘녹화하다’; a voice alone is ‘녹음’. |
| stop, finish a recording | 중지 | ‘녹화 중지’; ‘종료’ is Quit. |
| pause, resume | 일시정지, 재개 | In prose ‘이어서 녹화하다’. |
| restart a take | 처음부터 다시 녹화 | On a small button ‘처음부터’; Grip is ‘재시작’, and the Mac is ‘재시동’, Apple's word. |
| capture (noun) | 스크린샷 or 녹화 영상 | Say which one; ‘스크린샷과 녹화 영상’ when it is both. |
| capture (button) | 캡처 | Never ‘캡쳐’. |
| area | 영역 | |
| window | 창 | The word people say; Apple's ‘윈도우’ reads as the other system, so it stays in the macOS menu names. |
| display, screen | 화면 | ‘디스플레이’ for the hardware, or for one of several. |
| toolbar | 툴바 | The word people say, not Apple's ‘도구 막대’. |
| shortcut | 단축키 | The Shortcuts app of macOS is ‘단축어’. |
| countdown | 카운트다운 | |
| overlay | 오버레이 | |
| draw on screen | 화면에 그리기 | What was drawn is ‘그린 내용’. |
| arrow | 화살표 | The arrow keys are ‘방향키’. |
| rectangle, box | 사각형 | In prose ‘네모’: “빨간 네모로 표시하세요.” |
| pen | 펜 | |
| text | 텍스트 | In prose ‘글자’. |
| pixelate | 모자이크 | The word people say; the verb is ‘모자이크 처리하다’. |
| blur | 블러 | The word people say, not Apple's ‘흐림 효과’; the verb is ‘흐리게 하다’. |
| highlight | 강조 | ‘하이라이트’ reads as the best moments of a video. |
| eraser | 지우개 | |
| pointer (the tool) | 포인터 | |
| copy | 복사 | Apple's ‘복사하기’ only in the Edit menu. |
| save | 저장 | |
| clipboard | 클립보드 | |
| delete | 삭제 | |
| discard | 버리기 | For edits, ‘수정 내용 버리기’; a recording is ‘삭제’. |
| reset | 초기화 | In prose ‘원래대로 되돌리다’ when something comes back. |
| present, present mode | 발표, 발표 모드 | |
| speaker notes | 발표자 노트 | The word people say, not Apple's ‘발표자 메모’. |
| camera bubble | 동그란 카메라 화면 | ‘버블’ and ‘말풍선’ are calques. |
| editor | 편집기 | |
| edit a video | 편집 | |
| timeline | 타임라인 | |
| playhead | 재생헤드 | |
| clip | 클립 | |
| track, lane | 트랙 | One word for both. |
| cut, split at the playhead | 자르기 | One word for Cut and Split in the timeline; the place is ‘컷’, as in ‘다음 컷’. ‘분할’ is only the split screen, and Cut in the Edit menu is ‘오려두기’. |
| cut out, remove a part | 잘라내기 | |
| trim | 다듬기 | In prose “앞뒤를 잘라요”. |
| crop | 크롭 | The word people say; Apple's ‘자르기’ reads as a cut in the video. |
| speed | 속도 | In prose ‘2배속’. |
| zoom | 줌 | The verb is ‘확대하다’. |
| auto-zoom | 자동 줌 | One spelling for "Auto zoom" and "auto-zoom". |
| loupe, lens, glass | 돋보기 | One word for all three. |
| cursor | 커서 | ‘포인터’ is the pointer tool. |
| smooth cursor | 부드러운 커서 | |
| click effect | 클릭 효과 | |
| motion blur | 모션 블러 | Not Apple's ‘모션 흐림 효과’. |
| keystrokes | 키 입력 | In prose ‘누른 키’. |
| camera | 카메라 | |
| microphone, mic | 마이크 | |
| system audio | 시스템 오디오 | In prose “Mac에서 나는 소리” at first mention. |
| voiceover | 내레이션 | Never ‘나레이션’; ‘VoiceOver’ is the screen reader of macOS. |
| voice clean-up, enhance voice | 목소리 보정 | |
| background noise | 잡음 | Taking it down is ‘잡음 제거’. |
| music track | 배경 음악 | Its section is ‘음악’. |
| captions, subtitles | 자막 | One word for both; Grip does not transcribe Korean, see Search words. |
| transcript | 스크립트 | The act is ‘받아쓰기’; a script to read aloud is ‘대본’. |
| filler words | 군말 | At first mention “‘음’, ‘어’ 같은 군말”. |
| wallpaper | 배경화면 | |
| background, backdrop | 배경 | One word for both. |
| padding, margin | 여백 | |
| corners, rounded corners | 모서리, 둥근 모서리 | "Clear corners" are ‘투명한 모서리’. |
| shadow | 그림자 | |
| device frame | 기기 프레임 | ‘MacBook 프레임’, ‘iPhone 프레임’. |
| frame (of video) | 프레임 | "Frame by frame" is ‘한 프레임씩’. |
| aspect ratio | 화면 비율 | The word people say, not Apple's ‘영상비’. |
| picture in picture | 화면 속 화면 | ‘PiP’ on a small button. |
| split screen | 화면 분할 | The word order people use. |
| background removal | 배경 제거 | |
| export | 내보내기 | The verb is ‘내보내다’. |
| preset | 프리셋 | |
| share | 공유 | |
| link, share link | 링크 | ‘공유 링크’ at first mention. |
| upload | 업로드 | In prose ‘올리다’. |
| sign in, sign out | 로그인, 로그아웃 | |
| watermark | 워터마크 | |
| project | 프로젝트 | |
| agent | 에이전트 | ‘AI 에이전트’ at first mention. |
| settings | 설정 | |
| permission | 권한 | Its button Allow is ‘허용’. |
| update | 업데이트 | |
| MCP, MP4, GIF, HEVC, H.264, SRT, VTT | as in English | Names of other products stay too, and so do code, a key in backticks such as `Esc` or `Shift`, and the name of a wallpaper, such as Coral Bay. A wallpaper collection, such as Spring, takes its word from the app's catalog. |
| result card | 결과 카드 | At first mention “녹화가 끝나면 뜨는 작은 카드”. |
| tab (of the editor) | 탭 | “커서 탭에서”, for every tab in Grip and in a browser. |
| frozen screen, freeze frame | 정지 화면 | The verb is ‘화면을 멈추다’. |
| live screen | 실시간 화면 | Its button is ‘실시간’. |
| blank board | 빈 보드 | Its button is ‘보드’; not ‘화이트보드’, since it is dark in dark mode. |
| recording controls | 녹화 컨트롤 | |
| ink, strokes | 선 | “화면에 그린 선”; the whole of them is ‘그린 내용’. |
| callout | 말풍선 | Never the camera bubble, which has a row above. |
| step number | 단계 번호 | |
| spotlight | 스포트라이트 | The search of macOS is Spotlight, in Latin letters. |
| highlighter | 형광펜 | |
| arrowhead | 화살표 머리 | never ‘화살촉’. |
| tooltip | 툴팁 | |
| dropdown | 드롭다운 메뉴 | |
| tile | 타일 | ‘썸네일’ is the picture of a video. |
| gear icon | 톱니바퀴 아이콘 | |
| check mark | 체크 표시 | |
| waveform | 파형 | At first mention ‘소리 파형’. |
| title card | 제목 화면 | |
| mask box | 마스크 | “마스크 상자” only when its edges matter. |
| scrolling capture | 스크롤 캡처 | |
| on-device | 온디바이스 | The glossary term; about Grip “내 Mac에서 바로 처리해요”. |
| video, a video | 동영상, 영상 | ‘동영상’ is the file and the app's label; ‘영상’ is what people say in running text. ‘비디오’ stays in 비디오 트랙, 비디오 인코더 and 비디오 코덱. |
| preview | 미리보기 | A version before its release is ‘테스트 버전’; the app of macOS is ‘미리보기 앱’. |
| frame rate | 프레임 레이트 | Not Apple's ‘프레임 속도’, since ‘속도’ is the speed of a clip. |
| codec | 코덱 | |
| bitrate | 비트레이트 | |
| B-frame | B프레임 | ‘B프레임(B-frame)’ at first mention. |
| encoder | 인코더 | The verb is ‘인코딩하다’. |
| clipping | 클리핑 | In prose “소리가 깨지다”. |
| punch-in | 펀치인 | ‘펀치인 줌’, and ‘펀치인 녹음’ for the voiceover; in prose “확 당겨서 확대하다”. |
| ripple delete | 리플 삭제 | In prose “지우고 빈자리를 메워요”. |
| banding | 밴딩 | ‘밴딩 현상(color banding)’ at first mention; the steps are ‘계단’ and the rings ‘동그란 띠’. |
| glow | 글로우 | In prose ‘은은한 빛’. |
| streak | 잔상 | Of motion; a streak of light is ‘빛줄기’. |
| pull request | 풀 리퀘스트 | ‘PR’ once the context is clear, as in “PR에 붙여넣으세요”. |
| branch | 브랜치 | |
| build | 빌드 | The verb is ‘빌드하다’. |
| diff | diff | In Latin letters, with the particles after a vowel: diff를, diff가. |
| merged | 머지됨 | The verb is ‘머지하다’; clips are ‘합치다’. |
| deployment | 배포 | The verb is ‘배포하다’. |
| preview deployment | 프리뷰 배포 | |
| release notes | 릴리스 노트 | The heading "What's new" is ‘새로운 기능’. |
| changelog | 업데이트 내역 | |
| feed | 피드 | |
| landing page | 랜딩 페이지 | |
| issue, ticket | 이슈 | One word for both. |
| thread | 스레드 | ‘댓글 스레드’ at first mention. |
| reviewer | 리뷰어 | |
| dashboard | 대시보드 | |
| workspace | 워크스페이스 | |
| help center | 도움말 센터 | ‘고객센터’ is where people call. |
| early access | 얼리 액세스 | |
| script (of a demo) | 대본 | What a computer runs is ‘셸 스크립트’ or ‘자동화 스크립트’, never ‘스크립트’ alone, which is the transcript. |
| shell | 셸 | ‘터미널’ is the window it runs in. |
| command | 명령어 | In a shell; in the app ‘명령’, as in ‘명령 메뉴’. |
| tool call | 도구 호출 | |
| symlink | 심볼릭 링크 | |
| signed and notarized | 서명 및 공증 완료 | In prose “서명하고 Apple의 공증까지 받았어요”. |
| subscription | 구독 | |
| one-time purchase, lifetime license | 1회 결제, 평생 라이선스 | Beside a price ‘1회 결제’: “$35 1회 결제”; in prose “한 번만 결제하면 돼요”. |
| renewal | 갱신 | |
| trial | 무료 체험 | The copy of an app that is free to try is ‘체험판’. |
| billed yearly | 연간 결제 시 | “연간 결제 시 월 $16”. |
| per seat | 사용자당 | “사용자당 월 $10”; "per person" is ‘1인당’. |
| included | 포함 | |
| free plan | 무료 요금제 | ‘Free 요금제’ when the maker calls it so. |
| branding | 브랜드 표시 | In prose “영상에 Loom 로고가 붙어요”; a customer's own is ‘자체 브랜딩’. |
| data processing agreement | 데이터 처리 계약(DPA) | ‘DPA’ once the context is clear. |
| subprocessor | 하위 처리자 | ‘하위 처리자(subprocessor)’ at first mention. |
| zoom level | 배율 | ‘줌 배율’, ‘기본 배율’. |
| zoom target | 확대 위치 | |
| liquid loupe | 물방울 효과 | The loupe that stretches as it moves. |
| inset | 테두리 | The band around the recording; ‘여백’ is the padding. |
| pause (in speech) | 무음 구간 | ‘일시정지’ is the button. |
| speech model | 음성 모델 | The one that cleans the voice is ‘목소리 보정 모델’. |
| prompter | 프롬프터 | |
| volume, mute | 볼륨, 음소거 | |
| file size, size limit | 용량, 용량 제한 | ‘크기’ is width and height. |
| gradient | 그라데이션 | The word people say. |
| look (of a project) | 스타일 | “현재 스타일 저장”. |
| Custom | 커스텀 | The user's own backgrounds, and an aspect ratio typed by hand. |
| undo, redo | 실행 취소, 다시 실행 | Apple's ‘실행 복귀’ only in the Edit menu. |
| Camera (the zoom style) | 화면 확대 | Beside ‘돋보기’ and ‘둘 다’, and ‘화면 확대와 돋보기’ for both; ‘카메라’ is only the webcam. |
| Rounded, Square (the camera's shape) | 둥근 모서리, 각진 모서리 | Beside ‘원형’, the circle; the rounded caption font is ‘둥근 글꼴’. |
| picker | 선택 화면 | The overlay where you pick what to capture; “단축키를 누르면 선택 화면이 열려요.” |
| inspector (of the editor) | 편집 패널 | The panel with the tabs; the inspector of a browser is ‘개발자 도구’. |
| call (a video call) | 화상 회의 | In prose also ‘회의’; a sales call is ‘영업 미팅’, and ‘통화’ is by phone. |
| markup, draw on a screenshot | 그리기 | In prose “화살표를 그려 넣다”; ‘마크업’ is only Apple's tool. |
| benchmark (Grip's table of recorders) | 비교표 | It holds facts and no measurements, and ‘벤치마크’ reads as a speed test. |
| use case | 활용 사례 | |
| glossary | 용어 사전 | |
| cheat sheet | 요약표 | |
| maker (of an app) | 개발사 | |
| usage stats | 사용 통계 | As in the app's Settings. |
| free and open source | 무료 오픈소스 | |
| Apple silicon | Apple Silicon | As Apple writes it in Korea. |
| source (of a recording) | 녹화 대상 | The source button of the toolbar is ‘녹화 대상 버튼’; the source of a fact is ‘출처’. |
| right-click | 우클릭 | The verb is ‘우클릭하다’. |
| crash (of an app) | 갑자기 꺼지다 | In the app and in search words ‘갑자기 종료되다’; ‘크래시’ only as a developer's noun. |
| label at the head of a list item | ‘선생님:’ | A colon follows the label, also after a link, and an ordinary sentence follows the colon. |
| System & App Protection Override (Accessibility before macOS 27, …) | ‘System & App Protection Override’ 권한(macOS 27 전에는 ‘손쉬운 사용’, 27.3 전에는 ‘기기 제어 및 데이터 접근’) | The bracket stands before a particle: “…접근’)이 필요해요”. ‘이전’ would include the version itself. |
| de-esser | 디에서 | ‘디에서(de-esser)’ at first mention, since ‘디에서’ alone reads as a place. |
| limiter, compressor | 리미터, 컴프레서 | |
| chapter (of a link) | 챕터 | |
| keycap | 키캡 | The key as the video draws it; the setting is ‘키 입력 표시’. |
| modifier key | 보조 키 | Shift, Option, Control and Command, in Apple's word. |
| hover state | 호버 상태 | In prose “커서를 올렸을 때”. |
| redaction (of a PDF in Preview) | 교정 | The word of Preview's own menu; say what it does at first mention: “글자를 완전히 지우는 ‘교정’ 도구”. |
| loop (a clip) | 반복 재생 | The clip itself is ‘반복 영상’, and the setting of a GIF is ‘반복’; never ‘루프’. |
| quicklink (of Raycast) | Quicklink | Raycast shows its interface in English, so ‘Create Quicklink’ stays in English too. |
| alias (of a command) | 별칭 | In a shell and in Raycast. |
| closed source | 비공개 소스 | “Loom은 비공개 소스이고, …”; in a table ‘비공개’. |
| personal use, work use | 개인 용도, 업무용 | “업무에 써도 무료예요”, “업무용은 연 $29예요”; the free plan is ‘개인 용도’. |
| pricing page | 가격 페이지 | |
| live streaming | 실시간 방송 | |
| "Pay once, use forever" | “한 번 결제하고 영원히 쓰세요” | A quote; not ‘평생’, since CleanShot says it does not use the word "lifetime". |
| "never renews" (Cap's license) | “갱신이 없는” | A quote. |
| "What Grip does not do" (a heading) | Grip에서 안 되는 것 | |
| "Not in this list, and why" (a heading) | 목록에서 빠진 앱과 이유 | |
| "Grip and Loom, side by side" (a link) | Grip과 Loom, 한눈에 비교 | |
| caret (the sign ^) | 캐럿(^) | The sign stands in brackets, since few people know the word; the symbol `⌃` in a Mac menu is Control. |
| works on your device, works in the cloud | 내 기기에서 돌아가요, 클라우드에서 돌아가요 | Of an app in a round-up; "runs on macOS 13" is “macOS 13 이상에서 돼요”. |
| private window (of a browser) | 시크릿 창 | |
| interactive demo, click-through demo | 인터랙티브 데모, 눌러 보는 데모 | The first is the product's category, the second says what it does. |
| device mockup | 목업 | |
| AI assistant | AI 비서 | Claude or ChatGPT as a chat; an agent that does work is ‘AI 에이전트’. |
| cursor halo | 커서 강조 | A ring around the live cursor. |
| break timer | 휴식 타이머 | |
| step numbers, number badge | 단계 번호, 번호 배지 | Markup of a screenshot. |
| preview (of an app that is not released) | 테스트 버전 | One download of it is ‘테스트 빌드’. |
| Snipping Tool | Snipping Tool(캡처 도구) | The bracket at first mention only; Microsoft's Korean page calls it ‘캡처 도구’. |
| data residency | 데이터 상주 | ‘데이터 상주(data residency)’ at first mention. |
| privacy policy, terms | 개인정보 처리방침, 이용 약관 | ‘약관’ alone reads well for a maker's terms; a maker's "privacy page" is ‘개인정보 페이지’. |
| EU representative | EU 대리인 | The company that answers data requests in the EU. |
| legal advice | 법률 자문 | “이 페이지는 법률 자문이 아니에요.” |
| time map | 타임맵 | ‘타임맵(time map)’ at first mention: the one table of cuts and speed changes; never ‘시간 지도’. |
| source time | 원본 시간 | The time in the raw recording; the time in the finished video is ‘영상 시간’. |
| pure function, pure render | 순수 함수, 순수 렌더링 | The words of developers; for everyone else “같은 순간은 언제나 똑같이 그려요”. |
| media engine (of a Mac) | 미디어 엔진 | Of the chip, as Apple writes it. |
| leveler | 레벨러 | ‘레벨러(leveler)’ at first mention; in prose “작게 말한 부분을 천천히 끌어올려요”. |
| stylus | 스타일러스 | Its pressure is ‘필압’, or in prose ‘누르는 힘’. |
| disk image | 디스크 이미지 | |
| keyboard layout | 키보드 배열 | |
| password | 비밀번호 | The field is ‘암호 입력란’, and the passcode of an iPhone is ‘암호’, Apple's word. |
| bar (of present mode) | 발표 막대 | Not ‘그리기 막대’. |
| strength (of a zoom, blur or effect) | 강도 | Not ‘세기’. |
| fade out of the way | 희미해지다 | Of the camera bubble and the controls; a color goes ‘옅어지다’. |
| a number that English writes as a word | a digit | With a unit: ‘10초’, ‘0.5초’, ‘3분의 1’, ‘2분짜리’. |
| Apple Account (formerly Apple ID) | Apple 계정 | Apple's word in macOS. |

## Patterns

- A comparison is “Grip vs Loom”, with the names in Latin letters and no particle, and its `metaTitle` adds ‘비교’ and the gain after a colon: “Grip vs Loom 비교: 무료 오픈소스 대안”.
- A European alternative is “유럽에서 만든 Loom 대안”.
- A glossary page is the term alone, the Korean word first and the English one in brackets where people type it: “비트레이트(Bitrate)”.
  Its question is “비트레이트란 뭔가요?”, with 이란 after a consonant: “코덱이란 뭔가요?”.
  A `metaTitle` opens with “비트레이트란”, the words people type.
- A round-up puts what the apps do before the noun: “클릭이 보이는 Mac 화면 녹화 프로그램”, and as a question “클릭을 보여 주는 Mac 화면 녹화 프로그램은?”.
  Its `metaTitle` keeps “Mac 화면 녹화” together, the words people type.
- A how-to guide is “Mac에서 화면 녹화하는 방법”: ‘Mac에서’, the verb with -는, ‘방법’.
- A product name stays in Latin letters and never changes, and the particle joins it by its sound in Korean.
  After a consonant: Loom은, Zoom은, Cap은, Kap은, Snagit은, QuickTime은, Slack은, Notion은, Chrome은.
  After a vowel: Screen Studio는, CleanShot X는, ShareX는, Tella는, Rotato는, Arcade는, Descript는, Camtasia는, OBS는, GitHub는, Codex는, Claude Code는.
  After ㄹ or a vowel ‘로’, and ‘으로’ after any other consonant: Google로, GitHub로, Loom으로.
  A name that people read in several ways takes a noun that carries the particle: “Zight 앱은”, “Gyazo 앱은”, “FocuSee 앱은”.
- Windows ends in a vowel, Windows는, Windows를, and so does macOS, macOS는, macOS를.
  "On Windows" is “Windows에서”, "from Windows" is “Windows에서 넘어온”, "a version for Windows" is “Windows용 버전”, "on macOS" is “macOS에서”.
  With a version number, “Windows 10에서”, “macOS 15 이상”; never ‘윈도우’.
- An audience has one name, as a title and as a label:

  | Page | Title | Label |
  | --- | --- | --- |
  | agents | 에이전트로 코딩하는 사람을 위한 Grip | 에이전트로 코딩하는 사람 |
  | developers | 개발자를 위한 Grip | 개발자 |
  | founders | 1인 창업자를 위한 Grip | 1인 창업자 |
  | designers | 디자이너를 위한 Grip | 디자이너 |
  | product-managers | 프로덕트 매니저를 위한 Grip | 프로덕트 매니저 |
  | qa | QA와 테스터를 위한 Grip | QA와 테스터 |
  | open-source-maintainers | 오픈소스 메인테이너를 위한 Grip | 오픈소스 메인테이너 |
  | support | 고객지원팀을 위한 Grip | 고객지원팀 |
  | sales | 영업 담당자를 위한 Grip | 영업 담당자 |
  | teachers | 선생님을 위한 Grip | 선생님 |
  | docs-writers | 문서 작성자를 위한 Grip | 문서 작성자 |
  | creators | 영상 크리에이터를 위한 Grip | 영상 크리에이터 |
  | remote-teams | 원격 근무 팀을 위한 Grip | 원격 근무 팀 |
  | privacy-first-teams | 외부 업로드가 금지된 팀을 위한 Grip | 외부 업로드가 금지된 팀 |

- A button or menu name is bold where the English has bold, and stands in ‘ and ’ where it has none: “‘링크 복사’를 누르세요.”
  The name of a tab or a section stands bare before its noun: “커서 탭에서”, “설정의 에이전트 항목에서”.
  A bold name ends on a letter, not on a bracket or a quotation mark, so that Markdown closes the bold before a particle: `**저장**을`.
- The headings that many pages share, each decided once: "Side by side" “한눈에 비교”, "Who it helps" “이런 분에게 유용해요”, "How it works inside" “작동 원리”, "Which one to use" “상황별 추천”, "Moving to Grip" “Grip으로 갈아타기”, "With Grip" “Grip으로 하는 방법”, "What each one does" “두 앱이 하는 일”, "How to choose" “고르는 기준”, "In Grip" “Grip에서는”, "How to use one" “배경화면 적용하는 방법”, "What to watch for" “주의할 점”, "What to press" “이렇게 누르세요”, "What it costs" “대신 아쉬운 점”, and the heading with a product's name, "Pick Loom if" “이럴 땐 Loom” beside "Pick Grip if" “이럴 땐 Grip”.
  The product's name stands last there, with no particle, so every name fits as it is: “이럴 땐 Tella”, “이럴 땐 CleanShot X”, “이럴 땐 Mac 기본 도구”.
  The first sentence of each item under it completes the heading and ends in ‘때’: “팀이 Windows에서 일할 때.”
  A second sentence in the item is an ordinary one: “Loom은 Windows에서도 되고, Grip은 Mac에서만 돼요.”
  “대신 아쉬운 점” is the downside of a decision, not a price.

## macOS names

| English | Korean |
| --- | --- |
| System Settings | 시스템 설정 |
| Privacy & Security | 개인정보 보호 및 보안 |
| Screen & System Audio Recording | 화면 및 시스템 오디오 녹음 |
| Accessibility | 손쉬운 사용 |
| Device Control and Data Access (the Accessibility permission on macOS 27.0 to 27.2) | 기기 제어 및 데이터 접근 |
| System & App Protection Override (the same permission from macOS 27.3) | System & App Protection Override (unverified) |
| Input Monitoring | 입력 모니터링 |
| Microphone | 마이크 |
| Camera | 카메라 |
| Allow (in a permission prompt) | 허용 |
| Open System Settings | 시스템 설정 열기 |
| Keyboard | 키보드 |
| Keyboard Shortcuts | 키보드 단축키 |
| Screenshots (in Keyboard Shortcuts) | 스크린샷 |
| Restore Defaults | 기본값으로 복원 |
| Desktop & Dock | 데스크탑 및 Dock |
| Desktop & Stage Manager | 데스크탑 및 스테이지 매니저 |
| Show items | 항목 보기 |
| On Desktop | 데스크탑에서 |
| Focus | 집중 모드 |
| Do Not Disturb | 방해금지 모드 |
| Sticky Keys | 고정 키 |
| Live Captions | 실시간 자막 |
| Apple Intelligence | Apple Intelligence |
| Siri | Siri |
| Siri AI | Siri AI (unverified) |
| Touch Bar | Touch Bar |
| Desktop | 데스크탑 (never ‘데스크톱’) |
| Dock | Dock |
| Finder | Finder |
| menu bar | 메뉴 막대 |
| Apple menu | Apple 메뉴 |
| Trash | 휴지통 |
| Documents (the folder) | 문서 |
| Movies (the folder) | 동영상 |
| Pictures (the folder) | 그림 |
| Applications (the folder) | 응용 프로그램 |
| iCloud Drive | iCloud Drive |
| Desktop & Documents Folders (in the iCloud settings) | 데스크탑 및 문서 폴더 |
| iCloud Mail | iCloud Mail |
| Quick Look | 훑어보기 |
| Show Package Contents | 패키지 내용 보기 |
| Use Stacks | 스택 사용 |
| Home Screen (of an iPhone) | 홈 화면 |
| Screenshot (the app) | 스크린샷 |
| QuickTime Player | QuickTime Player |
| Preview | 미리보기 |
| Photos | 사진 |
| Mail | Mail |
| Messages | 메시지 |
| Shortcuts (the app) | 단축어 |
| TextEdit | 텍스트 편집기 |
| FaceTime | FaceTime |
| App Store | App Store |
| TV (the app) | TV |
| Keynote | Keynote |
| iMovie | iMovie |
| iPhone Mirroring | iPhone 미러링 |
| Digital Color Meter | 디지털 컬러 측정기 |
| Capture Entire Screen | 전체 화면 캡처 |
| Capture Selected Window | 선택한 윈도우 캡처 |
| Capture Selected Portion | 선택 부분 캡처 |
| Record Entire Screen | 전체 화면 기록 |
| Record Selected Window | 선택한 윈도우 기록 |
| Record Selected Portion | 선택 부분 기록 |
| Options | 옵션 |
| Capture (the button) | 캡처 |
| Record (the button) | 기록 |
| Save to | 다음으로 저장 |
| Other Location | 다른 위치 |
| Timer | 타이머 |
| None | 없음 |
| Include System Audio | 시스템 오디오 포함 |
| Show Mouse Clicks | 마우스 클릭 보기 |
| Show Floating Thumbnail | 미리보기 썸네일 보기 |
| Remember Last Selection | 마지막 선택 영역 기억 |
| Save to Clipboard | 클립보드에 저장 |
| Done | 완료 |
| Markup | 마크업 |
| New Movie Recording | 새로운 동영상 녹화 |
| New Audio Recording | 새로운 오디오 녹음 |
| New Screen Recording | 새로운 화면 기록 |
| Show Mouse Clicks in Recording | 기록 시 마우스 클릭 보기 |
| Export As | 다음으로 내보내기 |
| Trim | 다듬기 |
| Split Clip | 클립 분리 |
| Save | 저장 |
| Take Screenshot | 스크린샷 찍기 |
| From Window | 윈도우 |
| Tools | 도구 |
| Adjust Size | 크기 조절 |
| Fill Color | 색상 채우기 |
| Border Color | 테두리 색상 |
| Clean Up (in Photos) | 클린업 |
| Make GIF (in Shortcuts) | GIF 만들기 |
| Use Mail Drop (in Mail) | Mail Drop 사용 |
| Audio and Video Controls (the Video menu in the menu bar) | 오디오 및 비디오 제어 |
| Mic Mode | 마이크 모드 |
| Voice Isolation | 음성 분리 |
| Presenter Overlay | 발표자 오버레이 |
| Large, Small (in Presenter Overlay) | 크게, 작게 |
| Screen Sharing (the Screen Share button in the Video menu) | 화면 공유 |
| Share Entire Screen | 전체 화면 공유 |
| Speed (in iMovie) | 속도 |
| Fast (in iMovie) | 빠르게 |
| Slow (in iMovie) | 느리게 |
| Custom (in iMovie) | 사용자 설정 |
| Preserve Pitch (in iMovie) | 피치 유지 |
| Picture in Picture (in iMovie) | 화면 속 화면 |
| Noise reduction and equalizer (in iMovie) | 노이즈 감소 및 이퀄라이저 |
| Reduce background noise (in iMovie) | 배경 노이즈를 감소시킵니다 |
| Titles (in iMovie) | 타이틀 |
| New App Preview (in iMovie) | 새로운 앱 미리보기 |
| Share (in iMovie) | 공유 |
| App Preview (in iMovie) | 앱 미리보기 |
| Apply (in iMovie) | 적용 |
| Generate Captions, Subtitles, Generate, Add Shape Mask (in Final Cut Pro) | Generate Captions (unverified), Subtitles (unverified), Generate (unverified), Add Shape Mask (unverified) |
| Gaussian (in Final Cut Pro) | Gaussian (unverified) |
| Animated Image, Animated (in Compressor) | Animated Image (unverified), Animated (unverified) |
| Image Sequence (in Compressor) | 이미지 시퀀스 |
| About Grip | Grip에 관하여 (the macOS pattern `%@에 관하여`) |
| Settings… | 설정… |
| Services | 서비스 |
| Hide Grip | Grip 가리기 (the macOS pattern `%@ 가리기`) |
| Hide Others | 기타 가리기 |
| Show All | 모두 보기 |
| Quit Grip | Grip 종료 (the macOS pattern `%@ 종료`) |
| File, Edit, View, Window, Help | 파일, 편집, 보기, 윈도우, 도움말 |
| Open Recent | 최근 사용 열기 |
| Clear Menu | 메뉴 지우기 |
| Undo | 실행 취소 |
| Redo | 실행 복귀 |
| Cut | 오려두기 |
| Copy | 복사하기 |
| Paste | 붙여넣기 |
| Paste and Match Style | 붙여넣고 스타일 일치 |
| Select All | 전체 선택 |
| Substitutions | 대체 |
| Show Substitutions | 대체 보기 |
| Smart Quotes | 스마트 인용 부호 |
| Smart Dashes | 스마트 대시 |
| Text Replacement | 텍스트 대치 |
| Speech | 말하기 |
| Start Speaking | 말하기 시작 |
| Stop Speaking | 말하기 중단 |
| Enter Full Screen | 전체 화면 시작 |
| Exit Full Screen | 전체 화면 종료 |
| Minimize | 최소화 |
| Zoom | 확대/축소 |
| Close, Close Window | 닫기, 윈도우 닫기 |
| Bring All to Front | 모두 앞으로 가져오기 |
| Show in Finder | Finder에서 보기 |
| Move to Trash | 휴지통으로 이동 |
| Command, Option, Control, Shift | Command, Option, Control, Shift (‘Command 키’) |

The names come from the files of macOS 27.2.1 and iMovie 10.4.4 on a Mac.
Final Cut Pro and Compressor were not on that Mac, so their names stay in English and `(unverified)`.

## Search words

The translator's judgment: no keyword tool was used.
People search on Naver and Google, and they type 맥 and 맥북 in Korean letters.
Grip's own text keeps Mac and MacBook in Latin letters, as Apple does in Korea.
Naver shows less of a long title and description than Google, so put the search words first.
Grip transcribes 25 European languages, and Korean is not one of them.
A page about captions says so early, and no title or description promises automatic captions for Korean speech.

| Idea | What Korean speakers type |
| --- | --- |
| screen recorder | 화면 녹화 프로그램, 컴퓨터 화면 녹화, 화면 녹화 앱 |
| screen recording on Mac | 맥북 화면 녹화, 맥 화면 녹화, 맥북 화면 녹화 단축키 |
| screenshot on Mac | 맥북 스크린샷, 맥북 캡처, 맥 화면 캡처 단축키 |
| screenshot with an arrow | 캡처 화살표 넣기, 스크린샷 편집, 맥 캡처 프로그램 |
| show clicks in a recording | 화면 녹화 마우스 클릭 표시, 마우스 커서 강조, 맥 마우스 포인터 강조 |
| record screen with sound | 맥북 화면 녹화 소리, 맥북 화면 녹화 내부 소리, 화면 녹화 소리 안 나옴 |
| screen recorder without watermark | 워터마크 없는 화면 녹화 프로그램, 화면 녹화 워터마크 없이 |
| free screen recorder | 무료 화면 녹화 프로그램, 화면 녹화 프로그램 무료 |
| GIF from a screen recording | 화면 녹화 gif, 움짤 만들기, 동영상 gif 변환 |
| subtitles for a video | 영상 자막 넣기, 자동 자막 프로그램, 동영상 자막 만들기 |

‘움짤’ and ‘캡처 화면’ fit an article's description or running text; a button says ‘GIF’ and ‘스크린샷’.

## Sounds translated

1. No pronoun and no "your".
   Write “스크린샷을 붙여넣고 하던 일을 계속하세요.”, not “당신의 스크린샷을 붙여넣고 당신의 작업으로 돌아가세요.”
2. A verb, not a chain of nouns.
   Write “화면, 카메라, 마이크를 한 번에 녹화해요.”, not “화면, 카메라 및 마이크의 동시 녹화를 지원합니다.”
3. Active, not 에 의해 with a passive.
   Write “Grip이 군말을 잘라내요.”, not “군말이 Grip에 의해 제거됩니다.”
4. The act itself, not 할 수 있습니다.
   Write “시스템 오디오도 같이 녹음돼요.”, not “시스템 오디오를 녹음할 수도 있습니다.”
5. A short phrase, not "is not required".
   Write “계정도, 워터마크도 없어요.”, not “계정이 요구되지 않으며 워터마크가 추가되지 않습니다.”
6. No 들 for every English plural.
   Write “클릭이 전부 화면에 보여요.”, not “모든 클릭들이 화면에 표시됩니다.”
7. A plain particle, not 을 통해 or 에 대한.
   Write “⌘C로 바로 복사하세요.”, not “⌘C를 통해 이미지에 대한 복사를 수행하세요.”
8. No 성공적으로 for "successfully".
   Write “녹화를 저장했어요.”, not “녹화가 성공적으로 저장되었습니다.”
