import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { testSession } from './test-session.mjs'
import { songs } from './songs.mjs'

process.chdir(join(import.meta.dirname, '..'))
const read = file => readFileSync(file, 'utf8')

// The exported studios have a fixed data format. Check the browser inputs,
// including the compiler that the live editor copies into its worker.
async function checkStudio(slug) {
  const song = file => read('songs/' + slug + '/' + file)
  const dist = file => 'dist/' + slug + '/' + file
  const files = JSON.parse(song('runtime.json'))
  const engine = read('vendor/' + files.engine)
  const online = read(dist('index.html'))
  const check = (ok, detail) => assert(ok, slug + ' · ' + detail)

  for (const name of ['bridge.js', 'art.svg']) {
    const data = readFileSync(dist(name))
    check(data.length && data.equals(readFileSync('songs/' + slug + '/' + name)), name)
  }
  check(online.includes('href="../"'), 'missing home link')
  check(online.includes('href="../assets/icon.svg"'), 'missing icon')
  check(!/<a\b[^>]*\sdownload\b|data:audio\/mpeg|source\.zip/i.test(online), 'unexpected download in the studio')
  check(!/<audio\b|\.mp3\b|\bbounce\b/.test(online), 'prerecorded playback in studio')
  check(online.includes('src="./bridge.js"'), 'missing bridge')
  check(online.includes('src="../assets/' + files.engine + '"'), 'missing audio engine')
  check(read('dist/assets/' + files.engine) === engine, 'engine differs from source')

  const score = song('score.strudel').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  const synths = song('synths.js')
  const compiler = read('vendor/' + files.compiler)
  const preview = online.match(/<script[^>]+id="trackPreview">([\s\S]*?)<\/script>/)?.[1]
  check(preview, 'missing track preview')
  check(!/@@[A-Z]+@@/.test(online), 'unresolved template field')
  check(online.includes('>' + score + '</textarea>'), 'score differs from source')
  check(online.includes('id="voice-bank">' + synths + '</script>'), 'synth bank differs from source')
  check(online.includes('id="patch-compiler">' + compiler + '</script>'), 'compiler must be inline')
  check(online.includes(song('studio.js')), 'missing studio controls')
  check(online.includes(read('vendor/' + files.bank)), 'missing synth bank loader')

  // Compile every synth, including any optional voices for older scores.
  const tools = Function(compiler + '\nreturn PatchTools')()
  const voices = tools.splitBank(synths)
  const compiled = {}
  for (const [name, code] of Object.entries(voices)) {
    compiled[name] = tools.compile(name, code).bytes
    check(compiled[name].length > 0, 'empty synth ' + name)
  }
  const [duration, bar, notes] = JSON.parse(preview)
  check(duration > 0 && bar > 0 && notes.length > 0, 'empty preview')
  let previous = 0
  for (const [start, voice, span, frequency, level] of notes) {
    check(Object.hasOwn(voices, voice), 'unknown instrument ' + voice)
    check([start, span, frequency, level].every(Number.isFinite), 'invalid event for ' + voice)
    check(previous <= start && start < duration && span > 0, 'invalid timing at ' + start)
    previous = start
  }

  await testSession(slug, compiled, duration, notes)
  console.log(slug + ' · ' + Object.keys(voices).length + ' synths · ' + notes.length + ' events')
}

const files = readdirSync('dist', { recursive: true })
assert(!files.some(file => /\.(mp3|wav|m4a|ogg|flac)$/i.test(file)), 'Unexpected audio file')
const pages = files.filter(file => /\.(html|zip)$/.test(file))
assert.deepEqual(pages.sort(), ['index.html', ...Object.keys(songs).map(slug => join(slug, 'index.html'))].sort())
const home = read('dist/index.html')
assert(!/Download HTML|offline|<audio|\.mp3/i.test(home + read('dist/player.js') + read('dist/live.js')), 'outdated homepage text')
const engine = home.match(/data-engine="\.\/(assets\/engine-[a-f0-9]+\.js)"/)?.[1]
assert(engine && read('dist/' + engine).includes('globalThis.makeSonic'))
for (const name of ['styles.css', 'player.js', 'assets/icon.svg']) {
  assert(home.includes('"./' + name + '"') && read('dist/' + name).length, 'Missing ' + name)
}
for (const slug of Object.keys(songs)) {
  assert(home.includes('href="./' + slug + '/"'), 'Missing studio link for ' + slug)
  assert(home.includes('src="./' + slug + '/art.svg"'), 'Missing cover for ' + slug)
  await checkStudio(slug)
}
console.log(`Verified the homepage, ${Object.keys(songs).length} studio routes, live synths and playback assets.`)
