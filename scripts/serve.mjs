// Tiny static server for dist/ (used by the QA script). Usage: import { serve } from './serve.mjs'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { gzipSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist')
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.json': 'application/json' }

export function serve(port = 4173) {
  const server = createServer(async (req, res) => {
    const url = decodeURIComponent(new URL(req.url, 'http://x').pathname)
    const file = path.join(dist, url.endsWith('/') ? url + 'index.html' : url)
    if (!file.startsWith(dist)) { res.writeHead(403).end(); return }
    try {
      const body = await readFile(file)
      const type = types[path.extname(file)] ?? 'application/octet-stream'
      // gzip text like GitHub Pages does, so local Lighthouse numbers match production
      if (/gzip/.test(req.headers['accept-encoding'] ?? '') && !type.startsWith('image/png')) {
        res.writeHead(200, { 'content-type': type, 'content-encoding': 'gzip' }).end(gzipSync(body))
      } else res.writeHead(200, { 'content-type': type }).end(body)
    } catch { res.writeHead(404).end('not found') }
  })
  return new Promise((r) => server.listen(port, () => r(server)))
}
