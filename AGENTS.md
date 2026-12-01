# MySpace project instructions

MySpace is a single-user, Android-first journal and notes PWA. Keep work within the approved milestone and follow the [V1 scope](docs/REQUIREMENTS.md) and [roadmap](docs/ROADMAP.md).

- Use Vue Composition API with script setup and strict TypeScript. Keep business rules outside components, and use storage-independent repository contracts and Dexie implementations.
- Treat IndexedDB as the source of truth. Version schema changes, validate runtime data, and transact writes that span stores. Preserve saved content while drafts are edited, and detect stale writes. Validate backups before modifying data.
- Keep personal data on-device. Bundle runtime resources locally and keep journal content, images, and secrets out of logs and source control.
- Add focused unit, integration, component, or browser coverage for each behavior change. Before completing a milestone, run `npm run verify` and record what actually ran in [testing](docs/TESTING.md). Test offline behavior against the production build when PWA support lands.
- Update architecture, database, decisions, and deployment docs as their implementations change. Avoid placeholder modules and record unverified acceptance checks as pending.
- Use Node 24 LTS by default and retain the npm lockfile. Wait for explicit approval before pushing, creating external resources, changing repository visibility, or deploying.
