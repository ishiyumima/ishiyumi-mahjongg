import { chromium } from '/w/node_modules/playwright/index.mjs'
const b = await chromium.launch(), errs = []
for (const v of ['waves', 'lacquer', 'ink', 'wood']) {
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } })
  p.on('pageerror', (e) => errs.push(e.message))
  await p.goto(process.argv[2] + '#/memory')
  await p.evaluate((v) => { localStorage.setItem('ishiyumi.consent', 'no'); localStorage.setItem('ishiyumi.settings', JSON.stringify({ cardBack: v })) }, v)
  await p.reload(); await p.waitForTimeout(300)
  await p.locator('.opt').nth(0).click(); await p.waitForTimeout(300)
  await p.locator('.tile').nth(0).click(); await p.locator('.tile').nth(1).click(); await p.waitForTimeout(500)
  await p.screenshot({ path: `/o/mb-${v}.png` }); await p.close()
}
const p = await b.newPage({ viewport: { width: 1280, height: 800 } })
await p.goto(process.argv[2]); await p.evaluate(() => localStorage.setItem('ishiyumi.consent', 'no')); await p.reload(); await p.waitForTimeout(300)
await p.click('text=Settings'); await p.screenshot({ path: '/o/home-settings.png' })
await p.click('text=Info'); await p.waitForTimeout(200); await p.screenshot({ path: '/o/info.png' })
console.log('ERRORS', errs); await b.close()
