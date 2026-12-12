import { buildHome } from './home.mjs'
import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { songs } from './songs.mjs'

process.chdir(join(import.meta.dirname, '..'))

const read = file => readFileSync(file, 'utf8')
const url = (mime, file) => 'data:' + mime + ';base64,' + readFileSync(file).toString('base64')
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const back = `<a class="all-sessions" href="../index.html">
  <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
    <path d="M17 10H3m6-6-6 6 6 6"/>
  </svg>All sessions</a>`
const navigation = `
.top{gap:20px}
.all-sessions{display:inline-flex;align-items:center;gap:8px;color:var(--ink);font:600 14px/1.5 system-ui;text-decoration:none;padding-block:6px;white-space:nowrap}
.all-sessions svg{color:var(--acid)}
.top .engine{margin-left:auto}
.top .all-sessions + .badge{border-left:1px solid var(--line);padding-left:20px}
.downloads{display:flex;flex-wrap:wrap;gap:16px}
@media(max-width:680px){.top .all-sessions + .badge{display:none}.top .engine{max-width:52%}}
`

function buildSong(slug) {
  const src = join('songs', slug)
  const dest = join('dist', slug)
  const part = name => read(join(src, name))
  const runtime = JSON.parse(part('runtime.json'))
  const template = part('studio.html')
  const theme = part('style.css') + navigation
  const synths = part('synths.js')
  const compiler = read(join('vendor', runtime.compiler))
  const bank = read(join('vendor', runtime.bank))
  const studio = part('studio.js')
  const score = escape(part('score.strudel'))
  const art = part('art.svg')
  const preview = execFileSync(process.execPath, ['scripts/preview.mjs', src], { encoding: 'utf8' })
  const [, , notes] = JSON.parse(preview)
  const engine = join('vendor', runtime.engine)
  const bridge = join(src, 'bridge.js')
  const mp3 = join(src, 'mix.mp3')
  const zip = join(src, 'source.zip')
  mkdirSync(dest, { recursive: true })
  cpSync(engine, join('dist', 'assets', runtime.engine))
  for (const file of ['bridge.js', 'mix.mp3', 'source.zip', 'art.svg']) {
    cpSync(join(src, file), join(dest, file))
  }

  for (const offline of [false, true]) {
    const file = offline ? slug + '.html' : 'index.html'
    const script = (path, src) => offline
      ? '<script>' + read(path) + '</script>'
      : '<script src="' + src + '"></script>'
    const mix = offline ? url('audio/mpeg', mp3) : './mix.mp3'
    const source = offline ? url('application/zip', zip) : './source.zip'
    const icon = offline ? 'data:,' : '../assets/icon.svg'
    const htmlLink = offline ? '' : '<a href="./' + slug + '.html" download>Download HTML</a>'
    const mixLink = '<a id="download-mix" ' + (offline ? '' : 'href="./mix.mp3" ') + 'download="' + slug + '.mp3">MP3</a>'
    const downloads = `<span class="downloads">${htmlLink}${mixLink}<a href="${source}" download="${slug}-source.zip">Source</a></span>`
    // The synth compiler is also read as text by a worker. It must remain inline.
    const scripts = [
      script(engine, '../assets/' + runtime.engine),
      script(bridge, './bridge.js'),
      '<script type="text/plain" id="voice-bank">' + synths + '</script>',
      '<script id="patch-compiler">' + compiler + '</script>',
      '<script>' + bank + '</script>',
      '<script type="application/json" id="trackPreview">' + preview + '</script>',
      '<script>' + studio + (offline ? '\n;document.getElementById("warning").hidden=true\n' +
        'document.getElementById("download-mix").href=document.getElementById("bounce").src\n' : '') + '</script>'
    ].join('\n')
    const values = {
      ART: art, BACK: offline ? '' : back, SCORE: score, STYLE: theme,
      ICON: '<link rel="icon" href="' + icon + '">', MIX: mix, DOWNLOADS: downloads, SCRIPTS: scripts
    }
    const html = template.replace(/@@([A-Z]+)@@/g, (_, key) => {
      if (!(key in values)) throw Error('Unknown template field ' + key)
      return values[key]
    })
    if (html.split('</script>').length !== 8) throw Error(slug + ' has an unexpected closing script tag')
    // A standalone copy still has native playback if scripts cannot initialize.
    writeFileSync(join(dest, file), offline ? html.replace('<div id="warning" hidden>', '<div id="warning">') : html)
  }
  console.log(slug + ' · ' + notes.length + ' scheduled notes')
}

rmSync('dist', { recursive: true, force: true })
cpSync('site', 'dist', { recursive: true })
mkdirSync('dist/assets', { recursive: true })
for (const slug of Object.keys(songs)) buildSong(slug)
buildHome()
