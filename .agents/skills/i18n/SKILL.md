---
name: i18n
description: "Translating Grip into its 33 languages: app strings, site pages, the README and the guide. Use when translating, when adding or changing any of those in English, or when adding a language."
---

# Translations

English is the source, and an agent made every other language from it.
Tests keep each translation complete and fresh.
Your part is what no test sees: the reader must not be able to tell the text was translated.
Read the English until you know what it says, look away from it, and write what a native friend would say about the thing.

A language in `APP_ONLY` of `src/shared/locales.ts` has its app strings, and no site pages, README or guide yet, so `status`, `check` and the tests ask only for its app strings.
To translate the rest, take its code out of `APP_ONLY` first, which makes `status` list what is missing, and add the pages, the README and the guide in that same change.

## Before you translate

1. Read the `copy` skill: the friend it describes speaks your language too.
2. Read `locales/<code>.md`, the language's sheet: address, typography, terms, patterns, macOS names, search words.
   The sheet wins over your habit and over older translations.
3. When `status` calls your translation stale, `git diff main -- <the English file>` shows what changed: the change is in the same pull request.

## The site

An entry is what you translate and stamp, and `status` prints its name:

| Entry | File under `site/src/content/<code>/` | The words in it |
| --- | --- | --- |
| a page, `use/agents#show-your-agent` | `use/agents.json`, under its slug | titles, `description`, `lede`, every text of a `body`, questions and answers, `alt`, `caption`, `close` |
| a product, `facts/loom` | `facts/loom.json` | `value` and `note` of a fact, `how` and `fine` of a plan |
| a release, `releases/2026-12#0.60` | `releases/2026-12.json`, under its version | `title`, `notes`, `clip`, `before`, `after` |
| a line of interface text, `ui#bar.download` | `ui.json`, under its key | the line |

1. `node site/i18n.ts status <code>` lists every missing and stale entry.
2. Read the whole English entry, then write yours at the same path, with `<code>` in place of `en`.
   Keep every field and the length of every list.
   Copy what holds no words as it is: slugs, `id`, `media`, `link`, `code`, `source`, `url`, `maker`, the `name` of a product, an app or a person, days, `author`, `related`, `audiences`, `cost`, `others`, and the `compare` block of a page.
   Translate a `name` that is a word, as in `speed.rows` of the home page, and a `prompt` block, which holds what a reader says to an agent.
   A fact keeps each number of the English, adds none but the number of a month that the English names and the 1 of "per user", and stays as short, since it sits in a table cell.
3. Run `node site/i18n.ts check <code>` until no line names one of your files.
   It covers the whole language, so the files of other translators show too, and it prints on stderr, so a filter needs `2>&1`.
   An error in another language's file is a file someone is saving: run it again.
4. Do the last read below.
5. `node site/i18n.ts stamp <code> <entry> ...` with the entries you translated, by name.
   Stamp a file as soon as it passes: the stamp takes the English of that moment, not the one you read.
   `--all` stamps every entry, so a stale page then passes as fresh.
6. Done when `status <code>` lists none of your entries.
7. Whoever completes the language runs `node site/i18n.ts repeats <code> --fix`, which gives each English sentence that stands on several pages the one translation that most of them use, and prints it; read each winner, and improve one by replacing its exact text in every file.

Three entries need more than their words:

- `ui#hint.text` names your language where the English names English: "Ta strona jest też po polsku."
- `ui#og.alt` quotes the headline of your home page, `hero.title` in `home/index.json`, word for word.
- `home/index#index` is what the share image shows.
  `npx electron scripts/og.ts` builds the site and renders the image of every language that needs one, so run it once, after the last home page.

## App strings

1. `node scripts/i18n.ts status <code>` lists every missing key, and the key is the English text.
   A context after `::`, as in `Cut::timeline`, and the ` | ` between the two English forms of a plural are not part of the text.
2. Look the key up in `src/shared/i18n/keys.json`: `files` says where it shows, and `context` tells two meanings of one word apart.
   Open the file when the word alone does not say whether it is a button, a label or a menu item.
3. Write it in `src/shared/i18n/<code>.json`.
   A key marked `plural` takes an object with one form for each plural category of the language, such as `one`, `few`, `many` and `other`.
   Keep each `{name}`, each tag such as `<key>Z</key>`, and each shortcut.
   A form may leave out `{n}` only when it stands for one number alone.
4. Keep a button close to the English length: the layouts are tested with text 40% longer.
   When the natural phrase is longer, choose a shorter word before a shortened one.
5. Do the last read below.
6. `node scripts/i18n.ts prune <code>` removes the keys the code no longer uses.
   Done when `status <code>` says `0 missing, 0 no longer used, 0 to fix`.

Leave `lproj` to `npm run build`: it gives macOS the strings of `package.json`, such as the microphone prompt, from your catalog.

## The README and the guide

A section is one heading and what follows it, with the headings under it: `README#install`, `guide#shortcuts`.
Its name is the English heading's anchor.

1. `node scripts/i18n.ts docs status <code>` lists every missing and stale section, and what to fix.
   A changed section makes the ones it sits in stale too, so compare their own text as well.
2. Write `docs/i18n/<code>/README.md` from `README.md`, and `docs/i18n/<code>/guide.md` from `docs/guide.md`.
   Keep every heading in its order and at its level, every code block with its comments, and every picture.
   Translate the alt texts.
   A path starts from the copy's folder, such as `../../../LICENSE`.
   A link between the two documents goes to your copy and your own heading, such as `guide.md#skróty`.
   Copy the copyright line and the legal sentences of the license section as they are.
3. In a new copy, put `<!-- languages -->` and `<!-- /languages -->` on two lines where the English has them.
   `node scripts/i18n.ts docs row <code>` writes the row of languages there, and the notice under it from `ui#notice.text` and `ui#notice.link` of the site.
   Always name the code, which keeps it to your two copies, and run it again when you change one of those two.
4. Do the last read below, and run `docs status <code>` until it says `0 to fix`.
5. `node scripts/i18n.ts docs stamp <code> <section> ...` with the sections you translated, by name.
   It writes the `<!-- en ... -->` line under each heading, so leave those lines to it.
   `--all` is for a copy you just translated from end to end.
6. Done when `docs status <code>` says `0 missing, 0 stale, 0 to fix`.

## Rules for every language

- Meaning over words: split, join and reorder sentences freely inside a field.
  Replace a joke with a local one, or leave it out.
- These stay exactly as in English: specs such as `8 ms`, keys such as `⌘C` and `Esc`, code and commands, URLs, the names of companies and wallpapers, `{name}` placeholders, and the inline marks of site content (`**bold**`, backticks, link targets).
  Move them to where your sentence needs them, inside the same field and as often as in English.
- The name of a product keeps its spelling, and takes the language's endings where people say it so: the sheet says how.
- A number keeps its digits, and the sheet says how prose separates decimals and thousands.
  A price stays as its maker writes it, such as `$8.16`.
- The words a picture or a clip shows stay in English in its alt text and its caption.
  Where the text itself shows what the app shows, write what the app shows in your language: its labels, its numbers ("1.7s" is „1,7 s” in Polish), and the filler words that `FILLERS` in `src/engine/transcript/index.ts` lists.
  A language without a list there keeps the English filler words, the ones Grip finds.
  A filler word of a language without a list may stand only as what a raw recording sounds like, never as something Grip finds or cuts.
  In a language that gets captions but has no list, each page, and each section of the README and the guide, that says that Grip finds filler words tells once that it finds them in 14 languages and not in the reader's, where the reader cuts them by hand in the transcript.
- Write the name of a macOS thing, such as System Settings, a permission or a menu, as the reader's Mac shows it.
  The sheet lists them, and they stay in English when macOS has no version in that language.
  `node scripts/macos-names.ts <code>` prints the sheet's table from the files of the Mac it runs on; a new name needs a row in `locales/_sheet.md` and its file in the script.
- A label in another maker's app reads as that app shows it in your language, when the maker's own pages show it, and stays in English otherwise.
- A sentence quoted from another maker's page is translated closely, with nothing added, and keeps its source.
  A line that quotes another page of Grip, such as the title of a release, quotes the translation of that page.
- One word for one thing: the sheet's term table wins, in the app and on the site alike.
  When the table lacks a term, search the whole sheet, then add the term as the last row before you use it, so that the next translator finds it.
  A button or a menu item that a page or the guide names reads as in `src/shared/i18n/<code>.json`, so a language's app strings come first.
  It keeps the form the screen shows, without a trailing "…", so build the sentence around it.
- The form of address and its capital letter come from the sheet.
- Phrase around every form that would mark the reader's gender.
- A plain hyphen goes where a dash would, and sentences end with a period, or with the language's own full stop.
- A search title has at most 60 characters and a description at most 160, and a sheet may set less for its script.
  The site adds ` - Grip` to a `title` or a `metaTitle` that does not name Grip, so 53 are yours then.
  When the natural title needs more room, keep it as `title`, the heading of the page, and add a shorter `metaTitle`, also where the English page has none.
- Every page of a language has its own title and its own description, which `check` does not compare and the site's tests do.
- Titles and descriptions use the words people type, from the sheet's search words.
- Grip writes captions for speech in 25 European languages, and eight of its own languages are not among them: Indonesian (`id`), Japanese (`ja`), Korean (`ko`), Norwegian (`nb`), Turkish (`tr`), Vietnamese (`vi`), and Simplified and Traditional Chinese (`zh-Hans`, `zh-Hant`).
  A page, a section of the README or the guide, or an app string that names the 25 languages or promises captions from what the reader says tells a reader of one of these eight, once and in a few words at the first such place, that speech in their language gets no captions.
  A fact stays as the English has it, and the note adds no number but that of a month the English names (`12月` for "December") and the 1 of "per user" or "a month", so `check` stays clean.
- Always English: the legal pages, the text agents read (MCP tool names and descriptions, the `grip` CLI), and log lines.

## The last read

Read your text without the English beside it, aloud, and rewrite each sentence that a native friend would say another way.
Done when nothing is left to rewrite, and the sheet's "Sounds translated" finds nothing either.

## When the English changes

A changed page or string makes each of its translations stale or missing, and the tests fail.
The change that edits the English also retranslates it in every language, through the steps above.
When the edit leaves every translation true, such as a fixed typo, stamp the entry or the section in each language by name.
In the app the English text is the key, so an edited string is a new key: run `node scripts/i18n.ts extract`, give the new key its translation in each catalog, and prune the old one.
The top of `src/shared/i18n.ts` shows how code asks for a string.

Done when `status` of `site/i18n.ts`, and `status` and `docs status` of `scripts/i18n.ts`, count 0 for every language.

## A new language

Russian and Belarusian have the owner's standing no: Grip does not ship in them.

1. Add it to `src/shared/locales.ts`, and to `electronLanguages` in `package.json` under Chromium's name for it, such as `pt_BR`.
2. Copy `locales/_sheet.md` to `locales/<code>.md` and fill in every section, with `locales/pl.md` as the example.
3. Do the three jobs above, the site's `ui.json` first: `docs row` takes the notice from it.

Done when `npm test` passes, and `npm test` in `site/` too: their completeness tests name what is missing.
