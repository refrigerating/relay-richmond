// QR code for the live app: ECC level H, ink on paper, quiet zone 4, caption underneath.
// Writes ../relay-qr.svg and a 2048px ../relay-qr.png, then decodes the PNG to verify the URL.
// Usage: node scripts/qr.mjs https://jasperthegreatest.github.io/relay-richmond/
import QRCode from 'qrcode'
import { chromium } from 'playwright'
import jsQR from 'jsqr'
import { PNG } from 'pngjs'
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const base = process.argv[2]
if (!base) { console.error('usage: node scripts/qr.mjs <url>'); process.exit(1) }
const url = base.replace(/\/?$/, '/') + '?src=qr'
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const INK = '#0E1B2C', PAPER = '#F7F5F0'

const qr = QRCode.create(url, { errorCorrectionLevel: 'H' })
const size = qr.modules.size, quiet = 4, cell = 10
const qrPx = (size + quiet * 2) * cell
const capH = 120
let rects = ''
for (let y = 0; y < size; y++) for (let x = 0; x < size; x++)
  if (qr.modules.get(x, y)) rects += `<rect x="${(x + quiet) * cell}" y="${(y + quiet) * cell}" width="${cell}" height="${cell}"/>`
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${qrPx} ${qrPx + capH}" width="${qrPx}" height="${qrPx + capH}">
<rect width="100%" height="100%" fill="${PAPER}"/>
<g fill="${INK}" shape-rendering="crispEdges">${rects}</g>
<text x="50%" y="${qrPx + capH * 0.42}" text-anchor="middle" font-family="Bricolage Grotesque, Arial Black, Arial, sans-serif" font-weight="800" font-size="${cell * 4}" textLength="${qrPx - quiet * cell * 2}" lengthAdjust="spacingAndGlyphs" fill="${INK}">RELAY · scan to try</text>
</svg>`
writeFileSync(path.join(out, 'relay-qr.svg'), svg)

const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 2048, height: Math.round(2048 * (qrPx + capH) / qrPx) } })
await p.setContent(`<style>body{margin:0}svg{width:2048px;height:auto;display:block}</style>${svg}`)
await p.screenshot({ path: path.join(out, 'relay-qr.png') })
await b.close()

const png = PNG.sync.read(readFileSync(path.join(out, 'relay-qr.png')))
const decoded = jsQR(new Uint8ClampedArray(png.data), png.width, png.height)?.data
console.log(decoded === url ? `✓ QR decodes to ${decoded}` : `✗ QR decode mismatch: ${decoded}`)
process.exit(decoded === url ? 0 : 1)
