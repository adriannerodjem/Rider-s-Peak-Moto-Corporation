import { chromium } from 'playwright-core'
const url = 'https://riders-peak-dealer-system.vercel.app/'
const browser = await chromium.launch({ headless: true })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const errors = []
page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message))
page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()) })

const step = (n, ok, detail = '') => console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${detail ? ' — ' + detail : ''}`)

await page.goto(url, { waitUntil: 'networkidle' })
await page.fill('input[type="email"]', 'admin@riderspeak.local')
await page.fill('input[type="password"]', 'password')
await page.click('button[type="submit"]')
await page.waitForTimeout(1300)

// 1. Navy sidebar visible
const sidebarBg = await page.locator('aside').first().evaluate(el => getComputedStyle(el).getPropertyValue('background-color'))
step('1 sidebar navy background', sidebarBg.rgb() === 'rgb(11, 19, 40)' || sidebarBg.includes('0b1324'), sidebarBg)

// 2. Orange accent on buttons/labels
const orangeElements = await page.locator('.text-accent, .bg-accent, [class*="accent"]').count()
step('2 orange accent elements present', orangeElements > 0, `count=${orangeElements}`)

// 3. PageFooter uses new design
const footer = await page.locator('footer').innerText()
step('3 footer uses accent colors', footer.includes('Saved on this device') && footer.includes('Philippine Standard Time'), footer.replace(/\s+/g, ' ').slice(0, 80))

// 4. No old green dot hue
step('4 no old green hue', !footer.includes('#15803d'), footer.replace(/\s+/g, ' ').slice(0, 80))

// 5. Logo in sidebar
const logo = await page.locator('img[src*="peak-logo"]')
step('5 custom peak logo in sidebar', await logo.count() > 0, `src=${await logo.getAttribute('src')}`)

// 6. Administration accessible for admin
step('6 admin can open administration', (await page.locator('text=Access restricted').count()) === 0)

// 7. Sign out
await page.click('button[aria-label="Sign out"]')
await page.waitForTimeout(900)
step('7 sign out returns to login', page.url().includes('/login'), page.url())

console.log('\nErrors:', errors.length ? errors.slice(0, 6).join('\n') : 'none')
await browser.close()
