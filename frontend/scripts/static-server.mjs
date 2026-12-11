import http from 'node:http'
import fs from 'node:fs/promises'
import path from 'node:path'

const root = path.resolve(process.argv[2] || '../docs')
const port = Number(process.argv[3] || 4173)
const base = '/alicorp-financial-rag'
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript',
  '.mjs': 'application/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.wasm': 'application/wasm',
  '.ftl': 'text/plain',
}

http
  .createServer(async (req, res) => {
    try {
      let url = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
      if (url === base) {
        res.writeHead(302, { Location: base + '/' })
        res.end()
        return
      }
      if (url.startsWith(base + '/')) url = url.slice(base.length)
      const file = path.resolve(root, '.' + (url === '/' ? '/index.html' : url))
      if (file !== root && !file.startsWith(root + path.sep)) {
        res.writeHead(403)
        res.end()
        return
      }
      const data = await fs.readFile(file)
      res.writeHead(200, {
        'Content-Type': types[path.extname(file)] || 'application/octet-stream',
      })
      res.end(data)
    } catch {
      res.writeHead(404)
      res.end('Not found')
    }
  })
  .listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}${base}/`))
