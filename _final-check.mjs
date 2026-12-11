import { chromium } from 'playwright-core'
const url = 'https://riders-peak-dealer-system.vercel.app/'
const browser = await chromium.launch({ headless: true })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const errors = []
page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message))
page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()) })

const step = (n, ok, detail = '') => console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${detail ? ' — ' + detail : ''}`)

await page.goto(url, { waitUntil: 'networkidle' })
await page.waitForTimeout(800)

// 1. Login
await page.fill('input[type="email"]', 'admin@riderspeak.local')
await page.fill('input[type="password"]', 'password')
await page.click('button[type="submit"]')
await page.waitForTimeout(1300)
step('1 login succeeds', page.url().includes('/administration'), page.url())

// 2. Sidebar logo
const logo = await page.locator('div.flex.h-8.w-8.items-center.justify-center.rounded-[9px].bg-accent\\/10.text-accent img')
const logoExists = await logo.count() > 0
step('2 sidebar has logo img', logoExists, `src=${await logo.getAttribute('src')}`)

// 3. No old emoji text
const pageText = await page.locator('body').innerText()
step('3 no rider emoji', !pageText.includes('🏍️'), pageText.replace(/\s+/g, ' ').slice(0, 80))

// 4. PWA checks
for (const [label, path, expect] of [
  ['manifest', 'manifest.json', 200],
  ['sw.js', 'sw.js', 200],
  ['offline', 'offline.html', 200],
  ['icon-192', 'icons/icon-192x192.png', 200],
  ['icon-512', 'icons/icon-512x512.png', 200],
  ['apple', 'icons/apple-icon-180x180.png', 200],
]) {
  const r = await page.request.get(`${url}${path}`)
  step(`${label} (${path})`, r.status() === expect, `status=${r.status()}`)
}

// 5. Role guard
await page.goto(`${url}administration`, { waitUntil: 'networkidle' })
step('5 admin sees administration', (await page.locator('text=Access restricted').count()) === 0)

// 6. Sign out
await page.click('button[aria-label="Sign out"]')
await page.waitForTimeout(900)
step('6 sign out returns to login', page.url().includes('/login'), page.url())

// 7. No overflow at 320
const mobile = await browser.newPage({ viewport: { width: 320, height: 700 } })
await mobile.goto(url, { waitUntil: 'networkidle' })
await page.waitForTimeout(700)
const overflow = await mobile.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
step('7 no overflow at 320px', overflow <= 1, `overflow=${overflow}`)

console.log('\nErrors:', errors.length ? errors.slice(0, 6).join('\n') : 'none')
await browser.close()
process.exit(errors.length > 0 ? 1 : 0)
