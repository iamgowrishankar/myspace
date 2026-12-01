import { expect, it } from 'vitest'
import { appName, appTagline } from '../../src/identity'

it('defines the approved product name and tagline', () => {
  expect(appName).toBe('MySpace')
  expect(appTagline).toBe('Your life. Your space.')
})
