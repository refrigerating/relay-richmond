// Contact sheets of app screenshots (6 per sheet) for visual QA → %TEMP%/relay-sheet-N.png
import { chromium } from 'playwright'
import { readdirSync, writeFileSync } from 'node:fs'
import { pathToFileURL, fileURLToPath } from 'node:url'
import path from 'node:path'
import os from 'node:os'

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'screenshots')
const filter = process.argv[2] ? new RegExp(process.argv[2]) : /./
const files = readdirSync(dir).filter((f) => f.endsWith('.png') && filter.test(f)).sort()
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1800, height: 900 } })
for (let i = 0; i < files.length; i += 6) {
  const html = `<style>body{margin:0;background:#333;display:grid;grid-template-columns:repeat(6,1fr);gap:6px}figure{margin:0;position:relative}img{width:100%;display:block}b{position:absolute;top:0;left:0;background:#000;color:#fff;font:14px sans-serif;padding:2px 4px}</style>` +
    files.slice(i, i + 6).map((f) => `<figure><img src="${pathToFileURL(path.join(dir, f)).href}"><b>${f.replace('.png', '')}</b></figure>`).join('')
  const tmp = path.join(os.tmpdir(), '_relay_sheet.html')
  writeFileSync(tmp, html)
  await p.goto(pathToFileURL(tmp).href, { waitUntil: 'load' })
  await p.screenshot({ path: path.join(os.tmpdir(), `relay-sheet-${i / 6 + 1}.png`), fullPage: true })
}
await b.close()
console.log(Math.ceil(files.length / 6), 'sheets in', os.tmpdir())
