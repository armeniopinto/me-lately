// End-to-end journey check in a real browser (installed Edge or Chrome).
// Usage: npm run build && npx vite preview --host 127.0.0.1 --port 4173 &
//        node scripts/journey.mjs [screenshotDir]
// Uses fictional values only. Fixes the browser clock to 14 June 2026.
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright-core'

const URL = process.env.URL ?? 'http://127.0.0.1:4173/'
const out = process.argv[2] ?? 'screenshots'
mkdirSync(out, { recursive: true })

let browser
for (const channel of ['msedge', 'chrome']) {
  try {
    // BROWSER_ARGS lets a run map the live host to an IP when local DNS lags.
    browser = await chromium.launch({ channel, args: process.env.BROWSER_ARGS ? [process.env.BROWSER_ARGS] : [] })
    break
  } catch {}
}
if (!browser) throw new Error('No Edge or Chrome found')

const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'en-GB', timezoneId: 'Europe/London' })
const page = await ctx.newPage()
await page.clock.setFixedTime(new Date('2026-06-14T09:00:00+01:00'))
const errors = []
page.on('pageerror', e => errors.push(e.message))
page.on('console', m => m.type() === 'error' && errors.push(m.text()))
page.on('dialog', d => d.accept())
const requests = []
page.on('request', r => requests.push(r.url()))

const shot = name => page.screenshot({ path: `${out}/${name}.png`, fullPage: true })
const text = () => page.locator('main').innerText()
const check = (cond, msg) => {
  if (!cond) throw new Error(`FAILED: ${msg}`)
  console.log(`ok - ${msg}`)
}
const rate = async (exp, label) => page.locator(`fieldset[data-exp="${exp}"] .level`, { hasText: label }).first().click()

await page.goto(URL)
await shot('01-welcome')
check((await text()).includes('What have you noticed lately?'), 'welcome screen')

await page.getByRole('link', { name: 'Record today' }).click()
await shot('02-setup')
check((await text()).includes('Before you start'), 'privacy explained before first save')
check((await page.locator('input[name=pin]:checked').count()) === 3, 'starter set of three ticked')
await page.getByRole('button', { name: 'Start' }).click()

await page.waitForSelector('form.checkin')
check(!(await page.getByRole('button', { name: 'Save' }).isEnabled()), 'empty save disabled')
await rate('sleep', 'Some')
await rate('concentration', 'A little')
await shot('03-checkin')
await page.getByRole('button', { name: 'Save' }).click()
await page.waitForSelector('.entry-list')
await shot('04-today-saved')
check((await text()).includes('Sleep disruption') && (await text()).includes('Some'), 'today shows the saved entry')

// T01: reload keeps the value
await page.reload()
check((await text()).includes('Some'), 'value survives reload')

// Past days for a pattern (fictional): 8-13 June
const past = { '2026-06-08': ['A lot', 'Some'], '2026-06-09': ['Some', null], '2026-06-10': [null, 'None'], '2026-06-11': ['None', 'A little'], '2026-06-12': ['A little', null] }
for (const [day, [s, c]] of Object.entries(past)) {
  await page.goto(`${URL}#/day/${day}`)
  await page.waitForSelector('form.checkin')
  if (s) await rate('sleep', s)
  if (c) await rate('concentration', c)
  await page.getByRole('button', { name: 'Save' }).click()
  await page.waitForSelector('.entry-list, .hero')
}
// Today was Some sleep / A little concentration; make today match the guide (sleep Some, concentration Some)
await page.goto(`${URL}#/day/2026-06-14`)
await rate('concentration', 'Some')
await page.getByRole('button', { name: 'Save' }).click()
await page.waitForSelector('.entry-list')

// Future day blocked
await page.goto(`${URL}#/day/2026-06-15`)
check((await text()).includes("can't record a day that hasn't happened"), 'future day blocked')

await page.goto(`${URL}#/patterns?e=sleep&n=7`)
await shot('05-patterns-sleep')
let t = await text()
check(t.includes('Sleep affected you on 4 of the 5 days you rated it.'), 'golden sentence for sleep (A=4, N=5)')
check(t.includes('You chose Some or A lot on 3 days.'), 'H=3')
check(t.includes('Rated on 5 of 7 days.'), 'coverage 5 of 7')

// Clear 11 June sleep rating -> N=4 A=4 H=3
await page.goto(`${URL}#/day/2026-06-11`)
await page.getByRole('button', { name: 'Clear sleep' }).click()
await page.getByRole('button', { name: 'Save' }).click()
await page.waitForSelector('.entry-list')
await page.goto(`${URL}#/patterns?e=sleep&n=7`)
t = await text()
check(t.includes('Sleep affected you on 4 of the 4 days you rated it.'), 'after clearing 11 June: A=4 of N=4')
check(t.includes('Rated on 4 of 7 days.'), 'after clearing: coverage 4 of 7')

await page.goto(`${URL}#/patterns?e=concentration&n=7`)
t = await text()
check(t.includes('Concentration affected you on 3 of the 4 days you rated it.'), 'concentration A=3 N=4')

// Appointment
await page.getByRole('link', { name: 'Appointment' }).click()
await page.fill('#concern', "I'm struggling to concentrate at work after broken sleep.")
await page.waitForTimeout(700)
await page.getByRole('button', { name: '+ What else could explain these changes?' }).click()
await page.fill('#new-q', 'CANARY-UNSELECTED-QUESTION')
await page.getByRole('button', { name: 'Add question' }).click()
await shot('06-appointment')
await page.getByRole('link', { name: 'Prepare my summary' }).click()
await page.getByRole('button', { name: '7 days' }).click()
check((await page.locator('[data-preview]').innerText()).includes('Nothing selected'), 'fresh selection starts empty')
await page.locator('label.choice', { hasText: "What I'd like to discuss" }).click()
await page.locator('label.choice', { hasText: 'Sleep disruption' }).click()
await page.locator('label.choice', { hasText: 'What else could explain' }).click()
await shot('07-summary-preview')
const preview = await page.locator('[data-preview]').innerText()
check(preview.includes('Sleep affected me on 4 of 4 rated days. I chose Some or A lot on 3.'), 'report line from current data')
check(preview.includes('Three days were unrated.'), 'unrated days stated')
check(!preview.includes('CANARY'), 'unselected question not in preview')
check(!preview.includes('Concentration'), 'unselected experience not in preview')

await page.getByRole('button', { name: 'Show on screen' }).click()
await page.waitForSelector('.show')
await shot('08-show-on-screen')
check(!(await page.content()).includes('CANARY'), 'unselected question not in shown page DOM')
await page.getByRole('button', { name: 'Done' }).click()

// Settings: wording switch, then erase
await page.goto(`${URL}#/settings`)
await shot('09-settings')
await page.locator('label.choice', { hasText: 'get in your way' }).click()
await page.goto(`${URL}#/day/2026-06-14`)
check((await text()).includes('How much did this get in your way?'), 'wording B switch works')
await page.goto(`${URL}#/settings`)
await page.getByRole('button', { name: 'Erase everything' }).click()
await page.getByRole('button', { name: 'Erase everything' }).click()
await page.waitForSelector('.hero')
const stored = await page.evaluate(() => Object.keys(localStorage))
check(stored.length === 0, 'erase all leaves no storage')
await page.reload()
check((await text()).includes('What have you noticed lately?'), 'after erase, back to a fresh start')

const external = requests.filter(u => !u.startsWith(URL))
check(external.length === 0, `no network calls outside the site (${external.length})`)
check(errors.length === 0, `no console errors ${errors.join(' | ')}`)

await browser.close()
console.log('Journey passed')
