# gettele.app

the tele website: a telegram-like page where every section is a chat

- `yarn dev` runs it locally. the feature lists are read from a tele checkout at `.tele` (or `TELE_REPO`), an android checkout at `.tele-android` (or `ANDROID_REPO`), and github's release api
- `src/chats.ts` holds desktop messages, `src/android-chats.ts` and `src/android.tsx` power `/android` (telegram android ui inside a pixel 7 frame on desktop, fullscreen on mobile), and `src/markup.tsx` handles message formatting
- `/scripting` is the scripting reference: `docs/scripting.md` from the tele checkout, split into sections and items by `scripts/data.mjs` and rendered by `src/scripting.tsx` and `src/doc.tsx`. for ai agents the same file is also split into `/scripting/SKILL.md` (the intro and an index of every section and entry) and `/scripting/reference/<section>.md`, so an agent loads only the sections it needs
- `/scripting/catalog` lists ready-made scripts: `docs/scripts/index.json` from the tele checkout (built there by `docs/scripts/build-index.mjs`), rendered by `src/catalog.tsx`. `scripts/data.mjs` copies every `docs/scripts/<id>/script.ts` to `/scripting/catalog/<id>.ts`, the link tele installs from: `tg://tele/script?url=<that link>` opens tele's install box with it filled in
- `/brand` is the brand book (`src/brand.tsx`) with the files from the brand kit in `public/brand/`. `src/mascot.tsx` draws the mark inline with its eye expressions, so it can blink, follow the cursor and react
- `scripts/deploy.sh` pulls, rebuilds when this repo, tele or its latest release changed, and swaps `dist` in place
