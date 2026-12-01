import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import App from '../../src/App.vue'

it('renders the application identity in a main landmark', () => {
  const app = mount(App)
  try {
    expect(app.get('main h1').text()).toBe('MySpace')
    expect(app.get('main p').text()).toBe('Your life. Your space.')
  } finally {
    app.unmount()
  }
})
