# MySpace

Your life. Your space.

MySpace 1.0.0 is a personal journal and notes workspace designed as a mobile-first, local-first PWA. The project is at M1. The foundation renders the product identity. Journal and note management, images, search, backup, and installation are planned milestones.

## Local development

Use Node.js 24 LTS (24.15 or newer) and npm 11. The `.nvmrc` selects Node 24.

```sh
npm ci
npm run dev
```

## Build and test

```sh
npm run build
npm run preview
npx playwright install chromium
npm run verify
```

Run `npm run build` before running `npm run test:e2e` independently. See the [testing guide](docs/TESTING.md) for individual commands and release verification.

M1 uses Vue 3, strict TypeScript, Vite, Tailwind CSS, ESLint, Prettier, Vitest, Vue Test Utils, and Playwright. The [roadmap](docs/ROADMAP.md) records when the remaining stack and features enter the project.

## Installation, backup, and privacy

Android installation and offline use arrive with the PWA milestone. Backup and restore arrive in M8. The app will keep personal content in IndexedDB in the active browser profile and origin. Clearing browser data or changing the origin can affect access. Manual backup files will contain unencrypted personal content.

See [deployment](docs/DEPLOYMENT.md) for the planned hosting configuration.
