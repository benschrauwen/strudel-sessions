import assert from 'node:assert/strict'
import { songs } from './songs.mjs'

const origin = new URL(process.argv[2] || 'http://127.0.0.1:4173/')
const visited = new Map()

async function check(url, type, range = false) {
  const response = await fetch(url, {
    headers: range ? { Range: 'bytes=1000-1063' } : {},
    redirect: 'error', signal: AbortSignal.timeout(30000)
  })
  assert.equal(response.status, range ? 206 : 200, url.href + ' returned ' + response.status)
  const mime = response.headers.get('content-type') || ''
  assert.match(mime, type, url.href + ' returned ' + mime)
  if (range) {
    assert.match(response.headers.get('content-range') || '', /^bytes 1000-1063\/\d+$/)
    assert.equal((await response.arrayBuffer()).byteLength, 64)
  } else if (mime.startsWith('text/html')) {
    return response.text()
  } else {
    await response.body.cancel()
  }
}

function asset(path, page, type) {
  const url = new URL(path, page)
  assert.equal(url.origin, origin.origin)
  if (!visited.has(url.href)) visited.set(url.href, check(url, type))
  return visited.get(url.href)
}

const home = await check(origin, /^text\/html/)
await Promise.all([
  asset('./player.js', origin, /javascript/),
  asset('./styles.css', origin, /^text\/css/),
  asset('./assets/icon.svg', origin, /^image\/svg/),
  ...Object.keys(songs).map(async slug => {
    const route = './' + slug + '/'
    assert(home.includes('href="' + route + '"'), 'Missing studio ' + slug)
    const page = new URL(route, origin)
    const html = await check(page, /^text\/html/)
    assert(html.includes('href="../"') && html.includes('id="voice-bank"'), 'Missing studio controls at ' + page)
    const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(match => match[1])
    assert(scripts.includes('./bridge.js') && scripts.some(path => path.startsWith('../assets/engine-')))
    await Promise.all([
      ...scripts.map(path => asset(path, page, /javascript/)),
      asset('art.svg', page, /^image\/svg/),
      check(new URL('mix.mp3', page), /^audio\/mpeg/, true)
    ])
    console.log('Verified', page.href, 'including the engine and MP3 byte range.')
  })
])
