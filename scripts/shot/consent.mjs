import { chromium } from '/w/node_modules/playwright/index.mjs'
const b = await chromium.launch()
for (const choice of ['Allow', 'No thanks']) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }), p = await ctx.newPage()
  await p.goto(process.argv[2] + '#/memory'); await p.waitForTimeout(400)
  if (choice === 'Allow') await p.screenshot({ path: '/o/consent.png' })
  const before = await p.evaluate(() => Object.keys(localStorage))
  await p.click(`text=${choice}`)
  await p.selectOption('select >> nth=0', { index: 1 }).catch(() => {}) // ⚙ closed in game; ignore
  await p.click('header button:has-text("⚙")'); await p.selectOption('.settings select >> nth=1', { index: 3 })
  await p.waitForTimeout(200)
  console.log(choice, 'banner gone:', (await p.locator('.banner').count()) === 0, 'keys before', before, 'after', await p.evaluate(() => Object.keys(localStorage)))
  await p.reload(); await p.waitForTimeout(300)
  console.log('  after reload banner shown:', (await p.locator('.banner').count()) > 0)
  await ctx.close()
}
await b.close()
