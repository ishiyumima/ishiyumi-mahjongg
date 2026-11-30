import { chromium } from '/w/node_modules/playwright/index.mjs'
const b = await chromium.launch(), errs = []
const p = await b.newPage({ viewport: { width: 1280, height: 800 } })
p.on('pageerror', (e) => errs.push(e.message))
await p.goto(process.argv[2] + '#/yumi'); await p.evaluate(() => localStorage.setItem('ishiyumi.consent', 'no')); await p.reload(); await p.waitForTimeout(300)
await p.locator('.opt').nth(0).click(); await p.waitForTimeout(400)
const box = await p.locator('.board').boundingBox()
const count = () => p.locator('.board .st').count()
console.log('tiles at start', await count())
for (let i = 0; i < 12; i++) {
  const x = box.x + box.width * (0.15 + 0.7 * ((i * 37) % 100) / 100), y = box.y + box.height * 0.25
  await p.mouse.move(x, y); await p.mouse.click(x, y); await p.waitForTimeout(1100)
}
console.log((await p.locator('header').innerText()).replace(/\n/g, ' '), 'tiles now', await count())
await p.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.3)
await p.screenshot({ path: '/o/yumi.png' })
console.log('ERRORS', errs); await b.close()
