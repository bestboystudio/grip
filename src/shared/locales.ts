// Every language Grip speaks. The app, the site and the README share this list, the last two without APP_ONLY.
export const LOCALES = [
  { code: 'en', name: 'English', english: 'English', flag: 'US' },
  { code: 'bg', name: 'Български', english: 'Bulgarian', flag: 'BG' },
  { code: 'cs', name: 'Čeština', english: 'Czech', flag: 'CZ' },
  { code: 'da', name: 'Dansk', english: 'Danish', flag: 'DK' },
  { code: 'de', name: 'Deutsch', english: 'German', flag: 'DE' },
  { code: 'el', name: 'Ελληνικά', english: 'Greek', flag: 'GR' },
  { code: 'es', name: 'Español', english: 'Spanish', flag: 'ES' },
  { code: 'et', name: 'Eesti', english: 'Estonian', flag: 'EE' },
  { code: 'fi', name: 'Suomi', english: 'Finnish', flag: 'FI' },
  { code: 'fr', name: 'Français', english: 'French', flag: 'FR' },
  { code: 'hr', name: 'Hrvatski', english: 'Croatian', flag: 'HR' },
  { code: 'hu', name: 'Magyar', english: 'Hungarian', flag: 'HU' },
  { code: 'id', name: 'Bahasa Indonesia', english: 'Indonesian', flag: 'ID' },
  { code: 'it', name: 'Italiano', english: 'Italian', flag: 'IT' },
  { code: 'ja', name: '日本語', english: 'Japanese', flag: 'JP' },
  { code: 'ko', name: '한국어', english: 'Korean', flag: 'KR' },
  { code: 'lt', name: 'Lietuvių', english: 'Lithuanian', flag: 'LT' },
  { code: 'lv', name: 'Latviešu', english: 'Latvian', flag: 'LV' },
  { code: 'mt', name: 'Malti', english: 'Maltese', flag: 'MT' },
  { code: 'nb', name: 'Norsk', english: 'Norwegian', flag: 'NO' },
  { code: 'nl', name: 'Nederlands', english: 'Dutch', flag: 'NL' },
  { code: 'pl', name: 'Polski', english: 'Polish', flag: 'PL' },
  { code: 'pt-BR', name: 'Português (Brasil)', english: 'Portuguese (Brazil)', flag: 'BR' },
  { code: 'pt-PT', name: 'Português (Portugal)', english: 'Portuguese (Portugal)', flag: 'PT' },
  { code: 'ro', name: 'Română', english: 'Romanian', flag: 'RO' },
  { code: 'sk', name: 'Slovenčina', english: 'Slovak', flag: 'SK' },
  { code: 'sl', name: 'Slovenščina', english: 'Slovenian', flag: 'SI' },
  { code: 'sv', name: 'Svenska', english: 'Swedish', flag: 'SE' },
  { code: 'tr', name: 'Türkçe', english: 'Turkish', flag: 'TR' },
  { code: 'uk', name: 'Українська', english: 'Ukrainian', flag: 'UA' },
  { code: 'vi', name: 'Tiếng Việt', english: 'Vietnamese', flag: 'VN' },
  { code: 'zh-Hans', name: '简体中文', english: 'Chinese (Simplified)', flag: 'CN' },
  { code: 'zh-Hant', name: '繁體中文', english: 'Chinese (Traditional)', flag: 'TW' },
] as const

export type Locale = (typeof LOCALES)[number]['code']
export const DEFAULT_LOCALE: Locale = 'en'

/** The languages the app speaks, but whose site pages, README, and guide are not translated yet.
 *  ponytail: a list by hand. A code leaves it in the change that adds its pages and docs, and the list and its readers go
 *  when it is empty. */
export const APP_ONLY: readonly Locale[] = ['bg', 'et', 'hr', 'id', 'lt', 'lv', 'mt', 'sk', 'sl', 'vi']

/** The flag emoji for a region code such as PL. */
export const flag = (region: string) =>
  String.fromCodePoint(...[...region].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65))
