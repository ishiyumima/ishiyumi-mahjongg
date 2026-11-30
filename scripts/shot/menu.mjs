import { chromium } from '/w/node_modules/playwright/index.mjs'
const b = await chromium.launch(), errs = []
for (const [route, name] of [['', 'home'], ['suiro', 'game']]) {
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } })
  p.on('pageerror', (e) => errs.push(e.message))
  await p.goto(process.argv[2] + '#/' + route); await p.evaluate(() => localStorage.setItem('ishiyumi.consent', 'no')); await p.reload(); await p.waitForTimeout(400)
  await p.screenshot({ path: `/o/m-${name}-closed.png` })
  await p.click('.gear'); await p.waitForTimeout(200)
  await p.screenshot({ path: `/o/m-${name}-open.png` })
  if (name === 'home') { await p.click('text=ⓘ Info'); await p.waitForTimeout(200); console.log('info open:', await p.locator('text=About').count() > 0, 'menu closed:', await p.locator('.drop').count() === 0) }
  await p.close()
}
console.log('ERRORS', errs); await b.close()
