synth('bbpluck', {
  freq:220, amp:.41, pan:-.15, cut:1400, vib:2.3, depth:.074,
  peak:1, atk:.01, dec:.128, sus:.14, hold:.002, rel:.22,
  index:.41, ratio:2.01, fmdec:.105, fmsus:.04, send:.72, echo:.2
}, p => {
  // A nearly octave-related modulator gives the attack its wooden click.
  const touch = env([0,p.peak,p.sus,p.sus,0], [p.atk,p.dec,p.hold,p.rel], 0, true)
  const pitch = p.freq * 2 ** (p.depth * lfo(p.vib) / 12)
  const edge = env([1,p.fmsus], [p.fmdec], -3.2)
  const fm = sin(p.freq * p.ratio) * p.index * edge
  const body = rlpf(sin(pitch * (1 + fm * p.ratio)), p.cut, 1.08)
  const pick = pan(body * touch * p.amp, p.pan)
  out(8, pick)
  out(18, pick * p.echo)
  out(22, pick * p.send)
})

synth('bbring', {
  freq:262, amp:.086, pan:.52, cut:1400, vib:2.3, depth:.19,
  peak:1, atk:.01, dec:.13, sus:.49, hold:0, rel:.22,
  index:.41, ratio:2.01, fmdec:.105, fmsus:.04, send:.72, echo:.2
}, p => {
  // A quieter string on the right vibrates under selected accents.
  const touch = env([0,p.peak,p.sus,p.sus,0], [p.atk,p.dec,p.hold,p.rel], 0, true)
  const pitch = p.freq * 2 ** (p.depth * lfo(p.vib) / 12)
  const edge = env([1,p.fmsus], [p.fmdec], -3.2)
  const fm = sin(p.freq * p.ratio) * p.index * edge
  const body = rlpf(sin(pitch * (1 + fm * p.ratio)), p.cut, 1.08)
  const ring = pan(body * touch * p.amp, p.pan)
  out(8, ring)
  out(18, ring * p.echo)
  out(22, ring * p.send)
})

synth('bbbass', {
  freq:55, amp:.255, pan:0, cut:168,
  peak:1, atk:.48, dec:1.7, sus:.75, hold:4, rel:.85
}, p => {
  // A soft low triangle under the plucks, with room for overlapping roots.
  const swell = env([0,p.peak,p.sus,p.sus,0], [p.atk,p.dec,p.hold,p.rel], 0, true)
  const triangle = varSaw(p.freq, .25, .5)
  const low = lp(triangle, p.cut)
  out(10, pan(low * swell * p.amp, p.pan))
})

synth('bbpad', {
  freq:220, amp:.11, cut:1255, vib:.39, depth:.067,
  peak:1, atk:3.1, dec:2.1, sus:.72, hold:3.77, rel:3.2,
  count:4, detune:.09, spread:.74, phase:.14, send:.98
}, p => {
  // Up to eight independent strings. Alternate sides around the centre pitch.
  const bow = env([0,p.peak,p.sus,p.sus,0], [p.atk,p.dec,p.hold,p.rel], 0, true)
  const drift = voices()[0]
  const vibrato = p.depth * lfo(p.vib)
  const width = min(1,p.count-1)
  const span = max(1,p.count-1)
  const range = p.detune * drift * width
  const section = i => {
    const offset = i / span - .5
    const interval = vibrato + offset * range
    const pitch = p.freq * 2 ** (interval / 12)
    const start = (p.phase + i*.38197 + i*i*.137) % 1
    const string = varSaw(pitch, start, .985)
    const weight = min(1, max(0,p.count-i))
    const side = (i%2 ? -1 : 1) * p.spread * width
    return pan(string * weight, side)
  }
  let chord = section(0)
  for(let i=1;i<8;i++) chord += section(i)
  const wood = rlpf(chord, p.cut, 1.27)
  const tone = (wood + bp(wood, 985, .86)*.41) * bow * p.amp / (p.count ** .5)
  out(12, tone)
  out(24, tone * p.send)
})

synth('bbglass', {
  freq:659, amp:.13, pan:.26, vib:2.8, depth:.115,
  peak:1, atk:.022, dec:.258, sus:.523, hold:0, rel:1.05,
  index:1.12, ratio:3.013, fmdec:.27, fmsus:.04, send:1.1, echo:.42
}, p => {
  // A spark of inharmonic FM, then a long, nearly pure tone.
  const strike = env([0,p.peak,p.sus,p.sus,0], [p.atk,p.dec,p.hold,p.rel], 0, true)
  const pitch = p.freq * 2 ** (p.depth * lfo(p.vib) / 12)
  const edge = env([1,p.fmsus], [p.fmdec], -3.2)
  const fm = sin(p.freq * p.ratio) * p.index * edge
  const bell = sin(pitch * (1 + fm * p.ratio))
  const chime = pan(bell * strike * p.amp, p.pan)
  out(14, chime)
  out(20, chime * p.echo)
  out(26, chime * p.send)
})

synth('bbreach', {
  freq:880, amp:.105, pan:.22, vib:4.2, depth:.1, send:.95,
  peak:1, atk:2.8, dec:1.3, sus:.75, hold:.386, rel:3.6,
  rise:2, anchor:1, bpeak:1, batk:3.4, bdec:.1, bsus:1, bhold:.986, brel:3
}, p => {
  // The G slides up into A and falls back as the bow lifts.
  const bow = env([0,p.peak,p.sus,p.sus,0], [p.atk,p.dec,p.hold,p.rel], 0, true)
  const slide = env([0,p.bpeak,p.bsus,p.bsus,0], [p.batk,p.bdec,p.bhold,p.brel])
  const interval = p.rise * (slide - p.anchor) + p.depth * lfo(p.vib)
  const high = varSaw(p.freq * 2 ** (interval / 12), .25, .5)
  const phrase = pan(high * bow * p.amp * .71, p.pan)
  out(12, phrase)
  out(24, phrase * p.send)
})

synth('bbfinal', {
  freq:220, amp:.072, pan:0, send:1.05,
  peak:1, atk:.08, dec:1.8, sus:.2, hold:.363, rel:2.7
}, p => {
  // The last A, E and B share the strings' reverb.
  const fade = env([0,p.peak,p.sus,p.sus,0], [p.atk,p.dec,p.hold,p.rel], [0,0,0,2.1], true)
  const tone = pan(sin(p.freq) * fade * p.amp * 1.26, p.pan)
  out(12, tone)
  out(24, tone * p.send)
  out(30, tone * p.send)
})

synth('ar_mix', {
  plucks:1, bass:1, strings:1, glass:1, echo:1, space:1, drift:1, level:.9,
  beat:.560748, pickBeats:.75, glassBeats:.5, pickRepeats:6.06, glassRepeats:9.68,
  pickSize:4.6, bowSize:6, glassSize:5.5
}, p => {
  // The panel controls both the direct sound and each instrument's sends.
  replaceKR(28, [smoother(p.drift,.2), smoother(p.strings)])
  const picks = smoother(p.plucks) * .604
  const roots = smoother(p.bass) * .845
  const bows = smoother(p.strings) * .516
  const bells = smoother(p.glass) * .601
  const dry = input(8)*picks + input(10)*roots + input(12)*bows + input(14)*bells

  // Dotted eighths for the picking, straight eighths for the high notes.
  const pickTime = p.beat * p.pickBeats
  const glassTime = p.beat * p.glassBeats
  const reply = comb(input(18)*picks, 1.5, pickTime, pickTime*p.pickRepeats)
  const answer = comb(input(20)*bells, 1.5, glassTime, glassTime*p.glassRepeats)
  const echoes = (reply + answer) * smoother(p.echo)

  // Stagger the reflections so that the last chord hangs in stereo.
  const hall = (x,size) => {
    const room = min(.94,.53 + size*.058)
    const early = delay(x,.022)
    const diffuse = [early[0]+delay(early[1],.031)*.33, early[1]+delay(early[0],.017)*.33]
    return reverb([diffuse[0],delay(diffuse[1],.011)],1,room,.38)
  }
  const short = hall(input(22)*picks, p.pickSize)
  const long = hall(input(24)*bows, p.bowSize)
  const high = hall(input(26)*bells, p.glassSize)
  const tail = comb(long, .38, [.271, .317], 5.2)
  // An extra diffuse reflection for the held chord in the coda.
  const chord = input(30) * bows
  const coda = reverb([chord[0], delay(chord[1],.047)],1,.987,.42)
  const wet = (short*1.37 + long*1.26 + high*1.19 + tail*.55 + coda*1.31) * smoother(p.space)
  const master = leakDC(dry + echoes + wet, .9997)
  const centre = (master[0] + master[1]) * .5
  const stereo = master*.91 + centre*.09
  out(0, limiter(stereo * smoother(p.level), .87, .004))
})
