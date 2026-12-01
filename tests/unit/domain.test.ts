import { expect, it } from 'vitest'
import {
  documentSchema,
  localDate,
  normalize,
  parseDate,
  plainText,
  safeLink,
  shiftDay,
  type Tree,
} from '../../src/domain'

it('validates local calendar dates and leap-year boundaries', () => {
  const date = parseDate('2024-02-29')
  expect(date && localDate(shiftDay(date, 1))).toBe('2024-03-01')
  expect(parseDate('2025-02-29')).toBeUndefined()
  expect(parseDate('0000-01-01')).toBeUndefined()
  expect(parseDate('2024-04-31')).toBeUndefined()
})
it('normalizes Unicode and preserves text across marks and blocks', () => {
  const document: Tree = {
    type: 'doc',
    content: [
      {
        type: 'paragraph',
        content: [
          { type: 'text', text: 'தமிழ் ', marks: [{ type: 'bold' }] },
          { type: 'text', text: 'Hello' },
        ],
      },
      {
        type: 'heading',
        attrs: { level: 2 },
        content: [{ type: 'text', text: 'Next' }],
      },
    ],
  }
  expect(documentSchema.parse(document)).toEqual(document)
  expect(plainText(document)).toBe('தமிழ் Hello\nNext')
  expect(normalize(' ＦＯＯＤ ')).toBe('food')
})
it('rejects unknown nodes, attributes and unsafe links before rendering', () => {
  const wrap = (child: Tree) => ({
    type: 'doc',
    content: [{ type: 'paragraph', content: [child] }],
  })
  expect(
    documentSchema.safeParse(
      wrap({ type: 'image', attrs: { src: 'https://example.org/image' } }),
    ).success,
  ).toBe(false)
  expect(
    documentSchema.safeParse(
      wrap({
        type: 'text',
        text: 'link',
        marks: [{ type: 'link', attrs: { href: 'javascript:void(0)' } }],
      }),
    ).success,
  ).toBe(false)
  expect(
    documentSchema.safeParse(
      wrap({
        type: 'text',
        text: 'link',
        marks: [
          {
            type: 'link',
            attrs: { href: 'https://example.org', style: 'display:none' },
          },
        ],
      }),
    ).success,
  ).toBe(false)
  expect(safeLink('https://example.org')).toBe(true)
})
