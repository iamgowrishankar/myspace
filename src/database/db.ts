import { Dexie, type EntityTable } from 'dexie'
import {
  iconNames,
  type Category,
  type Draft,
  type Entry,
  type Tag,
} from '../domain'

export type Setting = { key: string; value: string | number; updatedAt: string }
export type Attachment = {
  id: string
  entryId: string
  fileName: string
  mimeType: string
  size: number
  blob: Blob
  width: number
  height: number
  createdAt: string
}

const defaults = [
  ['Food', '#F9EBD4'],
  ['Fitness', '#DFEBDD'],
  ['Work', '#DFE8F8'],
  ['Personal', '#EADFF3'],
  ['Learning', '#DDECEE'],
  ['Expenses', '#F4E1E1'],
  ['Travel', '#E0E8F2'],
  ['Thoughts', '#F5EDCE'],
  ['Other', '#EAEAEA'],
] as const

export class MySpaceDatabase extends Dexie {
  entries!: EntityTable<Entry, 'id'>
  categories!: EntityTable<Category, 'id'>
  tags!: EntityTable<Tag, 'id'>
  drafts!: EntityTable<Draft, 'id'>
  attachments!: EntityTable<Attachment, 'id'>
  settings!: EntityTable<Setting, 'key'>

  constructor(name = 'myspace') {
    super(name)
    this.version(1).stores({
      entries:
        'id,type,activityDate,categoryId,*tagIds,updatedAt,[type+activityDate]',
      categories: 'id,sortOrder',
      tags: 'id,&normalizedName',
      drafts: 'id,&entryId',
      attachments: 'id,entryId',
      settings: 'key',
    })
    this.on('versionchange', () => this.close())
  }

  async initialize() {
    await this.open()
    await this.transaction('rw', this.settings, this.categories, async () => {
      if (await this.settings.get('initializationVersion')) return
      const updatedAt = new Date().toISOString()
      await this.categories.bulkAdd(
        defaults.map(([name, color], sortOrder) => ({
          id: crypto.randomUUID(),
          name,
          color,
          icon: iconNames[sortOrder] ?? 'Ellipsis',
          sortOrder,
          isDefault: true,
          createdAt: updatedAt,
          updatedAt,
        })),
      )
      await this.settings.add({
        key: 'initializationVersion',
        value: 1,
        updatedAt,
      })
    })
  }
}
