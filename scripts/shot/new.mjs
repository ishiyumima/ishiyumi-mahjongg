import { chromium } from '/w/node_modules/playwright/index.mjs'
const base = process.argv[2]
const b = await chromium.launch(), errs = []
async function open(path) {
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } })
  p.on('pageerror', (e) => errs.push(path + ': ' + e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(path + ': ' + m.text()))
  await p.goto(base + '#/' + path); await p.waitForTimeout(400)
  await p.evaluate(() => localStorage.setItem('ishiyumi.consent', 'no')); await p.reload(); await p.waitForTimeout(300)
  return p
}
const hdr = async (p) => (await p.locator('header').innerText()).replace(/\n/g, ' ')

let p = await open('sudoku')
await p.locator('.opt').nth(1).click(); await p.waitForTimeout(800)
console.log('sudoku:', await hdr(p), 'tiles', await p.locator('.tile').count())
await p.screenshot({ path: '/o/sud.png' })
await p.click('text=Hint'); await p.waitForTimeout(100)
console.log(' after hint tiles', await p.locator('.tile').count())
p = await open('sudoku'); await p.locator('.opt').nth(0).click(); await p.waitForTimeout(300)
await p.screenshot({ path: '/o/sud6.png' })

p = await open('winds'); await p.screenshot({ path: '/o/winds0.png' })
await p.locator('.opt').nth(0).click(); await p.waitForTimeout(500)
console.log('winds:', await hdr(p)); await p.screenshot({ path: '/o/winds1.png' })

p = await open('go'); await p.locator('.opt').nth(1).click(); await p.waitForTimeout(300)
const box = await p.locator('svg').first().boundingBox()
const pt = (x, y) => [box.x + ((40 + x * 52) / 504) * box.width, box.y + ((40 + y * 52) / 504) * box.height]
await p.mouse.click(...pt(4, 4)); 
const t0 = Date.now(); await p.waitForFunction(() => document.querySelector('header').innerText.includes('Your turn'), null, { timeout: 30000 }); 
console.log('go: ai answered in', Date.now() - t0, 'ms;', await hdr(p))
await p.mouse.click(...pt(3, 3)); await p.waitForTimeout(300)
await p.waitForFunction(() => document.querySelector('header').innerText.includes('Your turn'), null, { timeout: 30000 })
await p.screenshot({ path: '/o/go.png' })
console.log('ERRORS', errs)
await b.close()
