import { chromium } from '/w/node_modules/playwright/index.mjs'
const b = await chromium.launch(), errs = []
for (const [size, level] of [[19, 2], [13, 1]]) {
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } })
  p.on('pageerror', (e) => errs.push(e.message))
  await p.goto(process.argv[2] + '#/go'); await p.evaluate(() => localStorage.setItem('ishiyumi.consent', 'no')); await p.reload(); await p.waitForTimeout(300)
  await p.click(`text=${size} × ${size}`); await p.locator('.opt').nth(level).click(); await p.waitForTimeout(300)
  const box = await p.locator('main svg').first().boundingBox()
  const SZ = (size - 1) * 44 + 72
  const pt = (x, y) => [box.x + ((36 + x * 44) / SZ) * box.width, box.y + ((36 + y * 44) / SZ) * box.height]
  for (const [x, y] of [[3, 3], [size - 4, size - 4], [3, size - 4]]) {
    await p.mouse.click(...pt(x, y)); const t0 = Date.now()
    await p.waitForFunction(() => document.querySelector('header').innerText.includes('Your turn'), null, { timeout: 40000 })
    console.log(size, 'ai answered in', Date.now() - t0, 'ms')
  }
  if (size === 19) await p.screenshot({ path: '/o/go19.png' })
  await p.close()
}
console.log('ERRORS', errs); await b.close()
