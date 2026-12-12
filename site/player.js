// One audio element plays the rendered mixes. Loading a studio is a separate navigation.
const get = id => document.getElementById(id)
const audio = get('audio')
const panel = document.querySelector('.player')
const about = document.querySelector('dialog')
const bar = get('position')
const tracks = [...document.querySelectorAll('.covers article')].map(card => ({
  card, button: card.querySelector('.listen'), link: card.querySelector('.studio'),
  name: card.querySelector('h2').textContent, artist: card.querySelector('p').textContent,
  duration: card.querySelector('time').textContent, src: './' + card.id + '/mix.mp3'
}))
let current = -1
let continuous = false
let opener
const clock = seconds => Math.floor(seconds/60) + ':' + String(Math.floor(seconds%60)).padStart(2, '0')

document.querySelector('.about').onclick = () => about.showModal()
about.addEventListener('click', event => {
  if (event.target !== about) return
  const rect = about.getBoundingClientRect()
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) about.close()
})

function icon(button, playing, name) {
  button.querySelector('use').setAttribute('href', playing ? '#pause' : '#play')
  button.setAttribute('aria-label', (playing ? 'Pause ' : 'Play ') + name)
}
function update() {
  const running = current >= 0 && !audio.paused && !audio.ended
  tracks.forEach(({ button, card, name }, index) => {
    card.classList.toggle('is-playing', index === current && running)
    icon(button, index === current && running, name)
  })
  icon(get('toggle'), running, tracks[current]?.name || 'track')
  icon(get('all'), running && continuous, 'all')
  get('all').querySelector('span').textContent = running && continuous ? 'Pause all' : 'Play all'
}
function progress() {
  if (current < 0) return
  const at = audio.currentTime || 0
  const duration = Number.isFinite(audio.duration) ? audio.duration : 0
  bar.max = duration || 1
  bar.value = at
  get('elapsed').textContent = clock(at)
  bar.setAttribute('aria-valuetext', clock(at) + ' of ' + tracks[current].duration)
  get('crop').setAttribute('width', duration ? 900 * at / duration : 0)
}
function error() {
  if (current >= 0) get('notice').textContent = 'Could not play this mix. Select the track title to open its studio.'
  update()
}
function start(index) {
  const track = tracks[index]
  get('notice').textContent = ''
  if (current !== index || audio.error) {
    current = index
    audio.src = track.src
    get('current').href = track.link.href
    get('track').textContent = track.name
    get('artist').textContent = track.artist
    get('duration').textContent = track.duration
    get('thumbnail').src = track.card.querySelector('img').src
    get('thumbnail').style.background = getComputedStyle(track.card).getPropertyValue('--base')
    get('wave').setAttribute('d', track.card.dataset.wave)
    panel.hidden = false
    progress()
  }
  audio.play().catch(e => { if (e.name !== 'AbortError' && current === index) error() })
  update()
}
function select(index) {
  if (current === index && !audio.paused) audio.pause()
  else start(index)
}
tracks.forEach(({ button, link }, index) => {
  // Relative HTML paths also allow opening an unpacked build from disk.
  if (location.protocol.startsWith('http')) link.href = link.href.replace(/index\.html$/, '')
  button.onclick = () => {
    opener = button
    continuous = false
    select(index)
  }
})
get('all').onclick = () => {
  opener = get('all')
  if (continuous && current >= 0) select(current)
  else {
    continuous = true
    start(0)
  }
}
get('toggle').onclick = () => select(current)
get('skip').onclick = () => start((current + 1) % tracks.length)
get('prev').onclick = () => start((current + tracks.length - 1) % tracks.length)
get('stop').onclick = () => {
  audio.pause()
  current = -1
  continuous = false
  audio.removeAttribute('src')
  audio.load()
  panel.hidden = true
  update()
  opener?.focus({ preventScroll: true })
}
bar.oninput = () => {
  if (Number.isFinite(audio.duration)) audio.currentTime = bar.valueAsNumber
  progress()
}
audio.onended = () => {
  if (continuous && current + 1 < tracks.length) start(current+1)
  else {
    continuous = false
    audio.currentTime = 0
    update()
  }
}
audio.onplay = audio.onpause = update
audio.ontimeupdate = audio.onloadedmetadata = progress
audio.onerror = error
window.addEventListener('pagehide', () => audio.pause())
