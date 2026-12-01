import { expect, test } from '@playwright/test'

test('loads the production application', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle('MySpace')
  await expect(
    page.getByRole('main').getByRole('heading', { name: 'MySpace' }),
  ).toBeVisible()
  await expect(page.locator('body')).toHaveCSS(
    'background-color',
    'rgb(245, 245, 240)',
  )
})

test('includes the dark design tokens in the production stylesheet', async ({
  page,
}) => {
  await page.goto('/')
  await page
    .locator('html')
    .evaluate((root) => root.setAttribute('data-theme', 'dark'))
  await expect(page.locator('body')).toHaveCSS(
    'background-color',
    'rgb(21, 28, 24)',
  )
})
