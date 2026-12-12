import { createReadStream, realpathSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, sep } from 'node:path'
import { pipeline } from 'node:stream'

const root = realpathSync(join(import.meta.dirname, '..', 'dist'))
const port = Number(process.env.PORT ?? 4173)
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp',
  '.mp3': 'audio/mpeg', '.zip': 'application/zip', '.woff2': 'font/woff2'
}

// Media players seek using inclusive byte ranges. Support open ends and suffixes.
function byteRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(header)
  if (!match || !(match[1] || match[2])) return null
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]))
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1
  return start <= end ? { start, end } : null
}

const server = createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return res.writeHead(405, { Allow: 'GET, HEAD' }).end()
  }

  let file, stats
  try {
    const url = new URL(req.url, 'http://127.0.0.1')
    const name = decodeURIComponent(url.pathname)
    file = realpathSync(join(root, name, name.endsWith('/') ? 'index.html' : ''))
    if (!file.startsWith(root + sep)) return res.writeHead(404).end()
    stats = statSync(file)
    if (stats.isDirectory() && !url.pathname.endsWith('/')) {
      const location = '/' + url.pathname.replace(/^\/+/, '') + '/' + url.search
      return res.writeHead(301, { Location: location }).end()
    }
    if (!stats.isFile()) return res.writeHead(404).end()
  } catch {
    return res.writeHead(404).end()
  }

  const size = stats.size
  const range = req.headers.range ? byteRange(req.headers.range, size) : undefined
  if (range === null) {
    return res.writeHead(416, { 'Content-Range': 'bytes */' + size }).end()
  }
  if (range) res.setHeader('Content-Range', `bytes ${range.start}-${range.end}/${size}`)
  res.writeHead(range ? 206 : 200, {
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'no-store',
    'Content-Length': range ? range.end - range.start + 1 : size,
    'Content-Type': types[extname(file)] ?? 'application/octet-stream',
    'X-Content-Type-Options': 'nosniff'
  })
  if (req.method === 'HEAD') return res.end()
  pipeline(createReadStream(file, range), res, () => {})
})

server.listen(port, '127.0.0.1', () => {
  console.log(`Strudel Sessions · http://127.0.0.1:${server.address().port}/`)
})
