# Testing

## Commands

| Command                    | Verification                                               |
| -------------------------- | ---------------------------------------------------------- |
| `npm run typecheck`        | Strict type checking across app, configurations, and tests |
| `npm run lint`             | ESLint                                                     |
| `npm run format:check`     | Prettier                                                   |
| `npm run test:unit`        | Vitest unit project                                        |
| `npm run test:integration` | Vitest component and integration project with jsdom        |
| `npm run build`            | Type checking and production bundle                        |
| `npm run test:e2e`         | Playwright against the production preview                  |
| `npm run verify`           | All checks above in build order                            |

Install the Playwright browser with `npx playwright install chromium`. A local Chromium executable can be selected with `MYSPACE_CHROMIUM_PATH`.

## M1 baseline

Verified on 1 December 2026 using Node.js 24.23.0, npm 11.21.3, and locally installed Google Chrome.

- `npm ci --engine-strict` installed successfully from the lockfile.
- `npm run verify` passed strict type checking, ESLint, Prettier, one unit test, one component integration test, the production build, and two browser smoke tests. The browser tests verify the identity screen and light and dark design tokens in the production stylesheet.
- `npm audit --omit=dev` found zero production advisories. The full audit reported five moderate findings in the Vue Test Utils development dependency chain, originating from two advisories in `glob` and `minimatch`. The suggested older Vue Test Utils release retained four findings and introduced a deprecated `glob` dependency, so M1 retains the current release. Track upstream fixes and review the findings again before release.

The V1 release checklist stays pending until each criterion is verified against the implemented application.

## Pending manual verification

After M9, open the production build over HTTPS in Android Chrome and install it from the browser menu. Launch it in airplane mode and verify that an entry can be created, saved, and reopened. Check portrait and landscape orientations and open the keyboard inside the editor to verify that essential controls remain reachable.

After deployment approval in M10, use the production URL and repeat offline launch after the first successful load. Verify direct hash route refresh and confirm an update preserves a saved entry and a persisted draft. Record the tested origin, browser, device, and results here.

## V1 release acceptance checklist

### A. Core functionality

- [ ] Create, edit and delete journal entries.
- [ ] Create, edit and pin general notes.
- [ ] Navigate dates and calendar correctly.
- [ ] Create and manage categories and tags.
- [ ] Search across titles and content.
- [ ] Recover unfinished drafts.

### B. Data integrity

- [ ] Persist data after refresh and restart.
- [ ] Store and retrieve image attachments.
- [ ] Restore entries from trash.
- [ ] Permanently delete associated attachments.
- [ ] Export and restore complete backups.
- [ ] Reject corrupted backups without data loss.

### C. PWA and user experience

- [ ] Install successfully on Android.
- [ ] Launch and operate without internet.
- [ ] Support light, dark and system themes.
- [ ] Handle mobile keyboard and responsive layouts.
- [ ] Update application without losing drafts.
- [ ] Handle storage quota errors gracefully.

### D. Engineering quality

- [ ] Pass TypeScript strict type checking.
- [ ] Pass ESLint and formatting checks.
- [ ] Pass unit and integration tests.
- [ ] Pass critical Playwright end-to-end tests.
- [ ] Complete production build.
- [ ] Verify GitHub Pages deployment.

### E. Additional functional verification

- [ ] Support multiple entries per day.
- [ ] Support previous and future activity dates.
- [ ] Preserve activity date independently of creation date.
- [ ] Display entries in deterministic chronological order.
- [ ] Support optional titles and categories.
- [ ] Reject completely empty entries.
- [ ] Preserve rich-text formatting.
- [ ] Support Tamil and Unicode text.
- [ ] Support all approved formatting options.
- [ ] Duplicate entries without sharing mutable attachment ownership.
- [ ] Prevent case-insensitive duplicate tags.
- [ ] Preserve entries when categories are deleted.
- [ ] Preserve entries when tags are deleted.
- [ ] Exclude deleted entries from search and calendar.
- [ ] Purge trash after the retention period when the app runs.
- [ ] Recover new and existing-entry drafts.
- [ ] Preserve saved attachments when discarding edits.
- [ ] Handle multiple-tab editing conflicts.
- [ ] Display backup reminders correctly.
- [ ] Restore backups using both merge and replace modes.
- [ ] Preserve images and drafts during backup and restore.
- [ ] Handle backup conflicts without silent overwrites.

### F. Privacy and security verification

- [ ] No journal content transmitted externally.
- [ ] No personal notes transmitted externally.
- [ ] No images uploaded externally.
- [ ] No analytics or tracking.
- [ ] No external font dependencies.
- [ ] Unsafe link protocols rejected.
- [ ] Unsafe editor content rejected.
- [ ] Invalid image files rejected.
- [ ] Oversized or malicious archives rejected.
- [ ] No sensitive content written to logs.
- [ ] No credentials committed to the repository.
- [ ] Local storage limitations documented.
- [ ] Unencrypted backup limitations documented.
- [ ] Dependency vulnerabilities reviewed.

### G. Mobile and accessibility verification

- [ ] Android Chrome installation verified on a real device.
- [ ] Mobile portrait layout verified.
- [ ] Mobile landscape layout verified.
- [ ] Desktop layout verified.
- [ ] Bottom navigation works correctly.
- [ ] Virtual keyboard does not obstruct essential controls.
- [ ] Touch targets meet the minimum design requirement.
- [ ] Light-mode contrast verified.
- [ ] Dark-mode contrast verified.
- [ ] Keyboard navigation works.
- [ ] Focus indicators are visible.
- [ ] Dialog focus management works.
- [ ] Accessible labels are present.
- [ ] Reduced-motion preference respected.
- [ ] No unintended horizontal scrolling.
- [ ] Safe-area insets handled.

### H. Deployment verification

- [ ] Correct Vite base path configured.
- [ ] Hash-based routing works after refresh.
- [ ] Manifest paths are correct.
- [ ] Service worker scope is correct.
- [ ] Application icons are available.
- [ ] GitHub Actions CI passes.
- [ ] Production deployment succeeds.
- [ ] Offline launch works on the deployed origin.
- [ ] Database data survives application updates.
- [ ] README contains installation and deployment instructions.
- [ ] No development-only sample data in production.
