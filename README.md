# MySpace

Your life. Your space.

MySpace is a personal journal and notes workspace designed as a mobile-first, local-first PWA. The current build supports a daily journal, independent notes, rich-text editing, drafts, notes pinning, a calendar, categories, tags, search, and light, dark, and system appearance.

## Journal, notes, and calendar

Use **Today** to add a timed journal entry or browse the journal by activity date. Use **Notes** to write a standalone note or open the separate notes list, where you can sort and filter by category and tags. **Search** is in the primary navigation and searches both collections.

Selecting a date in **Calendar** shows the matching content directly below the calendar. Journal entries match their activity date. Notes match the local date they were created.

## Local development

Use Node.js 24 LTS (24.15 or newer) and npm 11. The `.nvmrc` selects Node 24.

```sh
npm ci
npm run dev
```

## Production preview and tests

```sh
npm run build
npm run preview
npx playwright install chromium
npm run verify
```

Run `npm run build` before running `npm run test:e2e` independently. The browser tests use different Chrome contexts from your normal profile. See the [testing guide](docs/TESTING.md) for individual commands and release verification.

The stack includes Vue 3, strict TypeScript, Vite, Tailwind CSS, Vue Router, Dexie, Zod, Tiptap, date-fns, Lucide, Vitest, Vue Test Utils, and Playwright. Inter is distributed under the [SIL Open Font License](public/licenses/inter-OFL.txt).

## Privacy, storage, and remaining features

MySpace stores content in IndexedDB on the device, scoped to the browser profile and origin. The app has no backend, accounts, or sync. Clearing browser data or switching origins can make saved data inaccessible.

Images, trash recovery, backups, Android installation, and offline re-launch are upcoming milestones. The current build moves entries out of active views when you trash them. Use test content until backup and restore are available. The [roadmap](docs/ROADMAP.md) and [deployment guide](docs/DEPLOYMENT.md) cover the remaining milestones and GitHub Pages.
