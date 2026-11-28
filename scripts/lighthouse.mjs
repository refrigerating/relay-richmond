// Lighthouse mobile audit of a URL (default: local dist build). Usage: node scripts/lighthouse.mjs [url]
import lighthouse from 'lighthouse'
import * as chromeLauncher from 'chrome-launcher'
import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { serve } from './serve.mjs'

const url = process.argv[2] ?? 'http://localhost:4176/'
const server = url.includes('localhost:4176') ? await serve(4176) : null
const chrome = await chromeLauncher.launch({ chromePath: chromium.executablePath(), chromeFlags: ['--headless=new', '--no-sandbox'] })
const r = await lighthouse(url, { port: chrome.port, output: 'html', onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'], formFactor: 'mobile', screenEmulation: { mobile: true, width: 412, height: 823, deviceScaleFactor: 1.75 } })
const scores = Object.fromEntries(Object.entries(r.lhr.categories).map(([k, v]) => [k, Math.round(v.score * 100)]))
console.log(JSON.stringify(scores))
const a = r.lhr.audits
console.log('FCP', a['first-contentful-paint'].displayValue, '| LCP', a['largest-contentful-paint'].displayValue, '| TBT', a['total-blocking-time'].displayValue, '| CLS', a['cumulative-layout-shift'].displayValue)
for (const [id, au] of Object.entries(a)) if (au.score !== null && au.score < 0.9 && au.scoreDisplayMode === 'binary') console.log('  fail:', id, '-', au.title)
const out = path.join(os.tmpdir(), 'relay-lighthouse.html')
writeFileSync(out, r.report)
console.log('report:', out)
await chrome.kill()
server?.close()
