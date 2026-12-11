import { chromium } from 'playwright-core'
const url = 'https://riders-peak-dealer-system.vercel.app/'
const browser = await chromium.launch({ headless: true })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
await page.goto(url, { waitUntil: 'networkidle' })
await page.waitForTimeout(800)
const sidebarLogo = await page.locator('div.flex.h-8.w-8.items-center.justify-center.rounded-[9px].bg-accent\\/10.text-accent img')
console.log('sidebar logo img exists:', await sidebarLogo.count() > 0)
const logoSrc = await sidebarLogo.getAttribute('src')
console.log('logo src:', logoSrc)
const heading = await page.locator('text=Rider').first().innerText()
console.log('heading:', heading)
await browser.close()