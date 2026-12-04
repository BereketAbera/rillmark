import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

async function signIn(page: import('@playwright/test').Page) {
  await page.goto('/')
  await page.getByLabel('Workspace password').fill('only-for-tests-password')
  await page.getByRole('button', { name: 'Open workbench' }).click()
  await expect(page.getByRole('heading', { name: /From a thought/ })).toBeVisible()
}

test('illustrated states guide chat, tools and source search without sending a prompt', async ({ page }, testInfo) => {
  await signIn(page)
  const assistant = page.getByRole('button', { name: 'Assistant', exact: true })
  const sources = page.getByRole('button', { name: /^Sources/ })
  const tools = page.getByRole('button', { name: /^Tools/ })
  for (const width of [1440, 320]) {
    await page.setViewportSize({ width, height: 1000 })
    for (const [name, button, heading] of [
      ['chat', assistant, /From a thought/],
      ['tools', tools, 'No tool calls yet.'],
      ['sources', sources, 'A good answer starts with a source.'],
    ] as const) {
      await button.click()
      await expect(page.getByRole('heading', { name: heading })).toBeVisible()
      const images = page.locator('.chat-panel .art-light:visible')
      await expect(images).toHaveCount(1)
      if (name === 'chat') expect(await page.locator('.transcript').evaluate(el => el.scrollTop)).toBe(0)
      await expect.poll(() => images.evaluateAll(elements => elements.every(el => (el as HTMLImageElement).complete && (el as HTMLImageElement).naturalWidth === 640))).toBe(true)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([])
      await page.screenshot({ path: testInfo.outputPath(`${name}-${width}.png`), fullPage: true })
    }
  }
  await tools.click()
  await page.getByRole('button', { name: 'Prepare a screen request' }).click()
  const composer = page.getByRole('textbox', { name: 'Message', exact: true })
  await expect(composer).toBeFocused()
  await expect(composer).toHaveValue('Build a workspace settings screen with email and notification preferences.')
  await expect(page.locator('[data-slot="tool-call"]')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: /From a thought/ })).toBeVisible()
  await page.getByRole('button', { name: 'Explore the sources', exact: true }).click()
  await page.getByLabel('Search documentation').fill('zzqxvplmokn')
  await page.getByRole('button', { name: 'Search', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'No matching passages.' })).toBeVisible()
  await expect(page.getByRole('status').filter({ hasText: '0 passages' })).toBeVisible()
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([])
  await page.screenshot({ path: testInfo.outputPath('no-matches-320.png'), fullPage: true })
  // The error is deliberately injected; retry uses the real indexed database.
  await page.route('**/eve/v1/workbench/search', route => route.fulfill({ status: 503, json: { error: 'Reference search is temporarily unavailable.' } }), { times: 1 })
  await page.getByRole('button', { name: 'Combobox keyboard', exact: true }).click()
  await expect(page.getByRole('alert')).toContainText('Reference search is temporarily unavailable.')
  await expect(page.getByRole('heading', { name: 'No matching passages.' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Retry search' }).click()
  await expect(page.locator('.source-results button').first()).toBeVisible()
  await page.locator('.source-results button').first().click()
  await expect(page.getByRole('dialog')).toContainText('Combobox')
  await page.keyboard.press('Escape')
  await assistant.click()
  await expect(composer).toHaveValue('Build a workspace settings screen with email and notification preferences.')
  await sources.click()
  await expect(page.getByLabel('Search documentation')).toHaveValue('Combobox keyboard')
  await expect(page.locator('.source-results button').first()).toBeVisible()
})

test('Explore mode and an empty reference index offer working alternatives', async ({ page }) => {
  // Explicit UI fixture: model access and the source index are unavailable.
  await page.route('**/eve/v1/workbench/status', async route => {
    const response = await route.fetch()
    const status = await response.json()
    await route.fulfill({ json: { ...status, configured: false, provider: 'openrouter', models: status.models?.map((model: object) => ({ ...model, available: false })), sources: { count: 0, embedded: 0 } } })
  })
  await signIn(page)
  await page.setViewportSize({ width: 320, height: 900 })
  await expect(page.getByRole('textbox', { name: 'Message', exact: true })).toBeDisabled()
  await expect(page.locator('.suggestions')).toHaveCount(0)
  await page.getByRole('button', { name: /^Tools/ }).click()
  await expect(page.getByRole('heading', { name: 'No tool calls yet.' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Prepare a screen request' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Explore the sources', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Your reference shelf is empty.' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Read Rillmark documentation' })).toHaveAttribute('href', 'https://rillmark.vercel.app/#/docs/getting-started')
  await expect(page.getByLabel('Search documentation')).toHaveCount(0)
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.getByRole('button', { name: 'Settings', exact: true }).click()
  await expect(page.getByText('Revision 1', { exact: true }).first()).toBeVisible()
  await expect(page.frameLocator('iframe').getByRole('heading', { name: 'Workspace settings' })).toBeVisible()
})

test('an empty retrieval tool result offers source search instead of blank evidence', async ({ page }) => {
  await signIn(page)
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Build a screen with unmatched references')
  await page.getByRole('button', { name: 'Send', exact: true }).click()
  await expect(page.getByText('Fixture response: a draft was created without matching reference passages.', { exact: false })).toBeVisible()
  await page.getByRole('button', { name: /^Tools/ }).click()
  const retrieval = page.locator('[data-slot="tool-call"]').filter({ hasText: 'search_guidance' })
  await retrieval.locator(':scope > summary').click()
  await expect(page.getByRole('heading', { name: 'No supporting passages.' })).toBeVisible()
  await retrieval.locator('.tool-input summary').click()
  await expect(retrieval.locator('.tool-input pre')).toContainText('zzqxvplmokn')
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([])
  await page.getByRole('button', { name: 'Search the sources', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'A good answer starts with a source.' })).toBeVisible()
  await page.getByRole('button', { name: 'Field label', exact: true }).click()
  await expect(page.locator('.source-results button').first()).toBeVisible()
})
