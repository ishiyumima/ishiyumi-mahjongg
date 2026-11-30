// Dev helper: plays a few moves in every game against the dev server and reports errors (run in the playwright image).
import { chromium } from '/w/node_modules/playwright/index.mjs'
const base = process.argv[2]
const b = await chromium.launch()
const errors = []
async function open(path, w = 1280, h = 800) {
  const p = await b.newPage({ viewport: { width: w, height: h } })
  p.on('pageerror', (e) => errors.push(path + ': ' + e.message))
  p.on('console', (m) => m.type() === 'error' && errors.push(path + ': ' + m.text()))
  await p.goto(base + '#/' + path)
  await p.waitForTimeout(500)
  return p
}
const text = (p) => p.locator('header').innerText()

// Solitaire: use the hint to find a pair and remove it
let p = await open('solitaire')
console.log('solitaire before:', (await text(p)).replace(/\n/g, ' '))
await p.click('text=Hint'); await p.waitForTimeout(100)
const hints = p.locator('.tile.hint')
console.log('hinted tiles:', await hints.count())
const bbA = await hints.nth(0).boundingBox(), bbB = await hints.nth(1).boundingBox()
await p.mouse.click(bbA.x + bbA.width / 2, bbA.y + bbA.height / 2)
await p.mouse.click(bbB.x + bbB.width / 2, bbB.y + bbB.height / 2)
await p.waitForTimeout(200)
console.log('solitaire after:', (await text(p)).replace(/\n/g, ' '))
await p.screenshot({ path: '/o/sol2.png' })

// 2 players
p = await open('solitaire-2p')
await p.click('text=Start'); await p.waitForTimeout(300)
console.log('2p:', (await text(p)).replace(/\n/g, ' '))
await p.screenshot({ path: '/o/twop.png' })

// layout picker
p = await open('solitaire-specific')
await p.screenshot({ path: '/o/pick.png' })
await p.locator('.thumb').nth(5).click(); await p.waitForTimeout(300)
console.log('specific:', (await text(p)).replace(/\n/g, ' '))
await p.screenshot({ path: '/o/spec2.png' })

// Memory: click two cards
p = await open('memory')
const cards = p.locator('.tile')
await cards.nth(0).click(); await cards.nth(1).click()
console.log('memory:', (await text(p)).replace(/\n/g, ' '))
await p.screenshot({ path: '/o/mem2.png' })

// Suiro: hint then click the pair
p = await open('suiro')
await p.click('text=Hint'); await p.waitForTimeout(100)
const rh = p.locator('.tile.hint')
const ra = await rh.nth(0).boundingBox(), rb = await rh.nth(1).boundingBox()
await p.mouse.click(ra.x + ra.width / 2, ra.y + ra.height / 2)
await p.mouse.click(rb.x + rb.width / 2, rb.y + rb.height / 2)
await p.waitForTimeout(100)
console.log('suiro:', (await text(p)).replace(/\n/g, ' '))
await p.screenshot({ path: '/o/riv2.png' })

// Mure: click a tile that has an equal neighbour (hover highlights it)
p = await open('mure')
const ct = p.locator('.st')
for (let i = 0; i < 40; i++) { await ct.nth(i).click({ force: true }) }
console.log('mure:', (await text(p)).replace(/\n/g, ' '))
await p.screenshot({ path: '/o/clk2.png' })

// Suberi: select a tile and move it to an empty cell
p = await open('suberi')
const st = p.locator('.st').first()
await st.click()
const cell = p.locator('.cell').nth(40)
await cell.click({ force: true })
console.log('suberi:', (await text(p)).replace(/\n/g, ' '), 'tiles', await p.locator('.st').count())

// Ochimono: let it fall, move, rotate, drop
p = await open('ochimono')
await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowUp'); await p.keyboard.press('Space')
await p.waitForTimeout(1500)
for (let i = 0; i < 6; i++) { await p.keyboard.press('ArrowRight'); await p.keyboard.press('Space'); await p.waitForTimeout(700) }
console.log('ochimono:', (await text(p)).replace(/\n/g, ' '), 'tiles', await p.locator('.st').count())
await p.screenshot({ path: '/o/hash2.png' })

console.log('ERRORS', errors.length, errors.slice(0, 5))
await b.close()
