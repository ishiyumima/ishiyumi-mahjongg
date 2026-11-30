import { chromium } from '/w/node_modules/playwright/index.mjs'
const b = await chromium.launch()
for (const [route, h] of [['', 500], ['', 900], ['suiro', 500]]) {
  const p = await b.newPage({ viewport: { width: 1000, height: h } })
  await p.goto(process.argv[2] + '#/' + route); await p.evaluate(() => localStorage.setItem('ishiyumi.consent', 'no')); await p.reload(); await p.waitForTimeout(400)
  const r = await p.locator('.bar').boundingBox()
  console.log(`route "${route}" viewport ${h}: bar bottom at ${Math.round(r.y + r.height)} (should be ${h})`)
  await p.evaluate(() => window.scrollTo(0, 200)); await p.waitForTimeout(100)
  const r2 = await p.locator('.bar').boundingBox()
  console.log('   after scroll: bar bottom at', Math.round(r2.y + r2.height))
  await p.close()
}
await b.close()
