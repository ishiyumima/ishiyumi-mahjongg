// Dev helper: node shot.mjs <url> <out.png> [js to eval before the shot] (run in the playwright image)
import { chromium } from '/w/node_modules/playwright/index.mjs'
const [url, out, js, wait] = process.argv.slice(2)
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1280, height: 800 } })
p.on('pageerror', (e) => console.log('PAGEERROR', e.message))
p.on('console', (m) => m.type() === 'error' && console.log('CONSOLE', m.text()))
await p.goto(url)
await p.waitForTimeout(800)
if (js) { await p.evaluate(js); await p.waitForTimeout(Number(wait ?? 500)) }
await p.screenshot({ path: out })
await b.close()
