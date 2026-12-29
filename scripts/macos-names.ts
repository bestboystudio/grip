// `node scripts/macos-names.ts <code>`: the table "macOS names" of a language's sheet, with the rows of
// `.agents/skills/i18n/locales/_sheet.md` and the words this Mac's own files hold for them. A name in none is `(unverified)`.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'

const APPS = '/System/Applications/', LIB = '/System/Library/', EXT = LIB + 'ExtensionKit/Extensions/', RES = '/Contents/Resources/', IMOVIE = '/Applications/iMovie.app/Contents/'
// Each file with the English names to take from it, as `name` or, where the text alone does not find it, `name=key`. An app that lacks the language shows English.
const FILES: Record<string, string> = {
  [`${APPS}System Settings.app${RES}Localizable.loctable`]: 'Privacy & Security|Accessibility|Keyboard|Desktop & Dock|Focus',
  [`${EXT}SecurityPrivacyExtension.appex${RES}Localizable.loctable`]: 'Screen & System Audio Recording=SCREEN_CAPTURE_HEADER|Device Control and Data Access=ACCESSIBILITY|System & App Protection Override|Input Monitoring|Microphone=MICROPHONE|Camera=CAMERA',
  [`${EXT}KeyboardSettings.appex${RES}Localizable.loctable`]: 'Keyboard Shortcuts|Restore Defaults|Command=⌘ Command|Option=⌥ Option|Control=⌃ Control',
  [`${EXT}KeyboardSettings.appex${RES}DefaultShortcutsTable.loctable`]: 'Screenshots|Live Captions',
  [`${EXT}DesktopSettings.appex${RES}Localizable.loctable`]: 'Desktop & Stage Manager|Show items|On Desktop|menu bar=menu bar',
  [`${EXT}AccessibilitySettingsExtension.appex${RES}Localizable.loctable`]: 'Sticky Keys=keyboard.physical.stickyKeys',
  [`${LIB}PrivateFrameworks/TCC.framework/Resources/Localizable.loctable`]: 'Allow=REQUEST_ACCESS_ALLOW',
  [`${LIB}PrivateFrameworks/UniversalAccess.framework/Resources/universalAccessAuthWarn.app${RES}SecurityWarning.loctable`]: 'Open System Settings',
  [`${LIB}PrivateFrameworks/DoNotDisturb.framework/Resources/Localizable.loctable`]: 'Do Not Disturb=MODE_NAME_DEFAULT',
  [`${EXT}ControlCenterSettingsIntents.appex${RES}Localizable.loctable`]: 'Apple menu',
  [`${LIB}CoreServices/SystemFolderLocalizations/*.lproj/SystemFolderLocalizations.strings`]: 'Desktop|Documents|Movies|Pictures|Applications',
  [`${LIB}CoreServices/Finder.app${RES}*.lproj/LocalizableMerged.strings`]: 'Trash=PW30|Show Package Contents=N158|Use Stacks|Quick Look=TL14|Move to Trash=AL13|iCloud Drive=SD11',
  ...Object.fromEntries(['Finder', 'Dock', 'System Settings', 'Screenshot', 'QuickTime Player', 'Preview', 'Photos', 'Mail', 'Messages', 'Shortcuts', 'TextEdit', 'FaceTime', 'App Store', 'TV', 'iPhone Mirroring', 'Digital Color Meter'].map((n) => [[`${LIB}CoreServices/${n}.app`, `${APPS}Utilities/${n}.app`, `${APPS}${n}.app`].find((p) => existsSync(p)) + RES + 'InfoPlist.loctable', `${n}=${n === 'Mail' ? 'CFBundleName' : 'CFBundleDisplayName'}`])),
  [`${APPS}iPhone Mirroring.app/Contents/Frameworks/ScreenContinuityUI.framework/Resources/Localizable.loctable`]: 'Home Screen',
  [`${LIB}CoreServices/screencaptureui.app${RES}Localizable.loctable`]: 'Capture Entire Screen|Capture Selected Window|Capture Selected Portion|Record Entire Screen|Record Selected Window|Record Selected Portion|Options|Capture|Record|Save to|Other Location|Timer|None|Include System Audio|Show Mouse Clicks|Show Floating Thumbnail|Remember Last Selection|Save to Clipboard|Done|Show in Finder',
  [`${APPS}QuickTime Player.app${RES}MainMenu.loctable`]: 'New Movie Recording|New Audio Recording|New Screen Recording|Trim|Split Clip|Save',
  [`${APPS}QuickTime Player.app${RES}Localizable.loctable`]: 'Show Mouse Clicks in Recording|Export As=Export As',
  [`${APPS}Preview.app${RES}MainMenu.loctable`]: 'Take Screenshot|From Window|Tools|Adjust Size|Open Recent|Select All|Minimize=23.title',
  [`${APPS}Preview.app${RES}Localizable.loctable`]: 'Markup',
  [`${LIB}PrivateFrameworks/AnnotationKit.framework/Resources/AKToolbarViewController.loctable`]: 'Fill Color|Border Color',
  [`${APPS}Photos.app${RES}IPXCleanup.loctable`]: 'Clean Up=IPXEditCleanup',
  [`${LIB}PrivateFrameworks/WorkflowKit.framework/Resources/Localizable.loctable`]: 'Make GIF=Make GIF (Action Name)|Apple Intelligence',
  [`${APPS}Mail.app${RES}Compose.loctable`]: 'Use Mail Drop',
  [`${LIB}CoreServices/ControlCenter.app${RES}AudioVideo.loctable`]: 'Audio and Video Controls|Mic Mode|Voice Isolation',
  [`${LIB}CoreServices/ControlCenter.app${RES}SharedContentPicking.loctable`]: 'Share Entire Screen|Presenter Overlay=Presenter Overlay|Large|Small',
  [`${LIB}CoreServices/ControlCenter.app${RES}FaceTime.loctable`]: 'Screen Sharing',
  [`${LIB}PrivateFrameworks/AOSAccounts.framework/Resources/Localizable.loctable`]: 'Desktop & Documents Folders=CLOUDDESKTOP_IN_OPTIONS',
  [`${LIB}PrivateFrameworks/AOSUI.framework/Resources/Localizable.loctable`]: 'iCloud Mail=ICLOUD_MAIL',
  [`${LIB}PrivateFrameworks/ExtensionKitSettings.framework/Resources/Localizable.loctable`]: 'Touch Bar',
  [`${APPS}Siri AI.app${RES}InfoPlist.loctable`]: 'Siri=CFBundleDisplayName',
  [`${LIB}Frameworks/AppKit.framework/Resources/MenuCommands.loctable`]: 'Settings…|Clear Menu|Exit Full Screen|Close Window',
  [`${LIB}Frameworks/AppKit.framework/Resources/FunctionKeyNames.loctable`]: 'Shift',
  [`${APPS}Notes.app${RES}MainMenu.loctable`]: 'File|Edit|View|Window|Help|Services|Hide Others|Show All|Undo|Redo|Cut|Copy|Paste|Paste and Match Style|Substitutions|Show Substitutions|Smart Quotes|Smart Dashes|Text Replacement|Speech|Start Speaking|Stop Speaking|Enter Full Screen|Zoom|Close|Bring All to Front',
  '/System/iOSSupport/System/Library/PrivateFrameworks/UIKitCore.framework/Resources/Localizable.loctable': 'About %@|Hide %@|Quit %@',
  ...Object.fromEntries(['Keynote Creator Studio', 'iMovie'].map((n) => [`/Applications/${n}.app${RES}*.lproj/InfoPlist.strings`, `${n.split(' ')[0]}=CFBundleDisplayName`])),
  [`${IMOVIE}Resources/*.lproj/iMovie-MainMenu.strings`]: 'New App Preview=drW-VI-m0Q.title|Share=2601426.title',
  [`${IMOVIE}Frameworks/Flexo.framework/Versions/A/Resources/*.lproj/FFLocalizable.strings`]: 'Speed=FFRetimeSettingsToolName|Fast=FFRetimeFast|Slow=FFRetimeSlow|Custom=FFRetimeCustom|Preserve Pitch=FFSetPreservesPitchRetiming|Picture in Picture=FFSetPictureInPicture|Noise reduction and equalizer=FFAudioEnhancementToolName|Reduce background noise=FFAudioEnhancementTool_Noise|Titles=FFOrganizerMediaTypeTitles|App Preview=FFShareAppPreviewDestinationName|Apply=FFREDRAWCommitButtonTitle',
  [`${IMOVIE}PlugIns/Compressor/CompressorKit.bundle/Contents/Frameworks/Compressor.framework/Versions/A/Frameworks/StompTypes.framework/Versions/A/Resources/*.lproj/Localizable.strings`]: 'Image Sequence=imgSeqFormatName',
}
const code = process.argv[2], mac = { nb: 'no', 'zh-Hans': 'zh_CN', 'zh-Hant': 'zh_TW' }[code] ?? code.replace('-', '_')
if (!existsSync(`${LIB}Frameworks/AppKit.framework/Resources/${mac}.lproj`)) throw new Error(`macOS has no ${code}, so its names stay in English`)
const plist = (path: string) => existsSync(path) ? JSON.parse(execFileSync('plutil', ['-convert', 'json', '-o', '-', path], { encoding: 'utf8', maxBuffer: 2 ** 28 })) : undefined
// As the sheets write it: plain spaces and hyphens, no symbol before a key's name, and the end of `Options…` or `Save to:` only where the row has it.
const clean = (text: unknown, end = /\s*(…|⋯|\.{3}|:|：)$/) => String(text).replace(/[\u00ad\u200b-\u200f\u2060]/g, '').replace(/[\u00a0\u202f]/g, ' ').replace(/^[⌘⌥⌃] |\[tt\]/g, '').replace(/[\u2010-\u2014]/g, '-').replace(end, '')
const names = new Map<string, string>()
for (const [file, list] of Object.entries(FILES)) {
  const all = plist(file), read = (lang: string) => (all ? all[lang] && { ...all[lang], ...all[`${lang}~mac`] } : plist(file.replace('*', lang)))
  const en = read('en') ?? read('en_GB') ?? {}, own = read(mac) ?? read(mac.replace('_BR', ''))
  for (const [name, key] of list.split('|').map((entry) => entry.split('='))) {
    const text = own ? own[key ?? Object.keys(en).find((k) => clean(en[k]) === clean(name)) ?? ''] : existsSync(file.split('*')[0]) && name
    if (text) names.set(name, /…|%@/.test(name) ? clean(text, /^$/) : clean(text))
  }
}
const cell = (name: string): string => names.get(name) ?? (name.endsWith(' Grip') ? cell(name.replace('Grip', '%@')).replace(/.+/, (own) => `${own.replace('%@', 'Grip')} (the macOS pattern \`${own}\`)`) : `${name} (unverified)`)
const sheet = readFileSync(new URL('../.agents/skills/i18n/locales/_sheet.md', import.meta.url), 'utf8').split('## macOS names')[1].split('\n## ')[0]
for (const [, row] of sheet.matchAll(/^\| (?!English|-)(.+?) \|/gm)) console.log(`| ${row} | ${row.replace(/ \(.*\)$/, '').split(', ').map(cell).join(', ')} |`)
