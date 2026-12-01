import { z } from 'zod'

export const normalize = (value: string) =>
  value.normalize('NFKC').toLowerCase().trim()
export const localDate = (date = new Date()) =>
  [
    String(date.getFullYear()).padStart(4, '0'),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
export const localTime = (date = new Date()) =>
  [date.getHours(), date.getMinutes()]
    .map((part) => String(part).padStart(2, '0'))
    .join(':')
export function parseDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000'))
    return undefined
  const date = new Date(value + 'T12:00:00')
  return !Number.isNaN(date.getTime()) && localDate(date) === value
    ? date
    : undefined
}
export function shiftDay(date: Date, days: number) {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

export const uuid = z.uuid()
export const day = z
  .string()
  .refine((value) => !!parseDate(value), 'Choose a valid date.')
export const time = z
  .string()
  .regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/, 'Choose a valid time.')
export const iconNames = [
  'Utensils',
  'Dumbbell',
  'Briefcase',
  'User',
  'BookOpen',
  'Wallet',
  'Plane',
  'Lightbulb',
  'Ellipsis',
] as const
export const labelName = z.string().trim().min(1, 'Enter a name.').max(80)
export const categoryInput = z.object({
  name: labelName,
  color: z.string().regex(/^#[0-9a-f]{6}$/i),
  icon: z.enum(iconNames),
})
export type CategoryInput = z.infer<typeof categoryInput>
export interface Category extends CategoryInput {
  id: string
  sortOrder: number
  isDefault: boolean
  createdAt: string
  updatedAt: string
}
export interface Tag {
  id: string
  name: string
  normalizedName: string
  createdAt: string
  updatedAt: string
}
export interface Tree {
  type: string
  text?: string
  attrs?: Record<string, unknown>
  content?: Tree[]
  marks?: { type: string; attrs?: Record<string, unknown> }[]
}
const treeSchema: z.ZodType<Tree> = z.lazy(() =>
  z.strictObject({
    type: z.string(),
    text: z.string().optional(),
    attrs: z.record(z.string(), z.unknown()).optional(),
    content: z.array(treeSchema).optional(),
    marks: z
      .array(
        z.strictObject({
          type: z.string(),
          attrs: z.record(z.string(), z.unknown()).optional(),
        }),
      )
      .optional(),
  }),
)
const inline = new Set(['text', 'hardBreak'])
const blocks = new Set([
  'paragraph',
  'heading',
  'bulletList',
  'orderedList',
  'taskList',
  'blockquote',
])
const markTypes = new Set(['bold', 'italic', 'underline', 'strike', 'link'])
const rel = 'noopener noreferrer nofollow'
export function safeLink(value: string) {
  try {
    return (
      !Array.from(value).some(
        (char) => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127,
      ) && ['https:', 'http:', 'mailto:'].includes(new URL(value).protocol)
    )
  } catch {
    return false
  }
}
function allowedKeys(attrs: Record<string, unknown>, keys: string[]) {
  return Object.keys(attrs).every((key) => keys.includes(key))
}
function safeMarks(tree: Tree) {
  return (tree.marks ?? []).every(({ type, attrs = {} }) => {
    if (!markTypes.has(type)) return false
    if (type !== 'link') return allowedKeys(attrs, [])
    return (
      allowedKeys(attrs, ['href', 'target', 'rel', 'class', 'title']) &&
      typeof attrs.href === 'string' &&
      safeLink(attrs.href) &&
      (attrs.target === undefined || attrs.target === '_blank') &&
      (attrs.rel === undefined || attrs.rel === rel) &&
      attrs.class == null &&
      (attrs.title == null || typeof attrs.title === 'string')
    )
  })
}
function safeTree(tree: Tree): boolean {
  const attrs = tree.attrs ?? {}
  const children = tree.content ?? []
  if (tree.type === 'text')
    return (
      !!tree.text &&
      !children.length &&
      allowedKeys(attrs, []) &&
      safeMarks(tree)
    )
  if (
    tree.text !== undefined ||
    ((tree.marks?.length ?? 0) && tree.type !== 'hardBreak')
  )
    return false
  if (!children.every(safeTree)) return false
  const only = (type: string) =>
    children.length > 0 && children.every((child) => child.type === type)
  switch (tree.type) {
    case 'doc':
    case 'blockquote':
      return (
        allowedKeys(attrs, []) &&
        children.length > 0 &&
        children.every((child) => blocks.has(child.type))
      )
    case 'paragraph':
      return (
        allowedKeys(attrs, []) &&
        children.every((child) => inline.has(child.type))
      )
    case 'heading':
      return (
        allowedKeys(attrs, ['level']) &&
        (attrs.level === 2 || attrs.level === 3) &&
        children.every((child) => inline.has(child.type))
      )
    case 'hardBreak':
      return allowedKeys(attrs, []) && !children.length && safeMarks(tree)
    case 'bulletList':
      return allowedKeys(attrs, []) && only('listItem')
    case 'orderedList':
      return (
        allowedKeys(attrs, ['start', 'type']) &&
        (attrs.start === undefined ||
          (typeof attrs.start === 'number' &&
            Number.isSafeInteger(attrs.start))) &&
        (attrs.type == null ||
          ['1', 'a', 'A', 'i', 'I'].includes(String(attrs.type))) &&
        only('listItem')
      )
    case 'taskList':
      return allowedKeys(attrs, []) && only('taskItem')
    case 'listItem':
      return (
        allowedKeys(attrs, []) &&
        children[0]?.type === 'paragraph' &&
        children.every((child) => blocks.has(child.type))
      )
    case 'taskItem':
      return (
        allowedKeys(attrs, ['checked']) &&
        (attrs.checked === undefined || typeof attrs.checked === 'boolean') &&
        children[0]?.type === 'paragraph' &&
        children.every((child) => blocks.has(child.type))
      )
    default:
      return false
  }
}
export const documentSchema = treeSchema.refine(
  (tree) => tree.type === 'doc' && safeTree(tree),
  'Unsupported editor content.',
)
export function plainText(tree: Tree): string {
  if (tree.type === 'hardBreak') return '\n'
  const inline = tree.type === 'paragraph' || tree.type === 'heading'
  return (
    tree.text ?? (tree.content ?? []).map(plainText).join(inline ? '' : '\n')
  )
}
export const emptyDocument = (): Tree => ({
  type: 'doc',
  content: [{ type: 'paragraph' }],
})
const fields = {
  title: z.string().trim().max(240).nullable(),
  content: documentSchema,
  categoryId: uuid.nullable(),
  tagIds: z.array(uuid).transform((ids) => [...new Set(ids)]),
  isPinned: z.boolean(),
}
const journalInput = z.object({
  ...fields,
  type: z.literal('journal'),
  activityDate: day,
  activityTime: time,
  isPinned: z.literal(false),
})
const noteInput = z.object({
  ...fields,
  type: z.literal('note'),
  activityDate: z.null(),
  activityTime: z.null(),
})
export const entryInput = z.discriminatedUnion('type', [
  journalInput,
  noteInput,
])
export const draftInput = z.discriminatedUnion('type', [
  journalInput.extend({
    activityDate: day.or(z.literal('')),
    activityTime: time.or(z.literal('')),
  }),
  noteInput,
])
export type EntryInput = z.infer<typeof entryInput>
export type Entry = EntryInput & {
  id: string
  plainText: string
  createdAt: string
  updatedAt: string
  deletedAt: string | null
  revision: string
}
export type Draft = {
  id: string
  entryId: string
  payload: EntryInput
  baseRevision: string | null
  revision: string
  updatedAt: string
}
export type Theme = 'light' | 'dark' | 'system'
export interface Snapshot {
  entries: Entry[]
  categories: Category[]
  tags: Tag[]
  drafts: Draft[]
}
export const compareJournal = (a: Entry, b: Entry) =>
  (a.activityTime ?? '').localeCompare(b.activityTime ?? '') ||
  a.createdAt.localeCompare(b.createdAt) ||
  a.id.localeCompare(b.id)

export interface Filters {
  query: string
  type: '' | 'journal' | 'note'
  categoryId: string
  tagIds: string[]
  from: string
  to: string
  pinned: boolean
}
export const emptyFilters = (): Filters => ({
  query: '',
  type: '',
  categoryId: '',
  tagIds: [],
  from: '',
  to: '',
  pinned: false,
})
const wordSegmenter = new Intl.Segmenter(undefined, { granularity: 'word' })
const searchWords = (value: string) =>
  Array.from(wordSegmenter.segment(normalize(value)))
    .filter((part) => part.isWordLike)
    .map((part) => part.segment)

export function isShortSearch(value: string) {
  return !!value.trim() && Array.from(searchWords(value).join('')).length < 2
}

function containsPhrase(field: string, words: string[]) {
  const content = searchWords(field)
  return content.some((_, start) =>
    words.every((word, offset) => content[start + offset] === word),
  )
}

export function findEntries(data: Snapshot, filters: Filters) {
  const categoryNames = new Map(
    data.categories.map((category) => [category.id, category.name]),
  )
  const tagNames = new Map(data.tags.map((tag) => [tag.id, tag.name]))
  if (isShortSearch(filters.query)) return []
  const query = searchWords(filters.query)
  return data.entries
    .filter((entry) => {
      const date = entry.activityDate ?? localDate(new Date(entry.updatedAt))
      return (
        !entry.deletedAt &&
        (!filters.type || filters.type === entry.type) &&
        (!filters.categoryId || filters.categoryId === entry.categoryId) &&
        filters.tagIds.every((id) => entry.tagIds.includes(id)) &&
        (!filters.from || filters.from <= date) &&
        (!filters.to || filters.to >= date) &&
        (!filters.pinned || (entry.type === 'note' && entry.isPinned)) &&
        (!query.length ||
          [
            entry.title,
            entry.plainText,
            categoryNames.get(entry.categoryId ?? ''),
            ...entry.tagIds.map((id) => tagNames.get(id)),
          ].some((field) => field != null && containsPhrase(field, query)))
      )
    })
    .sort(
      (a, b) =>
        b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id),
    )
}
