# Architecture

The application starts in `src/main.ts`, mounts the responsive shell, and uses Vue Router with hash history. Route components load on demand, including the Tiptap editor.

## Current boundaries

- Presentation uses Vue feature pages and shared components. Tiptap edits structured JSON. The preview renders a bounded subset with Vue elements and validates links before making them clickable. Components do not access IndexedDB.
- The domain module defines the supported document structure, derives plain text, validates data, and implements date and search rules. Search normalizes query values and combines the type, category, tag, date range, and pinned filters.
- The workspace service exposes a reactive snapshot and a storage-independent repository contract. The Dexie implementation handles live queries and transaction boundaries. The snapshot includes entry metadata and editor JSON, categories, tags, and drafts. It excludes attachment Blobs.
- Theme is stored in IndexedDB and mirrored to a small localStorage preference for the initial paint. The system theme follows the browser media query. The Inter font, its SIL Open Font License, and Lucide icons are bundled locally.

## Further milestones

Infrastructure for local image processing, backup and restore, persistent storage, and service worker updates enters M7–M9. Repository contracts provide a boundary for a future Laravel REST API. Offline synchronization would also require change tracking and conflict resolution.
