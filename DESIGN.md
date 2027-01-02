---
name: DIS Information Hub
description: The school help desk. One question box, and the source shown with every answer.
colors:
  primary: "#12306b"
  primary-hover: "#1b4391"
  primary-foreground: "#ffffff"
  background: "#ffffff"
  foreground: "#12306b"
  secondary: "#f3f6fb"
  accent: "#e6edf8"
  muted-foreground: "#465a82"
  border: "#cfd9ec"
  input: "#7c8bad"
  ring: "#2f6fd0"
  destructive: "#b42318"
  warning: "#8a5300"
  success: "#17693c"
  on-navy: "#c9d7f0"
  pine: "#0f3f2e"
  on-pine: "#cfe6da"
  dusk: "#091c44"
  court: "#2767c7"
  court-paint: "#1b4391"
  marker: "#c4defc"
typography:
  home-display:
    fontFamily: "Public Sans, Noto Sans KR, ui-sans-serif, system-ui, sans-serif"
    fontSize: "6rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.035em"
  home-section:
    fontFamily: "Public Sans, Noto Sans KR, ui-sans-serif, system-ui, sans-serif"
    fontSize: "3.5rem"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  home-topic:
    fontFamily: "Public Sans, Noto Sans KR, ui-sans-serif, system-ui, sans-serif"
    fontSize: "3.25rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.03em"
  display:
    fontFamily: "Public Sans, Noto Sans KR, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.875rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Public Sans, Noto Sans KR, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Public Sans, Noto Sans KR, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.4
  question:
    fontFamily: "Public Sans, Noto Sans KR, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.65
  answer:
    fontFamily: "Public Sans, Noto Sans KR, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.65
  body:
    fontFamily: "Public Sans, Noto Sans KR, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Public Sans, Noto Sans KR, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
  note:
    fontFamily: "Public Sans, Noto Sans KR, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
rounded:
  sm: "6px"
  md: "8px"
  lg: "10px"
  xl: "14px"
spacing:
  gutter-phone: "16px"
  gutter-tablet: "24px"
  gutter-desktop: "40px"
  gutter-wide: "72px"
  column-gap: "32px"
  section-phone: "64px"
  section-desktop: "96px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    height: "44px"
    padding: "0 20px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-outline:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    height: "44px"
    padding: "0 20px"
  button-outline-hover:
    backgroundColor: "{colors.accent}"
  question-box:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.lg}"
    height: "56px"
  question-box-home:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.lg}"
    height: "76px"
  question-box-home-button:
    backgroundColor: "{colors.court}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.lg}"
    padding: "0 36px"
  question-box-home-button-hover:
    backgroundColor: "{colors.primary-hover}"
  text-field:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.lg}"
    height: "48px"
    padding: "4px 14px"
  filter-button:
    textColor: "{colors.foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    height: "44px"
    padding: "0 16px"
  filter-button-selected:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
  question-bubble:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.foreground}"
    typography: "{typography.question}"
    rounded: "{rounded.xl}"
    padding: "14px 20px"
  no-source-warning:
    textColor: "{colors.warning}"
    rounded: "{rounded.lg}"
    padding: "12px 16px"
  handbook-sheet:
    backgroundColor: "{colors.background}"
    textColor: "{colors.muted-foreground}"
    rounded: "{rounded.xl}"
    padding: "40px 48px 48px"
  handbook-highlight:
    backgroundColor: "{colors.marker}"
    textColor: "{colors.foreground}"
---

# Design System: DIS Information Hub

## Overview

**Creative North Star: "The School Help Desk"**

A visitor comes with one question. The site shows the real campus, puts one question box in front of it, and gives the answer with its source.

There are two layers. The home page is expressive: its colours, shapes and movement come from the campus photo. A camera glides back from the school crest until the whole campus is in view, the topics sit on a painted court, and the type is very large. All other pages are calm: white, one navy, thin rules and ruled lists, so reading and asking stay easy.

Words are short and plain on both layers, and Korean and English get the same care. There are no slogans.

**Key Characteristics:**
- Home: building green, court blue and painted white lines, all taken from the campus photo.
- Other pages: white ground, one navy for text and actions, a pale blue-grey tint for secondary areas.
- One campus photo, used on home and beside the sign-in forms.
- The question box is the easiest thing to find on the home page and in the chat.
- Ruled lists instead of grids of cards.
- One sans-serif look in two scripts: Public Sans and Noto Sans KR.
- Light theme only.

## Colors

One navy on white, with pale tints of the same blue. The home page adds greens and a court blue from the campus photo.

### Primary
- **Crest Navy** (#12306b): text, main buttons, the question box border and the footer.
- **Lifted Navy** (#1b4391): hover on navy buttons.
- **Focus Blue** (#2f6fd0): focus outlines, the text cursor, and the pressed state of the joined Search and Send buttons.

### Neutral
- **White** (#ffffff): page ground, panels, text on navy.
- **Pale Ground** (#f3f6fb): secondary bands, the chat sidebar, row hover.
- **Soft Blue** (#e6edf8): the visitor's question, the open chat, pressed rows, short notes.
- **Slate Blue** (#465a82): supporting text and placeholders.
- **Rule Blue** (#cfd9ec): dividers and quiet borders.
- **Field Blue** (#7c8bad): borders of form fields and outline buttons.
- **Chalk Blue** (#c9d7f0): secondary text on navy, on the home court and in the footer. The variable is `--on-navy`; the footer still writes the value directly.

### Home page only
- **Dusk** (#091c44): ground of the hero, and the shade behind its text. It runs into the navy court below.
- **Pine** (#0f3f2e): ground of the office section.
- **Pine Mist** (#cfe6da): secondary text on Pine.
- **Court Blue** (#2767c7): the Search button on the photo.
- **Court Paint** (#1b4391): the painted areas at each end of the court, at 55% strength.
- **Marker Blue** (#c4defc): highlighting in the handbook example.

Court lines are pure white.

### State
- **Error Red** (#b42318): errors and delete.
- **Caution Brown** (#8a5300): the no-source warning, and documents still being processed.
- **Done Green** (#17693c): a finished request or an indexed document.

### Named Rules
**The One Navy Rule.** Navy is for text and actions. Do not add a second brand colour. Red, brown and the state green mean error, caution and done, and nothing else. The one exception is the home page, which may also use the campus colours listed above.

**The Campus Colour Rule.** Every extra home colour comes from something in the photo: the building, the court or its painted lines. Do not add a colour that is not there, and do not use these colours on other pages.

**The Outlined State Rule.** Error, warning and success boxes are white with coloured text and a border of the same colour at 40 to 50% strength. They have no fill.

## Typography

**Font:** Public Sans for Latin text, then Noto Sans KR for Korean, then the system sans-serif.

The type is plain and firm. Weight and size make the order; there is no second family.

### Hierarchy
- **Home display** (700, up to 6rem, 1, -0.035em): the home title. It grows with the window from 4.5rem at 1024px. It is 4rem from 640px, 2.5rem on phones and 2rem on short screens.
- **Home section** (700, 3.5rem, 1.05, -0.03em): section titles on home, 2.25rem below 1024px. The office phone number is 3rem, or 2.25rem on phones.
- **Home topic** (700, 3.25rem, 1, -0.03em): the four topic names, 2.25rem below 1024px.
- **Display** (700, 2.875rem, 1.15, -0.02em): the page title on about, documents and the missing page from 640px, and 2.25rem on phones. The chat title is 2.25rem, or 2rem on phones.
- **Headline** (700, 1.75rem, 1.25, -0.015em): section titles on about. Admin sections use 1.5rem.
- **Title** (700, 1.25rem): document names, steps, and the Sources heading.
- **Question** (600, 1.125rem): the visitor's question in the chat. The home example uses 1.25rem.
- **Answer** (400, 1.0625rem, 1.65): the AI answer. Its column is at most 44rem wide.
- **Body** (400, 1rem, 1.5): other text, at most 60 to 70 characters per line.
- **Label** (600, 0.9375rem): buttons, filters and the language link.
- **Note** (400, 0.875rem): category, privacy text and the check-the-source reminder. Weight 600 for "AI-generated answer".

Privacy and terms use the `.legal` styles: 2.25rem title, 1.375rem section titles, 1.7 line height, 70ch lines.

### Named Rules
**The Big Type Rule.** The home sizes are for the home page only. Check each one in Korean and at 375px before you change it.

**The Whole Word Rule.** Korean text breaks between words (`word-break: keep-all`), and very long words may still wrap. `:lang(ko)` sets this, so the language must be marked correctly.

**The Still Numbers Rule.** Counts, dates and the phone number use `tabular-nums`.

## Layout

Pages are left-aligned, in one centred column.

- **Home:** full-width bands. Their content is in a 90rem column with the same side space as the top bar.
- **Page column:** 67.5rem on about and documents.
- **Bars and admin:** 90rem. Side space is 16px, then 24px from 640px, 40px from 1024px, and 72px from 1280px.
- **Chat:** 70rem, with answers in a 44rem column and sources beside them from 1280px. The chat list is an 18rem sidebar from 1024px, and a left sheet below that.
- **Privacy and terms:** 52rem.
- **Sign-in:** form at most 26rem wide. From 1024px the campus photo fills the other half.

Breakpoints are 640, 768, 1024 and 1280px. Columns have a 32px gap. Main sections are 64px apart on phones and 96px from 1024px (112px on home). The top bar is 64px high, and 76px from 768px; use `--nav-height`.

**Short screens.** The `short:` variant applies when the window is at most 30rem high: a phone held sideways, or a page zoomed to 200% or more. Home uses smaller text and a smaller hero so the question box stays in view. In the chat, the page scrolls instead of the message area, the top bar scrolls away, and the note and category filter under the box are hidden. Check every new full-height or sticky part at 667 x 375.

### Named Rules
**The Same Edges Rule.** On home, the title, question box, example and office text start on the same line as the crest in the top bar. New home sections use the same column. Topics sit 12px further in, inside the court.

**The Question First Rule.** On home, the question box stays in the first screen. In the chat, it stays at the bottom of the screen. Nothing may cover it.

**The Top of the Answer Rule.** A new question moves to the top of the message area, so the answer is read from its beginning. The page does not follow the text as it streams.

## Elevation & Depth

The calm pages are flat. Rules and the pale ground separate areas. One shadow marks a part that lies over other content. The home page is the exception: it has depth from the campus photo and the handbook sheet.

### Shadow Vocabulary
- **Panel** (`box-shadow: 0 18px 50px rgb(18 48 107 / 0.16)`, `shadow-panel`): the phone menu, the chat sheet, the floating privacy notice, and the handbook sheet on home.

### Motion
- **Ease out** (`cubic-bezier(0.23, 1, 0.32, 1)`): most movement.
- **Ease drawer** (`cubic-bezier(0.32, 0.72, 0, 1)`): the chat sheet, 300ms in and 200ms out.
- **Arrive:** a question or a source fades in and moves up 10px in 300ms.
- **Searching:** waiting text pulses between 70% and full opacity.
- **Controls:** colour changes take 150ms. Shared buttons shrink to 98% while pressed.

Home page only:
- **Opening:** the camera starts close under the crest, looking up, and glides back for 3.2s until the whole campus is in view. It sets off gently and lands softly. It always looks at the crest, so the crest drifts only one way. It plays once per visit, not on every return to the home page.
- **Scrolling and mouse:** scrolling walks the camera towards the building. A mouse shifts it slightly. Nothing is drawn while the camera is still or off screen.
- **Plain photo instead:** with reduced motion, without scripts, or without a graphics card. When the photo takes longer than 1.5s to arrive, it is shown first and the camera only eases forward a little.
- **Office photo:** it settles from 112% to full size as it scrolls in.
- **Court:** the lines are drawn in 1100ms, then the centre circle, then the crest.
- **Example:** the answer's points appear one by one (400ms each) and the matching handbook sentences are highlighted (450ms each), about 2s in all. The question and the first line are always visible. On phones the handbook sheet plays on its own.
- **Start:** the court, the answer and the handbook sheet each start when they reach 30% up the screen.
- **Painted link:** on hover or focus the thin underline is painted to full strength in 350ms.

With reduced motion, movement stops. Fades may stay.

### Named Rules
**The Over Something Rule.** Use the panel shadow only when a part really lies over other content. Parts in the normal page flow have no shadow. The handbook sheet on home is the one exception, because it stands for a sheet of paper.

**The Finished Page Rule.** The finished state is the default. Content is hidden only while it waits to play on screen, and it plays once. It is never hidden in print, without scripts or with reduced motion. Use `PlayOnce` for this, and never hide text that is already on screen. Only decoration, such as the court lines, may be hidden from the first paint. Keyboard focus starts the animation at once.

## Shapes

Corners are gently rounded: 14px for panels, questions and notes, 10px for buttons and fields, 6px for code and quotes inside answers. There are no pill shapes.

Lines carry the structure. A 2px Rule Blue line opens a document or a source. A 1px line separates rows in simple lists and parts of a page. A 2px navy border is for the question box, the document search and a task that needs action.

The home page adds one shape from the campus: court markings in 3px white lines.

Icons are thin Lucide outlines, 16 to 24px. They support an action and are hidden from screen readers. An icon-only button has a text label for screen readers.

### Named Rules
**The Ruled List Rule.** Documents, sources and the sample questions in the chat are rows with a line above. Do not turn them, or the home topics, into cards.

## Components

### Home hero
The campus photo as a place (`CampusFlight`): a small WebGL shader projects it back onto the field, the building front and the sky, so a camera can move through it. The measurements in that file belong to this photo and must be taken again if it is replaced. The title, one line of text and the question box stand on the lower part of the photo.

**The Real Place Rule.** Movement in the hero is a camera moving through the real campus, never shapes drawn over the photo. The camera stays low and near the building, because high views smear the field. The title and the question box never move and work from the first moment.

**The Shade Rule.** The dusk navy shade belongs to the hero text. It is attached to the text block, so it follows the words at every size. Do not darken the whole photo instead.

### Home court
The four topics sit on a navy basketball court with painted white lines and the crest in the centre circle. From 1024px it lies on its side, with two topics in each half. Below that it stands upright, and the halfway line runs across the middle. Each topic has a large name, one line and three sample questions with painted links and an arrow. Lines and painted areas stay behind the text.

### Home example
A sample question and answer beside a white handbook sheet with the matching sentences highlighted.

**The Real Words Rule.** The sentences on the sheet are word for word from the handbook, in English on both language versions, with `lang="en"`. Cuts are shown as […]. When the handbook changes, check the sentences in `app/[locale]/page.tsx` and the example answer in both message files again.

**The Example Only Rule.** Highlighting exists only in this example. The chat opens the document itself and highlights nothing. Keep the note under the sheet that says so.

### Home office section
Pine ground with the phone number in large type, beside a second view of the campus. On this ground and on the hero and court, focus outlines are white (`on-dark`).

### Buttons
Solid and plain, with 10px corners and 600 weight.
- **Sizes:** 44px by default, 48px for the main action on a page or form. The 36px size is used only in the privacy notice.
- **Primary:** white on navy; Lifted Navy on hover.
- **Outline:** white with a Field Blue border; Soft Blue on hover.
- **Ghost:** no border; Soft Blue on hover. Used for tools such as Chats and New chat.
- **Disabled:** half strength. The Send button turns Slate Blue and says "Answering".

### Question box
The signature part. Input and button are joined inside one 2px navy border with 10px corners.
- **Home (`onPhoto`):** 76px high, white frame, with a Court Blue button set inside it. The button turns Lifted Navy on hover.
- **Missing page:** 76px high, with the normal navy frame and button.
- On both pages the input and button stack below 640px, 56px each. On short screens wider than that, the box is 56px high.
- **Chat and admin test:** 56px high, always joined. The chat box is 48px on short screens.
- **Focus:** a 3px Focus Blue outline, 2px away, around the whole box. It is white on the home photo.
- A question has at most 500 characters.

### Form fields
48px high, white, 1px Field Blue border, 10px corners, 16px text so phones do not zoom in. Labels sit above. Focus turns the border Focus Blue and adds a soft 3px ring. Errors are written in words and use `role="alert"`.

### Filter buttons
44px high with a Rule Blue border. The selected one is solid navy and has `aria-pressed`. Show only categories that have documents, and hide the group if there is only one.

### Navigation
White bar with the crest, the site name, three links and the language link. The current page is underlined. Below 768px the links move into a menu with 56px rows; for signed-in staff this happens below 1024px. The language link names the other language in that language and opens the same page.

### Footer
Solid navy with white text and white focus outlines. It holds the school's contact details, site links, privacy links and the AI notice. The chat has no footer.

### Chat message
- **Question:** Soft Blue block, left-aligned, 14px corners.
- **Answer:** no bubble. The order is "AI-generated answer", the source names or the warning, the answer, then a thin line with the reminder and the helpful buttons.
- **Waiting:** the line "Searching the school's documents" pulses.
- **Error:** outlined red box. An interrupted answer says so and asks the visitor to try again.
- Screen readers hear "searching" and "ready", not each streamed word.

### Sources
Each source shows the document name without its file extension, its category, up to four lines of text from it, and "Open document". The link opens in a new tab.
- The latest answer has the full list: beside it from 1280px, below it on smaller screens. Smaller screens also show the source names above the answer.
- Earlier answers keep their source names above the text.

**The Source Stays Rule.** Sources are stored on each message, not on the chat. Every answer shows its own sources, also after a reload or a later question. If it is not certain which sources belong to an answer, show none.

**The Whole Document Rule.** A source link opens a document. Never show or promise a page number.

**The No Source Rule.** A finished answer with an empty source list shows the outlined Caution Brown warning above the text. It tells the visitor not to rely on the answer and gives the office phone number. It replaces the usual reminder. Older saved chats with no source record do not show this warning.

### Privacy notice
It floats at the bottom of the screen, with the page padded so it covers nothing at the end. In the chat it sits in the page flow under the top bar, because the bottom belongs to the question box. It appears until the visitor accepts it, once per browser session. It comes first in reading order.

### Language and wording
- All text on public pages comes from `messages/en.json` and `messages/ko.json`. Both files have the same keys.
- Links inside the site use `@/i18n/navigation`, which keeps the visitor's language.
- Privacy, terms, sign-in and admin pages are in English only. Their content is written in the page and marked `lang="en"`. Pop-ups, select lists and toasts open outside that content, so they need their own `lang="en"`.
- Korean readers see a short note on privacy and terms that the text is only in English.
- Say that answers come "from DIS documents" or "from the school's documents". The school calendar is also a source.
- Sample questions must be ones the current documents answer. Check `lib/topics.ts` and both message files when the handbook changes.

## Do's and Don'ts

### Do:
- **Do** store sources on each message and show them with that answer.
- **Do** show the no-source warning when an answer has an empty source list.
- **Do** keep the "AI-generated answer" label and the reminder to check the source.
- **Do** keep the privacy notice at the bottom of the screen on every page except the chat, where it goes under the top bar.
- **Do** add public text to both `messages/en.json` and `messages/ko.json` in the same change.
- **Do** mark the English-only privacy, terms, sign-in and admin content with `lang="en"`.
- **Do** keep the expressive layer on the home page and the calm system on all other pages.
- **Do** keep the title and the question box still while the camera moves behind them.
- **Do** check the handbook example word for word when the handbook changes.
- **Do** make every animated part complete in print, without scripts and with reduced motion.
- **Do** use ruled lists (1px or 2px, #cfd9ec) for repeated items outside the home page.
- **Do** make main controls at least 44px high and keep the 3px focus outline, #2f6fd0 on light grounds and white on the dark home sections and the footer.
- **Do** keep text contrast at WCAG AA and respect reduced motion.
- **Do** use short, plain words in both languages.

### Don't:
- **Don't** cite a page number or say that a link opens the exact page.
- **Don't** claim that answers come "only" from documents. The AI is told to do this, but it can make mistakes.
- **Don't** call the documents "official" in the site's own text.
- **Don't** invent numbers, quotes from people or accuracy claims.
- **Don't** let the privacy notice, or anything else, cover the question box or an answer.
- **Don't** add a second brand colour, a second typeface or a dark theme without a decision to change the system.
- **Don't** use the home greens, court blue or large type sizes on other pages.
- **Don't** put text on the campus photo without the hero shade behind it, and don't darken the whole photo.
- **Don't** suggest that the chat highlights passages in a document.
- **Don't** use the panel shadow on parts in the normal page flow, except the handbook sheet on home.
