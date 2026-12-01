// @vitest-environment node
import 'fake-indexeddb/auto'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { MySpaceDatabase } from '../../src/database/db'
import {
  emptyDocument,
  emptyFilters,
  findEntries,
  type EntryInput,
} from '../../src/domain'
import { IndexedWorkspace } from '../../src/repositories/indexedWorkspace'
import { EditConflict } from '../../src/repositories/workspace'

let db: MySpaceDatabase
let workspace: IndexedWorkspace
const fresh = () => ({ entryRevision: null, draftRevision: null })
const note = (title = 'Plan'): EntryInput => ({
  type: 'note',
  title,
  content: emptyDocument(),
  activityDate: null,
  activityTime: null,
  isPinned: false,
  categoryId: null,
  tagIds: [],
})
beforeEach(async () => {
  db = new MySpaceDatabase('test-' + crypto.randomUUID())
  workspace = new IndexedWorkspace(db)
  await workspace.initialize()
})
afterEach(async () => {
  await db.delete()
})

it('seeds defaults transactionally and preserves a deletion after reinitialization', async () => {
  const categories = await workspace.categories()
  expect(categories.map((row) => row.name)).toEqual([
    'Food',
    'Fitness',
    'Work',
    'Personal',
    'Learning',
    'Expenses',
    'Travel',
    'Thoughts',
    'Other',
  ])
  const first = categories[0]
  if (!first) throw new Error('Missing default category')
  await workspace.deleteCategory(first.id)
  db.close()
  await workspace.initialize()
  expect(await workspace.categories()).toHaveLength(8)
})

it('recovers drafts, rejects stale writers, and saves entries with atomic draft cleanup', async () => {
  const id = crypto.randomUUID()
  const first = await workspace.saveDraft(id, note('First'), fresh())
  expect((await workspace.readEdit(id)).entry).toBeUndefined()
  await expect(
    workspace.saveDraft(id, note('Stale'), fresh()),
  ).rejects.toBeInstanceOf(EditConflict)
  const initial = { entryRevision: null, draftRevision: first.revision }
  await expect(workspace.saveEntry(id, note(' '), initial)).rejects.toThrow(
    'Add a title',
  )
  expect((await workspace.readEdit(id)).draft?.revision).toBe(first.revision)
  const entry = await workspace.saveEntry(id, note('Saved'), initial)
  const edit = await workspace.saveDraft(id, note('Working copy'), {
    entryRevision: entry.revision,
    draftRevision: null,
  })
  expect((await workspace.readEdit(id)).entry?.title).toBe('Saved')
  db.close()
  await workspace.initialize()
  expect((await workspace.readEdit(id)).draft?.payload.title).toBe(
    'Working copy',
  )
  await workspace.discardDraft(id, edit.revision)
  expect(await workspace.readEdit(id)).toEqual({ entry, draft: undefined })
})

it('normalizes tags, removes category and tag references from saved entries and drafts, and preserves their content', async () => {
  const [category] = await workspace.categories()
  if (!category) throw new Error('Missing default category')
  const id = crypto.randomUUID()
  const tag = await workspace.createTag('  Ｗｏｒｋ ')
  expect(await workspace.createTag('work')).toEqual(tag)
  const entry = await workspace.saveEntry(
    id,
    { ...note(), categoryId: category.id, tagIds: [tag.id] },
    fresh(),
  )
  await workspace.saveDraft(
    id,
    { ...entry, title: 'Working copy' },
    { entryRevision: entry.revision, draftRevision: null },
  )
  await workspace.deleteCategory(category.id)
  await workspace.deleteTag(tag.id)
  const updated = await workspace.readEdit(id)
  expect(updated.entry).toMatchObject({
    title: 'Plan',
    categoryId: null,
    tagIds: [],
  })
  expect(updated.draft).toMatchObject({
    baseRevision: updated.entry?.revision,
    payload: { title: 'Working copy', categoryId: null, tagIds: [] },
  })
})

it('orders categories, duplicates independently, and excludes trashed entries from search', async () => {
  const [category] = await workspace.categories()
  if (!category) throw new Error('Missing default category')
  await workspace.moveCategory(category.id, 1)
  expect((await workspace.categories())[1]?.id).toBe(category.id)
  const entry = await workspace.saveEntry(
    crypto.randomUUID(),
    { ...note(), categoryId: category.id },
    fresh(),
  )
  const duplicate = await workspace.duplicate(entry.id)
  expect(duplicate.id).not.toBe(entry.id)
  await workspace.trash(entry)
  const results = findEntries(
    {
      entries: await db.entries.toArray(),
      tags: [],
      categories: await workspace.categories(),
      drafts: [],
    },
    { ...emptyFilters(), query: 'ＦＯＯＤ' },
  )
  expect(results.map((row) => row.id)).toEqual([duplicate.id])
})

it('merges tags across saved entries and drafts without duplicate references', async () => {
  const source = await workspace.createTag('Training')
  const target = await workspace.createTag('Fitness')
  const id = crypto.randomUUID()
  const entry = await workspace.saveEntry(
    id,
    { ...note(), tagIds: [source.id, target.id] },
    fresh(),
  )
  await workspace.saveDraft(
    id,
    { ...entry, tagIds: [source.id] },
    { entryRevision: entry.revision, draftRevision: null },
  )
  await workspace.mergeTags(source.id, target.id)
  const { entry: updated, draft } = await workspace.readEdit(id)
  expect(updated?.tagIds).toEqual([target.id])
  expect(draft?.payload.tagIds).toEqual([target.id])
  expect(draft?.baseRevision).toEqual(updated?.revision)
  expect(await db.tags.get(source.id)).toBeUndefined()
})

it('persists a partially filled activity date or time in a draft and validates it on save', async () => {
  const id = crypto.randomUUID()
  const payload = {
    ...note(),
    type: 'journal',
    activityDate: '',
    activityTime: '',
    isPinned: false,
  } as const
  const draft = await workspace.saveDraft(id, payload, fresh())
  await expect(
    workspace.saveEntry(id, payload, {
      entryRevision: null,
      draftRevision: draft.revision,
    }),
  ).rejects.toThrow('Choose a valid date')
  expect((await workspace.readEdit(id)).draft?.payload).toEqual(payload)
})
