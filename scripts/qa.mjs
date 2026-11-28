// End-to-end QA: click through every story/tab/button at 390x844 and 360x800, check console errors,
// 404s and horizontal overflow in all 5 languages, test offline reload, and save 2x screenshots.
// Usage: node scripts/qa.mjs [--no-shots]
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { serve } from './serve.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const shotsDir = path.join(root, 'screenshots')
mkdirSync(shotsDir, { recursive: true })
const SHOTS = !process.argv.includes('--no-shots')
const BASE = process.env.QA_BASE ?? 'http://localhost:4173/' // QA_BASE=<live url> to test production
const server = await serve(4173)
const browser = await chromium.launch()
const problems = []
const note = (m) => { problems.push(m); console.log('  ✗', m) }

async function newPage(vp) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 2, isMobile: true, hasTouch: true, acceptDownloads: true })
  const page = await ctx.newPage()
  page.on('console', (m) => m.type() === 'error' && note(`console error @${vp.width}: ${m.text()}`))
  page.on('pageerror', (e) => note(`page error @${vp.width}: ${e.message}`))
  page.on('response', (r) => r.status() >= 400 && note(`HTTP ${r.status()} ${r.url()}`))
  return { ctx, page }
}
const settle = async (page) => { await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(700) }
async function overflow(page, label) {
  const o = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  if (o > 1) note(`horizontal overflow ${o}px on ${label}`)
}
let n = 0
async function shot(page, name) {
  await settle(page)
  if (SHOTS) await page.screenshot({ path: path.join(shotsDir, `${String(++n).padStart(2, '0')}-${name}.png`) })
}
const nextBtn = (page) => page.locator('.fixed.bottom-0 button').last()
const closeSheet = (page) => page.keyboard.press('Escape')

for (const vp of [{ width: 390, height: 844 }, { width: 360, height: 800 }]) {
  const primary = vp.width === 390
  console.log(`\n== ${vp.width}x${vp.height}`)
  const { ctx, page } = await newPage(vp)
  const S = primary ? shot : async (p) => settle(p)

  // Landing (QR entry)
  await page.goto(BASE + '?src=qr#/')
  await page.getByText('Welcome, judges').waitFor()
  await S(page, 'landing'); await overflow(page, 'landing')

  // Linh story
  await page.getByRole('link', { name: /Linh/ }).click()
  await S(page, 'story-linh-1-language')
  for (const s of ['2-qualify', '3-talk', '4-find']) { await nextBtn(page).click(); await S(page, `story-linh-${s}`); await overflow(page, `linh ${s}`) }
  await nextBtn(page).click(); await page.getByRole('heading', { name: '已连接' }).waitFor(); await S(page, 'story-linh-end')
  // back to English for the rest
  await page.getByRole('button', { name: /语言/ }).click(); await page.getByRole('button', { name: /^English/ }).click()

  // Sameer story
  await page.getByRole('link', { name: /Sameer/ }).click()
  await S(page, 'story-sameer-1-find')
  await nextBtn(page).click(); await S(page, 'story-sameer-2-detail')
  await nextBtn(page).click(); await page.getByText('Tuesday Night Makers').first().waitFor(); await S(page, 'story-sameer-3-saved')
  await nextBtn(page).click(); await page.getByRole('heading', { name: 'Connected' }).waitFor(); await S(page, 'story-sameer-end')

  // Leo story
  await page.getByRole('link', { name: /Leo/ }).click()
  await S(page, 'story-leo-1-caseload')
  await nextBtn(page).click()
  await page.getByRole('button', { name: 'Log a meeting' }).click()
  if (!(await page.getByRole('button', { name: 'Confirm handoff' }).isEnabled())) note('confirm not enabled at 3/3')
  await S(page, 'story-leo-2-timeline')
  await nextBtn(page).click()
  await page.getByRole('button', { name: 'Confirm handoff' }).click()
  await page.getByText('Handoff confirmed after 3 meetings').waitFor(); await S(page, 'story-leo-3-confirmed')
  await nextBtn(page).click(); await page.getByRole('heading', { name: 'Connected' }).waitFor(); await S(page, 'story-leo-end')
  await page.getByRole('link', { name: 'Back to start' }).click()

  // Youth app: Find + detail sheet + save + calendar + ask navigator
  await page.getByRole('link', { name: /Youth app/ }).click()
  await page.getByRole('button', { name: 'Tue', exact: true }).click()
  await page.getByRole('button', { name: 'Evenings' }).click()
  await S(page, 'find'); await overflow(page, 'find')
  await page.getByRole('button', { name: /Tuesday Night Makers/ }).click()
  await S(page, 'find-detail-sheet')
  await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click()
  const dl = page.waitForEvent('download')
  await page.getByRole('dialog').getByRole('button', { name: 'Add to calendar' }).click()
  if (!(await dl).suggestedFilename().endsWith('.ics')) note('ics download name wrong')
  await page.getByRole('dialog').getByRole('button', { name: 'Ask a navigator' }).click()
  await page.getByRole('heading', { name: 'Talk to a person' }).waitFor()
  // Empty state
  await page.getByRole('link', { name: 'Find', exact: true }).click()
  await page.getByRole('button', { name: 'Mon', exact: true }).click()
  await page.getByRole('button', { name: 'Weekends' }).click()
  await page.getByText('Nothing fits that time yet.').waitFor(); await S(page, 'find-empty')
  await page.getByRole('link', { name: 'Ask a navigator' }).click()

  // Talk + demo sheet
  await page.getByRole('button', { name: 'ਪੰਜਾਬੀ' }).click()
  await S(page, 'talk')
  await page.getByRole('button', { name: 'WhatsApp' }).first().click()
  await page.getByRole('dialog').waitFor(); await S(page, 'talk-demo-sheet')
  await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click()

  // Qualify: neutral path + likely path + free programs CTA
  await page.getByRole('link', { name: 'Qualify', exact: true }).click()
  await S(page, 'qualify-question')
  for (const a of ['16–18', '3–4', 'No', 'No']) await page.getByRole('button', { name: a, exact: true }).click()
  await page.getByText('Let’s check together').waitFor(); await S(page, 'qualify-check-together')
  await page.getByRole('button', { name: 'Start over' }).click()
  for (const a of ['13–15', '5 or more', 'Not sure', 'Yes']) await page.getByRole('button', { name: a, exact: true }).click()
  await page.getByText(/likely eligible/).waitFor(); await S(page, 'qualify-likely')
  await page.getByRole('button', { name: 'See free programs' }).click()
  if (!(await page.getByRole('button', { name: 'Free', exact: true }).getAttribute('aria-pressed'))?.includes('true')) note('free filter not on from qualify')

  // Me: saved, pulse, vote
  await page.getByRole('link', { name: 'Me', exact: true }).click()
  await page.getByRole('radio', { name: '4' }).click()
  await page.getByRole('button', { name: /Free transit passes/ }).click()
  await page.getByText(/Vote counted/).waitFor(); await S(page, 'me'); await overflow(page, 'me')

  // Worker
  await page.getByRole('link', { name: 'RELAY home' }).click()
  await page.getByRole('link', { name: /Worker view/ }).click()
  await S(page, 'worker-caseload'); await overflow(page, 'worker')
  await page.getByRole('button', { name: /J\.M\./ }).click(); await S(page, 'worker-no-contact')
  await page.getByRole('link', { name: 'Back to caseload' }).click()
  await page.getByRole('button', { name: /R\.P\./ }).click()
  await page.getByRole('button', { name: 'Confirm handoff' }).click()
  await page.getByText('Handoff confirmed after 3 meetings').waitFor()

  // City + About + language sheet
  await page.getByRole('link', { name: 'RELAY home' }).click()
  await page.getByRole('link', { name: /City view/ }).click()
  await S(page, 'city'); await overflow(page, 'city')
  await page.getByRole('link', { name: 'RELAY home' }).click()
  await page.getByRole('link', { name: 'How RELAY works' }).click()
  await S(page, 'about')
  await page.getByRole('button', { name: /^Language/ }).click(); await S(page, 'language-sheet')
  await closeSheet(page)

  // All languages: overflow on every main screen
  for (const lang of ['zh-Hant', 'zh-Hans', 'pa', 'tl']) {
    await page.evaluate((l) => localStorage.setItem('relay-lang', l), lang)
    for (const r of ['/', '/youth/find', '/youth/qualify', '/youth/talk', '/youth/me', '/worker', '/worker/leo', '/city', '/about', '/story/sameer/2']) {
      await page.goto(BASE + '#' + r); await page.reload(); await settle(page); await overflow(page, `${lang} ${r}`)
    }
    if (primary && (lang === 'pa' || lang === 'tl')) {
      for (const r of ['/', '/youth/find', '/worker/leo']) { await page.goto(BASE + '#' + r); await page.reload(); await shot(page, `${lang}-${r.replace(/\W+/g, '-').replace(/^-|-$/g, '') || 'landing'}`) }
    }
  }
  await page.evaluate(() => localStorage.setItem('relay-lang', 'en'))

  // Offline: SW must have taken control; reload offline
  if (primary) {
    await page.goto(BASE); await page.reload()
    await page.waitForFunction(() => navigator.serviceWorker?.controller != null, null, { timeout: 15000 }).catch(() => note('service worker never controlled the page'))
    await ctx.setOffline(true)
    await page.reload()
    const ok = await page.getByRole('heading', { name: /reconnected/ }).isVisible().catch(() => false)
    ok ? console.log('  ✓ offline reload works') : note('offline reload failed')
    await page.goto(BASE + '#/city'); await page.getByRole('heading', { name: 'Where youth drop off' }).waitFor({ timeout: 5000 }).catch(() => note('offline nav failed'))
    await ctx.setOffline(false)
  }
  await ctx.close()
}

await browser.close()
server.close()
console.log(problems.length ? `\n${problems.length} problem(s)` : '\nAll checks passed')
process.exit(problems.length ? 1 : 0)
