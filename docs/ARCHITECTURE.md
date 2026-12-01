# Architecture

M1 initializes a Vue application from `src/main.ts`, renders the product identity in `src/App.vue`, and maps CSS design tokens to Tailwind utilities. Runtime code currently consists of the Vue entry point and identity screen.

## Planned boundaries

- Presentation uses Vue pages, components, and the editor. Vue Router uses hash history. Pinia holds shared UI state where warranted.
- Composables connect UI to application services. Services validate and coordinate business operations through repository contracts.
- Dexie repositories manage IndexedDB queries, migrations, initialization, and multi-store transactions. Reactive queries expose stored data without mirroring the database in Pinia.
- Infrastructure owns local image processing, backup archives, storage APIs, and service worker updates. The app shell and editor resources are precached for offline use.
- Repository contracts provide a boundary for a future Laravel REST API. Offline synchronization would also require change tracking and conflict resolution.
