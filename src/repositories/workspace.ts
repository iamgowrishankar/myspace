import type {
  Category,
  CategoryInput,
  Draft,
  Entry,
  EntryInput,
  Snapshot,
  Tag,
  Theme,
} from '../domain'

export interface EditVersion {
  entryRevision: string | null
  draftRevision: string | null
}
export interface WorkspaceRepository {
  initialize(): Promise<void>
  subscribe(
    next: (data: Snapshot) => void,
    error: (error: unknown) => void,
  ): () => void
  readEdit(
    id: string,
  ): Promise<{ entry: Entry | undefined; draft: Draft | undefined }>
  saveDraft(
    id: string,
    payload: EntryInput,
    version: EditVersion,
  ): Promise<Draft>
  saveEntry(
    id: string,
    payload: EntryInput,
    version: EditVersion,
  ): Promise<Entry>
  discardDraft(id: string, revision: string): Promise<void>
  duplicate(id: string): Promise<Entry>
  setPinned(entry: Entry, pinned: boolean): Promise<void>
  trash(entry: Entry): Promise<void>
  saveCategory(input: CategoryInput, id?: string): Promise<void>
  moveCategory(id: string, direction: -1 | 1): Promise<void>
  deleteCategory(id: string): Promise<void>
  createTag(name: string): Promise<Tag>
  renameTag(id: string, name: string): Promise<void>
  deleteTag(id: string): Promise<void>
  mergeTags(from: string, to: string): Promise<void>
  getTheme(): Promise<Theme>
  setTheme(theme: Theme): Promise<void>
  categories(): Promise<Category[]>
}
export class EditConflict extends Error {
  constructor() {
    super(
      'This item changed in another tab. Reopen it to load the latest version.',
    )
  }
}
