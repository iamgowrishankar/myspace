# MySpace V1 requirements

The V1 Master Implementation Specification governs the release. This document summarizes the product scope and the testing guide carries the release checklist.

- Daily journal with chronological entries, independent activity dates and times, category filters, duplication, and draft recovery.
- Independent notes with pinning, search, sorting, and shared editing. Titles, categories, tags, and images are optional for journal entries and notes.
- Tiptap JSON with plain text derived consistently for search. Support headings, emphasis, links, lists, checklists, quotes, images, and undo/redo. Support Tamil and other Unicode text.
- Calendar showing persisted journal activity, editable categories seeded once, reusable case-insensitive tags, and global search with combined filters.
- IndexedDB draft persistence around 500 ms after inactivity, concurrent edit detection, atomic explicit save, and recoverable trash with 30-day retention.
- JPEG, PNG, and WebP images stored as local Blobs. Default limits of ten images per entry, 20 MB per source, and 1600 × 1600 output bounds at 80% target quality.
- Manual ZIP backup and validated merge or replace restore, including drafts, trash, settings, images, and their relationships. Weekly in-app backup reminders.
- Installable Android-first PWA, with desktop support, offline core operations, explicit updates that preserve drafts, and light, dark, and system appearance. Target WCAG 2.2 AA.
- Zero-cost hosting target. No backend, authentication, encryption, telemetry, cloud sync, or daily notifications. Structured health or finance tracking, productivity modules, and social features fall outside V1.
