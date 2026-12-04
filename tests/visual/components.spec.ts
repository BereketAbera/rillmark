import { test, expect } from '@playwright/test'
// Baselines are produced/reviewed in the same pinned Linux amd64 image used by CI.
for(const preset of ['fieldnotes','studio','play']) for(const mode of ['light','dark']) {
  test(`${preset} ${mode} component contracts`,async({page})=>{
    await page.goto('/tests/fixtures/release.html')
    await page.evaluate(({preset,mode})=>{document.documentElement.dataset.rillmarkPreset=preset;document.documentElement.dataset.rillmarkMode=mode},{preset,mode})
    await page.evaluate(()=>document.fonts.ready)
    await expect(page.getByTestId('release-surface')).toHaveScreenshot(`controls-${preset}-${mode}.png`)
  })
}
test('mobile RTL controls and portalled overlay',async({page})=>{
  await page.setViewportSize({width:390,height:844});await page.goto('/tests/fixtures/release.html')
  await page.getByRole('button',{name:'Toggle direction'}).click();await page.evaluate(()=>document.fonts.ready)
  await expect(page.getByTestId('release-surface')).toHaveScreenshot('controls-mobile-rtl.png')
  await page.getByRole('button',{name:'Open project panel'}).click()
  await expect(page.getByRole('dialog',{name:'Project panel'})).toHaveScreenshot('sheet-mobile-rtl.png')
})
for(const preset of ['fieldnotes','studio','play']) for(const mode of ['light','dark']) {
  test(`${preset} ${mode} project dashboard`,async({page})=>{
    await page.setViewportSize({width:1440,height:1100});await page.goto('/tests/fixtures/dashboard.html')
    await page.evaluate(({preset,mode})=>{document.documentElement.dataset.rillmarkPreset=preset;document.documentElement.dataset.rillmarkMode=mode},{preset,mode})
    await page.evaluate(()=>document.fonts.ready)
    await expect(page).toHaveScreenshot(`dashboard-${preset}-${mode}.png`,{fullPage:true})
  })
}
test('mobile project dashboard and navigation',async({page})=>{
  await page.setViewportSize({width:390,height:844});await page.goto('/tests/fixtures/dashboard.html');await page.evaluate(()=>document.fonts.ready)
  await expect(page).toHaveScreenshot('dashboard-mobile.png',{fullPage:true})
  await page.getByRole('button',{name:'Open workspace navigation'}).click()
  await expect(page.getByRole('dialog')).toHaveScreenshot('dashboard-navigation-mobile.png')
})
