import { chromium } from '/w/node_modules/playwright/index.mjs'
const b = await chromium.launch(), errs = []
const p = await b.newPage({ viewport: { width: 1280, height: 800 } })
p.on('pageerror', (e) => errs.push(e.message))
await p.goto(process.argv[2])
const now = Date.now(), day = 86400000
const e = (v, n, d) => ({ v, n, d: now - d * day })
await p.evaluate((data) => {
  localStorage.setItem('ishiyumi.consent', 'yes')
  localStorage.setItem('ishiyumi.records', JSON.stringify(data))
}, {
  'solitaire:Traditional': [e(312, 'Anna', 1), e(355, 'Player', 2), e(401, 'Ben', 5), e(480, 'Player', 9), e(512, 'Mia', 11)],
  'solitaire:Fish': [e(530, 'Player', 3)],
  'suiro:easy': [e(301, 'Player', 0)],
  'mure:hard': [e(2210, 'Player', 4), e(1980, 'Ben', 6)],
  'go9:medium': [e(12.5, 'Player', 7)],
  suberi: [e(640, 'Mia', 8)],
})
await p.reload(); await p.waitForTimeout(400)
await p.goto(process.argv[2] + '#/records'); await p.waitForTimeout(400)
console.log('first open game:', await p.locator('.panel h2').innerText(), '| rows with data:', await p.locator('li:not(.empty)').count())
await p.screenshot({ path: '/o/rec-page.png' })
await p.locator('.nav', { hasText: 'Mure' }).click(); await p.waitForTimeout(150)
console.log('Mure variant shown:', await p.locator('.pill.active').innerText(), '| rows:', await p.locator('li:not(.empty)').count())
await p.screenshot({ path: '/o/rec-mure.png' })
await p.goto(process.argv[2] + '#/'); await p.waitForTimeout(300)
await p.screenshot({ path: '/o/rec-home.png' })
await p.goto(process.argv[2] + '#/suiro'); await p.waitForTimeout(300); await p.click('.gear'); await p.click('text=High scores'); await p.waitForTimeout(300)
console.log('via settings menu ->', await p.evaluate(() => location.hash))
console.log('ERRORS', errs); await b.close()
