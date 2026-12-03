# Development notes

## Running

Requires Node.js 20.9 or newer.

```sh
npm install
npm run dev        # http://localhost:3000
npm run build      # writes the static site to out/
npm run typecheck
```

The site is built as a static export (`output: "export"`): no server and no database. The `out/` folder can be hosted on Vercel, GitHub Pages, or any other static host. Learning progress is stored in the browser's `localStorage`.

## Deploy

`.github/workflows/deploy.yml` builds the site and publishes it to GitHub Pages on every push to `main`. Turn it on once under **Settings → Pages → Source: GitHub Actions**. The site is then available at `https://<user>.github.io/Algobench/`.

## Layout

```
app/[lang]/       Routes per language: /id/... and /en/... (home, dsa, backend, frontend, practice, kamus, about)
app/(root)/       "/" redirects to /en/ (the default language)
lib/i18n.ts       Supported languages and interface text
components/       Page components
components/iso/   Anatomy visual kit (MIT, see components/iso/LICENSE)
content/          Lesson text per topic and practice items; content/index.ts marks which topics are ready
figures/          Interactive figures per topic: frames.ts (the steps) and Figures.tsx
components/board/ Step-by-step figure engine (Board, StepPlayer, tree layout)
content/beginner.ts  The "Watch" line and beginner summary for every topic
content/glossary.ts  Content of the Glossary page
lib/curriculum.ts Modules and topics, their order, and the "built from" relations
lib/progress.ts   Learning progress in localStorage
docs/             BRD and PRD
```

To add or change a topic, edit `lib/curriculum.ts`. Pages, navigation, and the "Built from / Used in" boxes are generated from that file. To write a topic's lesson, create `content/<track>/<topic>.tsx` and register it in `content/index.ts`. Every lesson receives `lang` and uses `pick(lang)` to write text in both languages; titles in the curriculum are written as `{ id, en }`.

`scripts/check.sh <command>` serves `out/` at http://localhost:4173 while the command runs, for screenshot checks.

Topic numbers (0.1, 4.4, B10, F5) and figure labels are worked out from the order in `lib/curriculum.ts` by `numberOf()`. To refer to another topic in lesson text, use `<TopicRef id="dsa/kasus-tepi" lang={lang} />` instead of typing the number by hand.

## Figure objects

Every block on a figure is drawn as a real object from `components/board/objects.ts` (locker, wagon, book, card, drawer, house, envelope, keycap, page, crate, server, database, person, coin, and more). A block picks its object in this order:

1. its own `kind` in `frames.ts`, for example `{ id: "db", kind: "database", ... }`;
2. the figure's `as` map on `<StepPlayer>`;
3. otherwise a plain `tile`.

Build the `as` map with `objects()` from `components/board/as.ts`, at module level so the board isn't redrawn on every render. The first id pattern that matches wins:

```tsx
const AS_LINKEDLIST = objects([[/^n\d/, "wagon"]]);

<StepPlayer frames={frames} as={AS_LINKEDLIST} ... />
```

To add a new object, write a function `(block, projection, textScale) => svg` in `objects.ts`, register it in `OBJECTS`, and add its name to the `Kind` type in `components/board/types.ts`.
