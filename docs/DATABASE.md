# Database

M2 will create the `myspace` IndexedDB database with versioned Dexie migrations. Fields and indexes below summarize the planned schema.

| Store       | Data and indexes                                                                                                                                                                                                                                      |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| entries     | UUID, journal or note type, title, Tiptap JSON, derived plain text, category UUID, tag UUIDs, activity date and time, pinned flag, UTC creation/update/deletion timestamps. Index type, activity date, category, tags (multi-entry), and update time. |
| categories  | UUID, name, color, icon, sort order (indexed), default flag, UTC creation and update timestamps.                                                                                                                                                      |
| tags        | UUID, display name, unique normalized name, UTC creation and update timestamps.                                                                                                                                                                       |
| attachments | UUID, entry UUID (indexed), file name, MIME type, size, Blob, dimensions, UTC creation timestamp.                                                                                                                                                     |
| drafts      | UUID, unique entry UUID, validated editor payload, conflict-detection metadata, UTC update timestamp.                                                                                                                                                 |
| settings    | Key, JSON value, UTC update timestamp. Initialization marker lives here.                                                                                                                                                                              |

Activity dates and times are local calendar and wall-clock values. Notes carry null activity fields.

Check saved-entry and draft revisions when writing. Save and clear drafts in a single transaction, and preserve the explicit saved version during edits. Category and tag changes update relevant saved entries and drafts together. Attachment cleanup considers saved and draft references. Trash holds entry data and attachments until restore or transactional purge. Document the final revision and attachment ownership fields before implementing them.
