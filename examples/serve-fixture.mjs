import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
const page = readFileSync(new URL('./signup.html', import.meta.url))
// There is deliberately no signup backend. The spec must intercept the POST.
createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/signup.html') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' })
    return res.end(page)
  }
  res.writeHead(404).end()
}).listen(4175, '127.0.0.1')
