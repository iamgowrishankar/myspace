import { expect, test, type Page } from '@playwright/test'

async function writeJournal(
  page: Page,
  title: string,
  time: string,
  category: string,
) {
  await page.getByRole('link', { name: 'Add entry' }).click()
  await page.getByRole('textbox', { name: 'Title', exact: true }).fill(title)
  await page
    .getByRole('textbox', { name: 'Content' })
    .fill('தமிழ் activity for ' + title)
  await page.getByLabel('Activity time').fill(time)
  await page
    .getByRole('combobox', { name: 'Category', exact: true })
    .selectOption({ label: category })
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(
    page.getByRole('link', { name: title, exact: true }),
  ).toBeVisible()
}

test('journals survive reload, sort by activity time and appear in calendar and combined search', async ({
  page,
}) => {
  await page.goto('/')
  await expect(page).toHaveTitle('MySpace')
  await expect(
    page.getByRole('heading', { name: 'Daily journal' }),
  ).toBeVisible()
  await page.getByRole('link', { name: 'View journal' }).click()
  await page.getByLabel('Jump to date').fill('2024-02-29')
  await writeJournal(page, 'Office', '16:30', 'Work')
  await writeJournal(page, 'Breakfast', '08:30', 'Food')
  await expect(page.locator('article h3')).toHaveText(['Breakfast', 'Office'])
  await page.reload()
  await expect(page.locator('article h3')).toHaveText(['Breakfast', 'Office'])
  await page.getByLabel('Filter by category').selectOption({ label: 'Food' })
  await expect(page.locator('article h3')).toHaveText(['Breakfast'])
  await page.getByRole('link', { name: 'Calendar', exact: true }).click()
  await page.getByLabel('Month and year').fill('2024-02')
  await page
    .getByRole('button', { name: /February 29, 2024, activities:/ })
    .click()
  await expect(page.locator('article')).toHaveCount(2)
  await page.getByRole('link', { name: 'Search', exact: true }).click()
  await page.getByRole('searchbox', { name: 'Search' }).fill('தமிழ்')
  await page
    .getByRole('combobox', { name: 'Category', exact: true })
    .selectOption({ label: 'Work' })
  await page.getByLabel('From date').fill('2024-02-29')
  await page.getByLabel('To date').fill('2024-02-29')
  await expect(page.locator('article h3')).toHaveText(['Office'])
  await page.getByRole('button', { name: 'Move to trash' }).click()
  await page.getByRole('button', { name: 'Confirm move' }).click()
  await expect(page.getByText('No matching entries.')).toBeVisible()
})

test('recovers a formatted draft, saves a tagged note, pins it and duplicates it', async ({
  page,
}) => {
  await page.goto('/#/notes')
  await page.getByRole('link', { name: 'New note' }).click()
  await page
    .getByRole('textbox', { name: 'Title', exact: true })
    .fill('Workout plan')
  const content = page.getByRole('textbox', { name: 'Content' })
  await content.click()
  await page.getByRole('button', { name: 'Bold', exact: true }).click()
  await page.keyboard.type('Warm up')
  await page
    .getByRole('searchbox', { name: 'Find or create a tag' })
    .fill('Training')
  await page.getByRole('button', { name: 'Add tag' }).click()
  await expect(
    page.getByRole('button', { name: 'Remove tag Training' }),
  ).toBeVisible()
  await expect(page.getByText('Draft saved on this device.')).toBeVisible()
  await page.reload()
  await expect(page.getByText('Recovered an unfinished draft.')).toBeVisible()
  await expect(page.locator('.tiptap strong')).toHaveText('Warm up')
  await page.getByRole('link', { name: 'Back', exact: true }).click()
  await expect(
    page.getByRole('heading', { name: 'View notes', exact: true }),
  ).toBeVisible()
  await expect(page.locator('article')).toHaveCount(0)
  await page.getByRole('link', { name: 'Settings', exact: true }).click()
  await page.getByRole('link', { name: 'Drafts' }).click()
  await expect(
    page.getByRole('heading', { name: 'Drafts', exact: true }),
  ).toBeVisible()
  await page.reload()
  await page.getByRole('link', { name: 'Resume' }).click()
  await expect(page.locator('.tiptap strong')).toHaveText('Warm up')
  await expect(
    page.getByRole('button', { name: 'Remove tag Training' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await page.getByRole('button', { name: 'Pin', exact: true }).click()
  await expect(
    page.getByRole('heading', { name: 'Pinned notes' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Duplicate' }).click()
  await expect(page.getByRole('heading', { name: 'Edit note' })).toBeVisible()
  await expect(page.locator('.tiptap strong')).toHaveText('Warm up')
  await page.getByRole('link', { name: 'Back', exact: true }).click()
  await expect(page.locator('article h3')).toHaveText([
    'Workout plan',
    'Workout plan',
  ])
})

test('supports mobile navigation and persists appearance', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.locator('body')).toHaveCSS(
    'background-color',
    'rgb(245, 245, 240)',
  )
  await page.getByRole('link', { name: 'Settings', exact: true }).click()
  await page.getByLabel('Theme').selectOption('dark')
  await expect(page.locator('body')).toHaveCSS(
    'background-color',
    'rgb(21, 28, 24)',
  )
  await page.reload()
  await expect(page.getByLabel('Theme')).toHaveValue('dark')
  await page.getByLabel('Theme').selectOption('system')
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.emulateMedia({ colorScheme: 'light' })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page
    .getByRole('navigation', { name: 'Primary' })
    .getByRole('link', { name: 'Today' })
    .click()
  await expect(
    page.getByRole('heading', { name: 'Daily journal' }),
  ).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  )
})

test('preserves the saved note and rejects edits from a stale Chrome tab', async ({
  page,
  context,
}) => {
  await page.goto('/#/notes')
  await page.getByRole('link', { name: 'New note' }).click()
  await page
    .getByRole('textbox', { name: 'Title', exact: true })
    .fill('Original note')
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await page.getByRole('link', { name: 'Original note', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Edit note' })).toBeVisible()
  const other = await context.newPage()
  await other.goto(page.url())
  await expect(
    other.getByRole('textbox', { name: 'Title', exact: true }),
  ).toHaveValue('Original note')
  await page
    .getByRole('textbox', { name: 'Title', exact: true })
    .fill('First tab draft')
  await expect(page.getByText('Draft saved on this device.')).toBeVisible()
  await other
    .getByRole('textbox', { name: 'Title', exact: true })
    .fill('Stale edit')
  await expect(
    other.getByText(/Draft saving failed.*another tab/),
  ).toBeVisible()
  await expect(
    other.getByRole('button', { name: 'Save', exact: true }),
  ).toBeDisabled()
  await other.reload()
  await expect(
    other.getByRole('textbox', { name: 'Title', exact: true }),
  ).toHaveValue('First tab draft')
  await page.getByRole('link', { name: 'Back', exact: true }).click()
  await expect(
    page.getByRole('link', { name: 'Original note', exact: true }),
  ).toBeVisible()
  await page.getByRole('link', { name: 'Settings', exact: true }).click()
  await page.getByRole('link', { name: 'Drafts', exact: true }).click()
  await page.getByRole('button', { name: 'Discard', exact: true }).click()
  await page.getByRole('button', { name: 'Discard draft', exact: true }).click()
  await expect(page.getByText('No unfinished drafts.')).toBeVisible()
})

test('manages category and tag labels from Settings', async ({ page }) => {
  await page.goto('/#/settings/categories')
  await page.getByRole('textbox', { name: 'Name', exact: true }).fill('Cycling')
  await page.getByRole('button', { name: 'Save category' }).click()
  await page.getByRole('button', { name: 'Move Cycling up' }).click()
  await expect(page.locator('main li').nth(8)).toContainText('Cycling')
  await page.getByRole('button', { name: 'Edit Cycling' }).click()
  await page.getByRole('textbox', { name: 'Name', exact: true }).fill('Biking')
  await page.getByRole('button', { name: 'Save category' }).click()
  const row = page.getByRole('listitem').filter({ hasText: 'Biking' })
  await row.getByRole('button', { name: 'Delete', exact: true }).click()
  await page.getByRole('button', { name: 'Delete category' }).click()
  await expect(row).toHaveCount(0)
  await page
    .getByRole('main')
    .getByRole('link', { name: 'Settings', exact: true })
    .click()
  await page.getByRole('link', { name: 'Tags', exact: true }).click()
  for (const name of ['Training', 'Fitness']) {
    await page.getByRole('textbox', { name: 'Name', exact: true }).fill(name)
    await page.getByRole('button', { name: 'Save tag' }).click()
    await expect(
      page.getByRole('button', { name: 'Rename ' + name }),
    ).toBeVisible()
  }
  await page.getByRole('button', { name: 'Rename Training' }).click()
  await page
    .getByRole('combobox', { name: 'Merge into' })
    .selectOption({ label: 'Fitness' })
  await page.getByRole('button', { name: 'Merge tags' }).click()
  await page.getByRole('button', { name: 'Confirm merge' }).click()
  await expect(
    page.getByRole('button', { name: 'Rename Training' }),
  ).toHaveCount(0)
  await expect(
    page.getByRole('button', { name: 'Rename Fitness' }),
  ).toBeVisible()
})

test('shows journal entries and notes together on the calendar and aligns tag controls', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#/notes')
  await expect(
    page.getByRole('link', { name: 'View notes', exact: true }),
  ).toBeVisible()
  await expect(
    page
      .getByRole('navigation', { name: 'Primary' })
      .getByRole('link', { name: 'Search', exact: true }),
  ).toBeVisible()
  await expect(
    page.getByRole('link', { name: 'Search', exact: true }),
  ).toHaveCount(1)
  await page.getByRole('link', { name: 'New note' }).click()
  const tag = page.getByRole('searchbox', { name: 'Find or create a tag' })
  const add = page.getByRole('button', { name: 'Add tag' })
  await expect(tag).toBeVisible()
  const inputBox = await tag.boundingBox()
  const buttonBox = await add.boundingBox()
  expect(
    inputBox &&
      buttonBox &&
      Math.abs(inputBox.y + inputBox.height - buttonBox.y - buttonBox.height),
  ).toBeLessThan(1)
  await page
    .getByRole('textbox', { name: 'Title', exact: true })
    .fill('Calendar note')
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'View notes' })).toBeVisible()
  await page
    .getByRole('navigation', { name: 'Primary' })
    .getByRole('link', { name: 'Today' })
    .click()
  await writeJournal(page, 'Calendar entry', '12:00', 'Work')
  await page.getByRole('link', { name: 'Calendar', exact: true }).click()
  await expect(page.locator('article h3')).toHaveText([
    'Calendar entry',
    'Calendar note',
  ])
  await page
    .getByRole('combobox', { name: 'Filter by category' })
    .selectOption({ label: 'Work' })
  await expect(page.locator('article h3')).toHaveText(['Calendar entry'])
  await page
    .getByRole('button', { name: /no activities/ })
    .first()
    .click()
  await expect(page.locator('article')).toHaveCount(0)
})

test('search matches whole words and phrases and success notices dismiss themselves', async ({
  page,
}) => {
  await page.goto('/#/notes')
  await page.getByRole('link', { name: 'New note' }).click()
  await page
    .getByRole('textbox', { name: 'Title', exact: true })
    .fill('Gym log')
  await page
    .getByRole('textbox', { name: 'Content' })
    .fill('Hi today is my first day at gym')
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  const notice = page.getByText('Note saved.', { exact: false })
  await expect(notice).toBeVisible()
  await expect(notice).toBeHidden({ timeout: 4500 })

  await page.getByRole('link', { name: 'Search', exact: true }).click()
  await expect(page.getByRole('combobox', { name: 'Entry type' })).toHaveValue(
    '',
  )
  const search = page.getByRole('searchbox', { name: 'Search' })
  await search.fill('a')
  await expect(
    page.getByText('Enter at least two characters to search.'),
  ).toBeVisible()
  for (const word of ['aa', 'dd', 'da', 'first gym']) {
    await search.fill(word)
    await expect(page.getByText('No matching entries.')).toBeVisible()
    await expect(page.locator('article')).toHaveCount(0)
  }
  for (const phrase of [
    'MY',
    'day',
    'first day',
    'Hi today is my first day at gym',
  ]) {
    await search.fill(phrase)
    await expect(
      page.getByRole('link', { name: 'Gym log', exact: true }),
    ).toBeVisible()
  }
})
