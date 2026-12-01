import { liveQuery } from 'dexie'
import { MySpaceDatabase } from '../database/db'
import {
  categoryInput,
  draftInput,
  entryInput,
  labelName,
  normalize,
  plainText,
  type CategoryInput,
  type Entry,
  type EntryInput,
  type Theme,
} from '../domain'
import {
  EditConflict,
  type EditVersion,
  type WorkspaceRepository,
} from './workspace'

const now = () => new Date().toISOString()
const revision = () => crypto.randomUUID()

export class IndexedWorkspace implements WorkspaceRepository {
  constructor(private readonly db: MySpaceDatabase) {}
  initialize() {
    return this.db.initialize()
  }
  categories() {
    return this.db.categories.orderBy('sortOrder').toArray()
  }
  subscribe(
    next: Parameters<WorkspaceRepository['subscribe']>[0],
    error: Parameters<WorkspaceRepository['subscribe']>[1],
  ) {
    const subscription = liveQuery(() =>
      this.db.transaction(
        'r',
        [this.db.entries, this.db.categories, this.db.tags, this.db.drafts],
        async () => ({
          entries: await this.db.entries.toArray(),
          categories: await this.categories(),
          tags: await this.db.tags.orderBy('normalizedName').toArray(),
          drafts: await this.db.drafts.toArray(),
        }),
      ),
    ).subscribe({ next, error })
    return () => subscription.unsubscribe()
  }
  readEdit(id: string) {
    return this.db.transaction(
      'r',
      this.db.entries,
      this.db.drafts,
      async () => ({
        entry: await this.db.entries.get(id),
        draft: await this.db.drafts.get({ entryId: id }),
      }),
    )
  }
  private editTransaction<T>(action: () => Promise<T>) {
    return this.db.transaction(
      'rw',
      [this.db.entries, this.db.drafts, this.db.categories, this.db.tags],
      action,
    )
  }
  private async checkEdit(id: string, version: EditVersion) {
    const { entry, draft } = await this.readEdit(id)
    if (
      entry?.deletedAt ||
      (entry?.revision ?? null) !== version.entryRevision ||
      (draft?.revision ?? null) !== version.draftRevision ||
      (draft && draft.baseRevision !== version.entryRevision)
    )
      throw new EditConflict()
    return { entry, draft }
  }
  private async checkReferences(payload: EntryInput) {
    if (
      payload.categoryId &&
      !(await this.db.categories.get(payload.categoryId))
    )
      throw new Error('The selected category is unavailable.')
    if ((await this.db.tags.bulkGet(payload.tagIds)).some((tag) => !tag))
      throw new Error('A selected tag is unavailable.')
    return payload
  }
  saveDraft(id: string, input: EntryInput, version: EditVersion) {
    return this.editTransaction(async () => {
      const { draft } = await this.checkEdit(id, version)
      const next = {
        id: draft?.id ?? revision(),
        entryId: id,
        payload: await this.checkReferences(draftInput.parse(input)),
        baseRevision: version.entryRevision,
        revision: revision(),
        updatedAt: now(),
      }
      await this.db.drafts.put(next)
      return next
    })
  }
  saveEntry(id: string, input: EntryInput, version: EditVersion) {
    return this.editTransaction(async () => {
      const { entry, draft } = await this.checkEdit(id, version)
      const payload = await this.checkReferences(entryInput.parse(input))
      const text = plainText(payload.content)
      if (!payload.title?.trim() && !text.trim())
        throw new Error('Add a title or write something before saving.')
      const updatedAt = now()
      const next: Entry = {
        ...payload,
        id,
        plainText: text,
        createdAt: entry?.createdAt ?? updatedAt,
        updatedAt,
        deletedAt: null,
        revision: revision(),
      }
      await this.db.entries.put(next)
      if (draft) await this.db.drafts.delete(draft.id)
      return next
    })
  }
  discardDraft(id: string, expected: string) {
    return this.db.transaction('rw', this.db.drafts, async () => {
      const draft = await this.db.drafts.get({ entryId: id })
      if (draft?.revision !== expected) throw new EditConflict()
      await this.db.drafts.delete(draft.id)
    })
  }
  duplicate(id: string) {
    return this.editTransaction(async () => {
      const entry = await this.db.entries.get(id)
      if (!entry || entry.deletedAt)
        throw new Error('This item is unavailable.')
      return this.saveEntry(revision(), entry, {
        entryRevision: null,
        draftRevision: null,
      })
    })
  }
  private updateEntry(
    entry: Entry,
    change: { isPinned: boolean } | { deletedAt: string },
  ) {
    return this.editTransaction(async () => {
      const current = await this.db.entries.get(entry.id)
      if (current?.revision !== entry.revision || current.deletedAt)
        throw new EditConflict()
      const draft = await this.db.drafts.get({ entryId: entry.id })
      const updatedAt = now()
      const nextRevision = revision()
      if ('deletedAt' in change) {
        await this.db.entries.put({
          ...current,
          ...change,
          updatedAt,
          revision: nextRevision,
        })
        return
      }
      if (current.type !== 'note') throw new Error('Only notes can be pinned.')
      const { isPinned } = change
      await this.db.entries.put({
        ...current,
        isPinned,
        updatedAt,
        revision: nextRevision,
      })
      if (
        draft &&
        draft.baseRevision === current.revision &&
        draft.payload.type === 'note'
      ) {
        await this.db.drafts.put({
          ...draft,
          baseRevision: nextRevision,
          revision: revision(),
          updatedAt,
          payload: { ...draft.payload, isPinned },
        })
      }
    })
  }
  setPinned(entry: Entry, isPinned: boolean) {
    return this.updateEntry(entry, { isPinned })
  }
  trash(entry: Entry) {
    return this.updateEntry(entry, { deletedAt: now() })
  }

  async saveCategory(input: CategoryInput, id?: string) {
    const payload = categoryInput.parse(input)
    await this.db.transaction('rw', this.db.categories, async () => {
      const updatedAt = now()
      const categories = await this.categories()
      if (
        categories.some(
          (row) =>
            row.id !== id && normalize(row.name) === normalize(payload.name),
        )
      )
        throw new Error('A category with this name already exists.')
      if (id) {
        if (!(await this.db.categories.update(id, { ...payload, updatedAt })))
          throw new Error('This category is unavailable.')
      } else {
        await this.db.categories.add({
          ...payload,
          id: revision(),
          sortOrder: (categories.at(-1)?.sortOrder ?? -1) + 1,
          isDefault: false,
          createdAt: updatedAt,
          updatedAt,
        })
      }
    })
  }
  async moveCategory(id: string, direction: -1 | 1) {
    await this.db.transaction('rw', this.db.categories, async () => {
      const categories = await this.categories()
      const index = categories.findIndex((category) => category.id === id)
      const category = categories[index]
      const neighbor = categories[index + direction]
      if (!category || !neighbor) return
      const updatedAt = now()
      await this.db.categories.bulkPut([
        { ...category, sortOrder: neighbor.sortOrder, updatedAt },
        { ...neighbor, sortOrder: category.sortOrder, updatedAt },
      ])
    })
  }
  private async removeLabel(
    id: string,
    kind: 'category' | 'tag',
    replacement?: string,
  ) {
    const updatedAt = now()
    const matches = (input: EntryInput) =>
      kind === 'category' ? input.categoryId === id : input.tagIds.includes(id)
    const update = (input: EntryInput) =>
      kind === 'category'
        ? { categoryId: null }
        : {
            tagIds: [
              ...new Set(
                input.tagIds.flatMap((tag) =>
                  tag !== id ? [tag] : replacement ? [replacement] : [],
                ),
              ),
            ],
          }
    await this.editTransaction(async () => {
      if (
        replacement &&
        (replacement === id ||
          !(await this.db.tags.get(replacement)) ||
          !(await this.db.tags.get(id)))
      ) {
        throw new Error('Choose two different tags that still exist.')
      }
      const revisions = new Map<string, { previous: string; next: string }>()
      await this.db.entries.filter(matches).modify((entry) => {
        const next = revision()
        revisions.set(entry.id, { previous: entry.revision, next })
        Object.assign(entry, update(entry), { revision: next, updatedAt })
      })
      await this.db.drafts
        .filter(
          (draft) => matches(draft.payload) || revisions.has(draft.entryId),
        )
        .modify((draft) => {
          const change = revisions.get(draft.entryId)
          if (change && draft.baseRevision === change.previous)
            draft.baseRevision = change.next
          draft.payload = { ...draft.payload, ...update(draft.payload) }
          draft.revision = revision()
          draft.updatedAt = updatedAt
        })
      await (kind === 'category' ? this.db.categories : this.db.tags).delete(id)
    })
  }
  deleteCategory(id: string) {
    return this.removeLabel(id, 'category')
  }
  deleteTag(id: string) {
    return this.removeLabel(id, 'tag')
  }
  mergeTags(from: string, to: string) {
    return this.removeLabel(from, 'tag', to)
  }
  async createTag(value: string) {
    const name = labelName.parse(value)
    const normalizedName = normalize(name)
    return this.db.transaction('rw', this.db.tags, async () => {
      const existing = await this.db.tags.get({ normalizedName })
      if (existing) return existing
      const updatedAt = now()
      const tag = {
        id: revision(),
        name,
        normalizedName,
        createdAt: updatedAt,
        updatedAt,
      }
      await this.db.tags.add(tag)
      return tag
    })
  }
  async renameTag(id: string, value: string) {
    const name = labelName.parse(value)
    const normalizedName = normalize(name)
    await this.db.transaction('rw', this.db.tags, async () => {
      const existing = await this.db.tags.get({ normalizedName })
      if (existing && existing.id !== id)
        throw new Error('A tag with this name already exists.')
      if (
        !(await this.db.tags.update(id, {
          name,
          normalizedName,
          updatedAt: now(),
        }))
      )
        throw new Error('This tag is unavailable.')
    })
  }
  async getTheme() {
    const value = (await this.db.settings.get('theme'))?.value
    return value === 'light' || value === 'dark' ? value : 'system'
  }
  async setTheme(value: Theme) {
    await this.db.settings.put({ key: 'theme', value, updatedAt: now() })
  }
}
