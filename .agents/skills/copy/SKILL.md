---
name: copy
description: "Voice of everything a person reads from Grip: site pages, articles, the README, app strings, and their translations. Use when writing or editing any of them."
---

# Copy

Write as a friend at the next desk: someone who uses Grip every day and tells you what worked, in the words they would say out loud.
The reader is smart, busy and one tab away from leaving.

## The friend test

Read the sentence aloud.
If a friend would not say it across a desk, rewrite it until they would.

A friend says "press ⌘C and paste it".
A brochure says "copy your capture to the clipboard with a single keystroke".

This is the friend, at the top of the page for people who code with agents:

> Your agent moved the wrong button.
> You typed "the other one", so it moved that one too, and now you're describing buttons like a lawyer.
> Show it the screen.
> Press your shortcut, drag a box, pull an arrow to the button, press `⌘C`, and paste the picture into the chat with `⌘V`.
> And when it says it's done, have it film what it built.

## How a page reads

- Open on the reader's moment: a scene they have lived, in two or three sentences.
  "The button sits 4 pixels too low, and you're three paragraphs into explaining which button."
- Every page opens its own way: a scene, a number, a confession, a plain answer.
  Two pages of one family never share an opening pattern.
- Then the answer: what to press, in order, with the real keys and the real numbers.
- One idea per sentence.
  Most sentences stay under 20 words, and paragraphs stay short.
- Verbs carry it: press, drag, paste, cut.
- What Grip does, its keys and its numbers come from `README.md` and `docs/guide.md`.
  A claim that is in neither does not go on a page.
  Where the code does something else, the code wins, and the same change corrects the README or the guide.
- A sentence on what we did, tried or decided, with each number in it, has a source in the repository: a commit, a release note, a skill or a test.
- Say what Grip does not do: it is Mac only, on Apple silicon, macOS 15 or later.
  When macOS already does the job, show that way first.
- A joke goes in only when it comes free: it costs no extra sentence and the page works without it.
  One per page at most.
- Headings are plain labels in sentence case, such as "Why the arrow matters".
- A use case tells the job, and a how-to guide answers the search.
  The two link each other early and share no paragraph.
- A thing in the app carries the name the app gives it, listed in `src/shared/i18n/keys.json`, in bold when it is a button or a menu item: **Save to Desktop**.
  A key is a key cap in backticks, written as the guide writes it: `⌘C`, `↩︎`, `Esc`.
- Another maker's app carries the name its maker uses today, with the earlier name once: "Grok Build (formerly Cursor)".
- Contractions as people speak: you're, it's, don't.
- Sentences end with a period.
  A plain hyphen goes where a dash would.
- "You" is the reader.
  "We" is the people who make Grip.

## Other products

Name them as plain text.
`AGENTS.md` lists the places where they may be named.
Say about them only a fact with its source and the day it was checked.
A fact about a product lives in `site/src/content/en/facts/<product>.json`, and a page shows it by product and key.
A line of prose about one carries its own source: `{ "text", "source", "checked" }`.

## App strings

- Buttons and labels: verb first, sentence case, no period, such as "Copy link".
- Follow macOS: an ellipsis on an action that opens a dialog, and Apple's own names for standard menu items.
- One word for one thing across the whole app.
  The English strings in `src/shared/i18n/keys.json` are the glossary.
- An error says what happened, then what to do, in one or two short sentences.
- An error spells its verb out: "Could not open {name}", "Cannot reach {host}".

## The reference page

The use case page with the slug `show-your-agent` under `site/src/content/en/use/` is the friend at full length: match its tone.
Read it before you write your first page.

## The last read

Read the finished page once more, look for each of these, and rewrite every one you find:

- A contrast such as "It's not X, it's Y": say Y.
- A question that answers itself: give the answer.
- A group of three built for rhythm: keep the items the reader needs.
- A punchline at the end of every section: end on the last useful fact.
- An opener such as "Imagine" or "Whether you're": start inside the scene.
- A word that shrinks the reader's effort or inflates ours, such as "just" or "carefully": say what to press, or what we changed.
- A claim with no noun in it, such as "It works the way you do": name the key, the number or the thing.
- A sentence that could sit unchanged on another product's page: say what Grip does there, or cut it.

## The guard

`site/tests/voice.test.ts` fails on hype words and stock phrases, and its list is the single source of truth.
When it fails, rewrite the sentence the way the friend would say it.
A synonym of the banned word fails the friend test too.

## Translations

The same friend, in the reader's language.
The `i18n` skill holds the rules, and each language's sheet its form of address.

Done when the last read finds nothing, and for a page, when `node --test site/tests/voice.test.ts` and `node site/i18n.ts check en` pass.
