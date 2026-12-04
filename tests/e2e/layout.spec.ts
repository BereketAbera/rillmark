import { test, expect } from '@playwright/test'
import catalog from '../../src/generated/catalog.json' with { type: 'json' }

test.beforeEach(async ({page}) => { await page.emulateMedia({reducedMotion:'reduce'}) })

for (const direction of ['ltr','rtl']) {
 test(`long identifiers reflow inside narrow containers in ${direction}`, async ({page}) => {
  test.skip(Boolean(process.env.RILLMARK_SITE_URL), 'Local consumer fixture.')
  for (const width of [320,1440]) {
   await page.setViewportSize({width,height:900})
   await page.goto(`/tests/fixtures/layout.html?dir=${direction}`)
   await expect(page.getByRole('heading',{name:'Responsive component contracts'})).toBeVisible()
   const overflow = await page.locator('[data-surface]').evaluateAll(elements => elements.filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.parentElement?.getAttribute('data-case')))
   expect(overflow).toEqual([])
   const tops=await page.locator('[data-case="Field alignment"] input').evaluateAll(elements=>elements.map(el=>el.getBoundingClientRect().top))
   expect(Math.abs(tops[0]-tops[1])).toBeLessThan(1)
   const pagination=page.getByRole('navigation',{name:'Pagination'})
   const previous=await pagination.getByRole('button',{name:'Previous',exact:true}).boundingBox()
   const next=await pagination.getByRole('button',{name:'Next',exact:true}).boundingBox()
   expect(Math.abs(previous!.y-next!.y)).toBeLessThan(1)
   await pagination.getByRole('button',{name:'Next',exact:true}).click()
   await expect(pagination).toContainText('Page 3 of 8')
  }
 })
}

test('RTL confirmation stays centered, wraps content and returns focus',async({page})=>{
 test.skip(Boolean(process.env.RILLMARK_SITE_URL), 'Local consumer fixture.')
 await page.setViewportSize({width:320,height:480})
 await page.goto('/tests/fixtures/layout.html?dir=rtl')
 const trigger=page.getByRole('button',{name:'Open confirmation'})
 await trigger.click()
 const dialog=page.getByRole('alertdialog')
 await expect(dialog).toHaveAttribute('dir','rtl')
 const bounds=await dialog.boundingBox()
 expect(bounds!.x).toBeGreaterThanOrEqual(15)
 expect(bounds!.x+bounds!.width).toBeLessThanOrEqual(305)
 expect(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true)
 await expect(page.getByRole('button',{name:'Keep working'})).toBeFocused()
 await page.keyboard.press('Escape')
 await expect(trigger).toBeFocused()
})

test('AppShell follows its container and releases its modal when that container expands',async({page})=>{
 await page.goto('/#/components/app-shell')
 await page.getByRole('button',{name:'Mobile',exact:true}).click()
 const shell=page.locator('[data-slot="app-shell"]')
 const open=shell.getByRole('button',{name:'Open workspace navigation'})
 await expect(open).toBeVisible()
 expect(await shell.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true)
 await open.click()
 await expect(page.getByRole('dialog')).toBeVisible()
 await page.locator('.demo-stage-mobile').evaluate(el=>el.classList.remove('demo-stage-mobile'))
 await expect(page.getByRole('dialog')).toHaveCount(0)
 await expect(shell.getByRole('button',{name:'Collapse sidebar'})).toBeVisible()
 await expect(shell.locator('[tabindex="-1"]')).toBeFocused()
})

test('mobile navigation dropdown fits its preview and its final link remains reachable',async({page})=>{
 await page.setViewportSize({width:320,height:640})
 await page.goto('/#/components/navigation-menu')
 await page.getByRole('button',{name:'Explore components'}).click()
 const viewport=page.locator('[data-slot="navigation-menu-viewport"]')
 await expect(viewport).toBeVisible()
 const bounds=await viewport.boundingBox()
 expect(bounds!.x).toBeGreaterThanOrEqual(0)
 expect(bounds!.x+bounds!.width).toBeLessThanOrEqual(320)
 const target=page.getByRole('link',{name:/Focused tasks Dialogs with a clear way back/})
 await target.scrollIntoViewIfNeeded()
 expect(await target.evaluate(el=>{const box=el.getBoundingClientRect();return el.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2))})).toBe(true)
 await target.click()
 await expect(page.getByRole('heading',{level:1})).toHaveText('Dialog')
})

test('combobox options stay scrollable in a short mobile viewport',async({page})=>{
 test.skip(Boolean(process.env.RILLMARK_SITE_URL), 'Local consumer fixture.')
 await page.setViewportSize({width:320,height:240})
 await page.goto('/tests/fixtures/layout.html')
 const input=page.getByRole('combobox',{name:'Research project'})
 await input.click()
 const options=page.getByRole('listbox')
 await expect(options).toBeVisible()
 await expect.poll(async()=>options.evaluate(el=>{const b=el.getBoundingClientRect();return b.y>=0&&b.bottom<=innerHeight+1&&el.scrollHeight>el.clientHeight})).toBe(true)
 await input.press('ArrowUp')
 await input.press('Enter')
 await expect(input).toHaveValue('Research project 20')
})

test('dashboard metrics fit the available content width without splitting amounts',async({page})=>{
 await page.goto('/#/blocks/project-dashboard')
 const amount=page.getByText('$212,450',{exact:true})
 for(const width of [320,390,768,1024,1280,1440]) {
  await page.setViewportSize({width,height:900})
  await expect(amount).toBeVisible()
  await expect.poll(()=>amount.evaluate(el=>el.getBoundingClientRect().height<=parseFloat(getComputedStyle(el).lineHeight)+1)).toBe(true)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
 }
})

test('all component demos fit a 320px viewport in both directions',async({page,browserName})=>{
 test.skip(browserName!=='chromium','The catalog sweep runs once; focused regressions run in all engines.')
 test.setTimeout(120_000)
 await page.setViewportSize({width:320,height:844})
 const failures:unknown[]=[]
 for(const dir of ['ltr','rtl']) for(const item of catalog) {
  await page.goto(`/#/components/${item.name}`)
  await expect(page.getByRole('heading',{level:1})).toHaveText(item.title)
  await expect(page.locator('.demo-stage')).not.toContainText('Loading example…')
  await page.evaluate(async direction=>{document.documentElement.dir=direction;await document.fonts.ready;await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))},dir)
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
  if(overflow>1)failures.push({name:item.name,dir,overflow})
 }
 expect(failures).toEqual([])
})
