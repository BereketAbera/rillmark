import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import fs from 'node:fs/promises'

test('illustrations follow the selected theme, reflow and download editable assets', async ({ page }, testInfo) => {
  test.setTimeout(90_000)
  await page.goto('/#/illustrations')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Collected currents.')
  await expect(page.locator('.illustration-card')).toHaveCount(4)
  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    for (const preset of ['fieldnotes', 'studio', 'play']) {
      await page.getByLabel('Visual preset').selectOption(preset)
      for (const mode of ['light', 'dark']) {
        const toggle = page.getByRole('button', { name: `Switch to ${mode} theme` })
        if (await toggle.count()) await toggle.click()
        const images = page.locator(`.illustration-card .brand-art-${mode === 'light' ? 'day' : 'night'}`)
        for (const image of await images.all()) {
          await image.scrollIntoViewIfNeeded()
          await expect(image).toBeVisible()
        }
        await expect.poll(() => images.evaluateAll(elements => elements.every(el => (el as HTMLImageElement).complete && (el as HTMLImageElement).naturalWidth === 640))).toBe(true)
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
        expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations).toEqual([])
        if (preset === 'fieldnotes') await page.screenshot({ path: testInfo.outputPath(`gallery-${mode}-${width}.png`), fullPage: true })
      }
    }
  }
  const masterDownload = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Download A studio in flow, light SVG', exact: true }).click()
  const master = await masterDownload
  expect(master.suggestedFilename()).toBe('illustration-river-studio.svg')
  const source = await fs.readFile((await master.path())!, 'utf8')
  expect(source).toContain('inkscape:groupmode="layer"')
  expect(source).not.toMatch(/<(?:image|script|foreignObject)\b/)
  const bundleDownload = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Download the collection', exact: true }).click()
  const bundle = await bundleDownload
  expect(bundle.suggestedFilename()).toBe('rillmark-illustrations.zip')
  const data = await fs.readFile((await bundle.path())!)
  expect(data.subarray(0, 2).toString()).toBe('PK')
})
