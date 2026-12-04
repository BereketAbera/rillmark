import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.skip(Boolean(process.env.RILLMARK_SITE_URL),'Release fixtures run against the local build sources.')
test.beforeEach(async({page})=>{await page.goto('/tests/fixtures/release.html')})

test('native form values, reset, keyboard selection and labels survive across engines',async({page})=>{
  await page.getByText('Workspace name',{exact:true}).click()
  await expect(page.getByRole('textbox',{name:'Workspace name'})).toBeFocused()
  await page.getByRole('textbox',{name:'Workspace name'}).fill('Field studio')
  const lead=page.getByRole('combobox',{name:'Project lead'})
  await lead.fill('Maya');await lead.press('Enter')
  await page.getByRole('spinbutton',{name:'Team seats'}).press('ArrowUp')
  await page.getByRole('button',{name:'Save settings'}).click()
  await expect(page.getByLabel('Saved values')).toContainText('"lead":"maya"')
  await expect(page.getByLabel('Saved values')).toContainText('"seats":"5"')
  await page.getByRole('button',{name:'Reset settings'}).click()
  await expect(lead).toHaveValue('Ada Okafor')
  await expect(page.getByRole('textbox',{name:'Workspace name'})).toHaveValue('Estuary')
})

test('modal focus, Escape and focus return are consistent across engines',async({page})=>{
  const trigger=page.getByRole('button',{name:'Review workspace'})
  await trigger.click()
  const dialog=page.getByRole('dialog',{name:'Review workspace'})
  await expect(page.getByRole('textbox',{name:'Review name'})).toBeFocused()
  for(let n=0;n<4;n++){await page.keyboard.press('Tab');expect(await dialog.evaluate(el=>el.contains(document.activeElement))).toBe(true)}
  await dialog.evaluate(element=>Promise.all(element.getAnimations().map(animation=>animation.finished)))
  expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()).violations).toEqual([])
  await page.keyboard.press('Escape');await expect(trigger).toBeFocused()
})

test('RTL arrows and logical sheet placement follow the document direction',async({page})=>{
  await page.getByRole('button',{name:'Toggle direction'}).click()
  const overview=page.getByRole('tab',{name:'Overview'})
  await overview.focus();await overview.press('ArrowLeft')
  await expect(page.getByRole('tab',{name:'Activity'})).toBeFocused()
  await page.getByRole('button',{name:'Open project panel'}).click()
  const box=await page.getByRole('dialog',{name:'Project panel'}).boundingBox()
  expect(box!.x).toBeGreaterThan(700)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button',{name:'Open project panel'})).toBeFocused()
})

test('mobile reflow, reduced motion and automated accessibility',async({page})=>{
  const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message))
  await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'})
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()).violations).toEqual([])
  expect(errors).toEqual([])
})
