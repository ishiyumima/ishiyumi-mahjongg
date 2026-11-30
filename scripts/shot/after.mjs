import { chromium } from '/w/node_modules/playwright/index.mjs'
const b = await chromium.launch(), errs = []
const p = await b.newPage({ viewport: { width: 1280, height: 800 } })
p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
await p.goto(process.argv[2]); await p.evaluate(() => localStorage.setItem('ishiyumi.consent', 'no')); await p.reload(); await p.waitForTimeout(400)
console.log('titles:', (await p.locator('.card strong').allInnerTexts()).join(', '))
for (const id of ['suiro', 'mure', 'suberi', 'ochimono', 'irekae']) {
  await p.goto(process.argv[2] + '#/' + id); await p.waitForTimeout(300)
  const hasPicker = await p.locator('.opt').count()
  if (hasPicker) await p.locator('.opt').nth(0).click()
  await p.waitForTimeout(300)
  console.log(id, '->', (await p.locator('header h1').innerText()), '| tiles:', await p.locator('.tile, .st').count())
}
console.log('ERRORS', errs); await p.screenshot({ path: '/o/after.png' }); await b.close()
