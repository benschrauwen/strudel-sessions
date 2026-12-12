// Use each song's own Strudel runtime. A fresh process prevents separate
// versions of its global pattern registry from interacting during a build.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const load = name => readFileSync(join(process.argv[2], name), 'utf8')
const bridge = load('bridge.js')
const runtimeName = bridge.match(/^var (\w+)=/)[1]
const runtime = Function('console', bridge + '\nreturn ' + runtimeName)({
  ...console, log() {}, info() {}, warn(...args) {
    if (!String(args[0]).includes('cannot use window')) console.warn(...args)
  }
})
const score = await runtime.makeScore(load('score.strudel'))
const notes = score.events.slice(score.setupCount).map((event, index) => {
  const values = {}
  for (let i = 6; i < event.length; i += 2) values[event[i]] = event[i + 1]
  return [
    event[0], event[2], score.lengths[index + score.setupCount],
    Number((values.freq ?? 0).toFixed(4)), Number(values.amp.toFixed(5))
  ]
})
const data = [score.duration, score.bar, notes]
if ('pickup' in score) data.push(score.pickup)
process.stdout.write(JSON.stringify(data))
