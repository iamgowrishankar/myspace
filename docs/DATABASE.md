# Database

Dexie schema version 1 creates the `myspace` IndexedDB database. Future changes add a schema version and an explicit upgrade when stored records need transformation.

| Store       | Data and indexes                                                                                                                                                                                                                                                                                       |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| entries     | UUID primary key, journal or note, title, Tiptap JSON, derived plain text, category UUID, tag UUIDs, activity date and time, pin flag, UTC creation/update/deletion timestamps, revision UUID. Indexes on type, activity date, category, tags (multi-entry), update time, and type plus activity date. |
| categories  | UUID primary key, name, color, icon, indexed sort order, default flag, UTC creation and update timestamps.                                                                                                                                                                                             |
| tags        | UUID primary key, display name, unique normalized name, UTC creation and update timestamps.                                                                                                                                                                                                            |
| attachments | UUID primary key, indexed entry UUID, file name, MIME type, size, Blob, dimensions, UTC creation timestamp. Image workflows arrive in M7.                                                                                                                                                              |
| drafts      | UUID primary key, unique entry UUID, validated editor payload, base entry revision, own revision UUID, UTC update timestamp.                                                                                                                                                                           |
| settings    | Key primary key, value, UTC update timestamp. Theme and initialization marker are stored here.                                                                                                                                                                                                         |

Journal activity values use local calendar dates and wall-clock times. Notes have null activity fields. Global search date filters use activity date for journal entries and the browser-local last modified date for notes. A journal draft can store a temporarily cleared date or time. Explicit save requires both values.

## Lifecycle and integrity

- Initialization seeds categories and writes the initialization marker in the same transaction. Deleted defaults stay deleted after a reopen.
- A draft has a stable ID distinct from its entry ID. Writes compare both entry and draft revision UUIDs inside the same transaction. Existing drafts record the base entry revision. New drafts use a null base revision. Debounced draft writes preserve the separately saved version. Explicit save writes the entry and clears its draft in one transaction.
- Category deletion, tag deletion and tag merging update matching entry and draft references atomically. These operations advance affected revisions, and an already open editor is asked to reopen before it can write.
- Notes can be pinned, journal entries and notes can be duplicated, and either can be soft-deleted. The active views exclude soft-deleted records. Restore, permanent deletion, and 30-day cleanup arrive in M8.
- M7 will add attachment lifecycle handling. Cleanup must consider both saved and draft references and transactional restore must validate all relationships.
