import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import CategoryChip from '../../src/components/CategoryChip.vue'

it('labels a category in text in addition to its visual indicator', () => {
  const app = mount(CategoryChip, {
    props: {
      category: {
        id: 'test',
        name: 'Food',
        icon: 'Utensils',
        color: '#f9ebd4',
        sortOrder: 0,
        isDefault: true,
        createdAt: '',
        updatedAt: '',
      },
    },
  })
  try {
    expect(app.text()).toBe('Food')
    expect(app.get('.dot').attributes('aria-hidden')).toBe('true')
  } finally {
    app.unmount()
  }
})
