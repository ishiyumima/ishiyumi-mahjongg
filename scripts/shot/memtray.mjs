import { chromium } from '/w/node_modules/playwright/index.mjs'
const b = await chromium.launch()
for (const [w, h, name] of [[1280, 800, 'a'], [900, 600, 'b']]) {
  const p = await b.newPage({ viewport: { width: w, height: h } })
  await p.goto(process.argv[2] + '#/memory'); await p.evaluate(() => localStorage.setItem('ishiyumi.consent', 'no')); await p.reload(); await p.waitForTimeout(300)
  await p.locator('.opt').nth(1).click(); await p.waitForTimeout(500)
  const t = await p.locator('.tray').boundingBox()
  const tiles = await p.locator('.tile').evaluateAll((els) => els.map((e) => e.getBoundingClientRect()).map((r) => [r.left, r.top, r.right, r.bottom]))
  const L = Math.min(...tiles.map((r) => r[0])) - t.x, T = Math.min(...tiles.map((r) => r[1])) - t.y
  const R = t.x + t.width - Math.max(...tiles.map((r) => r[2])), B = t.y + t.height - Math.max(...tiles.map((r) => r[3]))
  console.log(name, 'margins L T R B:', [L, T, R, B].map((v) => Math.round(v)))
  await p.screenshot({ path: `/o/tray-${name}.png` }); await p.close()
}
await b.close()
