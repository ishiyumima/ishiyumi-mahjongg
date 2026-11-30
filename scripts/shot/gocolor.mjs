import { chromium } from '/w/node_modules/playwright/index.mjs'
const b = await chromium.launch(), errs = []
const p = await b.newPage({ viewport: { width: 1280, height: 800 } })
p.on('pageerror', (e) => errs.push(e.message))
await p.goto(process.argv[2] + '#/go'); await p.evaluate(() => localStorage.setItem('ishiyumi.consent', 'no')); await p.reload(); await p.waitForTimeout(300)
await p.screenshot({ path: '/o/gopick.png' })
await p.click('text=White'); await p.locator('.opt').nth(0).click()
await p.waitForFunction(() => document.querySelector('header').innerText.includes('Your turn'), null, { timeout: 20000 })
console.log((await p.locator('header').innerText()).replace(/\n/g, ' '), 'stones:', await p.locator('main svg circle[fill^="url(#g"]').count())
await p.click('text=Level'); await p.click('text=Random colour'); await p.locator('.opt').nth(0).click(); await p.waitForTimeout(800)
console.log('random:', (await p.locator('header').innerText()).replace(/\n/g, ' '))
console.log('ERRORS', errs); await b.close()
