# Decisions

- Use Node 24 LTS for development. A transitive dependency requires a newer Node patch than the installed system Node 22. Pin the foundation dependency graph with npm.
- Add feature dependencies in their milestones. Published peer metadata confirms Vite 8 support for the Vue and Tailwind plugins and the future PWA plugin, and Vue 3 support for the future Tiptap integration.
- Use a plain identity screen to verify Vue, CSS, and the production build in M1. Shared navigation, appearance switching, locally bundled Inter, and layout belong to M3.
- Darken the light palette's secondary text token to `#57665b` for contrast across canvas and surface backgrounds. Verify all interactive colors when the theme and components are implemented.
- Validate backups before writing data, and choose an extraction approach with enforceable size limits. Specify conflict handling for UUID and normalized tag-name collisions before backup implementation.

- Use independent UUID revisions on entries and drafts. An atomic compare-and-write avoids timestamp collisions and stale writes across tabs. Remember a new editor's draft ID in its browser history entry so a reload can recover it while keeping content in IndexedDB.
- Use a reactive IndexedDB snapshot for the initial filtering implementation. Global search normalizes local text, and date filters use the journal activity date or a note's local last-modified date.
- Use safe structured Vue rendering for rich-text previews and bundle fonts and icons from npm. Keep link protocols to HTTP, HTTPS, and mailto.
