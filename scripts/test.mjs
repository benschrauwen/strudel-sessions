import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { songs } from './songs.mjs'

process.chdir(join(import.meta.dirname, '..'))
const read = file => readFileSync(file, 'utf8')

// The exported studios have a fixed data format. Check the browser inputs,
// including the compiler that the live editor copies into its worker.
function checkStudio(slug) {
  const song = file => read('songs/' + slug + '/' + file)
  const dist = file => 'dist/' + slug + '/' + file
  const files = JSON.parse(song('runtime.json'))
  const engine = read('vendor/' + files.engine)
  const online = read(dist('index.html'))
  const offline = read(dist(slug + '.html'))
  const check = (ok, detail) => assert(ok, slug + ' · ' + detail)

  for (const name of ['bridge.js', 'mix.mp3', 'source.zip', 'art.svg']) {
    const data = readFileSync(dist(name))
    check(data.length && data.equals(readFileSync('songs/' + slug + '/' + name)), name)
  }
  check(online.includes('href="../index.html"'), 'missing home link')
  check(online.includes('href="./' + slug + '.html" download'), 'missing standalone link')
  check(online.includes('href="./source.zip"'), 'missing source link')
  check(/<audio[^>]+src="\.\/mix\.mp3"/.test(online), 'missing fallback mix')
  check(online.includes('src="./bridge.js"'), 'missing bridge')
  check(online.includes('src="../assets/' + files.engine + '"'), 'missing audio engine')
  check(read('dist/assets/' + files.engine) === engine, 'engine differs from source')

  const score = song('score.strudel').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  const synths = song('synths.js')
  const compiler = read('vendor/' + files.compiler)
  const preview = online.match(/<script[^>]+id="trackPreview">([\s\S]*?)<\/script>/)?.[1]
  check(preview, 'missing track preview')
  for (const page of [online, offline]) {
    check(!/@@[A-Z]+@@/.test(page), 'unresolved template field')
    check(page.includes('>' + score + '</textarea>'), 'score differs from source')
    check(page.includes('id="voice-bank">' + synths + '</script>'), 'synth bank differs from source')
    check(page.includes('id="patch-compiler">' + compiler + '</script>'), 'compiler must be inline')
    check(page.includes('id="trackPreview">' + preview + '</script>'), 'track previews disagree')
    check(page.includes(song('studio.js')), 'missing studio controls')
    check(page.includes(read('vendor/' + files.bank)), 'missing synth bank loader')
  }

  // Compile every synth, including any optional voices for older scores.
  const tools = Function(compiler + '\nreturn PatchTools')()
  const voices = tools.splitBank(synths)
  for (const [name, code] of Object.entries(voices)) {
    check(tools.compile(name, code).bytes.length > 0, 'empty synth ' + name)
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

  // External credit links are fine. Playback must need only the downloaded HTML.
  check(offline.includes(engine) && offline.includes(song('bridge.js')), 'missing inline runtime')
  const markup = offline.split('<script', 1)[0]
  for (const [, tag, ref] of markup.matchAll(/<(\w+)\b[^>]*?\s(?:src|href)="([^"]*)"/g)) {
    if (tag === 'a' && ref.startsWith('https://')) continue
    check(/^(?:#|data:)/.test(ref), 'external resource on the standalone page')
  }
  check(/<audio[^>]+src="data:audio\/mpeg;base64,/.test(markup), 'missing offline audio player')
  check(!/<script\b[^>]*\ssrc=/.test(offline), 'external script on the standalone page')
  for (const [file, mime] of [['mix.mp3', 'audio/mpeg'], ['source.zip', 'application/zip']]) {
    const uri = 'data:' + mime + ';base64,' + readFileSync(dist(file)).toString('base64')
    check(offline.includes(uri), 'missing or incorrect embedded ' + file)
  }
  console.log(slug + ' · ' + Object.keys(voices).length + ' synths · ' + notes.length + ' events')
}

const home = read('dist/index.html')
for (const name of ['styles.css', 'player.js', 'assets/icon.svg']) {
  assert(home.includes('"./' + name + '"') && read('dist/' + name).length, 'Missing ' + name)
}
for (const slug of Object.keys(songs)) {
  assert(home.includes('href="./' + slug + '/index.html"'), 'Missing studio link for ' + slug)
  assert(home.includes('src="./' + slug + '/art.svg"'), 'Missing cover for ' + slug)
  checkStudio(slug)
}
console.log('Verified the homepage, studio pages and standalone downloads.')
