import { chromium } from '/w/node_modules/playwright/index.mjs'
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), errs = []
const p = await b.newPage({ viewport: { width: 1280, height: 800 } })
p.on('pageerror', (e) => errs.push(e.message))
await p.addInitScript(() => { window.__plays = []; const o = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__plays.push(this.src.split('/').pop()); return o.call(this) } })
await p.goto(process.argv[2]); await p.evaluate(() => localStorage.setItem('ishiyumi.consent', 'no')); await p.reload(); await p.waitForTimeout(400)
await p.evaluate(() => (window.__plays = []))
await p.locator('.card').nth(1).hover(); await p.waitForTimeout(200)
await p.locator('.card').nth(2).hover(); await p.waitForTimeout(200)
console.log('after two hovers:', await p.evaluate(() => window.__plays.filter((s) => /hover|select/.test(s))))
await p.locator('.card').nth(0).click(); await p.waitForTimeout(300)
console.log('after click on Solitaire:', await p.evaluate(() => window.__plays.filter((s) => /hover|select/.test(s))), 'route', await p.evaluate(() => location.hash))
console.log('ERRORS', errs); await b.close()
