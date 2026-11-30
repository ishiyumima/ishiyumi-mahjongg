import { chromium } from '/w/node_modules/playwright/index.mjs'
const b = await chromium.launch()
for (const [w, h] of [[1280, 800], [1920, 1080], [900, 800]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } })
  await p.goto(process.argv[2]); await p.evaluate(() => localStorage.setItem('ishiyumi.consent', 'no')); await p.reload(); await p.waitForTimeout(400)
  const rows = await p.locator('.card').evaluateAll((els) => [...new Set(els.map((e) => Math.round(e.getBoundingClientRect().top)))].length)
  const scroll = await p.evaluate(() => document.documentElement.scrollHeight > innerHeight)
  console.log(`${w}x${h}: rows=${rows}, page scrolls=${scroll}`)
  await p.screenshot({ path: `/o/home-${w}.png` }); await p.close()
}
await b.close()
